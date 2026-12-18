"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CloudRain,
  Crosshair,
  Droplets,
  Radar,
  Thermometer,
  Wind,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { SoilHotspots } from "./SoilHotspots";
import { AIReportAnimation } from "./AIReportAnimation";
import { EquipmentShowcase } from "./EquipmentShowcase";

interface CropEditorialCard {
  id: string;
  name: string;
  suitability: "Suitable" | "Conditionally suitable" | "Insufficient data";
  confidence: string;
  season: string;
  water: string;
  soil: string;
  image: string;
  supporting: string;
  limiting: string;
  missing: string;
  source: string;
}

const CROPS_EDITORIAL: CropEditorialCard[] = [
  {
    id: "soybean",
    name: "Soybean (JS-335)",
    suitability: "Suitable",
    confidence: "Medium (250 m map soil + field water)",
    season: "Kharif (June–Oct)",
    water: "Low to Moderate",
    soil: "pH 6.0–7.8 · Well drained to moderate",
    image: "/images/crop-soybean.jpg",
    supporting: "Neutral-to-slightly-alkaline black cotton soil and moderate Kharif rainfall fit JS-335 well.",
    limiting: "Waterlogging during germination or pod filling reduces stand.",
    missing: "Field Soil Health Card N, P, K and Sulphur test.",
    source: "VNMKV Parbhani · District Approved Crop Rules",
  },
  {
    id: "rice",
    name: "Rice / Paddy (Indrayani)",
    suitability: "Conditionally suitable",
    confidence: "Low (requires irrigation confirmation)",
    season: "Kharif (June–Nov)",
    water: "High (reliable supply needed)",
    soil: "pH 5.5–7.5 · Holds standing water",
    image: "/images/crop-paddy.jpg",
    supporting: "Suitable pH range when bunded plots can retain standing water.",
    limiting: "High failure risk if irrigation is uncertain or strictly rainfed.",
    missing: "Confirmed canal/borewell reliability through grain filling.",
    source: "MPKV Rahuri / ICAR-IIRR",
  },
  {
    id: "onion",
    name: "Kharif Onion (Bhima Super)",
    suitability: "Conditionally suitable",
    confidence: "Medium (drainage sensitive)",
    season: "Kharif / Late Kharif",
    water: "Moderate (controlled irrigation)",
    soil: "pH 6.0–7.5 · Well drained only",
    image: "/images/crop-onion.jpg",
    supporting: "Controlled drip/furrow irrigation supports bulb sizing on raised beds.",
    limiting: "Sensitive to standing rainwater and heavy clay waterlogging.",
    missing: "Field drainage confirmation and EC salinity reading.",
    source: "ICAR-DOGR Rajgurunagar",
  },
];

const PILOT_VILLAGES = [
  { code: "548101", label: "Phulambri · Phulambri Taluka" },
  { code: "549458", label: "Bidkin · Paithan Taluka" },
  { code: "548201", label: "Pimpri Raja · Aurangabad Taluka" },
  { code: "548401", label: "Lasur Station · Gangapur Taluka" },
  { code: "548501", label: "Karmad · Aurangabad Taluka" },
];

