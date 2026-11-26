"use client";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BarChart, Bar, ResponsiveContainer, Tooltip, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Zap, TrendingUp, DollarSign, Activity } from "lucide-react";

const mockMonthly = [
  { month: "Jun", calls: 120, cost: 1.31 },
  { month: "Jul", calls: 240, cost: 2.62 },
  { month: "Aug", calls: 180, cost: 1.96 },
  { month: "Sep", calls: 310, cost: 3.38 },
  { month: "Oct", calls: 400, cost: 4.36 },
  { month: "Nov", calls: 450, cost: 4.91 },
];

const statCards = [
  { label: "Total API Calls", value: "1,700", icon: Activity, color: "text-[#387ED1]", bg: "bg-[#e8f0fb]" },
  { label: "Credits Used", value: "4,280", icon: Zap, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "Credits Remaining", value: "720", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-50" },
  { label: "Total Cost", value: "$18.54", icon: DollarSign, color: "text-violet-500", bg: "bg-violet-50" },
];

export default function ApiUsagePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  if (authLoading) return null;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">API Usage</h2>
            <p className="mt-1 text-sm text-slate-500">Monitor your DataForSEO credit consumption and costs.</p>
          </div>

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
              <h3 className="text-sm font-semibold text-slate-800">Credit Usage — Pro Plan</h3>
              <span className="text-xs text-slate-500">4,280 / 5,000 used</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100">
              <div className="h-3 rounded-full bg-[#387ED1] transition-all" style={{ width: "85.6%" }} />
            </div>
            <p className="mt-2 text-xs text-slate-400">720 credits remaining · Resets on Dec 1, 2026</p>
          </div>

          {/* Monthly Usage Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-5">Monthly API Calls</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mockMonthly} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  cursor={{ fill: "#f8fafc" }}
                />
                <Bar dataKey="calls" radius={[6, 6, 0, 0]}>
                  {mockMonthly.map((_, i) => (
                    <Cell key={i} fill={i === mockMonthly.length - 1 ? "#387ED1" : "#387ED140"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cost Over Time */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-5">Monthly Cost ($)</h3>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={mockMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  formatter={(v) => [`$${v}`, "Cost"]}
                />
                <Line type="monotone" dataKey="cost" stroke="#387ED1" strokeWidth={2} dot={{ r: 4, fill: "#387ED1" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}
