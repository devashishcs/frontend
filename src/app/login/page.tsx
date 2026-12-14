"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Heart, Lock, ShieldCheck } from "lucide-react";
import { useHealthData } from "@/components/HealthDataContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useHealthData();
  const [email, setEmail] = useState("aarav.sharma@example.com");
  const [password, setPassword] = useState("HealthVault#2025");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email and password.");
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    if (!result.ok) {
      setError(result.error ?? "Unable to sign in.");
      setLoading(false);
      return;
    }
    router.push("/timeline");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch animate-panel">
        {/* Left Warm Reassurance Panel */}
        <div className="md:col-span-5 premium-card rounded-3xl p-7 bg-gradient-to-br from-[#F0FDFA] via-white to-[#FFFBEB]/60 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center shadow-sm">
                <Heart className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <span className="text-lg font-bold text-[#1C1917]">HealthHistory</span>
            </Link>

            <h1 className="text-2xl font-bold text-[#1C1917] leading-snug pt-2">
              Welcome back to your private health vault.
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Your reports, trends, and doctor-ready summaries are encrypted and waiting right
              where you left them.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#57534E]">
            <div className="flex items-center gap-2 bg-white/80 border border-[#EFECE6] rounded-2xl p-3">
              <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Private document storage — never public URLs</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 border border-[#EFECE6] rounded-2xl p-3">
              <Lock className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>DPDP-aligned consent &amp; full export control</span>
            </div>
          </div>
        </div>

        {/* Right Login Form Card */}
        <div className="md:col-span-7 premium-card rounded-3xl p-7 sm:p-9 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#1C1917]">Sign in</h2>
            <p className="text-xs sm:text-sm text-[#78716C]">
              Enter your credentials or use the pre-filled demo account.
            </p>
          </div>

          {error && (
            <div className="text-xs font-medium text-[#BE123C] bg-[#FFF1F2] border border-[#FECDD3] rounded-2xl px-4 py-3 animate-pop">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#57534E]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-2xl px-4 py-3 focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#57534E]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-sm bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-2xl pl-4 pr-11 py-3 focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-sm font-semibold py-3.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_10px_24px_-6px_rgba(13,148,136,0.55)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <span>Unlocking your vault...</span>
              ) : (
                <>
                  <span>Sign in to Timeline</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-center text-[#78716C]">
            New to HealthHistory?{" "}
            <Link href="/signup" className="font-semibold text-[#0D9488] hover:underline">
              Create your private account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
