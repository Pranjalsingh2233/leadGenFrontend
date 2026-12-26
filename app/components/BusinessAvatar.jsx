"use client";

import { useState } from "react";

/**
 * Renders a business listing avatar using `logo` (falling back to `mainImage`),
 * with `referrerPolicy="no-referrer"` to avoid Google CDN hotlink 403 blocks and
 * automatic fallback to business initials if an image URL fails to load.
 */
export default function BusinessAvatar({
  name = "B",
  logo = null,
  mainImage = null,
  sizeClass = "h-9 w-9 text-xs",
}) {
  const [failedSrcs, setFailedSrcs] = useState({});

  const candidates = [];
  if (logo) candidates.push(logo);
  if (mainImage && mainImage !== logo) candidates.push(mainImage);

  const activeSrc = candidates.find((src) => !failedSrcs[src]);
  const initials = (name || "B").trim().slice(0, 2).toUpperCase() || "B";

  if (activeSrc) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeSrc}
          alt={`${name} logo`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() =>
            setFailedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
          }
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-xl bg-[#e8f0fb] font-bold text-[#387ED1]`}
    >
      {initials}
    </div>
  );
}
