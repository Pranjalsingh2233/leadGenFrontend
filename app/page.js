"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import SummaryCards from "./components/SummaryCards";
import LeadsTable from "./components/LeadsTable";
import LeadDetailDrawer from "./components/LeadDetailDrawer";
import LandingPage from "./components/LandingPage";
import { searchLeads, saveLeads, getLists, createList } from "../services/leadApi";
import { toast } from "sonner";
import { useAuth } from "./context/AuthContext";
import { Search, SlidersHorizontal, BookmarkCheck, Zap } from "lucide-react";

export default function DashboardPage() {
  const { user, loading: Loading, updateUser } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [rawLeads, setRawLeads] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
  const [lastSearchParams, setLastSearchParams] = useState(null);
  const [detailLead, setDetailLead] = useState(null);
  const [lists, setLists] = useState([]);
  const [selectedListId, setSelectedListId] = useState("");

  // Fetch user's custom lists for the Save-to-List picker
  useEffect(() => {
    if (authLoading || !user) return;
    let isMounted = true;
    getLists()
      .then((res) => {
        if (isMounted && res?.success) {
          setLists(res.lists || []);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  // Filter state for the 5 filter toggle buttons
  const [filters, setFilters] = useState({
    hasWebsite: false,
    noWebsite: false,
    unclaimed: false,
    hasPhone: false,
    minRating4: false,
  });

  // Client-side filtering on the fetched leads
  const filteredLeads = useMemo(() => {
    return rawLeads.filter((lead) => {
      if (filters.hasWebsite && !lead.website) return false;
      if (filters.noWebsite && lead.website) return false;
      if (filters.unclaimed && lead.claimed) return false;
      if (filters.hasPhone && !lead.phone) return false;
      if (filters.minRating4 && Number(lead.rating || 0) < 4.0) return false;
      return true;
    });
  }, [rawLeads, filters]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb]">
        <div className="flex items-center gap-2.5 text-slate-600">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#387ED1] animate-pulse">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Loading LeadGen Pro…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  const mapBusinessToLead = (b, idx, locationFallback) => ({
    id: b.cid || b.placeId || `lead-${idx}-${Date.now()}`,
    name: b.name || "Unnamed Business",
    category: b.category || "Business",
    city:
      b.addressDetails?.city ||
      b.addressDetails?.region ||
      b.address ||
      locationFallback,
    phone: b.phone || (b.allPhones && b.allPhones[0]) || null,
    website: !!(b.website || b.domain),
    websiteUrl: b.website || b.domain || null,
    claimed: b.isClaimed ?? false,
    rating: b.rating?.value ?? 0,
    reviews: b.rating?.totalReviews ?? 0,
    googleMapsUrl: b.googleMapsUrl || null,
    address: b.address || null,
    raw: b,
  });

  // Execute Search via backend API
  const handleSearch = async ({ keyword, location, countryCode, limit = 10, filters: currentFilters }) => {
    const queryParams = {
      keyword,
      location,
      countryCode,
      limit,
      minRating: currentFilters?.minRating4 ? 4 : 0,
      isClaimed: currentFilters?.unclaimed ? false : undefined,
      hasWebsite: Boolean(currentFilters?.hasWebsite),
      noWebsite: Boolean(currentFilters?.noWebsite),
      hasPhone: Boolean(currentFilters?.hasPhone),
    };

    try {
      setLoading(true);
      const res = await searchLeads(queryParams);

      if (res?.success) {
        const mapped = (res.businesses || []).map((b, idx) =>
          mapBusinessToLead(b, idx, location)
        );

        setRawLeads(mapped);
        setSearchMeta(res.meta || null);
        setLastSearchParams(queryParams);
        setHasSearched(true);
        if (res.meta?.creditsRemaining !== undefined) {
          updateUser({ credits: res.meta.creditsRemaining });
        }
        toast.success(
          res.meta?.cached
            ? `Loaded ${mapped.length} cached leads for "${keyword}" (0 credits used).`
            : `Found ${mapped.length} leads for "${keyword}".`
        );
      } else {
        toast.error(res?.message || "Failed to fetch leads from server.");
      }
    } catch (err) {
      console.error("Search error:", err);
      if (err?.status === 401) {
        toast.error("Session expired or not signed in. Redirecting to login...");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        toast.error(
          err?.message || "Error searching leads. Please check backend connection."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Load next batch of leads using DataForSEO offsetToken and deduplicate
  const handleLoadMore = async () => {
    if (!lastSearchParams || !searchMeta?.nextPageToken || loadingMore) return;

    try {
      setLoadingMore(true);
      const res = await searchLeads({
        ...lastSearchParams,
        offsetToken: searchMeta.nextPageToken,
        locationCoordinate: searchMeta.locationCoordinate,
      });

      if (res?.success) {
        const incoming = (res.businesses || []).map((b, idx) =>
          mapBusinessToLead(b, idx, lastSearchParams.location)
        );

        let addedCount = 0;
        setRawLeads((prev) => {
          const existingIds = new Set(prev.map((l) => l.id));
          const uniqueNew = incoming.filter((l) => !existingIds.has(l.id));
          addedCount = uniqueNew.length;
          return [...prev, ...uniqueNew];
        });

        setSearchMeta(res.meta || null);
        if (res.meta?.creditsRemaining !== undefined) {
          updateUser({ credits: res.meta.creditsRemaining });
        }
        if (addedCount > 0) {
          toast.success(
            res.meta?.cached
              ? `Loaded ${addedCount} cached leads (0 credits used).`
              : `Loaded ${addedCount} more leads.`
          );
        } else {
          toast.info("No additional unique leads found.");
        }
      } else {
        toast.error(res?.message || "Failed to load more leads.");
      }
    } catch (err) {
      console.error("Load more error:", err);
      toast.error(err?.message || "Error loading more leads.");
    } finally {
      setLoadingMore(false);
    }
  };

  // Create list from the anchored CreateListDialog in LeadsTable
  const handleCreateList = async ({ name, description, color }) => {
    try {
      const res = await createList({ name, description, color });
      if (res?.success && res.list) {
        setLists((prev) => [res.list, ...prev]);
        setSelectedListId(res.list._id);
        toast.success(`List "${res.list.name}" created and selected.`);
        return true;
      }
      toast.error(res?.message || "Failed to create list.");
      return false;
    } catch (err) {
      toast.error(err?.message || "Could not create list.");
      return false;
    }
  };

  // Save selected leads to MongoDB backend
  const handleSaveLeads = async (leadsToSave) => {
    if (!leadsToSave || leadsToSave.length === 0) return;

    if (!user) {
      toast.error("Please sign in or create an account to save leads to your list.");
      setTimeout(() => router.push("/login"), 1500);
      return;
    }

    try {
      setSaving(true);

      const businessesPayload = leadsToSave.map((l) => l.raw || l);
      const listIds = selectedListId ? [selectedListId] : [];
      const res = await saveLeads(businessesPayload, listIds);

      if (res?.success) {
        const listName = lists.find((l) => l._id === selectedListId)?.name;
        toast.success(
          listName
            ? `Saved ${res.savedCount || leadsToSave.length} lead(s) to "${listName}"!`
            : `Successfully saved ${res.savedCount || leadsToSave.length} lead(s)!`
        );
      } else {
        toast.error(res?.message || "Failed to save leads.");
      }
    } catch (err) {
      console.error("Save error:", err);
      if (err?.status === 401 || err?.originalError?.response?.status === 401) {
        toast.error("Session expired or not signed in. Redirecting to login...");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        toast.error(err?.message || "Error saving leads to database.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Export to CSV
  const handleExport = (selectedIds) => {
    const leadsToExport =
      selectedIds && selectedIds.size > 0
        ? filteredLeads.filter((l) => selectedIds.has(l.id))
        : filteredLeads;

    if (leadsToExport.length === 0) {
      toast.error("No leads selected for export.");
      return;
    }

    const headers = [
      "Business Name",
      "Category",
      "City/Location",
      "Phone",
      "Has Website",
      "Website URL",
      "Status",
      "Rating",
      "Reviews",
      "Full Address",
      "Google Maps URL",
    ];

    const rows = leadsToExport.map((l) => [
      `"${(l.name || "").replace(/"/g, '""')}"`,
      `"${(l.category || "").replace(/"/g, '""')}"`,
      `"${(l.city || "").replace(/"/g, '""')}"`,
      `"${(l.phone || "").replace(/"/g, '""')}"`,
      l.website ? "Yes" : "No",
      `"${(l.websiteUrl || "").replace(/"/g, '""')}"`,
      l.claimed ? "Claimed" : "Unclaimed",
      l.rating || 0,
      l.reviews || 0,
      `"${(l.address || "").replace(/"/g, '""')}"`,
      `"${(l.googleMapsUrl || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `leads_export_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main area — offset by sidebar width */}
      <div className="flex flex-1 min-w-0 flex-col pl-64">
        {/* Sticky header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 min-w-0 px-6 py-6 space-y-6">
          {/* Hero Search with Country & State dropdowns and Filters */}
          <SearchBar
            onSearch={handleSearch}
            loading={loading}
            filters={filters}
            onFilterChange={setFilters}
          />

          {/* Results section (shown after search or while loading) */}
          {(hasSearched || loading) && (
            <div className="space-y-5 slide-in">
              {/* Summary cards with live metrics */}
              <SummaryCards
                leads={filteredLeads}
                totalApiCount={searchMeta?.totalCount ?? 0}
              />

              {/* Leads table with live data */}
              <LeadsTable
                leads={filteredLeads}
                totalRawCount={rawLeads.length}
                totalApiCount={searchMeta?.totalCount ?? 0}
                isCached={Boolean(searchMeta?.cached)}
                loading={loading}
                loadingMore={loadingMore}
                hasMore={Boolean(
                  searchMeta?.nextPageToken &&
                    rawLeads.length < (searchMeta?.totalCount ?? Infinity)
                )}
                onLoadMore={handleLoadMore}
                onViewDetails={setDetailLead}
                onExport={handleExport}
                onSaveLeads={handleSaveLeads}
                saving={saving}
                lists={lists}
                selectedListId={selectedListId}
                onSelectListChange={setSelectedListId}
                onCreateList={handleCreateList}
              />
            </div>
          )}

          {/* Empty state (before any search) */}
          {!hasSearched && !loading && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xs slide-in">
              <div className="mx-auto max-w-2xl text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f0fb] text-[#387ED1]">
                  <Search size={22} />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Ready to build your next lead list
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter a business niche, pick a country and optional state above, and filter for the exact prospects you want to reach.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#e8f0fb] text-[#387ED1]">
                    <Search size={15} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800">
                    1. Search Real Listings
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    Pull live Google My Business profiles with ratings, phone numbers, websites, and opening hours.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <SlidersHorizontal size={15} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800">
                    2. Filter Opportunities
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    Target businesses with no website, unclaimed listings, phone contact, or 4★+ ratings directly on search.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <BookmarkCheck size={15} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800">
                    3. Save &amp; Export
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    Group leads into color-coded lists, track outreach pipeline status, or export clean CSV campaigns.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">
            © 2026 LeadGen Pro · Data sourced from Google My Business & DataForSEO
          </p>
        </footer>
      </div>

      {/* Business Detail Slide-over Drawer */}
      <LeadDetailDrawer
        lead={detailLead}
        onClose={() => setDetailLead(null)}
        onSaveLead={(lead) => handleSaveLeads([lead])}
        saving={saving}
      />
    </div>
  );
}
