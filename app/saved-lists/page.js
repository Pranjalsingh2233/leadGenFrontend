"use client";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import apiClient from "../../services/apiClient";
import {
  Bookmark, Trash2, ExternalLink, MapPin, Star, Phone,
  Globe, ChevronDown, Loader2, AlertCircle
} from "lucide-react";

const STATUS_OPTIONS = [
  "New", "Contacted", "Qualified", "Proposal Sent",
  "Negotiation", "Closed Won", "Closed Lost", "Not Interested",
];

const STATUS_COLORS = {
  "New": "bg-blue-50 text-blue-700",
  "Contacted": "bg-indigo-50 text-indigo-700",
  "Qualified": "bg-emerald-50 text-emerald-700",
  "Proposal Sent": "bg-violet-50 text-violet-700",
  "Negotiation": "bg-amber-50 text-amber-700",
  "Closed Won": "bg-green-100 text-green-800 font-semibold",
  "Closed Lost": "bg-rose-50 text-rose-700",
  "Not Interested": "bg-slate-100 text-slate-500",
};

function StatusBadge({ leadId, current, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleSelect = async (status) => {
    setOpen(false);
    setUpdating(true);
    try {
      const res = await apiClient.patch(`/lead/saved/${leadId}`, { status });
      if (res.data.success) onUpdate(leadId, status);
    } catch {}
    setUpdating(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={updating}
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[current] || "bg-slate-100 text-slate-600"} cursor-pointer hover:opacity-80 transition-opacity`}
      >
        {updating ? <Loader2 size={11} className="animate-spin" /> : current}
        <ChevronDown size={11} />
      </button>
      {open && (
        <div className="absolute left-0 top-8 z-50 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => handleSelect(s)}
              className={`w-full text-left rounded-lg px-3 py-1.5 text-xs transition-colors ${s === current ? "bg-[#e8f0fb] text-[#387ED1] font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SavedListsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let isMounted = true;
    apiClient.get("/lead/saved")
      .then(res => {
        if (!isMounted) return;
        if (res.data.success) setLeads(res.data.leads);
        else setError(res.data.message || "Failed to load saved leads");
      })
      .catch(err => {
        if (!isMounted) return;
        if (err?.status === 401) {
          router.push("/login");
          return;
        }
        setError(err.message || "Failed to load saved leads");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [user, authLoading, router]);

  const handleStatusUpdate = (leadId, newStatus) => {
    setLeads(prev => prev.map(l => l._id === leadId ? { ...l, status: newStatus } : l));
  };

  const handleDelete = async (leadId) => {
    if (!confirm("Remove this lead?")) return;
    try {
      const res = await apiClient.delete(`/lead/saved/${leadId}`);
      if (res.data.success) setLeads(prev => prev.filter(l => l._id !== leadId));
    } catch {}
  };

  if (authLoading) return null;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Saved Leads</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage and track the leads you&apos;ve saved from your searches.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 mb-4">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400">
              <Loader2 size={24} className="animate-spin mr-2" />
              Loading saved leads…
            </div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f0fb]">
                <Bookmark size={22} className="text-[#387ED1]" />
              </div>
              <h3 className="text-base font-semibold text-slate-800">No saved leads yet</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Search for businesses and click &quot;Save&quot; to add them here.
              </p>
              <button
                onClick={() => router.push("/")}
                className="mt-5 rounded-xl bg-[#387ED1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d6bb5] transition-colors"
              >
                Start Searching
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  All Leads
                  <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {leads.length}
                  </span>
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3 text-left">Business</th>
                      <th className="px-4 py-3 text-left">Contact</th>
                      <th className="px-4 py-3 text-left">Location</th>
                      <th className="px-4 py-3 text-left">Rating</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Saved</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead, idx) => {
                      const b = lead.business || {};
                      const mapsUrl = b.customFields?.googleMapsUrl || "";
                      const rating = b.customFields?.ratingValue;
                      const reviews = b.customFields?.totalReviews;
                      return (
                        <tr
                          key={lead._id}
                          className={`border-b border-slate-50 last:border-0 transition-colors ${idx % 2 === 0 ? "bg-white hover:bg-slate-50/50" : "bg-slate-50/30 hover:bg-slate-50/60"}`}
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900">{b.name || "—"}</span>
                              <span className="text-[11px] text-slate-400">{b.industry || "Business"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col gap-0.5">
                              {b.phone && (
                                <a href={`tel:${b.phone}`} className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-[#387ED1]">
                                  <Phone size={11} className="text-slate-400" />{b.phone}
                                </a>
                              )}
                              {b.website && (
                                <a href={b.website.startsWith("http") ? b.website : `https://${b.website}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-[#387ED1] hover:underline">
                                  <Globe size={11} />{b.domain || b.website}
                                </a>
                              )}
                              {!b.phone && !b.website && <span className="text-xs text-slate-400 italic">No contact info</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500">
                            {[b.address?.city, b.address?.country].filter(Boolean).join(", ") || "—"}
                          </td>
                          <td className="px-4 py-3.5">
                            {rating ? (
                              <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                                <Star size={12} className="fill-amber-400 text-amber-400" />
                                {Number(rating).toFixed(1)}
                                {reviews && <span className="text-xs text-slate-400">({reviews})</span>}
                              </span>
                            ) : <span className="text-xs text-slate-400">—</span>}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge leadId={lead._id} current={lead.status} onUpdate={handleStatusUpdate} />
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-400">
                            {new Date(lead.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {mapsUrl && (
                                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" title="View on Maps" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors">
                                  <MapPin size={14} />
                                </a>
                              )}
                              {b.website && (
                                <a href={b.website.startsWith("http") ? b.website : `https://${b.website}`} target="_blank" rel="noopener noreferrer" title="Visit website" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors">
                                  <ExternalLink size={14} />
                                </a>
                              )}
                              <button onClick={() => handleDelete(lead._id)} title="Remove lead" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}
