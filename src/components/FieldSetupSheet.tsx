"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Crosshair,
  MapPin,
  Search,
  Check,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Lock,
  X,
  Maximize2,
  Minimize2,
  Satellite,
  Map as MapIcon,
  Globe,
} from "lucide-react";
import { MaharashtraMap } from "@/components/MaharashtraMap";

export interface VillageOption {
  villageCode: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  talukaCode: string;
  talukaNameEn: string;
  districtCode: string;
  districtNameEn: string;
  centroid?: { lat: number; lon: number };
}

export interface ConfirmedFieldPayload {
  name: string;
  villageCode: string;
  area: number;
  areaUnit: "acre" | "ha";
  season: "kharif" | "rabi" | "summer";
  waterSource: string;
  waterReliability: "reliable" | "moderate" | "uncertain" | "rainfed_only" | "unknown";
  drainage: "well_drained" | "moderate" | "poor" | "waterlogging_prone" | "unknown";
  plannedCrop?: string;
  savePin: boolean;
  point?: { lat: number; lon: number; accuracyM?: number };
}

interface FieldSetupSheetProps {
  open: boolean;
  initialVillageCode?: string;
  guestPrefilled?: boolean;
  mode?: "onboarding" | "edit_location";
  existingFieldName?: string;
  hasExistingPin?: boolean;
  onConfirmSave: (payload: ConfirmedFieldPayload) => Promise<void>;
  onSkip: () => void;
  onClose?: () => void;
  onForgetLocation?: () => Promise<void>;
}

const MAHARASHTRA_BOUNDS = { minLat: 15.6, maxLat: 22.1, minLon: 72.6, maxLon: 80.9 };
const MAHARASHTRA_CENTER = { lat: 19.35, lon: 76.75 };

const MAHARASHTRA_FARMING_ZONES = [
  { id: "aurangabad", name: "Chhatrapati Sambhajinagar", crops: "Pilot · Rice, Onion, Soybean", lat: 19.88, lon: 75.34, isPilot: true },
  { id: "nashik", name: "Nashik · Niphad", crops: "Onion, Grapes, Vegetables", lat: 20.08, lon: 74.11, isPilot: false },
  { id: "pune", name: "Pune · Baramati", crops: "Sugarcane, Onion, Bajra", lat: 18.15, lon: 74.58, isPilot: false },
  { id: "kolhapur", name: "Kolhapur · Sangli", crops: "Paddy, Sugarcane, Turmeric", lat: 16.72, lon: 74.24, isPilot: false },
  { id: "nagpur", name: "Nagpur · Wardha", crops: "Cotton, Soybean, Oranges", lat: 21.05, lon: 78.85, isPilot: false },
  { id: "amravati", name: "Amravati · Akola", crops: "Soybean, Cotton, Tur", lat: 20.82, lon: 77.38, isPilot: false },
  { id: "solapur", name: "Solapur · Pandharpur", crops: "Jowar, Pomegranate, Pulses", lat: 17.67, lon: 75.55, isPilot: false },
  { id: "konkan", name: "Ratnagiri · Konkan", crops: "Kharif Paddy, Mango", lat: 17.02, lon: 73.32, isPilot: false },
];

function latLonToWorldPixel(lat: number, lon: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lon + 180) / 360) * scale;
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function worldPixelToLatLon(wx: number, wy: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom);
  const lon = (wx / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * wy) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return {
    lat: Number(Math.min(MAHARASHTRA_BOUNDS.maxLat, Math.max(MAHARASHTRA_BOUNDS.minLat, lat)).toFixed(4)),
    lon: Number(Math.min(MAHARASHTRA_BOUNDS.maxLon, Math.max(MAHARASHTRA_BOUNDS.minLon, lon)).toFixed(4)),
  };
}

function buildTileViewport(centerLat: number, centerLon: number, zoom: number) {
  const cp = latLonToWorldPixel(centerLat, centerLon, zoom);
  const cx = Math.floor(cp.x / 256);
  const cy = Math.floor(cp.y / 256);
  const cols = [cx - 1, cx, cx + 1];
  const rows = cp.y % 256 < 128 ? [cy - 1, cy] : [cy, cy + 1];
  const originX = cols[0] * 256;
  const originY = rows[0] * 256;
  const widthPx = cols.length * 256;
  const heightPx = rows.length * 256;
  return { zoom, cols, rows, originX, originY, widthPx, heightPx };
}

