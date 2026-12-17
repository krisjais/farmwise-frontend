"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Sprout,
  Droplets,
  Sun,
  CloudRain,
  Wheat,
  type LucideIcon,
} from "lucide-react";

export type SparkTone = "navy" | "teal" | "leaf" | "emerald";

const TONE_MAP: Record<
  SparkTone,
  { iconBg: string; iconText: string; stroke: string; fill: string; deltaText: string }
> = {
  navy: {
    iconBg: "bg-[#E6ECF5]",
    iconText: "text-[#062756]",
    stroke: "#062756",
    fill: "#062756",
    deltaText: "text-[#062756]",
  },
  teal: {
    iconBg: "bg-[#E0F2EF]",
    iconText: "text-[#007A6E]",
    stroke: "#007A6E",
    fill: "#007A6E",
    deltaText: "text-[#007A6E]",
  },
  leaf: {
    iconBg: "bg-[#ECFAD9]",
    iconText: "text-[#4EA808]",
    stroke: "#57B809",
    fill: "#57B809",
    deltaText: "text-[#4EA808]",
  },
  emerald: {
    iconBg: "bg-[#E4F6EC]",
    iconText: "text-[#15803D]",
    stroke: "#16A34A",
    fill: "#22C55E",
    deltaText: "text-[#15803D]",
  },
};

function buildSparkPath(values: number[], width: number, height: number): { line: string; area: string } {
  if (values.length < 2) {
    return {
      line: `M 0 ${height / 2} L ${width} ${height / 2}`,
      area: `M 0 ${height / 2} L ${width} ${height / 2} L ${width} ${height} L 0 ${height} Z`,
    };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padY = 4;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - padY - ((v - min) / range) * (height - padY * 2);
    return { x, y };
  });

  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area };
}

export type SectionArtVariant =
  | "land"
  | "farm"
  | "compare"
  | "budget"
  | "rentals"
  | "bookings"
  | "owner"
  | "review"
  | "admin";

