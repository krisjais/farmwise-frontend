"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CloudRain, FlaskConical, Scale, ShieldCheck, Sprout } from "lucide-react";
import { PublicSiteShell } from "@/components/PublicSiteShell";

export default function EvidencePage() {
  return (
    <PublicSiteShell>
      {/* Header Banner */}
      <section className="border-b border-[#DCE7E1] bg-gradient-to-br from-white via-[#F4FAF7] to-[#E6F4EC] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6ECF5] text-[#062756] text-[12px] font-semibold">
            <FlaskConical className="w-3.5 h-3.5 text-[#007A6E]" />
            Field Evidence &amp; Crop Suitability
          </span>
          <h1 className="text-[32px] sm:text-[44px] font-bold tracking-tight text-[#062756] leading-[1.1] max-w-3xl">
            Every recommendation starts with your real field constraints
          </h1>
          <p className="text-[16px] text-[#334E68] max-w-2xl leading-relaxed">
            GPS sets your location—it never guesses soil chemistry. FarmWise keeps 250 m SoilGrids baseline estimates
            strictly separate from Soil Health Card lab readings so crop checks stay honest.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Pilot Plot Photograph */}
          <div className="lg:col-span-5 dash-card overflow-hidden flex flex-col">
            <div className="relative h-72 overflow-hidden">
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
                <span className="px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-mono-figures">
                  LGD 548101
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-4 bg-white">
              <div className="space-y-2">
                <h2 className="text-[18px] font-bold text-[#062756]">Two reproducible soil checks</h2>
                <p className="text-[14px] text-[#334E68] leading-relaxed">
                  At <strong>75.30°E, 19.95°N</strong>, ISRIC SoilGrids returns <span className="font-mono-figures font-semibold">7.0 pH</span> (0–5 cm, 250 m).
                  At <strong>75.34°E, 19.88°N</strong>, NoData (<span className="font-mono-figures">-32768</span>) returns <span className="font-mono-figures font-semibold">null</span> and prompts a lab test instead of guessing.
                </p>
              </div>
              <Link
                href="/farm"
                className="h-10 px-4 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors self-start"
              >
                <span>Open My Farm &amp; Soil</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 4 Evidence Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="dash-card overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#062756]" />
              <div className="p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6ECF5] text-[#062756] flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">Constraint-First Crop Fit</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Compare Paddy, Kharif Onion, and Soybean side-by-side. Limiting water or drainage conditions always appear first, and high mandi prices never hide a field risk.
                </p>
              </div>
            </div>

            <div className="dash-card overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#007A6E]" />
              <div className="p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center">
                  <CloudRain className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">7-Day Weather &amp; Mandi Context</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Open-Meteo 7-day forecasts and dated APMC mandi modal ranges sit right beside your crop rules, with honest live/cached/sample labels.
                </p>
              </div>
            </div>

            <div className="dash-card overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-[#57B809]" />
              <div className="p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#ECFAD9] text-[#4EA808] flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">4-Scenario Break-Even Sheet</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Stress-test base harvest against a 20% price drop, 20% yield drop, or both together—with explicit profit/loss wording and per-quintal break-even.
                </p>
              </div>
            </div>

            <div className="dash-card overflow-hidden flex flex-col">
              <div className="h-1 w-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]" />
              <div className="p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5F2] text-[#007A6E] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#062756]">Reviewer-Approved Rules</h3>
                <p className="text-[13px] text-[#334E68] leading-relaxed">
                  Every crop rule carries its source, reviewer, and validity date. Missing inputs return clear next questions rather than invented scores.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA Strip */}
        <div className="dash-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[18px] font-bold text-[#062756]">Ready to test crops on your own field?</h3>
              <p className="text-[13px] text-[#5C728A]">Compare Rice, Onion, and Soybean with live water &amp; drainage toggles.</p>
            </div>
          </div>
          <Link
            href="/compare"
            className="h-11 px-5 rounded-xl bg-[#062756] hover:bg-[#0B3570] text-white text-[14px] font-semibold inline-flex items-center gap-2 shrink-0 transition-colors"
          >
            <span>Compare Crops Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicSiteShell>
  );
}
