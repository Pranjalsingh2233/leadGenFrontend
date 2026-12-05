"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import SummaryCards from "./components/SummaryCards";
import LeadsTable from "./components/LeadsTable";
import { searchLeads, saveLeads, getLists, createList } from "../services/leadApi";
import { toast } from "sonner";
import { useAuth } from "./context/AuthContext";

export default function DashboardPage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [rawLeads, setRawLeads] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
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

  if (authLoading) return null;

  // Execute Search via backend API
  const handleSearch = async ({ keyword, location, limit = 10, filters: currentFilters }) => {
    try {
      setLoading(true);

      const res = await searchLeads({
        keyword,
        location,
        limit,
        minRating: currentFilters?.minRating4 ? 4 : 0,
        isClaimed: currentFilters?.unclaimed ? false : undefined,
      });

      if (res?.success) {
        const mapped = (res.businesses || []).map((b, idx) => ({
          id: b.cid || b.placeId || `lead-${idx}-${Date.now()}`,
          name: b.name || "Unnamed Business",
          category: b.category || "Business",
          city:
            b.addressDetails?.city ||
            b.addressDetails?.region ||
            b.address ||
            location,
          phone: b.phone || (b.allPhones && b.allPhones[0]) || null,
          website: !!(b.website || b.domain),
          websiteUrl: b.website || b.domain || null,
          claimed: b.isClaimed ?? false,
          rating: b.rating?.value ?? 0,
          reviews: b.rating?.totalReviews ?? 0,
          googleMapsUrl: b.googleMapsUrl || null,
          address: b.address || null,
          raw: b,
        }));

        setRawLeads(mapped);
        setSearchMeta(res.meta || null);
        setHasSearched(true);
        if (res.meta?.creditsRemaining !== undefined) {
          updateUser({ credits: res.meta.creditsRemaining });
        }
        toast.success(`Found ${mapped.length} leads for "${keyword}".`);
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

  // Quick create list from search table toolbar
  const handleQuickCreateList = async () => {
    const name = window.prompt("Enter a name for the new list:");
    if (!name || !name.trim()) return;
    try {
      const res = await createList({ name: name.trim() });
      if (res?.success && res.list) {
        setLists((prev) => [res.list, ...prev]);
        setSelectedListId(res.list._id);
        toast.success(`List "${res.list.name}" created and selected.`);
      } else {
        toast.error(res?.message || "Failed to create list.");
      }
    } catch (err) {
      toast.error(err?.message || "Could not create list.");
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
      <div className="flex flex-1 flex-col pl-64">
        {/* Sticky header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 px-6 py-6 space-y-6">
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
              <SummaryCards leads={filteredLeads} />

              {/* Leads table with live data */}
              <LeadsTable
                leads={filteredLeads}
                totalRawCount={rawLeads.length}
                loading={loading}
                onExport={handleExport}
                onSaveLeads={handleSaveLeads}
                saving={saving}
                lists={lists}
                selectedListId={selectedListId}
                onSelectListChange={setSelectedListId}
                onQuickCreateList={handleQuickCreateList}
              />
            </div>
          )}

          {/* Empty state (before any search) */}
          {!hasSearched && !loading && (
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
                Ready to search leads
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Type a keyword, select a country and state from the dropdowns above,
                and click Search to fetch verified B2B leads from Google My Business.
              </p>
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
    </div>
  );
}
