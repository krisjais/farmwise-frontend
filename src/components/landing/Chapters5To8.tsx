"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Compass,
  FlaskConical,
  MapPin,
  Scale,
  Sparkles,
  Sprout,
  Tractor,
} from "lucide-react";

const AI_DEMO_LANGS = {
  "en-IN": {
    label: "English",
    greeting: "Namaste! Here is what your Soil Health Card tells us:",
    body: "Your soil pH is 7.0 (neutral), which suits soybean and paddy well. Available Nitrogen (142 kg/ha) is marked Low on the lab card—nitrogen helps leaves stay green and grow steadily. Phosphorus and Zinc are within range.",
    caution: "Note: Potassium and Boron were not tested on this card. Confirm your irrigation reliability before choosing paddy.",
  },
  "hi-IN": {
    label: "हिन्दी",
    greeting: "नमस्ते! आपकी मृदा स्वास्थ्य कार्ड रिपोर्ट के अनुसार:",
    body: "आपकी मिट्टी का pH 7.0 (सामान्य) है, जो सोयाबीन और धान के लिए उपयुक्त है। रिपोर्ट में उपलब्ध नाइट्रोजन (142 किग्रा/हेक्टेयर) कम बताया गया है—नाइट्रोजन पौधों की पत्तियों और बढ़वार के लिए जरूरी होता है।",
    caution: "ध्यान दें: इस रिपोर्ट में पोटाश और बोरॉन की जांच दर्ज नहीं है। धान चुनने से पहले सिंचाई की उपलब्धता जरूर जांचें।",
  },
  "mr-IN": {
    label: "मराठी",
    greeting: "नमस्कार! तुमच्या मृदा आरोग्य पत्रिकेनुसार माहिती खालीलप्रमाणे:",
    body: "तुमच्या मातीचा सामू (pH) 7.0 (समतोल) आहे, जो सोयाबीन आणि भातासाठी अनुकूल आहे. अहवालात उपलब्ध नत्र (142 किलो/हेक्टर) कमी दर्शवले आहे—नत्र पिकांच्या पानांच्या आणि सुरुवातीच्या वाढीसाठी महत्त्वाचे असते.",
    caution: "टीप: या अहवालात पालाश आणि बोरॉनची नोंद नाही. भात लागवडीपूर्वी पाण्याची शाश्वती नक्की तपासा.",
  },
} as const;

const EQUIPMENT_SHOWCASE = [
  {
    id: "pipes",
    title: "100m HDPE Irrigation Pipe Set",
    category: "Irrigation Equipment",
    price: "₹300 / day",
    median: "Local median ₹500",
    location: "Phulambri, Chhatrapati Sambhajinagar",
    availability: "Available today",
    image: "/images/equip-pipes.svg",
  },
  {
    id: "pump",
    title: "5 HP Portable Diesel Water Pump",
    category: "Water Pumps",
    price: "₹550 / day",
    median: "Local median ₹750",
    location: "Wadod Bazar, Chhatrapati Sambhajinagar",
    availability: "Available today",
    image: "/images/equip_pump.jpg",
  },
  {
    id: "tractor",
    title: "35 HP Tractor + 5ft Rotavator",
    category: "Tractors & Harvesting",
    price: "₹1,800 / day",
    median: "Local median ₹2,200",
    location: "Lasur Station, Chhatrapati Sambhajinagar",
    availability: "Check calendar",
    image: "/images/equip-tractor.svg",
  },
];

