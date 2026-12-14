"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, CheckCircle2, AlertTriangle, Volume2, Square } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { speakText, stopSpeaking } from "@/lib/i18n";
import {
  acresToHectares,
  evaluateRentalEligibility,
  formatINR,
  generateFourScenarios,
  type BenchmarkQuote,
  type CostLine,
} from "@/domain";

const VILLAGES = [
  { code: "548101", label: "Phulambri, Phulambri Taluka" },
  { code: "548102", label: "Wadod Bazar, Phulambri Taluka" },
  { code: "548201", label: "Pimpri Raja, Aurangabad Taluka" },
  { code: "548301", label: "Pimpri Raja, Paithan Taluka" },
  { code: "548401", label: "Lasur Station, Gangapur Taluka" },
  { code: "548501", label: "Karmad, Aurangabad Taluka" },
];

const SAMPLE_QUOTES: BenchmarkQuote[] = [
  { id: "q1", supplierName: "Supplier 1", isOwnerSelfQuote: false, totalPaise: 45000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
  { id: "q2", supplierName: "Supplier 2", isOwnerSelfQuote: false, totalPaise: 50000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
  { id: "q3", supplierName: "Supplier 3", isOwnerSelfQuote: false, totalPaise: 55000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
];

export default function HomePage() {
  const { t, locale, selectedVillageCode, setSelectedVillageCode } = useFarmWise();

  // Interactive below-the-fold example state
  const [deliveryRupees, setDeliveryRupees] = useState(50);
  const [pricePerQuintal, setPricePerQuintal] = useState(2000);
  const [yieldQuintals, setYieldQuintals] = useState(20);
  const [speaking, setSpeaking] = useState(false);

  const rentalCheck = useMemo(() => {
    return evaluateRentalEligibility(
      {
        baseRatePaise: 25000,
        chargeableUnits: 1,
        deliveryPaise: deliveryRupees * 100,
        returnPaise: 0,
        fuelPaise: 0,
        operatorPaise: 0,
        mandatoryFeesPaise: 0,
        applicableTaxesPaise: 0,
        refundableDepositPaise: 50000,
        allCostsKnown: true,
      },
      SAMPLE_QUOTES,
      { now: new Date("2026-12-10T10:00:00Z") }
    );
  }, [deliveryRupees]);

  const budgetScenarios = useMemo(() => {
    const pipeCostPaise = rentalCheck.eligible ? rentalCheck.totalPaise : 50000;
    const costLines: CostLine[] = [
      { id: "other", category: "inputs", label: "Seed, labour, inputs & transport", amountPaise: 2970000, active: true },
      {
        id: "pipe",
        category: rentalCheck.eligible ? "equipment_rental" : "equipment_estimate",
        label: rentalCheck.eligible ? "Confirmed 100m pipe rental" : "Local pipe hire (estimate)",
        amountPaise: pipeCostPaise,
        active: true,
      },
    ];
    return generateFourScenarios({
      areaAcres: 2,
      areaHectares: acresToHectares(2),
      expectedSaleableQuintals: yieldQuintals,
      expectedPricePerQuintalPaise: pricePerQuintal * 100,
      costLines,
    });
  }, [rentalCheck, pricePerQuintal, yieldQuintals]);

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const base = budgetScenarios.base;
    const summary =
      locale === "hi-IN"
        ? `दो एकड़ धान की योजना में कुल खर्च ${Math.round(base.totalCostPaise / 100)} रुपये है। संभावित ${base.isLoss ? "नुकसान" : "मुनाफा"} ${Math.abs(Math.round(base.netPaise / 100))} रुपये है।`
        : locale === "mr-IN"
          ? `दोन एकर भात नियोजनात एकूण खर्च ${Math.round(base.totalCostPaise / 100)} रुपये आहे. अंदाजे ${base.isLoss ? "तोटा" : "नफा"} ${Math.abs(Math.round(base.netPaise / 100))} रुपये आहे.`
          : `On 2 acres, total cost is ${formatINR(base.totalCostPaise)}. Expected ${base.isLoss ? "loss" : "profit"} is ${formatINR(Math.abs(base.netPaise))}.`;
    setSpeaking(true);
    speakText(summary, locale, () => setSpeaking(false));
  };

  return (
    <AppShell>
      {/* Hero Section: Asymmetric Split on Desktop, Action-First on Mobile */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Village selector, headline, supporting copy, 2 actions */}
          <div className="lg:col-span-6 space-y-6 fw-enter">
            <div className="max-w-sm">
              <label htmlFor="hero-village" className="block text-[13px] font-medium text-[#3D5265] mb-1.5">
                {t.villageLabel} (Chhatrapati Sambhajinagar pilot)
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#00665C] absolute left-3 pointer-events-none" strokeWidth={1.5} />
                <select
                  id="hero-village"
                  value={selectedVillageCode}
                  onChange={(e) => setSelectedVillageCode(e.target.value)}
                  className="w-full h-11 pl-9 pr-4 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[16px] text-[#10263B] focus:border-[#00665C]"
                >
                  {VILLAGES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-serif-editorial text-[36px] sm:text-[48px] lg:text-[54px] leading-[1.06] font-medium tracking-[-0.02em] text-[#10263B]">
                {t.heroHeadline}
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#3D5265] max-w-[34rem]">
                {t.heroSupport}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/farm"
                className="h-12 px-6 rounded-[8px] bg-[#00665C] hover:bg-[#00524A] text-[#FFFFFF] text-[16px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>{t.ctaPlanCrop}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/rentals"
                className="h-12 px-6 rounded-[8px] bg-[#EFECE3] hover:bg-[#E5E0D3] border border-[#10263B]/12 text-[#10263B] text-[16px] font-medium inline-flex items-center transition-colors"
              >
                {t.ctaFindEquipment}
              </Link>
            </div>
          </div>

          {/* Right: Documentary Farm Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[16px] overflow-hidden border border-[#10263B]/10 bg-[#EFECE3] aspect-[16/10]">
              <img
                src="/images/hero-field.jpg"
                alt="Smallholder rice and onion farm field with irrigation channel in Maharashtra"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-2.5 text-[13px] text-[#5C6F82]">
              Chhatrapati Sambhajinagar district pilot · Rice, onion and soybean seasonal planning
            </p>
          </div>
        </div>
      </section>

      {/* Below the Fold: Interactive Example (Meera's 2-acre plan & pipe delivery check) */}
      <section className="border-t border-[#10263B]/10 bg-[#FFFFFF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[13px] font-medium text-[#00665C] mb-1">
                Interactive example · 2 acres (0.81 ha) Kharif rice
              </p>
              <h2 className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.15] font-medium text-[#10263B]">
                See how an equipment discount changes your season budget
              </h2>
            </div>
            <button
              type="button"
              onClick={handleListen}
              className="h-10 px-4 rounded-[8px] bg-[#EFECE3] hover:bg-[#E5E0D3] text-[#10263B] text-[14px] font-medium inline-flex items-center gap-2 self-start sm:self-auto transition-colors"
            >
              {speaking ? <Square className="w-4 h-4 text-[#B91C1C]" strokeWidth={1.5} /> : <Volume2 className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />}
              <span>{speaking ? t.stopAudio : t.listenSummary}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive Controls */}
            <div className="lg:col-span-5 rounded-[14px] bg-[#F8F7F1] border border-[#10263B]/10 p-5 sm:p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="demo-delivery" className="text-[15px] font-medium text-[#10263B]">
                    Pipe delivery charge (on top of ₹250 hire)
                  </label>
                  <span className="font-mono-figures text-[16px] font-medium text-[#10263B]">
                    ₹{deliveryRupees}
                  </span>
                </div>
                <input
                  id="demo-delivery"
                  type="range"
                  min={0}
                  max={350}
                  step={50}
                  value={deliveryRupees}
                  onChange={(e) => setDeliveryRupees(Number(e.target.value))}
                  className="w-full accent-[#00665C] cursor-pointer"
                />
                <div className="flex justify-between text-[12px] text-[#5C6F82] mt-1 font-mono-figures">
                  <span>₹0</span>
                  <span>₹50 (qualifies)</span>
                  <span>₹250 (matches ₹500)</span>
                  <span>₹350</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#10263B]/10 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="demo-price" className="text-[15px] font-medium text-[#10263B]">
                      Expected harvest price (per quintal, 100 kg)
                    </label>
                    <span className="font-mono-figures text-[15px] font-medium text-[#10263B]">
                      ₹{pricePerQuintal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <input
                    id="demo-price"
                    type="range"
                    min={1400}
                    max={2600}
                    step={100}
                    value={pricePerQuintal}
                    onChange={(e) => setPricePerQuintal(Number(e.target.value))}
                    className="w-full accent-[#00665C] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="demo-yield" className="text-[15px] font-medium text-[#10263B]">
                      Saleable harvest (quintals)
                    </label>
                    <span className="font-mono-figures text-[15px] font-medium text-[#10263B]">
                      {yieldQuintals} q
                    </span>
                  </div>
                  <input
                    id="demo-yield"
                    type="range"
                    min={12}
                    max={26}
                    step={2}
                    value={yieldQuintals}
                    onChange={(e) => setYieldQuintals(Number(e.target.value))}
                    className="w-full accent-[#00665C] cursor-pointer"
                  />
                </div>
              </div>

              {/* Eligibility verdict box */}
              <div
                className={`rounded-[10px] p-4 border ${
                  rentalCheck.eligible
                    ? "bg-[#E5EFE7] border-[#00665C]/25"
                    : "bg-[#FEF2F2] border-[#B91C1C]/25"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {rentalCheck.eligible ? (
                    <CheckCircle2 className="w-5 h-5 text-[#00665C] shrink-0 mt-0.5" strokeWidth={1.5} />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" strokeWidth={1.5} />
                  )}
                  <div className="text-[14px] leading-[1.45]">
                    <p className="font-medium text-[#10263B]">
                      {rentalCheck.eligible
                        ? `Eligible at ${formatINR(rentalCheck.totalPaise)} — saves ${formatINR(rentalCheck.savingPaise)} (${rentalCheck.savingPct}%)`
                        : `Held from listing (${formatINR(rentalCheck.totalPaise)} total)`}
                    </p>
                    <p className="text-[#3D5265] mt-1">{rentalCheck.explanation}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Receipt-style Budget Ledger */}
            <div className="lg:col-span-7 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 overflow-hidden">
              <div className="px-5 py-4 bg-[#F8F7F1] border-b border-[#10263B]/10 flex items-center justify-between">
                <span className="text-[15px] font-medium text-[#10263B]">
                  Season budget sheet (Base vs. 20% downside)
                </span>
                <span className="text-[13px] text-[#5C6F82] font-mono-figures">
                  Local median: ₹500 (3 quotes)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#10263B]/10 text-[13px] text-[#5C6F82]">
                      <th className="py-3 px-5 font-medium">Scenario</th>
                      <th className="py-3 px-4 font-medium text-right">Harvest</th>
                      <th className="py-3 px-4 font-medium text-right">Price / q</th>
                      <th className="py-3 px-4 font-medium text-right">Total cost</th>
                      <th className="py-3 px-5 font-medium text-right">Net result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#10263B]/8 text-[15px]">
                    {[
                      { label: "Base plan", data: budgetScenarios.base },
                      { label: "Price falls 20%", data: budgetScenarios.priceDrop20 },
                      { label: "Harvest falls 20%", data: budgetScenarios.yieldDrop20 },
                      { label: "Both fall 20%", data: budgetScenarios.bothDrop20 },
                    ].map((row) => (
                      <tr key={row.label} className="hover:bg-[#F8F7F1]/60">
                        <td className="py-3.5 px-5 font-medium text-[#10263B]">{row.label}</td>
                        <td className="py-3.5 px-4 text-right font-mono-figures text-[#3D5265]">
                          {row.data.saleableQuintals} q
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-figures text-[#3D5265]">
                          {formatINR(row.data.pricePerQuintalPaise)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-figures text-[#3D5265]">
                          {formatINR(row.data.totalCostPaise)}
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

              <div className="px-5 py-4 bg-[#F8F7F1] border-t border-[#10263B]/10 flex flex-wrap items-center justify-between gap-3 text-[14px]">
                <div className="text-[#3D5265]">
                  Base break-even:{" "}
                  <span className="font-mono-figures font-medium text-[#10263B]">
                    {budgetScenarios.base.breakEvenPerQuintalPaise !== null
                      ? `${formatINR(budgetScenarios.base.breakEvenPerQuintalPaise)} / quintal`
                      : "N/A"}
                  </span>{" "}
                  · Per acre:{" "}
                  <span className="font-mono-figures font-medium text-[#10263B]">
                    {formatINR(budgetScenarios.base.netPerAcrePaise)}
                  </span>
                </div>
                <Link href="/budget" className="text-[#00665C] font-medium hover:underline">
                  Open full budget sheet
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evidence & Owner Entry Point */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#10263B]/10 p-6">
            <p className="font-mono-figures text-[13px] text-[#00665C] mb-2">01 · Evidence first</p>
            <h3 className="font-serif-editorial text-[20px] font-medium text-[#10263B] mb-2">
              Lab reports stay distinct from map estimates
            </h3>
            <p className="text-[15px] text-[#3D5265]">
              GPS locates your village, not your soil chemistry. Map values are labelled with depth and 250 m scale, and missing values ask for a Soil Health Card instead of guessing.
            </p>
          </div>

          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#10263B]/10 p-6">
            <p className="font-mono-figures text-[13px] text-[#00665C] mb-2">02 · Honest crop rules</p>
            <h3 className="font-serif-editorial text-[20px] font-medium text-[#10263B] mb-2">
              Prices never override water or drainage limits
            </h3>
            <p className="text-[15px] text-[#3D5265]">
              Every crop comparison shows the limiting field condition first. A high mandi price will never hide an irrigation or waterlogging risk.
            </p>
          </div>

          <div className="rounded-[12px] bg-[#E5EFE7] border border-[#00665C]/20 p-6 flex flex-col justify-between">
            <div>
              <p className="font-mono-figures text-[13px] text-[#00665C] mb-2">03 · For equipment owners</p>
              <h3 className="font-serif-editorial text-[20px] font-medium text-[#10263B] mb-2">
                Earn from idle pipes, pumps or tractors
              </h3>
              <p className="text-[15px] text-[#3D5265] mb-4">
                Set your hire and delivery charges clearly. When your total beats the local median, nearby farmers can book and pay you directly.
              </p>
            </div>
            <Link
              href="/owner"
              className="text-[15px] font-medium text-[#00665C] hover:underline inline-flex items-center gap-1.5"
            >
              <span>Open owner workspace</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* Source & Privacy Footer */}
      <footer className="border-t border-[#10263B]/10 bg-[#EFECE3]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 text-[13px] text-[#5C6F82] flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <p className="font-medium text-[#10263B] mb-1">FarmWise · Team Codex (Pilot Prototype)</p>
            <p>
              Sources: LGD village directory, ISRIC SoilGrids 2.0 (250 m), Open-Meteo 7-day forecast, AGMARKNET / OGD mandi extracts. Mandi quotes reflect past arrivals, not guaranteed harvest prices.
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <p>Private field coordinates and soil reports are never published in rental listings.</p>
            <p className="mt-1">Direct farmer-to-owner settlement · No platform wallet</p>
          </div>
        </div>
      </footer>
    </AppShell>
  );
}
