"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useHealthData } from "@/components/HealthDataContext";
import { TestHighlight } from "@/lib/types";

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { records, verifyRecord, deleteRecord } = useHealthData();
  const record = records.find((r) => r.id === id);

  const [title, setTitle] = useState(record?.title ?? "");
  const [facility, setFacility] = useState(record?.facility ?? "");
  const [doctor, setDoctor] = useState(record?.doctor ?? "");
  const [isoDate, setIsoDate] = useState(record?.isoDate ?? "");
  const [highlights, setHighlights] = useState<TestHighlight[]>(record?.highlights ?? []);

  useEffect(() => {
    if (!record) return;
    setTitle(record.title);
    setFacility(record.facility);
    setDoctor(record.doctor);
    setIsoDate(record.isoDate);
    setHighlights(record.highlights);
  }, [record]);

  if (!record) {
    return (
      <AppShell>
        <div className="premium-card rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-lg font-bold text-[#1C1917]">Report not found</h1>
          <Link
            href="/timeline"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Timeline
          </Link>
        </div>
      </AppShell>
    );
  }

  const updateHighlightValue = (hid: string, newVal: string) => {
    setHighlights((prev) =>
      prev.map((h) => (h.id === hid ? { ...h, value: newVal, needsReview: false } : h))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = new Date(isoDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    verifyRecord(record.id, {
      title,
      facility,
      doctor,
      isoDate,
      dateLabel: formatted,
      year: isoDate.slice(0, 4),
      highlights,
    });
    router.push("/timeline");
  };

  const handleDelete = () => {
    deleteRecord(record.id);
    router.push("/timeline");
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/timeline"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#57534E] hover:text-[#0F766E] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Timeline
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] hover:bg-[#FFE4E6] transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Record
          </button>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Original Document Viewer */}
          <div className="lg:col-span-5 premium-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#1C1917] inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#0D9488]" />
                Original Document
              </span>
              <span className="text-xs font-medium text-[#78716C] bg-[#FAF8F4] px-2.5 py-0.5 rounded-full">
                {record.fileType} • Private
              </span>
            </div>

            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between border-b border-[#EFECE6] pb-2.5">
                <div>
                  <div className="font-bold text-[#1C1917]">{facility}</div>
                  <div className="text-[#78716C]">{doctor}</div>
                </div>
                <div className="text-right text-[#78716C]">{record.dateLabel}</div>
              </div>
              <div className="text-[#57534E]">File: {record.fileName}</div>
              <div className="space-y-2 pt-1">
                {highlights.map((h) => (
                  <div
                    key={h.id}
                    className={`flex justify-between p-2 rounded-xl ${
                      h.needsReview ? "bg-[#FFFBEB] border border-[#FDE68A]" : "bg-white border border-[#EFECE6]"
                    }`}
                  >
                    <span className="font-medium text-[#1C1917]">{h.name}</span>
                    <span className="font-semibold tabular-nums">
                      {h.value} {h.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Editable Extracted Data */}
          <div className="lg:col-span-7 premium-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#1C1917]">
                  Verify &amp; Edit Report Details
                </h1>
                <p className="text-xs text-[#78716C]">
                  Fix any incorrect extraction so your timeline and trends stay accurate.
                </p>
              </div>
              {record.needsCheck ? (
                <span className="text-xs px-3 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] font-semibold">
                  Needs confirmation
                </span>
              ) : (
                <span className="text-xs px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] font-semibold">
                  Verified
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[#78716C] font-medium mb-1">Report Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-[#78716C] font-medium mb-1">Report Date</label>
                <input
                  type="date"
                  value={isoDate}
                  onChange={(e) => setIsoDate(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-[#78716C] font-medium mb-1">Lab / Hospital</label>
                <input
                  type="text"
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div className="sm:col-span-2">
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
              <div className="text-xs font-semibold text-[#57534E]">Extracted Parameters</div>
              {highlights.map((h) => (
                <div
                  key={h.id}
                  className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border text-xs ${
                    h.needsReview
                      ? "bg-[#FFFBEB] border-[#FDE68A]"
                      : "bg-[#FAF8F4] border-[#EFECE6]"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#1C1917]">{h.name}</div>
                    <div className="text-[#78716C]">Reference: {h.range}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={h.value}
                      onChange={(e) => updateHighlightValue(h.id, e.target.value)}
                      className="w-20 text-center text-sm font-semibold tabular-nums bg-white border border-[#E7E5E4] rounded-xl py-1"
                    />
                    {h.unit && <span className="text-[#57534E]">{h.unit}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="text-sm font-semibold px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_8px_20px_-6px_rgba(13,148,136,0.5)] active:scale-95 cursor-pointer transition inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Verified Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
