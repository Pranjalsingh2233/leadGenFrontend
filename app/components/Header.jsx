"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { User, ChevronDown, Settings, LogOut, CreditCard, Zap, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRouter, usePathname } from "next/navigation";

const PAGE_TITLES = {
  "/": "Lead Search",
  "/saved-lists": "Saved Lists",
  "/api-usage": "API Usage",
  "/settings": "Settings",
};

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const pageTitle = PAGE_TITLES[pathname] || "Dashboard";

  const username = typeof user === "object" && user !== null
    ? user.username
    : (user || "Guest");
  const email = typeof user === "object" && user !== null
    ? user.email
    : "";
  const initials = username && username !== "Guest"
    ? username.slice(0, 2).toUpperCase()
    : "??";

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 shadow-xs">
      {/* Left: Mobile Menu + Page title */}
      <div className="flex items-center gap-2.5 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
          >
            <Menu size={18} />
          </button>
        )}
        <h1 className="truncate text-base sm:text-lg font-semibold text-slate-800 tracking-tight">
          {pageTitle}
        </h1>
        {pathname === "/" && (
          <span className="hidden sm:inline-flex rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-xs font-medium text-[#387ED1]">
            Live Search
          </span>
        )}
      </div>

      {/* Right: Credits + Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* API Credits */}
        <button
          type="button"
          onClick={() => router.push("/api-usage")}
          title="View API usage & credits"
          className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 sm:px-3.5 py-1.5 hover:border-[#387ED1]/40 hover:bg-[#f0f6ff] transition-colors cursor-pointer"
        >
          <Zap size={14} className="text-amber-500 fill-amber-500 shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-slate-700">
            <span className="text-[#387ED1] font-semibold">
              {typeof user === "object" && user?.credits !== undefined ? user.credits.toLocaleString() : "50"}
            </span>
            <span className="hidden sm:inline text-slate-400">
              {" "}/ {typeof user === "object" && user?.planCreditsLimit !== undefined ? user.planCreditsLimit.toLocaleString() : "50"}
            </span>
          </span>
          <span className="hidden sm:inline text-xs text-slate-400">credits</span>
        </button>

        {/* Profile Dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-2 sm:pl-2 sm:pr-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none cursor-pointer">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#387ED1] text-white text-xs font-semibold">
                {initials}
              </div>
              <span className="hidden sm:block max-w-[120px] truncate">{username}</span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="dropdown-content z-50 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
              <div className="px-3 py-2 mb-1">
                <p className="text-sm font-semibold text-slate-800">{username}</p>
                {email && <p className="text-xs text-slate-500 truncate">{email}</p>}
              </div>
              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

              <DropdownMenu.Item
                onSelect={() => router.push("/settings")}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none hover:bg-slate-50"
              >
                <User size={15} className="text-slate-400" />
                My Profile
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => router.push("/api-usage")}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none hover:bg-slate-50"
              >
                <CreditCard size={15} className="text-slate-400" />
                Billing &amp; Plan
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => router.push("/settings")}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none hover:bg-slate-50"
              >
                <Settings size={15} className="text-slate-400" />
                Settings
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
              <DropdownMenu.Item
                onSelect={handleLogout}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 outline-none hover:bg-red-50"
              >
                <LogOut size={15} />
                Sign Out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
