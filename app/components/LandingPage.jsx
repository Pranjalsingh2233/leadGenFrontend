"use client";

import Link from "next/link";
import {
  Zap,
  Search,
  SlidersHorizontal,
  FolderKanban,
  DatabaseZap,
  BarChart3,
  Download,
  ArrowRight,
  CheckCircle2,
  Globe,
  Phone,
  ShieldAlert,
  Star,
  Sparkles,
  Building2,
  Layers,
} from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    color: "text-[#387ED1]",
    bg: "bg-[#e8f0fb]",
    title: "Live Business Discovery",
    desc: "Query verified Google My Business listings by keyword, country, and state with configurable batch sizes and seamless Load More pagination.",
  },
  {
    icon: SlidersHorizontal,
    color: "text-amber-600",
    bg: "bg-amber-50",
    title: "Server-Side Opportunity Filters",
    desc: "Filter directly on DataForSEO for businesses without a website, unclaimed profiles, phone availability, or 4★+ ratings before saving.",
  },
  {
    icon: DatabaseZap,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    title: "Redis Caching & Rate Limiting",
    desc: "Identical searches serve cached results in milliseconds at 0 credit cost, backed by fail-open Redis caching and tiered IP rate limiters.",
  },
  {
    icon: FolderKanban,
    color: "text-violet-600",
    bg: "bg-violet-50",
    title: "Custom Lists & Outreach CRM",
    desc: "Save leads idempotently without duplicates, organize them into color-coded lists, and track 8 outreach stages from New to Closed Won.",
  },
  {
    icon: BarChart3,
    color: "text-sky-600",
    bg: "bg-sky-50",
    title: "Credit & Cost Analytics",
    desc: "Monitor remaining plan credits, monthly search volume, and real-time DataForSEO API spend with interactive Recharts visualizations.",
  },
  {
    icon: Download,
    color: "text-rose-600",
    bg: "bg-rose-50",
    title: "Rich Profiles & CSV Export",
    desc: "Inspect opening hours, Google photos, attributes, and review distributions in a detail drawer, or export filtered leads straight to CSV.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Search & Filter Prospects",
    desc: "Pick a niche, country, and state—then apply high-intent filters like No Website or Unclaimed to surface businesses that actually need your service.",
  },
  {
    num: "02",
    title: "Save to Color-Coded Lists",
    desc: "Select individual or bulk leads and save them directly into custom campaign lists with automatic MongoDB deduplication.",
  },
  {
    num: "03",
    title: "Track Pipeline & Export",
    desc: "Update outreach status as you pitch prospects, review business details anytime, or export clean spreadsheets for your dialer or CRM.",
  },
];

