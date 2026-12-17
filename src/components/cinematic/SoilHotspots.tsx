"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface SoilHotspotItem {
  id: string;
  label: string;
  horizon: string;
  xPct: number;
  yPct: number;
  status: "estimated" | "unavailable";
  displayValue: string;
  sourceNote: string;
  meaning: string;
}

export const SOIL_HOTSPOTS_DATA: SoilHotspotItem[] = [
  {
    id: "ph",
    label: "Soil pH",
    horizon: "0–5 cm Topsoil",
    xPct: 24,
    yPct: 30,
    status: "estimated",
    displayValue: "7.0 pH (250 m map estimate)",
    sourceNote: "ISRIC SoilGrids 2.0 · 0–5 cm depth",
    meaning: "Controls how easily roots absorb nutrients. Neutral pH (6.5–7.5) suits soybean, paddy, and onion.",
  },
  {
    id: "n",
    label: "Nitrogen (N)",
    horizon: "Root Zone",
    xPct: 50,
    yPct: 26,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test — not inferred from GPS",
    meaning: "Drives green leaf and stem growth. Too little slows tillering; excess increases pest risk.",
  },
  {
    id: "p",
    label: "Phosphorus (P)",
    horizon: "Subsoil Interface",
    xPct: 72,
    yPct: 44,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test",
    meaning: "Strengthens early root development and flowering, especially in soybean and onion.",
  },
  {
    id: "k",
    label: "Potassium (K)",
    horizon: "Clay-Loam Horizon",
    xPct: 38,
    yPct: 62,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test",
    meaning: "Helps crops tolerate dry spells, improves grain filling, and strengthens stalks.",
  },
  {
    id: "moisture",
    label: "Soil Moisture",
    horizon: "Deep Root Profile",
    xPct: 62,
    yPct: 70,
    status: "unavailable",
    displayValue: "Depends on irrigation & drainage",
    sourceNote: "Confirmed by farmer water reliability input",
    meaning: "Water availability through flowering decides whether paddy or onion can finish safely.",
  },
  {
    id: "oc",
    label: "Organic Carbon",
    horizon: "Humus Horizon",
    xPct: 20,
    yPct: 54,
    status: "estimated",
    displayValue: "6.4 g/kg (250 m map estimate)",
    sourceNote: "ISRIC SoilGrids 2.0 · 0–5 cm",
    meaning: "Feeds beneficial soil microbes and helps topsoil hold water between irrigations.",
  },
];

export function SoilHotspots({
  liveSoil,
}: {
  liveSoil?: {
    confirmedPh?: number | null;
    mapPh?: number | null;
    organicCarbonGkg?: number | null;
    isAuthenticated?: boolean;
  } | null;
}) {
  const spots: SoilHotspotItem[] = SOIL_HOTSPOTS_DATA.map((item) => {
    if (!liveSoil?.isAuthenticated) return item;
    if (item.id === "ph") {
      if (liveSoil.confirmedPh != null) {
        return {
          ...item,
          status: "estimated",
          displayValue: `${liveSoil.confirmedPh} pH (Confirmed field test)`,
          sourceNote: "Farmer Soil Health Card",
        };
      }
      if (liveSoil.mapPh != null) {
        return {
          ...item,
          displayValue: `${liveSoil.mapPh} pH (250 m map estimate)`,
        };
      }
    }
    if (item.id === "oc" && liveSoil.organicCarbonGkg != null) {
      return {
        ...item,
        displayValue: `${liveSoil.organicCarbonGkg} g/kg (250 m map estimate)`,
      };
    }
    return item;
  });

  const [active, setActive] = useState<SoilHotspotItem>(spots[0]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* Interactive Underground Cutaway with 3D-Anchored Hotspots */}
      <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/15 bg-[#162C22]/85 backdrop-blur-md shadow-2xl">
        <img
          src="/images/chapter2-soil.jpg"
          alt="Underground agricultural soil horizons and root cross-section"
          className="w-full h-[360px] sm:h-[440px] object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10251C]/90 via-transparent to-[#10251C]/35" />

        {/* Animated SVG Connecting Leader Line to Right Edge */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1={active.xPct}
            y1={active.yPct}
            x2={98}
            y2={active.yPct}
            stroke="#BCEB68"
            strokeWidth="0.35"
            strokeDasharray="1.5 1.2"
          />
          <circle cx={active.xPct} cy={active.yPct} r="1.4" fill="#BCEB68" opacity="0.65" />
        </svg>

        {spots.map((spot) => {
          const isSelected = active.id === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActive(spot)}
              onFocus={() => setActive(spot)}
              style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
              aria-label={`${spot.label}: ${spot.displayValue}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                isSelected
                  ? "bg-[#BCEB68] text-[#10251C] border-white shadow-[0_0_24px_rgba(188,235,104,0.6)] scale-105 z-10"
                  : "bg-[#10251C]/88 text-[#F5F3E8] border-white/25 hover:border-[#BCEB68]"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  spot.status === "estimated" ? "bg-[#D7B76B]" : "bg-[#94A3B8]"
                }`}
              />
              <span>{spot.label}</span>
            </button>
          );
        })}

        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#F5F3E8]/85">
          <span>{active.horizon} · Click any soil depth marker</span>
          <span>250 m SoilGrids vs. Field Lab</span>
        </div>
      </div>

      {/* Soil Detail + Soil DNA Card */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl bg-[#162C22]/90 backdrop-blur-md border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#BCEB68]">
                {active.horizon}
              </span>
              <h3 className="text-[22px] font-bold text-[#F5F3E8]">{active.label}</h3>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold ${
                active.status === "estimated"
                  ? "bg-[#D7B76B]/20 text-[#D7B76B]"
                  : "bg-white/10 text-[#F5F3E8]/75"
              }`}
            >
              {active.status === "estimated" ? "Estimated" : "Unavailable"}
            </span>
          </div>

          <p className="font-mono text-[14px] font-semibold text-[#BCEB68]">{active.displayValue}</p>
          <p className="text-[14px] text-[#F5F3E8]/85 leading-relaxed">{active.meaning}</p>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono text-[#F5F3E8]/65">
            <span>Source: {active.sourceNote}</span>
            <Link
              href="/soil-report"
              className="text-[#BCEB68] hover:underline inline-flex items-center gap-1 font-sans font-semibold"
            >
              <span>Add Soil Card</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Soil DNA Visualization */}
        <div className="rounded-2xl bg-[#162C22]/80 backdrop-blur-md border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
              Soil DNA Profile · 250 m Baseline
            </span>
            <span className="font-mono text-[10px] text-[#F5F3E8]/60">Educational view</span>
          </div>
          <svg viewBox="0 0 360 54" className="w-full h-14" aria-label="Soil DNA profile distinguishing estimated and unavailable readings">
            {spots.map((item, idx) => {
              const x = 14 + idx * 58;
              const isEst = item.status === "estimated";
              return (
                <g key={item.id}>
                  <rect
                    x={x}
                    y={isEst ? 8 : 22}
                    width={42}
                    height={isEst ? 22 : 8}
                    rx={4}
                    fill={isEst ? "#BCEB68" : "#475569"}
                    opacity={active.id === item.id ? 1 : 0.65}
                  />
                  <text
                    x={x + 21}
                    y={48}
                    textAnchor="middle"
                    fill="#F5F3E8"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {item.id.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
