"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  FileText,
  Heart,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Clock,
} from "lucide-react";
import { useHealthData } from "./HealthDataContext";

const NAV_ITEMS = [
  { href: "/timeline", label: "My Timeline", icon: Clock },
  { href: "/trends", label: "Trends & Insights", icon: TrendingUp },
  { href: "/upload", label: "Add & Review", icon: Plus },
  { href: "/summary", label: "Doctor Visit Pack", icon: FileText },
  { href: "/privacy", label: "Privacy & Data", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, authChecked, toastMessage, logout } = useHealthData();
  const navRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [sliderStyle, setSliderStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 6,
    width: 110,
    ready: false,
  });

  const activeHref =
    NAV_ITEMS.find((item) => pathname.startsWith(item.href))?.href ?? "/timeline";

  useEffect(() => {
    if (authChecked && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authChecked, isAuthenticated, router]);

  useEffect(() => {
    const updateSlider = () => {
      const el = itemRefs.current[activeHref];
      if (!el) return;
      setSliderStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
      });
    };

    const raf = requestAnimationFrame(updateSlider);
    window.addEventListener("resize", updateSlider);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateSlider);
    };
  }, [activeHref, authChecked, isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (!authChecked || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="premium-card rounded-3xl px-6 py-5 flex items-center gap-3 text-sm font-medium text-[#57534E]">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center">
            <Heart className="w-4 h-4 animate-pulse" strokeWidth={2.2} />
          </div>
          <span>Checking your private vault session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Frosted Sticky Header */}
      <header className="no-print sticky top-0 z-40 backdrop-blur-xl bg-[#FAF8F4]/80 border-b border-[#1C1917]/[0.05]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0D9488] via-[#14B8A6] to-[#2DD4BF] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(13,148,136,0.45)] group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-[#1C1917]">
                  HealthHistory
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] bg-[#ECFDF5] border border-[#A7F3D0]/60 px-2.5 py-0.5 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#059669]" />
                  </span>
                  Private Vault
                </span>
              </div>
              <p className="text-xs text-[#78716C]">{user.name} • Personal Timeline</p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/upload"
              className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_8px_20px_-6px_rgba(13,148,136,0.55)] active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" strokeWidth={2.2} />
              Add a Report
            </Link>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="text-xs font-semibold px-3 py-2 rounded-full bg-white border border-[#E7E5E4] text-[#57534E] hover:text-[#1C1917] hover:border-[#D6D3D1] transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {/* Sliding Segmented Navigation Bar */}
        <div className="no-print flex justify-start sm:justify-center">
          <nav
            ref={navRef}
            className="relative inline-flex items-center p-1.5 rounded-full bg-white/90 border border-[#1C1917]/[0.07] shadow-sm overflow-x-auto no-scrollbar max-w-full"
            aria-label="Primary app navigation"
          >
            <div
              className="nav-pill-bg absolute top-1.5 h-[calc(100%-12px)] rounded-full bg-gradient-to-r from-[#0D9488] to-[#14B8A6] shadow-[0_4px_12px_-2px_rgba(13,148,136,0.38)] pointer-events-none"
              style={{
                left: 0,
                width: `${sliderStyle.width}px`,
                transform: `translateX(${sliderStyle.left}px)`,
                opacity: sliderStyle.ready ? 1 : 0,
              }}
            />
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={(el) => {
                    itemRefs.current[item.href] = el;
                  }}
                  className={`relative z-10 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded-full whitespace-nowrap transition-colors duration-200 ${
                    isActive ? "text-white" : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="animate-panel">{children}</div>
      </main>

      {/* Subtle Positive Footer */}
      <footer className="no-print max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 text-xs text-[#78716C] flex flex-wrap items-center justify-between gap-2 border-t border-[#1C1917]/[0.05]">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
          HealthHistory organizes &amp; explains medical records — never diagnoses or prescribes.
        </span>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-[#0F766E] transition">
            DPDP &amp; Privacy Controls
          </Link>
          <Link href="/login" className="hover:text-[#0F766E] transition">
            Switch Account
          </Link>
        </div>
      </footer>

      {/* Global Floating Toast */}
      {toastMessage && (
        <div className="no-print fixed bottom-6 right-6 z-50 bg-white border border-[#CCFBF1] text-[#1C1917] px-4 py-3 rounded-2xl shadow-[0_14px_34px_-8px_rgba(13,148,136,0.28)] text-xs sm:text-sm font-medium flex items-center gap-2.5 animate-pop">
          <span className="w-5 h-5 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