export function Chapters5To8() {
  const [aiLang, setAiLang] = useState<keyof typeof AI_DEMO_LANGS>("en-IN");
  const demo = AI_DEMO_LANGS[aiLang];

  return (
    <>
      {/* CHAPTER 05 — FARMWISE AI */}
      <section id="chapter-05" className="py-20 sm:py-24 bg-[#10251C] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
                Chapter 05 · Farmwise AI
              </span>
              <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
                Complex science. Simple answers.
              </h2>
              <p className="text-[15px] text-[#F5F3E8]/80">
                Upload a Soil Health Card or laboratory report and read it in English, Hindi, Hinglish, or Marathi—without invented numbers.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-white/8 rounded-xl p-1 self-start md:self-auto">
              {(Object.keys(AI_DEMO_LANGS) as Array<keyof typeof AI_DEMO_LANGS>).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAiLang(k)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer transition-colors ${
                    aiLang === k ? "bg-[#BCEB68] text-[#10251C]" : "text-[#F5F3E8]/80 hover:text-white"
                  }`}
                >
                  {AI_DEMO_LANGS[k].label}
                </button>
              ))}
            </div>
          </div>

          {/* Split-screen Soil Report -> Conversational AI Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Technical Lab Report */}
            <div className="lg:col-span-5 rounded-2xl bg-[#F5F3E8] text-[#10251C] p-6 space-y-4 border border-[#D7B76B]/40">
              <div className="flex items-center justify-between border-b border-[#10251C]/12 pb-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#896044]">
                    SOIL HEALTH CARD · SAMPLE EXTRACT
                  </p>
                  <p className="text-[16px] font-bold">KVK Soil Testing Laboratory</p>
                </div>
                <FlaskConical className="w-5 h-5 text-[#896044]" />
              </div>

              <div className="divide-y divide-[#10251C]/10 text-[13px] font-mono">
                {[
                  { param: "Soil pH (1:2.5)", val: "7.0", cls: "Neutral (Within range)", tone: "text-[#15803D]" },
                  { param: "Organic Carbon", val: "0.58%", cls: "Medium", tone: "text-[#15803D]" },
                  { param: "Available Nitrogen (N)", val: "142 kg/ha", cls: "Low (Attention)", tone: "text-[#B45309]" },
                  { param: "Available Phosphorus (P)", val: "18 kg/ha", cls: "Medium", tone: "text-[#15803D]" },
                  { param: "Potassium (K) / Boron", val: "Not tested", cls: "Missing", tone: "text-[#64748B]" },
                ].map((r) => (
                  <div key={r.param} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-sans font-semibold text-[#10251C]">{r.param}</p>
                      <p className={`font-sans text-[11px] font-medium ${r.tone}`}>{r.cls}</p>
                    </div>
                    <span className="font-bold text-[#10251C]">{r.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: FarmWise AI Explanation */}
            <div className="lg:col-span-7 rounded-2xl bg-[#162C22] border border-[#BCEB68]/30 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BCEB68]/15 text-[#BCEB68] font-mono text-[11px] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>FARMWISE AI EXPLANATION · {demo.label.toUpperCase()}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#F5F3E8]/60">Educational guide</span>
                </div>

                <p className="text-[18px] font-bold text-[#F5F3E8]">{demo.greeting}</p>
                <p className="text-[15px] text-[#F5F3E8]/90 leading-relaxed">{demo.body}</p>
                <div className="rounded-xl bg-[#10251C] border border-[#D7B76B]/30 p-3.5 text-[13px] text-[#D7B76B]">
                  {demo.caution}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <span className="text-[12px] text-[#F5F3E8]/65">
                  Consult a local KVK agronomist for site-specific fertilizer dosages.
                </span>
                <Link
                  href="/soil-report"
                  className="h-11 px-5 rounded-xl bg-[#BCEB68] hover:bg-[#a9dc52] text-[#10251C] text-[14px] font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Understand My Soil Report</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 06 — SHARED FARMING RESOURCES */}
      <section id="chapter-06" className="py-20 sm:py-24 bg-[#162C22] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
                Chapter 06 · Shared Farming Resources
              </span>
              <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
                Better farming through shared resources.
              </h2>
              <p className="text-[15px] text-[#F5F3E8]/80">
                Discover tractors, water pumps, generators, irrigation pipes, and harvesting equipment priced strictly below verified local market quotes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/rentals"
                className="h-11 px-5 rounded-xl bg-[#BCEB68] hover:bg-[#a9dc52] text-[#10251C] text-[14px] font-bold inline-flex items-center gap-2"
              >
                <span>Find Equipment</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/owner"
                className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#F5F3E8] text-[14px] font-semibold inline-flex items-center gap-2"
              >
                <span>List Your Equipment</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EQUIPMENT_SHOWCASE.map((item) => (
              <Link
                key={item.id}
                href="/rentals"
                className="group rounded-2xl bg-[#10251C] border border-white/15 hover:border-[#BCEB68]/60 overflow-hidden flex flex-col transition-colors"
              >
                <div className="aspect-[16/10] bg-[#162C22] overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#10251C]/85 text-[#BCEB68] font-mono text-[10px] font-semibold">
                    {item.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[12px] text-[#D7B76B] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.location}</span>
                    </p>
                    <h3 className="text-[18px] font-bold text-[#F5F3E8] mt-1">{item.title}</h3>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                    <span className="font-mono text-[20px] font-bold text-[#BCEB68]">{item.price}</span>
                    <span className="text-[12px] text-[#F5F3E8]/65">{item.median}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 07 — THE FARMWISE ECOSYSTEM (Warm Ivory Rounded Slide-Over) */}
      <section id="chapter-07" className="relative z-10 -mt-6 rounded-t-[32px] bg-[#F5F3E8] text-[#10251C] py-20 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#896044]">
              Chapter 07 · The Farmwise Ecosystem
            </span>
            <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
              One connected field intelligence system.
            </h2>
          </div>

          {/* Varied Editorial Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <Link href="/farm" className="md:col-span-7 rounded-2xl bg-white border border-[#10251C]/10 p-6 hover:border-[#10251C]/30 transition-colors flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#10251C] text-[#BCEB68] flex items-center justify-center">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <h3 className="text-[20px] font-bold">Soil Intelligence</h3>
                <p className="text-[14px] text-[#10251C]/75 max-w-lg">
                  Keeps 250 m SoilGrids map estimates strictly separate from your confirmed Soil Health Card laboratory measurements.
                </p>
              </div>
              <span className="font-mono text-[12px] font-semibold text-[#10251C]">Explore My Farm →</span>
            </Link>

            <Link href="/compare" className="md:col-span-5 rounded-2xl bg-[#10251C] text-[#F5F3E8] p-6 hover:bg-[#162C22] transition-colors flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Scale className="w-6 h-6 text-[#BCEB68]" />
                <h3 className="text-[20px] font-bold">Crop Recommendations</h3>
                <p className="text-[14px] text-[#F5F3E8]/80">
                  Evaluates water reliability, drainage, and soil pH first—never letting mandi prices hide field risk.
                </p>
              </div>
              <span className="font-mono text-[12px] font-semibold text-[#BCEB68]">Compare Crops →</span>
            </Link>

            <Link href="/dashboard" className="md:col-span-4 rounded-2xl bg-[#E9E4D3] border border-[#896044]/20 p-6 hover:border-[#896044]/50 transition-colors space-y-2">
              <Compass className="w-6 h-6 text-[#896044]" />
              <h3 className="text-[18px] font-bold">Location-Based Insights</h3>
              <p className="text-[13px] text-[#10251C]/80">
                Open-Meteo forecasts, village directories, and satellite pin confirmation across Maharashtra.
              </p>
            </Link>

            <Link href="/soil-report" className="md:col-span-4 rounded-2xl bg-white border border-[#10251C]/10 p-6 hover:border-[#10251C]/30 transition-colors space-y-2">
              <Sparkles className="w-6 h-6 text-[#10251C]" />
              <h3 className="text-[18px] font-bold">AI Report Interpreter</h3>
              <p className="text-[13px] text-[#10251C]/75">
                Upload PDF or photo soil reports for clear explanations in English, Hindi, Hinglish, and Marathi.
              </p>
            </Link>

            <Link href="/budget" className="md:col-span-4 rounded-2xl bg-white border border-[#10251C]/10 p-6 hover:border-[#10251C]/30 transition-colors space-y-2">
              <Calculator className="w-6 h-6 text-[#896044]" />
              <h3 className="text-[18px] font-bold">Agricultural &amp; Budget Guidance</h3>
              <p className="text-[13px] text-[#10251C]/75">
                Break-even per quintal, ROI, and scenario planning—plus KVK &amp; NPSS pest advisory referrals.
              </p>
            </Link>

            <Link href="/rentals" className="md:col-span-12 rounded-2xl bg-[#BCEB68]/30 border border-[#10251C]/15 p-6 hover:bg-[#BCEB68]/45 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#10251C] text-[#BCEB68] flex items-center justify-center shrink-0">
                  <Tractor className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-bold">Equipment Marketplace</h3>
                  <p className="text-[13px] text-[#10251C]/80">
                    Transparent all-in rental pricing verified against 3+ independent local quotes, with direct farmer-to-owner settlement.
                  </p>
                </div>
              </div>
              <span className="font-mono text-[13px] font-bold text-[#10251C] shrink-0">Browse Rentals →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* CHAPTER 08 — FINAL CINEMATIC CTA */}
      <section id="chapter-08" className="relative py-28 sm:py-36 overflow-hidden bg-[#10251C] text-[#F5F3E8]">
        <div className="absolute inset-0">
          <img
            src="/images/chapter8-sunrise.jpg"
            alt="Warm sunrise over Maharashtra agricultural fields"
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10251C] via-[#10251C]/65 to-[#10251C]/45" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#D7B76B]/40 font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
            <Sprout className="w-3.5 h-3.5" />
            <span>Chapter 08 · Next Harvest</span>
          </div>

          <h2
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-[36px] sm:text-[52px] font-extrabold tracking-tight leading-[1.06] max-w-3xl mx-auto"
          >
            The future of farming grows from here.
          </h2>
          <p className="text-[17px] sm:text-[19px] text-[#F5F3E8]/85 max-w-xl mx-auto">
            Make informed decisions for your land, your crops and your next harvest.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              href="/login?mode=signup"
              className="h-12 px-7 rounded-xl bg-[#BCEB68] hover:bg-[#a9dc52] text-[#10251C] text-[15px] font-bold inline-flex items-center gap-2 transition-colors shadow-lg"
            >
              <span>Get Started with Farmwise</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="h-12 px-7 rounded-xl bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/25 text-[#F5F3E8] text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Explore the Platform</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
