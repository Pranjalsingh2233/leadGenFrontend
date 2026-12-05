"use client";

import { useState } from "react";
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
} from "lucide-react";

function WebsitePill({ hasWebsite }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        hasWebsite
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          hasWebsite ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />
      {hasWebsite ? "Has Website" : "No Website"}
    </span>
  );
}

function ClaimedPill({ claimed }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        claimed
          ? "bg-slate-100 text-slate-600"
          : "bg-amber-50 text-amber-700 font-semibold"
      }`}
    >
      {claimed ? "Claimed" : "Unclaimed"}
    </span>
  );
}

export default function LeadsTable({
  leads = [],
  totalRawCount = 0,
  loading = false,
  onExport,
  onSaveLeads,
  saving = false,
  lists = [],
  selectedListId = "",
  onSelectListChange,
  onQuickCreateList,
}) {
  const [selected, setSelected] = useState(new Set());
  const [sortField, setSortField] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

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

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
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

  const sortedLeads = [...leads].sort((a, b) => {
    let valA = a[sortField] ?? "";
    let valB = b[sortField] ?? "";
    if (typeof valA === "number" && typeof valB === "number") {
      return sortDir === "asc" ? valA - valB : valB - valA;
    }
    const cmp = String(valA).localeCompare(String(valB), undefined, {
      numeric: true,
    });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const handleSaveSelected = () => {
    if (selected.size === 0) return;
    const selectedLeads = leads.filter((l) => selected.has(l.id));
    onSaveLeads?.(selectedLeads);
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <section
        aria-label="Leads results table"
        className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        {/* Table toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-800">
              Results
              <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {leads.length} {leads.length === 1 ? "lead" : "leads"}
                {totalRawCount > leads.length &&
                  ` (filtered from ${totalRawCount})`}
              </span>
            </h2>
            {selected.size > 0 && (
              <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-xs font-medium text-[#387ED1]">
                {selected.size} selected
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Target List Picker for Saving */}
            {leads.length > 0 && onSelectListChange && (
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                <FolderPlus size={13} className="text-[#387ED1] shrink-0" />
                <select
                  aria-label="Save to list"
                  value={selectedListId}
                  onChange={(e) => {
                    if (e.target.value === "__create__") {
                      onQuickCreateList?.();
                    } else {
                      onSelectListChange(e.target.value);
                    }
                  }}
                  className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer pr-1"
                >
                  <option value="">Save to: All Leads (No list)</option>
                  {lists.map((list) => (
                    <option key={list._id} value={list._id}>
                      List: {list.name}
                    </option>
                  ))}
                  {onQuickCreateList && (
                    <option value="__create__">+ Create new list…</option>
                  )}
                </select>
              </div>
            )}

            {selected.size > 0 && (
              <>
                <button
                  id="save-selected-btn"
                  onClick={handleSaveSelected}
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-xs"
                >
                  <Bookmark size={13} />
                  {saving ? "Saving…" : `Save Selected (${selected.size})`}
                </button>

                <button
                  id="export-selected-btn"
                  onClick={() => onExport?.(selected)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#387ED1] px-3.5 py-2 text-xs font-semibold text-[#387ED1] hover:bg-[#e8f0fb] transition-colors"
                >
                  <Download size={13} />
                  Export Selected ({selected.size})
                </button>
              </>
            )}

            <button
              id="export-csv-btn"
              onClick={() => onExport?.(new Set(allIds))}
              disabled={leads.length === 0}
              className="flex items-center gap-1.5 rounded-lg bg-[#387ED1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#2d6bb5] disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              <Download size={13} />
              Export All to CSV
            </button>
          </div>
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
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
                  { label: "Business Name", field: "name" },
                  { label: "Category", field: "category" },
                  { label: "Location", field: "city" },
                  { label: "Phone", field: "phone" },
                  { label: "Website", field: "website" },
                  { label: "Status", field: "claimed" },
                  { label: "Rating", field: "rating" },
                ].map(({ label, field }) => (
                  <th
                    key={field}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 cursor-pointer select-none hover:text-slate-700 transition-colors"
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
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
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
                      <div className="h-4 w-40 rounded bg-slate-200" />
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
                      <div className="ml-auto h-6 w-14 rounded bg-slate-200" />
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="mx-auto flex max-w-xs flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <MapPin size={18} />
                      </div>
                      <p className="text-sm font-medium text-slate-700">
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
                  return (
                    <tr
                      key={lead.id || idx}
                      className={`border-b border-slate-50 transition-colors last:border-0 ${
                        isSelected
                          ? "bg-[#f0f6ff]"
                          : idx % 2 === 0
                          ? "bg-white hover:bg-slate-50/60"
                          : "bg-slate-50/30 hover:bg-slate-50/60"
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

                      {/* Business Name */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900 leading-tight">
                            {lead.name}
                          </span>
                          {lead.address && (
                            <span className="text-[11px] text-slate-400 truncate max-w-[220px]">
                              {lead.address}
                            </span>
                          )}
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
                            className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-[#387ED1] transition-colors"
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
                          <WebsitePill hasWebsite={lead.website} />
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
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                          <Star
                            size={12}
                            className="text-amber-400 fill-amber-400 shrink-0"
                          />
                          {lead.rating ? Number(lead.rating).toFixed(1) : "—"}
                          {lead.reviews !== undefined && (
                            <span className="text-xs text-slate-400">
                              ({lead.reviews})
                            </span>
                          )}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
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
                            className="flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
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

        {/* Table footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">{leads.length}</span>{" "}
            leads
          </p>
          <div className="text-xs text-slate-400">
            Click column headers to sort by Business Name, Rating, etc.
          </div>
        </div>
      </section>
    </Tooltip.Provider>
  );
}
