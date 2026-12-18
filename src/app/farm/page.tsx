"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  Plus,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  FlaskConical,
  Edit3,
  Trash2,
  LogIn,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { FieldSetupSheet, type ConfirmedFieldPayload } from "@/components/FieldSetupSheet";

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
  waterReliability: "reliable" | "moderate" | "uncertain" | "rainfed_only" | "unknown";
  drainage: "well_drained" | "moderate" | "poor" | "waterlogging_prone" | "unknown";
  previousCrop?: string | null;
  plannedCrop?: string | null;
  hasSavedPin?: boolean;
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
  return (
    <AppShell>
      <Suspense fallback={<div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading field profile...</div>}>
        <FarmContent />
      </Suspense>
    </AppShell>
  );
}

function FarmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    loadingUser,
    demoLogin,
    selectedVillageCode,
    guestVillageSelected,
    setSelectedVillageCode,
    activeFieldId,
    setActiveFieldId,
    setupSkipped,
    setSetupSkipped,
    t,
  } = useFarmWise();

  const rawNext = searchParams.get("next");
  const safeNext = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null;
  const setupParam = searchParams.get("setup") === "1";
  const editLocationParam = searchParams.get("editLocation") === "1";
  const returnToRentals = searchParams.get("returnTo") === "rentals";

  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [villageQuery, setVillageQuery] = useState("");
  const [fields, setFields] = useState<FieldItem[]>([]);
  const [fieldsLoaded, setFieldsLoaded] = useState(false);
  const [activeField, setActiveField] = useState<FieldItem | null>(null);
  const [soilEvidence, setSoilEvidence] = useState<SoilReading[]>([]);
  const [mapEstimate, setMapEstimate] = useState<any>(null);

  const [setupSheetOpen, setSetupSheetOpen] = useState(false);
  const [setupSheetMode, setSetupSheetMode] = useState<"onboarding" | "edit_location">("onboarding");

  const [editOpen, setEditOpen] = useState(false);
  const [editWaterRel, setEditWaterRel] = useState<FieldItem["waterReliability"]>("unknown");
  const [editDrainage, setEditDrainage] = useState<FieldItem["drainage"]>("moderate");
  const [editSeason, setEditSeason] = useState<FieldItem["season"]>("kharif");
  const [editPlannedCrop, setEditPlannedCrop] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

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
      setFieldsLoaded(true);
      return;
    }
    const res = await fetch("/api/v1/fields", { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      const list = (data.fields ?? []) as FieldItem[];
      setFields(list);
      const preferred =
        (activeFieldId && list.find((f) => f.id === activeFieldId)) ||
        list[0] ||
        null;
      setActiveField(preferred);
      if (preferred && preferred.id !== activeFieldId) {
        setActiveFieldId(preferred.id);
      }
      if (preferred) {
        setEditWaterRel(preferred.waterReliability);
        setEditDrainage(preferred.drainage);
        setEditSeason(preferred.season);
        setEditPlannedCrop(preferred.plannedCrop ?? preferred.previousCrop ?? "");
      }
      setFieldsLoaded(true);
    } else {
      setFieldsLoaded(true);
    }
  }, [user, activeFieldId, setActiveFieldId]);

  const loadSoil = useCallback(async (fieldId: string, isCancelled?: () => boolean) => {
    const res = await fetch(`/api/v1/fields/${fieldId}/soil`, { credentials: "include" });
    if (isCancelled?.()) return;
    if (res.ok) {
      const data = await res.json();
      if (isCancelled?.()) return;
      setSoilEvidence(data.evidence ?? []);
      setMapEstimate(data.mapEstimate ?? null);
    }
  }, []);

  useEffect(() => {
    loadVillages(villageQuery);
  }, [loadVillages, villageQuery]);

  useEffect(() => {
    if (!loadingUser) {
      loadFields();
    }
  }, [loadingUser, loadFields]);

  useEffect(() => {
    if (!fieldsLoaded || !user) return;
    if (editLocationParam) {
      setSetupSheetMode(fields.length ? "edit_location" : "onboarding");
      setSetupSheetOpen(true);
      return;
    }
    if (setupParam) {
      setSetupSheetMode("onboarding");
      setSetupSheetOpen(true);
      return;
    }
    if (fields.length === 0 && !setupSkipped) {
      setSetupSheetMode("onboarding");
      setSetupSheetOpen(true);
    }
  }, [fieldsLoaded, user, fields.length, setupSkipped, setupParam, editLocationParam]);

  useEffect(() => {
    if (!activeField || !user) return;
    let cancelled = false;
    loadSoil(activeField.id, () => cancelled).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeField, user, loadSoil]);

  const handleConfirmSetupSave = async (payload: ConfirmedFieldPayload) => {
    if (!user) return;
    if (setupSheetMode === "edit_location" && activeField) {
      const res = await fetch(`/api/v1/fields/${activeField.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          version: activeField.version,
          villageCode: payload.villageCode,
          savePin: payload.savePin,
          point: payload.point ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message ?? "Could not update location.");
      }
      setSelectedVillageCode(payload.villageCode, false);
      setSetupSheetOpen(false);
      setFeedback("Field location updated.");
      await loadFields();
      if (returnToRentals) router.push("/rentals");
      return;
    }

    const res = await fetch("/api/v1/fields", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message ?? "Could not save field.");
    }
    setSelectedVillageCode(payload.villageCode, false);
    setActiveFieldId(data.field.id);
    setSetupSheetOpen(false);
    setFeedback("Field confirmed and saved.");
    await loadFields();
    if (safeNext || returnToRentals) {
      router.push(safeNext ?? "/rentals");
    }
  };

  const handleForgetLocation = async () => {
    if (!activeField) return;
    const res = await fetch(`/api/v1/fields/${activeField.id}/location`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      setSetupSheetOpen(false);
      setFeedback("Saved precise field pin cleared. Village-level location remains active.");
      await loadFields();
    }
  };

  const handleSaveFieldEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeField) return;
    setSavingEdit(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/fields/${activeField.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          version: activeField.version,
          waterReliability: editWaterRel,
          drainage: editDrainage,
          season: editSeason,
          plannedCrop: editPlannedCrop.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error?.message ?? "Could not update field details.");
      } else {
        setEditOpen(false);
        setFeedback("Field conditions saved.");
        await loadFields();
      }
    } finally {
      setSavingEdit(false);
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

  const handleSwitchField = (fieldId: string) => {
    const f = fields.find((x) => x.id === fieldId);
    if (!f) return;
    setActiveField(f);
    setActiveFieldId(f.id);
    setEditWaterRel(f.waterReliability);
    setEditDrainage(f.drainage);
    setEditSeason(f.season);
    setEditPlannedCrop(f.plannedCrop ?? f.previousCrop ?? "");
  };

  return (
    <div className="space-y-6 fw-enter">
      <SectionBanner
        eyebrow="Step 1 · Field & soil evidence"
        title="My farm and soil profile"
        subtitle="Locate your field via GPS or LGD village directory and keep lab soil tests separate from 250 m map estimates."
        art="farm"
      >
        {user ? (
          <>
            <button
              type="button"
              onClick={() => {
                setSetupSheetMode("onboarding");
                setSetupSheetOpen(true);
              }}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add a field</span>
            </button>
            <Link
              href="/dashboard"
              className="h-10 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Open dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/login?next=${encodeURIComponent("/farm")}`}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </Link>
            <button
              type="button"
              onClick={() => demoLogin("u_meera")}
              className="h-10 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold cursor-pointer"
            >
              Load Meera’s demo farm
            </button>
          </div>
        )}
      </SectionBanner>

      {feedback && (
        <div role="status" className="dash-card border-[#C7EE94] bg-[#ECFAD9] px-4 py-3 text-[14px] font-medium text-[#062756] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4EA808] shrink-0" />
            <span>{feedback}</span>
          </div>
          {safeNext && (
            <Link href={safeNext} className="text-[13px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-1">
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}

      {!user && (
        <section className="dash-card p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-[18px] font-bold text-[#062756]">
              Choose your village to explore
            </h2>
            <p className="text-[13px] text-[#5C728A] mt-0.5">
              Selecting a village lets you inspect local weather, mandi quotes and rentals now—and prefills your field setup when you sign in.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="guest-village-search" className="block text-[13px] font-semibold text-[#062756] mb-1.5">
                Search by district, taluka or village
              </label>
              <input
                id="guest-village-search"
                type="text"
                value={villageQuery}
                onChange={(e) => setVillageQuery(e.target.value)}
                placeholder="Phulambri, Pimpri Raja, Paithan"
                className="w-full h-10 px-3.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
              />
            </div>
            <div>
              <label htmlFor="guest-village-select" className="block text-[13px] font-semibold text-[#062756] mb-1.5">
                Confirm village (parent taluka &amp; district included)
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#007A6E] absolute left-3 pointer-events-none" />
                <select
                  id="guest-village-select"
                  value={selectedVillageCode}
                  onChange={(e) => setSelectedVillageCode(e.target.value, true)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                >
                  {villages.map((v) => (
                    <option key={v.villageCode} value={v.villageCode}>
                      {v.nameEn} · {v.talukaNameEn} Taluka · {v.districtNameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard" className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5">
              <span>Explore general dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/compare" className="h-9 px-4 rounded-lg border border-[#DCE7E1] text-[#062756] text-[13px] font-semibold inline-flex items-center hover:bg-[#F4F8F6]">
              Compare crops
            </Link>
            <Link href="/rentals" className="h-9 px-4 rounded-lg border border-[#DCE7E1] text-[#062756] text-[13px] font-semibold inline-flex items-center hover:bg-[#F4F8F6]">
              Browse equipment
            </Link>
          </div>
        </section>
      )}

      {user && activeField && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 dash-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wider text-[#007A6E]">Selected field</p>
                <h2 className="text-[20px] font-bold text-[#062756]">
                  {activeField.name}
                </h2>
              </div>
              {fields.length > 1 && (
                <select
                  aria-label="Change field"
                  value={activeField.id}
                  onChange={(e) => handleSwitchField(e.target.value)}
                  className="h-9 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                >
                  {fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <dl className="divide-y divide-[#DCE7E1] text-[14px]">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-[#5C728A]">Village</dt>
                <dd className="font-semibold text-[#062756] text-right">
                  {activeField.village?.nameEn ?? activeField.villageCode} · {activeField.village?.talukaNameEn ?? "Taluka"} ·{" "}
                  {activeField.village?.districtNameEn ?? ""}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#5C728A]">Area</dt>
                <dd className="font-mono-figures font-semibold text-[#062756]">
                  {activeField.areaAcres} acres ({activeField.areaHectares} ha)
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#5C728A]">Season &amp; crop</dt>
                <dd className="capitalize font-semibold text-[#062756]">
                  {activeField.season}
                  {activeField.plannedCrop || activeField.previousCrop
                    ? ` · ${activeField.plannedCrop ?? activeField.previousCrop}`
                    : ""}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#5C728A]">Water reliability</dt>
                <dd className="capitalize font-semibold text-[#062756]">
                  {activeField.waterReliability.replace("_", " ")}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#5C728A]">Drainage</dt>
                <dd className="capitalize font-semibold text-[#062756]">
                  {activeField.drainage.replace("_", " ")}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#5C728A]">Location privacy</dt>
                <dd className="font-medium text-[#007A6E]">
                  {activeField.hasSavedPin ? "Precise pin retained" : "Village-level only"}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                data-guidance-id="farm_location_btn"
                type="button"
                onClick={() => {
                  setSetupSheetMode("edit_location");
                  setSetupSheetOpen(true);
                }}
                className="h-9 px-3 rounded-lg bg-[#E0F2EF] hover:bg-[#CBE9E3] text-[13px] font-semibold text-[#007A6E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Edit location</span>
              </button>

              <button
                data-guidance-id="farm_location_btn"
                type="button"
                onClick={() => setEditOpen((o) => !o)}
                className="h-9 px-3 rounded-lg bg-[#F4F8F6] hover:bg-[#E6ECF5] border border-[#DCE7E1] text-[13px] font-semibold text-[#062756] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit field</span>
              </button>

              {activeField.hasSavedPin && (
                <button
                  type="button"
                  onClick={handleForgetLocation}
                  className="h-9 px-3 rounded-lg border border-[#FECACA] text-[13px] font-semibold text-[#DC2626] hover:bg-[#FEE2E2] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Forget saved location</span>
                </button>
              )}
            </div>

            {editOpen && (
              <form onSubmit={handleSaveFieldEdits} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-3">
                <p className="text-[13px] font-bold text-[#062756]">Update crop &amp; water conditions</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Season</label>
                    <select
                      value={editSeason}
                      onChange={(e) => setEditSeason(e.target.value as any)}
                      className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                    >
                      <option value="kharif">Kharif</option>
                      <option value="rabi">Rabi</option>
                      <option value="summer">Summer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Planned crop</label>
                    <input
                      value={editPlannedCrop}
                      onChange={(e) => setEditPlannedCrop(e.target.value)}
                      placeholder="Rice (Paddy)"
                      className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Irrigation reliability</label>
                    <select
                      value={editWaterRel}
                      onChange={(e) => setEditWaterRel(e.target.value as any)}
                      className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                    >
                      <option value="reliable">Reliable through season</option>
                      <option value="moderate">Moderate (needs backup)</option>
                      <option value="uncertain">Uncertain</option>
                      <option value="rainfed_only">Rainfed only</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Drainage</label>
                    <select
                      value={editDrainage}
                      onChange={(e) => setEditDrainage(e.target.value as any)}
                      className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                    >
                      <option value="well_drained">Well drained</option>
                      <option value="moderate">Moderate</option>
                      <option value="poor">Poor</option>
                      <option value="waterlogging_prone">Waterlogging prone</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditOpen(false)} className="h-8 px-3 rounded-lg text-[12px] text-[#5C728A]">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="h-8 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    {savingEdit ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            )}

            <div className="pt-1 grid grid-cols-2 gap-2.5">
              <Link
                href={`/dashboard?fieldId=${encodeURIComponent(activeField.id)}`}
                className="h-10 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Field dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/compare"
                className="h-10 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
              >
                Compare crops
              </Link>
            </div>
          </div>

          <div id="soil-evidence" data-guidance-section="soil_evidence" className="lg:col-span-7 dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-bold text-[#062756]">Soil evidence</h2>
                <p className="text-[13px] text-[#5C728A]">
                  GPS locates the field; it cannot measure soil chemistry. Lab reports and 250 m map estimates are always kept separate.
                </p>
              </div>
                <button
                  type="button"
                  onClick={() => setShowSoilForm((s) => !s)}
                  className="h-10 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4 text-[#86EFAC]" />
                  <span>{t.addSoilTest}</span>
                </button>
            </div>

            {/* AI Soil Report Analyzer Entry Point */}
            <div className="rounded-xl bg-gradient-to-r from-[#E0F2EF]/70 to-[#ECFAD9]/70 border border-[#007A6E]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-bold text-[#062756]">Understand my report with AI</p>
                <p className="text-[12px] text-[#334E68]">
                  Upload your soil test report and let FarmWise AI explain it in simple language.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  data-guidance-id="farm_soil_centres_link"
                  href={`/soil-centres?fieldId=${encodeURIComponent(activeField.id)}`}
                  className="h-10 px-4 rounded-lg border border-[#007A6E] bg-white hover:bg-[#E0F2EF] text-[#007A6E] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Find Soil Testing Centre</span>
                </Link>
                <Link
                  href={`/soil-report?fieldId=${encodeURIComponent(activeField.id)}`}
                  className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Understand my report with AI</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {showSoilForm && (
              <form onSubmit={handleAddSoilTest} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-3">
                <p className="text-[13px] font-bold text-[#062756]">Enter Soil Health Card or lab reading</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Soil pH (in water)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="3"
                      max="10"
                      required
                      value={soilPh}
                      onChange={(e) => setSoilPh(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[14px] font-mono-figures text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Test date</label>
                    <input
                      type="date"
                      required
                      value={soilDate}
                      onChange={(e) => setSoilDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Lab / Card name</label>
                    <input
                      required
                      value={soilLab}
                      onChange={(e) => setSoilLab(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowSoilForm(false)} className="h-9 px-3 rounded-lg text-[13px] font-medium text-[#5C728A]">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSoil}
                    className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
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
                  className={`rounded-xl p-4 border ${
                    ev.sourceKind === "field_report"
                      ? "bg-[#ECFAD9]/60 border-[#C7EE94]"
                      : "bg-[#F4F8F6] border-[#DCE7E1]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#062756]">
                      Soil pH (water):{" "}
                      <span className="font-mono-figures text-[17px]">
                        {ev.value !== null ? ev.value.toFixed(1) : "Unknown"}
                      </span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        ev.sourceKind === "field_report"
                          ? "bg-[#ECFAD9] text-[#4EA808]"
                          : "bg-[#E6ECF5] text-[#062756]"
                      }`}
                    >
                      {ev.sourceKind === "field_report" ? "Field report (confirmed)" : "250 m map estimate"}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#5C728A] mt-1.5">
                    Source: {ev.sourceName} · Depth: {ev.depthCm[0]}–{ev.depthCm[1]} cm · Date: {ev.observedAt}
                    {ev.resolutionM ? ` · Grid: ${ev.resolutionM} m` : ""}
                  </p>
                </div>
              ))}

              {mapEstimate && mapEstimate.status === "NO_COVERAGE" && (
                <div className="rounded-xl p-4 bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                  <div className="text-[13px]">
                    <p className="font-bold text-[#062756]">
                      {t.soilTestNeeded} (No map coverage at this cell)
                    </p>
                    <p className="text-[#334E68] mt-0.5">
                      ISRIC SoilGrids returned NoData (-32768) for this coordinate. Add a Soil Health Card reading so crop checks do not have to guess.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {user && fieldsLoaded && !activeField && (
        <div className="dash-card p-6 sm:p-8 text-center space-y-3">
          <h2 className="text-[20px] font-bold text-[#062756]">
            No field saved yet
          </h2>
          <p className="text-[14px] text-[#334E68] max-w-md mx-auto">
            Choose your field so FarmWise can show local weather, crop suitability checks, mandi prices and nearby equipment.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setSetupSheetMode("onboarding");
                setSetupSheetOpen(true);
              }}
              className="h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold cursor-pointer"
            >
              Choose your field
            </button>
            <Link
              href="/dashboard"
              className="h-10 px-5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756] text-[14px] font-semibold inline-flex items-center"
            >
              Continue to general dashboard
            </Link>
          </div>
        </div>
      )}

      <FieldSetupSheet
        open={setupSheetOpen}
        initialVillageCode={activeField?.villageCode ?? selectedVillageCode}
        guestPrefilled={guestVillageSelected}
        mode={setupSheetMode}
        existingFieldName={activeField?.name}
        hasExistingPin={activeField?.hasSavedPin}
        onConfirmSave={handleConfirmSetupSave}
        onForgetLocation={activeField?.hasSavedPin ? handleForgetLocation : undefined}
        onSkip={() => {
          setSetupSkipped(true);
          setSetupSheetOpen(false);
          if (setupParam) {
            router.push("/dashboard");
          }
        }}
        onClose={() => setSetupSheetOpen(false)}
      />
    </div>
  );
}
