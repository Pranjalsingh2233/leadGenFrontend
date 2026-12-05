"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { User, Mail, ShieldCheck, KeyRound, Zap, ArrowRight } from "lucide-react";

function SettingsSection({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 pb-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  if (authLoading) return null;

  const username =
    typeof user === "object" && user !== null ? user.username || "—" : user || "—";
  const email =
    typeof user === "object" && user !== null ? user.email || "—" : "—";
  const emailVerifiedAt =
    typeof user === "object" && user !== null ? user.emailVerifiedAt : null;
  const plan =
    typeof user === "object" && user !== null ? user.plan || "Free" : "Free";
  const credits =
    typeof user === "object" && user !== null && user.credits !== undefined
      ? user.credits
      : 50;
  const planCreditsLimit =
    typeof user === "object" && user !== null && user.planCreditsLimit !== undefined
      ? user.planCreditsLimit
      : 50;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6 space-y-6 max-w-2xl">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Settings</h2>
            <p className="mt-1 text-sm text-slate-500">
              View your account details, email verification, and security options.
            </p>
          </div>

          {/* Account Details */}
          <SettingsSection
            title="Account Details"
            description="Your registered profile and email verification status."
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Username
                </label>
                <div className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800">
                  <User size={15} className="text-slate-400 shrink-0" />
                  <span>{username}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-500">
                    Email
                  </label>
                  {emailVerifiedAt ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <ShieldCheck size={11} /> Verified
                    </span>
                  ) : (
                    <Link
                      href={`/verify-otp${email !== "—" ? `?email=${encodeURIComponent(email)}` : ""}`}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 hover:bg-amber-100 transition-colors"
                    >
                      Unverified · Verify now
                    </Link>
                  )}
                </div>
                <div className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800">
                  <Mail size={15} className="text-slate-400 shrink-0" />
                  <span>{email}</span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Zap size={15} className="text-[#387ED1]" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{plan} Plan</p>
                    <p className="text-[11px] text-slate-500">
                      {credits.toLocaleString()} / {planCreditsLimit.toLocaleString()} credits remaining
                    </p>
                  </div>
                </div>
                <Link
                  href="/api-usage"
                  className="text-xs font-medium text-[#387ED1] hover:underline"
                >
                  View usage →
                </Link>
              </div>
            </div>
          </SettingsSection>

          {/* Security */}
          <SettingsSection
            title="Security"
            description="Reset your account password securely via an email verification link."
          >
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#387ED1] hover:text-[#387ED1] transition-colors"
            >
              <KeyRound size={15} />
              Reset Password via Email
              <ArrowRight size={14} />
            </Link>
          </SettingsSection>

          {/* Danger Zone */}
          <SettingsSection title="Danger Zone" description="Irreversible account actions.">
            <button
              type="button"
              onClick={() => toast.info("Please contact support to delete your account.")}
              className="rounded-xl border border-rose-200 px-5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              Delete Account
            </button>
          </SettingsSection>
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}
