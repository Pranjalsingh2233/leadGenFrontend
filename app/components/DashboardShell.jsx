"use client";

import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardShell({
  children,
  mainClassName = "",
  footerText = "© 2026 LeadGen Pro · Data sourced from Google My Business & DataForSEO",
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 min-w-0 flex-col overflow-x-clip">
        <Header onMenuClick={() => setMobileMenuOpen(true)} />

        <main className={`flex-1 min-w-0 px-4 py-5 sm:px-6 sm:py-6 ${mainClassName}`}>
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
          <p className="text-xs text-slate-400 text-center">{footerText}</p>
        </footer>
      </div>
    </div>
  );
}
