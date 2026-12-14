"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Calendar,
  Droplet,
  FileText,
  Pill,
  Search,
  Syringe,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useHealthData } from "@/components/HealthDataContext";
import { MedicalRecord, RecordCategory } from "@/lib/types";

const CATEGORY_FILTERS: { key: "all" | RecordCategory; label: string }[] = [
  { key: "all", label: "Everything" },
  { key: "blood", label: "Blood Tests" },
  { key: "prescription", label: "Prescriptions" },
  { key: "imaging", label: "X-Rays & Visits" },
  { key: "vaccination", label: "Vaccinations" },
];

function categoryStyle(type: RecordCategory) {
  switch (type) {
    case "blood":
      return { bg: "bg-[#FFF1F2]", text: "text-[#E11D48]", Icon: Droplet };
    case "prescription":
      return { bg: "bg-[#F0FDFA]", text: "text-[#0D9488]", Icon: Pill };
    case "vaccination":
      return { bg: "bg-[#ECFDF5]", text: "text-[#059669]", Icon: Syringe };
    case "imaging":
    case "consultation":
      return { bg: "bg-[#EFF6FF]", text: "text-[#2563EB]", Icon: Calendar };
    default:
      return { bg: "bg-[#FAF8F4]", text: "text-[#57534E]", Icon: FileText };
  }
}