export function SectionIsometricArt({ variant = "land" }: { variant?: SectionArtVariant }) {
  const uid = React.useId().replace(/:/g, "");
  const gLeaf = `${uid}-leaf`;
  const gTeal = `${uid}-teal`;
  const gDeck = `${uid}-deck`;

  return (
    <svg
      viewBox="0 0 240 148"
      className="w-44 h-28 sm:w-52 sm:h-32 drop-shadow-[0_14px_22px_rgba(6,39,86,0.16)] select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6AD016" />
          <stop offset="100%" stopColor="#4EA808" />
        </linearGradient>
        <linearGradient id={gTeal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00A696" />
          <stop offset="100%" stopColor="#007A6E" />
        </linearGradient>
        <linearGradient id={gDeck} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDF6F2" />
        </linearGradient>
      </defs>

      {variant === "land" && (
        <>
          <polygon points="32,86 120,42 208,86 120,130" fill="#10366B" />
          <polygon points="32,86 120,130 120,142 32,98" fill="#0B2A57" />
          <polygon points="208,86 120,130 120,142 208,98" fill="#062756" />
          <polygon points="44,84 120,46 196,84 120,122" fill={`url(#${gLeaf})`} />
          <path d="M 68 92 Q 112 68 158 74" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          <path d="M 84 102 Q 126 78 174 84" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d="M 102 110 Q 140 90 184 94" fill="none" stroke="#ECFAD9" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <polygon points="48,84 78,69 92,76 62,91" fill={`url(#${gTeal})`} />
          <circle cx="70" cy="79" r="3" fill="#E0F2EF" />
          <polygon points="154,58 178,46 202,58 178,70" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.2" />
          <polygon points="154,58 178,70 178,80 154,68" fill="#DFECE7" />
          <polygon points="202,58 178,70 178,80 202,68" fill="#C7DCD4" />
          <line x1="178" y1="54" x2="178" y2="30" stroke="#062756" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="178" cy="28" r="5" fill="#007A6E" />
          <circle cx="178" cy="28" r="2.2" fill="#86EFAC" />
          <g stroke="#062756" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M 96 76 Q 94 64 88 60" />
            <path d="M 96 76 Q 99 63 105 60" />
            <path d="M 122 68 Q 120 55 114 51" />
            <path d="M 122 68 Q 125 54 131 51" />
            <path d="M 134 86 Q 132 74 126 70" />
            <path d="M 134 86 Q 137 73 143 70" />
          </g>
          <ellipse cx="87" cy="59" rx="4.5" ry="2.3" transform="rotate(-25 87 59)" fill="#062756" />
          <ellipse cx="105" cy="59" rx="4.5" ry="2.3" transform="rotate(25 105 59)" fill="#007A6E" />
          <ellipse cx="113" cy="50" rx="5" ry="2.5" transform="rotate(-25 113 50)" fill="#007A6E" />
          <ellipse cx="131" cy="50" rx="5" ry="2.5" transform="rotate(25 131 50)" fill="#062756" />
          <ellipse cx="125" cy="69" rx="4.5" ry="2.3" transform="rotate(-25 125 69)" fill="#062756" />
          <ellipse cx="143" cy="69" rx="4.5" ry="2.3" transform="rotate(25 143 69)" fill="#007A6E" />
          <circle cx="52" cy="34" r="10" fill="#ECFAD9" stroke="#57B809" strokeWidth="1.5" />
          <circle cx="52" cy="34" r="4.5" fill="#57B809" />
        </>
      )}

      {variant === "farm" && (
        <>
          {/* Layered Soil Strata Block + GPS Location Pin + Lab Vial */}
          <polygon points="36,88 120,46 204,88 120,130" fill={`url(#${gLeaf})`} />
          <polygon points="36,88 120,130 120,137 36,95" fill="#4EA808" />
          <polygon points="204,88 120,130 120,137 204,95" fill="#3C8705" />
          <polygon points="36,95 120,137 120,144 36,102" fill="#007A6E" />
          <polygon points="204,95 120,137 120,144 204,102" fill="#005E55" />
          <polygon points="36,102 120,144 120,150 36,108" fill="#062756" />
          <polygon points="204,102 120,144 120,150 204,108" fill="#041A3B" />
          {/* Soil Map Grid Overlay */}
          <path d="M 78 67 L 162 109 M 78 109 L 162 67" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.6" />
          {/* GPS Pin */}
          <ellipse cx="112" cy="84" rx="16" ry="8" fill="#FFFFFF" fillOpacity="0.3" />
          <path d="M 112 82 C 112 82 126 64 126 52 A 14 14 0 1 0 98 52 C 98 64 112 82 112 82 Z" fill="#062756" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="112" cy="52" r="5" fill="#57B809" />
          {/* Lab pH Vial Platform */}
          <polygon points="152,66 176,54 200,66 176,78" fill={`url(#${gDeck})`} stroke="#CBE0D8" />
          <rect x="170" y="34" width="12" height="30" rx="4" fill="#FFFFFF" stroke="#007A6E" strokeWidth="1.8" />
          <rect x="172" y="48" width="8" height="14" rx="2" fill="#007A6E" />
        </>
      )}

      {variant === "compare" && (
        <>
          {/* 3-Crop Pedestals (Rice, Onion, Soybean) + Weather Cloud */}
          <polygon points="30,96 120,52 210,96 120,140" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.2" />
          <polygon points="30,96 120,140 120,147 30,103" fill="#DDEBE6" />
          <polygon points="210,96 120,140 120,147 210,103" fill="#C7DCD4" />
          {/* Crop 1 Bar (Navy) */}
          <polygon points="64,74 84,64 104,74 84,84" fill="#133B73" />
          <polygon points="64,74 84,84 84,106 64,96" fill="#0B2E5E" />
          <polygon points="104,74 84,84 84,106 104,96" fill="#062756" />
          {/* Crop 2 Bar (Teal) */}
          <polygon points="100,56 120,46 140,56 120,66" fill="#00A696" />
          <polygon points="100,56 120,66 120,104 100,94" fill="#00897B" />
          <polygon points="140,56 120,66 120,104 140,94" fill="#007A6E" />
          {/* Crop 3 Bar (Leaf Green) */}
          <polygon points="136,68 156,58 176,68 156,78" fill="#77D426" />
          <polygon points="136,68 156,78 156,106 136,96" fill="#63C612" />
          <polygon points="176,68 156,78 156,106 176,96" fill="#4EA808" />
          {/* Weather Rain Cloud */}
          <ellipse cx="64" cy="34" rx="22" ry="11" fill="#FFFFFF" stroke="#007A6E" strokeWidth="1.5" />
          <circle cx="56" cy="29" r="8" fill="#FFFFFF" />
          <circle cx="70" cy="27" r="9" fill="#FFFFFF" />
          <path d="M 56 46 L 53 54 M 65 46 L 62 54 M 74 46 L 71 54" stroke="#007A6E" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {variant === "budget" && (
        <>
          {/* 4-Scenario Ledger Pad + Growth Trend + Rupee Coin */}
          <polygon points="34,88 120,44 206,88 120,132" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.4" />
          <polygon points="34,88 120,132 120,141 34,97" fill="#DCEAE5" />
          <polygon points="206,88 120,132 120,141 206,97" fill="#C4D8D1" />
          {/* Ledger Lines */}
          <line x1="74" y1="84" x2="118" y2="62" stroke="#062756" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="88" y1="92" x2="132" y2="70" stroke="#007A6E" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="102" y1="100" x2="146" y2="78" stroke="#57B809" strokeWidth="2.4" strokeLinecap="round" />
          {/* Ascending Profit Bars */}
          <rect x="138" y="64" width="10" height="22" rx="2" fill="#062756" />
          <rect x="152" y="52" width="10" height="34" rx="2" fill="#007A6E" />
          <rect x="166" y="40" width="10" height="46" rx="2" fill="#57B809" />
          {/* Rupee Badge */}
          <circle cx="62" cy="48" r="15" fill="#062756" stroke="#FFFFFF" strokeWidth="2" />
          <text x="62" y="53" textAnchor="middle" className="fill-[#86EFAC] text-[14px] font-bold">₹</text>
        </>
      )}

      {variant === "rentals" && (
        <>
          {/* Verified Rental Hub: Pipe Manifold + Equipment Block + Savings Shield */}
          <polygon points="34,90 120,46 206,90 120,134" fill={`url(#${gLeaf})`} />
          <polygon points="34,90 120,134 120,142 34,98" fill="#4EA808" />
          <polygon points="206,90 120,134 120,142 206,98" fill="#3B8204" />
          {/* Equipment Pump Unit */}
          <polygon points="82,70 118,52 154,70 118,88" fill={`url(#${gDeck})`} stroke="#CBE0D8" />
          <polygon points="82,70 118,88 118,108 82,90" fill="#FFFFFF" />
          <polygon points="154,70 118,88 118,108 154,90" fill="#D5E6DF" />
          {/* Teal Irrigation Pipes */}
          <path d="M 60 98 L 96 80 L 144 104 L 180 86" fill="none" stroke="#007A6E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 60 98 L 96 80 L 144 104 L 180 86" fill="none" stroke="#E0F2EF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Navy Verified Badge */}
          <circle cx="166" cy="46" r="15" fill="#062756" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M 159 46 L 164 51 L 173 41" fill="none" stroke="#57B809" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {variant === "bookings" && (
        <>
          {/* Isometric Calendar & Handover Pass */}
          <polygon points="38,88 120,46 202,88 120,130" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.4" />
          <polygon points="38,88 120,130 120,139 38,97" fill="#DCEAE5" />
          <polygon points="202,88 120,130 120,139 202,97" fill="#C4D8D1" />
          {/* Calendar Header Strip */}
          <polygon points="62,76 120,46 144,58 86,88" fill="#062756" />
          {/* Date Tiles */}
          <polygon points="94,88 110,80 126,88 110,96" fill={`url(#${gTeal})`} />
          <polygon points="122,74 138,66 154,74 138,82" fill={`url(#${gLeaf})`} />
          <polygon points="118,100 134,92 150,100 134,108" fill="#E6ECF5" />
          <circle cx="176" cy="52" r="14" fill="#57B809" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M 170 52 L 174 56 L 183 47" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {variant === "owner" && (
        <>
          {/* Equipment Yard & Direct Payout Hub */}
          <polygon points="34,90 120,46 206,90 120,134" fill={`url(#${gTeal})`} />
          <polygon points="34,90 120,134 120,142 34,98" fill="#00665C" />
          <polygon points="206,90 120,134 120,142 206,98" fill="#004D45" />
          {/* White Shed / Gear Unit */}
          <polygon points="74,68 120,44 166,68 120,92" fill={`url(#${gDeck})`} stroke="#CBE0D8" />
          <polygon points="74,68 120,92 120,114 74,90" fill="#FFFFFF" />
          <polygon points="166,68 120,92 120,114 166,90" fill="#D5E6DF" />
          <circle cx="120" cy="40" r="14" fill="#062756" stroke="#FFFFFF" strokeWidth="2" />
          <text x="120" y="45" textAnchor="middle" className="fill-[#57B809] text-[13px] font-bold">+₹</text>
        </>
      )}

      {variant === "review" && (
        <>
          {/* Reviewer Shield & 3 Supplier Quote Towers */}
          <polygon points="36,92 120,50 204,92 120,134" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.2" />
          <polygon points="36,92 120,134 120,142 36,100" fill="#DCEAE5" />
          <polygon points="204,92 120,134 120,142 204,100" fill="#C4D8D1" />
          {/* 3 Quote Blocks */}
          <rect x="64" y="64" width="14" height="24" rx="3" fill="#007A6E" />
          <rect x="84" y="56" width="14" height="32" rx="3" fill="#57B809" />
          <rect x="104" y="68" width="14" height="20" rx="3" fill="#007A6E" />
          {/* Navy Moderation Shield */}
          <path d="M 156 40 L 182 32 L 182 60 C 182 74 170 84 156 90 C 142 84 130 74 130 60 L 130 32 Z" fill="#062756" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M 146 60 L 153 67 L 167 52" fill="none" stroke="#57B809" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {variant === "admin" && (
        <>
          {/* Admin Operations Cluster: API + MongoDB + Worker */}
          <polygon points="34,90 120,46 206,90 120,134" fill={`url(#${gDeck})`} stroke="#CBE0D8" strokeWidth="1.2" />
          <polygon points="34,90 120,134 120,142 34,98" fill="#DCEAE5" />
          <polygon points="206,90 120,134 120,142 206,98" fill="#C4D8D1" />
          {/* Navy API Node */}
          <polygon points="60,72 86,59 112,72 86,85" fill="#133B73" />
          <polygon points="60,72 86,85 86,104 60,91" fill="#0B2E5E" />
          <polygon points="112,72 86,85 86,104 112,91" fill="#062756" />
          {/* Teal MongoDB Node */}
          <polygon points="104,50 130,37 156,50 130,63" fill={`url(#${gTeal})`} />
          <polygon points="104,50 130,63 130,86 104,73" fill="#00897B" />
          <polygon points="156,50 130,63 130,86 156,73" fill="#00665C" />
          {/* Leaf Worker Node */}
          <polygon points="134,78 160,65 186,78 160,91" fill={`url(#${gLeaf})`} />
          <polygon points="134,78 160,91 160,108 134,95" fill="#63C612" />
          <polygon points="186,78 160,91 160,108 186,95" fill="#4EA808" />
          {/* Live Telemetry Pulse Line */}
          <path d="M 86 72 L 130 50 L 160 78" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeDasharray="4 4" />
        </>
      )}
    </svg>
  );
}

export function HeroGreetingBanner({
  greeting,
  headline,
  subtitle,
  quote,
  art = "land",
  children,
}: {
  greeting: string;
  headline: string;
  subtitle: string;
  quote: string;
  art?: SectionArtVariant;
  children?: React.ReactNode;
}) {
  return (
    <section className="dash-card relative overflow-hidden bg-gradient-to-br from-white via-[#F9FCFA] to-[#EBF7F2] p-5 sm:p-7">
      {/* Logo-colored subtle top stripe */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]"
      />
      {/* Ambient glows using Teal and Leaf Green */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full bg-[#007A6E]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-44 -bottom-16 h-44 w-44 rounded-full bg-[#57B809]/15 blur-2xl"
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
        <div className="lg:col-span-6 space-y-2.5">
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#E6ECF5] text-[#062756] text-[12px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#57B809]" />
            {greeting}
          </span>
          <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[#062756] leading-[1.15]">
            {headline}
          </h1>
          <p className="text-[14px] text-[#334E68] max-w-md">{subtitle}</p>
          {children && <div className="pt-2 flex flex-wrap items-center gap-2.5">{children}</div>}
        </div>

        {/* Floating 3D Isometric Plot — visible on BOTH phone and desktop */}
        <div className="flex lg:col-span-3 justify-center items-center py-1 fw-float-slow">
          <SectionIsometricArt variant={art} />
        </div>

        {/* Right Callout Quote */}
        <div className="lg:col-span-3 lg:text-right space-y-2">
          <p className="text-[13px] font-medium italic text-[#334E68] leading-relaxed">
            &ldquo;{quote}&rdquo;
          </p>
          <div className="flex lg:justify-end gap-1">
            <span className="w-5 h-1 rounded-full bg-[#062756]" />
            <span className="w-4 h-1 rounded-full bg-[#007A6E]" />
            <span className="w-3 h-1 rounded-full bg-[#57B809]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function KpiSparkCard({
  label,
  value,
  delta,
  deltaTone = "positive",
  icon: Icon,
  tone = "teal",
  sparkData,
}: {
  label: string;
  value: string | number;
  delta: string;
  deltaTone?: "positive" | "warning" | "danger" | "neutral";
  icon: LucideIcon;
  tone?: SparkTone;
  sparkData?: number[];
}) {
  const palette = TONE_MAP[tone];
  const gradientId = React.useId();
  const hasSpark = Boolean(sparkData && sparkData.length >= 2);
  const { line, area } = useMemo(() => buildSparkPath(sparkData ?? [], 84, 34), [sparkData]);
  const deltaColor =
    deltaTone === "danger"
      ? "text-[#DC2626]"
      : deltaTone === "warning"
        ? "text-[#D97706]"
        : deltaTone === "neutral"
          ? "text-[#5C728A]"
          : palette.deltaText;

  return (
    <div className="dash-card dash-card-interactive p-4 sm:p-5 flex items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-xl ${palette.iconBg} ${palette.iconText} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#5C728A] truncate">{label}</p>
          <p className="text-[22px] sm:text-[24px] font-bold text-[#062756] font-mono-figures leading-tight mt-0.5">
            {value}
          </p>
          <p className={`text-[11px] font-semibold mt-1 truncate ${deltaColor}`}>{delta}</p>
        </div>
      </div>

      {hasSpark && (
        <svg viewBox="0 0 84 34" className="w-[76px] h-[34px] shrink-0 overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.fill} stopOpacity="0.28" />
              <stop offset="100%" stopColor={palette.fill} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradientId})`} className="fw-fade-area" />
          <path d={line} fill="none" stroke={palette.stroke} strokeWidth="2.2" strokeLinecap="round" className="fw-draw-line" />
        </svg>
      )}
    </div>
  );
}

export interface ActivityPoint {
  label: string;
  primary: number;
  secondary: number;
}

export function ActivityAreaChart({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  data,
  rightControls,
}: {
  title: string;
  subtitle: string;
  primaryLabel: string;
  secondaryLabel: string;
  data: ActivityPoint[];
  rightControls?: React.ReactNode;
}) {
  const [activeIndex, setActiveIndex] = useState<number>(Math.max(0, Math.floor(data.length / 2)));
  const safeIndex = Math.min(activeIndex, Math.max(0, data.length - 1));

  const width = 640;
  const height = 216;
  const padLeft = 50;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const m = Math.max(10, ...data.flatMap((d) => [d.primary, d.secondary]));
    return Math.ceil(m / 20) * 20;
  }, [data]);

  const primaryPts = useMemo(
    () =>
      data.map((d, i) => ({
        x: padLeft + (data.length > 1 ? (i / (data.length - 1)) * plotW : plotW / 2),
        y: padTop + plotH - (d.primary / maxVal) * plotH,
      })),
    [data, maxVal, plotH, plotW]
  );

  const secondaryPts = useMemo(
    () =>
      data.map((d, i) => ({
        x: padLeft + (data.length > 1 ? (i / (data.length - 1)) * plotW : plotW / 2),
        y: padTop + plotH - (d.secondary / maxVal) * plotH,
      })),
    [data, maxVal, plotH, plotW]
  );

  function smoothPath(pts: Array<{ x: number; y: number }>) {
    if (!pts.length) return { line: "", area: "" };
    let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    const base = padTop + plotH;
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z`;
    return { line, area };
  }

  const pPaths = smoothPath(primaryPts);
  const sPaths = smoothPath(secondaryPts);
  const activePoint = data[safeIndex];
  const activeCoord = primaryPts[safeIndex];
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section className="dash-card p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold text-[#062756]">{title}</h2>
          <p className="text-[12px] text-[#5C728A]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 text-[12px] text-[#334E68]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#57B809]" />
              {primaryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#007A6E]" />
              {secondaryLabel}
            </span>
          </div>
          {rightControls}
        </div>
      </div>

      <div className="relative">
        {activePoint && activeCoord && (
          <div
            className="hidden sm:block absolute z-10 pointer-events-none rounded-xl bg-white border border-[#062756]/15 shadow-lg px-3 py-2 text-[11px] min-w-[144px]"
            style={{
              left: `clamp(8px, calc(${(activeCoord.x / width) * 100}% - 72px), calc(100% - 152px))`,
              top: "6px",
            }}
          >
            <p className="font-bold text-[#062756] mb-1">{activePoint.label}</p>
            <div className="flex items-center justify-between gap-3 text-[#334E68]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#57B809]" />
                {primaryLabel}
              </span>
              <span className="font-mono-figures font-semibold text-[#062756]">{activePoint.primary}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[#334E68] mt-0.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#007A6E]" />
                {secondaryLabel}
              </span>
              <span className="font-mono-figures font-semibold text-[#062756]">{activePoint.secondary}</span>
            </div>
          </div>
        )}

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
          <defs>
            <linearGradient id="fwChartPrimary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#57B809" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#57B809" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="fwChartSecondary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#007A6E" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#007A6E" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((ratio) => {
            const y = padTop + plotH - ratio * plotH;
            const val = Math.round(ratio * maxVal);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2ECE7"
                  strokeDasharray={ratio === 0 ? undefined : "3 4"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-[#5C728A] text-[10px] font-mono-figures"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {activeCoord && (
            <line
              x1={activeCoord.x}
              y1={padTop}
              x2={activeCoord.x}
              y2={padTop + plotH}
              stroke="#062756"
              strokeOpacity="0.2"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
          )}

          <path d={sPaths.area} fill="url(#fwChartSecondary)" className="fw-fade-area" />
          <path d={pPaths.area} fill="url(#fwChartPrimary)" className="fw-fade-area" />
          <path d={sPaths.line} fill="none" stroke="#007A6E" strokeWidth="2.2" strokeLinecap="round" className="fw-draw-line" />
          <path d={pPaths.line} fill="none" stroke="#57B809" strokeWidth="2.5" strokeLinecap="round" className="fw-draw-line" />

          {data.map((d, i) => {
            const pt = primaryPts[i];
            const isSelected = i === safeIndex;
            return (
              <g
                key={d.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
              >
                <rect
                  x={pt.x - plotW / Math.max(2, data.length * 2)}
                  y={padTop}
                  width={plotW / Math.max(1, data.length)}
                  height={plotH + padBottom}
                  fill="transparent"
                />
                {isSelected && (
                  <>
                    <circle cx={pt.x} cy={pt.y} r="7" fill="#062756" fillOpacity="0.14" />
                    <circle cx={pt.x} cy={pt.y} r="4" fill="#FFFFFF" stroke="#062756" strokeWidth="2.5" />
                  </>
                )}
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[10px] ${isSelected ? "fill-[#062756] font-bold" : "fill-[#5C728A]"}`}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

export function MiniCalendarCard({
  title = "Calendar",
  viewAllHref,
  initialDate = new Date("2026-12-14T10:00:00Z"),
  highlightedDays = [3, 12, 14, 18, 23],
  noteByDay = {},
}: {
  title?: string;
  viewAllHref?: string;
  initialDate?: Date;
  highlightedDays?: number[];
  noteByDay?: Record<number, string>;
}) {
  const [cursor, setCursor] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<number>(initialDate.getDate());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: Array<{ day: number; inMonth: boolean }> = [];
  for (let i = firstDayOffset - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length - firstDayOffset - daysInMonth + 1, inMonth: false });
  }

  return (
    <section className="dash-card p-5 space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-bold text-[#062756]">{title}</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-[12px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-0.5">
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-[#062756]">{monthLabel}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="w-7 h-7 rounded-lg hover:bg-[#E6F7EB] flex items-center justify-center text-[#334E68] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="w-7 h-7 rounded-lg hover:bg-[#E6F7EB] flex items-center justify-center text-[#334E68] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((wd) => (
          <span key={wd} className="text-[11px] font-semibold text-[#5C728A] py-1">
            {wd}
          </span>
        ))}
        {cells.map((cell, idx) => {
          const isSelected = cell.inMonth && cell.day === selectedDay;
          const hasDot = cell.inMonth && highlightedDays.includes(cell.day);
          return (
            <button
              key={idx}
              type="button"
              disabled={!cell.inMonth}
              onClick={() => cell.inMonth && setSelectedDay(cell.day)}
              className={`relative h-8 w-8 mx-auto rounded-full text-[12px] font-medium flex flex-col items-center justify-center transition-colors ${
                !cell.inMonth
                  ? "text-[#CBD5E1] cursor-default"
                  : isSelected
                    ? "bg-[#062756] text-white font-semibold shadow-sm shadow-[#062756]/25 cursor-pointer"
                    : "text-[#334E68] hover:bg-[#E6F7EB] cursor-pointer"
              }`}
            >
              <span>{cell.day}</span>
              {hasDot && !isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#57B809] absolute bottom-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {noteByDay[selectedDay] && (
        <div className="rounded-xl bg-[#EEF7F4] border border-[#CBE6DC] px-3 py-2 text-[12px] text-[#062756]">
          <span className="font-bold text-[#007A6E]">Dec {selectedDay}:</span> {noteByDay[selectedDay]}
        </div>
      )}
    </section>
  );
}

export interface ScheduleSlotItem {
  hourLabel: string;
  title: string;
  timeRange: string;
  accent?: "navy" | "teal" | "leaf";
  href?: string;
}

export function SideSchedulePanel({
  userName,
  userRole,
  userInitials,
  monthLabel = "December",
  actionLabel,
  actionHref,
  slots,
}: {
  userName: string;
  userRole: string;
  userInitials: string;
  monthLabel?: string;
  actionLabel: string;
  actionHref: string;
  slots: ScheduleSlotItem[];
}) {
  const [activeDay, setActiveDay] = useState(14);
  const weekDays = [
    { day: 12, label: "mon" },
    { day: 13, label: "tue" },
    { day: 14, label: "wed" },
    { day: 15, label: "thu" },
    { day: 16, label: "fri" },
    { day: 17, label: "sat" },
  ];

  const accentBar = {
    navy: "bg-[#062756]",
    teal: "bg-[#007A6E]",
    leaf: "bg-[#57B809]",
  };

  return (
    <section className="rounded-[22px] bg-gradient-to-br from-[#DCEFE8] to-[#E4F4DC] p-3.5 shadow-sm border border-[#CBE4D9] space-y-3">
      {/* Top Profile Header inside soft tinted frame */}
      <div className="flex items-center gap-3 px-2 pt-1">
        <span className="w-10 h-10 rounded-full bg-[#062756] text-white text-[13px] font-bold flex items-center justify-center ring-2 ring-white shrink-0">
          {userInitials}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-bold text-[#062756] truncate leading-tight">{userName}</p>
          <p className="text-[11px] font-medium text-[#007A6E] truncate">{userRole}</p>
        </div>
      </div>

      {/* Inner White Calendar & Hourly Timeline Card */}
      <div className="rounded-[16px] bg-white p-4 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-[#062756]">{monthLabel}</h3>
          <Link
            href={actionHref}
            className="h-7 px-2.5 rounded-lg border border-[#DCE7E1] bg-[#F4F8F6] hover:bg-[#E6F7EB] text-[11px] font-semibold text-[#062756] inline-flex items-center gap-1 transition-colors"
          >
            {actionLabel}
          </Link>
        </div>

        {/* 6-Day Week Strip */}
        <div className="grid grid-cols-6 gap-1 text-center">
          {weekDays.map((d) => {
            const active = d.day === activeDay;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setActiveDay(d.day)}
                className={`py-2 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? "bg-[#062756] text-white shadow-sm"
                    : "text-[#334E68] hover:bg-[#EEF7F4]"
                }`}
              >
                <span className="text-[13px] font-bold leading-none">{d.day}</span>
                <span className={`text-[10px] mt-1 capitalize ${active ? "text-[#86EFAC]" : "text-[#5C728A]"}`}>
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hourly Schedule Cards */}
        <div className="space-y-3 pt-1">
          {slots.map((slot) => {
            const cardBody = (
              <div className="flex-1 rounded-xl bg-[#F4F8F6] hover:bg-[#ECF7F2] border border-[#E2ECE7] p-2.5 flex items-center justify-between gap-2 transition-colors">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-1 h-8 rounded-full shrink-0 ${accentBar[slot.accent ?? "teal"]}`} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#062756] truncate">{slot.title}</p>
                    <p className="text-[11px] text-[#5C728A]">{slot.timeRange}</p>
                  </div>
                </div>
                <span className="text-[#5C728A] text-[14px] font-bold px-1">···</span>
              </div>
            );
            return (
              <div key={`${slot.hourLabel}-${slot.title}`} className="flex items-center gap-3">
                <span className="w-10 text-[11px] font-mono-figures font-medium text-[#5C728A] shrink-0">
                  {slot.hourLabel}
                </span>
                {slot.href ? (
                  <Link href={slot.href} className="flex-1 min-w-0">
                    {cardBody}
                  </Link>
                ) : (
                  cardBody
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export interface SidePersonItem {
  id: string;
  name: string;
  role: string;
  initials: string;
  badgeColor?: "navy" | "teal" | "leaf";
}

export function SidePeoplePanel({
  title,
  people,
  footerLabel = "See all",
  footerHref,
}: {
  title: string;
  people: SidePersonItem[];
  footerLabel?: string;
  footerHref?: string;
}) {
  const avatarBg = {
    navy: "bg-[#062756] text-white",
    teal: "bg-[#007A6E] text-white",
    leaf: "bg-[#57B809] text-white",
  };

  return (
    <section className="rounded-[22px] bg-gradient-to-br from-[#DCEFE8] to-[#E4F4DC] p-3.5 shadow-sm border border-[#CBE4D9] space-y-2.5">
      <h3 className="text-[15px] font-bold text-[#062756] text-center pt-0.5">{title}</h3>

      <div className="space-y-2">
        {people.map((person) => (
          <div
            key={person.id}
            className="rounded-xl bg-white px-3.5 py-2.5 flex items-center gap-3 shadow-2xs border border-[#E2ECE7]"
          >
            <span
              className={`w-9 h-9 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${
                avatarBg[person.badgeColor ?? "teal"]
              }`}
            >
              {person.initials}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#062756] truncate">{person.name}</p>
              <p className="text-[11px] text-[#5C728A] truncate">{person.role}</p>
            </div>
          </div>
        ))}
      </div>

      {footerHref && (
        <div className="pt-1 text-center">
          <Link
            href={footerHref}
            className="inline-flex items-center justify-center h-8 px-5 rounded-full bg-white hover:bg-[#F4F8F6] text-[12px] font-semibold text-[#062756] shadow-2xs border border-[#DCE7E1] transition-colors"
          >
            {footerLabel}
          </Link>
        </div>
      )}
    </section>
  );
}

export function SectionBanner({
  eyebrow,
  title,
  subtitle,
  art,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  art?: SectionArtVariant;
  children?: React.ReactNode;
}) {
  return (
    <section className="dash-card relative overflow-hidden bg-gradient-to-r from-white via-[#F9FCFA] to-[#EBF7F2] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#007A6E]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-24 -bottom-14 h-36 w-36 rounded-full bg-[#57B809]/12 blur-2xl"
      />
      <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 flex-1 min-w-0">
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#E6ECF5] text-[#062756] text-[12px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#57B809]" />
            {eyebrow}
          </span>
          <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#062756] leading-[1.15]">
            {title}
          </h1>
          {subtitle && <p className="text-[14px] text-[#334E68] max-w-2xl">{subtitle}</p>}
          {children && <div className="pt-2 flex flex-wrap items-center gap-2">{children}</div>}
        </div>

        {art && (
          <div className="flex justify-center items-center shrink-0 fw-float-slow">
            <SectionIsometricArt variant={art} />
          </div>
        )}
      </div>
    </section>
  );
}

const CROP_PULSE_DATA = {
  rice: {
    name: "Rice (Paddy)",
    season: "Kharif · 115 days",
    phIdeal: "pH 5.5 – 7.5",
    waterNeed: "High reliability",
    stages: [
      {
        label: "Nursery & Sowing",
        days: "Days 1–20",
        moisture: "Keep nursery bed moist (not flooded)",
        care: "Treat seed and prepare raised nursery beds; check pH before basal dose.",
        icon: Sprout,
      },
      {
        label: "Transplanting & Tillering",
        days: "Days 21–50",
        moisture: "Maintain 2–3 cm standing water; verify HDPE pipe flow",
        care: "Apply first split nitrogen dose & weed within 20 days after transplanting.",
        icon: Droplets,
      },
      {
        label: "Panicle & Flowering",
        days: "Days 51–85",
        moisture: "Critical water stage — avoid mid-season dry stress",
        care: "Watch for leaf folder / stem borer; consult KVK or NPSS before spraying.",
        icon: Sun,
      },
      {
        label: "Harvest & Mandi",
        days: "Days 86–115",
        moisture: "Drain plot 10 days prior to harvest for even grain drying",
        care: "Track modal mandi price & dry grain to safe storage moisture.",
        icon: Wheat,
      },
    ],
  },
  soybean: {
    name: "Soybean (JS-335)",
    season: "Kharif · 95 days",
    phIdeal: "pH 6.0 – 7.5",
    waterNeed: "Moderate · Good drainage",
    stages: [
      {
        label: "Sowing & Emergence",
        days: "Days 1–15",
        moisture: "Avoid waterlogging; clear field bund drains before heavy rain",
        care: "Treat seed with Rhizobium + PSB culture for natural root nodulation.",
        icon: Sprout,
      },
      {
        label: "Vegetative Canopy",
        days: "Days 16–40",
        moisture: "Light supplemental irrigation if dry spell > 12 days",
        care: "Keep furrows weed-free during the first 30 days.",
        icon: Droplets,
      },
      {
        label: "Pod Filling",
        days: "Days 41–70",
        moisture: "Protect pod set with one protective irrigation during dry spell",
        care: "Monitor for girdle beetle & pod borer; follow NPSS thresholds.",
        icon: Sun,
      },
      {
        label: "Maturity & Threshing",
        days: "Days 71–95",
        moisture: "Dry pods evenly before mechanical threshing",
        care: "Compare modal mandi rates across Phulambri & Aurangabad.",
        icon: Wheat,
      },
    ],
  },
  onion: {
    name: "Kharif Onion",
    season: "Kharif · 110 days",
    phIdeal: "pH 6.0 – 7.5",
    waterNeed: "Moderate · Well drained",
    stages: [
      {
        label: "Seedling Nursery",
        days: "Days 1–30",
        moisture: "Gentle micro-irrigation; never let standing water pool",
        care: "Use raised beds to prevent damping-off during monsoon showers.",
        icon: Sprout,
      },
      {
        label: "Bulb Initiation",
        days: "Days 31–60",
        moisture: "Even soil moisture every 6–8 days without waterlogging",
        care: "Split nitrogen & ensure sulphur availability based on soil test.",
        icon: Droplets,
      },
      {
        label: "Bulb Sizing",
        days: "Days 61–90",
        moisture: "Consistent light watering; inspect drainage channels",
        care: "Check leaves for purple blotch or thrips via NPSS advisory.",
        icon: Sun,
      },
      {
        label: "Curing & Storage",
        days: "Days 91–110",
        moisture: "Stop irrigation 12 days before lifting bulbs",
        care: "Shade-cure bulbs before grading for Lasur / Aurangabad mandi.",
        icon: Wheat,
      },
    ],
  },
} as const;

export interface WeatherPulseInfo {
  areaLabel: string;
  sourceStatus: string;
  tempMinC: number | null;
  tempMaxC: number | null;
  precipitationMm: number | null;
}

export function CropFieldPulseCard({
  weather,
}: {
  weather?: WeatherPulseInfo | null;
}) {
  const [cropKey, setCropKey] = useState<keyof typeof CROP_PULSE_DATA>("rice");
  const [stageIdx, setStageIdx] = useState(1);

  const crop = CROP_PULSE_DATA[cropKey];
  const stage = crop.stages[stageIdx];
  const StageIcon = stage.icon;
  const progressPct = Math.round(((stageIdx + 1) / crop.stages.length) * 100);

  return (
    <section className="dash-card overflow-hidden">
      <div className="px-5 py-3.5 bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#4EA808] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sprout className="w-4 h-4 text-[#ECFAD9]" strokeWidth={2} />
          <div>
            <h2 className="text-[15px] font-bold leading-tight">Crop Growth &amp; Irrigation Pulse</h2>
            <p className="text-[11px] text-[#E0F2EF]">
              Interactive field stage guide · {crop.season} · {crop.phIdeal}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-white/15 p-1 text-[11px] font-semibold">
          {(Object.keys(CROP_PULSE_DATA) as Array<keyof typeof CROP_PULSE_DATA>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCropKey(key)}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                cropKey === key ? "bg-white text-[#062756] shadow-xs" : "text-white/90 hover:bg-white/10"
              }`}
            >
              {key === "rice" ? "Paddy" : key === "soybean" ? "Soybean" : "Onion"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Interactive 4-Stage Growth Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[#062756]">Select growth stage</span>
            <span className="font-mono-figures font-semibold text-[#4EA808]">{progressPct}% cycle</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E6EFEA] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {crop.stages.map((st, idx) => {
              const Icon = st.icon;
              const active = idx === stageIdx;
              return (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`text-left rounded-xl p-2.5 border transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-br from-[#E2F4CE] to-[#EFFAE4] border-[#57B809] shadow-2xs"
                      : "bg-[#F4F8F6] border-[#DCE7E1] hover:bg-[#ECF7F2]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <Icon className={`w-4 h-4 ${active ? "text-[#4EA808]" : "text-[#007A6E]"}`} strokeWidth={1.85} />
                    <span className="text-[10px] font-mono-figures text-[#5C728A]">{st.days}</span>
                  </div>
                  <p className="text-[12px] font-bold text-[#062756] mt-1.5 leading-snug">{st.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Guidance + Village Weather Strip */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#062756]">
                <StageIcon className="w-4 h-4 text-[#007A6E]" />
                {stage.label} ({stage.days})
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[10px] font-semibold">
                {crop.waterNeed}
              </span>
            </div>
            <p className="text-[12px] text-[#062756]">
              <span className="font-semibold text-[#007A6E]">Irrigation cue:</span> {stage.moisture}
            </p>
            <p className="text-[12px] text-[#334E68]">
              <span className="font-semibold text-[#4EA808]">Field care:</span> {stage.care}
            </p>
          </div>

          <div className="md:col-span-4 rounded-xl bg-gradient-to-br from-[#062756] to-[#0B3570] text-white p-3.5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#86EFAC]">
                <CloudRain className="w-3.5 h-3.5" />
                Village Weather
              </span>
              <span className="text-[10px] font-mono-figures px-1.5 py-0.5 rounded bg-white/15">
                {weather?.sourceStatus ?? "sample"}
              </span>
            </div>
            {weather ? (
              <div>
                <p className="font-mono-figures text-[19px] font-bold leading-tight">
                  {weather.tempMinC ?? "—"}° / {weather.tempMaxC ?? "—"}°C
                </p>
                <p className="text-[11px] text-[#CBE6DC] mt-0.5">
                  Rain: {weather.precipitationMm !== null ? `${weather.precipitationMm} mm` : "0 mm"} · {weather.areaLabel}
                </p>
              </div>
            ) : (
              <div>
                <p className="font-mono-figures text-[16px] font-bold leading-tight">Weather unavailable</p>
                <p className="text-[11px] text-[#CBE6DC] mt-0.5">Live forecast could not be loaded</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
