"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Crosshair,
  Droplets,
  MapPin,
  Radar,
  Sprout,
  CloudRain,
  Thermometer,
  Wind,
} from "lucide-react";

interface SoilHotspot {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  status: "estimated" | "unavailable";
  displayValue: string;
  sourceNote: string;
  meaning: string;
}

const SOIL_HOTSPOTS: SoilHotspot[] = [
  {
    id: "ph",
    label: "Soil pH",
    xPct: 26,
    yPct: 34,
    status: "estimated",
    displayValue: "7.0 pH (250 m map estimate)",
    sourceNote: "ISRIC SoilGrids 2.0 · 0–5 cm depth",
    meaning: "Controls how easily roots absorb nutrients. Neutral pH (6.5–7.5) suits soybean, paddy, and onion.",
  },
  {
    id: "n",
    label: "Nitrogen (N)",
    xPct: 52,
    yPct: 28,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test — not inferred from GPS",
    meaning: "Drives green leaf and stem growth. Too little slows tillering; excess increases pest risk.",
  },
  {
    id: "p",
    label: "Phosphorus (P)",
    xPct: 71,
    yPct: 44,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test",
    meaning: "Strengthens early root development and flowering, especially in soybean and onion.",
  },
  {
    id: "k",
    label: "Potassium (K)",
    xPct: 37,
    yPct: 62,
    status: "unavailable",
    displayValue: "Unavailable (Add Soil Health Card)",
    sourceNote: "Requires field lab test",
    meaning: "Helps crops tolerate dry spells, improves grain filling, and strengthens stalks.",
  },
  {
    id: "moisture",
    label: "Soil Moisture",
    xPct: 60,
    yPct: 68,
    status: "unavailable",
    displayValue: "Depends on irrigation & drainage",
    sourceNote: "Confirmed by farmer water reliability input",
    meaning: "Water availability through flowering decides whether paddy or onion can finish safely.",
  },
  {
    id: "oc",
    label: "Organic Carbon",
    xPct: 22,
    yPct: 54,
    status: "estimated",
    displayValue: "6.4 g/kg (250 m map estimate)",
    sourceNote: "ISRIC SoilGrids 2.0 · 0–5 cm",
    meaning: "Feeds beneficial soil microbes and helps topsoil hold water between irrigations.",
  },
];

const CROPS_SHOWCASE = [
  {
    id: "soybean",
    name: "Soybean (JS-335)",
    suitability: "Suitable",
    confidence: "Medium (map soil + field water)",
    suitabilityPct: 82,
    season: "Kharif (June–Oct)",
    water: "Low to Moderate",
    soil: "pH 6.0–7.8 · Well drained to moderate",
    note: "Handles uncertain rainfall better than paddy, provided fields are not waterlogged.",
  },
  {
    id: "rice",
    name: "Rice / Paddy (Indrayani)",
    suitability: "Conditionally suitable",
    confidence: "Low (needs irrigation confirmation)",
    suitabilityPct: 56,
    season: "Kharif (June–Nov)",
    water: "High (reliable supply needed)",
    soil: "pH 5.5–7.5 · Holds standing water",
    note: "Requires reliable irrigation through grain filling; check local water before transplanting.",
  },
  {
    id: "onion",
    name: "Kharif Onion (Bhima Super)",
    suitability: "Conditionally suitable",
    confidence: "Medium (drainage sensitive)",
    suitabilityPct: 64,
    season: "Kharif / Late Kharif",
    water: "Moderate (controlled irrigation)",
    soil: "pH 6.0–7.5 · Well drained only",
    note: "Sensitive to standing rainwater; requires raised beds or well-drained soil.",
  },
];

const PILOT_VILLAGES = [
  { code: "548101", label: "Phulambri · Phulambri Taluka" },
  { code: "549458", label: "Bidkin · Paithan Taluka" },
  { code: "548201", label: "Pimpri Raja · Aurangabad Taluka" },
  { code: "548401", label: "Lasur Station · Gangapur Taluka" },
  { code: "548501", label: "Karmad · Aurangabad Taluka" },
];

