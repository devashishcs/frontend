"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Heart, ShieldCheck } from "lucide-react";
import { useHealthData } from "@/components/HealthDataContext";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useHealthData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength =
    password.length >= 10 && /[A-Z]/.test(password) && /\d/.test(password)
      ? { label: "Strong", pct: 100, color: "bg-[#10B981]", text: "text-[#059669]" }
      : password.length >= 6
        ? { label: "Fair", pct: 60, color: "bg-[#F59E0B]", text: "text-[#D97706]" }
        : password.length > 0
          ? { label: "Too short", pct: 25, color: "bg-[#F43F5E]", text: "text-[#E11D48]" }
          : { label: "", pct: 0, color: "bg-[#E7E5E4]", text: "text-[#78716C]" };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Please fill your name, a valid email, and a password of at least 6 characters.");
      return;
    }
    if (!dpdpConsent) {
      setError("Please review and accept the privacy & data protection consent to continue.");
      return;
    }
    setLoading(true);
    const result = await signup(name.trim(), email.trim(), password, dpdpConsent);
    if (!result.ok) {
      setError(result.error ?? "Unable to create account.");
      setLoading(false);
      return;
    }
    router.push("/timeline");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch animate-panel">
        {/* Left Promise Panel */}
        <div className="md:col-span-5 premium-card rounded-3xl p-7 bg-gradient-to-br from-[#FFFBEB]/70 via-white to-[#F0FDFA] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center shadow-sm">
                <Heart className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <span className="text-lg font-bold text-[#1C1917]">HealthHistory</span>
            </Link>

            <h1 className="text-2xl font-bold text-[#1C1917] leading-snug pt-2">
              Build a lifelong health record you actually understand.
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Start by uploading one blood test or prescription. We keep your files encrypted and
              always give you the final say.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-[#44403C]">
            {[
              "Upload PDF, JPG, and PNG medical records",
              "Verify AI-extracted results before saving",
              "Export or delete your entire vault anytime",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 bg-white/80 border border-[#EFECE6] rounded-2xl p-3">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Signup Card */}
        <div className="md:col-span-7 premium-card rounded-3xl p-7 sm:p-9 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#1C1917]">Create your account</h2>
            <p className="text-xs sm:text-sm text-[#78716C]">
              Takes less than a minute. No credit card required.
            </p>
          </div>

          {error && (
            <div className="text-xs font-medium text-[#BE123C] bg-[#FFF1F2] border border-[#FECDD3] rounded-2xl px-4 py-3 animate-pop">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-semibold text-[#57534E]">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full text-sm bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-2xl px-4 py-3 focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-semibold text-[#57534E]">
                Email address
              </label>
              <input
                id="signup-email"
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
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-[#57534E]"
                >
                  Password
                </label>
                {strength.label && (
                  <span className={`text-xs font-semibold ${strength.text}`}>{strength.label}</span>
                )}
              </div>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              {password.length > 0 && (
                <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                    style={{ width: `${strength.pct}%` }}
                  />
                </div>
              )}
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] cursor-pointer text-xs text-[#44403C] leading-relaxed">
              <input
                type="checkbox"
                checked={dpdpConsent}
                onChange={(e) => setDpdpConsent(e.target.checked)}
                className="mt-0.5 accent-[#0D9488] w-4 h-4 rounded shrink-0"
              />
              <span>
                <strong className="text-[#1C1917] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
                  Privacy &amp; DPDP Consent:
                </strong>{" "}
                I consent to encrypted storage of my personal health documents and understand I can
                export or permanently delete my records anytime.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-sm font-semibold py-3.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_10px_24px_-6px_rgba(13,148,136,0.55)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <span>Creating your private vault...</span>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-center text-[#78716C]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#0D9488] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
