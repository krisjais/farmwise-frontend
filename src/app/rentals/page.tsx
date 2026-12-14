"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, CheckCircle2, X, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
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
  const router = useRouter();
  const { user, demoLogin, t } = useFarmWise();

  const [category, setCategory] = useState("all");
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null);
  const [startDate, setStartDate] = useState("2026-12-12");
  const [endDate, setEndDate] = useState("2026-12-13");
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    const res = await fetch(`/api/v1/assets?category=${encodeURIComponent(category)}`);
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets ?? []);
    }
  }, [category]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleRequestBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setErrorMsg(null);

    if (!user) {
      await demoLogin("u_meera");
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

      setSelectedAsset(null);
      router.push("/bookings");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">
              Step 4 · Verified community rentals
            </p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              Rent equipment for less than local rates
            </h1>
            <p className="text-[15px] text-[#3D5265] mt-1">
              Every listing is checked against at least three independent local quotes. Farmers pay owners directly.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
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
                className={`h-10 px-4 rounded-[8px] text-[14px] font-medium transition-colors ${
                  category === cat.id
                    ? "bg-[#10263B] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] border border-[#10263B]/12 text-[#3D5265] hover:bg-[#EFECE3]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#EFECE3] border-b border-[#10263B]/10 overflow-hidden">
                <img
                  src={asset.photoUrl}
                  alt={asset.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[13px] text-[#5C6F82]">
                    <MapPin className="w-3.5 h-3.5 text-[#00665C]" strokeWidth={1.5} />
                    <span>{asset.villageName}</span>
                  </div>
                  <h2 className="font-serif-editorial text-[21px] font-medium text-[#10263B]">
                    {asset.title}
                  </h2>
                  <p className="text-[13px] text-[#5C6F82]">
                    Owner: {asset.ownerName} ·{" "}
                    {Object.entries(asset.specs)
                      .map(([k, v]) => `${v}`)
                      .join(" · ")}
                  </p>
                </div>

                {/* Full price first + savings */}
                <div className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-4 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] text-[#5C6F82]">All-in daily total</span>
                    <span className="font-mono-figures text-[24px] font-medium text-[#10263B]">
                      {formatINR(asset.eligibility.totalPaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#5C6F82]">
                      Local median ({asset.eligibility.quoteCount} quotes)
                    </span>
                    <span className="font-mono-figures text-[#5C6F82] line-through">
                      {formatINR(asset.eligibility.referencePaise)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#10263B]/10 flex items-center justify-between text-[14px] font-medium text-[#00665C]">
                    <span>You save</span>
                    <span className="font-mono-figures">
                      {formatINR(asset.eligibility.savingPaise)} ({asset.eligibility.savingPct}%)
                    </span>
                  </div>
                  {asset.eligibility.refundableDepositPaise > 0 && (
                    <p className="text-[12px] text-[#5C6F82]">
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
                  className="w-full h-11 rounded-[8px] bg-[#00665C] hover:bg-[#00524A] text-[#FFFFFF] text-[15px] font-medium transition-colors"
                >
                  {t.seeAllCharges} &amp; {t.askToRent}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Receipt-Style Quote & Request Modal */}
        {selectedAsset && (
          <div className="fixed inset-0 z-50 bg-[#10263B]/45 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-[16px] bg-[#FFFFFF] border border-[#10263B]/15 shadow-xl overflow-hidden">
              <div className="px-5 py-4 bg-[#F8F7F1] border-b border-[#10263B]/10 flex items-center justify-between">
                <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">
                  Request rental · {selectedAsset.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedAsset(null)}
                  className="w-9 h-9 rounded-[8px] hover:bg-[#EFECE3] flex items-center justify-center"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <form onSubmit={handleRequestBooking} className="p-5 space-y-5">
                {errorMsg && (
                  <div className="rounded-[8px] bg-[#FEF2F2] border border-[#B91C1C]/25 p-3 text-[14px] text-[#B91C1C] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Start date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">End date (exclusive)</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px]"
                    />
                  </div>
                </div>

                {/* Receipt Breakdown */}
                <div className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-4 space-y-2 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-[#5C6F82]">Base hire</span>
                    <span className="font-mono-figures">{formatINR(selectedAsset.charges.baseRatePaise)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C6F82]">Delivery</span>
                    <span className="font-mono-figures">{formatINR(selectedAsset.charges.deliveryPaise)}</span>
                  </div>
                  {selectedAsset.charges.fuelPaise > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#5C6F82]">Fuel</span>
                      <span className="font-mono-figures">{formatINR(selectedAsset.charges.fuelPaise)}</span>
                    </div>
                  )}
                  {selectedAsset.charges.operatorPaise > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#5C6F82]">Operator</span>
                      <span className="font-mono-figures">{formatINR(selectedAsset.charges.operatorPaise)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#10263B]/10 flex justify-between font-medium text-[#10263B] text-[16px]">
                    <span>All-in rental total (1 day)</span>
                    <span className="font-mono-figures">{formatINR(selectedAsset.eligibility.totalPaise)}</span>
                  </div>
                  {selectedAsset.charges.refundableDepositPaise > 0 && (
                    <div className="flex justify-between text-[#5C6F82]">
                      <span>Refundable deposit (cash due at handover)</span>
                      <span className="font-mono-figures">{formatINR(selectedAsset.charges.refundableDepositPaise)}</span>
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-[14px] text-[#3D5265] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#00665C]"
                  />
                  <span>
                    I understand this is a request (dates are reserved only when {selectedAsset.ownerName} accepts) and payment is made directly to the owner.
                  </span>
                </label>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedAsset(null)}
                    className="h-11 px-4 rounded-[8px] bg-[#EFECE3] text-[#10263B] text-[15px] font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !consentChecked}
                    className="h-11 px-5 rounded-[8px] bg-[#00665C] disabled:opacity-50 text-[#FFFFFF] text-[15px] font-medium inline-flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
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