const SAMPLE_ROWS = [
  {
    name: "Apex Dental Care",
    category: "Dentist · Manchester, GB",
    phone: "+44 161 496 0821",
    website: false,
    claimed: false,
    rating: "4.9",
    reviews: 64,
    list: "No-Website Clinics",
    listColor: "#f59e0b",
  },
  {
    name: "Northgate Plumbing & Heating",
    category: "Plumber · Leeds, GB",
    phone: "+44 113 496 0194",
    website: false,
    claimed: true,
    rating: "4.7",
    reviews: 39,
    list: "Local Trades",
    listColor: "#387ED1",
  },
  {
    name: "Velvet Crust Bakery",
    category: "Bakery · Bristol, GB",
    phone: "+44 117 496 0512",
    website: true,
    claimed: false,
    rating: "4.8",
    reviews: 112,
    list: "Unclaimed Food",
    listColor: "#10b981",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#387ED1] shadow-sm shadow-[#387ED1]/25">
              <Zap size={18} className="text-white fill-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              LeadGen<span className="text-[#387ED1]">Pro</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-[#387ED1] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#387ED1] transition-colors">
              How It Works
            </a>
            <a href="#use-cases" className="hover:text-[#387ED1] transition-colors">
              Who It&apos;s For
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#387ED1] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#2d6bb5] transition-all active:scale-[0.98]"
            >
              <span>Start Free</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-[#eef4fc] via-[#f8f9fb] to-[#f8f9fb]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full bg-[#387ED1]/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#387ED1]/25 bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#387ED1] shadow-2xs">
              <Sparkles size={13} />
              B2B Local Lead Discovery &amp; Outreach CRM
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Turn Google Business Listings Into{" "}
              <span className="text-[#387ED1]">Ready-to-Pitch Leads</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed">
              LeadGen Pro helps agencies, freelancers, and B2B sales teams discover
              verified local businesses, filter for high-intent gaps like{" "}
              <span className="font-semibold text-slate-800">No Website</span> or{" "}
              <span className="font-semibold text-slate-800">Unclaimed Profiles</span>,
              organize prospects into custom lists, and export clean CSV campaigns.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-[#387ED1] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#387ED1]/20 hover:bg-[#2d6bb5] transition-all active:scale-[0.98]"
              >
                <span>Create Free Account (50 Credits)</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50 transition-colors"
              >
                Sign In to Workspace
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" />
                Server-side DataForSEO filters
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" />
                Redis-cached repeat searches (0 credits)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" />
                Built-in CRM pipeline &amp; CSV export
              </span>
            </div>
          </div>

          {/* Realistic Product UI Preview Card */}
          <div className="mt-12 rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-2xl shadow-slate-300/40 ring-1 ring-slate-900/5">
            {/* Mock Browser / Toolbar Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                  Live Search Workspace Preview
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fb] px-2.5 py-1 font-semibold text-[#387ED1]">
                  <Search size={11} /> &quot;Dentists&quot; · United Kingdom
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700">
                  No Website
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                  <DatabaseZap size={11} /> Redis Cache Ready
                </span>
              </div>
            </div>

            {/* Sample Leads Preview Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 px-3">Business</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Opportunity Signal</th>
                    <th className="py-2.5 px-3">Rating</th>
                    <th className="py-2.5 px-3 text-right">CRM List</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={row.name} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f0fb] text-[11px] font-bold text-[#387ED1]">
                            {row.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{row.name}</p>
                            <p className="text-[11px] text-slate-400">{row.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Phone size={11} className="text-slate-400" />
                          {row.phone}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              row.website
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            <Globe size={10} />
                            {row.website ? "Has Website" : "No Website"}
                          </span>
                          {!row.claimed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                              <ShieldAlert size={10} />
                              Unclaimed
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Star size={11} className="fill-amber-400 text-amber-400" />
                          {row.rating}
                          <span className="font-normal text-slate-400">({row.reviews})</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: row.listColor }}
                          />
                          {row.list}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#387ED1]">
            What This Project Delivers
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Built End-to-End for Real B2B Prospecting
          </h2>
          <p className="mt-2.5 text-sm text-slate-500">
            From live geospatial business discovery and Redis query caching to custom CRM lists, usage analytics, and CSV exports.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, color, bg, title, desc }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}>
                <Icon size={19} className={color} />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#387ED1]">
              3-Step Workflow
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              From Search Query to Outreach List in Seconds
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="relative rounded-2xl border border-slate-200 bg-[#f8f9fb] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#387ED1] text-xs font-bold text-white">
                  {step.num}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section id="use-cases" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0fb] text-[#387ED1]">
              <Globe size={18} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Web Design &amp; SEO Agencies
            </h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Filter specifically for high-rated businesses with <strong className="text-slate-700">No Website</strong> to pitch modern sites and local SEO retainers.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Building2 size={18} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Local Marketing Consultants
            </h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Spot <strong className="text-slate-700">Unclaimed Profiles</strong> in target cities and help owners verify, optimize, and grow their Maps visibility.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Layers size={18} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Outbound B2B Sales Teams
            </h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Require <strong className="text-slate-700">Has Phone</strong> on every search, organize prospects into lists, track pipeline status, and export CSVs.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2d6bb5] to-[#387ED1] px-6 py-12 text-center text-white shadow-xl shadow-[#387ED1]/20 sm:px-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to find your next B2B clients?
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-blue-100">
            Create an account in seconds with 50 free credits—search live listings, filter outreach opportunities, and save directly to custom lists.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#387ED1] shadow-sm hover:bg-blue-50 transition-colors"
            >
              <span>Get Started Free</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#387ED1]">
              <Zap size={14} className="text-white fill-white" />
            </div>
            <span className="text-sm font-bold text-slate-900">
              LeadGen<span className="text-[#387ED1]">Pro</span>
            </span>
            <span className="text-xs text-slate-400">· © 2026</span>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium text-slate-500">
            <Link href="/signup" className="hover:text-[#387ED1] transition-colors">
              Sign Up
            </Link>
            <Link href="/login" className="hover:text-[#387ED1] transition-colors">
              Sign In
            </Link>
            <Link href="/forgot-password" className="hover:text-[#387ED1] transition-colors">
              Reset Password
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
