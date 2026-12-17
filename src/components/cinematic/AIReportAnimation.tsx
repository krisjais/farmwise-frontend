"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, FlaskConical, Sparkles } from "lucide-react";

const AI_DEMO_LANGS = {
  "en-IN": {
    label: "English",
    greeting: "Namaste! Here is what your Soil Health Card tells us:",
    body: "Your soil pH is 7.0 (neutral), which suits soybean and paddy well. Available Nitrogen (142 kg/ha) is marked Low on the lab card—nitrogen helps leaves stay green and grow steadily. Phosphorus and Zinc are within range.",
    caution:
      "Note: Potassium and Boron were not tested on this card. Confirm your irrigation reliability before choosing paddy.",
  },
  "hi-IN": {
    label: "हिन्दी",
    greeting: "नमस्ते! आपकी मृदा स्वास्थ्य कार्ड रिपोर्ट के अनुसार:",
    body: "आपकी मिट्टी का pH 7.0 (सामान्य) है, जो सोयाबीन और धान के लिए उपयुक्त है। रिपोर्ट में उपलब्ध नाइट्रोजन (142 किग्रा/हेक्टेयर) कम बताया गया है—नाइट्रोजन पौधों की पत्तियों और बढ़वार के लिए जरूरी होता है।",
    caution:
      "ध्यान दें: इस रिपोर्ट में पोटाश और बोरॉन की जांच दर्ज नहीं है। धान चुनने से पहले सिंचाई की उपलब्धता जरूर जांचें।",
  },
  "mr-IN": {
    label: "मराठी",
    greeting: "नमस्कार! तुमच्या मृदा आरोग्य पत्रिकेनुसार माहिती खालीलप्रमाणे:",
    body: "तुमच्या मातीचा सामू (pH) 7.0 (समतोल) आहे, जो सोयाबीन आणि भातासाठी अनुकूल आहे. अहवालात उपलब्ध नत्र (142 किलो/हेक्टर) कमी दर्शवले आहे—नत्र पिकांच्या पानांच्या आणि सुरुवातीच्या वाढीसाठी महत्त्वाचे असते.",
    caution:
      "टीप: या अहवालात पालाश आणि बोरॉनची नोंद नाही. भात लागवडीपूर्वी पाण्याची शाश्वती नक्की तपासा.",
  },
} as const;

const REPORT_ROWS = [
  { id: "ph", param: "Soil pH (1:2.5)", val: "7.0", cls: "Neutral (Within range)", tone: "text-[#15803D]" },
  { id: "oc", param: "Organic Carbon", val: "0.58%", cls: "Medium", tone: "text-[#15803D]" },
  { id: "n", param: "Available Nitrogen (N)", val: "142 kg/ha", cls: "Low (Attention)", tone: "text-[#B45309]" },
  { id: "p", param: "Available Phosphorus (P)", val: "18 kg/ha", cls: "Medium", tone: "text-[#15803D]" },
  { id: "k", param: "Potassium (K) / Boron", val: "Not tested", cls: "Missing", tone: "text-[#64748B]" },
];

export function AIReportAnimation() {
  const [aiLang, setAiLang] = useState<keyof typeof AI_DEMO_LANGS>("en-IN");
  const [highlightedId, setHighlightedId] = useState("n");
  const scanBeamRef = useRef<HTMLDivElement | null>(null);
  const demo = AI_DEMO_LANGS[aiLang];

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !scanBeamRef.current) return;

    const tween = gsap.fromTo(
      scanBeamRef.current,
      { yPercent: 0 },
      { yPercent: 750, duration: 3.2, ease: "sine.inOut", repeat: -1, yoyo: true }
    );
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
            Chapter 05 · Farmwise AI
          </span>
          <h2
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-[32px] sm:text-[42px] font-bold leading-tight"
          >
            Complex science. Simple answers.
          </h2>
          <p className="text-[15px] text-[#F5F3E8]/80">
            Upload a Soil Health Card or laboratory report and read it in English, Hindi, Hinglish, or
            Marathi—without invented numbers.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white/10 rounded-xl p-1 self-start md:self-auto">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch relative">
        {/* Left: Technical Lab Report with Animated Scan Beam */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-[#F5F3E8] text-[#10251C] p-6 space-y-4 border border-[#D7B76B]/40">
          <div
            ref={scanBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-10 h-8 bg-gradient-to-b from-[#BCEB68]/0 via-[#BCEB68]/30 to-[#BCEB68]/0"
          />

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
            {REPORT_ROWS.map((r) => {
              const active = highlightedId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setHighlightedId(r.id)}
                  className={`w-full text-left py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active ? "bg-[#BCEB68]/25" : "hover:bg-[#10251C]/5"
                  }`}
                >
                  <div>
                    <p className="font-sans font-semibold text-[#10251C]">{r.param}</p>
                    <p className={`font-sans text-[11px] font-medium ${r.tone}`}>{r.cls}</p>
                  </div>
                  <span className="font-bold text-[#10251C]">{r.val}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: FarmWise AI Explanation */}
        <div className="lg:col-span-7 rounded-2xl bg-[#162C22]/95 backdrop-blur-md border border-[#BCEB68]/30 p-6 sm:p-7 flex flex-col justify-between gap-6">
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
            <span className="font-mono text-[11px] text-[#F5F3E8]/65">
              General educational guidance — consult local KVK for dosage prescriptions.
            </span>
            <Link
              href="/soil-report"
              className="px-5 py-2.5 rounded-xl bg-[#BCEB68] text-[#10251C] font-semibold text-[13px] inline-flex items-center gap-2 hover:brightness-95 transition-all"
            >
              <span>Understand My Soil Report</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
