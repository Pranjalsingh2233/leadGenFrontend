"use client";

import Link from "next/link";
import { Zap, MapPinOff, ArrowLeft, Search, Bookmark } from "lucide-react";
import { useAuth } from "./context/AuthContext";

export default function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef4fc] via-[#f8f9fb] to-white flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[620px] -translate-x-1/2 rounded-full bg-[#387ED1]/10 blur-3xl"
      />

      <div className="relative w-full max-w-md text-center slide-in">
        {/* Brand */}
        <Link href="/" className="inline-flex items-center gap-2.5 mb-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#387ED1] shadow-md shadow-[#387ED1]/25">
            <Zap size={20} className="text-white fill-white" />
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">
            LeadGen<span className="text-[#387ED1]">Pro</span>
          </span>
        </Link>

        {/* 404 Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl shadow-slate-200/50 ring-1 ring-slate-900/5">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f0fb] text-[#387ED1]">
            <MapPinOff size={26} />
          </div>

          <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold tracking-widest text-slate-500">
            ERROR 404
          </span>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Looks like this coordinate isn&apos;t on the map. The page you&apos;re looking for may have moved or doesn&apos;t exist.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#387ED1] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#2d6bb5] transition-colors"
            >
              <ArrowLeft size={15} />
              {user ? "Back to Dashboard" : "Go to Home"}
            </Link>

            {user ? (
              <Link
                href="/saved-lists"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Bookmark size={15} className="text-[#387ED1]" />
                Saved Lists
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Search size={15} className="text-[#387ED1]" />
                Sign In
              </Link>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          © 2026 LeadGen Pro · Google My Business Intelligence
        </p>
      </div>
    </div>
  );
}
