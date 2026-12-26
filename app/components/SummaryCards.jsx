"use client";

import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import { Users, Globe, ShieldAlert, PhoneCall, Star } from "lucide-react";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-md text-xs font-medium text-slate-700">
        {payload[0].payload.label}: {payload[0].value}
      </div>
    );
  }
  return null;
};

export default function SummaryCards({ leads = [], totalApiCount = 0 }) {
  const totalCount = leads.length;
  const noWebsiteCount = leads.filter((l) => !l.website).length;
  const unclaimedCount = leads.filter((l) => !l.claimed).length;
  const phoneCount = leads.filter((l) => Boolean(l.phone)).length;

  const ratedLeads = leads.filter((l) => Number(l.rating) > 0);
  const avgRating =
    ratedLeads.length > 0
      ? (
          ratedLeads.reduce((acc, l) => acc + Number(l.rating), 0) /
          ratedLeads.length
        ).toFixed(1)
      : "—";

  const noWebsitePct =
    totalCount > 0 ? Math.round((noWebsiteCount / totalCount) * 100) : 0;
  const unclaimedPct =
    totalCount > 0 ? Math.round((unclaimedCount / totalCount) * 100) : 0;
  const phonePct =
    totalCount > 0 ? Math.round((phoneCount / totalCount) * 100) : 0;

  // Real rating distribution across current results (1★..5★)
  const ratingBuckets = [1, 2, 3, 4, 5].map((star) => ({
    label: `${star}★`,
    v: leads.filter((l) => Math.round(Number(l.rating || 0)) === star).length,
  }));

  return (
    <section
      aria-label="Lead summary statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* 1. Total Leads Shown + Rating Distribution */}
      <article
        id="total-leads"
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md transition-all"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0fb]">
              <Users size={17} className="text-[#387ED1]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
              {totalCount.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Leads Shown
            </p>
          </div>

          <div className="h-14 w-24 shrink-0" title="Rating breakdown (1★–5★)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingBuckets} barSize={8} barGap={3}>
                <Tooltip content={<CustomTooltip />} cursor={false} />
                <Bar dataKey="v" radius={[3, 3, 0, 0]}>
                  {ratingBuckets.map((entry, index) => (
                    <Cell
                      key={entry.label}
                      fill={index >= 3 ? "#387ED1" : "#93c5fd"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="font-medium text-slate-500">
            {totalApiCount > 0
              ? `${totalApiCount.toLocaleString()} total matches`
              : "Current search batch"}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
            <Star size={11} className="fill-amber-400 text-amber-400" />
            {avgRating} avg
          </span>
        </div>
      </article>

      {/* 2. Leads Without Website */}
      <article
        id="no-website"
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md transition-all"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50">
              <Globe size={17} className="text-amber-500" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
              {noWebsiteCount.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Without Website
            </p>
          </div>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            {noWebsitePct}%
          </span>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${noWebsitePct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
            Web design &amp; SEO outreach prospects
          </p>
        </div>
      </article>

      {/* 3. Unclaimed Profiles */}
      <article
        id="unclaimed"
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md transition-all"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50">
              <ShieldAlert size={17} className="text-rose-500" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
              {unclaimedCount.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Unclaimed Profiles
            </p>
          </div>
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
            {unclaimedPct}%
          </span>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-rose-400 transition-all duration-300"
              style={{ width: `${unclaimedPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
            High-intent local listing prospects
          </p>
        </div>
      </article>

      {/* 4. Phone Reachability */}
      <article
        id="phone-coverage"
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md transition-all"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
              <PhoneCall size={17} className="text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
              {phoneCount.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              With Phone Number
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {phonePct}%
          </span>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${phonePct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
            Ready for cold calling outreach
          </p>
        </div>
      </article>
    </section>
  );
}
