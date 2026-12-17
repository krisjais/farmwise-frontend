"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Tractor } from "lucide-react";
import { PublicSiteShell } from "@/components/PublicSiteShell";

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
    breakdown: "₹250 hire + ₹50 delivery · ₹500 refundable deposit",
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
    breakdown: "₹450 hire + ₹100 delivery · ₹1,000 refundable deposit",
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
    breakdown: "₹1,100 hire + ₹150 delivery + ₹250 fuel + ₹300 operator",
  },
];

export default function EquipmentShowcasePage() {
  return (
    <PublicSiteShell>
      {/* Header */}
      <section className="border-b border-[#DCE7E1] bg-gradient-to-br from-white via-[#F4FAF7] to-[#E6F4EC] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFAD9] text-[#4EA808] text-[12px] font-bold">
              <Tractor className="w-3.5 h-3.5" />
              Verified Local Benchmarks
            </span>
            <h1 className="text-[32px] sm:text-[44px] font-bold tracking-tight text-[#062756] leading-[1.1]">
              Community equipment below market rates
            </h1>
            <p className="text-[16px] text-[#334E68] leading-relaxed">
              Every listing includes hire, delivery, fuel, and operator fees upfront—and is published only when strictly
              cheaper than the median of at least three independent, reviewer-verified local quotes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/rentals"
              className="h-11 px-5 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Browse Live Rentals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/owner"
              className="h-11 px-5 rounded-xl bg-white border border-[#DCE7E1] hover:bg-[#F4F8F6] text-[#062756] text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>List Your Equipment</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Equipment Cards */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-10">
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
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <p className="text-[12px] font-medium text-[#007A6E] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{item.village}</span>
                  </p>
                  <h2 className="text-[18px] font-bold text-[#062756] mt-1">{item.title}</h2>
                  <p className="text-[12px] text-[#5C728A] mt-1.5">{item.breakdown}</p>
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

        {/* Integrity & Direct Settlement Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="dash-card p-6 space-y-2.5 bg-white">
            <div className="flex items-center gap-2 text-[#007A6E] font-bold text-[14px]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Automatic Budget Replacement</span>
            </div>
            <h3 className="text-[18px] font-bold text-[#062756]">Confirmed rentals update your saved plan once</h3>
            <p className="text-[14px] text-[#334E68] leading-relaxed">
              When an owner accepts your request, MongoDB transactions reserve the exact dates, replace your estimated hire cost once, and highlight your exact rupee savings.
            </p>
          </div>

          <div className="dash-card p-6 space-y-2.5 bg-white">
            <div className="flex items-center gap-2 text-[#062756] font-bold text-[14px]">
              <ShieldCheck className="w-4 h-4 text-[#4EA808]" />
              <span>Direct Payment &amp; No Double Bookings</span>
            </div>
            <h3 className="text-[18px] font-bold text-[#062756]">Farmers pay owners directly</h3>
            <p className="text-[14px] text-[#334E68] leading-relaxed">
              No platform wallet or hidden commission. Both parties confirm handover, return, and direct settlement in the booking ledger.
            </p>
          </div>
        </div>
      </section>
    </PublicSiteShell>
  );
}
