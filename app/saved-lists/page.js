"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import {
  getSavedLeads,
  updateSavedLead,
  deleteSavedLead,
  getLists,
  createList,
  updateList,
  deleteList,
  addLeadsToList,
  removeLeadsFromList,
} from "../../services/leadApi";
import { toast } from "sonner";
import {
  Bookmark,
  Trash2,
  ExternalLink,
  MapPin,
  Star,
  Phone,
  Globe,
  ChevronDown,
  Loader2,
  FolderPlus,
  Pencil,
  Plus,
  X,
  Check,
  Download,
  Tag,
} from "lucide-react";

const STATUS_OPTIONS = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
  "Not Interested",
];

const STATUS_COLORS = {
  New: "bg-blue-50 text-blue-700",
  Contacted: "bg-indigo-50 text-indigo-700",
  Qualified: "bg-emerald-50 text-emerald-700",
  "Proposal Sent": "bg-violet-50 text-violet-700",
  Negotiation: "bg-amber-50 text-amber-700",
  "Closed Won": "bg-green-100 text-green-800 font-semibold",
  "Closed Lost": "bg-rose-50 text-rose-700",
  "Not Interested": "bg-slate-100 text-slate-500",
};

const LIST_COLORS = [
  "#387ED1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

function StatusBadge({ leadId, current, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleSelect = async (status) => {
    setOpen(false);
    setUpdating(true);
    try {
      const res = await updateSavedLead(leadId, { status });
      if (res.success) {
        onUpdate(leadId, status);
        toast.success(`Status updated to "${status}".`);
      } else {
        toast.error(res.message || "Failed to update status.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to update status.");
    }
    setUpdating(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={updating}
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[current] || "bg-slate-100 text-slate-600"} cursor-pointer hover:opacity-80 transition-opacity`}
      >
        {updating ? <Loader2 size={11} className="animate-spin" /> : current}
        <ChevronDown size={11} />
      </button>
      {open && (
        <div className="absolute left-0 top-8 z-50 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
          {STATUS_OPTIONS.map((s) => (
            <button
              type="button"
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

function RowListPicker({ lead, lists, onToggleList }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const assignedIds = new Set(
    (lead.listIds || []).map((item) => (typeof item === "object" ? item._id : item))
  );

  const handleToggle = async (listId) => {
    const nextIds = new Set(assignedIds);
    if (nextIds.has(listId)) {
      nextIds.delete(listId);
    } else {
      nextIds.add(listId);
    }

    setSaving(true);
    await onToggleList(lead._id, Array.from(nextIds));
    setSaving(false);
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={saving}
        title="Assign lists"
        className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-slate-300 px-2 text-[11px] font-medium text-slate-500 hover:border-[#387ED1] hover:text-[#387ED1] transition-colors"
      >
        {saving ? <Loader2 size={10} className="animate-spin" /> : <Plus size={10} />}
        <span>List</span>
      </button>

      {open && (
        <div className="absolute left-0 top-7 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500">Assign to lists</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={12} />
            </button>
          </div>
          {lists.length === 0 ? (
            <p className="px-2 py-2 text-xs text-slate-400 text-center">No lists yet</p>
          ) : (
            <div className="max-h-44 overflow-y-auto space-y-0.5">
              {lists.map((list) => {
                const isMember = assignedIds.has(list._id);
                return (
                  <button
                    type="button"
                    key={list._id}
                    onClick={() => handleToggle(list._id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${isMember ? "bg-[#e8f0fb] text-[#387ED1] font-medium" : "text-slate-700 hover:bg-slate-50"}`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: list.color || "#387ED1" }}
                      />
                      <span className="truncate">{list.name}</span>
                    </span>
                    {isMember && <Check size={12} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SavedListsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [leads, setLeads] = useState([]);
  const [lists, setLists] = useState([]);
  const [activeListId, setActiveListId] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkTargetListId, setBulkTargetListId] = useState("");

  // Create / Rename modal & popover state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [listForm, setListForm] = useState({
    name: "",
    description: "",
    color: LIST_COLORS[0],
  });
  const [savingList, setSavingList] = useState(false);
  const newListContainerRef = useRef(null);

  useEffect(() => {
    if (!modalOpen || editingList) return;
    const handleOutside = (e) => {
      if (newListContainerRef.current && !newListContainerRef.current.contains(e.target)) {
        setModalOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [modalOpen, editingList]);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let isMounted = true;

    Promise.all([getSavedLeads(), getLists()])
      .then(([leadsRes, listsRes]) => {
        if (!isMounted) return;
        if (leadsRes?.success) setLeads(leadsRes.leads || []);
        else toast.error(leadsRes?.message || "Failed to load saved leads");

        if (listsRes?.success) setLists(listsRes.lists || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.status === 401) {
          router.push("/login");
          return;
        }
        toast.error(err?.message || "Failed to load saved leads");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user, authLoading, router]);

  // Compute visible leads based on selected list tab
  const visibleLeads = useMemo(() => {
    if (activeListId === "ALL") return leads;
    return leads.filter((lead) =>
      (lead.listIds || []).some(
        (item) => (typeof item === "object" ? item._id : item) === activeListId
      )
    );
  }, [leads, activeListId]);

  // Compute live counts per list from current leads
  const listCounts = useMemo(() => {
    const map = new Map();
    for (const lead of leads) {
      for (const item of lead.listIds || []) {
        const id = typeof item === "object" ? item._id : item;
        map.set(id, (map.get(id) || 0) + 1);
      }
    }
    return map;
  }, [leads]);

  const activeListObj = useMemo(
    () => lists.find((l) => l._id === activeListId) || null,
    [lists, activeListId]
  );

  const visibleIds = visibleLeads.map((l) => l._id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const handleTabChange = (listId) => {
    setActiveListId(listId);
    setSelectedIds(new Set());
  };

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleIds));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const openCreateModal = () => {
    if (modalOpen && !editingList) {
      setModalOpen(false);
      return;
    }
    setEditingList(null);
    setListForm({ name: "", description: "", color: LIST_COLORS[0] });
    setModalOpen(true);
  };

  const openEditModal = (list) => {
    setEditingList(list);
    setListForm({
      name: list.name || "",
      description: list.description || "",
      color: list.color || LIST_COLORS[0],
    });
    setModalOpen(true);
  };

  const handleSaveListModal = async (e) => {
    e.preventDefault();
    if (!listForm.name.trim()) {
      toast.error("List name is required.");
      return;
    }

    setSavingList(true);
    try {
      if (editingList) {
        const res = await updateList(editingList._id, {
          name: listForm.name.trim(),
          description: listForm.description.trim(),
          color: listForm.color,
        });
        if (res?.success && res.list) {
          setLists((prev) =>
            prev.map((l) => (l._id === res.list._id ? { ...l, ...res.list } : l))
          );
          // Update populated list references inside leads
          setLeads((prev) =>
            prev.map((lead) => ({
              ...lead,
              listIds: (lead.listIds || []).map((item) =>
                (typeof item === "object" ? item._id : item) === res.list._id
                  ? { _id: res.list._id, name: res.list.name, color: res.list.color }
                  : item
              ),
            }))
          );
          toast.success(`List "${res.list.name}" updated.`);
          setModalOpen(false);
        } else {
          toast.error(res?.message || "Failed to update list.");
        }
      } else {
        const res = await createList({
          name: listForm.name.trim(),
          description: listForm.description.trim(),
          color: listForm.color,
        });
        if (res?.success && res.list) {
          setLists((prev) => [res.list, ...prev]);
          setActiveListId(res.list._id);
          toast.success(`List "${res.list.name}" created.`);
          setModalOpen(false);
        } else {
          toast.error(res?.message || "Failed to create list.");
        }
      }
    } catch (err) {
      toast.error(err?.message || "Could not save list.");
    } finally {
      setSavingList(false);
    }
  };

  const handleDeleteList = async (list) => {
    if (!confirm(`Delete list "${list.name}"? Leads inside it will stay in All Leads.`)) {
      return;
    }
    try {
      const res = await deleteList(list._id);
      if (res?.success) {
        setLists((prev) => prev.filter((l) => l._id !== list._id));
        setLeads((prev) =>
          prev.map((lead) => ({
            ...lead,
            listIds: (lead.listIds || []).filter(
              (item) => (typeof item === "object" ? item._id : item) !== list._id
            ),
          }))
        );
        if (activeListId === list._id) {
          setActiveListId("ALL");
        }
        toast.success(`List "${list.name}" deleted.`);
      } else {
        toast.error(res?.message || "Failed to delete list.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to delete list.");
    }
  };

  const handleToggleLeadList = async (leadId, newIds) => {
    try {
      const res = await updateSavedLead(leadId, { listIds: newIds });
      if (res?.success && res.lead) {
        setLeads((prev) =>
          prev.map((l) => (l._id === leadId ? { ...l, listIds: res.lead.listIds } : l))
        );
        toast.success("Lead lists updated.");
      } else {
        toast.error(res?.message || "Failed to update lead lists.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to update lead lists.");
    }
  };

  const handleBulkAddToList = async (targetListId) => {
    if (!targetListId || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    const targetList = lists.find((l) => l._id === targetListId);
    if (!targetList) return;

    setBulkBusy(true);
    try {
      const res = await addLeadsToList(targetListId, ids);
      if (res?.success) {
        setLeads((prev) =>
          prev.map((lead) => {
            if (!selectedIds.has(lead._id)) return lead;
            const currentIds = new Set(
              (lead.listIds || []).map((item) => (typeof item === "object" ? item._id : item))
            );
            if (currentIds.has(targetListId)) return lead;
            return {
              ...lead,
              listIds: [
                ...(lead.listIds || []),
                { _id: targetList._id, name: targetList.name, color: targetList.color },
              ],
            };
          })
        );
        toast.success(`Added ${ids.length} lead(s) to "${targetList.name}".`);
        setBulkTargetListId("");
        setSelectedIds(new Set());
      } else {
        toast.error(res?.message || "Failed to add leads to list.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to add leads to list.");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkRemoveFromActiveList = async () => {
    if (activeListId === "ALL" || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);

    setBulkBusy(true);
    try {
      const res = await removeLeadsFromList(activeListId, ids);
      if (res?.success) {
        setLeads((prev) =>
          prev.map((lead) => {
            if (!selectedIds.has(lead._id)) return lead;
            return {
              ...lead,
              listIds: (lead.listIds || []).filter(
                (item) => (typeof item === "object" ? item._id : item) !== activeListId
              ),
            };
          })
        );
        toast.success(`Removed ${ids.length} lead(s) from "${activeListObj?.name}".`);
        setSelectedIds(new Set());
      } else {
        toast.error(res?.message || "Failed to remove leads from list.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to remove leads from list.");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleStatusUpdate = (leadId, newStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l))
    );
  };

  const handleDeleteLead = async (leadId) => {
    if (!confirm("Remove this lead from your saved leads?")) return;
    try {
      const res = await deleteSavedLead(leadId);
      if (res.success) {
        setLeads((prev) => prev.filter((l) => l._id !== leadId));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(leadId);
          return next;
        });
        toast.success("Lead removed.");
      } else {
        toast.error(res.message || "Failed to remove lead.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to remove lead.");
    }
  };

  const handleExportCsv = () => {
    const toExport =
      selectedIds.size > 0
        ? visibleLeads.filter((l) => selectedIds.has(l._id))
        : visibleLeads;

    if (toExport.length === 0) {
      toast.error("No leads to export.");
      return;
    }

    const headers = [
      "Business Name",
      "Category",
      "Phone",
      "Email",
      "Website",
      "City",
      "Country",
      "Rating",
      "Status",
      "Lists",
    ];

    const rows = toExport.map((lead) => {
      const b = lead.business || {};
      const listNames = (lead.listIds || [])
        .map((item) =>
          typeof item === "object"
            ? item.name
            : lists.find((l) => l._id === item)?.name || ""
        )
        .filter(Boolean)
        .join("; ");

      return [
        `"${(b.name || "").replace(/"/g, '""')}"`,
        `"${(b.industry || "").replace(/"/g, '""')}"`,
        `"${(b.phone || "").replace(/"/g, '""')}"`,
        `"${(b.email || "").replace(/"/g, '""')}"`,
        `"${(b.website || "").replace(/"/g, '""')}"`,
        `"${(b.address?.city || "").replace(/"/g, '""')}"`,
        `"${(b.address?.country || "").replace(/"/g, '""')}"`,
        b.customFields?.ratingValue || "",
        `"${lead.status || "New"}"`,
        `"${listNames.replace(/"/g, '""')}"`,
      ];
    });

    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    const slug = activeListObj ? activeListObj.name.toLowerCase().replace(/\s+/g, "_") : "all_saved";
    link.setAttribute("download", `${slug}_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${toExport.length} lead(s) to CSV.`);
  };

  const renderListFormCard = () => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">
          {editingList ? "Edit List" : "Create New List"}
        </h3>
        <button
          type="button"
          onClick={() => setModalOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSaveListModal} className="space-y-3.5">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            List Name
          </label>
          <input
            type="text"
            required
            autoFocus
            maxLength={100}
            value={listForm.name}
            onChange={(e) => setListForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. London Dentists"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Description (optional)
          </label>
          <input
            type="text"
            maxLength={300}
            value={listForm.description}
            onChange={(e) =>
              setListForm((f) => ({ ...f, description: e.target.value }))
            }
            placeholder="e.g. High-rating clinics without websites"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Tag Color
          </label>
          <div className="flex items-center gap-2.5">
            {LIST_COLORS.map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => setListForm((f) => ({ ...f, color }))}
                aria-label={`Select color ${color}`}
                className={`h-6 w-6 rounded-full transition-transform ${
                  listForm.color === color
                    ? "scale-110 ring-2 ring-offset-2 ring-slate-400"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={savingList}
            className="flex items-center gap-1.5 rounded-xl bg-[#387ED1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2d6bb5] disabled:opacity-60"
          >
            {savingList && <Loader2 size={13} className="animate-spin" />}
            {editingList ? "Save Changes" : "Create List"}
          </button>
        </div>
      </form>
    </div>
  );

  if (authLoading) return null;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6 space-y-5">
          {/* Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Saved Lists</h2>
              <p className="mt-1 text-sm text-slate-500">
                Organize saved leads into lists, track pipeline status, and export campaigns.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={visibleLeads.length === 0}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <Download size={14} />
                Export CSV
              </button>

              {/* Anchored New List Button + Popover */}
              <div className="relative" ref={newListContainerRef}>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="flex items-center gap-1.5 rounded-xl bg-[#387ED1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#2d6bb5] transition-colors"
                >
                  <FolderPlus size={14} />
                  New List
                </button>

                {modalOpen && !editingList && (
                  <div className="absolute right-0 top-full mt-2 z-50 w-80 sm:w-96 animate-in fade-in zoom-in-95 duration-100">
                    {renderListFormCard()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* List Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("ALL")}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                activeListId === "ALL"
                  ? "bg-[#387ED1] text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>All Leads</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  activeListId === "ALL"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {leads.length}
              </span>
            </button>

            {lists.map((list) => {
              const isActive = activeListId === list._id;
              const count = listCounts.get(list._id) ?? list.leadCount ?? 0;
              return (
                <div
                  key={list._id}
                  className={`inline-flex items-center gap-1 rounded-full transition-all ${
                    isActive
                      ? "bg-[#387ED1] text-white shadow-xs pl-3.5 pr-1.5 py-1.5"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 px-3.5 py-1.5"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTabChange(list._id)}
                    className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer"
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: isActive ? "#ffffff" : list.color || "#387ED1" }}
                    />
                    <span>{list.name}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  </button>

                  {isActive && (
                    <div className="ml-1 flex items-center gap-0.5 border-l border-white/25 pl-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(list)}
                        title="Rename list"
                        className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                      >
                        <Pencil size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteList(list)}
                        title="Delete list"
                        className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400">
              <Loader2 size={24} className="animate-spin mr-2" />
              Loading saved leads…
            </div>
          ) : visibleLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f0fb]">
                <Bookmark size={22} className="text-[#387ED1]" />
              </div>
              <h3 className="text-base font-semibold text-slate-800">
                {activeListObj
                  ? `No leads in "${activeListObj.name}" yet`
                  : "No saved leads yet"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {activeListObj
                  ? "Select leads from All Leads and assign them to this list, or save directly from Search."
                  : 'Search for businesses and click "Save" to add them here.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  activeListObj ? handleTabChange("ALL") : router.push("/")
                }
                className="mt-5 rounded-xl bg-[#387ED1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d6bb5] transition-colors"
              >
                {activeListObj ? "View All Saved Leads" : "Start Searching"}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {/* Table Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {activeListObj ? activeListObj.name : "All Leads"}
                    <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {visibleLeads.length}
                    </span>
                  </h3>
                  {activeListObj?.description && (
                    <span className="text-xs text-slate-400 hidden sm:inline">
                      · {activeListObj.description}
                    </span>
                  )}
                  {selectedIds.size > 0 && (
                    <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-xs font-medium text-[#387ED1]">
                      {selectedIds.size} selected
                    </span>
                  )}
                </div>

                {/* Bulk Add / Remove from List controls */}
                {selectedIds.size > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <Tag size={12} className="text-[#387ED1]" />
                      <select
                        aria-label="Add selected leads to list"
                        disabled={bulkBusy || lists.length === 0}
                        value={bulkTargetListId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBulkTargetListId(val);
                          if (val) handleBulkAddToList(val);
                        }}
                        className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
                      >
                        <option value="">
                          {lists.length === 0 ? "Create a list first" : "Add selected to list…"}
                        </option>
                        {lists.map((list) => (
                          <option key={list._id} value={list._id}>
                            {list.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeListId !== "ALL" && (
                      <button
                        type="button"
                        disabled={bulkBusy}
                        onClick={handleBulkRemoveFromActiveList}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
                      >
                        Remove from list
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="w-10 px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all visible leads"
                          className="h-4 w-4 rounded border-slate-300 text-[#387ED1] accent-[#387ED1] cursor-pointer"
                        />
                      </th>
                      <th className="px-4 py-3 text-left">Business</th>
                      <th className="px-4 py-3 text-left">Contact</th>
                      <th className="px-4 py-3 text-left">Location</th>
                      <th className="px-4 py-3 text-left">Rating</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Lists</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleLeads.map((lead, idx) => {
                      const b = lead.business || {};
                      const mapsUrl = b.customFields?.googleMapsUrl || "";
                      const rating = b.customFields?.ratingValue;
                      const reviews = b.customFields?.totalReviews;
                      const isSelected = selectedIds.has(lead._id);
                      const assignedLists = (lead.listIds || [])
                        .map((item) =>
                          typeof item === "object"
                            ? item
                            : lists.find((l) => l._id === item)
                        )
                        .filter(Boolean);

                      return (
                        <tr
                          key={lead._id}
                          className={`border-b border-slate-50 last:border-0 transition-colors ${
                            isSelected
                              ? "bg-[#f0f6ff]"
                              : idx % 2 === 0
                              ? "bg-white hover:bg-slate-50/50"
                              : "bg-slate-50/30 hover:bg-slate-50/60"
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleRow(lead._id)}
                              aria-label={`Select ${b.name || "lead"}`}
                              className="h-4 w-4 rounded border-slate-300 accent-[#387ED1] cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900">{b.name || "—"}</span>
                              <span className="text-[11px] text-slate-400">{b.industry || "Business"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col gap-0.5">
                              {b.phone && (
                                <a
                                  href={`tel:${b.phone}`}
                                  className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-[#387ED1]"
                                >
                                  <Phone size={11} className="text-slate-400" />
                                  {b.phone}
                                </a>
                              )}
                              {b.website && (
                                <a
                                  href={b.website.startsWith("http") ? b.website : `https://${b.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs text-[#387ED1] hover:underline"
                                >
                                  <Globe size={11} />
                                  {b.domain || b.website}
                                </a>
                              )}
                              {!b.phone && !b.website && (
                                <span className="text-xs text-slate-400 italic">No contact info</span>
                              )}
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
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge
                              leadId={lead._id}
                              current={lead.status}
                              onUpdate={handleStatusUpdate}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center gap-1">
                              {assignedLists.map((l) => (
                                <span
                                  key={l._id}
                                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: l.color || "#387ED1" }}
                                  />
                                  {l.name}
                                </span>
                              ))}
                              <RowListPicker
                                lead={lead}
                                lists={lists}
                                onToggleList={handleToggleLeadList}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {mapsUrl && (
                                <a
                                  href={mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View on Maps"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors"
                                >
                                  <MapPin size={14} />
                                </a>
                              )}
                              {b.website && (
                                <a
                                  href={b.website.startsWith("http") ? b.website : `https://${b.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Visit website"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-[#e8f0fb] hover:text-[#387ED1] transition-colors"
                                >
                                  <ExternalLink size={14} />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteLead(lead._id)}
                                title="Remove lead"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                              >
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

      {/* Edit List Modal */}
      {modalOpen && editingList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md">
            {renderListFormCard()}
          </div>
        </div>
      )}
    </div>
  );
}
