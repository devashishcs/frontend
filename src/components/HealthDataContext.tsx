"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_AUDIT_LOGS, INITIAL_RECORDS, INITIAL_USER } from "@/lib/mockData";
import { AuditEntry, MedicalRecord, UserSession } from "@/lib/types";

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface HealthDataContextValue {
  user: UserSession;
  isAuthenticated: boolean;
  authChecked: boolean;
  records: MedicalRecord[];
  auditLogs: AuditEntry[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (
    name: string,
    email: string,
    password: string,
    dpdpConsent?: boolean
  ) => Promise<AuthResult>;
  logout: () => Promise<void>;
  verifyRecord: (recordId: string, updated?: Partial<MedicalRecord>) => void;
  addRecord: (record: MedicalRecord) => void;
  deleteRecord: (recordId: string) => void;
  setAiConsent: (granted: boolean) => void;
  addAuditLog: (action: string, detail: string) => void;
  resetDemoData: () => void;
}

const HealthDataContext = createContext<HealthDataContextValue | null>(null);

const STORAGE_KEY = "healthhistory_records_v1";

export function HealthDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession>(INITIAL_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [records, setRecords] = useState<MedicalRecord[]>(INITIAL_RECORDS);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT_LOGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const refreshSession = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          setIsAuthenticated(true);
          if (Array.isArray(data.auditLogs) && data.auditLogs.length > 0) {
            setAuditLogs(data.auditLogs);
          }
          setAuthChecked(true);
          return;
        }
      }
      setIsAuthenticated(false);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.records)) setRecords(parsed.records);
      }
    } catch {
      // Fallback cleanly to initial mock records
    }
    setHydrated(true);
    void refreshSession();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ records }));
    } catch {
      // Ignore storage quota errors
    }
  }, [records, hydrated]);

  const addAuditLog = (action: string, detail: string) => {
    const now = new Date();
    const formatted = now.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    const time = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setAuditLogs((prev) => [
      { id: `log-${Date.now()}`, timestamp: `${formatted} • ${time}`, action, detail },
      ...prev,
    ]);
  };

  const login = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "Invalid email or password." };
      }

      setUser(data.user);
      setIsAuthenticated(true);
      setAuthChecked(true);
      await refreshSession();
      showToast("Welcome back!");
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while signing in. Please try again." };
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    dpdpConsent = true
  ): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, dpdpConsent }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "Unable to create account." };
      }

      setUser(data.user);
      setIsAuthenticated(true);
      setAuthChecked(true);
      await refreshSession();
      showToast(`Welcome to HealthHistory, ${name.split(" ")[0]}!`);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while creating your account. Please try again." };
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session state even if network request fails
    }
    setIsAuthenticated(false);
    setAuthChecked(true);
    showToast("Signed out safely.");
  };

  const verifyRecord = (recordId: string, updated?: Partial<MedicalRecord>) => {
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        const merged = { ...rec, ...updated, needsCheck: false };
        merged.highlights = merged.highlights.map((h) => ({ ...h, needsReview: false }));
        return merged;
      })
    );
    addAuditLog("Record Verified", `Confirmed extracted values for record ${recordId}`);
    showToast("Verified and saved to your timeline!");
  };

  const addRecord = (record: MedicalRecord) => {
    setRecords((prev) => [record, ...prev]);
    addAuditLog("Document Added", `${record.fileName} saved encrypted`);
    showToast("New medical record added to your timeline!");
  };

  const deleteRecord = (recordId: string) => {
    const target = records.find((r) => r.id === recordId);
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
    if (target) {
      addAuditLog("Record Deleted", `Permanently removed ${target.title}`);
    }
    showToast("Record permanently deleted.");
  };

  const setAiConsent = (granted: boolean) => {
    setUser((prev) => ({
      ...prev,
      aiConsentGranted: granted,
      aiConsentDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    }));
    addAuditLog(
      granted ? "AI Consent Granted" : "AI Consent Withdrawn",
      granted
        ? "Allowed Gemini extraction for uploaded documents"
        : "Paused automated AI document extraction"
    );
    showToast(granted ? "AI extraction enabled." : "AI extraction paused.");
  };

  const resetDemoData = () => {
    setRecords(INITIAL_RECORDS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    showToast("Demo medical records restored.");
  };

  return (
    <HealthDataContext.Provider
      value={{
        user,
        isAuthenticated,
        authChecked,
        records,
        auditLogs,
        toastMessage,
        showToast,
        login,
        signup,
        logout,
        verifyRecord,
        addRecord,
        deleteRecord,
        setAiConsent,
        addAuditLog,
        resetDemoData,
      }}
    >
      {children}
    </HealthDataContext.Provider>
  );
}

export function useHealthData() {
  const ctx = useContext(HealthDataContext);
  if (!ctx) {
    throw new Error("useHealthData must be used inside HealthDataProvider");
  }
  return ctx;
}
