"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Save, Tractor, CheckCircle2, Volume2, Square, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { speakText, stopSpeaking } from "@/lib/i18n";
import {
  acresToHectares,
  formatINR,
  generateFourScenarios,
  type CostLine,
} from "@/domain";

const DEFAULT_LINES: CostLine[] = [
  { id: "seed", category: "seed", label: "Paddy seed & nursery", amountPaise: 420000, active: true },
  { id: "labour", category: "labour", label: "Transplanting & weeding labour", amountPaise: 1450000, active: true },
  { id: "inputs", category: "inputs", label: "Fertiliser & micronutrients", amountPaise: 680000, active: true },
  { id: "transport", category: "transport", label: "Mandi transport & bags", amountPaise: 420000, active: true },
  { id: "pipe_est", category: "equipment_estimate", label: "Irrigation pipe hire (estimated)", amountPaise: 50000, active: true },
];

export default function BudgetPage() {
  const { user, demoLogin, locale, t } = useFarmWise();

  const [planId, setPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState("Meera Kharif Rice Plan (2 Acres)");
  const [areaAcres, setAreaAcres] = useState(2);
  const [yieldQuintals, setYieldQuintals] = useState(20);
  const [priceRupees, setPriceRupees] = useState(2000);
  const [costLines, setCostLines] = useState<CostLine[]>(DEFAULT_LINES);
  const [lastRentalNotice, setLastRentalNotice] = useState<string | null>(null);
  const [planVersion, setPlanVersion] = useState(1);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const loadPlans = useCallback(async () => {
    if (!user) return;
    const res = await fetch("/api/v1/plans", { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      const first = data.plans?.[0];
      if (first) {
        setPlanId(first.id);
        setPlanName(first.name);
        setAreaAcres(first.areaAcres);
        setYieldQuintals(first.expectedSaleableQuintals);
        setPriceRupees(Math.round(first.expectedPricePerQuintalPaise / 100));
        setCostLines(first.costLines);
        setLastRentalNotice(first.lastRentalNotice ?? null);
        setPlanVersion(first.version ?? 1);
      }
    }
  }, [user]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const scenarios = useMemo(() => {
    return generateFourScenarios({
      areaAcres: Math.max(0.1, areaAcres),
      areaHectares: acresToHectares(Math.max(0.1, areaAcres)),
      expectedSaleableQuintals: Math.max(0, yieldQuintals),
      expectedPricePerQuintalPaise: Math.max(0, Math.round(priceRupees * 100)),
      costLines,
    });
  }, [areaAcres, yieldQuintals, priceRupees, costLines]);

  const handleCostChange = (id: string, rupees: number) => {
    setCostLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, amountPaise: Math.max(0, Math.round(rupees * 100)) } : l))
    );
  };

  const handleToggleLine = (id: string) => {
    setCostLines((prev) => prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));
  };

  const handleSaveScenario = async () => {
    if (!user) {
      await demoLogin("u_meera");
      return;
    }
    if (!planId) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/v1/plans/${planId}/scenarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          expectedSaleableQuintals: yieldQuintals,
          expectedPricePerQuintalPaise: Math.round(priceRupees * 100),
          costLines,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPlanVersion(data.plan.version);
        setSavedMsg(`Saved as Plan v${data.plan.version}. Previous version preserved in history.`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const base = scenarios.base;
    const both = scenarios.bothDrop20;
    const text = `Base plan: total cost ${formatINR(base.totalCostPaise)}, ${base.isLoss ? "loss" : "profit"} ${formatINR(Math.abs(base.netPaise))}, break-even ${base.breakEvenPerQuintalPaise ? formatINR(base.breakEvenPerQuintalPaise) : "unavailable"} per quintal. If both yield and price fall 20 percent, result is a ${both.isLoss ? "loss" : "profit"} of ${formatINR(Math.abs(both.netPaise))}.`;
    setSpeaking(true);
    speakText(text, locale, () => setSpeaking(false));
  };

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">
              Step 3 · Season budget sheet (v{planVersion})
            </p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              {planName}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleListen}
              className="h-11 px-4 rounded-[8px] bg-[#EFECE3] text-[#10263B] text-[14px] font-medium inline-flex items-center gap-2"
            >
              {speaking ? <Square className="w-4 h-4 text-[#B91C1C]" strokeWidth={1.5} /> : <Volume2 className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />}
              <span>{speaking ? t.stopAudio : t.listenSummary}</span>
            </button>
            {!user ? (
              <button
                type="button"
                onClick={() => demoLogin("u_meera")}
                className="h-11 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
              >
                Load Meera’s saved plan
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveScenario}
                disabled={saving}
                className="h-11 px-4 rounded-[8px] bg-[#00665C] hover:bg-[#00524A] text-[#FFFFFF] text-[15px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" strokeWidth={1.5} />
                <span>{saving ? "Saving..." : "Save scenario version"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Highlight Banner when an owner accepts a rental */}
        {lastRentalNotice && (
          <div className="rounded-[12px] bg-[#E5EFE7] border border-[#00665C]/30 p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#00665C] shrink-0" strokeWidth={1.5} />
            <p className="text-[16px] font-medium text-[#10263B]">{lastRentalNotice}</p>
          </div>
        )}

        {savedMsg && (
          <div className="rounded-[10px] bg-[#FFFFFF] border border-[#00665C]/25 px-4 py-3 text-[14px] text-[#00665C]">
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Editable Harvest & Cost Lines */}
          <div className="lg:col-span-6 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 sm:p-6 space-y-6">
            <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">
              Harvest &amp; expense assumptions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Area (acres)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px] font-mono-figures text-right"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Saleable harvest (q)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={yieldQuintals}
                  onChange={(e) => setYieldQuintals(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px] font-mono-figures text-right"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Expected price (₹/q)</label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={priceRupees}
                  onChange={(e) => setPriceRupees(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px] font-mono-figures text-right"
                />
              </div>
            </div>

            <div className="border-t border-[#10263B]/10 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-medium text-[#10263B]">Cost lines (₹)</h3>
                <span className="text-[13px] text-[#5C6F82]">Uncheck to exclude</span>
              </div>

              {costLines.map((line) => (
                <div
                  key={line.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-[10px] border ${
                    line.category === "equipment_rental"
                      ? "bg-[#E5EFE7]/60 border-[#00665C]/25"
                      : "bg-[#F8F7F1] border-[#10263B]/10"
                  }`}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={line.active}
                      onChange={() => handleToggleLine(line.id)}
                      className="w-4 h-4 accent-[#00665C]"
                    />
                    <span className={`text-[14px] truncate ${line.active ? "text-[#10263B]" : "text-[#5C6F82] line-through"}`}>
                      {line.label}
                    </span>
                  </label>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min="0"
                      step="50"
                      disabled={line.category === "equipment_rental"}
                      value={Math.round(line.amountPaise / 100)}
                      onChange={(e) => handleCostChange(line.id, Number(e.target.value))}
                      className="w-28 h-9 px-2.5 rounded-[6px] bg-[#FFFFFF] border border-[#10263B]/15 text-[15px] font-mono-figures text-right disabled:opacity-75"
                    />
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between text-[15px] font-medium text-[#10263B]">
                <span>Total active costs</span>
                <span className="font-mono-figures text-[18px]">{formatINR(scenarios.base.totalCostPaise)}</span>
              </div>
            </div>

            <Link
              href={`/rentals?planId=${planId ?? ""}&replaceLineId=pipe_est`}
              className="w-full h-11 rounded-[8px] bg-[#EFECE3] hover:bg-[#E5E0D3] text-[#10263B] text-[15px] font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Tractor className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />
              <span>Find cheaper equipment to replace estimate</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          {/* Right: 4-Scenario Comparison Ledger */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 overflow-hidden">
              <div className="px-5 py-4 bg-[#F8F7F1] border-b border-[#10263B]/10">
                <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">
                  Four-scenario risk table
                </h2>
                <p className="text-[13px] text-[#5C6F82]">
                  Losses are stated in words as well as colour. 1 quintal = 100 kg.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#10263B]/10 text-[13px] text-[#5C6F82]">
                      <th className="py-3 px-5 font-medium">Scenario</th>
                      <th className="py-3 px-3 font-medium text-right">Revenue</th>
                      <th className="py-3 px-3 font-medium text-right">Break-even / q</th>
                      <th className="py-3 px-5 font-medium text-right">Net result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#10263B]/8 text-[15px]">
                    {[
                      { label: "Base plan", data: scenarios.base },
                      { label: "Price falls 20%", data: scenarios.priceDrop20 },
                      { label: "Harvest falls 20%", data: scenarios.yieldDrop20 },
                      { label: "Both fall 20%", data: scenarios.bothDrop20 },
                    ].map((row) => (
                      <tr key={row.label}>
                        <td className="py-3.5 px-5">
                          <p className="font-medium text-[#10263B]">{row.label}</p>
                          <p className="text-[12px] font-mono-figures text-[#5C6F82]">
                            {row.data.saleableQuintals} q × {formatINR(row.data.pricePerQuintalPaise)}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-figures text-[#3D5265]">
                          {formatINR(row.data.revenuePaise)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-figures text-[#3D5265]">
                          {row.data.breakEvenPerQuintalPaise !== null
                            ? formatINR(row.data.breakEvenPerQuintalPaise)
                            : "Cannot cover"}
                        </td>
                        <td
                          className={`py-3.5 px-5 text-right font-mono-figures font-medium ${
                            row.data.isLoss ? "text-[#B91C1C]" : "text-[#15803D]"
                          }`}
                        >
                          {formatINR(Math.abs(row.data.netPaise))}{" "}
                          <span className="text-[13px] font-sans">
                            {row.data.isLoss ? "loss" : "profit"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-4 bg-[#F8F7F1] border-t border-[#10263B]/10 text-[14px] text-[#3D5265] space-y-1">
                <p>
                  Base net per acre:{" "}
                  <span className="font-mono-figures font-medium text-[#10263B]">
                    {formatINR(scenarios.base.netPerAcrePaise)} / acre
                  </span>
                </p>
                <p>{scenarios.base.breakEvenMessage}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
