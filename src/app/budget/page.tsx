"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Save, Tractor, CheckCircle2, Volume2, Square, ArrowRight, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar, type ActiveFieldOption } from "@/components/ActiveFarmBar";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { useAgentGuidance } from "@/components/AgentGuidanceProvider";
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
  { id: "pipe_est", category: "equipment_estimate", equipmentCategory: "pipes", label: "Irrigation pipe hire (estimated)", amountPaise: 50000, active: true },
];

export default function BudgetPage() {
  const { user, demoLogin, locale, t, activeFieldId } = useFarmWise();
  const { prefillRequest, clearPrefill } = useAgentGuidance();

  const [activeField, setActiveField] = useState<ActiveFieldOption | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState("Season Budget Plan");
  const [areaAcres, setAreaAcres] = useState(2);
  const [yieldQuintals, setYieldQuintals] = useState(20);
  const [priceRupees, setPriceRupees] = useState(2000);
  const [costLines, setCostLines] = useState<CostLine[]>(DEFAULT_LINES);
  const [lastRentalNotice, setLastRentalNotice] = useState<string | null>(null);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [planVersion, setPlanVersion] = useState(1);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [expenseLabel, setExpenseLabel] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState<CostLine["category"]>("other");
  const [equipmentCategory, setEquipmentCategory] = useState<NonNullable<CostLine["equipmentCategory"]>>("tractor");
  const [expenseIsActual, setExpenseIsActual] = useState(false);

  const handleFieldResolved = useCallback((field: ActiveFieldOption | null) => {
    setActiveField(field);
  }, []);

  useEffect(() => {
    if (prefillRequest?.formId !== "budget_plan") return;
    const { cropId } = prefillRequest.values as { cropId?: string };
    if (cropId) {
      setPlanName(`${activeField?.name ?? "Active Farm"} · ${cropId.charAt(0).toUpperCase() + cropId.slice(1)} Plan (Draft)`);
    }
    clearPrefill();
  }, [prefillRequest, clearPrefill, activeField?.name]);

  useEffect(() => {
    if (!user) return;
    const targetFieldId = activeField?.id ?? activeFieldId;
    if (!targetFieldId) return;

    const controller = new AbortController();
    setLoadingPlan(true);
    setSavedMsg(null);

    fetch(`/api/v1/plans?fieldId=${encodeURIComponent(targetFieldId)}`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || controller.signal.aborted) return;
        const matched = data.plans?.[0];
        if (matched) {
          setPlanId(matched.id);
          setPlanName(matched.name);
          setAreaAcres(matched.areaAcres);
          setYieldQuintals(matched.expectedSaleableQuintals);
          setPriceRupees(Math.round(matched.expectedPricePerQuintalPaise / 100));
          setCostLines([...matched.costLines, ...(data.unassignedRentals ?? [])]);
          setLastRentalNotice(matched.lastRentalNotice ?? null);
          setNeedsRefresh(Boolean(matched.needsRefresh));
          setPlanVersion(matched.version ?? 1);
        } else {
          // Field has no saved plan yet — reset to clean field-scoped defaults (never leak another farm's plan)
          const fieldCrop = activeField?.plannedCrop || "Kharif";
          const fieldArea = activeField?.areaAcres ?? 2;
          setPlanId(null);
          setPlanName(`${activeField?.name ?? "Active Farm"} · ${fieldCrop} Plan`);
          setAreaAcres(fieldArea);
          setYieldQuintals(Math.round(fieldArea * 10));
          setPriceRupees(2200);
          setCostLines([...DEFAULT_LINES, ...(data.unassignedRentals ?? [])]);
          setLastRentalNotice(null);
          setNeedsRefresh(false);
          setPlanVersion(1);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPlan(false);
      });

    return () => controller.abort();
  }, [user, activeField, activeFieldId]);

  useEffect(() => {
    if (prefillRequest?.formId !== "budget_plan") return;
    const { cropId } = prefillRequest.values as { cropId?: string };
    if (cropId) {
      setPlanName(`${activeField?.name ?? "Active Farm"} · ${cropId.charAt(0).toUpperCase() + cropId.slice(1)} Plan (Draft)`);
    }
    clearPrefill();
  }, [prefillRequest, clearPrefill, activeField?.name]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pendingRaw = window.sessionStorage.getItem("fw_pending_budget");
    if (pendingRaw) {
      try {
        const d = JSON.parse(pendingRaw);
        if (typeof d.yieldQuintals === "number") setYieldQuintals(d.yieldQuintals);
        if (typeof d.priceRupees === "number") setPriceRupees(d.priceRupees);
        if (Array.isArray(d.costLines)) setCostLines(d.costLines);
        window.sessionStorage.removeItem("fw_pending_budget");
      } catch {
        // ignore
      }
    }
  }, []);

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

  const handleAddExpense = () => {
    const label = expenseLabel.trim();
    const amount = Number(expenseAmount);
    if (!label || !Number.isFinite(amount) || amount < 0) return;
    setCostLines((prev) => [...prev, {
      id: `manual_${Date.now()}`,
      category: expenseCategory,
      ...(expenseCategory === "equipment_estimate" ? { equipmentCategory } : {}),
      label,
      amountPaise: Math.round(amount * 100),
      active: true,
      isActual: expenseIsActual,
    }]);
    setExpenseLabel("");
    setExpenseAmount("");
    setExpenseIsActual(false);
  };

  const handleRemoveExpense = (id: string) => {
    setCostLines((prev) => prev.filter((line) => line.id !== id || !line.id.startsWith("manual_")));
  };

  const handleSaveScenario = async () => {
    if (!user) {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "fw_pending_budget",
          JSON.stringify({ yieldQuintals, priceRupees, costLines })
        );
      }
      window.location.href = `/login?next=${encodeURIComponent("/budget")}`;
      return;
    }
    const targetFieldId = activeField?.id ?? activeFieldId;
    if (!planId && !targetFieldId) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      if (!planId && targetFieldId) {
        const res = await fetch("/api/v1/plans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            fieldId: targetFieldId,
            cropId: activeField?.plannedCrop?.toLowerCase().includes("soy")
              ? "soybean"
              : activeField?.plannedCrop?.toLowerCase().includes("onion")
                ? "onion"
                : "rice",
            name: planName,
            expectedSaleableQuintals: yieldQuintals,
            expectedPricePerQuintalPaise: Math.round(priceRupees * 100),
            costLines,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setPlanId(data.plan.id);
          setPlanVersion(data.plan.version ?? 1);
          setNeedsRefresh(false);
          setSavedMsg(`Created Plan v${data.plan.version ?? 1} for ${activeField?.name ?? "this farm"}.`);
        }
      } else if (planId) {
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
          setNeedsRefresh(false);
          setSavedMsg(`Saved as Plan v${data.plan.version}. Previous version preserved in history.`);
        }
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
      <div className="space-y-6 fw-enter">
        <SectionBanner
          eyebrow={`Step 3 · Season budget sheet (v${planVersion})`}
          title={planName}
          subtitle="Adjust harvest, expected price, and cost lines to test your four-scenario break-even and net profit."
          art="budget"
        >
          <button
            type="button"
            onClick={handleListen}
            className="h-10 px-4 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] text-[#3E8805] border border-[#C7EE94] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {speaking ? <Square className="w-4 h-4 text-[#DC2626]" strokeWidth={1.75} /> : <Volume2 className="w-4 h-4" strokeWidth={1.75} />}
            <span>{speaking ? t.stopAudio : t.listenSummary}</span>
          </button>
          {!user ? (
            <button
              type="button"
              onClick={() => demoLogin("u_meera")}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
            >
              Load Meera’s saved plan
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSaveScenario}
              disabled={saving}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={1.75} />
              <span>{saving ? "Saving..." : "Save scenario version"}</span>
            </button>
          )}
        </SectionBanner>

        <ActiveFarmBar onFieldResolved={handleFieldResolved} />

        {loadingPlan && (
          <div className="dash-card p-4 text-[13px] text-[#5C728A]">
            Loading budget plan for {activeField?.name ?? "selected farm"}...
          </div>
        )}

        {needsRefresh && (
          <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B] px-4 py-3 text-[13px] text-[#92400E]">
            Field details (area, crop, season, or water) changed since this plan was saved. Review your assumptions and click Save to refresh.
          </div>
        )}

        {/* Highlight Banner when an owner accepts a rental */}
        {lastRentalNotice && (
          <div className="dash-card border-[#C7EE94] bg-[#ECFAD9] p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#4EA808] shrink-0" strokeWidth={1.75} />
            <p className="text-[14px] font-semibold text-[#062756]">{lastRentalNotice}</p>
          </div>
        )}

        {savedMsg && (
          <div className="dash-card border-[#CBE6DC] bg-[#E0F2EF] px-4 py-3 text-[13px] font-semibold text-[#007A6E]">
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Editable Harvest & Cost Lines */}
          <div data-guidance-section="budget_planner" data-guidance-id="budget_plan_form" className="lg:col-span-6 dash-card p-5 sm:p-6 space-y-5">
            <h2 className="text-[18px] font-bold text-[#062756]">
              Harvest &amp; expense assumptions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Area (acres)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[15px] font-mono-figures text-right text-[#062756]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Saleable harvest (q)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={yieldQuintals}
                  onChange={(e) => setYieldQuintals(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[15px] font-mono-figures text-right text-[#062756]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Expected price (₹/q)</label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={priceRupees}
                  onChange={(e) => setPriceRupees(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[15px] font-mono-figures text-right text-[#062756]"
                />
              </div>
            </div>

            <div className="border-t border-[#DCE7E1] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#062756]">Cost lines (₹)</h3>
                <span className="text-[12px] text-[#5C728A]">Only checked costs count in profit</span>
              </div>

              <div className="rounded-xl border border-[#CBE6DC] bg-[#F7FBF9] p-3 space-y-3">
                <p className="text-[13px] font-semibold text-[#062756]">Add a farm expense</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    aria-label="Expense name"
                    value={expenseLabel}
                    onChange={(event) => setExpenseLabel(event.target.value)}
                    placeholder="e.g. Tractor hire, diesel, harvesting"
                    className="h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                  <input
                    aria-label="Expense amount in rupees"
                    type="number"
                    min="0"
                    step="50"
                    value={expenseAmount}
                    onChange={(event) => setExpenseAmount(event.target.value)}
                    placeholder="Amount (₹)"
                    className="h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                  <select
                    aria-label="Expense category"
                    value={expenseCategory}
                    onChange={(event) => setExpenseCategory(event.target.value as CostLine["category"])}
                    className="h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                  >
                    <option value="equipment_estimate">Equipment hire estimate</option>
                    <option value="seed">Seeds</option>
                    <option value="labour">Labour</option>
                    <option value="inputs">Fertiliser / pesticides / inputs</option>
                    <option value="irrigation">Irrigation</option>
                    <option value="transport">Transport</option>
                    <option value="other">Other expense</option>
                  </select>
                  {expenseCategory === "equipment_estimate" && (
                    <select
                      aria-label="Equipment type"
                      value={equipmentCategory}
                      onChange={(event) => setEquipmentCategory(event.target.value as NonNullable<CostLine["equipmentCategory"]>)}
                      className="h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                    >
                      <option value="tractor">Tractor</option>
                      <option value="pump">Water pump</option>
                      <option value="pipes">Irrigation pipes</option>
                      <option value="generator">Generator</option>
                    </select>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-[12px] text-[#45617B]">
                    <input type="checkbox" checked={expenseIsActual} onChange={(event) => setExpenseIsActual(event.target.checked)} className="accent-[#007A6E]" />
                    Already paid (actual expense)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddExpense}
                    disabled={!expenseLabel.trim() || !expenseAmount || !Number.isFinite(Number(expenseAmount)) || Number(expenseAmount) < 0}
                    className="h-9 px-3 rounded-lg bg-[#007A6E] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" /> Add expense
                  </button>
                </div>
              </div>

              <p className="text-[12px] text-[#8A5A13] bg-[#FFF8E8] border border-[#F4E2B8] rounded-lg px-3 py-2">
                Profit is only as complete as the costs entered. Add tractor hire, fuel, spraying, harvesting and any other costs that apply to your farm.
              </p>

              {costLines.map((line) => (
                <React.Fragment key={line.id}>
                <div
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                    line.category === "equipment_rental"
                      ? "bg-[#ECFAD9]/60 border-[#C7EE94]"
                      : "bg-[#F4F8F6] border-[#DCE7E1]"
                  }`}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={line.active}
                      onChange={() => handleToggleLine(line.id)}
                      className="w-4 h-4 accent-[#007A6E]"
                    />
                    <span className="min-w-0">
                      <span className={`block text-[13px] font-medium truncate ${line.active ? "text-[#062756]" : "text-[#5C728A] line-through"}`}>
                        {line.label}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wide text-[#6D8296]">{line.isActual || line.category === "equipment_rental" ? "Actual cost" : "Estimate"}</span>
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
                      className="w-28 h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[14px] font-mono-figures text-right text-[#062756] disabled:opacity-75"
                    />
                    {line.id.startsWith("manual_") && (
                      <button type="button" aria-label={`Remove ${line.label}`} onClick={() => handleRemoveExpense(line.id)} className="p-2 text-[#71849A] hover:text-[#DC2626]">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {line.category === "equipment_estimate" && line.active && (
                  <div className="-mt-2 mb-1 pl-7">
                    {planId ? (
                      <Link
                        href={`/rentals?category=${encodeURIComponent(line.equipmentCategory ?? "all")}&planId=${encodeURIComponent(planId)}&replaceLineId=${encodeURIComponent(line.id)}`}
                        className="text-[12px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-1"
                      >
                        Find {line.equipmentCategory ?? "equipment"} and replace this estimate <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="text-[11px] text-[#71849A]">Save this plan to link a rental booking to this estimate.</span>
                    )}
                  </div>
                )}
                </React.Fragment>
              ))}

              <div className="pt-2 space-y-1">
                <div className="flex items-center justify-between text-[15px] font-bold text-[#062756]">
                  <span>Total active costs</span>
                  <span className="font-mono-figures text-[18px] text-[#007A6E]">{formatINR(scenarios.base.totalCostPaise)}</span>
                </div>
                <div className="flex items-center justify-between text-[12px] text-[#5C728A]">
                  <span>Actual: {formatINR(scenarios.base.actualCostPaise)} · Projected: {formatINR(scenarios.base.projectedCostPaise)}</span>
                  <span>Break-even yield: {scenarios.base.breakEvenQuintals != null ? `${scenarios.base.breakEvenQuintals} q` : "—"}</span>
                </div>
              </div>
            </div>

            <Link
              href={`/rentals${planId ? `?planId=${encodeURIComponent(planId)}` : ""}`}
              className="w-full h-10 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Tractor className="w-4 h-4 text-[#86EFAC]" strokeWidth={1.75} />
              <span>Browse equipment rentals</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Right: 4-Scenario Comparison Ledger */}
          <div className="lg:col-span-6 space-y-5">
            <div className="dash-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#062756] text-white">
                <h2 className="text-[16px] font-bold">
                  Four-scenario risk table
                </h2>
                <p className="text-[12px] text-[#CBE6DC]">
                  Losses are stated in words as well as colour. 1 quintal = 100 kg.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE7E1] bg-[#EEF5F2] text-[11px] font-bold uppercase tracking-wider text-[#062756]">
                      <th className="py-2.5 px-5">Scenario</th>
                      <th className="py-2.5 px-3 text-right">Revenue</th>
                      <th className="py-2.5 px-3 text-right">Break-even / q</th>
                      <th className="py-2.5 px-5 text-right">Net result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE7E1] text-[14px]">
                    {[
                      { label: "Base plan", data: scenarios.base },
                      { label: "Price falls 20%", data: scenarios.priceDrop20 },
                      { label: "Harvest falls 20%", data: scenarios.yieldDrop20 },
                      { label: "Both fall 20%", data: scenarios.bothDrop20 },
                    ].map((row) => (
                      <tr key={row.label} className="hover:bg-[#F7FBF9]">
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-[#062756]">{row.label}</p>
                          <p className="text-[11px] font-mono-figures text-[#5C728A]">
                            {row.data.saleableQuintals} q × {formatINR(row.data.pricePerQuintalPaise)}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-figures text-[#334E68]">
                          {formatINR(row.data.revenuePaise)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-figures text-[#334E68]">
                          {row.data.breakEvenPerQuintalPaise !== null
                            ? formatINR(row.data.breakEvenPerQuintalPaise)
                            : "Cannot cover"}
                        </td>
                        <td
                          className={`py-3.5 px-5 text-right font-mono-figures font-semibold ${
                            row.data.isLoss ? "text-[#DC2626]" : "text-[#4EA808]"
                          }`}
                        >
                          {formatINR(Math.abs(row.data.netPaise))}{" "}
                          <span className="text-[12px] font-sans">
                            {row.data.isLoss ? "loss" : "profit"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-4 bg-[#EEF5F2] border-t border-[#DCE7E1] text-[13px] text-[#334E68] space-y-1">
                <p>
                  Base net per acre:{" "}
                  <span className="font-mono-figures font-bold text-[#062756]">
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
