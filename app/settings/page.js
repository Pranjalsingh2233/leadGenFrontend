"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  User,
  Mail,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Zap,
  ArrowRight,
  Trash2,
} from "lucide-react";

function SettingsSection({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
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

  const initials = username && username !== "—" ? username.slice(0, 2).toUpperCase() : "LG";
  const pct =
    planCreditsLimit > 0
      ? Math.min(100, Math.round((credits / planCreditsLimit) * 100))
      : 0;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 min-w-0 flex-col pl-64">
        <Header />
        <main className="flex-1 min-w-0 px-6 py-6 space-y-6 max-w-4xl">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Account Settings</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your profile information, verification status, plan quota, and account security.
            </p>
          </div>

          {/* Profile Hero Banner */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-[#e8f0fb] via-[#f0f6ff] to-slate-50"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#387ED1] text-lg font-bold text-white shadow-sm ring-4 ring-white">
                  {initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{username}</h3>
                    {emailVerifiedAt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                        <ShieldCheck size={11} /> Verified
                      </span>
                    ) : (
                      <Link
                        href={`/verify-otp${email !== "—" ? `?email=${encodeURIComponent(email)}` : ""}`}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/70 hover:bg-amber-100 transition-colors"
                      >
                        <ShieldAlert size={11} /> Unverified · Verify now
                      </Link>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[#387ED1]/20 bg-[#f0f6ff] px-4 py-2">
                <Zap size={15} className="text-[#387ED1] fill-[#387ED1]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#387ED1]">
                    {plan} Plan
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {credits.toLocaleString()} credits left
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    Email
                  </label>
                  <div className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800">
                    <Mail size={15} className="text-slate-400 shrink-0" />
                    <span>{email}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-700">Plan Credit Quota</span>
                    <span className="font-semibold text-[#387ED1]">
                      {credits.toLocaleString()} / {planCreditsLimit.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="h-full rounded-full bg-[#387ED1] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">{pct}% available</span>
                    <Link
                      href="/api-usage"
                      className="text-xs font-semibold text-[#387ED1] hover:underline"
                    >
                      View usage →
                    </Link>
                  </div>
                </div>
              </div>
            </SettingsSection>

            {/* Security + Danger Zone */}
            <div className="space-y-6">
              <SettingsSection
                title="Security"
                description="Reset your account password securely via an email verification link."
              >
                <Link
                  href="/forgot-password"
                  className="inline-flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-[#387ED1] hover:bg-[#f0f6ff] hover:text-[#387ED1] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <KeyRound size={15} className="text-[#387ED1]" />
                    Reset Password via Email
                  </span>
                  <ArrowRight size={14} />
                </Link>
              </SettingsSection>

              <SettingsSection
                title="Danger Zone"
                description="Permanently delete your account and saved CRM data."
              >
                <button
                  type="button"
                  onClick={() => toast.info("Please contact support to delete your account.")}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                  Delete Account
                </button>
              </SettingsSection>
            </div>
          </div>
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}
