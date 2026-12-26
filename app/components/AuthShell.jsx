"use client";

import { Zap } from "lucide-react";

export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef4fc] via-[#f8f9fb] to-white flex items-center justify-center p-4">
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-[#387ED1]/10 blur-3xl"
      />

      <div className="relative w-full max-w-md slide-in">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#387ED1] shadow-md shadow-[#387ED1]/25">
              <Zap size={20} className="text-white fill-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              LeadGen<span className="text-[#387ED1]">Pro</span>
            </span>
          </div>
          <p className="mt-2 text-xs font-medium text-slate-500">
            Verified B2B Lead Discovery &amp; Outreach CRM
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl shadow-slate-200/50 ring-1 ring-slate-900/5">
          {children}
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-400">
          © 2026 LeadGen Pro · Google My Business Intelligence
        </p>
      </div>
    </div>
  );
}
