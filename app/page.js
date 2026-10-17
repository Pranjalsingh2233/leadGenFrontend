"use client";

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import SummaryCards from "./components/SummaryCards";
import LeadsTable from "./components/LeadsTable";

export default function DashboardPage() {
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(true); // true = show demo data

  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setHasSearched(true);
    }, 1800);
  };

  const handleExport = (selectedIds) => {
    // TODO: connect to backend CSV export endpoint
    console.log("Exporting IDs:", [...selectedIds]);
    alert(`Exporting ${selectedIds.size} leads to CSV…`);
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main area — offset by sidebar width */}
      <div className="flex flex-1 flex-col pl-64">
        {/* Sticky header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 px-6 py-6 space-y-6">
          {/* Hero Search */}
          <SearchBar onSearch={handleSearch} loading={loading} />

          {/* Results section (shown after search) */}
          {hasSearched && (
            <div className="space-y-5 slide-in">
              {/* Summary cards */}
              <SummaryCards />

              {/* Leads table */}
              <LeadsTable onExport={handleExport} />
            </div>
          )}

          {/* Empty state (before any search) */}
          {!hasSearched && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center slide-in">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f0fb]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7 text-[#387ED1]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-slate-800">
                No search yet
              </h3>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Enter a keyword and location above to discover qualified B2B leads from Google My Business.
              </p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">
            © 2026 LeadGen Pro · Data sourced from Google My Business · For commercial use only
          </p>
        </footer>
      </div>
    </div>
  );
}
