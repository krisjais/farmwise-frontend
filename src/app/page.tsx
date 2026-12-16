"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Droplets,
  Globe,
  MapPin,
  Scale,
  ShieldCheck,
  Sprout,
  Tractor,
  TrendingUp,
  AlertTriangle,
  LogIn,
  LayoutDashboard,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { FarmWisePet } from "@/components/FarmWisePet";
import {
  acresToHectares,
  evaluateRentalEligibility,
  formatINR,
  generateFourScenarios,
  type BenchmarkQuote,
  type CostLine,
  type LocaleCode,
} from "@/domain";

const SAMPLE_QUOTES: BenchmarkQuote[] = [
  { id: "q1", supplierName: "Supplier 1", isOwnerSelfQuote: false, totalPaise: 45000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
  { id: "q2", supplierName: "Supplier 2", isOwnerSelfQuote: false, totalPaise: 50000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
  { id: "q3", supplierName: "Supplier 3", isOwnerSelfQuote: false, totalPaise: 55000, observedAt: "2026-12-08T10:00:00Z", verifiedByReviewer: true },
];

const SHOWCASE_RENTALS = [
  {
    id: "pipes",
    title: "100m HDPE Irrigation Pipe Set",
    village: "Phulambri, Chhatrapati Sambhajinagar",
    image: "/images/equip-pipes.svg",
    total: "₹300 / day",
    median: "₹500",
    saving: "Save 40%",
    accent: "bg-[#57B809]",
  },
  {
    id: "pump",
    title: "5 HP Portable Diesel Water Pump",
    village: "Wadod Bazar, Chhatrapati Sambhajinagar",
    image: "/images/equip_pump.jpg",
    total: "₹550 / day",
    median: "₹750",
    saving: "Save 27%",
    accent: "bg-[#007A6E]",
  },
  {
    id: "tractor",
    title: "35 HP Tractor + 5ft Rotavator",
    village: "Lasur Station, Chhatrapati Sambhajinagar",
    image: "/images/equip-tractor.svg",
    total: "₹1,800 / day",
    median: "₹2,200",
    saving: "Save 18%",
    accent: "bg-[#062756]",
  },
];

export default function LandingPage() {
  const { user, locale, setLocale } = useFarmWise();
  const [verifiedMode, setVerifiedMode] = useState(true);

  const deliveryPaise = verifiedMode ? 5000 : 30000;

  const rentalCheck = useMemo(
    () =>
      evaluateRentalEligibility(
        {
          baseRatePaise: 25000,
          chargeableUnits: 1,
          deliveryPaise,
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
      ),
    [deliveryPaise]
  );

  const scenarios = useMemo(() => {
    const pipeCostPaise = rentalCheck.eligible ? rentalCheck.totalPaise : 55000;
    const costLines: CostLine[] = [
      { id: "other", category: "inputs", label: "Seed, labour, inputs & transport", amountPaise: 2970000, active: true },
      { id: "pipe", category: "equipment_rental", label: "Pipe hire", amountPaise: pipeCostPaise, active: true },
    ];
    return generateFourScenarios({
      areaAcres: 2,
      areaHectares: acresToHectares(2),
      expectedSaleableQuintals: 20,
      expectedPricePerQuintalPaise: 200000,
      costLines,
    });
  }, [rentalCheck]);

  return (
    <div className="min-h-screen bg-[#F4F8F6] text-[#062756]">
      {/* Sticky Minimal Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#DCE7E1]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/farmwise-logo.png"
              alt="FarmWise logo"
              width={28}
              height={28}
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="text-[19px] font-bold tracking-tight text-[#062756]">FarmWise</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[14px] font-semibold text-[#334E68]">
            <a href="#features" className="hover:text-[#007A6E] transition-colors">
              Field Evidence
            </a>
            <a href="#equipment" className="hover:text-[#007A6E] transition-colors">
              Equipment Rentals
            </a>
            <a href="#workflow" className="hover:text-[#007A6E] transition-colors">
              How It Works
            </a>
            <Link href="/dashboard" className="hover:text-[#007A6E] transition-colors">
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center relative">
              <Globe className="w-3.5 h-3.5 text-[#007A6E] absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                className="h-9 pl-7 pr-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] font-semibold text-[#062756] cursor-pointer"
              >
                <option value="en-IN">EN</option>
                <option value="hi-IN">हिन्दी</option>
                <option value="mr-IN">मराठी</option>
              </select>
            </div>

            {user ? (
              <Link
                href={user.roles.includes("admin") ? "/admin" : "/dashboard"}
                className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Open Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="h-9 px-3.5 rounded-lg border border-[#DCE7E1] bg-white hover:bg-[#F4F8F6] text-[13px] font-semibold text-[#062756] inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#007A6E]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION — Strictly ZERO images; pure interactive typography, geometric grid & live UI simulator */}
      <section className="relative overflow-hidden border-b border-[#DCE7E1] bg-gradient-to-br from-white via-[#F4FAF7] to-[#E6F4EC]">
        {/* Architectural CSS Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(6,39,86,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,39,86,0.045) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        {/* Ambient Brand Color Glows (Navy, Teal, Leaf Green) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-[420px] h-[420px] rounded-full bg-[#57B809]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-[380px] h-[380px] rounded-full bg-[#007A6E]/14 blur-3xl"
        />

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headline, Copy, CTAs, Proof Metrics */}
          <div className="lg:col-span-6 space-y-6 fw-enter">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE7E1] shadow-2xs text-[12px] font-semibold text-[#062756]">
              <span className="w-2 h-2 rounded-full bg-[#57B809] animate-pulse" />
              <span>Chhatrapati Sambhajinagar Pilot · English · हिन्दी · मराठी</span>
            </div>

            <h1 className="text-[36px] sm:text-[48px] lg:text-[52px] font-bold tracking-tight text-[#062756] leading-[1.08]">
              Plan every season with{" "}
              <span className="bg-gradient-to-r from-[#007A6E] to-[#57B809] bg-clip-text text-transparent">
                verified field evidence
              </span>{" "}
              &amp; fair rentals.
            </h1>

            <p className="text-[16px] sm:text-[17px] text-[#334E68] leading-relaxed max-w-xl">
              Compare Kharif and Rabi crops against real water, drainage, and Soil Health Card limits—stress-test your
              break-even price across four scenarios, and book nearby equipment below local market rates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className="h-12 px-6 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-[15px] font-semibold inline-flex items-center gap-2 shadow-sm shadow-[#007A6E]/25 transition-all"
              >
                <span>Open Live Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/login?mode=signup"
                className="h-12 px-6 rounded-xl bg-[#062756] hover:bg-[#0B3570] text-white text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Create Free Account</span>
              </Link>

              <Link
                href="/login?portal=admin"
                className="h-12 px-4 rounded-xl bg-white hover:bg-[#E2F4CE] border border-[#DCE7E1] text-[#062756] text-[14px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#4EA808]" />
                <span>Admin Portal</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DCE7E1]">
              <div>
                <p className="font-mono-figures text-[22px] font-bold text-[#062756]">4 Modes</p>
                <p className="text-[12px] text-[#5C728A]">Base &amp; -20% risk checks</p>
              </div>
              <div>
                <p className="font-mono-figures text-[22px] font-bold text-[#007A6E]">3+ Quotes</p>
                <p className="text-[12px] text-[#5C728A]">Verified rental median</p>
              </div>
              <div>
                <p className="font-mono-figures text-[22px] font-bold text-[#4EA808]">250 m</p>
                <p className="text-[12px] text-[#5C728A]">SoilGrids vs. lab reports</p>
              </div>
            </div>
          </div>

          {/* Right Column: Eye-Catching Interactive Live Season & Rental Simulator (NO IMAGES) */}
          <div className="lg:col-span-6 relative fw-enter-right">
            {/* Floating Top-Right Profit Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#ECFAD9] border border-[#C7EE94] shadow-md absolute -top-4 -right-2 z-20 fw-float-slow">
              <TrendingUp className="w-4 h-4 text-[#4EA808]" />
              <span className="text-[12px] font-bold text-[#062756]">
                Base Net: <span className="font-mono-figures text-[#4EA808]">{formatINR(scenarios.base.netPaise)}</span>
              </span>
            </div>

            {/* Floating Bottom-Left Soil Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#062756] text-white shadow-lg absolute -bottom-4 left-4 z-20">
              <Droplets className="w-4 h-4 text-[#86EFAC]" />
              <span className="text-[12px] font-semibold">
                Soil pH 7.0 · Map &amp; Lab Separated
              </span>
            </div>

            {/* Main Interactive Preview Card */}
            <div className="dash-card overflow-hidden border-[#C9DED4] shadow-[0_24px_60px_-20px_rgba(6,39,86,0.22)]">
              <div className="bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#4EA808] px-5 py-3.5 text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#86EFAC]" />
                  <span className="text-[13px] font-bold tracking-tight">
                    Interactive 2-Acre Season Preview (Kharif Rice)
                  </span>
                </div>
                <span className="text-[11px] font-mono-figures px-2 py-0.5 rounded-full bg-white/15">
                  Live Domain Engine
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5 bg-white">
                {/* Interactive Rental Fee Toggle */}
                <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#062756]">
                      Test Hidden-Fee Rental Guard (100m Pipe Hire)
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        rentalCheck.eligible
                          ? "bg-[#ECFAD9] text-[#4EA808]"
                          : "bg-[#FEE2E2] text-[#DC2626]"
                      }`}
                    >
                      {rentalCheck.eligible ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Published (Save {rentalCheck.savingPct}%)
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3 h-3" /> Held (&gt; ₹500 median)
                        </>
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVerifiedMode(true)}
                      className={`h-9 px-3 rounded-lg text-[12px] font-semibold border transition-all cursor-pointer ${
                        verifiedMode
                          ? "bg-[#007A6E] text-white border-[#007A6E] shadow-xs"
                          : "bg-white text-[#334E68] border-[#DCE7E1] hover:bg-[#ECF7F2]"
                      }`}
                    >
                      ₹250 + ₹50 delivery = ₹300
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerifiedMode(false)}
                      className={`h-9 px-3 rounded-lg text-[12px] font-semibold border transition-all cursor-pointer ${
                        !verifiedMode
                          ? "bg-[#062756] text-white border-[#062756] shadow-xs"
                          : "bg-white text-[#334E68] border-[#DCE7E1] hover:bg-[#ECF7F2]"
                      }`}
                    >
                      ₹250 + ₹300 delivery = ₹550
                    </button>
                  </div>
                </div>

                {/* Live 4-Scenario Metric Bars */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-[#062756]">4-Scenario Net Profit &amp; Break-Even</span>
                    <span className="font-mono-figures text-[#007A6E] font-semibold">
                      Break-even: {formatINR(scenarios.base.breakEvenPerQuintalPaise ?? 0)}/qtl
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Base Plan", data: scenarios.base, tone: "border-[#57B809]/40 bg-[#F7FCF2]" },
                      { label: "Price -20%", data: scenarios.priceDrop20, tone: "border-[#DCE7E1] bg-[#F4F8F6]" },
                      { label: "Yield -20%", data: scenarios.yieldDrop20, tone: "border-[#DCE7E1] bg-[#F4F8F6]" },
                      { label: "Both -20%", data: scenarios.bothDrop20, tone: "border-[#FECACA] bg-[#FEF2F2]" },
                    ].map((sc) => (
                      <div key={sc.label} className={`rounded-xl border p-3 ${sc.tone}`}>
                        <p className="text-[11px] font-semibold text-[#5C728A]">{sc.label}</p>
                        <p
                          className={`font-mono-figures text-[17px] font-bold mt-0.5 ${
                            sc.data.isLoss ? "text-[#DC2626]" : "text-[#062756]"
                          }`}
                        >
                          {sc.data.isLoss ? "-" : "+"}
                          {formatINR(Math.abs(sc.data.netPaise))}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#DCE7E1] flex items-center justify-between text-[12px]">
                  <span className="text-[#5C728A]">Total Active Cost: <strong className="font-mono-figures text-[#062756]">{formatINR(scenarios.base.totalCostPaise)}</strong></span>
                  <Link href="/budget" className="font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-1">
                    Customize budget <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FIELD EVIDENCE & CORE CAPABILITIES (Uses /images/hero-field.jpg here!) */}
      <section id="features" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#E6ECF5] text-[#062756] text-[12px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#57B809]" />
            Built for transparent decisions
          </span>
          <h2 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#062756]">
            Every recommendation starts with your real field constraints
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Real Field Photograph Card (NOT in Hero — placed in Section 2!) */}
          <div className="lg:col-span-5 dash-card overflow-hidden flex flex-col">
            <div className="relative h-64 sm:h-72 overflow-hidden">
              <img
                src="/images/hero-field.jpg"
                alt="Irrigated agricultural field in Chhatrapati Sambhajinagar pilot"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#062756]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#86EFAC] uppercase tracking-wider">
                    Phulambri Pilot Plot
                  </p>
                  <p className="text-[16px] font-bold">South Bund · 2.0 Acres (0.8094 ha)</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xs text-[11px] font-mono-figures">
                  LGD 548101
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4 bg-white">
              <p className="text-[14px] text-[#334E68] leading-relaxed">
                GPS sets your location—it never guesses soil chemistry. FarmWise keeps 250 m SoilGrids baseline estimates
                separate from Soil Health Card lab readings so crop checks stay honest.
              </p>
              <Link
                href="/farm"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#007A6E] hover:underline"
              >
                <span>Inspect field &amp; soil profile</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3 Feature Cards in Navy, Teal, and Leaf Green */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Link href="/compare" className="dash-card dash-card-interactive overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#062756]" />
              <div className="p-5 space-y-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#E6ECF5] text-[#062756] flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">Constraint-First Crop Fit</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Compare Paddy, Kharif Onion, and Soybean side-by-side. Limiting water or drainage conditions always appear
                  first, paired with 7-day weather and mandi rates.
                </p>
              </div>
            </Link>

            <Link href="/budget" className="dash-card dash-card-interactive overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#007A6E]" />
              <div className="p-5 space-y-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">4-Scenario Break-Even Sheet</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Edit seed, labour, fertiliser, and transport lines. Confirmed equipment rentals automatically replace
                  estimated costs without double-counting.
                </p>
              </div>
            </Link>

            <Link href="/rentals" className="dash-card dash-card-interactive overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#57B809]" />
              <div className="p-5 space-y-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#ECFAD9] text-[#4EA808] flex items-center justify-center">
                  <Tractor className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">No-Hidden-Fee Rentals</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Every listing includes hire, delivery, fuel, and operator costs—and is published only when strictly cheaper
                  than 3+ verified local supplier quotes.
                </p>
              </div>
            </Link>

            <Link href="/admin" className="dash-card dash-card-interactive overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]" />
              <div className="p-5 space-y-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5F2] text-[#007A6E] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">Reviewer &amp; Admin Oversight</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Monitor live API, MongoDB replica set, and background worker health, moderate held listings, and inspect
                  immutable audit logs.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 3: VERIFIED EQUIPMENT SHOWCASE (Uses equipment images!) */}
      <section id="equipment" className="bg-white border-y border-[#DCE7E1] py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#ECFAD9] text-[#4EA808] text-[12px] font-bold">
                Verified Local Benchmarks
              </span>
              <h2 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#062756]">
                Community equipment below market rates
              </h2>
            </div>

            <Link
              href="/rentals"
              className="h-10 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <span>Browse all rentals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHOWCASE_RENTALS.map((item) => (
              <Link
                key={item.id}
                href="/rentals"
                className="dash-card dash-card-interactive overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EEF5F2] border-b border-[#DCE7E1] relative overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full ${item.accent} text-white text-[11px] font-bold`}
                  >
                    {item.saving}
                  </span>
                </div>
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-medium text-[#007A6E] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.village}</span>
                    </p>
                    <h3 className="text-[17px] font-bold text-[#062756] mt-1">{item.title}</h3>
                  </div>

                  <div className="pt-3 border-t border-[#DCE7E1] flex items-baseline justify-between">
                    <span className="font-mono-figures text-[20px] font-bold text-[#062756]">{item.total}</span>
                    <span className="text-[12px] text-[#5C728A]">
                      Median: <span className="line-through font-mono-figures">{item.median}</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: 3-STEP WORKFLOW + CLOSING CTA */}
      <section id="workflow" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              title: "Map Field & Soil Evidence",
              desc: "Pin your plot or select your village from LGD, then record Soil Health Card readings separately from map estimates.",
              color: "border-t-[#062756]",
              badge: "bg-[#E6ECF5] text-[#062756]",
            },
            {
              step: "02",
              title: "Compare Crops & Stress-Test",
              desc: "Inspect water & drainage suitability first and calculate break-even prices under -20% yield and price drops.",
              color: "border-t-[#007A6E]",
              badge: "bg-[#E0F2EF] text-[#007A6E]",
            },
            {
              step: "03",
              title: "Rent Verified Local Gear",
              desc: "Request transparent equipment bookings that automatically replace estimated costs in your saved season budget.",
              color: "border-t-[#57B809]",
              badge: "bg-[#ECFAD9] text-[#4EA808]",
            },
          ].map((item) => (
            <div key={item.step} className={`dash-card p-6 border-t-4 ${item.color} space-y-3`}>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-figures font-bold ${item.badge}`}>
                STEP {item.step}
              </span>
              <h3 className="text-[18px] font-bold text-[#062756]">{item.title}</h3>
              <p className="text-[13px] text-[#334E68] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Closing Gradient CTA */}
        <div className="rounded-[24px] bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#4EA808] p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-[26px] sm:text-[32px] font-bold tracking-tight leading-tight">
              Ready to plan your next season with FarmWise?
            </h2>
            <p className="text-[14px] text-[#E0F2EF]">
              Create a farmer or equipment owner account in seconds, or explore the live pilot dashboard right away.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login?mode=signup"
              className="h-11 px-5 rounded-xl bg-white text-[#062756] hover:bg-[#ECFAD9] text-[14px] font-bold inline-flex items-center gap-2 transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="h-11 px-5 rounded-xl bg-[#062756]/60 hover:bg-[#062756] border border-white/25 text-white text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DCE7E1] bg-white py-6 px-4 sm:px-6">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#5C728A]">
          <p className="font-semibold text-[#062756]">
            FarmWise · Field evidence, season budgets &amp; verified community rentals
          </p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-[#007A6E]">Dashboard</Link>
            <Link href="/login" className="hover:text-[#007A6E]">Sign In</Link>
            <Link href="/login?portal=admin" className="hover:text-[#007A6E]">Admin</Link>
          </div>
        </div>
      </footer>

      <FarmWisePet />
    </div>
  );
}
