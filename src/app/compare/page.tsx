"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CloudRain, TrendingUp, AlertTriangle, CheckCircle2, HelpCircle, ChevronDown, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar, type ActiveFieldOption } from "@/components/ActiveFarmBar";
import { SectionBanner } from "@/components/DashboardWidgets";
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
  SUITABLE: { label: "Suitable", bg: "bg-[#ECFAD9]", text: "text-[#4EA808]" },
  CONDITIONAL: { label: "Conditional fit", bg: "bg-[#FEF3C7]", text: "text-[#B45309]" },
  NEEDS_INFO: { label: "Needs more info", bg: "bg-[#E6ECF5]", text: "text-[#062756]" },
  UNSUITABLE_UNDER_CURRENT_PLAN: { label: "Unsuitable", bg: "bg-[#FEE2E2]", text: "text-[#DC2626]" },
  OUT_OF_SCOPE: { label: "Outside pilot rules", bg: "bg-[#EEF5F2]", text: "text-[#5C728A]" },
};

export default function ComparePage() {
  const { user, locale, selectedVillageCode, activeFieldId } = useFarmWise();
  const [activeField, setActiveField] = useState<ActiveFieldOption | null>(null);
  const [season, setSeason] = useState<"kharif" | "rabi" | "summer">("kharif");
  const [waterOverride, setWaterOverride] = useState<"reliable" | "moderate" | "uncertain" | "rainfed_only" | "unknown">("uncertain");
  const [drainageOverride, setDrainageOverride] = useState<"well_drained" | "moderate" | "poor" | "unknown">("moderate");
  const [results, setResults] = useState<CropEval[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [mandi, setMandi] = useState<any[]>([]);
  const [mandiNote, setMandiNote] = useState("");
  const [openWhy, setOpenWhy] = useState<Record<string, boolean>>({});
  const [mobileCropIdx, setMobileCropIdx] = useState(0);

  const handleFieldResolved = useCallback((field: ActiveFieldOption | null) => {
    setActiveField(field);
    if (field) {
      setSeason(field.season);
      setWaterOverride(field.waterReliability);
      setDrainageOverride(field.drainage);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const targetFieldId = user && (activeField?.id || activeFieldId) ? (activeField?.id ?? activeFieldId!) : "guest_preview";
    const targetArea = activeField?.areaAcres ?? 2;

    fetch("/api/v1/comparisons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      signal: controller.signal,
      body: JSON.stringify({
        fieldId: targetFieldId,
        season,
        cropIds: ["rice", "onion", "soybean"],
        locale,
        waterReliability: waterOverride,
        drainage: drainageOverride,
        areaAcres: targetArea,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && !controller.signal.aborted) {
          setResults(data.results ?? []);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [user, activeField, activeFieldId, season, locale, waterOverride, drainageOverride]);

  useEffect(() => {
    const controller = new AbortController();
    const villageCode = activeField?.villageCode ?? selectedVillageCode;

    fetch(`/api/v1/weather?villageCode=${encodeURIComponent(villageCode)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && !controller.signal.aborted) setWeather(d);
      })
      .catch(() => {});

    fetch("/api/v1/markets/prices", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && !controller.signal.aborted) {
          setMandi(d.observations ?? []);
          setMandiNote(d.note ?? "");
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [activeField?.villageCode, selectedVillageCode]);

  const getCropTitle = (c: CropEval["cropName"]) => {
    if (locale === "hi-IN") return c.hi;
    if (locale === "mr-IN") return c.mr;
    return c.en;
  };

  return (
    <AppShell>
      <div className="space-y-6 fw-enter">
        <SectionBanner
          eyebrow="Step 2 · Crop evidence comparison"
          title="Compare crops for your field"
          subtitle="Limiting field conditions appear first. Market prices never override water or drainage constraints."
          art="compare"
        >
          <Link
            href="/budget"
            className="h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <span>Test season budget</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </SectionBanner>

        <ActiveFarmBar onFieldResolved={handleFieldResolved} />

        {/* Assumption controls (lets farmer test flipping water / drainage immediately) */}
        <section className="dash-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#062756] mb-1">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as any)}
              className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
            >
              <option value="kharif">Kharif (Monsoon)</option>
              <option value="rabi">Rabi (Winter)</option>
              <option value="summer">Summer</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#062756] mb-1">Water reliability assumption</label>
            <select
              value={waterOverride}
              onChange={(e) => setWaterOverride(e.target.value as any)}
              className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
            >
              <option value="reliable">Reliable through season</option>
              <option value="moderate">Moderate</option>
              <option value="uncertain">Uncertain</option>
              <option value="rainfed_only">Rainfed only</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#062756] mb-1">Drainage assumption</label>
            <select
              value={drainageOverride}
              onChange={(e) => setDrainageOverride(e.target.value as any)}
              className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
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
                className={`h-10 px-4 rounded-lg text-[14px] font-semibold shrink-0 border ${
                  mobileCropIdx === idx
                    ? "bg-[#062756] text-white border-[#062756]"
                    : "bg-white text-[#062756] border-[#DCE7E1]"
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
            const topBarColor = idx === 0 ? "bg-[#062756]" : idx === 1 ? "bg-[#007A6E]" : "bg-[#57B809]";

            return (
              <div
                key={crop.cropId}
                className={`${isHiddenOnMobile ? "hidden md:flex" : "flex"} dash-card overflow-hidden flex-col`}
              >
                <div className={`h-1 w-full ${topBarColor}`} />
                <div className="p-5 flex-1 flex flex-col space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[20px] font-bold text-[#062756]">
                        {getCropTitle(crop.cropName)}
                      </h2>
                      {crop.ruleVersion && (
                        <p className="text-[12px] font-mono-figures text-[#007A6E]">Rule v{crop.ruleVersion}</p>
                      )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.bg} ${badge.text}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Most important limiting condition first */}
                  <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C728A]">Limiting condition</p>
                    <p className="text-[14px] font-semibold text-[#062756] mt-0.5">
                      {crop.limitingFactor ?? "No limiting blocker found"}
                    </p>
                  </div>

                  {/* Next question if missing evidence */}
                  {crop.nextQuestions.length > 0 && (
                    <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-[13px] text-[#062756]">
                      <p className="font-bold text-[#B45309] mb-1">Next question</p>
                      <p>{crop.nextQuestions[0]}</p>
                    </div>
                  )}

                  {/* Why this result? */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpenWhy((prev) => ({ ...prev, [crop.cropId]: !prev[crop.cropId] }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#EEF5F2] hover:bg-[#E0F2EF] text-[13px] font-semibold text-[#062756] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Why this result?</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#007A6E] transition-transform ${expanded ? "rotate-180" : ""}`}
                        strokeWidth={1.75}
                      />
                    </button>

                    {expanded && (
                      <ul className="mt-3 space-y-2.5 text-[13px]">
                        {crop.reasons.map((rs, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-2">
                            {rs.severity === "pass" ? (
                              <CheckCircle2 className="w-4 h-4 text-[#4EA808] shrink-0 mt-0.5" strokeWidth={1.75} />
                            ) : rs.severity === "missing" ? (
                              <HelpCircle className="w-4 h-4 text-[#5C728A] shrink-0 mt-0.5" strokeWidth={1.75} />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.75} />
                            )}
                            <div>
                              <p className="text-[#062756]">{rs.message}</p>
                              {rs.evidenceSource && (
                                <p className="text-[11px] text-[#5C728A]">Source: {rs.evidenceSource}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Care Guidance & NPSS Referral */}
                  {crop.careGuidance && (
                    <div className="pt-3 border-t border-[#DCE7E1] text-[12px] text-[#334E68] space-y-1.5 mt-auto">
                      <p>{crop.careGuidance.fertilizerNote}</p>
                      <p className="text-[#5C728A]">{crop.careGuidance.pestReferral}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Local Context: 7-Day Weather & Mandi Prices */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 dash-card overflow-hidden">
            <div className="bg-[#062756] text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-[#86EFAC]" strokeWidth={1.75} />
                <h2 className="text-[16px] font-bold">7-day weather forecast</h2>
              </div>
              {weather && (
                <span className="text-[11px] font-mono-figures px-2 py-0.5 rounded-md bg-white/10 text-[#E0F2EF]">
                  {weather.sourceStatus} · {weather.provider}
                </span>
              )}
            </div>
            <div className="p-5 space-y-3">
              {weather && (
                <>
                  <p className="text-[13px] text-[#5C728A]">{weather.limitationNote}</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[13px]">
                      <thead>
                        <tr className="border-b border-[#DCE7E1] text-[#062756]">
                          <th className="py-2 text-left font-bold">Date</th>
                          <th className="py-2 text-right font-bold">Min / Max</th>
                          <th className="py-2 text-right font-bold">Rain (mm)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE7E1] font-mono-figures">
                        {weather.rows.slice(0, 5).map((r: any) => (
                          <tr key={r.date}>
                            <td className="py-2 text-[#062756]">{r.date}</td>
                            <td className="py-2 text-right text-[#334E68]">
                              {r.tempMinC ?? "—"}° / {r.tempMaxC ?? "—"}°C
                            </td>
                            <td className="py-2 text-right text-[#007A6E] font-semibold">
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
          </div>

          <div className="lg:col-span-6 dash-card overflow-hidden">
            <div className="bg-[#007A6E] text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#ECFAD9]" strokeWidth={1.75} />
                <h2 className="text-[16px] font-bold">Recent mandi prices</h2>
              </div>
              <span className="text-[11px] font-mono-figures text-[#E0F2EF]">per quintal (100 kg)</span>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-[13px] text-[#5C728A]">{mandiNote}</p>
              <div className="space-y-2.5">
                {mandi.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-[#062756]">
                        {m.commodity} · {m.variety}
                      </p>
                      <p className="text-[12px] text-[#5C728A]">
                        {m.market} · {m.arrivalDate} ({m.sourceStatus})
                      </p>
                    </div>
                    <div className="text-right font-mono-figures">
                      <p className="text-[15px] font-bold text-[#007A6E]">{formatINR(m.modalPricePaise)} modal</p>
                      <p className="text-[11px] text-[#5C728A]">
                        {formatINR(m.minPricePaise)} – {formatINR(m.maxPricePaise)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
