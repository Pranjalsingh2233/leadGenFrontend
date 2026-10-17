"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Bookmark,
  BarChart2,
  Settings,
  Zap,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { label: "Lead Search", href: "/", icon: Search },
  { label: "Saved Lists", href: "/saved-lists", icon: Bookmark },
  { label: "API Usage", href: "/api-usage", icon: BarChart2 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#387ED1]">
          <Zap size={16} className="text-white fill-white" />
        </div>
        <div>
          <span className="text-base font-bold text-slate-900 tracking-tight">
            LeadGen
          </span>
          <span className="text-base font-bold text-[#387ED1] tracking-tight">
            Pro
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Menu
        </p>
        <ul className="space-y-0.5" role="list">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#e8f0fb] text-[#387ED1]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon
                    size={17}
                    className={isActive ? "text-[#387ED1]" : "text-slate-400 group-hover:text-slate-600"}
                  />
                  {label}
                  {isActive && (
                    <ChevronRight size={14} className="ml-auto text-[#387ED1]" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Divider */}
        <div className="my-4 border-t border-slate-100" />

        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Plan
        </p>

        {/* Plan card */}
        <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-[#f0f6ff] to-[#e8f0fb] p-4">
          <p className="text-xs font-semibold text-[#387ED1] uppercase tracking-wide mb-1">
            Pro Plan
          </p>
          <p className="text-xs text-slate-600 mb-3">
            4,280 of 5,000 credits used
          </p>
          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-white/60">
            <div
              className="h-1.5 rounded-full bg-[#387ED1]"
              style={{ width: "85.6%" }}
            />
          </div>
          <button className="mt-3 w-full rounded-lg bg-[#387ED1] py-1.5 text-xs font-semibold text-white hover:bg-[#2d6bb5] transition-colors">
            Upgrade Plan
          </button>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-4">
        <p className="text-xs text-slate-400 text-center">v1.0.0 · LeadGen Pro</p>
      </div>
    </aside>
  );
}