export function CinematicExperience() {
  const { user, activeFieldId } = useFarmWise();

  const [selectedVillage, setSelectedVillage] = useState("548101");
  const [villages, setVillages] = useState(PILOT_VILLAGES);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/locations")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !Array.isArray(d?.villages) || d.villages.length === 0) return;
        setVillages(
          d.villages.map((v: any) => ({
            code: v.villageCode,
            label: `${v.nameEn} · ${v.talukaNameEn} Taluka, ${v.districtNameEn}`,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const [liveWeather, setLiveWeather] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [fieldSnapshot, setFieldSnapshot] = useState<any>(null);

  useEffect(() => {
    if (!user || !activeFieldId) {
      setFieldSnapshot(null);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/v1/fields/${encodeURIComponent(activeFieldId)}/dashboard`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((snap) => {
        if (snap && !controller.signal.aborted) {
          setFieldSnapshot(snap);
          if (snap.field?.villageCode) setSelectedVillage(snap.field.villageCode);
          if (snap.weather?.data) setLiveWeather(snap.weather.data);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user, activeFieldId]);

  useEffect(() => {
    // Always fetch weather for the selected village so the area label and the weather card stay consistent
    // (including when the user changes the village after an active farm loads).
    const controller = new AbortController();
    setWeatherLoading(true);
    fetch(`/api/v1/weather?villageCode=${encodeURIComponent(selectedVillage)}`, {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!controller.signal.aborted) {
          setLiveWeather(d);
          setWeatherLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setWeatherLoading(false);
      });
    return () => controller.abort();
  }, [selectedVillage]);

  const handleRequestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocMsg("Device GPS unavailable. Select your village manually below.");
      return;
    }
    setLocMsg("Requesting coordinates from your device...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocMsg(
          `Detected coordinates ${pos.coords.latitude.toFixed(3)}°N, ${pos.coords.longitude.toFixed(3)}°E. Confirm your field village below before saving.`
        );
      },
      () => {
        setLocMsg("Location permission declined. Manual village selection stays active below.");
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="bg-[#10251C] text-[#F5F3E8]">
      {/* 1. HERO — PHOTOREALISTIC INDIAN AGRICULTURAL LANDSCAPE */}
      <section className="relative min-h-[82vh] flex items-center overflow-hidden">
        <img
          src="/images/hero-field.jpg"
          alt="Indian agricultural farmland bathed in warm morning sunlight"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#10251C]/92 via-[#10251C]/58 to-[#10251C]/20 pointer-events-none"
        />

        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-6 py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10251C]/80 border border-[#BCEB68]/35 font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
              Precision Agricultural Decision Support · India
            </span>

            <h1
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[42px] sm:text-[56px] lg:text-[64px] font-bold leading-[1.06] tracking-[-0.025em] text-[#F5F3E8]"
            >
              Better decisions.{" "}
              <span className="text-[#BCEB68]">Better harvests.</span>
            </h1>

            <p className="text-[16px] sm:text-[18px] text-[#F5F3E8]/90 max-w-xl leading-relaxed">
              Understand your soil, discover suitable crops, plan farming expenses and access
              affordable agricultural resources — all in one place.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/farm"
                className="px-6 py-3.5 rounded-xl bg-[#BCEB68] text-[#10251C] font-semibold text-[15px] inline-flex items-center gap-2 hover:brightness-95 transition-all"
              >
                <span>Analyze My Farm</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#challenges"
                className="px-6 py-3.5 rounded-xl bg-[#10251C]/80 text-[#F5F3E8] border border-white/25 font-semibold text-[15px] hover:bg-[#10251C] transition-all"
              >
                Explore Farmwise
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="rounded-2xl bg-[#10251C]/85 backdrop-blur-md border border-white/15 p-5 max-w-sm space-y-2 text-[13px]">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
                {fieldSnapshot ? `Active Farm · ${fieldSnapshot.field?.name}` : "Evidence-First Planning"}
              </p>
              <p className="text-[#F5F3E8]/90 leading-relaxed">
                {fieldSnapshot
                  ? `${fieldSnapshot.field?.villageName}, ${fieldSnapshot.field?.districtName} · ${fieldSnapshot.field?.areaAcres} acres · ${fieldSnapshot.field?.season} season`
                  : "Separates laboratory Soil Health Card measurements from 250 m map estimates, live Open-Meteo weather, and dated mandi records."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. REAL-WORLD FARMING CHALLENGES (WARM IVORY EDITORIAL SECTION) */}
      <section id="challenges" className="py-20 sm:py-24 bg-[#F5F3E8] text-[#10251C]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#896044]">
              Why FarmWise Exists
            </span>
            <h2
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[32px] sm:text-[40px] font-bold leading-tight"
            >
              Built around the real decisions Indian farmers face each season.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#10251C]/12 shadow-lg">
              <img
                src="/images/crop-soybean.jpg"
                alt="Healthy soybean rows growing in Maharashtra black soil"
                className="w-full h-[340px] sm:h-[400px] object-cover"
              />
            </div>

            <div className="lg:col-span-6 divide-y divide-[#10251C]/12 border-y border-[#10251C]/12">
              {[
                {
                  title: "Uncertain crop selection",
                  desc: "Evaluates suitability against water reliability, soil pH, drainage, and regional university rules—with missing evidence stated openly.",
                },
                {
                  title: "Lack of accessible soil information",
                  desc: "Combines 250 m SoilGrids baseline estimates with your field Soil Health Card without ever confusing the two.",
                },
                {
                  title: "Unpredictable farming expenses",
                  desc: "Separates actual incurred costs from projected expenses and calculates exact break-even price and yield.",
                },
                {
                  title: "Limited affordable equipment access",
                  desc: "Surfaces nearby tractors, pumps, and irrigation sets ranked by straight-line distance and benchmarked against local quotes.",
                },
                {
                  title: "Difficulty understanding agricultural reports",
                  desc: "MOTI explains Soil Health Card readings in English, Hindi, Hinglish, and Marathi with zero invented values.",
                },
              ].map((item) => (
                <div key={item.title} className="py-4 space-y-1">
                  <h3 className="text-[16px] font-bold text-[#10251C]">{item.title}</h3>
                  <p className="text-[14px] text-[#10251C]/75 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SOIL INTELLIGENCE */}
      <section id="soil-intelligence" className="py-20 sm:py-24 bg-[#10251C] text-[#F5F3E8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
              Soil Intelligence
            </span>
            <h2
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[32px] sm:text-[40px] font-bold leading-tight"
            >
              Understand what your soil is telling you.
            </h2>
            <p className="text-[15px] text-[#F5F3E8]/85 leading-relaxed">
              Verified laboratory measurements take priority over 250 m regional map estimates.
              Missing nutrients remain explicitly marked as unavailable rather than shown as zero.
            </p>
          </div>

          <SoilHotspots
            liveSoil={
              fieldSnapshot
                ? {
                    isAuthenticated: true,
                    confirmedPh: fieldSnapshot.soil?.confirmedReading?.value ?? null,
                    mapPh: fieldSnapshot.soil?.mapEstimate?.value ?? null,
                    organicCarbonGkg:
                      fieldSnapshot.soil?.mapEstimate?.additionalProperties?.organicCarbonGkg ?? null,
                  }
                : null
            }
          />
        </div>
      </section>

      {/* 4. LOCATION INTELLIGENCE */}
      <section className="py-20 sm:py-24 bg-[#162C22] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
              Location Intelligence
            </span>
            <h2
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[32px] sm:text-[40px] font-bold leading-tight"
            >
              Your land. Your conditions. Your decisions.
            </h2>
            <p className="text-[15px] text-[#F5F3E8]/85 leading-relaxed">
              Fetch live Open-Meteo weather for your taluka or confirm your field village manually
              if you are currently away from your land.
            </p>

            <div className="rounded-2xl bg-[#10251C] border border-white/15 p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="px-4 py-2.5 rounded-xl bg-[#BCEB68] text-[#10251C] font-semibold text-[13px] inline-flex items-center gap-2 hover:brightness-95 cursor-pointer"
                >
                  <Crosshair className="w-4 h-4" />
                  <span>Use My Location</span>
                </button>

                <select
                  aria-label="Select village manually"
                  value={selectedVillage}
                  onChange={(e) => setSelectedVillage(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#162C22] border border-white/20 text-[13px] text-[#F5F3E8]"
                >
                  {villages.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              {locMsg && (
                <p className="text-[12px] font-mono text-[#BCEB68] bg-[#162C22] rounded-lg px-3 py-2">
                  {locMsg}
                </p>
              )}

              <p className="text-[11px] font-mono text-[#F5F3E8]/70">
                Illustrative aerial imagery shown on the right is for regional context, not live
                plot-level satellite imagery.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/15 bg-[#10251C] shadow-2xl">
            <img
              src="/images/chapter3-aerial.jpg"
              alt="Illustrative aerial agricultural plots in Maharashtra"
              className="w-full h-[360px] sm:h-[420px] object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10251C] via-[#10251C]/25 to-transparent" />

            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10251C]/90 border border-[#BCEB68]/40 text-[11px] font-mono text-[#BCEB68]">
              <Radar className="w-3.5 h-3.5" />
              <span>
                {weatherLoading
                  ? "Fetching Open-Meteo..."
                  : `${villages.find((v) => v.code === selectedVillage)?.label ?? "Maharashtra"} · Illustrative aerial`}
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-[#10251C]/90 border border-white/12 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F5F3E8]/65">
                  <Thermometer className="w-3.5 h-3.5 text-[#D7B76B]" />
                  <span>TEMP</span>
                </div>
                <p className="text-[18px] font-bold text-[#F5F3E8] mt-1">
                  {liveWeather?.current?.tempC != null
                    ? `${liveWeather.current.tempC}°C`
                    : "Unavailable"}
                </p>
              </div>
              <div className="rounded-xl bg-[#10251C]/90 border border-white/12 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F5F3E8]/65">
                  <CloudRain className="w-3.5 h-3.5 text-[#BCEB68]" />
                  <span>RAIN PROB</span>
                </div>
                <p className="text-[18px] font-bold text-[#F5F3E8] mt-1">
                  {liveWeather?.peakRainWindow?.probabilityPct != null
                    ? `${liveWeather.peakRainWindow.probabilityPct}%`
                    : "Open-Meteo"}
                </p>
              </div>
              <div className="rounded-xl bg-[#10251C]/90 border border-white/12 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F5F3E8]/65">
                  <Droplets className="w-3.5 h-3.5 text-[#BCEB68]" />
                  <span>HUMIDITY</span>
                </div>
                <p className="text-[18px] font-bold text-[#F5F3E8] mt-1">
                  {liveWeather?.current?.humidityPct != null
                    ? `${liveWeather.current.humidityPct}%`
                    : "Regional"}
                </p>
              </div>
              <div className="rounded-xl bg-[#10251C]/90 border border-white/12 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F5F3E8]/65">
                  <Wind className="w-3.5 h-3.5 text-[#D7B76B]" />
                  <span>FORECAST</span>
                </div>
                <p className="text-[13px] font-bold text-[#BCEB68] mt-1.5">7-Day Open-Meteo</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CROP RECOMMENDATIONS (REAL CROP PHOTOGRAPHS + EVIDENCE, NO FAKE %) */}
      <section className="py-20 sm:py-24 bg-[#F5F3E8] text-[#10251C]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#896044]">
                Crop Recommendations ·{" "}
                {fieldSnapshot ? `Active Farm: ${fieldSnapshot.field?.name}` : "Pilot Demonstration Example"}
              </span>
              <h2
                style={{ fontFamily: "Manrope, sans-serif" }}
                className="text-[32px] sm:text-[40px] font-bold leading-tight"
              >
                Grow what your land is ready for.
              </h2>
              <p className="text-[15px] text-[#10251C]/75">
                Each crop shows its suitability status, supporting factors, limiting factors,
                missing evidence, and agricultural university source—never arbitrary accuracy percentages.
              </p>
            </div>
            <Link
              href="/compare"
              className="px-5 py-2.5 rounded-xl bg-[#10251C] text-[#F5F3E8] text-[13px] font-semibold inline-flex items-center gap-2 self-start md:self-auto hover:opacity-95"
            >
              <span>Compare Crops for Your Field</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CROPS_EDITORIAL.map((crop) => (
              <div
                key={crop.id}
                className="rounded-2xl bg-white border border-[#10251C]/12 overflow-hidden flex flex-col justify-between shadow-sm"
              >
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={crop.image}
                    alt={crop.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#10251C]/90 text-[#BCEB68] font-mono text-[11px] font-semibold">
                    {crop.suitability}
                  </span>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div>
                      <h3 className="text-[19px] font-bold text-[#10251C]">{crop.name}</h3>
                      <p className="font-mono text-[11px] text-[#896044]">
                        {crop.season} · Confidence: {crop.confidence}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-[13px]">
                      <p>
                        <strong className="text-[#15803D]">Supporting:</strong>{" "}
                        <span className="text-[#10251C]/80">{crop.supporting}</span>
                      </p>
                      <p>
                        <strong className="text-[#B45309]">Limiting:</strong>{" "}
                        <span className="text-[#10251C]/80">{crop.limiting}</span>
                      </p>
                      <p>
                        <strong className="text-[#475569]">Missing evidence:</strong>{" "}
                        <span className="text-[#10251C]/75">{crop.missing}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#10251C]/10 flex items-center justify-between text-[11px] font-mono text-[#10251C]/65">
                    <span>{crop.source}</span>
                    <Link href="/compare" className="text-[#10251C] font-bold hover:underline">
                      Inspect →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. MOTI AI — PERSONALIZED AGRICULTURAL ASSISTANT */}
      <section className="py-20 sm:py-24 bg-[#10251C] text-[#F5F3E8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
            Sample Conversation Example · Live MOTI Assistant Available After Sign-In
          </p>
          <AIReportAnimation />
        </div>
      </section>

      {/* 7. AGRICULTURAL EQUIPMENT MARKETPLACE */}
      <section className="py-20 sm:py-24 bg-[#162C22] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <EquipmentShowcase />
        </div>
      </section>

      {/* 8. FINANCIAL PLANNING — ACTUAL VS PROJECTED & BREAK-EVEN */}
      <section className="py-20 sm:py-24 bg-[#F5F3E8] text-[#10251C]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#896044]">
              Financial Planning · Illustrative 2-Acre Example
            </span>
            <h2
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[32px] sm:text-[40px] font-bold leading-tight"
            >
              Know your break-even before sowing.
            </h2>
            <p className="text-[15px] text-[#10251C]/80 leading-relaxed">
              Separate confirmed actual expenses (such as booked equipment rentals) from projected
              input costs, and stress-test Low, Base, and High revenue scenarios without profit
              guarantees.
            </p>
            <Link
              href="/budget"
              className="px-5 py-3 rounded-xl bg-[#10251C] text-[#F5F3E8] text-[14px] font-semibold inline-flex items-center gap-2 hover:opacity-95"
            >
              <Calculator className="w-4 h-4 text-[#BCEB68]" />
              <span>Open Budget & Break-Even Planner</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#10251C]/12 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#10251C]/10 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#896044]">
                  Illustrative Budget Summary (2 Acres)
                </p>
                <p className="text-[17px] font-bold">Actual vs. Projected Breakdown</p>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#F5F3E8] text-[#896044]">
                Editable in Planner
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div className="rounded-xl bg-[#F5F3E8] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#896044]">Total Active Costs</p>
                <p className="text-[20px] font-bold text-[#10251C] mt-1">₹30,200</p>
                <p className="text-[11px] text-[#10251C]/70 mt-0.5">Actual ₹300 · Projected ₹29,900</p>
              </div>
              <div className="rounded-xl bg-[#F5F3E8] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#896044]">Calculated Break-Even</p>
                <p className="text-[20px] font-bold text-[#10251C] mt-1">₹1,510 / qtl</p>
                <p className="text-[11px] text-[#10251C]/70 mt-0.5">Break-even yield: 15.1 q</p>
              </div>
            </div>

            <p className="text-[11px] font-mono text-[#10251C]/65">
              Note: Historical mandi prices are reference inputs only, not guaranteed farmgate prices.
            </p>
          </div>
        </div>
      </section>

      {/* 9. FINAL CALL TO ACTION */}
      <section className="relative min-h-[65vh] flex items-center overflow-hidden bg-[#10251C] text-[#F5F3E8]">
        <img
          src="/images/chapter8-sunrise.jpg"
          alt="Golden sunrise over healthy green agricultural fields"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10251C] via-[#10251C]/55 to-[#10251C]/35" />

        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-6 py-24 text-center space-y-6">
          <h2
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-[36px] sm:text-[50px] font-bold leading-tight max-w-3xl mx-auto"
          >
            The future of farming grows from informed decisions.
          </h2>
          <p className="text-[16px] sm:text-[18px] text-[#F5F3E8]/90 max-w-xl mx-auto">
            Set up your farm profile, review your Soil Health Card, and plan your next season with
            transparent evidence.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              href="/farm"
              className="px-7 py-3.5 rounded-xl bg-[#BCEB68] text-[#10251C] font-semibold text-[15px] inline-flex items-center gap-2 hover:brightness-95 transition-all"
            >
              <span>Analyze My Farm</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="px-7 py-3.5 rounded-xl bg-[#10251C]/80 text-[#F5F3E8] border border-white/25 font-semibold text-[15px] hover:bg-[#10251C] transition-all"
            >
              Open Farm Command Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
