"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, CheckCircle2, X, AlertCircle, LogIn } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar } from "@/components/ActiveFarmBar";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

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
  distanceKm?: number | null;
  distanceKind?: "straight_line_km" | null;
  isDemoListing?: boolean;
  charges: {
    baseRatePaise: number;
    deliveryPaise: number;
    fuelPaise: number;
    operatorPaise: number;
    refundableDepositPaise: number;
  };
  eligibility: {
    totalPaise: number;
    cashDuePaise: number;
    refundableDepositPaise: number;
    referencePaise: number;
    quoteCount: number;
    savingPaise: number;
    savingPct: number;
  };
}

export default function RentalsPage() {
  return (
    <Suspense fallback={<AppShell><div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading rentals...</div></AppShell>}>
      <RentalsContent />
    </Suspense>
  );
}

function RentalsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, demoLogin, t, activeFieldId } = useFarmWise();

  const initialCategory = searchParams.get("category") ?? "all";
  const requestedAssetId = searchParams.get("asset");

  const [category, setCategory] = useState(initialCategory);
  const [maxDistanceKm, setMaxDistanceKm] = useState<string>("");
  const [sortBy, setSortBy] = useState<"distance" | "price" | "savings">("distance");
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null);
  const [startDate, setStartDate] = useState(searchParams.get("startDate") ?? "2026-12-12");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") ?? "2026-12-13");
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && ["all", "pipes", "pump", "tractor"].includes(cat)) {
      setCategory(cat);
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ category });
    if (user && activeFieldId) {
      params.set("fieldId", activeFieldId);
      params.set("sortBy", sortBy);
      if (maxDistanceKm) params.set("maxDistanceKm", maxDistanceKm);
    } else if (sortBy !== "distance") {
      params.set("sortBy", sortBy);
    }

    fetch(`/api/v1/assets?${params.toString()}`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || controller.signal.aborted) return;
        const loaded = (data.assets ?? []) as AssetItem[];
        setAssets(loaded);
        const pendingRaw = typeof window !== "undefined" ? window.sessionStorage.getItem("fw_pending_rental") : null;
        let targetId = requestedAssetId;
        if (!targetId && pendingRaw) {
          try {
            const parsed = JSON.parse(pendingRaw);
            targetId = parsed.assetId;
            if (parsed.startDate) setStartDate(parsed.startDate);
            if (parsed.endDate) setEndDate(parsed.endDate);
          } catch {
            // ignore
          }
        }
        if (targetId) {
          const match = loaded.find((a) => a.id === targetId);
          if (match) setSelectedAsset(match);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [category, requestedAssetId, user, activeFieldId, maxDistanceKm, sortBy]);

  const preserveAndSignInHref = selectedAsset
    ? `/login?next=${encodeURIComponent(`/rentals?asset=${selectedAsset.id}&startDate=${startDate}&endDate=${endDate}`)}`
    : `/login?next=${encodeURIComponent(`/rentals?category=${category}`)}`;

  const handleRequestBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setErrorMsg(null);

    if (!user) {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "fw_pending_rental",
          JSON.stringify({ assetId: selectedAsset.id, startDate, endDate })
        );
      }
      router.push(preserveAndSignInHref);
      return;
    }

    setSubmitting(true);
    try {
      // 1. Request fresh quote for chosen dates
      const quoteRes = await fetch(`/api/v1/assets/${selectedAsset.id}/quote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ startDate, endDate }),
      });
      const quoteData = await quoteRes.json();
      if (!quoteRes.ok) {
        setErrorMsg(quoteData.error?.message ?? "Could not generate quote.");
        return;
      }

      // 2. Submit booking request with Idempotency-Key (links to Meera's plan if applicable)
      const idemKey = `req_${selectedAsset.id}_${startDate}_${endDate}_${Date.now()}`;
      const bkRes = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idemKey,
        },
        credentials: "include",
        body: JSON.stringify({
          quoteId: quoteData.quote.id,
          planId: "plan_meera_rice",
          replaceLineId: "pipe_est",
          termsVersion: selectedAsset.termsVersion,
          consentAccepted: true,
        }),
      });
      const bkData = await bkRes.json();
      if (!bkRes.ok) {
        setErrorMsg(bkData.error?.message ?? "Could not submit request.");
        return;
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("fw_pending_rental");
      }
      setSelectedAsset(null);
      router.push("/bookings");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 fw-enter">
        <SectionBanner
          eyebrow="Step 4 · Verified community rentals"
          title="Rent equipment for less than local rates"
          subtitle="Every listing is checked against at least three independent local quotes. Farmers pay owners directly."
          art="rentals"
        >
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "All equipment" },
              { id: "pipes", label: "Irrigation pipes" },
              { id: "pump", label: "Water pumps" },
              { id: "tractor", label: "Tractors" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`h-9 px-3.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                  category === cat.id
                    ? "bg-[#062756] text-white"
                    : "bg-white border border-[#DCE7E1] text-[#334E68] hover:bg-[#E0F2EF] hover:text-[#007A6E]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </SectionBanner>

        <ActiveFarmBar />

        {user && activeFieldId && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#DCE7E1] rounded-xl px-4 py-2.5 text-[13px]">
            <span className="text-[#5C728A]">
              Distances are <strong className="text-[#062756]">straight-line estimates</strong> from your active farm (actual road distance may be longer).
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by maximum straight-line distance"
                value={maxDistanceKm}
                onChange={(e) => setMaxDistanceKm(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[#CBD5E1] text-[12px] text-[#062756]"
              >
                <option value="">Any distance</option>
                <option value="15">Within 15 km</option>
                <option value="30">Within 30 km</option>
                <option value="50">Within 50 km</option>
              </select>
              <select
                aria-label="Sort equipment"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "distance" | "price" | "savings")}
                className="h-8 px-2.5 rounded-lg border border-[#CBD5E1] text-[12px] text-[#062756]"
              >
                <option value="distance">Sort: Nearest</option>
                <option value="price">Sort: Lowest cost</option>
                <option value="savings">Sort: Highest savings</option>
              </select>
            </div>
          </div>
        )}

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#062756]/90 text-white text-[11px] font-semibold">
                  Save {asset.eligibility.savingPct}%
                </span>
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
                    {asset.distanceKm != null && (
                      <span className="font-mono text-[11px] bg-[#E0F2EF] text-[#007A6E] px-2 py-0.5 rounded-full">
                        ~{asset.distanceKm} km straight-line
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
                    <span className="text-[12px] font-medium text-[#5C728A]">All-in daily total</span>
                    <span className="font-mono-figures text-[22px] font-bold text-[#062756]">
                      {formatINR(asset.eligibility.totalPaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#5C728A]">
                      Local median ({asset.eligibility.quoteCount} quotes)
                    </span>
                    <span className="font-mono-figures text-[#5C728A] line-through">
                      {formatINR(asset.eligibility.referencePaise)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#DCE7E1] flex items-center justify-between text-[13px] font-bold text-[#4EA808]">
                    <span>You save</span>
                    <span className="font-mono-figures px-2 py-0.5 rounded-full bg-[#ECFAD9]">
                      {formatINR(asset.eligibility.savingPaise)} ({asset.eligibility.savingPct}%)
                    </span>
                  </div>
                  {asset.eligibility.refundableDepositPaise > 0 && (
                    <p className="text-[11px] text-[#5C728A]">
                      + {formatINR(asset.eligibility.refundableDepositPaise)} refundable deposit in cash due
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setConsentChecked(false);
                    setSelectedAsset(asset);
                  }}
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
          <div className="fixed inset-0 z-50 bg-[#062756]/45 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white border border-[#DCE7E1] shadow-xl overflow-hidden">
              <div className="px-5 py-4 bg-[#062756] text-white flex items-center justify-between">
                <h2 className="text-[17px] font-bold">
                  Request rental · {selectedAsset.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedAsset(null)}
                  className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
                  aria-label="Close"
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Start date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">End date (exclusive)</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                    />
                  </div>
                </div>

                {/* Receipt Breakdown */}
                <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-2 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-[#5C728A]">Base hire</span>
                    <span className="font-mono-figures text-[#062756]">{formatINR(selectedAsset.charges.baseRatePaise)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C728A]">Delivery</span>
                    <span className="font-mono-figures text-[#062756]">{formatINR(selectedAsset.charges.deliveryPaise)}</span>
                  </div>
                  {selectedAsset.charges.fuelPaise > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#5C728A]">Fuel</span>
                      <span className="font-mono-figures text-[#062756]">{formatINR(selectedAsset.charges.fuelPaise)}</span>
                    </div>
                  )}
                  {selectedAsset.charges.operatorPaise > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#5C728A]">Operator</span>
                      <span className="font-mono-figures text-[#062756]">{formatINR(selectedAsset.charges.operatorPaise)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#DCE7E1] flex justify-between font-bold text-[#062756] text-[15px]">
                    <span>All-in rental total (1 day)</span>
                    <span className="font-mono-figures text-[#007A6E]">{formatINR(selectedAsset.eligibility.totalPaise)}</span>
                  </div>
                  {selectedAsset.charges.refundableDepositPaise > 0 && (
                    <div className="flex justify-between text-[#5C728A]">
                      <span>Refundable deposit (cash due at handover)</span>
                      <span className="font-mono-figures">{formatINR(selectedAsset.charges.refundableDepositPaise)}</span>
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-[13px] text-[#334E68] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#007A6E]"
                  />
                  <span>
                    I understand this is a request (dates are reserved only when {selectedAsset.ownerName} accepts) and payment is made directly to the owner.
                  </span>
                </label>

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
                    disabled={submitting || !consentChecked}
                    className="h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] disabled:opacity-50 text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                    <span>{submitting ? "Checking request..." : t.askToRent}</span>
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
