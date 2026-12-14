"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Crosshair, Plus, CheckCircle2, AlertCircle, ArrowRight, FlaskConical } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { ACRE_TO_HA } from "@/domain";

interface VillageOption {
  villageCode: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  talukaNameEn: string;
  districtNameEn: string;
}

interface FieldItem {
  id: string;
  name: string;
  villageCode: string;
  village?: VillageOption | null;
  areaAcres: number;
  areaHectares: number;
  season: "kharif" | "rabi" | "summer";
  waterSource: string;
  waterReliability: string;
  drainage: string;
  previousCrop?: string | null;
  version: number;
}

interface SoilReading {
  id: string;
  property: string;
  value: number | null;
  unit: string;
  depthCm: [number, number];
  sourceKind: string;
  sourceName: string;
  observedAt: string;
  resolutionM?: number;
  confirmedByFarmer: boolean;
}

export default function FarmPage() {
  const { user, demoLogin, selectedVillageCode, setSelectedVillageCode, t } = useFarmWise();

  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [villageQuery, setVillageQuery] = useState("");
  const [fields, setFields] = useState<FieldItem[]>([]);
  const [activeField, setActiveField] = useState<FieldItem | null>(null);
  const [soilEvidence, setSoilEvidence] = useState<SoilReading[]>([]);
  const [mapEstimate, setMapEstimate] = useState<any>(null);

  // Location & GPS state
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number; accuracyM: number } | null>(null);

  // Create Field form
  const [showNewForm, setShowNewForm] = useState(false);
  const [name, setName] = useState("My Kharif Plot");
  const [area, setArea] = useState("2");
  const [areaUnit, setAreaUnit] = useState<"acre" | "ha">("acre");
  const [season, setSeason] = useState<"kharif" | "rabi" | "summer">("kharif");
  const [waterSource, setWaterSource] = useState("Borewell");
  const [waterReliability, setWaterReliability] = useState("uncertain");
  const [drainage, setDrainage] = useState("moderate");
  const [savingField, setSavingField] = useState(false);

  // Add Soil Test form
  const [showSoilForm, setShowSoilForm] = useState(false);
  const [soilPh, setSoilPh] = useState("6.8");
  const [soilLab, setSoilLab] = useState("Soil Health Card — Krishi Vigyan Kendra");
  const [soilDate, setSoilDate] = useState("2026-11-15");
  const [savingSoil, setSavingSoil] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadVillages = useCallback(async (q?: string) => {
    const res = await fetch(`/api/v1/locations${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    if (res.ok) {
      const data = await res.json();
      setVillages(data.villages ?? []);
    }
  }, []);

  const loadFields = useCallback(async () => {
    if (!user) {
      setFields([]);
      setActiveField(null);
      return;
    }
    const res = await fetch("/api/v1/fields", { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      const list = data.fields ?? [];
      setFields(list);
      if (list.length > 0 && !activeField) {
        setActiveField(list[0]);
      }
    }
  }, [user, activeField]);

  const loadSoil = useCallback(async (fieldId: string) => {
    const res = await fetch(`/api/v1/fields/${fieldId}/soil`, { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      setSoilEvidence(data.evidence ?? []);
      setMapEstimate(data.mapEstimate ?? null);
    }
  }, []);

  useEffect(() => {
    loadVillages(villageQuery);
  }, [loadVillages, villageQuery]);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  useEffect(() => {
    if (activeField && user) {
      loadSoil(activeField.id);
    }
  }, [activeField, user, loadSoil]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Device location is unavailable in this browser. Select your village manually below.");
      return;
    }
    setGpsStatus("Requesting one-time location fix (10 s timeout)...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lon = Number(pos.coords.longitude.toFixed(5));
        const accuracyM = Math.round(pos.coords.accuracy);
        setGpsCoords({ lat, lon, accuracyM });
        const res = await fetch("/api/v1/locations/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat, lon, accuracyM, mode: "gps" }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.candidates?.[0]) {
            setSelectedVillageCode(data.candidates[0].villageCode);
            setGpsStatus(`Location resolved within ${accuracyM} m. Nearest village: ${data.candidates[0].nameEn} (${data.candidates[0].talukaNameEn} Taluka).`);
          }
        } else {
          const err = await res.json();
          setGpsStatus(err.error?.message ?? "Outside pilot boundary. Select your village manually.");
        }
      },
      () => {
        setGpsStatus("Location permission was denied or timed out. You can select your district, taluka and village manually below.");
      },
      { timeout: 10000, maximumAge: 0, enableHighAccuracy: false }
    );
  };

  const handleCreateField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await demoLogin("u_meera");
    }
    setSavingField(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          villageCode: selectedVillageCode,
          area: Number(area),
          areaUnit,
          season,
          waterSource,
          waterReliability,
          drainage,
          point: gpsCoords ? { lat: gpsCoords.lat, lon: gpsCoords.lon, accuracyM: gpsCoords.accuracyM } : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error?.message ?? "Could not save field.");
      } else {
        setFeedback("Field saved.");
        setShowNewForm(false);
        await loadFields();
        setActiveField(data.field);
      }
    } finally {
      setSavingField(false);
    }
  };

  const handleAddSoilTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeField) return;
    setSavingSoil(true);
    try {
      const res = await fetch(`/api/v1/fields/${activeField.id}/soil-tests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          property: "ph_water",
          value: Number(soilPh),
          unit: "pH",
          depthCm: [0, 15],
          testDate: soilDate,
          labName: soilLab,
        }),
      });
      if (res.ok) {
        setShowSoilForm(false);
        await loadSoil(activeField.id);
        setFeedback("Soil Health Card test added and marked as confirmed lab evidence.");
      }
    } finally {
      setSavingSoil(false);
    }
  };

  const convertedArea =
    areaUnit === "acre"
      ? `${(Number(area || 0) * ACRE_TO_HA).toFixed(3)} ha`
      : `${(Number(area || 0) / ACRE_TO_HA).toFixed(3)} acres`;

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">Step 1 · Field &amp; soil evidence</p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              My farm and soil profile
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {!user && (
              <button
                type="button"
                onClick={() => demoLogin("u_meera")}
                className="h-11 px-4 rounded-[8px] bg-[#E5EFE7] text-[#00665C] text-[15px] font-medium hover:bg-[#D5E6D9] transition-colors"
              >
                Load Meera’s demo farm
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNewForm((s) => !s)}
              className="h-11 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#00524A] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Add a field</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="rounded-[10px] bg-[#E5EFE7] border border-[#00665C]/25 px-4 py-3 text-[15px] text-[#10263B] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00665C] shrink-0" strokeWidth={1.5} />
            <span>{feedback}</span>
          </div>
        )}

        {/* Location & Village Selector (always works even when GPS is denied) */}
        <section className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-medium text-[#10263B]">Field location</h2>
              <p className="text-[14px] text-[#5C6F82]">
                Tap “Use my location” when standing at your field, or choose your village manually if you are at home.
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseGps}
              className="h-11 px-4 rounded-[8px] bg-[#EFECE3] hover:bg-[#E5E0D3] text-[#10263B] text-[15px] font-medium inline-flex items-center gap-2 shrink-0 transition-colors"
            >
              <Crosshair className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />
              <span>Use my location</span>
            </button>
          </div>

          {gpsStatus && (
            <p className="text-[14px] text-[#3D5265] bg-[#F8F7F1] border border-[#10263B]/10 rounded-[8px] px-3.5 py-2.5">
              {gpsStatus}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="village-search" className="block text-[14px] font-medium text-[#3D5265] mb-1.5">
                Search village or taluka (LGD directory)
              </label>
              <input
                id="village-search"
                type="text"
                value={villageQuery}
                onChange={(e) => setVillageQuery(e.target.value)}
                placeholder="Type Phulambri, Pimpri Raja, Karmad"
                className="w-full h-11 px-3.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
              />
            </div>
            <div>
              <label htmlFor="village-select" className="block text-[14px] font-medium text-[#3D5265] mb-1.5">
                Confirm village (parent taluka shown for duplicate names)
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#00665C] absolute left-3 pointer-events-none" strokeWidth={1.5} />
                <select
                  id="village-select"
                  value={selectedVillageCode}
                  onChange={(e) => setSelectedVillageCode(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                >
                  {villages.map((v) => (
                    <option key={v.villageCode} value={v.villageCode}>
                      {v.nameEn} · {v.talukaNameEn} Taluka ({v.districtNameEn})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* New Field Form */}
        {showNewForm && (
          <form onSubmit={handleCreateField} className="rounded-[14px] bg-[#FFFFFF] border border-[#00665C]/30 p-5 sm:p-6 space-y-5">
            <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">New field details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">Field name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">
                  Area ({convertedArea})
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px] font-mono-figures"
                  />
                  <select
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.target.value as "acre" | "ha")}
                    className="h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                  >
                    <option value="acre">Acres</option>
                    <option value="ha">Hectares</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">Season</label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as any)}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                >
                  <option value="kharif">Kharif (Monsoon)</option>
                  <option value="rabi">Rabi (Winter)</option>
                  <option value="summer">Summer</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">Water source</label>
                <input
                  required
                  value={waterSource}
                  onChange={(e) => setWaterSource(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">How much water can you rely on?</label>
                <select
                  value={waterReliability}
                  onChange={(e) => setWaterReliability(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                >
                  <option value="reliable">Reliable through season</option>
                  <option value="moderate">Moderate (needs backup)</option>
                  <option value="uncertain">Uncertain</option>
                  <option value="rainfed_only">Rainfed only</option>
                  <option value="unknown">I don’t know</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#3D5265] mb-1">Rainwater drainage</label>
                <select
                  value={drainage}
                  onChange={(e) => setDrainage(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[16px]"
                >
                  <option value="well_drained">Well drained (clears fast)</option>
                  <option value="moderate">Moderate</option>
                  <option value="poor">Poor (stands 2+ days)</option>
                  <option value="waterlogging_prone">Waterlogging prone</option>
                  <option value="unknown">I don’t know</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="h-11 px-4 rounded-[8px] bg-[#EFECE3] text-[#10263B] text-[15px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingField}
                className="h-11 px-5 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
              >
                {savingField ? "Saving..." : "Save field"}
              </button>
            </div>
          </form>
        )}

        {/* Active Field Summary & Soil Evidence */}
        {activeField ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Field Summary Card */}
            <div className="lg:col-span-5 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] text-[#5C6F82]">Selected field</p>
                  <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">{activeField.name}</h2>
                </div>
                {fields.length > 1 && (
                  <select
                    aria-label="Switch field"
                    value={activeField.id}
                    onChange={(e) => {
                      const f = fields.find((x) => x.id === e.target.value);
                      if (f) setActiveField(f);
                    }}
                    className="h-9 px-2.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[14px]"
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <dl className="divide-y divide-[#10263B]/8 text-[15px]">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5C6F82]">Village</dt>
                  <dd className="font-medium text-[#10263B] text-right">
                    {activeField.village?.nameEn ?? activeField.villageCode} ({activeField.village?.talukaNameEn ?? "Taluka"})
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5C6F82]">Area</dt>
                  <dd className="font-mono-figures font-medium text-[#10263B]">
                    {activeField.areaAcres} acres ({activeField.areaHectares} ha)
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5C6F82]">Season</dt>
                  <dd className="capitalize font-medium text-[#10263B]">{activeField.season}</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5C6F82]">Water reliability</dt>
                  <dd className="capitalize font-medium text-[#10263B]">{activeField.waterReliability.replace("_", " ")}</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5C6F82]">Drainage</dt>
                  <dd className="capitalize font-medium text-[#10263B]">{activeField.drainage.replace("_", " ")}</dd>
                </div>
              </dl>

              <Link
                href="/compare"
                className="w-full h-11 rounded-[8px] bg-[#00665C] hover:bg-[#00524A] text-[#FFFFFF] text-[15px] font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <span>Compare crops for this field</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            {/* Soil Evidence Ledger */}
            <div className="lg:col-span-7 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">Soil evidence</h2>
                  <p className="text-[14px] text-[#5C6F82]">
                    GPS locates the field; it cannot measure soil chemistry. Lab reports and 250 m map estimates are always kept separate.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSoilForm((s) => !s)}
                  className="h-10 px-4 rounded-[8px] bg-[#EFECE3] hover:bg-[#E5E0D3] text-[#10263B] text-[14px] font-medium inline-flex items-center gap-2 shrink-0 transition-colors"
                >
                  <FlaskConical className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />
                  <span>{t.addSoilTest}</span>
                </button>
              </div>

              {showSoilForm && (
                <form onSubmit={handleAddSoilTest} className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/12 p-4 space-y-3">
                  <p className="text-[14px] font-medium text-[#10263B]">Enter Soil Health Card or lab reading</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[13px] text-[#5C6F82] mb-1">Soil pH (in water)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="3"
                        max="10"
                        required
                        value={soilPh}
                        onChange={(e) => setSoilPh(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[15px] font-mono-figures"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] text-[#5C6F82] mb-1">Test date</label>
                      <input
                        type="date"
                        required
                        value={soilDate}
                        onChange={(e) => setSoilDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[15px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] text-[#5C6F82] mb-1">Lab / Card name</label>
                      <input
                        required
                        value={soilLab}
                        onChange={(e) => setSoilLab(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[15px]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSoilForm(false)}
                      className="h-9 px-3 rounded-[8px] text-[14px] text-[#5C6F82]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingSoil}
                      className="h-9 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[14px] font-medium"
                    >
                      {savingSoil ? "Saving..." : "Save lab reading"}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {soilEvidence.map((ev) => (
                  <div
                    key={ev.id}
                    className={`rounded-[10px] p-4 border ${
                      ev.sourceKind === "field_report"
                        ? "bg-[#E5EFE7]/60 border-[#00665C]/25"
                        : "bg-[#F8F7F1] border-[#10263B]/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[14px] font-medium text-[#10263B]">
                        Soil pH (water):{" "}
                        <span className="font-mono-figures text-[17px]">
                          {ev.value !== null ? ev.value.toFixed(1) : "Unknown"}
                        </span>
                      </span>
                      <span className="text-[12px] font-mono-figures px-2.5 py-1 rounded-[6px] bg-[#FFFFFF] border border-[#10263B]/12 text-[#3D5265]">
                        {ev.sourceKind === "field_report" ? "Field report (confirmed)" : "Map estimate"}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#5C6F82] mt-1.5">
                      Source: {ev.sourceName} · Depth: {ev.depthCm[0]}–{ev.depthCm[1]} cm · Date: {ev.observedAt}
                      {ev.resolutionM ? ` · Grid: ${ev.resolutionM} m` : ""}
                    </p>
                  </div>
                ))}

                {mapEstimate && mapEstimate.status === "NO_COVERAGE" && (
                  <div className="rounded-[10px] p-4 bg-[#FFFBEB] border border-[#B45309]/25 flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div className="text-[14px]">
                      <p className="font-medium text-[#10263B]">{t.soilTestNeeded} (No map coverage at this cell)</p>
                      <p className="text-[#3D5265] mt-0.5">
                        ISRIC SoilGrids returned NoData (-32768) for this coordinate. Add a Soil Health Card reading so crop checks do not have to guess.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-8 text-center space-y-3">
            <p className="text-[16px] text-[#3D5265]">
              Sign in with a demo farmer account or add a new field to inspect soil evidence and save crop plans.
            </p>
            <button
              type="button"
              onClick={() => demoLogin("u_meera")}
              className="h-11 px-5 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
            >
              Sign in as Meera (Demo Farmer)
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
