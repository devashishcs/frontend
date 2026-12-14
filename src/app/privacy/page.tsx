"use client";

import React from "react";
import { Download, Lock, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useHealthData } from "@/components/HealthDataContext";

export default function PrivacyPage() {
  const { user, records, auditLogs, setAiConsent, addAuditLog, showToast, resetDemoData } =
    useHealthData();

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      patient: user,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "healthhistory-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    addAuditLog("Backup Exported", `Downloaded JSON archive of ${records.length} records`);
    showToast("Encrypted-ready JSON backup downloaded!");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="premium-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                DPDP &amp; Vault Controls
              </div>
              <h1 className="text-lg font-bold text-[#1C1917]">Privacy, Consent &amp; Data</h1>
              <p className="text-xs sm:text-sm text-[#57534E]">
                You stay in complete control of your medical documents, AI processing consent, and
                exports.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExportBackup}
                className="text-xs font-semibold px-4 py-2.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-md cursor-pointer transition inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export All Records (JSON)
              </button>
              <button
                onClick={resetDemoData}
                className="text-xs font-semibold px-4 py-2.5 rounded-full bg-[#FAF8F4] text-[#44403C] border border-[#E7E5E4] hover:bg-white cursor-pointer transition inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Vault
              </button>
            </div>
          </div>

          {/* Consent & Storage Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
                  <Sparkles className="w-4 h-4 text-[#0D9488]" />
                  Gemini AI Extraction Consent
                </div>
                <button
                  onClick={() => setAiConsent(!user.aiConsentGranted)}
                  className={`text-xs font-semibold px-3 py-1 rounded-full transition cursor-pointer ${
                    user.aiConsentGranted
                      ? "bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]"
                      : "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]"
                  }`}
                >
                  {user.aiConsentGranted ? "Granted" : "Paused"}
                </button>
              </div>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Documents are only processed by Gemini when your consent is active. Last updated:{" "}
                <strong>{user.aiConsentDate}</strong>.
              </p>
            </div>

            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
                <Lock className="w-4 h-4 text-[#0D9488]" />
                Private Document Storage
              </div>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Uploaded PDFs, JPGs, and PNGs are stored encrypted at rest with strict user-level
                access controls — never public file URLs.
              </p>
            </div>
          </div>
        </section>

        {/* Audit Log */}
        <section className="premium-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#1C1917]">Access &amp; Activity Audit Log</h2>
            <p className="text-xs text-[#78716C]">
              Every upload, consent decision, verification, and export is recorded for transparency.
            </p>
          </div>

          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] text-xs"
              >
                <div>
                  <div className="font-semibold text-[#1C1917]">{log.action}</div>
                  <div className="text-[#57534E]">{log.detail}</div>
                </div>
                <div className="text-[#78716C] tabular-nums">{log.timestamp}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
