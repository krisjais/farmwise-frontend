"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  RefreshCw,
  Volume2,
  Square,
  MessageSquareText,
  Clock,
  Sprout,
  IndianRupee,
  Tractor,
  FlaskConical,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { AskFarmWisePanel } from "@/components/AskFarmWisePanel";
import { FieldSetupSheet, type ConfirmedFieldPayload } from "@/components/FieldSetupSheet";
import { HeroGreetingBanner, KpiSparkCard } from "@/components/DashboardWidgets";
import { formatINR } from "@/domain";
import { isSpeechSynthesisAvailable, speakText, stopSpeaking } from "@/lib/i18n";

interface FieldSummary {
  id: string;
  name: string;
  villageCode: string;
  village?: { nameEn: string; talukaNameEn: string; districtNameEn: string } | null;
  areaAcres: number;
  season: string;
  hasSavedPin?: boolean;
  version: number;
}

const VILLAGES = [
  { code: "548101", label: "Phulambri · Phulambri Taluka · Chhatrapati Sambhajinagar" },
  { code: "548102", label: "Wadod Bazar · Phulambri Taluka · Chhatrapati Sambhajinagar" },
  { code: "548201", label: "Pimpri Raja · Aurangabad Taluka · Chhatrapati Sambhajinagar" },
  { code: "549458", label: "Bidkin · Paithan Taluka · Chhatrapati Sambhajinagar" },
  { code: "548401", label: "Lasur Station · Gangapur Taluka · Chhatrapati Sambhajinagar" },
  { code: "548501", label: "Karmad · Aurangabad Taluka · Chhatrapati Sambhajinagar" },
];

const IST_CLOCK = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function formatIst(iso: string | null | undefined): string {
  if (!iso) return "Time unavailable";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return iso;
  return `${IST_CLOCK.format(new Date(ms))} IST`;
}

