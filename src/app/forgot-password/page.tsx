"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Heart, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md premium-card rounded-3xl p-7 sm:p-9 space-y-6 animate-panel">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center shadow-sm">
            <Heart className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <span className="text-base font-bold text-[#1C1917]">HealthHistory</span>
        </Link>

        {!sent ? (
          <>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#1C1917]">Reset your password</h1>
              <p className="text-xs sm:text-sm text-[#78716C] leading-relaxed">
                Enter the email linked to your account and we’ll send a secure recovery link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="block text-xs font-semibold text-[#57534E]">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full text-sm bg-[#FAF8F4] border border-[#E7E5E4] text-[#1C1917] rounded-2xl pl-10 pr-4 py-3 focus:outline-none focus:border-[#0D9488] focus:ring-4 focus:ring-[#CCFBF1]/60 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full text-sm font-semibold py-3.5 rounded-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-white hover:shadow-[0_10px_24px_-6px_rgba(13,148,136,0.55)] active:scale-[0.99] transition cursor-pointer"
              >
                Send Recovery Link
              </button>
            </form>
          </>
        ) : (
          <div className="space-y-4 py-2 animate-pop">
            <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#1C1917]">Check your inbox</h1>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                If an account exists for <strong className="text-[#1C1917]">{email}</strong>, a
                password recovery link has been sent.
              </p>
            </div>
          </div>
        )}

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign in
        </Link>
      </div>
    </div>
  );
}
