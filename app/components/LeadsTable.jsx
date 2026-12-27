"use client";

import { useState, useEffect, useRef } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  Check,
  ExternalLink,
  Phone,
  Star,
  ChevronUp,
  ChevronDown,
  Bookmark,
  MapPin,
  Download,
  FolderPlus,
  Eye,
  Loader2,
  Camera,
  DatabaseZap,
} from "lucide-react";
import CreateListDialog from "./CreateListDialog";
import BusinessAvatar from "./BusinessAvatar";

function WebsitePill({ hasWebsite, url }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        hasWebsite
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
          : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          hasWebsite ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />
      {hasWebsite ? (url ? "Website" : "Has Website") : "No Website"}
    </span>
  );
}

function ClaimedPill({ claimed }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        claimed
          ? "bg-slate-100 text-slate-600"
          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 font-semibold"
      }`}
    >
      {claimed ? "Claimed" : "Unclaimed"}
    </span>
  );
}

export default function LeadsTable({
  leads = [],
  totalRawCount = 0,
  totalApiCount = 0,
  isCached = false,
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  onViewDetails,
  onExport,
  onSaveLeads,
  saving = false,
  lists = [],
  selectedListId = "",
  onSelectListChange,
  onCreateList,
}) {
  const [selected, setSelected] = useState(new Set());
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  // Create List dialog popover + custom list picker state
  const [listPickerOpen, setListPickerOpen] = useState(false);
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [creatingList, setCreatingList] = useState(false);
  const listPopoverRef = useRef(null);

  useEffect(() => {
    if (!listDialogOpen && !listPickerOpen) return;
    const handleOutside = (e) => {
      if (listPopoverRef.current && !listPopoverRef.current.contains(e.target)) {
        setListDialogOpen(false);
        setListPickerOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setListDialogOpen(false);
        setListPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [listDialogOpen, listPickerOpen]);

  const allIds = leads.map((l) => l.id);
  const allSelected = allIds.length > 0 && selected.size === allIds.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(allIds));
  };

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Cycle: asc -> desc -> none (restores API order so Load More never shuffles)
  const handleSort = (field) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortField(null);
      setSortDir("asc");
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field)
      return <ChevronUp size={12} className="text-slate-300" />;
    return sortDir === "asc" ? (
      <ChevronUp size={12} className="text-[#387ED1]" />
    ) : (
      <ChevronDown size={12} className="text-[#387ED1]" />
    );
  };

  const sortedLeads = sortField
    ? [...leads].sort((a, b) => {
        let valA = a[sortField] ?? "";
        let valB = b[sortField] ?? "";
        if (typeof valA === "number" && typeof valB === "number") {
          return sortDir === "asc" ? valA - valB : valB - valA;
        }
        const cmp = String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
        });
        return sortDir === "asc" ? cmp : -cmp;
      })
    : leads;

  const handleSaveSelected = () => {
    if (selected.size === 0) return;
    const selectedLeads = leads.filter((l) => selected.has(l.id));
    onSaveLeads?.(selectedLeads);
  };

  const handleCreateListSubmit = async (formValues) => {
    if (!onCreateList) return;
    setCreatingList(true);
    try {
      const ok = await onCreateList(formValues);
      if (ok) {
        setListDialogOpen(false);
      }
    } finally {
      setCreatingList(false);
    }
  };

  const activeSelectedList = lists.find((l) => l._id === selectedListId);

  return (
    <Tooltip.Provider delayDuration={300}>
      <section
        aria-label="Leads results table"
        className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-visible"
      >
        {/* Table toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-800">
              Results
              <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {leads.length} {leads.length === 1 ? "lead" : "leads"}
                {totalRawCount > leads.length &&
                  ` (filtered from ${totalRawCount})`}
              </span>
            </h2>
            {isCached && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/70">
                <DatabaseZap size={11} />
                Cached · 0 credits
              </span>
            )}
            {selected.size > 0 && (
              <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-xs font-medium text-[#387ED1]">
                {selected.size} selected
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Custom Target List Picker + Anchored Create List Dialog */}
            {onSelectListChange && (
              <div className="relative flex items-center gap-2" ref={listPopoverRef}>
                <button
                  id="save-to-list-trigger"
                  type="button"
                  onClick={() => {
                    setListDialogOpen(false);
                    setListPickerOpen((o) => !o);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={listPickerOpen}
                  className={`inline-flex h-8.5 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-all cursor-pointer ${
                    listPickerOpen
                      ? "border-[#387ED1] bg-[#f0f6ff] text-[#387ED1] ring-2 ring-[#387ED1]/15"
                      : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  {activeSelectedList ? (
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeSelectedList.color || "#387ED1" }}
                    />
                  ) : (
                    <FolderPlus size={13} className="text-[#387ED1] shrink-0" />
                  )}
                  <span className="max-w-[150px] truncate">
                    {activeSelectedList ? activeSelectedList.name : "All Saved Leads"}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`text-slate-400 transition-transform ${
                      listPickerOpen ? "rotate-180 text-[#387ED1]" : ""
                    }`}
                  />
                </button>

                {onCreateList && (
                  <button
                    id="new-list-popover-btn"
                    type="button"
                    onClick={() => {
                      setListPickerOpen(false);
                      setListDialogOpen((o) => !o);
                    }}
                    className={`inline-flex h-8.5 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      listDialogOpen
                        ? "border-[#387ED1] bg-[#e8f0fb] text-[#387ED1]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#387ED1]/40 hover:bg-[#f0f6ff] hover:text-[#387ED1]"
                    }`}
                  >
                    <FolderPlus size={13} className="text-[#387ED1]" />
                    <span>New List</span>
                  </button>
                )}

                {listPickerOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[min(16rem,calc(100vw-3rem))] rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xl ring-1 ring-slate-900/5 dropdown-content">
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Save leads into
                    </div>
                    <div className="max-h-56 overflow-y-auto space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectListChange("");
                          setListPickerOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                          !selectedListId
                            ? "bg-[#e8f0fb] font-semibold text-[#387ED1]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-slate-300" />
                          <span>All Saved Leads (No list)</span>
                        </span>
                        {!selectedListId && <Check size={13} className="shrink-0" />}
                      </button>

                      {lists.map((list) => {
                        const isActive = selectedListId === list._id;
                        return (
                          <button
                            type="button"
                            key={list._id}
                            onClick={() => {
                              onSelectListChange(list._id);
                              setListPickerOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#e8f0fb] font-semibold text-[#387ED1]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: list.color || "#387ED1" }}
                              />
                              <span className="truncate">{list.name}</span>
                            </span>
                            {isActive && <Check size={13} className="shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {onCreateList && (
                      <>
                        <div className="my-1.5 h-px bg-slate-100" />
                        <button
                          type="button"
                          onClick={() => {
                            setListPickerOpen(false);
                            setListDialogOpen(true);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#387ED1] hover:bg-[#f0f6ff] transition-colors cursor-pointer"
                        >
                          <FolderPlus size={13} />
                          <span>Create new list…</span>
                        </button>
                      </>
                    )}
                  </div>
                )}

                {listDialogOpen && onCreateList && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[min(22rem,calc(100vw-2.5rem))] sm:w-96 dropdown-content">
                    <CreateListDialog
                      saving={creatingList}
                      onSubmit={handleCreateListSubmit}
                      onClose={() => setListDialogOpen(false)}
                    />
                  </div>
                )}
              </div>
            )}

            {selected.size > 0 && (
              <>
                <button
                  id="save-selected-btn"
                  onClick={handleSaveSelected}
                  disabled={saving}
                  className="flex h-8.5 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-xs cursor-pointer"
                >
                  <Bookmark size={13} />
                  {saving ? "Saving…" : `Save Selected (${selected.size})`}
                </button>

                <button
                  id="export-selected-btn"
                  onClick={() => onExport?.(selected)}
                  className="flex h-8.5 items-center gap-1.5 rounded-xl border border-[#387ED1] px-3.5 text-xs font-semibold text-[#387ED1] hover:bg-[#e8f0fb] transition-colors cursor-pointer"
                >
                  <Download size={13} />
                  Export ({selected.size})
                </button>
              </>
            )}

            <button
              id="export-csv-btn"
              onClick={() => onExport?.(new Set(allIds))}
              disabled={leads.length === 0}
              className="flex h-8.5 items-center gap-1.5 rounded-xl bg-[#387ED1] px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-[#2d6bb5] disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] cursor-pointer"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="w-12 px-4 py-3 text-left">
                  <Checkbox.Root
                    id="select-all-checkbox"
                    checked={
                      allSelected || (someSelected ? "indeterminate" : false)
                    }
                    onCheckedChange={toggleAll}
                    disabled={leads.length === 0}
                    aria-label="Select all leads"
                    className="flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white data-[state=checked]:border-[#387ED1] data-[state=checked]:bg-[#387ED1] data-[state=indeterminate]:border-[#387ED1] data-[state=indeterminate]:bg-[#387ED1] transition-colors"
                  >
                    <Checkbox.Indicator>
                      {someSelected ? (
                        <span className="block h-0.5 w-2.5 rounded-full bg-white" />
                      ) : (
                        <Check size={11} className="text-white" strokeWidth={3} />
                      )}
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                </th>

                {[
                  { label: "Business", field: "name" },
                  { label: "Category", field: "category" },
                  { label: "Location", field: "city" },
                  { label: "Phone", field: "phone" },
                  { label: "Website", field: "website" },
                  { label: "Status", field: "claimed" },
                  { label: "Rating", field: "rating" },
                ].map(({ label, field }) => (
                  <th
                    key={field}
                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 cursor-pointer select-none hover:text-slate-800 transition-colors"
                    onClick={() => handleSort(field)}
                    aria-sort={
                      sortField === field
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {label}
                      <SortIcon field={field} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                // Loading Skeleton Rows
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="border-b border-slate-50 animate-pulse">
                    <td className="px-4 py-4">
                      <div className="h-4 w-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-slate-200 shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-36 rounded bg-slate-200" />
                          <div className="h-2.5 w-48 rounded bg-slate-100" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-20 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-24 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-28 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-20 rounded-full bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-16 rounded-full bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-14 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="ml-auto h-6 w-16 rounded bg-slate-200" />
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center text-slate-400">
                    <div className="mx-auto flex max-w-xs flex-col items-center">
                      <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <MapPin size={18} />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        No leads found matching criteria
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try adjusting your filters, location, or search keyword.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedLeads.map((lead, idx) => {
                  const isSelected = selected.has(lead.id);
                  const photoCount = lead.raw?.totalPhotos;
                  return (
                    <tr
                      key={lead.id || idx}
                      className={`border-b border-slate-100/80 transition-colors last:border-0 ${
                        isSelected
                          ? "bg-[#f0f6ff]"
                          : "bg-white hover:bg-slate-50/75"
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3.5">
                        <Checkbox.Root
                          id={`row-checkbox-${lead.id}`}
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(lead.id)}
                          aria-label={`Select ${lead.name}`}
                          className="flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white data-[state=checked]:border-[#387ED1] data-[state=checked]:bg-[#387ED1] transition-colors"
                        >
                          <Checkbox.Indicator>
                            <Check
                              size={11}
                              className="text-white"
                              strokeWidth={3}
                            />
                          </Checkbox.Indicator>
                        </Checkbox.Root>
                      </td>

                      {/* Business Name + Avatar */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <BusinessAvatar
                            name={lead.name}
                            logo={lead.raw?.logo}
                            mainImage={lead.raw?.mainImage}
                          />
                          <div className="flex min-w-0 flex-col items-start">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onViewDetails?.(lead)}
                                className="text-left font-semibold text-slate-900 leading-tight hover:text-[#387ED1] transition-colors cursor-pointer"
                              >
                                {lead.name}
                              </button>
                              {photoCount > 0 && (
                                <span
                                  title={`${photoCount} photos on Google`}
                                  className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                                >
                                  <Camera size={9} />
                                  {photoCount}
                                </span>
                              )}
                            </div>
                            {lead.address && (
                              <span className="mt-0.5 text-[11px] text-slate-400 truncate max-w-[230px]">
                                {lead.address}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5 text-slate-600 text-xs">
                        {lead.category || "General"}
                      </td>

                      {/* City/Location */}
                      <td className="px-4 py-3.5 text-slate-500 text-xs">
                        {lead.city || "—"}
                      </td>

                      {/* Phone */}
                      <td className="px-4 py-3.5">
                        {lead.phone ? (
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#387ED1] transition-colors"
                          >
                            <Phone size={12} className="text-slate-400" />
                            {lead.phone}
                          </a>
                        ) : (
                          <span className="text-slate-400 italic text-xs">
                            Not listed
                          </span>
                        )}
                      </td>

                      {/* Website */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <WebsitePill hasWebsite={lead.website} url={lead.websiteUrl} />
                          {lead.website && lead.websiteUrl && (
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <a
                                  href={
                                    lead.websiteUrl.startsWith("http")
                                      ? lead.websiteUrl
                                      : `https://${lead.websiteUrl}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-slate-400 hover:text-[#387ED1] transition-colors"
                                  aria-label={`Visit ${lead.name} website`}
                                >
                                  <ExternalLink size={13} />
                                </a>
                              </Tooltip.Trigger>
                              <Tooltip.Portal>
                                <Tooltip.Content
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-md text-slate-700 max-w-xs break-all z-50"
                                  sideOffset={4}
                                >
                                  {lead.websiteUrl}
                                  <Tooltip.Arrow className="fill-white" />
                                </Tooltip.Content>
                              </Tooltip.Portal>
                            </Tooltip.Root>
                          )}
                        </div>
                      </td>

                      {/* Claimed Status */}
                      <td className="px-4 py-3.5">
                        <ClaimedPill claimed={lead.claimed} />
                      </td>

                      {/* Rating */}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50/70 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          <Star
                            size={12}
                            className="text-amber-400 fill-amber-400 shrink-0"
                          />
                          {lead.rating ? Number(lead.rating).toFixed(1) : "—"}
                          {lead.reviews !== undefined && (
                            <span className="font-normal text-slate-400">
                              ({lead.reviews})
                            </span>
                          )}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewDetails?.(lead)}
                            title="View Business Details"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>
                          {lead.googleMapsUrl && (
                            <a
                              href={lead.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View on Google Maps"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors"
                            >
                              <MapPin size={14} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onSaveLeads?.([lead])}
                            title="Save Lead"
                            className="flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            <Bookmark size={11} />
                            <span>Save</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer + Load More pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">{leads.length}</span>{" "}
            {leads.length === 1 ? "lead" : "leads"}
            {totalApiCount > totalRawCount && (
              <span className="text-slate-400">
                {" "}· {totalApiCount.toLocaleString()} total available
              </span>
            )}
          </p>

          <div className="flex items-center gap-3">
            {hasMore && onLoadMore && (
              <button
                id="load-more-btn"
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#387ED1] bg-[#e8f0fb] px-4 py-1.5 text-xs font-semibold text-[#387ED1] hover:bg-[#d8e6f8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loadingMore ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Loading more…
                  </>
                ) : (
                  "Load More Leads"
                )}
              </button>
            )}
            <span className="text-xs text-slate-400 hidden sm:inline">
              Click a business name for full details
            </span>
          </div>
        </div>
      </section>
    </Tooltip.Provider>
  );
}
