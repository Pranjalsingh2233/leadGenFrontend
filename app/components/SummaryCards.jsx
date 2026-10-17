"use client";

import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import { Users, Globe, AlertCircle, TrendingUp } from "lucide-react";

const cards = [
  {
    id: "total-leads",
    label: "Total Leads Found",
    value: "1,284",
    change: "+12% this week",
    positive: true,
    icon: Users,
    iconColor: "text-[#387ED1]",
    iconBg: "bg-[#e8f0fb]",
    data: [40, 55, 45, 72, 60, 88, 95, 78, 105, 98, 120, 115],
    barColor: "#387ED1",
  },
  {
    id: "no-website",
    label: "Leads Without Websites",
    value: "387",
    change: "30% of total leads",
    positive: null,
    icon: Globe,
    iconColor: "text-amber-500",
    iconBg: "bg-amber-50",
    data: [20, 28, 22, 35, 30, 42, 38, 44, 50, 46, 52, 48],
    barColor: "#f59e0b",
  },
  {
    id: "unclaimed",
    label: "Unclaimed Profiles",
    value: "214",
    change: "High-opportunity targets",
    positive: null,
    icon: AlertCircle,
    iconColor: "text-rose-500",
    iconBg: "bg-rose-50",
    data: [10, 14, 12, 18, 15, 22, 20, 24, 28, 25, 30, 27],
    barColor: "#f43f5e",
  },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-lg border border-slate-100 bg-white px-2.5 py-1.5 shadow-md text-xs font-medium text-slate-700">
        {payload[0].value} leads
      </div>
    );
  }
  return null;
};

export default function SummaryCards() {
  return (
    <section aria-label="Lead summary statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.id}
            id={card.id}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.iconBg}`}>
                  <Icon size={17} className={card.iconColor} />
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">
                  {card.value}
                </p>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {card.label}
                </p>
              </div>

              {/* Mini sparkline chart */}
              <div className="h-14 w-24">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={card.data.map((v, i) => ({ v, i }))} barSize={4} barGap={2}>
                    <Tooltip content={<CustomTooltip />} cursor={false} />
                    <Bar dataKey="v" radius={[3, 3, 0, 0]}>
                      {card.data.map((_, index) => (
                        <Cell
                          key={index}
                          fill={index === card.data.length - 1 ? card.barColor : `${card.barColor}40`}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3">
              <TrendingUp size={12} className={card.positive ? "text-emerald-500" : "text-slate-400"} />
              <span className={`text-xs font-medium ${card.positive ? "text-emerald-600" : "text-slate-500"}`}>
                {card.change}
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
