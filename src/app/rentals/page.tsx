"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, CheckCircle2, X, AlertCircle, LogIn } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar } from "@/components/ActiveFarmBar";
import { SectionBanner } from "@/components/DashboardWidgets";
import { RentalMap } from "@/components/RentalMap";
import { rentalText } from "@/lib/rentalText";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";
import { rentalLocalDate, transportLabels, type TransportMode, type TransportQuote, type RentalCosts, type RentalPrice, type RentalQuote } from "@/lib/rentals";

interface AssetItem {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  category: string;
  specs: Record<string, string | number>;
  villageName: string;
  photoUrl: string;
  termsVersion: number;
  distanceKm: number | null;
  roadDistanceKm: number | null;
  deliveryEtaMinutes: number | null;
  isDemoListing?: boolean;
  publicLocation: { type: "Point"; coordinates: [number, number] } | null;
  transport: TransportQuote | null;
  transportModes: TransportMode[];
  charges: RentalCosts;
  eligibility: RentalPrice;
}

interface DiscoveryResult {
  assets: AssetItem[];
  referenceField: {
    id: string;
    name: string;
    coordinates: [number, number] | null;
    hasSavedPin?: boolean;
    villageName?: string | null;
    locationKind?: "farmland_pin" | "village_centroid" | "missing_farm_pin";
  } | null;
}

export default function RentalsPage() {
  return (
    <Suspense fallback={<AppShell><div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading rentals…</div></AppShell>}>
      <RentalsContent />
    </Suspense>
  );
}

function RentalsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, demoLogin, t, activeFieldId, locale } = useFarmWise();
  const tr = rentalText(locale);
  const requestedAssetId = searchParams.get("asset");
  const userId = user?.id;
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const requestedRadius = searchParams.get("radiusKm");
  const [radiusKm, setRadiusKm] = useState(requestedRadius === "5" ? "5" : "10");
  const [view, setView] = useState<"list" | "map">(searchParams.get("view") === "map" ? "map" : "list");
  const [mapSelection, setMapSelection] = useState<string | null>(null);
  const [mapRoute, setMapRoute] = useState<{ assetId: string; road: { path: [number, number][] } | null } | null>(null);
  const requestedMode = searchParams.get("transportMode");
  const [searchMode, setSearchMode] = useState(requestedMode && Object.hasOwn(transportLabels, requestedMode) ? requestedMode : "");
  const [data, setData] = useState<DiscoveryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null);
  const [startDate, setStartDate] = useState(searchParams.get("startDate") ?? rentalLocalDate());
  const [endDate, setEndDate] = useState(searchParams.get("endDate") ?? rentalLocalDate(1));
  const [mode, setMode] = useState<TransportMode>("delivery_collection");
  const [quote, setQuote] = useState<RentalQuote | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const restored = useRef<string | null>(null);
  const idempotencyKey = useRef("");
  const assets = data?.assets ?? [];
  const origin = data?.referenceField?.coordinates ?? null;
  const mapAsset = assets.find((asset) => asset.id === mapSelection);
  const mapAssetId = mapAsset?.id;
  useEffect(() => {
    if (!mapAssetId || !activeFieldId || view !== "map") return;
    const controller = new AbortController();
    const params = new URLSearchParams({ fieldId: activeFieldId, transportMode: searchMode });
    fetch("/api/v1/assets/" + encodeURIComponent(mapAssetId) + "/route-preview?" + params, { signal: controller.signal, credentials: "include" })
      .then((response) => response.ok ? response.json() : { road: null })
      .then((result) => { if (!controller.signal.aborted) setMapRoute({ assetId: mapAssetId, road: result.road }); })
      .catch(() => { if (!controller.signal.aborted) setMapRoute({ assetId: mapAssetId, road: null }); });
    return () => controller.abort();
  }, [mapAssetId, activeFieldId, searchMode, view]);
  const distanceLabel = (asset: AssetItem | RentalQuote) => asset.roadDistanceKm != null ? asset.roadDistanceKm + " " + tr("road") : asset.distanceKm != null ? asset.distanceKm + " " + tr("straight") : tr("distanceUnknown");

  useEffect(() => {
    setCategory(searchParams.get("category") ?? "all");
    const queryRadius = searchParams.get("radiusKm");
    if (queryRadius === "5" || queryRadius === "10") setRadiusKm(queryRadius);
    const queryMode = searchParams.get("transportMode");
    if (queryMode && Object.hasOwn(transportLabels, queryMode)) setSearchMode(queryMode);
    const queryView = searchParams.get("view");
    if (queryView === "map" || queryView === "list") setView(queryView);
    const start = searchParams.get("startDate");
    const end = searchParams.get("endDate");
    if (start && end && !searchParams.get("asset")) {
      setStartDate(start);
      setEndDate(end);
    }
  }, [searchParams]);

  useEffect(() => {
    setQuote(null);
    setConsentChecked(false);
  }, [userId, activeFieldId, startDate, endDate, mode, selectedAsset?.id]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ category, sortBy: "distance" });
    if (userId && activeFieldId) {
      params.set("fieldId", activeFieldId);
      params.set("radiusKm", radiusKm);
    }
    if (searchMode) params.set("transportMode", searchMode);

    setLoading(true);
    setSearchError("");
    fetch(`/api/v1/assets?${params}`, { credentials: "include", signal: controller.signal })
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) throw new Error(result.error?.message ?? "Could not load equipment.");
        if (controller.signal.aborted) return;
        setData(result);
        let target = requestedAssetId;
        if (!target) {
          try { target = JSON.parse(sessionStorage.getItem("fw_pending_rental") ?? "null")?.assetId; } catch {}
        }
        if (target && restored.current !== target) {
          const asset = (result.assets as AssetItem[]).find((item) => item.id === target);
          if (asset) {
            restored.current = target;
            setSelectedAsset(asset);
            setMode(asset.transport?.mode ?? asset.transportModes[0] ?? "delivery_collection");
          }
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setData(null);
          setSearchError(err instanceof Error ? err.message : "Could not load equipment.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [category, requestedAssetId, userId, activeFieldId, radiusKm, searchMode]);

  function selectAsset(asset: AssetItem) {
    setSelectedAsset(asset);
    setMode(asset.transport?.mode ?? asset.transportModes[0] ?? "delivery_collection");
    setQuote(null);
    setConsentChecked(false);
    setErrorMsg(null);
  }

  const returnParams = new URLSearchParams(searchParams.toString());
  if (selectedAsset) {
    returnParams.set("asset", selectedAsset.id);
    returnParams.set("startDate", startDate);
    returnParams.set("endDate", endDate);
  }
  const preserveAndSignInHref = `/login?next=${encodeURIComponent(`/rentals?${returnParams}`)}`;

  async function handleRequestBooking(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedAsset || submitting) return;
    if (!user) {
      sessionStorage.setItem("fw_pending_rental", JSON.stringify({ assetId: selectedAsset.id, startDate, endDate }));
      router.push(preserveAndSignInHref);
      return;
    }
    if (quote && !consentChecked) return;

    setErrorMsg(null);
    setSubmitting(true);
    try {
      if (!quote) {
        const response = await fetch(`/api/v1/assets/${encodeURIComponent(selectedAsset.id)}/quote`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startDate, endDate, fieldId: activeFieldId || undefined, transportMode: mode }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message ?? "Could not generate a rental quote.");
        idempotencyKey.current = crypto.getRandomValues(new Uint32Array(4)).join("-");
        setQuote(result.quote);
        return;
      }

      const response = await fetch("/api/v1/bookings", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.current },
        body: JSON.stringify({
          quoteId: quote.id, planId: searchParams.get("planId") || undefined,
          replaceLineId: searchParams.get("replaceLineId") || undefined,
          termsVersion: quote.termsVersion, consentAccepted: true,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          setQuote(null);
          setConsentChecked(false);
        }
        throw new Error(result.error?.message ?? "Could not send the request.");
      }
      sessionStorage.removeItem("fw_pending_rental");
      router.push("/bookings");
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Could not confirm the request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6 pb-16 fw-enter">
        <SectionBanner
          eyebrow="Step 4 · Verified community rentals"
          title="Rent equipment for less than local rates"
          subtitle="Compare nearby tractors, pumps, and pipes with upfront delivery charges. Farmers pay owners directly."
          art="rentals"
        >
        </SectionBanner>

        <ActiveFarmBar />
        <nav aria-label="Marketplace" className="dash-card flex gap-2 p-3">
          <Link href="/rentals" className="min-h-11 flex-1 rounded-lg bg-[#062756] px-4 py-2.5 text-center font-semibold text-white">Rent</Link>
          <Link href="/marketplace?tab=buy" className="min-h-11 flex-1 rounded-lg border border-[#DCE7E1] px-4 py-2.5 text-center font-semibold text-[#007A6E]">Buy</Link>
          <Link href="/marketplace?tab=sell" className="min-h-11 flex-1 rounded-lg border border-[#DCE7E1] px-4 py-2.5 text-center font-semibold text-[#007A6E]">Sell</Link>
        </nav>

        <section data-guidance-section="equipment_discovery" className="dash-card space-y-4 p-4 sm:p-5" aria-label={tr("nearby")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div data-guidance-id="rental_transport_filters" className="space-y-2">
              <p className="text-[13px] font-semibold text-[#062756]">{tr("transportQuestion")}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={searchMode === ""}
                  onClick={() => { setSearchMode(""); setMapRoute(null); }}
                  className="min-h-10 rounded-full border border-[#DCE7E1] bg-white px-3.5 text-[13px] font-semibold text-[#334E68] transition-colors aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF] aria-pressed:text-[#007A6E] cursor-pointer"
                >
                  {tr("any")}
                </button>
                {(Object.keys(transportLabels) as TransportMode[]).map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-pressed={searchMode === value}
                    onClick={() => { setSearchMode(value); setMapRoute(null); }}
                    className="min-h-10 rounded-full border border-[#DCE7E1] bg-white px-3.5 text-[13px] font-semibold text-[#334E68] transition-colors aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF] aria-pressed:text-[#007A6E] cursor-pointer"
                  >
                    {tr(value)}
                  </button>
                ))}
              </div>
            </div>
            <div data-guidance-id="rental_view_toggle" className="flex flex-wrap gap-2 rounded-xl bg-[#F4F8F6] p-1 border border-[#DCE7E1]">
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className="min-h-10 rounded-lg px-4 text-[13px] font-semibold text-[#334E68] aria-pressed:bg-[#062756] aria-pressed:text-white cursor-pointer">{tr("list")}</button>
              <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")} className="min-h-10 rounded-lg px-4 text-[13px] font-semibold text-[#334E68] aria-pressed:bg-[#062756] aria-pressed:text-white cursor-pointer">{tr("map")}</button>
            </div>
          </div>
          {!origin && !loading && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#ECFAD9] border border-[#C7EE94] p-4">
              <p className="text-[14px] font-medium text-[#062756]">{tr("pinHelp")}</p>
              <Link href={user ? "/farm?editLocation=1&returnTo=rentals" : "/login?next=%2Ffarm%3FeditLocation%3D1%26returnTo%3Drentals"} className="inline-flex min-h-11 items-center rounded-lg bg-[#007A6E] hover:bg-[#006157] px-4 py-2.5 text-[14px] font-semibold text-white">{tr("setFarm")}</Link>
            </div>
          )}
          {origin && data?.referenceField?.locationKind === "village_centroid" && !loading && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] px-4 py-2.5">
              <p className="text-[12px] text-[#334E68]">
                Using saved farm village centre ({data.referenceField.villageName ?? data.referenceField.name}). Optionally drop a field-level pin for exact metres.
              </p>
              <Link href={`/farm?editLocation=1&returnTo=rentals`} className="text-[12px] font-semibold text-[#007A6E] hover:underline shrink-0">
                Refine pin
              </Link>
            </div>
          )}
          {origin && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[13px] font-medium text-[#334E68]">{tr("results")} · <span className="font-semibold text-[#062756]">{radiusKm === "5" ? tr("under5Km") : tr("under10Km")}</span> · {assets.length}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={radiusKm === "5"} onClick={() => setRadiusKm("5")} className="min-h-9 rounded-full border border-[#DCE7E1] bg-white px-3.5 text-[12px] font-semibold text-[#334E68] aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF] aria-pressed:text-[#007A6E] cursor-pointer">{tr("under5Km")}</button>
                <button type="button" aria-pressed={radiusKm === "10"} onClick={() => setRadiusKm("10")} className="min-h-9 rounded-full border border-[#DCE7E1] bg-white px-3.5 text-[12px] font-semibold text-[#334E68] aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF] aria-pressed:text-[#007A6E] cursor-pointer">{tr("under10Km")}</button>
              </div>
            </div>
          )}
        </section>
        {loading && <p role="status" className="text-[14px] text-[#334E68]">{tr("loading")}</p>}
        {searchError && <p role="alert" className="text-[14px] text-[#B91C1C]">{tr("searchError")}</p>}
        {!loading && !searchError && !assets.length && <p className="dash-card p-5 text-[14px] text-[#334E68]">{tr("noResults")}</p>}

        {view === "map" && origin && (
          <section className="dash-card space-y-3 p-4" aria-label={tr("map")}>
            <RentalMap origin={origin} radiusKm={Number(radiusKm)} assets={assets} selectedId={mapSelection ?? undefined}
              onSelect={(id) => { setMapSelection(id); setMapRoute(null); }}
              path={mapRoute?.assetId === mapAsset?.id ? mapRoute?.road?.path : null}
              label={tr("nearby")} farmLabel={tr("farmPin")} recenterLabel={tr("center")} failureLabel={tr("mapUnavailable")} />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5C728A]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#007A6E] inline-block border border-white shadow-xs" /> {tr("legendFarm")}</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-[#062756] text-white text-[9px] font-bold inline-flex items-center justify-center">T</span> {tr("legendEquip")}</span>
              </div>
              <span>{tr("mapHelp")}</span>
            </div>
            {mapAsset && (
              <article className="space-y-2 rounded-xl border border-[#C7EE94] bg-[#ECFAD9]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[17px] font-bold text-[#062756]">{mapAsset.title}</h2>
                  <span className="font-mono text-[12px] font-semibold bg-white text-[#007A6E] px-2.5 py-0.5 rounded-full border border-[#DCE7E1]">{distanceLabel(mapAsset)}</span>
                </div>
                <p className="text-[13px] text-[#334E68]">{mapAsset.deliveryEtaMinutes != null ? `${mapAsset.deliveryEtaMinutes} ${tr("minutes")} · ` : ""}{mapAsset.transportModes.map((option) => tr(option)).join(" · ") || tr("noTransport")}</p>
                <p className="text-[16px] font-bold text-[#062756]">{formatINR(mapAsset.eligibility.totalPaise)} <span className="text-[13px] font-normal text-[#5C728A]">/ {tr("oneDay").toLowerCase()}</span></p>
                {mapRoute?.assetId === mapAsset.id && !mapRoute.road && <p className="text-[13px] text-[#5C728A]">{tr("routeNone")}</p>}
                <button type="button" onClick={() => selectAsset(mapAsset)} className="min-h-11 rounded-lg bg-[#007A6E] hover:bg-[#006157] px-5 text-[14px] font-semibold text-white cursor-pointer">{tr("details")}</button>
              </article>
            )}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {assets.map((asset) => (
                <li key={asset.id}>
                  <button
                    type="button"
                    aria-pressed={mapSelection === asset.id}
                    onClick={() => { setMapSelection(asset.id); setMapRoute(null); }}
                    className="w-full text-left flex items-center justify-between gap-2 rounded-xl border border-[#DCE7E1] bg-white px-3.5 py-2.5 text-[13px] aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF]/60 hover:bg-[#F4F8F6] cursor-pointer"
                  >
                    <span className="font-semibold text-[#062756] truncate">{asset.title}</span>
                    <span className="shrink-0 font-mono-figures text-[#007A6E] font-semibold">{distanceLabel(asset)} · {formatINR(asset.eligibility.totalPaise)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Listings Grid */}
        <div data-guidance-id="rental_listings" className={view === "map" && origin ? "hidden" : "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"}>
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="dash-card overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#EEF5F2] border-b border-[#DCE7E1] overflow-hidden relative">
                <img
                  src={asset.photoUrl}
                  alt={asset.title}
                  className="w-full h-full object-cover"
                />
                {asset.isDemoListing && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FEF3C7]/95 text-[#92400E] border border-[#F59E0B] text-[10px] font-bold uppercase tracking-wider">
                    Demo listing
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-[#007A6E]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{asset.villageName}</span>
                    </span>
                    {(
                      <span className="font-mono text-[11px] bg-[#E0F2EF] text-[#007A6E] px-2 py-0.5 rounded-full">
                        {distanceLabel(asset)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-[19px] font-bold text-[#062756]">
                    {asset.title}
                  </h2>
                  <p className="text-[12px] text-[#5C728A]">
                    Owner: {asset.ownerName} ·{" "}
                    {Object.entries(asset.specs)
                      .map(([_, v]) => `${v}`)
                      .join(" · ")}
                  </p>
                </div>

                {/* Full price first + savings */}
                <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] font-medium text-[#5C728A]">{tr("oneDay")}</span>
                    <span className="font-mono-figures text-[22px] font-bold text-[#062756]">
                      {formatINR(asset.transport ? asset.eligibility.totalPaise : asset.charges.baseRatePaise)}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#334E68]">{asset.transport ? tr(asset.transport.mode) : tr("noTransport")}{asset.deliveryEtaMinutes != null ? " · " + asset.deliveryEtaMinutes + " " + tr("minutes") : ""}</p>
                  {asset.eligibility.refundableDepositPaise > 0 && (
                    <p className="text-[11px] text-[#5C728A]">
                      + {formatINR(asset.eligibility.refundableDepositPaise)} refundable deposit in cash due
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => selectAsset(asset)}
                  className="w-full h-10 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  {t.seeAllCharges} &amp; {t.askToRent}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Receipt-Style Quote & Request Modal */}
        {selectedAsset && (
          <div className="fixed inset-0 z-[1200] bg-[#062756]/45 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white border border-[#DCE7E1] shadow-xl" role="dialog" aria-modal="true" aria-labelledby="rental-dialog-title">
              <div className="px-5 py-4 bg-[#062756] text-white flex items-center justify-between">
                <h2 id="rental-dialog-title" className="text-[17px] font-bold">
                  Request rental · {selectedAsset.title}
                </h2>
                <button
                  type="button"
                  disabled={submitting} onClick={() => setSelectedAsset(null)}
                  className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
                  aria-label={tr("close")}
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>

              <form onSubmit={handleRequestBooking} className="p-5 space-y-5">
                {errorMsg && (
                  <div className="rounded-lg bg-[#FEE2E2] border border-[#FECACA] p-3 text-[13px] text-[#DC2626] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-[12px] font-semibold text-[#062756]">Quick date &amp; duration presets</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: tr("quickToday"), s: 0, e: 1 },
                      { label: tr("quickTomorrow"), s: 1, e: 2 },
                      { label: tr("quickTwoDays"), s: 1, e: 3 },
                      { label: tr("quickThreeDays"), s: 1, e: 4 },
                    ].map((preset) => {
                      const ps = rentalLocalDate(preset.s);
                      const pe = rentalLocalDate(preset.e);
                      const active = startDate === ps && endDate === pe;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          disabled={submitting}
                          aria-pressed={active}
                          onClick={() => { setStartDate(ps); setEndDate(pe); }}
                          className="min-h-9 rounded-full border border-[#DCE7E1] bg-[#F4F8F6] px-3 text-[12px] font-semibold text-[#334E68] aria-pressed:border-[#007A6E] aria-pressed:bg-[#E0F2EF] aria-pressed:text-[#007A6E] cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">{tr("datesFrom")}</label>
                    <input
                      type="date"
                      disabled={submitting}
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">{tr("datesUntil")}</label>
                    <input
                      type="date"
                      disabled={submitting}
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                </div>

                <label className="grid gap-1.5 text-[13px] font-semibold text-[#062756]">{tr("transportQuestion")}
                  <select disabled={submitting} value={mode} onChange={(event) => setMode(event.target.value as TransportMode)} className="h-11 rounded-lg border border-[#DCE7E1] bg-white px-3 text-[#062756]">
                    {(selectedAsset.transportModes.length ? selectedAsset.transportModes : ["delivery_collection"] as const).map((option) => (
                      <option key={option} value={option}>{tr(option)}</option>
                    ))}
                  </select>
                </label>

                {quote && (
                  <>
                    <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-2 text-[13px]" aria-label="Quote breakdown">
                      <p className="font-semibold text-[#062756]">{tr(quote.transport.mode)}{(quote.distanceKm != null || quote.roadDistanceKm != null) ? ` · ${distanceLabel(quote)}` : ""}</p>
                      {quote.transport.deliveryEtaMinutes != null && <p className="text-[#5C728A]">{tr("delivery")} · {quote.transport.deliveryEtaMinutes} {tr("minutes")}</p>}
                      {quote.transport.collectionEtaMinutes != null && <p className="text-[#5C728A]">{tr("collection")} · {quote.transport.collectionEtaMinutes} {tr("minutes")}</p>}
                      {quote.transport.details?.equipmentWeightKg != null && <p className="text-[#5C728A]">{tr("weight")} · {quote.transport.details.equipmentWeightKg} kg</p>}
                      {quote.transport.details?.equipmentSize && <p className="text-[#5C728A]">{tr("size")} · {quote.transport.details.equipmentSize}</p>}
                      {quote.transport.details?.equipmentQuantity != null && <p className="text-[#5C728A]">{tr("quantity")} · {quote.transport.details.equipmentQuantity}</p>}
                      {quote.transport.details?.vehicle && <p className="text-[#5C728A]">{tr("vehicleType")} · {tr(quote.transport.details.vehicle)}</p>}
                      {[
                        [`${tr("hire")} (${quote.charges.chargeableUnits} ${quote.charges.chargeableUnits === 1 ? tr("dayUnit") : tr("daysUnit")})`, quote.charges.baseRatePaise * quote.charges.chargeableUnits],
                        [tr("delivery"), quote.charges.deliveryPaise], [tr("collection"), quote.charges.returnPaise],
                        ...(quote.charges.fuelPaise > 0 ? [["Fuel", quote.charges.fuelPaise]] : []),
                        ...(quote.charges.operatorPaise > 0 ? [["Operator", quote.charges.operatorPaise]] : []),
                        ...(quote.charges.mandatoryFeesPaise + quote.charges.applicableTaxesPaise > 0 ? [[tr("additional"), quote.charges.mandatoryFeesPaise + quote.charges.applicableTaxesPaise]] : []),
                        ["Rental total", quote.eligibility.totalPaise],
                        [tr("deposit"), quote.eligibility.refundableDepositPaise],
                      ].map(([label, amount]) => <div key={String(label)} className="flex justify-between gap-2"><span>{label}</span><span className="font-mono-figures">{formatINR(Number(amount))}</span></div>)}
                      {quote.eligibility.refundableDepositPaise > 0 && (
                        <p className="text-[11px] text-[#007A6E]">{tr("depositReturned")}</p>
                      )}
                      <div className="flex justify-between gap-2 border-t border-[#DCE7E1] pt-2 text-[15px] font-bold text-[#062756]"><span>{tr("payable")}</span><span className="font-mono-figures">{formatINR(quote.eligibility.cashDuePaise)}</span></div>
                    </div>
                    <label className="flex items-start gap-2.5 text-[13px] text-[#334E68]">
                      <input type="checkbox" required checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} className="mt-1 size-4 accent-[#007A6E]" />
                      <span>I accept these charges. Dates are reserved when the owner accepts, and payment goes directly to the owner.</span>
                    </label>
                  </>
                )}

                {!user && (
                  <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3.5 text-[13px] text-[#062756] flex flex-wrap items-center justify-between gap-2">
                    <span>Sign in to send this rental request with your dates saved.</span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={preserveAndSignInHref}
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            window.sessionStorage.setItem(
                              "fw_pending_rental",
                              JSON.stringify({ assetId: selectedAsset.id, startDate, endDate })
                            );
                          }
                        }}
                        className="h-8 px-3 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign in &amp; continue</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => demoLogin("u_meera")}
                        className="h-8 px-2.5 rounded-lg border border-[#DCE7E1] bg-white text-[12px] font-semibold text-[#062756] hover:bg-[#ECFAD9] cursor-pointer"
                      >
                        Demo user
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedAsset(null)}
                    className="h-10 px-4 rounded-lg bg-[#EEF5F2] text-[#062756] text-[13px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || Boolean(quote && !consentChecked)}
                    className="h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] disabled:opacity-50 text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                    <span>{submitting ? "Please wait…" : quote ? t.askToRent : user ? tr("checkPrice") : "Sign in to continue"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
