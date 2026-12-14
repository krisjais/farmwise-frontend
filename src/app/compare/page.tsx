"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CloudRain, TrendingUp, AlertTriangle, CheckCircle2, HelpCircle, ChevronDown, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

interface CropReason {
  code: string;
  severity: "blocker" | "missing" | "caution" | "pass";
  criterion: string;
  message: string;
  evidenceSource?: string;
}

interface CropEval {
  cropId: string;
  cropName: { en: string; hi: string; mr: string };
  ruleVersion: string | null;
  status: "OUT_OF_SCOPE" | "UNSUITABLE_UNDER_CURRENT_PLAN" | "NEEDS_INFO" | "CONDITIONAL" | "SUITABLE";
  limitingFactor: string | null;
  reasons: CropReason[];
  missingInputs: string[];
  nextQuestions: string[];
  sourceAttribution: string | null;
  careGuidance: { fertilizerNote: string; pestReferral: string } | null;
}

const STATUS_DISPLAY: Record<CropEval["status"], { label: string; bg: string; text: string }> = {
  SUITABLE: { label: "Suitable", bg: "bg-[#E5EFE7]", text: "text-[#00665C]" },
  CONDITIONAL: { label: "Conditional fit", bg: "bg-[#FFFBEB]", text: "text-[#B45309]" },
  NEEDS_INFO: { label: "Needs more info", bg: "bg-[#EFECE3]", text: "text-[#10263B]" },
  UNSUITABLE_UNDER_CURRENT_PLAN: { label: "Unsuitable under current plan", bg: "bg-[#FEF2F2]", text: "text-[#B91C1C]" },
  OUT_OF_SCOPE: { label: "Outside pilot rules", bg: "bg-[#EFECE3]", text: "text-[#5C6F82]" },
};