export default function TimelinePage() {
  const { user, records } = useHealthData();
  const [activeFilter, setActiveFilter] = useState<"all" | RecordCategory>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(records[0]?.id ?? "");
  const [animateBars, setAnimateBars] = useState(false);

  const years = useMemo(() => {
    const uniq = Array.from(new Set(records.map((r) => r.year))).sort((a, b) =>
      b.localeCompare(a)
    );
    return uniq;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...records]
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate))
      .filter((r) => {
        const matchesCat = activeFilter === "all" || r.type === activeFilter;
        const matchesYear = yearFilter === "all" || r.year === yearFilter;
        const matchesSearch =
          !q ||
          `${r.title} ${r.summary} ${r.facility} ${r.doctor} ${r.typeLabel}`
            .toLowerCase()
            .includes(q);
        return matchesCat && matchesYear && matchesSearch;
      });
  }, [records, activeFilter, yearFilter, searchQuery]);

  const selectedRecord: MedicalRecord | undefined =
    filteredRecords.find((r) => r.id === selectedId) ?? filteredRecords[0] ?? records[0];

  const verifiedCount = records.filter((r) => !r.needsCheck).length;
  const totalCount = records.length || 1;
  const pendingRecord = records.find((r) => r.needsCheck);
  const circumference = 163.36;
  const dashOffset = circumference - (verifiedCount / totalCount) * circumference;

  useEffect(() => {
    setAnimateBars(false);
    const raf = requestAnimationFrame(() => setAnimateBars(true));
    return () => cancelAnimationFrame(raf);
  }, [selectedRecord?.id]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Hero Greeting Banner with Animated Completeness Ring */}
        <section className="premium-card rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-white via-white to-[#F0FDFA]/70 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#EFECE6" strokeWidth="5.5" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="url(#timelineRingGrad)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: "stroke-dashoffset 800ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
                <defs>
                  <linearGradient id="timelineRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0D9488" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute text-xs font-bold tabular-nums text-[#0F766E]">
                {verifiedCount}/{records.length}
              </span>
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] px-2.5 py-0.5 rounded-full">
                <Activity className="w-3.5 h-3.5" />
                Everything in one place
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1C1917]">
                Good afternoon, {user.name.split(" ")[0]}
              </h1>
              <p className="text-xs sm:text-sm text-[#57534E]">
                <strong className="text-[#1C1917]">
                  {verifiedCount} of {records.length} records
                </strong>{" "}
                verified across your timeline.
              </p>
            </div>
          </div>

          {pendingRecord ? (
            <div className="bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7]/60 border border-[#FDE68A] rounded-2xl p-3.5 sm:px-4 flex items-center justify-between gap-3 shrink-0">
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-[#B45309] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                  1 quick confirmation
                </div>
                <div className="text-[#78350F]">
                  Verify values from {pendingRecord.dateLabel}
                </div>
              </div>
              <Link
                href={`/reports/${pendingRecord.id}`}
                className="text-xs font-semibold px-3.5 py-2 rounded-full bg-[#F59E0B] text-white hover:bg-[#D97706] active:scale-95 transition shrink-0 shadow-xs"
              >
                Review
              </Link>
            </div>
          ) : (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl px-4 py-3 text-xs font-semibold text-[#059669]">
              All records verified &amp; up to date
            </div>
          )}
        </section>

        {/* Filter Chips, Year Select & Search */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {CATEGORY_FILTERS.map((cat) => {
              const active = activeFilter === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setActiveFilter(cat.key)}
                  className={`text-xs font-semibold px-4 py-2 rounded-full border cursor-pointer transition-all whitespace-nowrap ${
                    active
                      ? "bg-[#1C1917] text-white border-[#1C1917] shadow-xs"
                      : "bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#D6D3D1] hover:text-[#1C1917]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter by year"
              className="text-xs font-semibold bg-white border border-[#E7E5E4] text-[#44403C] rounded-full px-3.5 py-2 focus:outline-none focus:border-[#0D9488]"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tests, doctors, labs..."
                className="w-full text-sm bg-white border border-[#E7E5E4] rounded-full pl-10 pr-4 py-2 text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
              />
            </div>
          </div>
        </section>

        {/* Master-Detail Timeline Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chronological Story Stream */}
          <div className="lg:col-span-7 relative pl-5 sm:pl-6 space-y-3.5 before:content-[''] before:absolute before:left-[9px] before:top-4 before:bottom-4 before:w-[2px] before:bg-gradient-to-b before:from-[#0D9488]/40 before:via-[#E7E5E4] before:to-transparent">
            {filteredRecords.length === 0 ? (
              <div className="premium-card rounded-3xl p-8 text-center text-sm text-[#78716C]">
                No medical records match your current filters.
              </div>
            ) : (
              filteredRecords.map((rec, i) => {
                const isSelected = selectedRecord?.id === rec.id;
                const { bg, text, Icon } = categoryStyle(rec.type);
                return (
                  <div
                    key={rec.id}
                    className="relative animate-item"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <span
                      className={`absolute -left-5 sm:-left-6 top-6 w-3 h-3 rounded-full border-2 border-white transition-all duration-300 ${
                        isSelected
                          ? "bg-[#0D9488] scale-125 shadow-[0_0_0_4px_rgba(13,148,136,0.18)]"
                          : "bg-[#D6D3D1]"
                      }`}
                    />
                    <button
                      onClick={() => setSelectedId(rec.id)}
                      className={`w-full text-left premium-card card-interactive rounded-2xl p-4 cursor-pointer flex items-start gap-3.5 ${
                        isSelected ? "ring-2 ring-[#0D9488]/50 border-[#0D9488]/40" : ""
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-2xl ${bg} ${text} flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#78716C]">
                            {rec.dateLabel} • {rec.typeLabel}
                          </span>
                          {rec.needsCheck && (
                            <span className="text-xs font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2 py-0.5 rounded-full">
                              Needs check
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-[#1C1917]">{rec.title}</div>
                        <p className="text-xs text-[#57534E] leading-relaxed">{rec.summary}</p>
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Sticky Interactive Record Inspector */}
          <div className="lg:col-span-5">
            {selectedRecord && (
              <div className="premium-card rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-24">
                <div className="space-y-1 border-b border-[#EFECE6] pb-3.5">
                  <div className="text-xs font-medium text-[#78716C]">
                    {selectedRecord.dateLabel} • {selectedRecord.facility}
                  </div>
                  <h2 className="text-base font-bold text-[#1C1917]">{selectedRecord.title}</h2>
                  <div className="text-xs text-[#57534E]">With {selectedRecord.doctor}</div>
                </div>

                <div className="space-y-3">
                  {selectedRecord.highlights.map((h) => (
                    <div
                      key={h.id}
                      className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-3.5 space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1C1917]">{h.name}</span>
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            h.ok ? "text-[#059669]" : "text-[#D97706]"
                          }`}
                        >
                          {h.value} {h.unit}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white border border-[#E7E5E4] overflow-hidden">
                        <div
                          className={`range-fill h-full rounded-full ${
                            h.ok
                              ? "bg-gradient-to-r from-[#10B981] to-[#34D399]"
                              : "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]"
                          }`}
                          style={{ width: animateBars ? `${h.pct}%` : "0%" }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-[#57534E]">
                        <span>{h.statusText}</span>
                        <span>Target: {h.range}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/trends"
                    className="flex-1 text-center text-xs font-semibold px-4 py-2.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-md transition inline-flex items-center justify-center gap-1.5"
                  >
                    Compare &amp; Explain
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/reports/${selectedRecord.id}`}
                    className="text-xs font-semibold px-4 py-2.5 rounded-full bg-[#FAF8F4] text-[#44403C] border border-[#E7E5E4] hover:bg-white transition"
                  >
                    View / Edit Scan
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
