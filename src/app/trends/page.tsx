"use client";

import React, { useEffect, useRef, useState } from "react";
import { Info, Send, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BIOMARKER_SERIES } from "@/lib/mockData";

const QA_PRESETS: Record<string, { q: string; a: string }> = {
  measure: {
    q: "What does Haemoglobin do?",
    a: "Haemoglobin is the oxygen-carrying protein inside red blood cells. When it stays in a healthy range, your muscles and organs receive steady oxygen.",
  },
  range: {
    q: "Are my latest results normal?",
    a: "In your Dec 14 report, Haemoglobin (13.6 g/dL) is inside the normal range (13.0–17.0). Vitamin D (24 ng/mL) is still low, and HbA1c (5.8%) is slightly above the 5.7% cutoff.",
  },
  changed: {
    q: "What improved since 2023?",
    a: "Two clear positive trends: Haemoglobin climbed steadily from 12.1 (2023) → 12.8 (2024) → 13.6 g/dL (2025), and Vitamin D improved from 14 → 24 ng/mL.",
  },
};

export default function TrendsPage() {
  const [activeBio, setActiveBio] = useState<"hb" | "vitd" | "hba1c">("hb");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const lineRef = useRef<SVGPathElement | null>(null);

  const [qaItem, setQaItem] = useState<{ q: string; a: string }>(QA_PRESETS.changed);
  const [typing, setTyping] = useState(false);
  const [customInput, setCustomInput] = useState("");

  const series = BIOMARKER_SERIES[activeBio];
  const pts = series.points;
  const prev = pts[pts.length - 2];
  const latest = pts[pts.length - 1];
  const overallDelta = (latest.value - pts[0].value).toFixed(1);
  const deltaSign = Number(overallDelta) > 0 ? "+" : "";

  // SVG Geometry
  const W = 500;
  const H = 205;
  const padL = 42;
  const padR = 28;
  const padT = 28;
  const padB = 34;

  const vals = pts.map((p) => p.value).concat([series.refLow, series.refHigh]);
  const minV = Math.min(...vals) * 0.9;
  const maxV = Math.max(...vals) * 1.08;
  const xStep = (W - padL - padR) / (pts.length - 1);
  const yPos = (v: number) => padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);

  const bandTop = yPos(series.refHigh);
  const bandBottom = yPos(series.refLow);
  const coords = pts.map((p, i) => ({ x: padL + i * xStep, y: yPos(p.value), ...p }));
  const pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${H - padB} L ${coords[0].x} ${H - padB} Z`;

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    el.style.transition = "none";
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = `${len}`;
    requestAnimationFrame(() => {
      el.style.transition = "stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.strokeDashoffset = "0";
    });
  }, [activeBio]);

  const askQuestion = (q: string, a: string) => {
    setQaItem({ q, a });
    setTyping(true);
    setTimeout(() => setTyping(false), 460);
  };

  const handleCustomAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    askQuestion(
      customInput.trim(),
      "Based on your Dec 14 report, Haemoglobin (13.6 g/dL) is within your lab’s reference range (13.0–17.0), Vitamin D (24 ng/mL) is below 30, and HbA1c (5.8%) is slightly above 5.7%. This is an educational summary — please review clinical steps with your doctor."
    );
    setCustomInput("");
  };

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Historical Health Comparison */}
        <section className="lg:col-span-7 premium-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#1C1917]">
                Historical Health Comparison
              </h1>
              <p className="text-xs text-[#78716C] mt-0.5">
                Hover any point to inspect the lab, date, and reference status
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-[#FAF8F4] p-1 rounded-full border border-[#EFECE6]">
              {(["hb", "vitd", "hba1c"] as const).map((id) => {
                const active = activeBio === id;
                const label = id === "hb" ? "Haemoglobin" : id === "vitd" ? "Vitamin D" : "HbA1c";
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setActiveBio(id);
                      setHoveredIdx(null);
                    }}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition cursor-pointer ${
                      active
                        ? "bg-[#0D9488] text-white shadow-xs"
                        : "text-[#57534E] hover:text-[#1C1917]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Previous / Latest / Change KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-3">
              <div className="text-xs text-[#78716C]">Previous ({prev.date})</div>
              <div className="text-sm sm:text-base font-bold tabular-nums text-[#1C1917] mt-0.5">
                {prev.value} {series.unit}
              </div>
            </div>
            <div className="bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-3">
              <div className="text-xs text-[#78716C]">Latest ({latest.date})</div>
              <div className="text-sm sm:text-base font-bold tabular-nums text-[#1C1917] mt-0.5">
                {latest.value} {series.unit}
              </div>
            </div>
            <div className="bg-[#F0FDFA] border border-[#CCFBF1] rounded-2xl p-3">
              <div className="text-xs text-[#0F766E]">Change since 2023</div>
              <div className="text-sm sm:text-base font-bold tabular-nums text-[#0D9488] mt-0.5">
                {deltaSign}
                {overallDelta} {series.unit}
              </div>
            </div>
          </div>

          {/* Positive Takeaway */}
          <div className="rounded-2xl p-4 bg-gradient-to-r from-[#F0FDFA] to-[#ECFDF5] border border-[#CCFBF1] space-y-1">
            <div className="text-sm font-bold text-[#0F766E]">{series.headline}</div>
            <div className="text-xs text-[#115E59]">{series.subline}</div>
          </div>

          {/* Animated SVG Line Chart */}
          <div className="relative bg-[#FAF8F4] border border-[#EFECE6] rounded-2xl p-4">
            <div className="w-full overflow-x-auto no-scrollbar">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full min-w-[340px] h-auto overflow-visible"
                role="img"
                aria-label={`${series.label} trend chart`}
              >
                <defs>
                  <linearGradient id="trendAreaFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#0D9488" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect
                  x={padL}
                  y={bandTop}
                  width={W - padL - padR}
                  height={Math.max(4, bandBottom - bandTop)}
                  fill="#10B981"
                  fillOpacity="0.12"
                  rx="8"
                />
                <text
                  x={W - padR - 6}
                  y={bandTop + 15}
                  textAnchor="end"
                  fill="#059669"
                  fontSize="12"
                  fontWeight="600"
                >
                  Lab range ({series.refLow}–{series.refHigh})
                </text>
                <path d={areaD} fill="url(#trendAreaFill)" />
                <path
                  ref={lineRef}
                  d={pathD}
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {coords.map((c, idx) => (
                  <g
                    key={c.date}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={hoveredIdx === idx ? 8 : 6.5}
                      fill="#0D9488"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                      className="transition-all duration-200"
                    />
                    <text
                      x={c.x}
                      y={c.y - 13}
                      textAnchor="middle"
                      fill="#1C1917"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {c.value} {series.unit}
                    </text>
                    <text
                      x={c.x}
                      y={H - 10}
                      textAnchor="middle"
                      fill="#78716C"
                      fontSize="12"
                    >
                      {c.date}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {hoveredIdx !== null && pts[hoveredIdx] && (
              <div
                className="absolute top-3 bg-white border border-[#CCFBF1] rounded-xl px-3 py-2 shadow-lg text-xs pointer-events-none animate-pop"
                style={{ left: `${Math.min(68, hoveredIdx * 32 + 8)}%` }}
              >
                <div className="font-bold text-[#1C1917]">
                  {pts[hoveredIdx].value} {series.unit}
                </div>
                <div className="text-[#0F766E]">
                  {pts[hoveredIdx].note} • {pts[hoveredIdx].lab}
                </div>
                <div className="text-[#78716C]">{pts[hoveredIdx].date}</div>
              </div>
            )}
          </div>

          {/* Unit & Method Compatibility Guardrail */}
          <div className="flex items-start gap-2.5 text-xs text-[#57534E] bg-[#FFFBEB]/85 border border-[#FEF3C7] rounded-2xl p-3.5">
            <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>{series.guardNote}</span>
          </div>
        </section>

        {/* Right: Understand My Report */}
        <section className="lg:col-span-5 premium-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#1C1917]">
                Understand my report
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                Plain-language explanations — never diagnoses or prescribes.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-[#F0FDFA] text-[#0F766E]">
              <Sparkles className="w-3 h-3" />
              Guided
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(QA_PRESETS).map(([key, item]) => (
              <button
                key={key}
                onClick={() => askQuestion(item.q, item.a)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#44403C] hover:border-[#0D9488] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer transition"
              >
                {item.q}
              </button>
            ))}
          </div>

          <div className="space-y-3 min-h-[140px]">
            <div className="flex justify-end">
              <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white text-xs px-4 py-2.5 rounded-2xl rounded-br-sm max-w-[85%] shadow-xs">
                {qaItem.q}
              </div>
            </div>

            {typing ? (
              <div className="flex justify-start">
                <div className="bg-[#FAF8F4] border border-[#EFECE6] px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] dot-1" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] dot-2" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] dot-3" />
                </div>
              </div>
            ) : (
              <div className="flex justify-start animate-panel">
                <div className="bg-[#FAF8F4] border border-[#EFECE6] text-[#1C1917] text-xs px-4 py-3 rounded-2xl rounded-bl-sm leading-relaxed">
                  {qaItem.a}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleCustomAsk} className="flex gap-2 pt-1">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Ask about a test or medical term..."
              className="flex-1 text-sm bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] placeholder:text-[#A8A29E] rounded-full px-4 py-2.5 focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
            />
            <button
              type="submit"
              className="text-sm font-semibold px-4 py-2.5 rounded-full bg-[#0D9488] text-white hover:bg-[#0F766E] active:scale-95 cursor-pointer transition inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Ask
            </button>
          </form>

          <p className="text-xs text-[#78716C] leading-relaxed">
            Educational summary grounded in your uploaded reports. Always discuss clinical
            decisions with your doctor.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
