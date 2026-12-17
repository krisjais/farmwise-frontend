"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, RotateCw, Tractor } from "lucide-react";

const EQUIPMENT_LIST = [
  {
    id: "tractor",
    title: "35 HP Tractor + 5ft Rotavator",
    category: "Tractors & Harvesting",
    price: "₹1,800 / day",
    median: "Local median ₹2,200",
    location: "Lasur Station, Chhatrapati Sambhajinagar",
    availability: "Check calendar",
    image: "/images/equip-tractor.jpg",
    specs: "35 HP · Dual-clutch · Fuel & operator included in verified quote",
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
    specs: "5 HP Diesel · 3-inch suction · Rapid field dewatering & irrigation",
  },
  {
    id: "pipes",
    title: "100m HDPE Irrigation Pipe Set",
    category: "Irrigation Equipment",
    price: "₹300 / day",
    median: "Local median ₹500",
    location: "Phulambri, Chhatrapati Sambhajinagar",
    availability: "Available today",
    image: "/images/equip-pipes.svg",
    specs: "63 mm HDPE · Quick-coupler joints · Verified 40% below local median",
  },
];

export function EquipmentShowcase() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [turntableDeg, setTurntableDeg] = useState(0);

  const featured = EQUIPMENT_LIST[selectedIdx];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
            Chapter 06 · Shared Farming Resources
          </span>
          <h2
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-[32px] sm:text-[42px] font-bold leading-tight"
          >
            Better farming through shared resources.
          </h2>
          <p className="text-[15px] text-[#F5F3E8]/80">
            Rent tractors, water pumps, generators, and irrigation pipes from verified local owners
            at transparent daily rates.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/rentals"
            className="px-5 py-2.5 rounded-xl bg-[#BCEB68] text-[#10251C] font-semibold text-[13px] inline-flex items-center gap-2 hover:brightness-95 transition-all"
          >
            <span>Find Equipment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/owner"
            className="px-5 py-2.5 rounded-xl bg-white/10 text-[#F5F3E8] border border-white/20 font-semibold text-[13px] hover:bg-white/15 transition-all"
          >
            List Your Equipment
          </Link>
        </div>
      </div>

      {/* Interactive Turntable Preview + Verified Equipment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Pointer-Rotatable Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-[#162C22]/95 border border-[#BCEB68]/25 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#BCEB68]">
              Interactive Equipment Preview
            </span>
            <button
              type="button"
              onClick={() => setTurntableDeg((d) => (d + 15) % 360)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-[#F5F3E8]/75 hover:text-[#BCEB68] cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate</span>
            </button>
          </div>

          <div
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const xNorm = ((e.clientX - rect.left) / rect.width - 0.5) * 28;
              setTurntableDeg(xNorm);
            }}
            onPointerLeave={() => setTurntableDeg(0)}
            className="relative h-56 rounded-xl bg-gradient-to-b from-[#10251C] to-[#1a3529] border border-white/10 overflow-hidden flex items-center justify-center cursor-ew-resize"
          >
            <img
              src={featured.image}
              alt={featured.title}
              style={{
                transform: `perspective(800px) rotateY(${turntableDeg}deg) scale(1.02)`,
                transition: "transform 160ms ease-out",
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-[#F5F3E8]/80 bg-[#10251C]/75 px-2.5 py-1 rounded-full backdrop-blur-sm">
              <span>Move pointer to inspect angle</span>
              <span>{featured.price}</span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-[18px] font-bold text-[#F5F3E8]">{featured.title}</h3>
            <p className="text-[12px] text-[#F5F3E8]/75">{featured.specs}</p>
          </div>
        </div>

        {/* 3 Equipment Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {EQUIPMENT_LIST.map((eq, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <div
                key={eq.id}
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#1a3529] border-[#BCEB68]"
                    : "bg-[#162C22]/90 border-white/12 hover:border-white/30"
                }`}
              >
                <div className="h-36 bg-[#10251C] overflow-hidden">
                  <img
                    src={eq.image}
                    alt={eq.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#BCEB68]">
                      {eq.category}
                    </span>
                    <h4 className="text-[14px] font-bold text-[#F5F3E8] leading-snug">{eq.title}</h4>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-white/10">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="text-[16px] font-bold text-[#BCEB68]">{eq.price}</span>
                    </div>
                    <p className="text-[10px] font-mono text-[#F5F3E8]/55">{eq.median}</p>
                    <div className="flex items-center justify-between text-[10px] text-[#F5F3E8]/70">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{eq.location.split(",")[0]}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#D7B76B] shrink-0">
                        <Tractor className="w-3 h-3" />
                        <span>{eq.availability}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