export function FieldSetupSheet({
  open,
  initialVillageCode = "548101",
  guestPrefilled = false,
  mode = "onboarding",
  existingFieldName,
  hasExistingPin = false,
  onConfirmSave,
  onSkip,
  onClose,
  onForgetLocation,
}: FieldSetupSheetProps) {
  const [step, setStep] = useState<"choice" | "confirm">(mode === "edit_location" ? "confirm" : "choice");
  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [talukaFilter, setTalukaFilter] = useState("all");
  const [selectedCode, setSelectedCode] = useState(initialVillageCode);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number | null>(null);
  const [pinCoords, setPinCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [pinMoved, setPinMoved] = useState(false);
  const [mapLoadFailed, setMapLoadFailed] = useState(false);
  const [mapFullscreen, setMapFullscreen] = useState(false);
  const [mapLayer, setMapLayer] = useState<"satellite" | "street">("satellite");
  const [mapScope, setMapScope] = useState<"maharashtra" | "field">("maharashtra");

  const [fieldName, setFieldName] = useState(existingFieldName ?? "My Main Plot");
  const [area, setArea] = useState("2");
  const [areaUnit, setAreaUnit] = useState<"acre" | "ha">("acre");
  const [season, setSeason] = useState<"kharif" | "rabi" | "summer">("kharif");
  const [waterSource, setWaterSource] = useState("Borewell");
  const [waterReliability, setWaterReliability] = useState<ConfirmedFieldPayload["waterReliability"]>("unknown");
  const [drainage, setDrainage] = useState<ConfirmedFieldPayload["drainage"]>("moderate");
  const [plannedCrop, setPlannedCrop] = useState("Rice (Paddy)");
  const [savePinConsent, setSavePinConsent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep(mode === "edit_location" ? "confirm" : "choice");
    setSelectedCode(initialVillageCode);
    if (existingFieldName) setFieldName(existingFieldName);
    setErrorMsg(null);
  }, [open, mode, initialVillageCode, existingFieldName]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/v1/locations")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d?.villages) return;
        setVillages(d.villages);
        const match = (d.villages as VillageOption[]).find((v) => v.villageCode === selectedCode) ?? d.villages[0];
        if (match?.centroid && !pinCoords) {
          setPinCoords(match.centroid);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, selectedCode, pinCoords]);

  const districts = useMemo(
    () => Array.from(new Set(villages.map((v) => v.districtNameEn))),
    [villages]
  );

  const talukas = useMemo(
    () =>
      Array.from(
        new Set(
          villages
            .filter((v) => districtFilter === "all" || v.districtNameEn === districtFilter)
            .map((v) => v.talukaNameEn)
        )
      ),
    [villages, districtFilter]
  );

  const filteredVillages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return villages.filter((v) => {
      if (districtFilter !== "all" && v.districtNameEn !== districtFilter) return false;
      if (talukaFilter !== "all" && v.talukaNameEn !== talukaFilter) return false;
      if (!q) return true;
      return (
        v.nameEn.toLowerCase().includes(q) ||
        v.talukaNameEn.toLowerCase().includes(q) ||
        v.districtNameEn.toLowerCase().includes(q) ||
        v.nameHi.includes(q) ||
        v.nameMr.includes(q)
      );
    });
  }, [villages, districtFilter, talukaFilter, searchQuery]);

  const selectedVillage = useMemo(
    () => villages.find((v) => v.villageCode === selectedCode) ?? villages[0] ?? null,
    [villages, selectedCode]
  );

  const resolveCoords = useCallback(async (lat: number, lon: number, accuracyM?: number) => {
    try {
      const res = await fetch("/api/v1/locations/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lon, accuracyM, mode: accuracyM !== undefined ? "gps" : "pin" }),
      });
      if (res.ok) {
        const data = await res.json();
        const best = data.candidates?.[0] as (VillageOption & { distanceKm: number }) | undefined;
        if (best) {
          setDistrictFilter("all");
          setTalukaFilter("all");
          setSearchQuery("");
          setSelectedCode(best.villageCode);
          setGpsStatus(
            accuracyM !== undefined
              ? accuracyM > 1000
                ? `Low GPS accuracy (±${accuracyM} m). Nearest match: ${best.nameEn}, ${best.talukaNameEn} Taluka, ${best.districtNameEn}. Confirm or search manually.`
                : `Detected near ${best.nameEn}, ${best.talukaNameEn} Taluka, ${best.districtNameEn} (±${accuracyM} m).`
              : `Pin moved to ${best.nameEn}, ${best.talukaNameEn} Taluka (${best.distanceKm} km from village centre).`
          );
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setGpsStatus(
          err.error?.message ?? "Location is outside the pilot boundary. Select your district, taluka and village manually."
        );
      }
    } catch {
      setGpsStatus("Could not resolve coordinates offline. Use district, taluka and village selection below.");
    }
  }, []);

  const handleUseLocation = () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStep("confirm");
      setGpsStatus("Device location is unavailable on this browser. Choose your village below.");
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setStep("confirm");
      setGpsStatus("Location requires HTTPS. Select your district, taluka and village manually.");
      return;
    }
    setGpsLoading(true);
    setGpsStatus("Requesting one-time location check (10 s timeout)...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGpsLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const accuracyM = Math.round(pos.coords.accuracy);
        setGpsAccuracyM(accuracyM);
        setPinCoords({ lat, lon });
        setPinMoved(true);
        setStep("confirm");
        await resolveCoords(lat, lon, accuracyM);
      },
      (geoErr) => {
        setGpsLoading(false);
        setStep("confirm");
        const denied = geoErr.code === geoErr.PERMISSION_DENIED;
        setGpsStatus(
          denied
            ? "Location permission was denied. You can search by district, taluka and village below."
            : "GPS signal timed out or was unavailable. Search by district, taluka and village below."
        );
      },
      { timeout: 10000, maximumAge: 0, enableHighAccuracy: false }
    );
  };

  const handleChooseVillage = () => {
    setStep("confirm");
    setTimeout(() => searchRef.current?.focus(), 60);
  };

  const activeCoords = pinCoords ?? selectedVillage?.centroid ?? { lat: 19.95, lon: 75.30 };
  const viewport = useMemo(() => {
    const zoom = mapScope === "maharashtra" ? 6 : 12;
    const center = mapScope === "maharashtra" ? MAHARASHTRA_CENTER : activeCoords;
    return buildTileViewport(center.lat, center.lon, zoom);
  }, [mapScope, activeCoords]);

  const toViewportPercent = useCallback(
    (lat: number, lon: number) => {
      const wp = latLonToWorldPixel(lat, lon, viewport.zoom);
      return {
        x: ((wp.x - viewport.originX) / viewport.widthPx) * 100,
        y: ((wp.y - viewport.originY) / viewport.heightPx) * 100,
      };
    },
    [viewport]
  );

  const handlePinMapClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pctX = (e.clientX - rect.left) / rect.width;
    const pctY = (e.clientY - rect.top) / rect.height;
    const wx = viewport.originX + pctX * viewport.widthPx;
    const wy = viewport.originY + pctY * viewport.heightPx;
    const next = worldPixelToLatLon(wx, wy, viewport.zoom);
    setPinCoords(next);
    setPinMoved(true);
    setGpsAccuracyM(null);
    await resolveCoords(next.lat, next.lon);
  };

  const handleNudgePin = async (dLat: number, dLon: number) => {
    const base = pinCoords ?? selectedVillage?.centroid ?? { lat: 19.95, lon: 75.30 };
    const next = {
      lat: Number(Math.min(MAHARASHTRA_BOUNDS.maxLat, Math.max(MAHARASHTRA_BOUNDS.minLat, base.lat + dLat)).toFixed(4)),
      lon: Number(Math.min(MAHARASHTRA_BOUNDS.maxLon, Math.max(MAHARASHTRA_BOUNDS.minLon, base.lon + dLon)).toFixed(4)),
    };
    setPinCoords(next);
    setPinMoved(true);
    setGpsAccuracyM(null);
    await resolveCoords(next.lat, next.lon);
  };

  const handleVillageSelectChange = (code: string) => {
    setSelectedCode(code);
    const v = villages.find((item) => item.villageCode === code);
    if (v?.centroid) {
      setPinCoords(v.centroid);
      setPinMoved(false);
      setGpsAccuracyM(null);
      setGpsStatus(`Selected ${v.nameEn}, ${v.talukaNameEn} Taluka, ${v.districtNameEn}.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      await onConfirmSave({
        name: fieldName.trim() || `${selectedVillage?.nameEn ?? "Farm"} Plot`,
        villageCode: selectedCode,
        area: Math.max(0.1, Number(area) || 2),
        areaUnit,
        season,
        waterSource: waterSource.trim() || "Borewell",
        waterReliability,
        drainage,
        plannedCrop: plannedCrop || undefined,
        savePin: savePinConsent && Boolean(pinCoords),
        point: savePinConsent && pinCoords
          ? { lat: pinCoords.lat, lon: pinCoords.lon, accuracyM: gpsAccuracyM ?? undefined }
          : undefined,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save field location.");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const pinPos = toViewportPercent(activeCoords.lat, activeCoords.lon);

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-setup-title"
      className="fixed inset-0 z-[1200] bg-[#062756]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div className="w-full sm:max-w-2xl bg-white border border-[#DCE7E1] rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#007A6E]">
              {mode === "edit_location" ? "Update field location" : "Optional field setup"}
            </p>
            <h2 id="field-setup-title" className="text-[24px] font-bold tracking-tight text-[#062756] leading-tight mt-0.5">
              Where is your field?
            </h2>
            <p className="text-[14px] text-[#334E68] mt-1">
              Choose your field so we can show local weather, mandi prices and nearby equipment.
            </p>
          </div>
          {(onClose || mode === "edit_location") && (
            <button
              type="button"
              aria-label="Close setup sheet"
              onClick={onClose ?? onSkip}
              className="w-9 h-9 rounded-lg border border-[#DCE7E1] flex items-center justify-center text-[#5C728A] hover:bg-[#F4F8F6] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {guestPrefilled && selectedVillage && (
          <div className="rounded-xl bg-[#ECFAD9] border border-[#C7EE94] px-4 py-3 text-[13px] text-[#062756] flex flex-wrap items-center justify-between gap-2">
            <span>
              Prefilled from your earlier selection:{" "}
              <strong>
                {selectedVillage.nameEn}, {selectedVillage.talukaNameEn} Taluka ({selectedVillage.districtNameEn})
              </strong>
            </span>
          </div>
        )}

        {step === "choice" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={gpsLoading}
                onClick={handleUseLocation}
                className="p-4 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-left space-y-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center gap-2 text-[15px] font-semibold">
                  <Crosshair className="w-4 h-4 text-[#86EFAC]" />
                  <span>{gpsLoading ? "Checking location..." : "Use my location"}</span>
                </div>
                <p className="text-[12px] text-[#E0F2EF]">
                  One-time location check (10 s limit). Works best when standing at the field.
                </p>
              </button>

              <button
                type="button"
                onClick={handleChooseVillage}
                className="p-4 rounded-xl bg-[#F4F8F6] hover:bg-[#E0F2EF] border border-[#DCE7E1] text-[#062756] text-left space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#062756]">
                  <MapPin className="w-4 h-4 text-[#57B809]" />
                  <span>Choose village</span>
                </div>
                <p className="text-[12px] text-[#334E68]">
                  Search by district, taluka and village. Ideal if you are at home or offline.
                </p>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#DCE7E1]">
              <p className="text-[12px] text-[#5C728A]">
                Village-level location is used by default. No background GPS tracking.
              </p>
              <button
                type="button"
                onClick={onSkip}
                className="h-9 px-4 rounded-lg text-[13px] font-semibold text-[#334E68] hover:bg-[#F4F8F6] cursor-pointer"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {step === "confirm" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[14px] font-bold text-[#062756]">
                Is this where your field is?
              </p>
              <button
                type="button"
                disabled={gpsLoading}
                onClick={handleUseLocation}
                className="h-8 px-3 rounded-lg bg-[#E0F2EF] hover:bg-[#CBE9E3] text-[#007A6E] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{gpsLoading ? "Locating..." : "Use my location"}</span>
              </button>
            </div>

            <p className="text-[12px] text-[#5C728A]">
              A farmer may be at home or in another village. Confirm the area below, search by district/taluka/village, or move the pin.
            </p>

            {gpsStatus && (
              <div
                role="status"
                className={`rounded-xl px-3.5 py-2.5 text-[13px] border flex items-start gap-2 ${
                  gpsAccuracyM && gpsAccuracyM > 1000
                    ? "bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]"
                    : "bg-[#F4F8F6] border-[#DCE7E1] text-[#062756]"
                }`}
              >
                {gpsAccuracyM && gpsAccuracyM > 1000 ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                ) : (
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#007A6E]" />
                )}
                <span>{gpsStatus}</span>
              </div>
            )}

            {/* Moveable Pin Locator */}
            <div
              className={
                mapFullscreen
                  ? "fixed inset-0 z-[1300] bg-white p-4 sm:p-6 flex flex-col gap-3"
                  : "rounded-xl border border-[#DCE7E1] bg-[#F4F8F6] p-3 space-y-2.5"
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="font-semibold text-[#062756]">
                  Detected area:{" "}
                  {selectedVillage
                    ? `${selectedVillage.nameEn}, ${selectedVillage.talukaNameEn} Taluka, ${selectedVillage.districtNameEn}`
                    : "Select village"}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMapScope((s) => (s === "maharashtra" ? "field" : "maharashtra"))}
                    className="h-7 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[#062756] hover:bg-[#E0F2EF] inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#007A6E]" />
                    <span>{mapScope === "maharashtra" ? "Zoom to pin" : "Whole Maharashtra"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMapLoadFailed(false);
                      setMapLayer((l) => (l === "satellite" ? "street" : "satellite"));
                    }}
                    className={`h-7 px-2.5 rounded-lg border inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                      mapLayer === "satellite"
                        ? "bg-[#062756] text-white border-[#062756]"
                        : "bg-white text-[#062756] border-[#DCE7E1] hover:bg-[#E0F2EF]"
                    }`}
                  >
                    {mapLayer === "satellite" ? (
                      <>
                        <Satellite className="w-3.5 h-3.5 text-[#86EFAC]" />
                        <span>Satellite</span>
                      </>
                    ) : (
                      <>
                        <MapIcon className="w-3.5 h-3.5 text-[#007A6E]" />
                        <span>Street</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFullscreen((fs) => !fs)}
                    aria-label={mapFullscreen ? "Exit full screen map" : "Open full screen map"}
                    title={mapFullscreen ? "Exit full screen" : "Full screen map"}
                    className="h-7 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[#062756] hover:bg-[#E0F2EF] inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                  >
                    {mapFullscreen ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5 text-[#007A6E]" />
                        <span>Exit full screen</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5 text-[#007A6E]" />
                        <span>Full screen</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <MaharashtraMap
                lat={activeCoords.lat}
                lon={activeCoords.lon}
                pinLabel={selectedVillage?.nameEn ?? "Field"}
                layer={mapLayer}
                scope={mapScope}
                fullscreen={mapFullscreen}
                onSelectCoords={async (nextLat, nextLon) => {
                  setPinCoords({ lat: nextLat, lon: nextLon });
                  setPinMoved(true);
                  setGpsAccuracyM(null);
                  await resolveCoords(nextLat, nextLon);
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#5C728A]">
                  Tap the area map or nudge the pin to match where your field sits.
                </span>
                <div className="inline-flex items-center gap-1">
                  <button type="button" aria-label="Move pin north" onClick={() => handleNudgePin(0.04, 0)} className="w-7 h-7 rounded bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#ECFAD9] cursor-pointer">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Move pin south" onClick={() => handleNudgePin(-0.04, 0)} className="w-7 h-7 rounded bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#ECFAD9] cursor-pointer">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Move pin west" onClick={() => handleNudgePin(0, -0.04)} className="w-7 h-7 rounded bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#ECFAD9] cursor-pointer">
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Move pin east" onClick={() => handleNudgePin(0, 0.04)} className="w-7 h-7 rounded bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#ECFAD9] cursor-pointer">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* District / Taluka / Village Disambiguation Search */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="setup-district" className="block text-[12px] font-medium text-[#334E68] mb-1">
                  District
                </label>
                <select
                  id="setup-district"
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    setTalukaFilter("all");
                  }}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                >
                  <option value="all">All districts</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="setup-taluka" className="block text-[12px] font-medium text-[#334E68] mb-1">
                  Taluka
                </label>
                <select
                  id="setup-taluka"
                  value={talukaFilter}
                  onChange={(e) => {
                    const nextTaluka = e.target.value;
                    setTalukaFilter(nextTaluka);
                    if (nextTaluka !== "all") {
                      const firstMatch = villages.find(
                        (v) =>
                          v.talukaNameEn === nextTaluka &&
                          (districtFilter === "all" || v.districtNameEn === districtFilter)
                      );
                      if (firstMatch) {
                        handleVillageSelectChange(firstMatch.villageCode);
                      }
                    }
                  }}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                >
                  <option value="all">All talukas</option>
                  {talukas.map((tl) => (
                    <option key={tl} value={tl}>{tl}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="setup-search" className="block text-[12px] font-medium text-[#334E68] mb-1">
                  Search village
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#5C728A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-search"
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Phulambri, Pimpri Raja"
                    className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="setup-village-list" className="block text-[12px] font-medium text-[#334E68] mb-1">
                Confirm village (district and taluka included for shared names)
              </label>
              <select
                id="setup-village-list"
                value={selectedCode}
                onChange={(e) => handleVillageSelectChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] font-medium text-[#062756]"
              >
                {filteredVillages.map((v) => (
                  <option key={v.villageCode} value={v.villageCode}>
                    {v.nameEn} · {v.talukaNameEn} Taluka · {v.districtNameEn}
                  </option>
                ))}
              </select>
            </div>

            {mode === "onboarding" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label htmlFor="setup-field-name" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Field name
                  </label>
                  <input
                    id="setup-field-name"
                    required
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                </div>
                <div>
                  <label htmlFor="setup-area" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Area
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="setup-area"
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] font-mono-figures text-[#062756]"
                    />
                    <select
                      aria-label="Area unit"
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value as "acre" | "ha")}
                      className="h-9 px-2 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] text-[#062756]"
                    >
                      <option value="acre">Acres</option>
                      <option value="ha">ha</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="setup-season" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Season &amp; crop
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      id="setup-season"
                      value={season}
                      onChange={(e) => setSeason(e.target.value as any)}
                      className="h-9 px-2 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] text-[#062756]"
                    >
                      <option value="kharif">Kharif</option>
                      <option value="rabi">Rabi</option>
                      <option value="summer">Summer</option>
                    </select>
                    <input
                      aria-label="Planned crop"
                      value={plannedCrop}
                      onChange={(e) => setPlannedCrop(e.target.value)}
                      placeholder="Rice / Soybean"
                      className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="setup-water-src" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Water source
                  </label>
                  <input
                    id="setup-water-src"
                    value={waterSource}
                    onChange={(e) => setWaterSource(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                </div>
                <div>
                  <label htmlFor="setup-water-rel" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Irrigation reliability
                  </label>
                  <select
                    id="setup-water-rel"
                    value={waterReliability}
                    onChange={(e) => setWaterReliability(e.target.value as any)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  >
                    <option value="unknown">Unsure / Not set</option>
                    <option value="reliable">Reliable through season</option>
                    <option value="moderate">Moderate (backup needed)</option>
                    <option value="uncertain">Uncertain</option>
                    <option value="rainfed_only">Rainfed only</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="setup-drainage" className="block text-[12px] font-medium text-[#334E68] mb-1">
                    Drainage
                  </label>
                  <select
                    id="setup-drainage"
                    value={drainage}
                    onChange={(e) => setDrainage(e.target.value as any)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  >
                    <option value="moderate">Moderate</option>
                    <option value="well_drained">Well drained</option>
                    <option value="poor">Poor</option>
                    <option value="waterlogging_prone">Waterlogging prone</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
              </div>
            )}

            {/* Separate privacy consent before retaining precise coordinates */}
            <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 space-y-2">
              <label className="flex items-start gap-2.5 text-[13px] text-[#062756] cursor-pointer">
                <input
                  type="checkbox"
                  checked={savePinConsent}
                  onChange={(e) => setSavePinConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded accent-[#007A6E]"
                />
                <span>
                  <strong className="font-semibold">Separately save precise field pin on my account (optional)</strong>
                  <span className="block text-[12px] text-[#5C728A]">
                    Leave unchecked to store only your village ({selectedVillage?.nameEn ?? "selected village"}). Weather, crops and equipment work at village level.
                  </span>
                </span>
              </label>

              {hasExistingPin && onForgetLocation && (
                <div className="flex items-center justify-between pt-2 border-t border-[#DCE7E1] text-[12px]">
                  <span className="inline-flex items-center gap-1.5 text-[#334E68]">
                    <Lock className="w-3.5 h-3.5 text-[#007A6E]" />
                    A precise pin is currently saved on this field.
                  </span>
                  <button
                    type="button"
                    onClick={onForgetLocation}
                    className="font-semibold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Forget saved location
                  </button>
                </div>
              )}
            </div>

            {errorMsg && (
              <p className="text-[13px] text-[#DC2626] bg-[#FEE2E2] rounded-lg px-3 py-2">{errorMsg}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCE7E1]">
              <button
                type="button"
                onClick={onSkip}
                className="h-10 px-4 rounded-lg text-[13px] font-semibold text-[#334E68] hover:bg-[#F4F8F6] cursor-pointer"
              >
                Skip for now
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? "Saving field..." : "Confirm and save field"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(dialog, document.body);
  }
  return dialog;
}
