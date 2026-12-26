"use client";

import { useState } from "react";
import { Loader2, X, FolderPlus } from "lucide-react";

export const LIST_COLORS = [
  "#387ED1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

export default function CreateListDialog({
  title = "Create New List",
  submitLabel = "Create List",
  initialValues = null,
  saving = false,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState({
    name: initialValues?.name || "",
    description: initialValues?.description || "",
    color: initialValues?.color || LIST_COLORS[0],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit?.({
      name: form.name.trim(),
      description: form.description.trim(),
      color: form.color,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xl ring-1 ring-slate-900/5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: form.color }}
          >
            <FolderPlus size={14} />
          </span>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            List Name
          </label>
          <input
            type="text"
            required
            autoFocus
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. London Dentists"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Description (optional)
          </label>
          <input
            type="text"
            maxLength={300}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            placeholder="e.g. High-rating clinics without websites"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700">
            Tag Color
          </label>
          <div className="flex items-center gap-2.5">
            {LIST_COLORS.map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => setForm((f) => ({ ...f, color }))}
                aria-label={`Select color ${color}`}
                className={`h-6 w-6 rounded-full transition-transform ${
                  form.color === color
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
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !form.name.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-[#387ED1] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#2d6bb5] disabled:opacity-60 transition-colors"
          >
            {saving && <Loader2 size={13} className="animate-spin" />}
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
