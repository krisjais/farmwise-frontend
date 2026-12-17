"use client";

import React from "react";

export type DataStatusKind =
  | "LIVE"
  | "VERIFIED"
  | "ESTIMATED"
  | "USER_PROVIDED"
  | "CACHED"
  | "HISTORICAL"
  | "DEMO"
  | "UNAVAILABLE"
  | "NEEDS_INFO";

const BADGE_STYLES: Record<DataStatusKind, string> = {
  LIVE: "bg-[#ECFAD9] text-[#15803D] border-[#BBF7D0]",
  VERIFIED: "bg-[#E0F2EF] text-[#007A6E] border-[#99F6E4]",
  ESTIMATED: "bg-[#E6ECF5] text-[#062756] border-[#C7D7EA]",
  USER_PROVIDED: "bg-[#F4F8F6] text-[#334E68] border-[#DCE7E1]",
  CACHED: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  HISTORICAL: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  DEMO: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
  UNAVAILABLE: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
  NEEDS_INFO: "bg-[#E6ECF5] text-[#062756] border-[#C7D7EA]",
};

const BADGE_LABELS: Record<DataStatusKind, string> = {
  LIVE: "Updated today",
  VERIFIED: "Laboratory measurement",
  ESTIMATED: "Regional estimate",
  USER_PROVIDED: "Farmer provided",
  CACHED: "Cached",
  HISTORICAL: "Historical market observation",
  DEMO: "Historical demo",
  UNAVAILABLE: "Data currently unavailable",
  NEEDS_INFO: "Additional information required",
};

export function DataStatusBadge({
  status,
  source,
  timestamp,
  labelOverride,
}: {
  status: DataStatusKind;
  source?: string | null;
  timestamp?: string | null;
  labelOverride?: string;
}) {
  const tooltip = [source ? `Source: ${source}` : null, timestamp ? `Updated: ${timestamp}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <span
      title={tooltip || undefined}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold tracking-wide ${BADGE_STYLES[status]}`}
    >
      {labelOverride ?? BADGE_LABELS[status]}
    </span>
  );
}
