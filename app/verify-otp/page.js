"use client";
import { Suspense, useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { verifyOtp, resendOtp } from "../../services/userApi";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login } = useAuth();

  const paramEmail = searchParams.get("email") || "";
  const authEmail = typeof user === "object" && user?.email ? user.email : "";

  const [customEmail, setCustomEmail] = useState(null);
  const email = customEmail ?? (paramEmail || authEmail);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index, value) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      // Handle paste or autofill into a single box
      const chars = cleaned.slice(0, 6).split("");
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((ch, i) => {
          if (index + i < 6) next[index + i] = ch;
        });
        return next;
      });
      const focusIdx = Math.min(5, index + chars.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const otp = digits.join("");
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP code.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp({ email: email.trim(), otp });
      if (res?.success) {
        if (res.user && res.token) {
          login(res.user, res.token);
        }
        setVerified(true);
        toast.success("Email verified successfully!");
        setTimeout(() => router.push("/"), 1500);
      } else {
        toast.error(res?.message || "Invalid OTP code.");
      }
    } catch (err) {
      toast.error(err?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error("Enter your email address to resend the OTP.");
      return;
    }

    setResending(true);
    try {
      const res = await resendOtp(email.trim());
      if (res?.success) {
        toast.success(res.message || "A new verification code has been sent.");
        setCooldown(60);
      } else {
        toast.error(res?.message || "Failed to resend OTP.");
      }
    } catch (err) {
      toast.error(err?.message || "Could not resend OTP.");
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={24} />
        </div>
        <h1 className="text-lg font-bold text-slate-900 mb-1">Email verified!</h1>
        <p className="text-xs text-slate-500 mb-6">
          Your account is verified. Redirecting to your dashboard…
        </p>
        <Link
          href="/"
          className="flex h-10 w-full items-center justify-center rounded-xl bg-[#387ED1] text-sm font-semibold text-white hover:bg-[#2d6bb5] transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#e8f0fb] text-[#387ED1]">
        <ShieldCheck size={22} />
      </div>
      <h1 className="text-xl font-bold text-slate-900 text-center mb-1">
        Verify your email
      </h1>
      <p className="text-xs text-slate-500 text-center mb-6">
        Enter the 6-digit code sent to your inbox. Valid for 10 minutes.
      </p>

      <form onSubmit={handleVerify} className="space-y-4">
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
              onChange={(e) => setCustomEmail(e.target.value)}
              placeholder="you@company.com"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            6-digit verification code
          </label>
          <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                aria-label={`OTP digit ${idx + 1}`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 text-center text-base font-bold text-slate-900 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#387ED1] text-sm font-semibold text-white hover:bg-[#2d6bb5] disabled:opacity-60 transition-all"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Verifying…
            </>
          ) : (
            "Verify Email"
          )}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="inline-flex items-center gap-1.5 font-medium text-[#387ED1] hover:underline disabled:text-slate-400 disabled:no-underline"
        >
          <RefreshCw size={12} className={resending ? "animate-spin" : ""} />
          {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending…" : "Resend OTP"}
        </button>

        <Link href="/" className="text-slate-500 hover:text-slate-700">
          Skip for now →
        </Link>
      </div>
    </>
  );
}

export default function VerifyOtpPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#387ED1]">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            LeadGen<span className="text-[#387ED1]">Pro</span>
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-8 text-slate-400 text-xs">
                <Loader2 size={18} className="animate-spin mr-2" /> Loading…
              </div>
            }
          >
            <VerifyOtpForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
