"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import apiClient from "../../services/apiClient";
import {
  BarChart, Bar, ResponsiveContainer, Tooltip, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Zap, TrendingUp, DollarSign, Activity, Loader2, AlertCircle, Search } from "lucide-react";

export default function ApiUsagePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();

  const [usageData, setUsageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          setError(res.data?.message || "Failed to load usage statistics.");
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.status === 401) {
          router.push("/login");
          return;
        }
        setError(err?.message || "Failed to load API usage.");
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
      label: "Total API Calls",
      value: summary.totalSearches.toLocaleString(),
      icon: Activity,
      color: "text-[#387ED1]",
      bg: "bg-[#e8f0fb]",
    },
    {
      label: "Credits Used",
      value: summary.totalCreditsUsed.toLocaleString(),
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      label: "Credits Remaining",
      value: summary.creditsRemaining.toLocaleString(),
      icon: TrendingUp,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
    },
    {
      label: "Total API Cost",
      value: `$${Number(summary.totalCost || 0).toFixed(4)}`,
      icon: DollarSign,
      color: "text-violet-500",
      bg: "bg-violet-50",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">API Usage</h2>
            <p className="mt-1 text-sm text-slate-500">
              Monitor your real-time credit balance, searches, and DataForSEO costs.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400">
              <Loader2 size={24} className="animate-spin mr-2" />
              Loading API usage…
            </div>
          ) : (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statCards.map(({ label, value, icon: Icon, color, bg }) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
                      <Icon size={17} className={color} />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Credit Progress Bar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Credit Balance — {summary.plan} Plan
                  </h3>
                  <span className="text-xs text-slate-500">
                    {summary.creditsRemaining.toLocaleString()} / {summary.planCreditsLimit.toLocaleString()} remaining
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-[#387ED1] transition-all"
                    style={{ width: `${remainingPct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {remainingPct}% of plan credits remaining · 1 credit per 25 leads searched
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
