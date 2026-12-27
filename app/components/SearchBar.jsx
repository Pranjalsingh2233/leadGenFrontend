"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  X,
  Globe,
  Phone,
  ShieldAlert,
  Star,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { getCountries, getStatesByCountry } from "../../services/leadApi";
import { toast } from "sonner";

export default function SearchBar({
  onSearch,
  loading,
  filters,
  onFilterChange,
}) {
  const [keyword, setKeyword] = useState("");
  const [limit, setLimit] = useState(10);
  const [isLimitOpen, setIsLimitOpen] = useState(false);

  // Country state
  const [countries, setCountries] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null); // { name, isoCode }
  const [countrySearch, setCountrySearch] = useState("");
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  // State/Region state
  const [states, setStates] = useState([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [selectedState, setSelectedState] = useState("");
  const [selectedStateFull, setSelectedStateFull] = useState("");
  const [stateSearch, setStateSearch] = useState("");
  const [isStateOpen, setIsStateOpen] = useState(false);

  // Dropdown refs for outside click handling
  const countryRef = useRef(null);
  const stateRef = useRef(null);
  const limitRef = useRef(null);

  // 1. Fetch countries on mount
  useEffect(() => {
    let isMounted = true;
    async function loadCountries() {
      try {
        setLoadingCountries(true);
        const res = await getCountries();
        if (res?.success && Array.isArray(res.data) && isMounted) {
          // Sort alphabetically
          const sorted = [...res.data].sort((a, b) =>
            a.name.localeCompare(b.name)
          );
          setCountries(sorted);
        }
      } catch (err) {
        console.error("Failed to load countries:", err);
      } finally {
        if (isMounted) setLoadingCountries(false);
      }
    }
    loadCountries();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch states when selectedCountry changes
  useEffect(() => {
    if (!selectedCountry?.isoCode) return;

    let isMounted = true;
    async function loadStates() {
      try {
        setLoadingStates(true);
        const res = await getStatesByCountry(selectedCountry.isoCode);
        if (res?.success && Array.isArray(res.data) && isMounted) {
          const rawLocations = res.data;

          // Priority filter for State-level entities
          const stateTypes = [
            "State",
            "Union Territory",
            "Province",
            "Region",
            "Department",
            "Territory",
            "Prefecture",
            "Governorate",
          ];
          let filtered = rawLocations.filter((item) =>
            stateTypes.includes(item.location_type)
          );

          // Fallback if no specific state types exist
          if (filtered.length === 0) {
            filtered = rawLocations.filter(
              (item) => item.location_type !== "Country"
            );
          }
          if (filtered.length === 0) {
            filtered = rawLocations;
          }

          // Clean names (e.g., "Maharashtra,India" -> "Maharashtra")
          const stateList = filtered
            .map((item) => {
              const rawName = item.location_name || item.name || "";
              const cleanName = rawName.split(",")[0].trim();
              return {
                cleanName,
                fullName: rawName,
                code: item.location_code,
              };
            })
            // Remove duplicates by cleanName
            .filter(
              (item, idx, arr) =>
                arr.findIndex((x) => x.cleanName === item.cleanName) === idx
            )
            .sort((a, b) => a.cleanName.localeCompare(b.cleanName));

          setStates(stateList);
        }
      } catch (err) {
        console.error("Failed to load states:", err);
        if (isMounted) setStates([]);
      } finally {
        if (isMounted) setLoadingStates(false);
      }
    }

    loadStates();
    return () => {
      isMounted = false;
    };
  }, [selectedCountry]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (countryRef.current && !countryRef.current.contains(event.target)) {
        setIsCountryOpen(false);
      }
      if (stateRef.current && !stateRef.current.contains(event.target)) {
        setIsStateOpen(false);
      }
      if (limitRef.current && !limitRef.current.contains(event.target)) {
        setIsLimitOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered dropdown lists
  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const filteredStates = selectedCountry?.isoCode
    ? states.filter((s) =>
        s.cleanName.toLowerCase().includes(stateSearch.toLowerCase())
      )
    : [];

  // Toggle filter buttons
  const handleToggleFilter = (filterKey) => {
    const updated = { ...filters };
    if (filterKey === "hasWebsite") {
      updated.hasWebsite = !updated.hasWebsite;
      if (updated.hasWebsite) updated.noWebsite = false;
    } else if (filterKey === "noWebsite") {
      updated.noWebsite = !updated.noWebsite;
      if (updated.noWebsite) updated.hasWebsite = false;
    } else if (filterKey === "unclaimed") {
      updated.unclaimed = !updated.unclaimed;
    } else if (filterKey === "hasPhone") {
      updated.hasPhone = !updated.hasPhone;
    } else if (filterKey === "minRating4") {
      updated.minRating4 = !updated.minRating4;
    }
    onFilterChange(updated);
  };

  const handleResetFilters = () => {
    onFilterChange({
      hasWebsite: false,
      noWebsite: false,
      unclaimed: false,
      hasPhone: false,
      minRating4: false,
    });
  };

  const activeFilterCount = Object.values(filters || {}).filter(Boolean).length;
  const hasActiveFilters = activeFilterCount > 0;
  const quickKeywords = ["Dentists", "Plumbers", "Restaurants", "Salons", "Real Estate"];

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (!keyword.trim()) {
      toast.error("Please enter a search keyword (e.g., Plumbers, Dentists).");
      return;
    }
    if (!selectedCountry) {
      toast.error("Please select a Country.");
      return;
    }

    onSearch({
      keyword: keyword.trim(),
      country: selectedCountry.name,
      countryCode: selectedCountry.isoCode,
      state: selectedState,
      location: selectedStateFull || (selectedState ? `${selectedState}, ${selectedCountry.name}` : selectedCountry.name),
      limit,
      filters,
    });
  };

  return (
    <section aria-label="Lead search" className="slide-in">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-md shadow-slate-200/50">
        {/* Subtle top ambient gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#e8f0fb]/60 via-[#f8fbff]/40 to-transparent"
        />

        <div className="relative mx-auto max-w-2xl text-center mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#387ED1]/20 bg-[#e8f0fb]/80 px-3 py-1 text-[11px] font-semibold text-[#387ED1]">
            <Sparkles size={12} />
            Live Google Business Discovery
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Find High-Intent B2B Leads
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Search verified businesses by niche, country, and state—filter outreach opportunities and save directly to custom lists.
          </p>
        </div>

        {/* Main Search Form */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            {/* 1. Keyword Input */}
            <div className="relative md:col-span-4">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="keyword-input"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder='Keyword (e.g. "Plumbers")'
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
                aria-label="Business keyword"
              />
            </div>

            {/* 2. Country Dropdown */}
            <div className="relative md:col-span-3" ref={countryRef}>
              <div
                id="country-select-trigger"
                onClick={() => setIsCountryOpen((prev) => !prev)}
                className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 hover:border-slate-300 focus:border-[#387ED1] transition-all"
              >
                <div className="flex items-center gap-2 truncate">
                  <Globe size={15} className="text-[#387ED1] shrink-0" />
                  <span
                    className={`truncate ${
                      selectedCountry ? "text-slate-800 font-medium" : "text-slate-400"
                    }`}
                  >
                    {selectedCountry
                      ? `${selectedCountry.name} (${selectedCountry.isoCode})`
                      : loadingCountries
                      ? "Loading countries..."
                      : "Select Country"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {selectedCountry && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCountry(null);
                        setStates([]);
                        setSelectedState("");
                        setSelectedStateFull("");
                        setStateSearch("");
                      }}
                      className="p-0.5 text-slate-400 hover:text-slate-600 rounded"
                    >
                      <X size={13} />
                    </button>
                  )}
                  <ChevronDown size={14} className="text-slate-400 shrink-0" />
                </div>
              </div>

              {/* Country Dropdown Menu */}
              {isCountryOpen && (
                <div className="absolute left-0 top-12 z-50 w-full min-w-[240px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl animate-in fade-in zoom-in-95 duration-100">
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search country..."
                    autoFocus
                    className="mb-2 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none"
                  />
                  <div className="max-h-56 overflow-y-auto">
                    {filteredCountries.length === 0 ? (
                      <div className="p-3 text-center text-xs text-slate-400">
                        No countries found
                      </div>
                    ) : (
                      filteredCountries.map((c) => {
                        const isSelected = selectedCountry?.isoCode === c.isoCode;
                        return (
                          <div
                            key={c.isoCode}
                            onClick={() => {
                              setSelectedCountry(c);
                              setSelectedState("");
                              setSelectedStateFull("");
                              setStateSearch("");
                              setIsCountryOpen(false);
                              setCountrySearch("");
                            }}
                            className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                              isSelected
                                ? "bg-[#e8f0fb] font-semibold text-[#387ED1]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{c.name}</span>
                            <span className="ml-2 font-mono text-[10px] text-slate-400 uppercase">
                              {c.isoCode}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3. State Dropdown */}
            <div className="relative md:col-span-3" ref={stateRef}>
              <div
                id="state-select-trigger"
                onClick={() => {
                  if (selectedCountry) {
                    setIsStateOpen((prev) => !prev);
                  }
                }}
                className={`flex h-11 w-full items-center justify-between rounded-xl border px-3 text-sm transition-all ${
                  !selectedCountry
                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-70"
                    : "cursor-pointer border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin size={15} className="text-[#387ED1] shrink-0" />
                  <span
                    className={`truncate ${
                      selectedState ? "text-slate-800 font-medium" : "text-slate-400"
                    }`}
                  >
                    {!selectedCountry
                      ? "Select Country first"
                      : loadingStates
                      ? "Loading states..."
                      : selectedState || "Select State (Optional)"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {selectedState && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedState("");
                        setSelectedStateFull("");
                      }}
                      className="p-0.5 text-slate-400 hover:text-slate-600 rounded"
                    >
                      <X size={13} />
                    </button>
                  )}
                  <ChevronDown size={14} className="text-slate-400 shrink-0" />
                </div>
              </div>

              {/* State Dropdown Menu */}
              {isStateOpen && selectedCountry && (
                <div className="absolute left-0 top-12 z-50 w-full min-w-[240px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl animate-in fade-in zoom-in-95 duration-100">
                  <input
                    type="text"
                    value={stateSearch}
                    onChange={(e) => setStateSearch(e.target.value)}
                    placeholder="Search state/region..."
                    autoFocus
                    className="mb-2 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none"
                  />
                  <div className="max-h-56 overflow-y-auto">
                    {/* Option to clear / all states */}
                    <div
                      onClick={() => {
                        setSelectedState("");
                        setSelectedStateFull("");
                        setIsStateOpen(false);
                      }}
                      className="flex cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-50 italic"
                    >
                      All States / Entire Country
                    </div>

                    {filteredStates.length === 0 ? (
                      <div className="p-3 text-center text-xs text-slate-400">
                        {loadingStates
                          ? "Loading states..."
                          : "No states found for this country"}
                      </div>
                    ) : (
                      filteredStates.map((s) => {
                        const isSelected = selectedState === s.cleanName;
                        return (
                          <div
                            key={s.code || s.cleanName}
                            onClick={() => {
                              setSelectedState(s.cleanName);
                              setSelectedStateFull(s.fullName || s.cleanName);
                              setIsStateOpen(false);
                              setStateSearch("");
                            }}
                            className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                              isSelected
                                ? "bg-[#e8f0fb] font-semibold text-[#387ED1]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{s.cleanName}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Search Button */}
            <div className="md:col-span-2">
              <button
                id="search-btn"
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#387ED1] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#2d6bb5] disabled:cursor-not-allowed disabled:opacity-60 transition-all active:scale-[0.98]"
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
          </div>
        </form>

        {/* Quick Niche Suggestions */}
        <div className="relative mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <span className="mr-1 font-medium text-slate-400">Try:</span>
          {quickKeywords.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setKeyword(sample)}
              className="rounded-md bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* 5. Filter Pills / Buttons Row */}
        <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
            <SlidersHorizontal size={13} className="text-slate-400" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#387ED1] px-1.5 py-0.2 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>

          {/* Has Website Button */}
          <button
            type="button"
            id="filter-has-website"
            onClick={() => handleToggleFilter("hasWebsite")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              filters?.hasWebsite
                ? "border border-[#387ED1] bg-[#e8f0fb] text-[#387ED1] shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            <Globe size={12} className={filters?.hasWebsite ? "text-[#387ED1]" : "text-slate-400"} />
            <span>Has Website</span>
            {filters?.hasWebsite && <Check size={11} strokeWidth={2.5} />}
          </button>

          {/* No Website Button */}
          <button
            type="button"
            id="filter-no-website"
            onClick={() => handleToggleFilter("noWebsite")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              filters?.noWebsite
                ? "border border-[#387ED1] bg-[#e8f0fb] text-[#387ED1] shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            <span>No Website</span>
            {filters?.noWebsite && <Check size={11} strokeWidth={2.5} />}
          </button>

          {/* Unclaimed Button */}
          <button
            type="button"
            id="filter-unclaimed"
            onClick={() => handleToggleFilter("unclaimed")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              filters?.unclaimed
                ? "border border-[#387ED1] bg-[#e8f0fb] text-[#387ED1] shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            <ShieldAlert size={12} className={filters?.unclaimed ? "text-[#387ED1]" : "text-slate-400"} />
            <span>Unclaimed</span>
            {filters?.unclaimed && <Check size={11} strokeWidth={2.5} />}
          </button>

          {/* Has Phone Button */}
          <button
            type="button"
            id="filter-has-phone"
            onClick={() => handleToggleFilter("hasPhone")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              filters?.hasPhone
                ? "border border-[#387ED1] bg-[#e8f0fb] text-[#387ED1] shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            <Phone size={12} className={filters?.hasPhone ? "text-[#387ED1]" : "text-slate-400"} />
            <span>Has Phone</span>
            {filters?.hasPhone && <Check size={11} strokeWidth={2.5} />}
          </button>

          {/* Min Rating: 4★ Button */}
          <button
            type="button"
            id="filter-min-rating"
            onClick={() => handleToggleFilter("minRating4")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              filters?.minRating4
                ? "border border-[#387ED1] bg-[#e8f0fb] text-[#387ED1] shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            <Star
              size={12}
              className={
                filters?.minRating4
                  ? "fill-[#387ED1] text-[#387ED1]"
                  : "text-amber-400 fill-amber-400"
              }
            />
            <span>Min Rating: 4★</span>
            {filters?.minRating4 && <Check size={11} strokeWidth={2.5} />}
          </button>

          {/* Reset Filters + Results Limit Selector */}
          <div className="flex w-full sm:w-auto sm:ml-auto items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#387ED1] transition-colors"
              >
                <RotateCcw size={11} />
                Reset filters
              </button>
            )}

            <div className="relative" ref={limitRef}>
              <button
                id="leads-limit-select"
                type="button"
                aria-label="Number of leads to fetch"
                onClick={() => setIsLimitOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all cursor-pointer ${
                  isLimitOpen
                    ? "border-[#387ED1] bg-[#f0f6ff] text-[#387ED1]"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <span className="text-slate-400">Fetch:</span>
                <span className="font-semibold text-slate-800">{limit} leads</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {isLimitOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 bottom-full mb-2 z-50 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-slate-900/5 dropdown-content">
                  {[
                    { value: 5, credits: "1 credit" },
                    { value: 10, credits: "1 credit" },
                    { value: 25, credits: "1 credit" },
                    { value: 50, credits: "2 credits" },
                    { value: 100, credits: "4 credits" },
                  ].map((opt) => {
                    const active = limit === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setLimit(opt.value);
                          setIsLimitOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                          active
                            ? "bg-[#e8f0fb] font-semibold text-[#387ED1]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span>{opt.value} leads</span>
                        <span className="text-[11px] text-slate-400">{opt.credits}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
