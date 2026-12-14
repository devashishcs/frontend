"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileCheck2,
  Heart,
  Lock,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav */}
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0D9488] via-[#14B8A6] to-[#2DD4BF] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(13,148,136,0.45)]">
            <Heart className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#1C1917]">HealthHistory</span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-full bg-white border border-[#E7E5E4] text-[#44403C] hover:border-[#0D9488]/40 hover:text-[#0F766E] transition"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_8px_20px_-6px_rgba(13,148,136,0.55)] transition"
          >
            Create account
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-12">
        <section className="premium-card rounded-[2rem] p-7 sm:p-12 bg-gradient-to-br from-white via-white to-[#F0FDFA]/80 animate-panel">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E] bg-[#ECFDF5] border border-[#A7F3D0]/70 px-3.5 py-1.5 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              Private, encrypted &amp; built for life
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] leading-[1.15]">
              Your entire medical history,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D9488] to-[#059669]">
                organized, understood,
              </span>{" "}
              and ready when you need it.
            </h1>

            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl">
              Upload blood tests, prescriptions, scans, and vaccination records. HealthHistory
              builds your chronological timeline, compares compatible results over years, and
              prepares a clean doctor-ready summary in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/timeline"
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_12px_26px_-6px_rgba(13,148,136,0.55)] active:scale-[0.98] transition-all"
              >
                Open Live App Workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3.5 rounded-full bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] hover:border-[#0D9488]/40 hover:bg-white transition"
              >
                Create Free Vault
              </Link>
            </div>
          </div>
        </section>

        {/* 4 Essential Pillars */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Clock,
              bg: "bg-[#F0FDFA]",
              color: "text-[#0D9488]",
              title: "Personal Timeline",
              desc: "Every blood test, prescription, scan, and consultation neatly sorted by date.",
              href: "/timeline",
            },
            {
              icon: Sparkles,
              bg: "bg-[#FFFBEB]",
              color: "text-[#D97706]",
              title: "AI Read + You Verify",
              desc: "Extracts dates, labs, and test values with side-by-side editing so nothing is wrong.",
              href: "/upload",
            },
            {
              icon: TrendingUp,
              bg: "bg-[#ECFDF5]",
              color: "text-[#059669]",
              title: "Historical Trends",
              desc: "Track Haemoglobin or Vitamin D across years without mixing incompatible units.",
              href: "/trends",
            },
            {
              icon: FileCheck2,
              bg: "bg-[#EFF6FF]",
              color: "text-[#2563EB]",
              title: "Doctor Visit Pack",
              desc: "One-page clinical brief with allergies, medicines, surgeries, and lab links.",
              href: "/summary",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="premium-card card-interactive animate-item rounded-3xl p-5 space-y-3 block"
              >
                <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#1C1917]">{item.title}</h2>
                <p className="text-xs text-[#57534E] leading-relaxed">{item.desc}</p>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
