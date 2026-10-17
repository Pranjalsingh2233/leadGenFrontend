"use client";

import { Search, MapPin, SlidersHorizontal, ChevronDown } from "lucide-react";
import * as Select from "@radix-ui/react-select";

const radiusOptions = ["1 km", "5 km", "10 km", "25 km", "50 km", "100 km"];

export default function SearchBar({ onSearch, loading }) {
  return (
    <section aria-label="Lead search" className="slide-in">
      <div className="mx-auto max-w-3xl text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Find High-Intent B2B Leads
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Search Google My Business listings by keyword and location to discover qualified prospects.
        </p>
      </div>

      {/* Search card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

          {/* Keyword input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="keyword-input"
              type="text"
              placeholder='e.g. "Plumbers", "Digital Agencies"'
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
              aria-label="Business keyword"
            />
          </div>

          {/* Divider */}
          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {/* Location input */}
          <div className="relative flex-1">
            <MapPin
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#387ED1]"
              fill="#387ED1"
              fillOpacity={0.15}
              strokeWidth={2}
            />
            <input
              id="location-input"
              type="text"
              placeholder="City, state or country"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
              aria-label="Location"
            />
          </div>

          {/* Radius Select */}
          <Select.Root defaultValue="10 km">
            <Select.Trigger
              id="radius-select"
              aria-label="Search radius"
              className="flex h-11 w-32 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 hover:border-slate-300 focus:border-[#387ED1] focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
            >
              <Select.Value />
              <Select.Icon>
                <ChevronDown size={14} className="text-slate-400" />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <Select.Viewport className="p-1">
                  {radiusOptions.map((r) => (
                    <Select.Item
                      key={r}
                      value={r}
                      className="flex cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-slate-700 outline-none hover:bg-slate-50 data-[state=checked]:text-[#387ED1] data-[state=checked]:font-medium"
                    >
                      <Select.ItemText>{r}</Select.ItemText>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>

          {/* Search button */}
          <button
            id="search-btn"
            onClick={onSearch}
            disabled={loading}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#387ED1] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#2d6bb5] disabled:opacity-60 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Searching…
              </>
            ) : (
              <>
                <Search size={15} />
                Search
              </>
            )}
          </button>
        </div>

        {/* Filters row */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <SlidersHorizontal size={13} className="text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Filters:</span>
          {["Has Website", "No Website", "Unclaimed", "Has Phone", "Min Rating: 4★"].map((f) => (
            <button
              key={f}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:border-[#387ED1] hover:text-[#387ED1] hover:bg-[#e8f0fb] transition-colors"
            >
              {f}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
