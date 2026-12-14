"use client";

import React, { useState } from "react";
import { Copy, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useHealthData } from "@/components/HealthDataContext";

export default function SummaryPage() {
  const { user, records, showToast, addAuditLog } = useHealthData();
  const [includeAllergies, setIncludeAllergies] = useState(true);
  const [includeMeds, setIncludeMeds] = useState(true);
  const [includeSurgeries, setIncludeSurgeries] = useState(true);

  const handlePrintPdf = () => {
    addAuditLog("Doctor Summary Exported", "Opened print/PDF view for Doctor Visit Pack");
    window.print();
  };

  const handleCopy = async () => {
    const text = [
      `Patient Health Summary — ${user.name} (${user.ageLabel})`,
      `Allergies: Penicillin (skin rash, noted Mar 2025)`,
      `Current Medicines: Cholecalciferol 60,000 IU weekly; Cetirizine 10 mg PRN`,
      `Surgeries & Vaccines: Appendectomy (2018); Tetanus booster (Aug 2024)`,
      `Key Labs: Haemoglobin 13.6 g/dL (12.1 -> 12.8 -> 13.6); HbA1c 5.8%; Vitamin D 24 ng/mL`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      showToast("Doctor summary copied to clipboard!");
    } catch {
      showToast("Ready to share — use Print / Save PDF.");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Controls Header */}
        <section className="no-print premium-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#1C1917]">
                Doctor-Ready Health Summary
              </h1>
              <p className="text-xs text-[#57534E] mt-0.5">
                Clean one-page clinical brief grounded in your {records.length} uploaded records.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-[#44403C] pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAllergies}
                  onChange={(e) => setIncludeAllergies(e.target.checked)}
                  className="accent-[#0D9488]"
                />
                Allergies
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMeds}
                  onChange={(e) => setIncludeMeds(e.target.checked)}
                  className="accent-[#0D9488]"
                />
                Medications
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSurgeries}
                  onChange={(e) => setIncludeSurgeries(e.target.checked)}
                  className="accent-[#0D9488]"
                />
                Surgeries &amp; Vaccines
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopy}
              className="text-xs font-semibold px-4 py-2.5 rounded-full bg-[#FAF8F4] text-[#44403C] border border-[#E7E5E4] hover:bg-white active:scale-95 cursor-pointer transition inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Text
            </button>
            <button
              onClick={handlePrintPdf}
              className="text-sm font-semibold px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_8px_20px_-6px_rgba(13,148,136,0.5)] active:scale-95 cursor-pointer transition inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </section>

        {/* Printable One-Page Clinical Brief */}
        <article className="premium-card rounded-3xl p-6 sm:p-9 space-y-6 bg-white">
          <div className="flex flex-wrap justify-between gap-3 border-b border-[#EFECE6] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1C1917]">Personal Health Summary</h2>
              <div className="text-xs text-[#57534E] mt-0.5">
                {user.name} • {user.ageLabel}
              </div>
            </div>
            <div className="text-xs text-right text-[#78716C]">
              <div className="font-semibold text-[#1C1917]">Prepared Dec 14, 2025</div>
              <div>Grounded in {records.length} source documents</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {includeAllergies && (
              <div className="bg-[#FFF1F2] border border-[#FECDD3] rounded-2xl p-4 space-y-1.5">
                <div className="font-bold text-[#BE123C]">Documented Allergies</div>
                <div className="text-sm font-semibold text-[#1C1917]">
                  Penicillin <span className="text-xs font-normal text-[#57534E]">(skin rash)</span>
                </div>
                <div className="text-[#78716C]">Source: Mar 2025 Consultation</div>
              </div>
            )}

            {includeMeds && (
              <div className="bg-[#F0FDFA] border border-[#CCFBF1] rounded-2xl p-4 space-y-1.5">
                <div className="font-bold text-[#0F766E]">Documented Medications</div>
                <div className="text-sm font-semibold text-[#1C1917]">
                  Cholecalciferol 60,000 IU{" "}
                  <span className="text-xs font-normal text-[#57534E]">(weekly)</span>
                </div>
                <div className="text-sm font-semibold text-[#1C1917]">
                  Cetirizine 10 mg{" "}
                  <span className="text-xs font-normal text-[#57534E]">(as needed)</span>
                </div>
              </div>
            )}

            {includeSurgeries && (
              <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4 space-y-1.5">
                <div className="font-bold text-[#44403C]">Previous Surgeries &amp; Vaccines</div>
                <div className="text-sm font-semibold text-[#1C1917]">Appendectomy (2018)</div>
                <div className="text-[#78716C]">Tetanus booster (Aug 2024)</div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="text-sm font-bold text-[#1C1917]">
              Important Lab Results &amp; Source Dates
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6]">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">Haemoglobin</div>
                  <div className="text-[#57534E]">
                    Steady rise: 12.1 (Apr 2023) → 12.8 (Feb 2024) → 13.6 g/dL (Dec 2025)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#059669] tabular-nums">
                    13.6 g/dL • Normal
                  </div>
                  <div className="text-[#78716C]">Ref: 13.0–17.0 • Metropolis Dec 2025</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6]">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">HbA1c (HPLC)</div>
                  <div className="text-[#57534E]">
                    5.3% (2023) → 5.5% (2024) → 5.8% (Dec 2025)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#D97706] tabular-nums">
                    5.8 % • Slightly above 5.7%
                  </div>
                  <div className="text-[#78716C]">Ref: &lt; 5.7% • Metropolis Dec 2025</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6]">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">Vitamin D (25-OH)</div>
                  <div className="text-[#57534E]">
                    Improving from 14 ng/mL (2023) &amp; 16 ng/mL (2024)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#D97706] tabular-nums">
                    24 ng/mL • Low
                  </div>
                  <div className="text-[#78716C]">Ref: 30–100 • Metropolis Dec 2025</div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#78716C] border-t border-[#EFECE6] pt-3">
            <strong>Additional Source Context:</strong> Chest X-Ray normal (Manipal Hospital, Mar
            2025). Original PDF/image records remain encrypted in the patient’s private vault.
          </div>
        </article>
      </div>
    </AppShell>
  );
}
