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
  MoreHorizontal,
} from "lucide-react";

const mockLeads = [
  { id: 1, name: "Mumbai Plumbing Co.", category: "Plumber", phone: "+91 98765 43210", website: true,  websiteUrl: "mumbiplumbing.com",  rating: 4.7, reviews: 128, claimed: true,  city: "Mumbai" },
  { id: 2, name: "Delhi Drain Masters",  category: "Plumber", phone: "+91 87654 32109", website: false, websiteUrl: null,                rating: 4.2, reviews: 89,  claimed: true,  city: "Delhi" },
  { id: 3, name: "Pipe Fix India",       category: "Plumber", phone: "+91 76543 21098", website: false, websiteUrl: null,                rating: 3.9, reviews: 34,  claimed: false, city: "Bengaluru" },
  { id: 4, name: "QuickFlow Solutions",  category: "Plumber", phone: "+91 65432 10987", website: true,  websiteUrl: "quickflow.in",       rating: 4.5, reviews: 212, claimed: true,  city: "Pune" },
  { id: 5, name: "AquaTech Services",    category: "Plumber", phone: null,             website: false, websiteUrl: null,                rating: 4.0, reviews: 56,  claimed: false, city: "Chennai" },
  { id: 6, name: "Rapid Plumb Surat",   category: "Plumber", phone: "+91 54321 09876", website: true,  websiteUrl: "rapidplumb.co.in",   rating: 4.8, reviews: 301, claimed: true,  city: "Surat" },
  { id: 7, name: "Jaipur Pipe Pros",    category: "Plumber", phone: "+91 43210 98765", website: false, websiteUrl: null,                rating: 3.7, reviews: 22,  claimed: false, city: "Jaipur" },
  { id: 8, name: "Hyderabad Water Works",category: "Plumber", phone: "+91 32109 87654", website: true,  websiteUrl: "hydwaterworks.in",   rating: 4.3, reviews: 167, claimed: true,  city: "Hyderabad" },
];

function WebsitePill({ hasWebsite }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        hasWebsite
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${hasWebsite ? "bg-emerald-500" : "bg-rose-500"}`} />
      {hasWebsite ? "Has Website" : "No Website"}
    </span>
  );
}

function ClaimedPill({ claimed }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        claimed
          ? "bg-slate-100 text-slate-500"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {claimed ? "Claimed" : "Unclaimed"}
    </span>
  );
}

export default function LeadsTable({ onExport }) {
  const [selected, setSelected] = useState(new Set());
  const [sortField, setSortField] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const allIds = mockLeads.map((l) => l.id);
  const allSelected = selected.size === allIds.length;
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
    if (sortField !== field) return <ChevronUp size={12} className="text-slate-300" />;
    return sortDir === "asc"
      ? <ChevronUp size={12} className="text-[#387ED1]" />
      : <ChevronDown size={12} className="text-[#387ED1]" />;
  };

  const sorted = [...mockLeads].sort((a, b) => {
    const valA = a[sortField] ?? "";
    const valB = b[sortField] ?? "";
    const cmp = String(valA).localeCompare(String(valB), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <Tooltip.Provider delayDuration={300}>
      <section aria-label="Leads results table" className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Table toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-800">
              Results
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {mockLeads.length} leads
              </span>
            </h2>
            {selected.size > 0 && (
              <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-xs font-medium text-[#387ED1]">
                {selected.size} selected
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {selected.size > 0 && (
              <button
                id="export-selected-btn"
                onClick={() => onExport?.(selected)}
                className="flex items-center gap-1.5 rounded-lg border border-[#387ED1] px-3.5 py-2 text-xs font-semibold text-[#387ED1] hover:bg-[#e8f0fb] transition-colors"
              >
                Export Selected ({selected.size})
              </button>
            )}
            <button
              id="export-csv-btn"
              onClick={() => onExport?.(new Set(allIds))}
              className="flex items-center gap-1.5 rounded-lg bg-[#387ED1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#2d6bb5] transition-all active:scale-[0.98]"
            >
              Export to CSV
            </button>
          </div>
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="w-12 px-4 py-3 text-left">
                  <Checkbox.Root
                    id="select-all-checkbox"
                    checked={allSelected || (someSelected ? "indeterminate" : false)}
                    onCheckedChange={toggleAll}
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
                  { label: "Category",      field: "category" },
                  { label: "City",          field: "city" },
                  { label: "Phone",         field: "phone" },
                  { label: "Website",       field: "website" },
                  { label: "Status",        field: "claimed" },
                  { label: "Rating",        field: "rating" },
                ].map(({ label, field }) => (
                  <th
                    key={field}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 cursor-pointer select-none hover:text-slate-700 transition-colors"
                    onClick={() => handleSort(field)}
                    aria-sort={sortField === field ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {label}
                      <SortIcon field={field} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3" />
              </tr>
            </thead>

            <tbody>
              {sorted.map((lead, idx) => {
                const isSelected = selected.has(lead.id);
                return (
                  <tr
                    key={lead.id}
                    className={`border-b border-slate-50 transition-colors last:border-0 ${
                      isSelected
                        ? "bg-[#f0f6ff]"
                        : idx % 2 === 0
                        ? "bg-white hover:bg-slate-50/60"
                        : "bg-slate-50/30 hover:bg-slate-50/60"
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <Checkbox.Root
                        id={`row-checkbox-${lead.id}`}
                        checked={isSelected}
                        onCheckedChange={() => toggleRow(lead.id)}
                        aria-label={`Select ${lead.name}`}
                        className="flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white data-[state=checked]:border-[#387ED1] data-[state=checked]:bg-[#387ED1] transition-colors"
                      >
                        <Checkbox.Indicator>
                          <Check size={11} className="text-white" strokeWidth={3} />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-medium text-slate-900">{lead.name}</span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">{lead.category}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">{lead.city}</td>

                    <td className="px-4 py-3.5">
                      {lead.phone ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                          <Phone size={12} className="text-slate-400" />
                          {lead.phone}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Not listed</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <WebsitePill hasWebsite={lead.website} />
                        {lead.website && lead.websiteUrl && (
                          <Tooltip.Root>
                            <Tooltip.Trigger asChild>
                              <a
                                href={`https://${lead.websiteUrl}`}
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
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-md text-slate-700"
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

                    <td className="px-4 py-3.5">
                      <ClaimedPill claimed={lead.claimed} />
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Star size={12} className="text-amber-400 fill-amber-400" />
                        {lead.rating}
                        <span className="text-xs text-slate-400">({lead.reviews})</span>
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        aria-label={`More options for ${lead.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing <span className="font-medium text-slate-700">8</span> of <span className="font-medium text-slate-700">1,284</span> results
          </p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, "...", 128].map((p, i) => (
              <button
                key={i}
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                  p === 1
                    ? "bg-[#387ED1] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </section>
    </Tooltip.Provider>
  );
}