export function Chapters1To4() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [activeHotspot, setActiveHotspot] = useState<SoilHotspot>(SOIL_HOTSPOTS[0]);
  const [selectedVillage, setSelectedVillage] = useState("548101");
  const [villages, setVillages] = useState(PILOT_VILLAGES);
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const [liveWeather, setLiveWeather] = useState<any>(null);
  const [selectedCropId, setSelectedCropId] = useState("soybean");
  const [growthStage, setGrowthStage] = useState(2);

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

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/weather?villageCode=${encodeURIComponent(selectedVillage)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setLiveWeather(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedVillage]);

  const handleRequestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocMsg("Device GPS unavailable. Select your village manually below.");
      return;
    }
    setLocMsg("Requesting one-time location check to match your nearest Maharashtra village...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch("/api/v1/locations/resolve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              accuracyM: Math.round(pos.coords.accuracy),
              mode: "gps",
            }),
          });
          if (res.ok) {
            const data = await res.json();
            const best = data.candidates?.[0];
            if (best) {
              setSelectedVillage(best.villageCode);
              setLocMsg(`Matched near ${best.nameEn}, ${best.talukaNameEn} Taluka (±${Math.round(pos.coords.accuracy)} m).`);
              return;
            }
          }
          setLocMsg("Outside Maharashtra pilot area. Select your village manually below.");
        } catch {
          setLocMsg("Could not resolve GPS offline. Select your village manually below.");
        }
      },
      () => {
        setLocMsg("Location permission declined. Manual village selection remains open below.");
      },
      { timeout: 8000 }
    );
  };

  const activeCrop = CROPS_SHOWCASE.find((c) => c.id === selectedCropId) ?? CROPS_SHOWCASE[0];

  return (
    <>
      {/* CHAPTER 01 — THE LIVING FARMLAND */}
      <section
        id="chapter-01"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setPointer({ x: nx, y: ny });
        }}
        className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#10251C] text-[#F5F3E8]"
      >
        {/* Parallax Floating Island Artwork */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform: `translate3d(${pointer.x * -14}px, ${pointer.y * -10}px, 0) scale(1.06)`,
          }}
        >
          <img
            src="/images/chapter1-island.jpg"
            alt="Floating agricultural island with terraced crops, irrigation channels, and exposed soil roots"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10251C] via-[#10251C]/78 to-[#10251C]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10251C] via-transparent to-[#10251C]/60" />
        </div>

        {/* Subtle Floating Soil Particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { top: "22%", left: "18%", size: 5, opacity: 0.45 },
            { top: "38%", left: "72%", size: 7, opacity: 0.35 },
            { top: "64%", left: "48%", size: 4, opacity: 0.5 },
            { top: "28%", left: "86%", size: 6, opacity: 0.3 },
          ].map((p, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#D7B76B] animate-pulse"
              style={{ top: p.top, left: p.left, width: p.size, height: p.size, opacity: p.opacity }}
            />
          ))}
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#BCEB68]/30 font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
              <span>Chapter 01 · The Living Farmland</span>
            </div>

            <div className="relative">
              <h1
                style={{ fontFamily: "Manrope, sans-serif" }}
                className="text-[40px] sm:text-[56px] lg:text-[64px] font-extrabold tracking-tight leading-[1.03] text-[#F5F3E8]"
              >
                Every great harvest begins{" "}
                <span className="text-[#BCEB68]">beneath the surface.</span>
              </h1>
              {/* Foreground Botanical Leaf Overlap for Natural Depth */}
              <svg
                aria-hidden="true"
                viewBox="0 0 140 80"
                className="hidden sm:block pointer-events-none absolute -bottom-5 -left-6 w-28 h-16 opacity-85"
                style={{ transform: `translate3d(${pointer.x * 16}px, ${pointer.y * 10}px, 0)` }}
              >
                <path d="M12 72 C24 35, 62 12, 118 16 C86 48, 52 68, 12 72 Z" fill="#BCEB68" fillOpacity="0.28" stroke="#BCEB68" strokeWidth="1.5" />
                <path d="M12 72 C48 48, 82 32, 118 16" stroke="#BCEB68" strokeWidth="1.5" fill="none" />
              </svg>
            </div>

            <p className="text-[17px] sm:text-[19px] text-[#F5F3E8]/85 leading-relaxed max-w-xl">
              Understand your soil, discover suitable crops and make informed farming decisions with intelligent
              agricultural insights.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/farm"
                className="h-12 px-6 rounded-xl bg-[#BCEB68] hover:bg-[#a9dc52] text-[#10251C] text-[15px] font-bold inline-flex items-center gap-2 transition-colors shadow-lg"
              >
                <span>Explore Your Farmland</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#chapter-02"
                className="h-12 px-6 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-[#F5F3E8] text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Discover How It Works</span>
              </a>
            </div>
          </div>

          {/* Environmental Data Markers */}
          <div className="lg:col-span-5 flex flex-col gap-3 lg:items-end">
            <div className="w-full max-w-sm rounded-2xl bg-[#10251C]/75 backdrop-blur-md border border-white/15 p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#D7B76B]">
                <span>ISRIC SOILGRIDS · 250 M</span>
                <span>ESTIMATED</span>
              </div>
              <p className="text-[15px] font-semibold text-[#F5F3E8]">
                Topsoil pH &amp; Organic Carbon Baseline
              </p>
              <p className="text-[12px] text-[#F5F3E8]/75">
                Map estimates are clearly separated from Soil Health Card lab tests—never mixed silently.
              </p>
            </div>
            <div className="w-full max-w-sm rounded-2xl bg-[#10251C]/75 backdrop-blur-md border border-white/15 p-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#BCEB68]">
                <span>OPEN-METEO · ASIA/KOLKATA</span>
                <span>{liveWeather?.sourceStatus === "live" ? "LIVE" : "READY"}</span>
              </div>
              <p className="text-[15px] font-semibold text-[#F5F3E8]">
                {liveWeather?.current?.tempC !== null && liveWeather?.current?.tempC !== undefined
                  ? `${liveWeather.current.tempC}°C · ${liveWeather.current.conditionLabel}`
                  : "7-Day Area Forecast & Rain Windows"}
              </p>
            </div>
          </div>
        </div>

        {/* Minimal Scroll Indicator */}
        <a
          href="#chapter-02"
          aria-label="Scroll to Beneath the Surface"
          className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1 text-[11px] font-mono text-[#F5F3E8]/70 hover:text-[#BCEB68]"
        >
          <span>SCROLL</span>
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* CHAPTER 02 — BENEATH THE SURFACE */}
      <section id="chapter-02" className="relative py-20 sm:py-24 bg-[#162C22] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D7B76B]">
              Chapter 02 · Beneath the Surface
            </span>
            <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
              Understand what your soil is telling you.
            </h2>
            <p className="text-[16px] text-[#F5F3E8]/80">
              Select any soil hotspot below to inspect how it affects crops—and whether it comes from a 250 m map estimate or requires a laboratory Soil Health Card.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Underground Soil Cross-Section */}
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/15 min-h-[360px] bg-[#10251C]">
              <img
                src="/images/chapter2-soil.jpg"
                alt="Underground soil cross-section with roots and moisture"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10251C]/85 via-transparent to-[#10251C]/35" />

              {SOIL_HOTSPOTS.map((hs) => {
                const isActive = activeHotspot.id === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setActiveHotspot(hs)}
                    aria-label={`Inspect ${hs.label}`}
                    style={{ left: `${hs.xPct}%`, top: `${hs.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-[#BCEB68] text-[#10251C] border-white scale-105 shadow-lg z-20"
                        : "bg-[#10251C]/85 text-[#F5F3E8] border-[#BCEB68]/45 hover:border-[#BCEB68] z-10"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${hs.status === "estimated" ? "bg-[#D7B76B]" : "bg-white/60"}`} />
                    <span>{hs.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Hotspot Detail + Animated Soil DNA SVG */}
            <div className="lg:col-span-5 rounded-2xl bg-[#10251C]/90 border border-white/15 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] text-[#BCEB68]">{activeHotspot.label}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold ${
                      activeHotspot.status === "estimated"
                        ? "bg-[#D7B76B]/20 text-[#D7B76B] border border-[#D7B76B]/40"
                        : "bg-white/10 text-[#F5F3E8]/80 border border-white/20"
                    }`}
                  >
                    {activeHotspot.status === "estimated" ? "ESTIMATED (MAP)" : "UNAVAILABLE (NEEDS LAB)"}
                  </span>
                </div>
                <p className="text-[20px] font-bold text-[#F5F3E8]">{activeHotspot.displayValue}</p>
                <p className="text-[12px] font-mono text-[#F5F3E8]/65">{activeHotspot.sourceNote}</p>
                <p className="text-[14px] text-[#F5F3E8]/85 leading-relaxed pt-1">{activeHotspot.meaning}</p>
              </div>

              {/* Soil DNA SVG Visualization */}
              <div className="rounded-xl bg-[#162C22] border border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#F5F3E8]/70">
                  <span>SOIL DNA PROFILE</span>
                  <span>MEASURED vs ESTIMATED vs UNAVAILABLE</span>
                </div>
                <svg viewBox="0 0 320 56" className="w-full h-14" aria-label="Soil DNA data status visualization">
                  {SOIL_HOTSPOTS.map((hs, idx) => {
                    const x = 14 + idx * 52;
                    const barH = hs.status === "estimated" ? 30 : 12;
                    const fill = hs.status === "estimated" ? "#D7B76B" : "#475569";
                    return (
                      <g key={hs.id}>
                        <rect x={x} y={40 - barH} width="26" height={barH} rx="5" fill={fill} opacity={activeHotspot.id === hs.id ? 1 : 0.65} />
                        <text x={x + 13} y="53" textAnchor="middle" fill="#F5F3E8" fontSize="9" fontFamily="monospace">
                          {hs.id.toUpperCase()}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <Link href="/soil-report" className="text-[13px] font-semibold text-[#BCEB68] hover:underline inline-flex items-center gap-1.5">
                  <span>Upload Soil Health Card for lab-verified readings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 03 — LOCATION INTELLIGENCE */}
      <section id="chapter-03" className="relative py-20 sm:py-24 overflow-hidden bg-[#10251C] text-[#F5F3E8] border-t border-white/10">
        <div className="absolute inset-0 opacity-25">
          <img src="/images/chapter3-aerial.jpg" alt="Aerial farmland plots in Maharashtra" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#10251C] via-[#10251C]/70 to-[#10251C]" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
              Chapter 03 · Location Intelligence
            </span>
            <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
              Your land. Your conditions. Your decisions.
            </h2>
            <p className="text-[15px] text-[#F5F3E8]/80 leading-relaxed">
              Share your one-time location or pick your village manually to load area weather and regional soil context. Location alone cannot measure exact field chemistry—you always confirm your actual plot.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRequestLocation}
                className="h-11 px-4 rounded-xl bg-[#BCEB68] hover:bg-[#a9dc52] text-[#10251C] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
                <span>Use My Location</span>
              </button>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#BCEB68] absolute left-3 pointer-events-none" />
                <select
                  aria-label="Select Maharashtra village manually"
                  value={selectedVillage}
                  onChange={(e) => setSelectedVillage(e.target.value)}
                  className="h-11 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-[14px] text-[#F5F3E8] cursor-pointer"
                >
                  {villages.map((v) => (
                    <option key={v.code} value={v.code} className="text-[#10251C]">
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {locMsg && (
              <p className="text-[13px] text-[#BCEB68] bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                {locMsg}
              </p>
            )}
          </div>

          {/* Scientific Radar + Live Weather Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 rounded-2xl bg-[#162C22]/90 backdrop-blur-md border border-[#BCEB68]/25 p-5 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-[#BCEB68]/40 flex items-center justify-center relative shrink-0">
                <Radar className="w-7 h-7 text-[#BCEB68]" />
                <span className="absolute inset-1 rounded-full border border-[#BCEB68]/25 animate-ping" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-[#D7B76B]">TERRAIN &amp; WEATHER SCAN</p>
                <p className="text-[17px] font-bold text-[#F5F3E8]">
                  {liveWeather?.areaLabel ?? "Chhatrapati Sambhajinagar Pilot"}
                </p>
                <p className="text-[12px] text-[#F5F3E8]/75">
                  Regional pattern: Kharif Soybean, Paddy &amp; Onion · Black cotton &amp; clay-loam belt
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/8 border border-white/12 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[12px] text-[#BCEB68]">
                <Thermometer className="w-4 h-4" />
                <span>Temperature &amp; Humidity</span>
              </div>
              <p className="font-mono text-[22px] font-bold">
                {liveWeather?.current?.tempC !== null && liveWeather?.current?.tempC !== undefined
                  ? `${liveWeather.current.tempC}°C`
                  : "Unavailable"}
              </p>
              <p className="text-[12px] text-[#F5F3E8]/70">
                {liveWeather?.current?.humidityPct !== null && liveWeather?.current?.humidityPct !== undefined
                  ? `Humidity ${liveWeather.current.humidityPct}%`
                  : liveWeather?.current?.conditionLabel ?? "Open-Meteo Asia/Kolkata"}
              </p>
            </div>

            <div className="rounded-2xl bg-white/8 border border-white/12 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[12px] text-[#D7B76B]">
                <CloudRain className="w-4 h-4" />
                <span>Rain &amp; Wind</span>
              </div>
              <p className="font-mono text-[22px] font-bold">
                {liveWeather?.rows?.[0]?.precipitationMm !== null && liveWeather?.rows?.[0]?.precipitationMm !== undefined
                  ? `${liveWeather.rows[0].precipitationMm} mm`
                  : "Unavailable"}
              </p>
              <p className="text-[12px] text-[#F5F3E8]/70 flex items-center gap-1">
                <Wind className="w-3.5 h-3.5" />
                <span>
                  {liveWeather?.current?.windSpeedKmh !== null && liveWeather?.current?.windSpeedKmh !== undefined
                    ? `${liveWeather.current.windSpeedKmh} km/h`
                    : liveWeather?.peakRainWindow?.summaryText ?? "Short-term forecast"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 04 — CROP MATCH ENGINE */}
      <section id="chapter-04" className="py-20 sm:py-24 bg-[#162C22] text-[#F5F3E8] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#BCEB68]">
                Chapter 04 · Crop Match Engine
              </span>
              <h2 style={{ fontFamily: "Manrope, sans-serif" }} className="text-[32px] sm:text-[42px] font-bold leading-tight">
                Grow what your land is ready for.
              </h2>
              <p className="text-[15px] text-[#F5F3E8]/80">
                Suitability is evaluated from water reliability, drainage, and soil evidence—never guaranteed yields.
              </p>
            </div>
            <Link
              href="/compare"
              className="h-10 px-5 rounded-xl bg-[#BCEB68] text-[#10251C] text-[14px] font-bold inline-flex items-center gap-2 self-start md:self-auto"
            >
              <span>Open Full Crop Comparison</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              {CROPS_SHOWCASE.map((crop) => {
                const selected = crop.id === selectedCropId;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCropId(crop.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? "bg-[#10251C] border-[#BCEB68] shadow-lg"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-bold text-[#F5F3E8]">{crop.name}</span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#BCEB68]/20 text-[#BCEB68]">
                        {crop.suitability}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#F5F3E8]/70 mt-1">{crop.season} · Water: {crop.water}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 rounded-2xl bg-[#10251C] border border-white/15 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-[22px] font-bold text-[#F5F3E8]">{activeCrop.name}</h3>
                  <p className="font-mono text-[12px] text-[#D7B76B]">Confidence: {activeCrop.confidence}</p>
                </div>
                <div className="flex items-center gap-1.5 bg-white/8 rounded-xl p-1">
                  {["Seedling", "Vegetative", "Flowering", "Mature"].map((st, idx) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setGrowthStage(idx)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        growthStage === idx ? "bg-[#BCEB68] text-[#10251C]" : "text-[#F5F3E8]/75"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress Indicator + SVG Growth Illustration */}
              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-mono">
                  <span className="text-[#F5F3E8]/75">Estimated Compatibility Index</span>
                  <span className="text-[#BCEB68]">{activeCrop.suitabilityPct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#896044] via-[#D7B76B] to-[#BCEB68] transition-all duration-500"
                    style={{ width: `${activeCrop.suitabilityPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <p className="font-mono text-[10px] text-[#BCEB68]">WATER NEED</p>
                  <p className="font-semibold mt-1 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-[#BCEB68]" />
                    <span>{activeCrop.water}</span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <p className="font-mono text-[10px] text-[#D7B76B]">SOIL FIT</p>
                  <p className="font-semibold mt-1 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-[#D7B76B]" />
                    <span>{activeCrop.soil}</span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <p className="font-mono text-[10px] text-[#F5F3E8]/60">STAGE FOCUS</p>
                  <p className="font-semibold mt-1">
                    {["Root establishment", "Canopy & weeding", "Peak moisture care", "Harvest readiness"][growthStage]}
                  </p>
                </div>
              </div>

              <p className="text-[14px] text-[#F5F3E8]/85 leading-relaxed border-t border-white/10 pt-4">
                {activeCrop.note}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
