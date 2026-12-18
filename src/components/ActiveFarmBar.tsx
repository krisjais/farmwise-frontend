"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Sprout, Ruler, ChevronDown, PlusCircle, AlertCircle } from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import type { LocaleCode } from "@/domain";

export interface ActiveFieldOption {
  id: string;
  name: string;
  villageCode: string;
  village: {
    villageCode: string;
    nameEn: string;
    talukaNameEn: string;
    districtNameEn: string;
  } | null;
  districtCode: string;
  areaAcres: number;
  areaHectares: number;
  season: "kharif" | "rabi" | "summer";
  waterSource: string;
  waterReliability: "reliable" | "moderate" | "uncertain" | "rainfed_only" | "unknown";
  drainage: "well_drained" | "moderate" | "poor" | "unknown";
  previousCrop: string | null;
  plannedCrop: string | null;
  hasSavedPin: boolean;
  version: number;
}

const LABELS: Record<
  LocaleCode,
  {
    activeFarm: string;
    loading: string;
    noFarms: string;
    addFarm: string;
    acres: string;
    crop: string;
    notSet: string;
    loadError: string;
  }
> = {
  "en-IN": {
    activeFarm: "Active Farm",
    loading: "Loading your farms...",
    noFarms: "No saved farms yet. Add your field to sync weather, soil, crops, and budget.",
    addFarm: "Add / manage farms",
    acres: "acres",
    crop: "Selected crop",
    notSet: "Not selected",
    loadError: "Unable to load saved farms right now.",
  },
  "hi-IN": {
    activeFarm: "सक्रिय खेत",
    loading: "आपके खेत लोड हो रहे हैं...",
    noFarms: "अभी कोई सहेजा गया खेत नहीं है। मौसम, मिट्टी, फसल और बजट जोड़ने के लिए खेत जोड़ें।",
    addFarm: "खेत जोड़ें / बदलें",
    acres: "एकड़",
    crop: "चुनी हुई फसल",
    notSet: "चयनित नहीं",
    loadError: "अभी सहेजे गए खेत लोड नहीं हो सके।",
  },
  "mr-IN": {
    activeFarm: "सक्रिय शेत",
    loading: "तुमची शेते लोड होत आहेत...",
    noFarms: "अजून कोणतेही शेत जतन केलेले नाही. हवामान, माती, पिके आणि बजेटसाठी शेत जोडा.",
    addFarm: "शेत जोडा / बदला",
    acres: "एकर",
    crop: "निवडलेले पीक",
    notSet: "निवडलेले नाही",
    loadError: "सध्या जतन केलेली शेते लोड करता आली नाहीत.",
  },
};

export function ActiveFarmBar({
  onFieldResolved,
}: {
  onFieldResolved?: (field: ActiveFieldOption | null) => void;
}) {
  const { user, locale, activeFieldId, setActiveFieldId } = useFarmWise();
  const [fields, setFields] = useState<ActiveFieldOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const l = LABELS[locale] ?? LABELS["en-IN"];

  useEffect(() => {
    if (!user) {
      setFields([]);
      onFieldResolved?.(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch("/api/v1/fields", { credentials: "include", signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load fields");
        return r.json();
      })
      .then((data) => {
        const list = (data.fields ?? []) as ActiveFieldOption[];
        setFields(list);
        if (list.length === 0) {
          onFieldResolved?.(null);
          return;
        }
        const matched = activeFieldId ? list.find((f) => f.id === activeFieldId) : null;
        if (matched) {
          onFieldResolved?.(matched);
        } else {
          // Only select first field when no valid activeFieldId exists
          setActiveFieldId(list[0].id);
          onFieldResolved?.(list[0]);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(l.loadError);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [user, activeFieldId, setActiveFieldId, onFieldResolved, l.loadError]);

  if (!user) return null;

  if (loading && fields.length === 0) {
    return (
      <div className="rounded-2xl bg-[#F4F8FA] border border-[#DCE7EE] px-4 py-3 text-[13px] text-[#5C728A]">
        {l.loading}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[13px] text-[#B91C1C] flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="rounded-2xl bg-[#F4F8FA] border border-[#DCE7EE] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#5C728A]">
        <span>{l.noFarms}</span>
        <Link
          href="/farm"
          className="inline-flex items-center gap-1.5 font-semibold text-[#007A6E] hover:underline"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{l.addFarm}</span>
        </Link>
      </div>
    );
  }

  const current = fields.find((f) => f.id === activeFieldId) ?? fields[0];
  const villageDisplay = current.village
    ? `${current.village.nameEn}, ${current.village.districtNameEn}`
    : current.villageCode;

  return (
    <div className="rounded-2xl bg-white border border-[#DCE7EE] px-4 py-3.5 shadow-[0_2px_10px_rgba(6,39,86,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="px-2.5 py-1 rounded-full bg-[#E0F2EF] text-[#007A6E] font-mono text-[11px] font-bold uppercase tracking-wider">
          {l.activeFarm}
        </span>

        <div className="relative">
          <select
            data-guidance-id="dashboard_farm_selector"
            aria-label={l.activeFarm}
            value={current.id}
            onChange={(e) => setActiveFieldId(e.target.value)}
            className="appearance-none bg-[#F8FBFD] border border-[#CBD5E1] rounded-xl pl-3.5 pr-9 py-2 text-[14px] font-bold text-[#062756] cursor-pointer focus:outline-none focus:border-[#007A6E]"
          >
            {fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.village?.nameEn ?? f.villageCode})
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#5C728A] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#5C728A]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#007A6E]" />
          <span className="font-medium text-[#062756]">{villageDisplay}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Ruler className="w-3.5 h-3.5 text-[#007A6E]" />
          <span className="font-medium text-[#062756]">
            {current.areaAcres} {l.acres}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sprout className="w-3.5 h-3.5 text-[#15803D]" />
          <span>
            {l.crop}:{" "}
            <strong className="text-[#062756]">{current.plannedCrop || l.notSet}</strong>
          </span>
        </span>
        <Link
          href="/farm"
          className="text-[12px] font-semibold text-[#007A6E] hover:underline ml-auto lg:ml-0"
        >
          {l.addFarm}
        </Link>
      </div>
    </div>
  );
}
