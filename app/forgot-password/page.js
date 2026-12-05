"use client";
import { useState } from "react";
import Link from "next/link";
import { Zap, Mail, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { forgotPassword } from "../../services/userApi";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      if (res?.success) {
        setSent(true);
        toast.success("Password reset link sent to your email!");
      } else {
        toast.error(res?.message || "Failed to send reset link.");
      }
    } catch (err) {
      toast.error(err?.message || "Could not process request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#387ED1]">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            LeadGen<span className="text-[#387ED1]">Pro</span>
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={24} />
              </div>
              <h1 className="text-lg font-bold text-slate-900 mb-1">Check your email</h1>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                We sent a password reset link to{" "}
                <span className="font-semibold text-slate-700">{email}</span>.
                The link expires in 10 minutes.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors mb-3"
              >
                Try a different email
              </button>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#387ED1] hover:underline"
              >
                <ArrowLeft size={13} />
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-slate-900 mb-1">Forgot password?</h1>
              <p className="text-sm text-slate-500 mb-6">
                Enter your email and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#387ED1] text-sm font-semibold text-white hover:bg-[#2d6bb5] disabled:opacity-60 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Sending link…
                    </>
                  ) : (
                    "Send reset link"
                  )}
                </button>
              </form>

              <div className="mt-5 text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#387ED1] transition-colors"
                >
                  <ArrowLeft size={13} />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
