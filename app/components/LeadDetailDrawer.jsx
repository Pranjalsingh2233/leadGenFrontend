"use client";

import { useEffect, useState } from "react";
import {
  X,
  Phone,
  Mail,
  Globe,
  MapPin,
  Star,
  Clock,
  Bookmark,
  ExternalLink,
  Copy,
  Tag,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import BusinessAvatar from "./BusinessAvatar";

function formatAttributeLabel(key = "") {
  return String(key)
    .replace(/^(has_|serves_|is_|pay_|welcomes_|accepts_)/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatGroupTitle(key = "") {
  return String(key)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeLead(lead, isSavedLead) {
  if (!lead) return null;

  if (isSavedLead) {
    const b = lead.business || {};
    const addressParts = [
      b.address?.street,
      b.address?.city,
      b.address?.state,
      b.address?.postalCode,
      b.address?.country,
    ].filter(Boolean);

    return {
      name: b.name || "Unnamed Business",
      category: b.industry || "Business",
      additionalCategories: [],
      description: b.description || "",
      logo: b.logo || null,
      mainImage: b.customFields?.mainImage || null,
      totalPhotos: null,
      phone: b.phone || null,
      allPhones: b.phone ? [b.phone] : [],
      emails: b.email ? [b.email] : [],
      website: b.website || null,
      googleMapsUrl: b.customFields?.googleMapsUrl || null,
      address: addressParts.join(", ") || null,
      coordinates: null,
      ratingValue: b.customFields?.ratingValue ? Number(b.customFields.ratingValue) : null,
      totalReviews: b.customFields?.totalReviews ? Number(b.customFields.totalReviews) : null,
      ratingDistribution: null,
      isClaimed: null,
      currentStatus: b.customFields?.currentStatus || null,
      priceLevel: null,
      workingHours: null,
      placeTopics: null,
      attributes: null,
      similarBusinesses: [],
      savedStatus: lead.status || "New",
      savedNotes: lead.notes || "",
      savedLists: lead.listIds || [],
    };
  }

  const raw = lead.raw || {};
  const phones = raw.allPhones?.length
    ? raw.allPhones
    : lead.phone
    ? [lead.phone]
    : [];

  return {
    name: raw.name || lead.name || "Unnamed Business",
    category: raw.category || lead.category || "Business",
    additionalCategories: raw.additionalCategories || [],
    description: raw.description || "",
    logo: raw.logo || null,
    mainImage: raw.mainImage || null,
    totalPhotos: raw.totalPhotos ?? null,
    phone: raw.phone || lead.phone || null,
    allPhones: phones,
    emails: raw.emails || [],
    website: raw.website || lead.websiteUrl || null,
    googleMapsUrl: raw.googleMapsUrl || lead.googleMapsUrl || null,
    address: raw.address || lead.address || null,
    coordinates: raw.coordinates || null,
    ratingValue: raw.rating?.value ?? lead.rating ?? null,
    totalReviews: raw.rating?.totalReviews ?? lead.reviews ?? null,
    ratingDistribution: raw.rating?.distribution || null,
    isClaimed: raw.isClaimed ?? lead.claimed ?? null,
    currentStatus: raw.currentStatus || null,
    priceLevel: raw.priceLevel || null,
    workingHours: raw.workingHours || null,
    placeTopics: raw.placeTopics || null,
    attributes: raw.attributes || null,
    similarBusinesses: raw.similarBusinesses || [],
    savedStatus: null,
    savedNotes: null,
    savedLists: null,
  };
}

export default function LeadDetailDrawer({
  lead,
  isSavedLead = false,
  onClose,
  onSaveLead,
  saving = false,
}) {
  const [failedCovers, setFailedCovers] = useState({});

  useEffect(() => {
    if (!lead) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lead, onClose]);

  const data = normalizeLead(lead, isSavedLead);
  if (!data) return null;

  const copyValue = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied!`);
    } catch {
      toast.error("Failed to copy.");
    }
  };

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const websiteHref = data.website
    ? data.website.startsWith("http")
      ? data.website
      : `https://${data.website}`
    : null;

  const totalDistributionVotes = data.ratingDistribution
    ? Object.values(data.ratingDistribution).reduce((sum, n) => sum + Number(n || 0), 0)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${data.name} details`}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Building2 size={14} className="text-[#387ED1]" />
            <span>Business Details</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Cover Image */}
          {data.mainImage && !failedCovers[data.mainImage] && (
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.mainImage}
                alt={data.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() =>
                  setFailedCovers((prev) => ({ ...prev, [data.mainImage]: true }))
                }
                className="h-full w-full object-cover"
              />
              {data.totalPhotos !== null && (
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white">
                  {data.totalPhotos} photos
                </span>
              )}
            </div>
          )}

          {/* Header Identity */}
          <div className="flex items-start gap-3.5">
            <BusinessAvatar
              name={data.name}
              logo={data.logo}
              mainImage={data.mainImage}
              sizeClass="h-12 w-12 text-base"
            />

            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-slate-900 leading-snug">
                {data.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {[data.category, ...(data.additionalCategories || [])]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {data.isClaimed !== null && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      data.isClaimed
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {data.isClaimed ? (
                      <CheckCircle2 size={11} />
                    ) : (
                      <AlertCircle size={11} />
                    )}
                    {data.isClaimed ? "Claimed" : "Unclaimed"}
                  </span>
                )}

                {data.currentStatus && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 capitalize">
                    {data.currentStatus.replace(/_/g, " ")}
                  </span>
                )}

                {data.priceLevel && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 capitalize">
                    {data.priceLevel}
                  </span>
                )}

                {data.savedStatus && (
                  <span className="rounded-full bg-[#e8f0fb] px-2.5 py-0.5 text-[11px] font-semibold text-[#387ED1]">
                    Pipeline: {data.savedStatus}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {data.description && (
            <p className="text-xs leading-relaxed text-slate-600 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              {data.description}
            </p>
          )}

          {/* Saved Lead Lists / Notes */}
          {isSavedLead && (data.savedLists?.length > 0 || data.savedNotes) && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
              {data.savedLists?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag size={12} className="text-slate-400 mr-1" />
                  {data.savedLists.map((l) =>
                    typeof l === "object" ? (
                      <span
                        key={l._id}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: l.color || "#387ED1" }}
                        />
                        {l.name}
                      </span>
                    ) : null
                  )}
                </div>
              )}
              {data.savedNotes && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Notes:</span> {data.savedNotes}
                </p>
              )}
            </div>
          )}

          {/* Contact & Location Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contact & Location
            </h3>

            {/* Phones */}
            {data.allPhones.length > 0 ? (
              <div className="space-y-1.5">
                {data.allPhones.map((ph) => (
                  <div key={ph} className="flex items-center justify-between gap-2 text-xs">
                    <a
                      href={`tel:${ph}`}
                      className="inline-flex items-center gap-2 font-medium text-slate-700 hover:text-[#387ED1]"
                    >
                      <Phone size={13} className="text-slate-400 shrink-0" />
                      {ph}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyValue(ph, "Phone")}
                      className="text-slate-400 hover:text-[#387ED1] p-1"
                      title="Copy phone"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                <Phone size={13} /> No phone number listed
              </div>
            )}

            {/* Emails */}
            {data.emails.length > 0 && (
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                {data.emails.map((em) => (
                  <div key={em} className="flex items-center justify-between gap-2 text-xs">
                    <a
                      href={`mailto:${em}`}
                      className="inline-flex items-center gap-2 font-medium text-slate-700 hover:text-[#387ED1] truncate"
                    >
                      <Mail size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate">{em}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => copyValue(em, "Email")}
                      className="text-slate-400 hover:text-[#387ED1] p-1 shrink-0"
                      title="Copy email"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Website */}
            {websiteHref && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#387ED1] hover:underline truncate"
                >
                  <Globe size={13} className="shrink-0" />
                  <span className="truncate">{data.website}</span>
                </a>
                <ExternalLink size={12} className="text-slate-400 shrink-0" />
              </div>
            )}

            {/* Address */}
            {data.address && (
              <div className="flex items-start gap-2 pt-1 border-t border-slate-100 text-xs text-slate-600">
                <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p>{data.address}</p>
                  {data.coordinates?.lat != null && data.coordinates?.lng != null && (
                    <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
                      {Number(data.coordinates.lat).toFixed(5)},{" "}
                      {Number(data.coordinates.lng).toFixed(5)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Rating & Distribution */}
          {data.ratingValue !== null && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Reviews & Rating
                </h3>
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span>{Number(data.ratingValue).toFixed(1)}</span>
                  {data.totalReviews !== null && (
                    <span className="text-xs font-normal text-slate-400">
                      ({data.totalReviews.toLocaleString()} reviews)
                    </span>
                  )}
                </div>
              </div>

              {data.ratingDistribution && totalDistributionVotes > 0 && (
                <div className="space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = Number(data.ratingDistribution[star] || 0);
                    const pct = Math.round((count / totalDistributionVotes) * 100);
                    return (
                      <div key={star} className="flex items-center gap-2.5 text-xs">
                        <span className="w-7 text-slate-500 font-medium">{star}★</span>
                        <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-[11px] text-slate-400">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Working Hours */}
          {data.workingHours && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                <Clock size={13} /> Working Hours
              </h3>
              <div className="space-y-1.5">
                {days.map((day) => {
                  const hours = data.workingHours[day] || "Closed";
                  const isClosed = hours === "Closed";
                  return (
                    <div
                      key={day}
                      className="flex items-center justify-between text-xs py-0.5"
                    >
                      <span className="capitalize font-medium text-slate-600">{day}</span>
                      <span className={isClosed ? "text-slate-400" : "text-slate-800 font-medium"}>
                        {hours}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Review Topics */}
          {data.placeTopics && Object.keys(data.placeTopics).length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                <Sparkles size={13} /> Review Highlights
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(data.placeTopics).map(([topic, mentions]) => (
                  <span
                    key={topic}
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                  >
                    {topic} <span className="text-slate-400">({mentions})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attributes / Amenities */}
          {data.attributes && Object.keys(data.attributes).length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Attributes & Amenities
              </h3>
              {Object.entries(data.attributes).map(([group, items]) =>
                Array.isArray(items) && items.length > 0 ? (
                  <div key={group}>
                    <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                      {formatGroupTitle(group)}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((attr) => (
                        <span
                          key={attr}
                          className="rounded-md bg-[#f0f6ff] px-2 py-0.5 text-[11px] font-medium text-[#387ED1]"
                        >
                          {formatAttributeLabel(attr)}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
            </div>
          )}

          {/* Similar Businesses */}
          {data.similarBusinesses.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                <Users size={13} /> People Also Search
              </h3>
              <div className="divide-y divide-slate-100">
                {data.similarBusinesses.map((sim, i) => (
                  <div
                    key={`${sim.name}-${i}`}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <span className="font-medium text-slate-700 truncate pr-3">
                      {sim.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      {sim.rating ? Number(sim.rating).toFixed(1) : "—"}
                      {sim.reviews !== null && (
                        <span className="text-[11px] text-slate-400">({sim.reviews})</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          {data.googleMapsUrl && (
            <a
              href={data.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#387ED1] hover:text-[#387ED1] transition-colors"
            >
              <MapPin size={13} />
              Google Maps
            </a>
          )}
          {onSaveLead && (
            <button
              type="button"
              disabled={saving}
              onClick={() => onSaveLead(lead)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {saving ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Bookmark size={13} />
              )}
              Save Lead
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