export default function ComparePage() {
  const { user, locale, selectedVillageCode } = useFarmWise();
  const [season, setSeason] = useState<"kharif" | "rabi" | "summer">("kharif");
  const [waterOverride, setWaterOverride] = useState<"reliable" | "moderate" | "uncertain" | "rainfed_only" | "unknown">("uncertain");
  const [drainageOverride, setDrainageOverride] = useState<"well_drained" | "moderate" | "poor" | "unknown">("moderate");
  const [results, setResults] = useState<CropEval[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [mandi, setMandi] = useState<any[]>([]);
  const [mandiNote, setMandiNote] = useState("");
  const [openWhy, setOpenWhy] = useState<Record<string, boolean>>({});
  const [mobileCropIdx, setMobileCropIdx] = useState(0);

  const runComparison = useCallback(async () => {
    const res = await fetch("/api/v1/comparisons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        fieldId: "guest_preview",
        season,
        cropIds: ["rice", "onion", "soybean"],
        locale,
        waterReliability: waterOverride,
        drainage: drainageOverride,
        areaAcres: 2,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setResults(data.results ?? []);
    }
  }, [season, locale, waterOverride, drainageOverride]);

  useEffect(() => {
    runComparison();
  }, [runComparison]);

  useEffect(() => {
    fetch(`/api/v1/weather?villageCode=${encodeURIComponent(selectedVillageCode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setWeather(d))
      .catch(() => {});

    fetch("/api/v1/markets/prices")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setMandi(d.observations ?? []);
          setMandiNote(d.note ?? "");
        }
      })
      .catch(() => {});
  }, [selectedVillageCode]);

  const getCropTitle = (c: CropEval["cropName"]) => {
    if (locale === "hi-IN") return c.hi;
    if (locale === "mr-IN") return c.mr;
    return c.en;
  };

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">Step 2 · Crop evidence comparison</p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              Compare crops for your field
            </h1>
            <p className="text-[15px] text-[#3D5265] mt-1">
              Limiting field conditions appear first. Market prices never override water or drainage constraints.
            </p>
          </div>
          <Link
            href="/budget"
            className="h-11 px-5 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <span>Test season budget</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Assumption controls (lets farmer test flipping water / drainage immediately) */}
        <section className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as any)}
              className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
            >
              <option value="kharif">Kharif (Monsoon)</option>
              <option value="rabi">Rabi (Winter)</option>
              <option value="summer">Summer</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Water reliability assumption</label>
            <select
              value={waterOverride}
              onChange={(e) => setWaterOverride(e.target.value as any)}
              className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
            >
              <option value="reliable">Reliable through season</option>
              <option value="moderate">Moderate</option>
              <option value="uncertain">Uncertain</option>
              <option value="rainfed_only">Rainfed only</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Drainage assumption</label>
            <select
              value={drainageOverride}
              onChange={(e) => setDrainageOverride(e.target.value as any)}
              className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
            >
              <option value="well_drained">Well drained</option>
              <option value="moderate">Moderate</option>
              <option value="poor">Poor (water stands)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </section>

        {/* Mobile Crop Switcher */}
        {results.length > 0 && (
          <div className="flex md:hidden gap-2 overflow-x-auto pb-1">
            {results.map((r, idx) => (
              <button
                key={r.cropId}
                type="button"
                onClick={() => setMobileCropIdx(idx)}
                className={`h-11 px-4 rounded-[8px] text-[15px] font-medium shrink-0 border ${
                  mobileCropIdx === idx
                    ? "bg-[#10263B] text-[#FFFFFF] border-[#10263B]"
                    : "bg-[#FFFFFF] text-[#10263B] border-[#10263B]/15"
                }`}
              >
                {getCropTitle(r.cropName)}
              </button>
            ))}
          </div>
        )}

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {results.map((crop, idx) => {
            const badge = STATUS_DISPLAY[crop.status];
            const isHiddenOnMobile = idx !== mobileCropIdx;
            const expanded = Boolean(openWhy[crop.cropId]);

            return (
              <div
                key={crop.cropId}
                className={`${isHiddenOnMobile ? "hidden md:flex" : "flex"} flex-col rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-4`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif-editorial text-[24px] font-medium text-[#10263B]">
                      {getCropTitle(crop.cropName)}
                    </h2>
                    {crop.ruleVersion && (
                      <p className="text-[12px] font-mono-figures text-[#5C6F82]">Rule v{crop.ruleVersion}</p>
                    )}
                  </div>
                  <span className={`px-2.5 py-1 rounded-[6px] text-[13px] font-medium ${badge.bg} ${badge.text}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Most important limiting condition first */}
                <div className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-3.5">
                  <p className="text-[12px] text-[#5C6F82]">Limiting condition</p>
                  <p className="text-[15px] font-medium text-[#10263B] mt-0.5">
                    {crop.limitingFactor ?? "No limiting blocker found"}
                  </p>
                </div>

                {/* Next question if missing evidence */}
                {crop.nextQuestions.length > 0 && (
                  <div className="rounded-[10px] bg-[#FFFBEB] border border-[#B45309]/20 p-3.5 text-[14px] text-[#10263B]">
                    <p className="font-medium text-[#B45309] mb-1">Next question</p>
                    <p>{crop.nextQuestions[0]}</p>
                  </div>
                )}

                {/* Why this result? */}
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenWhy((prev) => ({ ...prev, [crop.cropId]: !prev[crop.cropId] }))}
                    className="w-full h-10 px-3 rounded-[8px] bg-[#EFECE3]/70 hover:bg-[#EFECE3] text-[14px] font-medium text-[#10263B] flex items-center justify-between transition-colors"
                  >
                    <span>Why this result?</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                      strokeWidth={1.5}
                    />
                  </button>

                  {expanded && (
                    <ul className="mt-3 space-y-2.5 text-[14px]">
                      {crop.reasons.map((rs, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-2">
                          {rs.severity === "pass" ? (
                            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.5} />
                          ) : rs.severity === "missing" ? (
                            <HelpCircle className="w-4 h-4 text-[#5C6F82] shrink-0 mt-0.5" strokeWidth={1.5} />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
                          )}
                          <div>
                            <p className="text-[#10263B]">{rs.message}</p>
                            {rs.evidenceSource && (
                              <p className="text-[12px] text-[#5C6F82]">Source: {rs.evidenceSource}</p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Care Guidance & NPSS Referral */}
                {crop.careGuidance && (
                  <div className="pt-3 border-t border-[#10263B]/10 text-[13px] text-[#3D5265] space-y-1.5 mt-auto">
                    <p>{crop.careGuidance.fertilizerNote}</p>
                    <p className="text-[#5C6F82]">{crop.careGuidance.pestReferral}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Local Context: 7-Day Weather & Mandi Prices */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-[#00665C]" strokeWidth={1.5} />
                <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">7-day weather forecast</h2>
              </div>
              {weather && (
                <span className="text-[12px] font-mono-figures px-2 py-0.5 rounded-[6px] bg-[#F8F7F1] border border-[#10263B]/10 text-[#5C6F82]">
                  {weather.sourceStatus} · {weather.provider}
                </span>
              )}
            </div>
            {weather && (
              <>
                <p className="text-[13px] text-[#5C6F82]">{weather.limitationNote}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]">
                    <thead>
                      <tr className="border-b border-[#10263B]/10 text-[#5C6F82]">
                        <th className="py-2 text-left font-medium">Date</th>
                        <th className="py-2 text-right font-medium">Min / Max</th>
                        <th className="py-2 text-right font-medium">Rain (mm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#10263B]/8 font-mono-figures">
                      {weather.rows.slice(0, 5).map((r: any) => (
                        <tr key={r.date}>
                          <td className="py-2 text-[#10263B]">{r.date}</td>
                          <td className="py-2 text-right text-[#3D5265]">
                            {r.tempMinC ?? "—"}° / {r.tempMaxC ?? "—"}°C
                          </td>
                          <td className="py-2 text-right text-[#10263B]">
                            {r.precipitationMm !== null ? `${r.precipitationMm} mm` : "Unknown"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-6 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#00665C]" strokeWidth={1.5} />
                <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">Recent mandi prices</h2>
              </div>
              <span className="text-[12px] font-mono-figures text-[#5C6F82]">per quintal (100 kg)</span>
            </div>
            <p className="text-[13px] text-[#5C6F82]">{mandiNote}</p>
            <div className="space-y-2.5">
              {mandi.map((m) => (
                <div key={m.id} className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[15px] font-medium text-[#10263B]">
                      {m.commodity} · {m.variety}
                    </p>
                    <p className="text-[13px] text-[#5C6F82]">
                      {m.market} · {m.arrivalDate} ({m.sourceStatus})
                    </p>
                  </div>
                  <div className="text-right font-mono-figures">
                    <p className="text-[16px] font-medium text-[#10263B]">{formatINR(m.modalPricePaise)} modal</p>
                    <p className="text-[12px] text-[#5C6F82]">
                      {formatINR(m.minPricePaise)} – {formatINR(m.maxPricePaise)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
