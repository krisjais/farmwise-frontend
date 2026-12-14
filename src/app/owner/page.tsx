"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

export default function OwnerPage() {
  const { user, demoLogin } = useFarmWise();
  const [requests, setRequests] = useState<any[]>([]);
  const [myAssets, setMyAssets] = useState<any[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Create listing form
  const [title, setTitle] = useState("100m Drip Lateral Bundle");
  const [category, setCategory] = useState("pipes");
  const [baseRupees, setBaseRupees] = useState("250");
  const [deliveryRupees, setDeliveryRupees] = useState("50");
  const [depositRupees, setDepositRupees] = useState("500");

  const loadOwnerData = useCallback(async () => {
    if (!user) return;
    const [bkRes, astRes] = await Promise.all([
      fetch("/api/v1/bookings?role=owner", { credentials: "include" }),
      fetch("/api/v1/assets?includeHeld=true", { credentials: "include" }),
    ]);
    if (bkRes.ok) {
      const d = await bkRes.json();
      setRequests(d.bookings ?? []);
    }
    if (astRes.ok) {
      const d = await astRes.json();
      setMyAssets((d.assets ?? []).filter((a: any) => a.ownerId === user.id));
    }
  }, [user]);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  const handleBookingAction = async (booking: any, action: "accept" | "decline") => {
    setNotice(null);
    const res = await fetch(`/api/v1/bookings/${booking.id}/actions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action, expectedVersion: booking.version }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error?.message ?? "Could not update booking.");
    } else {
      setNotice(data.budgetNotice ?? `Request ${data.booking.state}.`);
      await loadOwnerData();
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/v1/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title,
        category,
        baseRatePaise: Number(baseRupees) * 100,
        deliveryPaise: Number(deliveryRupees) * 100,
        refundableDepositPaise: Number(depositRupees) * 100,
        allCostsKnown: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(
        data.asset.moderationState === "published"
          ? `Listing published! Farmers save ${formatINR(data.asset.eligibility.savingPaise)} (${data.asset.eligibility.savingPct}%).`
          : `Listing held for review: ${data.asset.eligibility.explanation}`
      );
      await loadOwnerData();
    }
  };

  const previewTotal = Number(baseRupees || 0) + Number(deliveryRupees || 0);
  const previewEligible = previewTotal > 0 && previewTotal < 500;

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">Owner workspace</p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              Requests &amp; equipment listings
            </h1>
          </div>
          {(!user || !user.roles.includes("owner")) && (
            <button
              type="button"
              onClick={() => demoLogin("u_suresh")}
              className="h-11 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
            >
              Switch to Suresh Patil (Demo Owner)
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-[10px] bg-[#E5EFE7] border border-[#00665C]/25 p-4 text-[15px] text-[#10263B]">
            {notice}
          </div>
        )}

        {user && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Request Inbox */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-4">
                <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">
                  Incoming rental requests
                </h2>
                {requests.length === 0 ? (
                  <p className="text-[15px] text-[#5C6F82]">No requests yet.</p>
                ) : (
                  <div className="space-y-3">
                    {requests.map((r) => (
                      <div key={r.id} className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium text-[#10263B]">{r.assetTitle}</p>
                            <p className="text-[13px] text-[#5C6F82]">
                              From {r.renterName} · {r.startDate} → {r.endDate}
                            </p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-[6px] text-[12px] font-mono-figures bg-[#FFFFFF] border border-[#10263B]/12">
                            {r.state}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono-figures text-[16px] font-medium text-[#10263B]">
                            You receive {formatINR(r.eligibility?.totalPaise ?? 0)}
                          </span>
                          {r.state === "REQUESTED" && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleBookingAction(r, "decline")}
                                className="h-9 px-3.5 rounded-[8px] bg-[#EFECE3] text-[#10263B] text-[14px] font-medium"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingAction(r, "accept")}
                                className="h-9 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[14px] font-medium"
                              >
                                Accept &amp; reserve dates
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Listings (Published & Held) */}
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-4">
                <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">My listings</h2>
                <div className="space-y-3">
                  {myAssets.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-[10px] p-4 border ${
                        a.moderationState === "published"
                          ? "bg-[#F8F7F1] border-[#10263B]/10"
                          : "bg-[#FFFBEB] border-[#B45309]/25"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#10263B]">{a.title}</p>
                          <p className="text-[13px] text-[#5C6F82]">
                            All-in: {formatINR(a.eligibility.totalPaise)} vs. median {formatINR(a.eligibility.referencePaise ?? 0)}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium ${
                            a.moderationState === "published"
                              ? "bg-[#E5EFE7] text-[#00665C]"
                              : "bg-[#FEF2F2] text-[#B91C1C]"
                          }`}
                        >
                          {a.moderationState}
                        </span>
                      </div>
                      {a.moderationState !== "published" && (
                        <p className="text-[13px] text-[#B91C1C] mt-2 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                          <span>{a.eligibility.explanation}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Add Listing Form with Savings Preview */}
            <form onSubmit={handleCreateAsset} className="lg:col-span-5 rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-4">
              <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">List idle equipment</h2>
              <div>
                <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Equipment title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#5C6F82] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px]"
                >
                  <option value="pipes">Irrigation pipes</option>
                  <option value="pump">Water pump</option>
                  <option value="tractor">Tractor / implement</option>
                  <option value="generator">Generator</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] text-[#5C6F82] mb-1">Hire (₹/day)</label>
                  <input
                    type="number"
                    min="0"
                    value={baseRupees}
                    onChange={(e) => setBaseRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px] font-mono-figures"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#5C6F82] mb-1">Delivery (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={deliveryRupees}
                    onChange={(e) => setDeliveryRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px] font-mono-figures"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#5C6F82] mb-1">Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={depositRupees}
                    onChange={(e) => setDepositRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-[8px] bg-[#F8F7F1] border border-[#10263B]/15 text-[15px] font-mono-figures"
                  />
                </div>
              </div>

              <div className={`rounded-[10px] p-3.5 text-[14px] border ${previewEligible ? "bg-[#E5EFE7] border-[#00665C]/25" : "bg-[#FEF2F2] border-[#B91C1C]/25"}`}>
                <div className="flex items-start gap-2">
                  {previewEligible ? (
                    <CheckCircle2 className="w-4 h-4 text-[#00665C] shrink-0 mt-0.5" strokeWidth={1.5} />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" strokeWidth={1.5} />
                  )}
                  <div>
                    <p className="font-medium text-[#10263B]">
                      All-in total: ₹{previewTotal} (vs. ₹500 local median)
                    </p>
                    <p className="text-[13px] text-[#3D5265]">
                      {previewEligible
                        ? `Eligible: farmer saves ₹${500 - previewTotal} (${Math.round(((500 - previewTotal) / 500) * 100)}%).`
                        : "Held: total must be strictly lower than ₹500 to publish."}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Submit listing</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
