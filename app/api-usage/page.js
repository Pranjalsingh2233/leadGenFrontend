"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import apiClient from "../../services/apiClient";
import { toast } from "sonner";
import {
  BarChart, Bar, ResponsiveContainer, Tooltip, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Zap, TrendingUp, DollarSign, Activity, Search, ArrowRight } from "lucide-react";

export default function ApiUsagePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();

  const [usageData, setUsageData] = useState(null);
  const [loading, setLoading] = useState(true);

  const userId = typeof user === "object" && user !== null ? (user.id || user.username) : user;

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userId) return;
    let isMounted = true;

    apiClient.get("/user/usage")
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.success) {
          setUsageData(res.data);
          if (res.data.summary) {
            updateUser({
              credits: res.data.summary.creditsRemaining,
              plan: res.data.summary.plan,
              planCreditsLimit: res.data.summary.planCreditsLimit,
            });
          }
        } else {
          toast.error(res.data?.message || "Failed to load usage statistics.");
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.status === 401) {
          router.push("/login");
          return;
        }
        toast.error(err?.message || "Failed to load API usage.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId, authLoading, updateUser, router]);

  if (authLoading) return null;

  const summary = usageData?.summary || {
    creditsRemaining: typeof user === "object" && user?.credits !== undefined ? user.credits : 50,
    totalCreditsUsed: 0,
    totalSearches: 0,
    plan: typeof user === "object" && user?.plan ? user.plan : "Free",
    planCreditsLimit: typeof user === "object" && user?.planCreditsLimit !== undefined ? user.planCreditsLimit : 50,
    totalCost: 0,
  };

  const monthlyUsage = usageData?.monthlyUsage || [];
  const recentLogs = usageData?.recentLogs || [];

  const remainingPct = summary.planCreditsLimit > 0
    ? Math.min(100, Math.round((summary.creditsRemaining / summary.planCreditsLimit) * 100))
    : 0;

  const statCards = [
    {
      label: "Total API Searches",
      sub: "All live & cached searches",
      value: summary.totalSearches.toLocaleString(),
      icon: Activity,
      color: "text-[#387ED1]",
      bg: "bg-[#e8f0fb]",
    },
    {
      label: "Credits Used",
      sub: "Consumed on live lookups",
      value: summary.totalCreditsUsed.toLocaleString(),
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      label: "Credits Remaining",
      sub: `${remainingPct}% of ${summary.plan} quota`,
      value: summary.creditsRemaining.toLocaleString(),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Total API Cost",
      sub: "Cumulative DataForSEO spend",
      value: `$${Number(summary.totalCost || 0).toFixed(4)}`,
      icon: DollarSign,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 min-w-0 flex-col pl-64">
        <Header />
        <main className="flex-1 min-w-0 px-6 py-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">API Usage &amp; Credits</h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor your real-time credit balance, search volume, and DataForSEO costs.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#387ED1] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#2d6bb5] transition-colors"
            >
              <Search size={13} />
              Run New Search
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-32 rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="h-9 w-9 rounded-xl bg-slate-200" />
                    <div className="mt-4 h-6 w-20 rounded bg-slate-200" />
                    <div className="mt-2 h-3 w-28 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
              <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
                <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
              </div>
            </div>
          ) : (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statCards.map(({ label, sub, value, icon: Icon, color, bg }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md transition-all"
                  >
                    <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
                      <Icon size={17} className={color} />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5">{label}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{sub}</p>
                  </div>
                ))}
              </div>

              {/* Credit Progress Bar */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-semibold text-slate-800">
                      Credit Balance
                    </h3>
                    <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#387ED1]">
                      {summary.plan} Plan
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-600">
                    {summary.creditsRemaining.toLocaleString()} / {summary.planCreditsLimit.toLocaleString()} remaining
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#387ED1] to-[#60a5fa] transition-all duration-300"
                    style={{ width: `${remainingPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-slate-400">
                  {remainingPct}% of plan credits remaining · 1 credit per 25 leads searched · Cached searches cost 0 credits
                </p>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Monthly Usage Chart */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-slate-800 mb-5">
                    Monthly API Searches (Last 6 Months)
                  </h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={monthlyUsage} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                        cursor={{ fill: "#f8fafc" }}
                      />
                      <Bar dataKey="calls" name="Searches" radius={[6, 6, 0, 0]}>
                        {monthlyUsage.map((_, i) => (
                          <Cell key={i} fill={i === monthlyUsage.length - 1 ? "#387ED1" : "#387ED140"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Cost Over Time */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-slate-800 mb-5">
                    Monthly DataForSEO Cost ($)
                  </h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={monthlyUsage}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                        formatter={(v) => [`$${Number(v).toFixed(4)}`, "Cost"]}
                      />
                      <Line type="monotone" dataKey="cost" stroke="#387ED1" strokeWidth={2} dot={{ r: 4, fill: "#387ED1" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Search Activity */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Recent Search History
                  </h3>
                  <span className="text-xs text-slate-400">Last {recentLogs.length} searches</span>
                </div>

                {recentLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
                    <Search size={20} className="mb-2 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">No searches recorded yet</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Your search calls and credit deductions will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-3 text-left">Keyword</th>
                          <th className="px-4 py-3 text-left">Location</th>
                          <th className="px-4 py-3 text-left">Results</th>
                          <th className="px-4 py-3 text-left">Credits Used</th>
                          <th className="px-4 py-3 text-left">API Cost</th>
                          <th className="px-4 py-3 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentLogs.map((log, idx) => (
                          <tr
                            key={log._id}
                            className={`border-b border-slate-50 last:border-0 ${idx % 2 === 0 ? "bg-white" : "bg-slate-50/30"}`}
                          >
                            <td className="px-5 py-3 font-medium text-slate-800">{log.keyword || "—"}</td>
                            <td className="px-4 py-3 text-xs text-slate-500">{log.location || "—"}</td>
                            <td className="px-4 py-3 text-xs text-slate-700">{log.resultsCount ?? 0}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                                -{log.creditsUsed ?? 1}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              ${Number(log.apiCost || 0).toFixed(4)}
                            </td>
                            <td className="px-4 py-3 text-right text-xs text-slate-400">
                              {new Date(log.createdAt).toLocaleString("en-IN", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}