export default function DashboardPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading dashboard...</div>}>
        <DashboardContent />
      </Suspense>
    </AppShell>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const requestedFieldId = searchParams.get("fieldId");

  const {
    user,
    loadingUser,
    locale,
    t,
    selectedVillageCode,
    guestVillageSelected,
    setSelectedVillageCode,
    activeFieldId,
    setActiveFieldId,
    setupSkipped,
    setSetupSkipped,
    voiceTtsEnabled,
    preferredVoiceUri,
  } = useFarmWise();

  const [fields, setFields] = useState<FieldSummary[]>([]);
  const [fieldsLoaded, setFieldsLoaded] = useState(false);
  const [snapshot, setSnapshot] = useState<any>(null);
  const [generalSnapshot, setGeneralSnapshot] = useState<any>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [hourlyModalOpen, setHourlyModalOpen] = useState(false);
  const [setupSheetOpen, setSetupSheetOpen] = useState(false);
  const [setupSheetMode, setSetupSheetMode] = useState<"onboarding" | "edit_location">("onboarding");
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const [speakingSummary, setSpeakingSummary] = useState(false);
  const [summarySpeechNote, setSummarySpeechNote] = useState<string | null>(null);

  const [proposedWater, setProposedWater] = useState<"reliable" | "rainfed_only" | "uncertain" | null>(null);
  const [previewResult, setPreviewResult] = useState<any[] | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [savingWater, setSavingWater] = useState(false);

  const snapshotCacheRef = useRef<Map<string, any>>(new Map());
  const dashboardSeqRef = useRef<number>(0);
  const waterSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    dashboardSeqRef.current += 1;
    snapshotCacheRef.current.clear();
    setSnapshot(null);
    setProposedWater(null);
    setPreviewResult(null);
    stopSpeaking();
    setSpeakingSummary(false);
  }, [user?.id]);

  const loadFields = useCallback(async () => {
    if (!user) {
      setFields([]);
      setFieldsLoaded(true);
      return;
    }
    const res = await fetch("/api/v1/fields", { credentials: "include" });
    if (res.ok) {
      const d = await res.json();
      const list = (d.fields ?? []) as FieldSummary[];
      setFields(list);
      const targetId =
        (requestedFieldId && list.some((f) => f.id === requestedFieldId) && requestedFieldId) ||
        (activeFieldId && list.some((f) => f.id === activeFieldId) && activeFieldId) ||
        list[0]?.id ||
        null;
      if (targetId && targetId !== activeFieldId) {
        setActiveFieldId(targetId);
      }
    }
    setFieldsLoaded(true);
  }, [user, requestedFieldId, activeFieldId, setActiveFieldId]);

  useEffect(() => {
    if (!loadingUser) {
      loadFields();
    }
  }, [loadingUser, loadFields]);

  const loadFieldDashboard = useCallback(
    async (fieldId: string, refresh = false) => {
      if (!user) return;
      const seq = ++dashboardSeqRef.current;

      const cacheKey = `${user.id}:${fieldId}`;
      const cached = !refresh ? snapshotCacheRef.current.get(cacheKey) : null;
      if (cached && cached.field?.id) {
        setSnapshot(cached);
      } else {
        setSnapshot(null);
      }

      setLoadingDashboard(true);
      setDashboardError(null);
      setProposedWater(null);
      setPreviewResult(null);

      try {
        const res = await fetch(
          `/api/v1/fields/${encodeURIComponent(fieldId)}/dashboard${refresh ? "?refresh=true" : ""}`,
          { credentials: "include" }
        );
        if (dashboardSeqRef.current !== seq) return;
        const rawText = await res.text();
        if (dashboardSeqRef.current !== seq) return;
        let data: any = {};
        if (rawText) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = {};
          }
        }
        if (!res.ok) {
          setDashboardError(data?.error?.message ?? "Could not load field dashboard.");
          return;
        }
        if (!data || !data.field || !data.field.id) {
          setDashboardError("Received an incomplete field dashboard response.");
          return;
        }
        snapshotCacheRef.current.set(cacheKey, data);
        setSnapshot(data);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("fw:snapshot-synced", { detail: data }));
        }
      } catch {
        if (dashboardSeqRef.current !== seq) return;
        setDashboardError("Network error while loading field dashboard.");
      } finally {
        if (dashboardSeqRef.current === seq) setLoadingDashboard(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user || !fieldsLoaded) return;
    const currentId = activeFieldId && fields.some((f) => f.id === activeFieldId) ? activeFieldId : fields[0]?.id ?? null;
    if (currentId) {
      loadFieldDashboard(currentId, false);
      return () => {
        dashboardSeqRef.current += 1;
      };
    }
    if (fields.length === 0 && !setupSkipped) {
      setSetupSheetMode("onboarding");
      setSetupSheetOpen(true);
    }
  }, [user, fieldsLoaded, activeFieldId, fields, setupSkipped, loadFieldDashboard]);

  useEffect(() => {
    if (loadingUser) return;
    if (user && fields.length > 0) return;
    let cancelled = false;
    fetch(`/api/v1/dashboard/general?villageCode=${encodeURIComponent(selectedVillageCode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setGeneralSnapshot(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [loadingUser, user, fields.length, selectedVillageCode]);

  const currentFieldSummary = useMemo(
    () => fields.find((f) => f.id === (snapshot?.field?.id ?? activeFieldId)) ?? fields[0] ?? null,
    [fields, snapshot?.field?.id, activeFieldId]
  );

  const handleFieldSwitch = (nextFieldId: string) => {
    setActiveFieldId(nextFieldId);
  };

  const handlePreviewWater = async (choice: "reliable" | "rainfed_only" | "uncertain") => {
    if (!snapshot?.field?.id) return;
    setProposedWater(choice);
    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/v1/fields/${snapshot.field.id}/preview-edit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ waterReliability: choice }),
      });
      if (res.ok) {
        const d = await res.json();
        setPreviewResult(d.previewCrops ?? null);
      }
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirmWaterSave = async () => {
    if (!snapshot?.field?.id || !proposedWater) return;
    setSavingWater(true);
    try {
      const res = await fetch(`/api/v1/fields/${snapshot.field.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          version: snapshot.field.version,
          waterReliability: proposedWater,
        }),
      });
      if (res.ok) {
        setProposedWater(null);
        setPreviewResult(null);
        await loadFieldDashboard(snapshot.field.id, true);
      }
    } finally {
      setSavingWater(false);
    }
  };

  const handleConfirmSetupSave = async (payload: ConfirmedFieldPayload) => {
    if (!user) return;
    if (setupSheetMode === "edit_location" && snapshot?.field?.id) {
      const res = await fetch(`/api/v1/fields/${snapshot.field.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          version: snapshot.field.version,
          villageCode: payload.villageCode,
          savePin: payload.savePin,
          point: payload.point ?? null,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error?.message ?? "Could not update location.");
      setSetupSheetOpen(false);
      await loadFields();
      await loadFieldDashboard(snapshot.field.id, true);
      return;
    }
    const res = await fetch("/api/v1/fields", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error?.message ?? "Could not save field.");
    setSetupSheetOpen(false);
    setActiveFieldId(d.field.id);
    await loadFields();
  };

  const handleForgetLocation = async () => {
    if (!snapshot?.field?.id) return;
    const res = await fetch(`/api/v1/fields/${snapshot.field.id}/location`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      setSetupSheetOpen(false);
      await loadFields();
      await loadFieldDashboard(snapshot.field.id, true);
    }
  };

  const spokenSummaryText = useMemo(() => {
    const w = snapshot?.weather?.data ?? generalSnapshot?.weather;
    const f = snapshot?.field;
    const plan = snapshot?.earnings?.plan;
    const areaText = f ? `${f.name} in ${f.villageName}, ${f.areaAcres} acres.` : "Selected pilot area.";
    const tempText =
      w && w.current?.tempC !== null && w.current?.tempC !== undefined
        ? `Temperature is ${w.current.tempC}°C. ${w.peakRainWindow?.summaryText ?? ""}`
        : "Live weather is unavailable.";
    const earnText = plan
      ? `Saved costs ${formatINR(plan.totalCostPaise)}, projected ${plan.isLoss ? "loss" : "profit"} ${formatINR(Math.abs(plan.projectedNetPaise))}.`
      : "";

    if (locale === "hi-IN") {
      const tempHi = w?.current?.tempC !== null && w?.current?.tempC !== undefined ? `${w.current.tempC} डिग्री सेल्सियस` : "उपलब्ध नहीं";
      return `${f ? `${f.villageName} में ${f.name}` : "चयनित क्षेत्र"}। तापमान ${tempHi}। ${w?.peakRainWindow?.summaryText ?? ""}`;
    }
    if (locale === "mr-IN") {
      const tempMr = w?.current?.tempC !== null && w?.current?.tempC !== undefined ? `${w.current.tempC} अंश सेल्सिअस` : "उपलब्ध नाही";
      return `${f ? `${f.villageName} येथील ${f.name}` : "निवडलेले गाव"}. तापमान ${tempMr}. ${w?.peakRainWindow?.summaryText ?? ""}`;
    }
    return `${areaText} ${tempText} ${earnText}`.trim();
  }, [snapshot, generalSnapshot, locale]);

  const handleToggleListenSummary = () => {
    setSummarySpeechNote(null);
    if (speakingSummary) {
      stopSpeaking();
      setSpeakingSummary(false);
      return;
    }
    if (!voiceTtsEnabled) {
      setSummarySpeechNote("Spoken audio is turned off in Ask FarmWise AI voice settings.");
      return;
    }
    if (!isSpeechSynthesisAvailable()) {
      setSummarySpeechNote("Speech output is not supported on this browser; full text is shown below.");
      return;
    }
    setSpeakingSummary(true);
    const ok = speakText(spokenSummaryText, locale, () => setSpeakingSummary(false), preferredVoiceUri);
    if (!ok) {
      setSpeakingSummary(false);
      setSummarySpeechNote("Speech output is not supported on this browser.");
    }
  };

  const weatherData = snapshot?.weather?.data ?? generalSnapshot?.weather ?? null;
  const mandiData = snapshot?.earnings?.mandi ?? generalSnapshot?.mandi ?? null;
  const equipmentList = snapshot?.equipment?.items ?? generalSnapshot?.equipment ?? [];
  const isDemoVisible = Boolean(user?.isDemo || snapshot?.isDemoEnvironment || generalSnapshot?.isDemoEnvironment);

  return (
    <>
      <div className="space-y-5 fw-enter">
        {/* Hero Greeting Banner with Floating 3D Isometric Land (visible on phone and desktop) */}
        <HeroGreetingBanner
          greeting={user ? `${user.name}${isDemoVisible ? ` · ${t.demoDataLabel}` : ""}` : `Guest exploration · ${t.demoDataLabel}`}
          headline={
            snapshot?.field
              ? `${snapshot.field.name} · ${snapshot.field.villageName}`
              : `${generalSnapshot?.village?.nameEn ?? "Maharashtra Pilot"} overview`
          }
          subtitle={
            snapshot?.field
              ? `${snapshot.field.talukaName} Taluka · ${snapshot.field.districtName} · ${snapshot.field.areaAcres} acres (${snapshot.field.areaHectares} ha) · ${snapshot.field.season}`
              : t.heroSupport
          }
          quote="Clear field evidence and honest rental prices turn seasonal uncertainty into confident decisions."
          art="land"
        >
          {user && fields.length > 0 && (
            <>
              {fields.length > 1 && (
                <select
                  aria-label={t.changeField}
                  value={currentFieldSummary?.id ?? ""}
                  onChange={(e) => handleFieldSwitch(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white border border-[#D4E4DC] text-[13px] font-medium text-[#062756] cursor-pointer"
                >
                  {fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => {
                  setSetupSheetMode("edit_location");
                  setSetupSheetOpen(true);
                }}
                className="h-9 px-3.5 rounded-lg bg-white hover:bg-[#F4F8F6] border border-[#D4E4DC] text-[13px] font-semibold text-[#062756] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#007A6E]" />
                <span>{t.editLocation}</span>
              </button>

              <button
                type="button"
                disabled={loadingDashboard}
                onClick={() => snapshot?.field?.id && loadFieldDashboard(snapshot.field.id, true)}
                className="h-9 px-3.5 rounded-lg bg-white hover:bg-[#F4F8F6] border border-[#D4E4DC] text-[13px] font-semibold text-[#062756] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#007A6E] ${loadingDashboard ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </>
          )}

          {(!user || fields.length === 0) && (
            user ? (
              <button
                type="button"
                onClick={() => {
                  setSetupSheetMode("onboarding");
                  setSetupSheetOpen(true);
                }}
                className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.chooseYourField}</span>
              </button>
            ) : (
              <Link
                href="/farm?setup=1"
                className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.chooseYourField}</span>
              </Link>
            )
          )}

          <button
            type="button"
            onClick={handleToggleListenSummary}
            className="h-9 px-3.5 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] text-[#3E8805] border border-[#C7EE94] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {speakingSummary ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speakingSummary ? t.stopAudio : t.listenSummary}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileChatOpen(true)}
            className="xl:hidden h-9 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <MessageSquareText className="w-4 h-4 text-[#86EFAC]" />
            <span>{t.askFarmWiseTitle}</span>
          </button>
        </HeroGreetingBanner>

        {/* Connected Farming Journey Strip */}
        <nav
          aria-label="Farming decision workflow"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
        >
          {[
            {
              step: "1",
              title: locale === "hi-IN" ? "मिट्टी जांच" : locale === "mr-IN" ? "माती तपासणी" : "Soil Report",
              href: activeFieldId ? `/soil-report?fieldId=${encodeURIComponent(activeFieldId)}` : "/soil-report",
            },
            {
              step: "2",
              title: locale === "hi-IN" ? "फसल तुलना" : locale === "mr-IN" ? "पीक तुलना" : "Crop Comparison",
              href: "/compare",
            },
            {
              step: "3",
              title: locale === "hi-IN" ? "बजट और ब्रेक-ईवन" : locale === "mr-IN" ? "बजेट व ब्रेक-इव्हन" : "Budget & Break-Even",
              href: "/budget",
            },
            {
              step: "4",
              title: locale === "hi-IN" ? "पास के उपकरण" : locale === "mr-IN" ? "जवळची अवजारे" : "Nearby Equipment",
              href: "/rentals",
            },
          ].map((item) => (
            <Link
              key={item.step}
              href={item.href}
              className="dash-card dash-card-interactive px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#062756]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#E0F2EF] text-[#007A6E] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <span className="truncate">{item.title}</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
            </Link>
          ))}
        </nav>

        {/* Mobile Quick Current Conditions Strip */}
        <div className="xl:hidden dash-card px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="font-mono-figures font-bold text-[#062756]">
            {weatherData?.current?.tempC !== null && weatherData?.current?.tempC !== undefined
              ? `${weatherData.current.tempC}°C`
              : "Temp unavailable"}
          </span>
          <span className="text-[#334E68] flex-1 min-w-0 truncate">
            {weatherData?.peakRainWindow?.summaryText ?? "Forecast loading"}
          </span>
          {snapshot?.field?.hasSavedPin && (
            <span className="px-2 py-0.5 rounded-full bg-[#ECFAD9] text-[#4EA808] text-[11px] font-semibold">
              Pin saved
            </span>
          )}
        </div>

        {summarySpeechNote && (
          <p className="dash-card px-4 py-2.5 text-[12px] text-[#334E68]">{summarySpeechNote}</p>
        )}

        {dashboardError && (
          <div role="alert" className="dash-card border-[#FECACA] bg-[#FEE2E2] px-4 py-3 text-[13px] text-[#DC2626] flex items-center justify-between gap-3">
            <span>{dashboardError}</span>
            {currentFieldSummary && (
              <button
                type="button"
                onClick={() => loadFieldDashboard(currentFieldSummary.id, true)}
                className="h-8 px-3 rounded-lg bg-[#DC2626] text-white text-[12px] font-semibold cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Main Split View: Field Summary Left + Open Ask FarmWise AI Panel Right */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-7 space-y-4 min-w-0">
            {/* Guest / Skipped General Exploration Bar */}
            {(!user || fields.length === 0) && (
              <div className="dash-card p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-[14px] font-bold text-[#062756]">
                    Viewing general conditions by village
                  </p>
                  <p className="text-[12px] text-[#5C728A]">
                    Save a field in My farm to run crop checks and keep a season budget.
                  </p>
                </div>
                <select
                  aria-label={t.villageLabel}
                  value={selectedVillageCode}
                  onChange={(e) => setSelectedVillageCode(e.target.value, true)}
                  className="h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] font-medium text-[#062756]"
                >
                  {VILLAGES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* KPI Spark Summary Row when Field is Active */}
            {snapshot?.field && (
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 fw-stagger-1">
                <KpiSparkCard
                  label="Planned Field Area"
                  value={`${snapshot.field.areaAcres} ac`}
                  delta={`${snapshot.field.areaHectares} ha · ${snapshot.field.season}`}
                  deltaTone="neutral"
                  icon={Sprout}
                  tone="navy"
                />
                {snapshot.earnings?.plan ? (
                  <KpiSparkCard
                    label={snapshot.earnings.plan.isLoss ? "Projected Loss" : "Expected Net Profit"}
                    value={`${snapshot.earnings.plan.isLoss ? "-" : "+"}${formatINR(Math.abs(snapshot.earnings.plan.projectedNetPaise))}`}
                    delta={`Cost ${formatINR(snapshot.earnings.plan.totalCostPaise)}`}
                    deltaTone={snapshot.earnings.plan.isLoss ? "danger" : "positive"}
                    icon={IndianRupee}
                    tone="leaf"
                  />
                ) : (
                  <KpiSparkCard
                    label="Nearby Equipment Savings"
                    value={equipmentList[0] ? `${equipmentList[0].savingPct}%` : "—"}
                    delta={equipmentList[0] ? `Saves ${formatINR(equipmentList[0].savingPaise)} vs. median` : "Browse rentals"}
                    deltaTone="positive"
                    icon={Tractor}
                    tone="teal"
                  />
                )}
              </section>
            )}

            {/* Prioritised Single Next Step (with preview before saving!) */}
            {snapshot?.prioritisedNextStep && (
              <section
                ref={waterSectionRef}
                className="dash-card border-[#007A6E]/30 bg-gradient-to-r from-white to-[#F2FAF6] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[11px] font-bold">
                      Recommended next step
                    </span>
                    <h2 className="text-[19px] font-bold text-[#062756]">
                      {snapshot.prioritisedNextStep.question}
                    </h2>
                    <p className="text-[13px] text-[#334E68]">{snapshot.prioritisedNextStep.reason}</p>
                  </div>

                  {!snapshot.prioritisedNextStep.options && (
                    <Link
                      href={snapshot.prioritisedNextStep.ctaHref}
                      className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <span>{snapshot.prioritisedNextStep.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {snapshot.prioritisedNextStep.options && (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap gap-2">
                      {snapshot.prioritisedNextStep.options.map((opt: any) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handlePreviewWater(opt.value)}
                          className={`h-9 px-4 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                            proposedWater === opt.value
                              ? "bg-[#062756] border-[#062756] text-white"
                              : "bg-white border-[#DCE7E1] text-[#062756] hover:bg-[#ECFAD9] hover:border-[#57B809]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {previewLoading && (
                      <p className="text-[12px] text-[#5C728A]">Previewing crop impact before saving...</p>
                    )}

                    {previewResult && proposedWater && (
                      <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 space-y-2.5">
                        <p className="text-[12px] font-semibold text-[#062756]">
                          Preview if irrigation is set to &ldquo;{proposedWater.replace("_", " ")}&rdquo; (not saved yet):
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px]">
                          {previewResult.map((c: any) => (
                            <div key={c.cropId} className="rounded-lg bg-white border border-[#DCE7E1] p-2.5">
                              <p className="font-bold text-[#062756]">{c.cropName?.en ?? c.cropId}</p>
                              <p className="text-[#007A6E] font-medium mt-0.5 capitalize">
                                {String(c.status).toLowerCase().replaceAll("_", " ")}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setProposedWater(null);
                              setPreviewResult(null);
                            }}
                            className="h-8 px-3 rounded-lg text-[12px] text-[#5C728A] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingWater}
                            onClick={handleConfirmWaterSave}
                            className="h-8 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{savingWater ? "Saving..." : "Confirm and save"}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Question 1: What is happening today? */}
            <section className="dash-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[18px] font-bold text-[#062756]">
                    {t.qToday}
                  </h2>
                  <p className="text-[12px] text-[#5C728A]">
                    {weatherData
                      ? `${weatherData.source} · Updated ${formatIst(weatherData.retrievedAt)}`
                      : loadingDashboard
                        ? "Loading weather..."
                        : "Weather status pending"}
                  </p>
                </div>
                {weatherData?.isDemoData && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6ECF5] text-[#062756] text-[11px] font-semibold">
                    {t.demoDataLabel}
                  </span>
                )}
              </div>

              {weatherData && weatherData.sourceStatus !== "unavailable" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F4F8F6] p-3.5 border border-[#DCE7E1]">
                    <p className="text-[12px] text-[#5C728A]">Current conditions</p>
                    <p className="font-mono-figures text-[26px] font-bold text-[#062756] leading-tight mt-0.5">
                      {weatherData.current?.tempC !== null && weatherData.current?.tempC !== undefined
                        ? `${weatherData.current.tempC}°C`
                        : "Unknown"}
                    </p>
                    <p className="text-[12px] text-[#007A6E] font-medium mt-1">{weatherData.current?.conditionLabel}</p>
                    {(weatherData.current?.feelsLikeC !== null || weatherData.current?.humidityPct !== null) && (
                      <p className="text-[11px] text-[#5C728A] mt-1">
                        {weatherData.current?.feelsLikeC !== null ? `Feels ${weatherData.current.feelsLikeC}°C` : ""}
                        {weatherData.current?.humidityPct !== null ? ` · Humidity ${weatherData.current.humidityPct}%` : ""}
                        {weatherData.current?.windSpeedKmh !== null ? ` · Wind ${weatherData.current.windSpeedKmh} km/h` : ""}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2 rounded-xl bg-[#F4F8F6] p-3.5 border border-[#DCE7E1] flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-[12px] text-[#5C728A]">Rain probability &amp; expected amount</p>
                      <p className="text-[14px] font-bold text-[#062756] mt-0.5">
                        {weatherData.peakRainWindow?.summaryText}
                      </p>
                      <p className="text-[12px] text-[#334E68] mt-1">
                        Daily rainfall amount:{" "}
                        <span className="font-mono-figures font-semibold text-[#062756]">
                          {weatherData.rows?.[0]?.precipitationMm !== null && weatherData.rows?.[0]?.precipitationMm !== undefined
                            ? `${weatherData.rows[0].precipitationMm} mm`
                            : "Unknown"}
                        </span>{" "}
                        ·{" "}
                        {weatherData.warning?.active
                          ? `Warning: ${weatherData.warning.title}`
                          : weatherData.warning?.confirmedClear
                            ? "Warning: No active warning (IMD confirmed)"
                            : "Weather alerts: IMD feed not connected"}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#5C728A]">{weatherData.limitationNote}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FEE2E2]/50 p-4 border border-[#FECACA] text-[13px] text-[#991B1B]">
                  {loadingDashboard
                    ? "Checking local Open-Meteo forecast..."
                    : weatherData?.unavailableMessage ?? "Live weather is currently unavailable. Please try again later."}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleToggleListenSummary}
                    className="h-9 px-3 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] border border-[#C7EE94] text-[#3E8805] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {speakingSummary ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speakingSummary ? t.stopAudio : t.listenSummary}</span>
                  </button>
                  <button
                    id="hourly-forecast"
                    data-guidance-id="weather_hourly_section"
                    type="button"
                    onClick={() => setHourlyModalOpen(true)}
                    className="h-9 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.openHourlyForecast}</span>
                  </button>
                </div>
                {weatherData?.validInterval && (
                  <span className="text-[11px] text-[#5C728A]">
                    Valid 24h · Asia/Kolkata
                  </span>
                )}
              </div>
            </section>

            {/* Question 2: What do we know about my field? */}
            {snapshot?.field && snapshot?.soil && (
              <section className="dash-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#062756]">
                      {t.qField}
                    </h2>
                    <p className="text-[12px] text-[#5C728A]">
                      {snapshot.soil.metadata.source} · {snapshot.soil.metadata.validInterval}
                    </p>
                  </div>
                  <Link
                    href={`/farm?fieldId=${encodeURIComponent(snapshot.field.id)}`}
                    className="text-[13px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Edit field</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[13px]">
                  <div className="rounded-xl bg-[#F4F8F6] p-3 border border-[#DCE7E1]">
                    <p className="text-[11px] text-[#5C728A]">Area &amp; crop</p>
                    <p className="font-mono-figures font-bold text-[#062756] mt-0.5">
                      {snapshot.field.areaAcres} ac ({snapshot.field.areaHectares} ha)
                    </p>
                    <p className="text-[12px] text-[#334E68] capitalize">
                      {snapshot.field.plannedCrop ?? snapshot.field.previousCrop ?? snapshot.field.season}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F4F8F6] p-3 border border-[#DCE7E1]">
                    <p className="text-[11px] text-[#5C728A]">Water &amp; drainage</p>
                    <p className="font-bold text-[#062756] capitalize mt-0.5">
                      {snapshot.field.waterReliability.replace("_", " ")}
                    </p>
                    <p className="text-[12px] text-[#334E68] truncate" title={snapshot.field.waterSource}>
                      {snapshot.field.waterSource} · {snapshot.field.drainage.replace("_", " ")}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl bg-[#F4F8F6] p-3 border border-[#DCE7E1]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-[#5C728A]">Soil evidence (pH)</p>
                      <span className="text-[11px] font-semibold text-[#007A6E]">
                        {snapshot.soil.confirmedReading
                          ? "Confirmed lab test"
                          : snapshot.soil.hasCoverage
                            ? "250 m · 0–5 cm map estimate"
                            : "Missing coverage"}
                      </span>
                    </div>
                    {snapshot.soil.confirmedReading ? (
                      <>
                        <p className="font-mono-figures text-[18px] font-bold text-[#062756] mt-0.5">
                          {snapshot.soil.confirmedReading.value} pH
                        </p>
                        <p className="text-[11px] text-[#334E68]">
                          Tested {snapshot.soil.reportedTestDate} · {snapshot.soil.confirmedReading.sourceName}
                        </p>
                      </>
                    ) : snapshot.soil.mapEstimate?.status === "OK" && snapshot.soil.mapEstimate.value !== null ? (
                      <>
                        <p className="font-mono-figures text-[18px] font-bold text-[#062756] mt-0.5">
                          {snapshot.soil.mapEstimate.value} pH (estimate)
                        </p>
                        <p className="text-[11px] text-[#334E68]">
                          Your estimated soil pH is {snapshot.soil.mapEstimate.value} (250 m grid covers multiple plots). Add a recent soil test report to improve accuracy.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-bold text-[#D97706] mt-0.5">Unknown (Add a soil test)</p>
                        <p className="text-[11px] text-[#334E68]">
                          Map coverage unavailable at this location
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/farm?fieldId=${encodeURIComponent(snapshot.field.id)}#soil-evidence`}
                    className="h-9 px-3.5 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-[#86EFAC]" />
                    <span>{t.addSoilTest}</span>
                  </Link>
                  <Link
                    href={`/soil-report?fieldId=${encodeURIComponent(snapshot.field.id)}`}
                    className="h-9 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Understand my report with AI</span>
                  </Link>
                  {snapshot.field.hasSavedPin && (
                    <button
                      type="button"
                      onClick={handleForgetLocation}
                      className="h-9 px-3 rounded-lg border border-[#DCE7E1] text-[12px] font-semibold text-[#5C728A] hover:text-[#DC2626] cursor-pointer"
                    >
                      {t.forgetLocation}
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* Question 3: Which crops can I consider? */}
            {snapshot?.crops && (
              <section className="dash-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#062756]">
                      {t.qCrops}
                    </h2>
                    <p className="text-[12px] text-[#5C728A]">
                      {snapshot.crops.metadata.source}
                    </p>
                  </div>
                  <Link
                    href="/compare"
                    className="h-9 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <span>{t.compareCropsAction}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {snapshot.crops.items.slice(0, 3).map((crop: any) => {
                    const statusTone =
                      crop.status === "SUITABLE"
                        ? "bg-[#ECFAD9] text-[#4EA808]"
                        : crop.status === "UNSUITABLE_UNDER_CURRENT_PLAN"
                          ? "bg-[#FEE2E2] text-[#DC2626]"
                          : "bg-[#FEF3C7] text-[#B45309]";
                    return (
                      <div key={crop.cropId} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 flex flex-col justify-between space-y-2">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-bold text-[14px] text-[#062756]">{crop.cropName.en}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusTone}`}>
                              {crop.suitabilityLabel ?? crop.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5C728A]">
                            Confidence: <strong className="capitalize text-[#062756]">{crop.confidence}</strong>
                            {crop.waterRequirement ? ` · Water: ${crop.waterRequirement}` : ""}
                            {crop.sowingWindow ? ` · ${crop.sowingWindow}` : ""}
                          </p>
                          <p className="text-[12px] text-[#334E68] leading-snug">{crop.primaryReason}</p>
                        </div>
                        {crop.unansweredQuestion && (
                          <p className="text-[11px] font-semibold text-[#007A6E] pt-1 border-t border-[#DCE7E1]">
                            Question: {crop.unansweredQuestion}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Question 4 & 5: What might I earn? & Where can I find equipment? */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="dash-card p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-[#007A6E]" />
                    <h2 className="text-[17px] font-bold text-[#062756]">
                      {t.qEarn}
                    </h2>
                  </div>

                  {snapshot?.earnings?.plan ? (
                    <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 space-y-1.5 text-[13px]">
                      <div className="flex justify-between">
                        <span className="text-[#5C728A]">Saved season costs</span>
                        <span className="font-mono-figures font-bold text-[#062756]">
                          {formatINR(snapshot.earnings.plan.totalCostPaise)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5C728A]">
                          Projected {snapshot.earnings.plan.isLoss ? "loss" : "profit"}
                        </span>
                        <span className={`font-mono-figures font-bold ${snapshot.earnings.plan.isLoss ? "text-[#DC2626]" : "text-[#4EA808]"}`}>
                          {snapshot.earnings.plan.isLoss ? "-" : "+"}
                          {formatINR(Math.abs(snapshot.earnings.plan.projectedNetPaise))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5C728A]">{t.breakEvenLabel}</span>
                        <span className="font-mono-figures font-bold text-[#062756]">
                          {snapshot.earnings.plan.breakEvenPerQuintalPaise !== null
                            ? `${formatINR(snapshot.earnings.plan.breakEvenPerQuintalPaise)}/qtl`
                            : "Unavailable"}
                        </span>
                      </div>
                      <p className="pt-1.5 border-t border-[#DCE7E1] text-[11px] text-[#5C728A]">
                        Assumptions: <span className="font-mono-figures font-semibold text-[#062756]">{snapshot.earnings.plan.expectedSaleableQuintals} qtl</span> ×{" "}
                        <span className="font-mono-figures font-semibold text-[#062756]">{formatINR(snapshot.earnings.plan.expectedPricePerQuintalPaise)}/qtl</span>{" "}
                        (your expected price; projected profit is an estimate)
                      </p>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#334E68]">
                      No saved season budget yet for this field. Open Budget to estimate break-even prices.
                    </p>
                  )}

                  {mandiData?.observations?.length > 0 ? (
                    <div className="space-y-1.5 text-[12px]">
                      <p className="font-semibold text-[#5C728A]">
                        Historical mandi reference (separate from your expected price)
                      </p>
                      {mandiData.observations.slice(0, 2).map((obs: any) => (
                        <div key={obs.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#F4F8F6] px-3 py-2 border border-[#DCE7E1]">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#062756] truncate">
                              {obs.commodity} ({obs.variety}) · {obs.market}
                            </p>
                            <p className="text-[11px] text-[#5C728A]">
                              {obs.arrivalDate} {obs.isHistorical ? "· Historical" : ""}
                            </p>
                          </div>
                          <span className="font-mono-figures font-bold text-[#007A6E] shrink-0">
                            {formatINR(obs.modalPricePaise)}/{obs.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12px] text-[#5C728A]">
                      {mandiData?.note ?? "Mandi quotes unavailable."}
                    </p>
                  )}
                </div>

                <Link
                  href="/budget"
                  className="h-9 px-3.5 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{t.changeBudgetAction}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </section>

              <section className="dash-card p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Tractor className="w-4 h-4 text-[#57B809]" />
                    <h2 className="text-[17px] font-bold text-[#062756]">
                      {t.qEquipment}
                    </h2>
                  </div>

                  {equipmentList.length > 0 ? (
                    <div className="space-y-2">
                      {equipmentList.slice(0, 3).map((item: any) => (
                        <Link
                          key={item.id}
                          href={`/rentals?asset=${encodeURIComponent(item.id)}`}
                          className="block rounded-xl bg-[#F4F8F6] hover:bg-[#E6F7EB] border border-[#DCE7E1] p-3 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[13px] font-bold text-[#062756] truncate">{item.title}</p>
                              <p className="text-[11px] text-[#5C728A] truncate">
                                {item.villageName}
                                {item.distanceKm !== null && item.distanceKm !== undefined ? ` · ~${item.distanceKm} km away` : ""}
                                {item.availableToday === false ? " · Check dates" : " · Available today"}
                                {item.isDemoListing ? " · Demo" : ""}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-mono-figures text-[13px] font-bold text-[#007A6E]">
                                {formatINR(item.totalPaise)}/{item.unitLabel ?? "day"}
                              </p>
                              <p className="text-[11px] text-[#4EA808] font-semibold">Save {item.savingPct}%</p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#334E68]">No published community equipment listings right now.</p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Link
                    href="/rentals"
                    className="h-9 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
                  >
                    Rent
                  </Link>
                  <Link
                    href="/rentals?intent=buy"
                    className="h-9 rounded-lg bg-[#F4F8F6] hover:bg-[#E6ECF5] border border-[#DCE7E1] text-[#062756] text-[13px] font-semibold flex items-center justify-center transition-colors"
                  >
                    Buy
                  </Link>
                  <Link
                    href="/owner?intent=sell"
                    className="h-9 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
                  >
                    Sell
                  </Link>
                </div>
              </section>
            </div>

            {/* Optional Details Below First View */}
            {snapshot?.earnings?.plan?.costLines?.length > 0 && (
              <div className="dash-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowMoreDetails((s) => !s)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-[14px] font-bold text-[#062756] hover:bg-[#F4F8F6] cursor-pointer"
                >
                  <span>Saved season cost breakdown ({snapshot.earnings.plan.costLines.length} lines)</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showMoreDetails ? "rotate-180" : ""}`} />
                </button>
                {showMoreDetails && (
                  <div className="border-t border-[#DCE7E1] overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-[#EEF5F2] text-[#062756] border-b border-[#DCE7E1]">
                          <th className="py-2.5 px-5 font-bold">Cost item</th>
                          <th className="py-2.5 px-4 font-bold">Status</th>
                          <th className="py-2.5 px-5 text-right font-bold">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE7E1]">
                        {snapshot.earnings.plan.costLines.map((line: any) => (
                          <tr key={line.id}>
                            <td className="py-2.5 px-5 font-semibold text-[#062756]">{line.label}</td>
                            <td className="py-2.5 px-4 text-[#334E68] capitalize">{line.category.replace("_", " ")}</td>
                            <td className="py-2.5 px-5 text-right font-mono-figures font-bold text-[#062756]">
                              {formatINR(line.amountPaise)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Wide Screen Persistent Right Ask FarmWise AI Panel */}
          <div className="hidden xl:block xl:col-span-5 xl:sticky xl:top-20">
            <AskFarmWisePanel
              variant="desktop"
              fieldId={snapshot?.field?.id ?? null}
              fieldName={snapshot?.field?.name}
              villageName={snapshot?.field?.villageName}
              dashboardVersion={snapshot?.dashboardVersion}
              onDashboardRefreshed={(refreshed) => {
                if (user && refreshed?.field?.id) {
                  snapshotCacheRef.current.set(`${user.id}:${refreshed.field.id}`, refreshed);
                  setSnapshot(refreshed);
                }
              }}
              onOpenHourlyForecast={() => setHourlyModalOpen(true)}
              onFocusWaterConfirm={() => waterSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
            />
          </div>
        </div>
      </div>

      {/* Mobile Full-Height Ask FarmWise AI Sheet */}
      <AskFarmWisePanel
        variant="mobile_sheet"
        open={mobileChatOpen}
        onClose={() => setMobileChatOpen(false)}
        fieldId={snapshot?.field?.id ?? null}
        fieldName={snapshot?.field?.name}
        villageName={snapshot?.field?.villageName}
        dashboardVersion={snapshot?.dashboardVersion}
        onDashboardRefreshed={(refreshed) => {
          if (user && refreshed?.field?.id) {
            snapshotCacheRef.current.set(`${user.id}:${refreshed.field.id}`, refreshed);
            setSnapshot(refreshed);
          }
        }}
        onOpenHourlyForecast={() => setHourlyModalOpen(true)}
        onFocusWaterConfirm={() => waterSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
      />

      {/* Dated Hourly Forecast Modal */}
      {hourlyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hourly weather forecast"
          className="fixed inset-0 z-50 bg-[#062756]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-xl bg-white border border-[#DCE7E1] rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#062756] text-white flex items-center justify-between">
              <div>
                <h2 className="text-[19px] font-bold">
                  Hourly weather forecast
                </h2>
                <p className="text-[12px] text-[#CBE6DC]">
                  {weatherData?.areaLabel ?? "Selected area"} · {weatherData?.source ?? ""} · Asia/Kolkata
                </p>
              </div>
              <button
                type="button"
                aria-label="Close hourly forecast"
                onClick={() => setHourlyModalOpen(false)}
                className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {weatherData?.peakRainWindow?.summaryText && (
                <div className="rounded-xl bg-[#ECFAD9] border border-[#C7EE94] px-4 py-3 text-[13px] font-semibold text-[#062756]">
                  {weatherData.peakRainWindow.summaryText}
                </div>
              )}

              {weatherData?.hourly?.length > 0 ? (
                <div className="divide-y divide-[#DCE7E1] rounded-xl bg-[#F4F8F6] border border-[#DCE7E1]">
                  {weatherData.hourly.map((hr: any) => (
                    <div key={hr.timeIso} className="px-4 py-2.5 flex items-center justify-between gap-3 text-[13px]">
                      <div>
                        <p className="font-semibold text-[#062756]">{hr.intervalLabel}</p>
                        <p className="text-[11px] text-[#5C728A]">{hr.timeIso.slice(0, 10)} · {hr.conditionLabel}</p>
                      </div>
                      <div className="flex items-center gap-4 font-mono-figures text-right">
                        <span className="text-[#062756] font-bold">
                          {hr.tempC !== null ? `${hr.tempC}°C` : "—"}
                        </span>
                        <span className="text-[#007A6E] font-semibold">
                          {hr.rainProbabilityPct !== null ? `${hr.rainProbabilityPct}% rain` : "—"}
                        </span>
                        <span className="text-[#334E68] w-14">
                          {hr.precipitationMm !== null ? `${hr.precipitationMm} mm` : "—"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#334E68]">Hourly intervals are currently unavailable.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Optional Field Setup / Edit Location Sheet */}
      <FieldSetupSheet
        open={setupSheetOpen}
        initialVillageCode={snapshot?.field?.villageCode ?? selectedVillageCode}
        guestPrefilled={guestVillageSelected}
        mode={setupSheetMode}
        existingFieldName={snapshot?.field?.name}
        hasExistingPin={snapshot?.field?.hasSavedPin}
        onConfirmSave={handleConfirmSetupSave}
        onForgetLocation={snapshot?.field?.hasSavedPin ? handleForgetLocation : undefined}
        onSkip={() => {
          setSetupSkipped(true);
          setSetupSheetOpen(false);
        }}
        onClose={() => setSetupSheetOpen(false)}
      />
    </>
  );
}
