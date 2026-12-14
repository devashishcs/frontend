"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Sparkles, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useHealthData } from "@/components/HealthDataContext";
import { MedicalRecord, RecordCategory } from "@/lib/types";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { user, setAiConsent, addRecord, verifyRecord, records, showToast } = useHealthData();

  const pendingRec = records.find((r) => r.needsCheck);
  const [scanning, setScanning] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(
    pendingRec?.fileName ?? "metropolis_full_body_dec2025.pdf"
  );
  const [docCategory, setDocCategory] = useState<RecordCategory>("blood");
  const [reportDate, setReportDate] = useState("2025-12-14");
  const [facility, setFacility] = useState("Metropolis Diagnostics, Mumbai");
  const [doctor, setDoctor] = useState("Dr. Meera Nair");
  const [patientName, setPatientName] = useState(user.name);
  const [hbValue, setHbValue] = useState("13.6");
  const [hba1cValue, setHba1cValue] = useState("5.8");
  const [vitDValue, setVitDValue] = useState("24");
  const [isNewFile, setIsNewFile] = useState(false);

  const runSimulatedScan = (fileName: string) => {
    if (!user.aiConsentGranted) {
      showToast("Please enable AI extraction permission first.");
      return;
    }
    setSelectedFileName(fileName);
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      showToast(`Extracted dates & test results from ${fileName}`);
    }, 1150);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsNewFile(true);
    runSimulatedScan(file.name);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.aiConsentGranted) {
      showToast("Please confirm AI processing permission before saving.");
      return;
    }

    if (!isNewFile && pendingRec) {
      verifyRecord(pendingRec.id, {
        isoDate: reportDate,
        facility,
        doctor,
        patientName,
        highlights: [
          {
            id: "h-hb",
            name: "Haemoglobin",
            value: hbValue,
            unit: "g/dL",
            range: "13.0–17.0 g/dL",
            statusText: Number(hbValue) >= 13 && Number(hbValue) <= 17 ? "In normal range" : "Outside range",
            pct: 52,
            ok: Number(hbValue) >= 13 && Number(hbValue) <= 17,
          },
          {
            id: "h-hba1c",
            name: "HbA1c (3-month sugar)",
            value: hba1cValue,
            unit: "%",
            range: "< 5.7 %",
            statusText: Number(hba1cValue) < 5.7 ? "In normal range" : "Slightly above 5.7%",
            pct: 76,
            ok: Number(hba1cValue) < 5.7,
          },
          {
            id: "h-vitd",
            name: "Vitamin D (25-OH)",
            value: vitDValue,
            unit: "ng/mL",
            range: "30–100 ng/mL",
            statusText: Number(vitDValue) >= 30 ? "In normal range" : "Below 30 target",
            pct: 28,
            ok: Number(vitDValue) >= 30,
          },
        ],
      });
    } else {
      const formattedDate = new Date(reportDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const ext = selectedFileName.toLowerCase().endsWith(".png")
        ? "PNG"
        : selectedFileName.toLowerCase().endsWith(".jpg") ||
            selectedFileName.toLowerCase().endsWith(".jpeg")
          ? "JPG"
          : "PDF";
      const newRec: MedicalRecord = {
        id: `rec-${Date.now()}`,
        dateLabel: formattedDate,
        isoDate: reportDate,
        year: reportDate.slice(0, 4),
        type: docCategory,
        typeLabel:
          docCategory === "blood"
            ? "Blood Test"
            : docCategory === "prescription"
              ? "Prescription"
              : docCategory === "imaging"
                ? "X-Ray & Visit"
                : docCategory === "vaccination"
                  ? "Vaccination"
                  : "Medical Document",
        title: `${facility} Report`,
        summary: `Verified upload (${selectedFileName}) with Haemoglobin ${hbValue} g/dL.`,
        facility,
        doctor,
        patientName,
        fileName: selectedFileName,
        fileType: ext,
        needsCheck: false,
        highlights: [
          {
            id: `h-hb-${Date.now()}`,
            name: "Haemoglobin",
            value: hbValue,
            unit: "g/dL",
            range: "13.0–17.0 g/dL",
            statusText: "Verified by user",
            pct: 52,
            ok: true,
          },
        ],
      };
      addRecord(newRec);
    }

    router.push("/timeline");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Dropzone & Consent Card */}
        <section className="premium-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#99F6E4] bg-gradient-to-br from-[#F0FDFA]/70 via-white to-[#FFFBEB]/40 p-6 sm:p-8 text-center space-y-3 hover:border-[#0D9488] transition cursor-pointer"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#1C1917]">
                Upload a blood test, prescription, scan, or vaccine record
              </h1>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                Supports PDF, JPG, and PNG • Encrypted privately before storage
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="text-xs font-semibold px-4 py-2 rounded-full bg-white border border-[#E7E5E4] text-[#1C1917] hover:border-[#0D9488] transition cursor-pointer"
              >
                Choose File
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsNewFile(false);
                  runSimulatedScan("metropolis_full_body_dec2025.pdf");
                }}
                className="text-xs font-semibold px-4 py-2 rounded-full bg-[#0D9488] text-white hover:bg-[#0F766E] transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Simulate AI Scan (Dec 2025 CBC)
              </button>
            </div>

            {scanning && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-10">
                <div className="w-52 h-2 rounded-full bg-[#EFECE6] overflow-hidden relative">
                  <div className="shimmer-bar absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-[#0D9488] to-[#34D399]" />
                </div>
                <div className="text-xs font-semibold text-[#0F766E]">
                  Reading dates, labs &amp; test values with Gemini...
                </div>
              </div>
            )}
          </div>

          <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] cursor-pointer text-xs text-[#44403C] leading-relaxed">
            <input
              type="checkbox"
              checked={user.aiConsentGranted}
              onChange={(e) => setAiConsent(e.target.checked)}
              className="mt-0.5 accent-[#0D9488] w-4 h-4 rounded shrink-0"
            />
            <span>
              <strong className="text-[#1C1917]">Explicit AI Processing Consent:</strong> Allow
              HealthHistory to extract structured medical dates, lab names, and test values using
              Gemini AI. Your original file stays private and encrypted.
            </span>
          </label>
        </section>

        {/* Side-by-Side Original Viewer & Editable Extraction */}
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Original Document Viewer */}
          <div className="lg:col-span-5 premium-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#1C1917] inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#0D9488]" />
                Original Scan Preview
              </span>
              <span className="text-xs font-medium text-[#78716C] bg-[#FAF8F4] px-2.5 py-0.5 rounded-full truncate max-w-[180px]">
                {selectedFileName}
              </span>
            </div>

            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between border-b border-[#EFECE6] pb-2.5">
                <div>
                  <div className="font-bold text-[#1C1917]">{facility}</div>
                  <div className="text-[#78716C]">Ref: {doctor}</div>
                </div>
                <div className="text-right text-[#78716C]">{reportDate}</div>
              </div>
              <div className="text-[#44403C]">
                Patient: <strong className="text-[#1C1917]">{patientName}</strong>
              </div>
              <div className="space-y-2 text-[#1C1917] pt-1">
                <div className="flex justify-between">
                  <span>Haemoglobin</span>
                  <span className="font-semibold tabular-nums">
                    {hbValue} g/dL <span className="text-[#78716C] font-normal">(13.0–17.0)</span>
                  </span>
                </div>
                <div className="flex justify-between p-2 -mx-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB]">
                  <span className="font-medium">HbA1c (HPLC)</span>
                  <span className="font-semibold tabular-nums">
                    {hba1cValue} % <span className="text-[#78716C] font-normal">(&lt; 5.7)</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Vitamin D (25-OH)</span>
                  <span className="font-semibold tabular-nums">
                    {vitDValue} ng/mL <span className="text-[#78716C] font-normal">(30–100)</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editable Extraction Form */}
          <div className="lg:col-span-7 premium-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">Verify what we extracted</h2>
                <p className="text-xs text-[#78716C]">
                  Correct any OCR or date mistakes before saving to your timeline.
                </p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] font-semibold">
                1 value highlighted to check
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#78716C] font-medium mb-1">Document Type</label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as RecordCategory)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                >
                  <option value="blood">Blood Test Report</option>
                  <option value="prescription">Prescription</option>
                  <option value="imaging">X-Ray / MRI / CT</option>
                  <option value="vaccination">Vaccination Record</option>
                  <option value="consultation">Discharge / Consultation</option>
                </select>
              </div>
              <div>
                <label className="block text-[#78716C] font-medium mb-1">Report Date</label>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-[#78716C] font-medium mb-1">
                  Hospital or Laboratory
                </label>
                <input
                  type="text"
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-[#78716C] font-medium mb-1">Doctor's Name</label>
                <input
                  type="text"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#57534E]">Extracted Test Values</div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] text-xs">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">Haemoglobin</div>
                  <div className="text-[#78716C]">Lab range: 13.0–17.0 g/dL</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={hbValue}
                    onChange={(e) => setHbValue(e.target.value)}
                    className="w-16 text-center text-sm font-semibold tabular-nums bg-white border border-[#E7E5E4] rounded-xl py-1"
                  />
                  <span className="text-[#57534E]">g/dL</span>
                  <span className="text-[#059669] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full font-semibold">
                    Clear
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">HbA1c (3-month sugar)</div>
                  <div className="text-[#92400E]">Confirm this matches your scan (&lt; 5.7 %)</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={hba1cValue}
                    onChange={(e) => setHba1cValue(e.target.value)}
                    className="w-16 text-center text-sm font-semibold tabular-nums bg-white border border-[#F59E0B] rounded-xl py-1"
                  />
                  <span className="text-[#57534E]">%</span>
                  <span className="text-[#B45309] bg-white border border-[#FDE68A] px-2.5 py-0.5 rounded-full font-semibold">
                    Check me
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] text-xs">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">Vitamin D (25-OH)</div>
                  <div className="text-[#78716C]">Lab range: 30–100 ng/mL</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={vitDValue}
                    onChange={(e) => setVitDValue(e.target.value)}
                    className="w-16 text-center text-sm font-semibold tabular-nums bg-white border border-[#E7E5E4] rounded-xl py-1"
                  />
                  <span className="text-[#57534E]">ng/mL</span>
                  <span className="text-[#059669] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full font-semibold">
                    Clear
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="text-sm font-semibold px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_8px_20px_-6px_rgba(13,148,136,0.5)] active:scale-95 cursor-pointer transition inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Looks right — Save to Timeline
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
