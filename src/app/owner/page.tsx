"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle, Plus, LogIn } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionBanner } from "@/components/DashboardWidgets";
import { TransportFields } from "@/components/TransportFields";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";
import { transportLabels, type TransportPolicy } from "@/lib/rentals";
import { rentalText } from "@/lib/rentalText";

const initialTransport: TransportPolicy = {
  modes: ["delivery_collection", "delivery_only", "self_pickup"], maxDeliveryRadiusKm: 10,
  deliveryBasePaise: 5000, deliveryPerKmPaise: 0, collectionBasePaise: 0, collectionPerKmPaise: 0,
};

export default function OwnerPage() {
  const { user } = useFarmWise();
  return (
    <AppShell>
      <Suspense fallback={<div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading owner workspace...</div>}>
        <OwnerWorkspace key={user?.id ?? "guest"} />
      </Suspense>
    </AppShell>
  );
}

function OwnerWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, demoLogin, refreshUser, selectedVillageCode, locale } = useFarmWise();
  const tr = rentalText(locale);
  const canCreateListings = user?.roles.includes("owner");
  const [requests, setRequests] = useState<any[]>([]);
  const [myAssets, setMyAssets] = useState<any[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Create listing form (restores prior selection after sign-in redirect)
  const [title, setTitle] = useState("100m Drip Lateral Bundle");
  const [category, setCategory] = useState("pipes");
  const [baseRupees, setBaseRupees] = useState("250");
  const [deliveryRupees, setDeliveryRupees] = useState("50");
  const [depositRupees, setDepositRupees] = useState("500");
  const [villageCode, setVillageCode] = useState(selectedVillageCode);
  const [villages, setVillages] = useState<{ villageCode: string; nameEn: string }[]>([]);
  const [smartTransport, setSmartTransport] = useState(true);
  const [transportPolicy, setTransportPolicy] = useState(initialTransport);
  const [editing, setEditing] = useState<{ id: string; termsVersion: number; policy: TransportPolicy } | null>(null);
  const [savingTransport, setSavingTransport] = useState(false);
  const [location, setLocation] = useState<{ id: string; villageCode: string; version: number } | null>(null);
  const [savingLocation, setSavingLocation] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/v1/locations", { signal: controller.signal }).then((response) => response.json())
      .then((body) => { if (!controller.signal.aborted) setVillages(body.villages ?? []); }).catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem("fw_pending_listing");
    if (saved) {
      try {
        const d = JSON.parse(saved);
        if (d.title) setTitle(d.title);
        if (d.category) setCategory(d.category);
        if (d.baseRupees) setBaseRupees(d.baseRupees);
        if (d.deliveryRupees) setDeliveryRupees(d.deliveryRupees);
        if (d.depositRupees) setDepositRupees(d.depositRupees);
        if (d.villageCode) setVillageCode(d.villageCode);
        if (typeof d.smartTransport === "boolean") setSmartTransport(d.smartTransport);
        if (d.transportPolicy) setTransportPolicy(d.transportPolicy);
      } catch {
        // ignore
      }
    }
    const qCat = searchParams.get("category");
    if (qCat) setCategory(qCat);
  }, [searchParams]);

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

  const savePendingDraft = () => {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(
      "fw_pending_listing",
      JSON.stringify({ title, category, baseRupees, deliveryRupees, depositRupees, villageCode, smartTransport, transportPolicy })
    );
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!user) {
      savePendingDraft();
      router.push(`/login?next=${encodeURIComponent("/owner?intent=sell")}`);
      return;
    }
    if (smartTransport && !transportPolicy.modes.length) {
      setNotice("Choose at least one transport option.");
      return;
    }
    const res = await fetch("/api/v1/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title,
        category,
        villageCode,
        baseRatePaise: Math.round(Number(baseRupees) * 100),
        deliveryPaise: Math.round(Number(deliveryRupees) * 100),
        refundableDepositPaise: Math.round(Number(depositRupees) * 100),
        transportPolicy: smartTransport ? transportPolicy : undefined,
        allCostsKnown: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("fw_pending_listing");
      }
      setNotice(
        data.asset.moderationState === "published"
          ? `Listing published. Farmers save ${formatINR(data.asset.eligibility.savingPaise)} (${data.asset.eligibility.savingPct}%).`
          : `Listing held for review: ${data.asset.eligibility.explanation}`
      );
      await loadOwnerData();
    } else {
      setNotice(data.error?.message ?? "Could not create the listing.");
      if (res.status === 401 || res.status === 403) void refreshUser();
    }
  };

  async function saveTransport(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || savingTransport) return;
    if (!editing.policy.modes.length) { setNotice("Choose at least one transport option."); return; }
    setSavingTransport(true);
    try {
      const response = await fetch(`/api/v1/assets/${encodeURIComponent(editing.id)}/transport`, {
        method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedTermsVersion: editing.termsVersion, transportPolicy: editing.policy }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? "Could not save the transport terms.");
      setEditing(null);
      setNotice("Transport terms saved for future quotes.");
      await loadOwnerData();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save the transport terms.");
    } finally {
      setSavingTransport(false);
    }
  }

  async function saveLocation(event: React.FormEvent) {
    event.preventDefault();
    if (!location?.villageCode) return;
    setSavingLocation(true);
    try {
      const response = await fetch(`/api/v1/assets/${encodeURIComponent(location.id)}/location`, {
        method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ villageCode: location.villageCode, expectedTermsVersion: location.version }),
      });
      if (!response.ok) throw new Error();
      setLocation(null);
      setNotice(tr("locationSaved"));
      await loadOwnerData();
    } catch { setNotice(tr("failed")); }
    finally { setSavingLocation(false); }
  }

  const previewTotal = Number(baseRupees || 0) + Number(deliveryRupees || 0);
  const previewEligible = previewTotal > 0 && previewTotal < 500;

  return (
      <div className="space-y-6 fw-enter">
        <SectionBanner
          eyebrow="Owner workspace"
          title="Requests & equipment listings"
          subtitle="Manage incoming rental requests, publish eligible community equipment, and review savings vs. local benchmarks."
          art="owner"
        >
          {!user && (
            <button
              type="button"
              onClick={() => demoLogin("u_suresh")}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
            >
              Switch to Suresh Patil (Demo Owner)
            </button>
          )}
        </SectionBanner>

        {user && !canCreateListings && (
          <p className="dash-card px-5 py-4 text-[14px] text-[#334E68]">
            Ask an administrator for equipment owner access to create listings. You can still manage bookings and view equipment tied to your account here.
          </p>
        )}

        {notice && (
          <div className="dash-card border-[#C7EE94] bg-[#ECFAD9] p-4 text-[14px] font-semibold text-[#062756]">
            {notice}
          </div>
        )}

        {!user && (
          <div className="dash-card p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 space-y-3">
              <h2 className="text-[20px] font-bold text-[#062756]">
                Sign in to publish equipment
              </h2>
              <p className="text-[14px] text-[#334E68]">
                Fill in your equipment details on the right first — your selection will be preserved when you sign in and return here.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/login?next=${encodeURIComponent("/owner?intent=sell")}`}
                  onClick={savePendingDraft}
                  className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in to continue listing</span>
                </Link>
                <button
                  type="button"
                  onClick={() => demoLogin("u_suresh")}
                  className="h-10 px-4 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Switch to Suresh Patil (Demo Owner)
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateAsset} className="lg:col-span-6 rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-3">
              <p className="text-[14px] font-bold text-[#062756]">Prepare equipment listing</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Equipment title</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCE7E1] text-[13px] text-[#062756]"
                  >
                    <option value="pipes">Irrigation pipes</option>
                    <option value="pump">Water pump</option>
                    <option value="tractor">Tractor / implement</option>
                    <option value="generator">Generator</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#5C728A] mb-1">Hire (₹/day)</label>
                  <input type="number" min="0" value={baseRupees} onChange={(e) => setBaseRupees(e.target.value)} className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] font-mono-figures text-[#062756]" />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5C728A] mb-1">Delivery (₹)</label>
                  <input type="number" min="0" value={deliveryRupees} onChange={(e) => setDeliveryRupees(e.target.value)} className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] font-mono-figures text-[#062756]" />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5C728A] mb-1">Deposit (₹)</label>
                  <input type="number" min="0" value={depositRupees} onChange={(e) => setDepositRupees(e.target.value)} className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[13px] font-mono-figures text-[#062756]" />
                </div>
              </div>
              <button type="submit" className="w-full h-9 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer">
                Save draft &amp; sign in to publish
              </button>
            </form>
          </div>
        )}

        {user && (canCreateListings || requests.length > 0 || myAssets.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Request Inbox */}
            <div className="lg:col-span-7 space-y-5">
              <div className="dash-card overflow-hidden">
                <div className="bg-[#062756] text-white px-5 py-3">
                  <h2 className="text-[16px] font-bold">Incoming rental requests</h2>
                </div>
                <div className="p-5 space-y-3">
                  {requests.length === 0 ? (
                    <p className="text-[14px] text-[#5C728A]">No requests yet.</p>
                  ) : (
                    requests.map((r) => (
                      <div key={r.id} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#062756]">{r.assetTitle}</p>
                            <p className="text-[12px] text-[#5C728A]">
                              From {r.renterName} · {r.startDate} → {r.endDate}
                              {r.transport ? ` · ${transportLabels[r.transport.mode as keyof typeof transportLabels]}` : ""}
                            </p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-figures font-semibold bg-white border border-[#DCE7E1] text-[#062756]">
                            {r.state}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono-figures text-[15px] font-bold text-[#007A6E]">
                            You receive {formatINR(r.eligibility?.totalPaise ?? 0)}
                          </span>
                          {r.state === "REQUESTED" && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleBookingAction(r, "decline")}
                                className="h-9 px-3.5 rounded-lg bg-[#EEF5F2] text-[#062756] text-[13px] font-semibold cursor-pointer"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingAction(r, "accept")}
                                className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
                              >
                                Accept &amp; reserve dates
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* My Listings (Published & Held) */}
              <div className="dash-card overflow-hidden">
                <div className="bg-[#007A6E] text-white px-5 py-3">
                  <h2 className="text-[16px] font-bold">My listings</h2>
                </div>
                <div className="p-5 space-y-3">
                  {myAssets.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-xl p-4 border ${
                        a.moderationState === "published"
                          ? "bg-[#F4F8F6] border-[#DCE7E1]"
                          : "bg-[#FFFBEB] border-[#FDE68A]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#062756]">{a.title}</p>
                          <p className="text-[12px] text-[#5C728A]">
                            All-in: {formatINR(a.eligibility.totalPaise)} vs. median {formatINR(a.eligibility.referencePaise ?? 0)}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                            a.moderationState === "published"
                              ? "bg-[#ECFAD9] text-[#4EA808]"
                              : "bg-[#FEE2E2] text-[#DC2626]"
                          }`}
                        >
                          {a.moderationState}
                        </span>
                      </div>
                      {a.transportPolicy && <p className="mt-2 text-[12px] text-[#334E68]">Delivery radius {a.transportPolicy.maxDeliveryRadiusKm} km</p>}
                      {!a.publicLocation && <p className="mt-2 text-sm text-[#5C728A]">{tr("distanceUnknown")}</p>}
                      {canCreateListings && (location?.id === a.id ? <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={saveLocation}>
                        <label className="grid gap-1 text-sm">{tr("village")}
                          <select className="min-h-10 rounded-lg border border-[#DCE7E1] bg-white px-2" required value={location!.villageCode}
                            onChange={(event) => setLocation({ ...location!, villageCode: event.target.value })}>
                            <option value="">—</option>
                            {villages.map((village) => <option key={village.villageCode} value={village.villageCode}>{village.nameEn}</option>)}
                          </select>
                        </label>
                        <button className="min-h-10 rounded-lg bg-[#007A6E] px-3 text-white" disabled={savingLocation} type="submit">{tr("save")}</button>
                        <button className="min-h-10 px-3" disabled={savingLocation} type="button" onClick={() => setLocation(null)}>{tr("close")}</button>
                      </form> : <button className="mt-2 min-h-10 rounded-lg border border-[#DCE7E1] px-3 text-sm font-semibold text-[#007A6E]" type="button"
                        onClick={() => setLocation({ id: a.id, version: a.termsVersion, villageCode: a.villageCode ?? "" })}>{tr("locationEditor")}</button>)}
                      {canCreateListings && (editing?.id === a.id ? (
                        <form className="mt-3 space-y-2" onSubmit={saveTransport}>
                          <TransportFields policy={editing!.policy} onChange={(policy) => setEditing({ ...editing!, policy })} />
                          <button type="submit" disabled={savingTransport} className="min-h-10 rounded-lg bg-[#007A6E] px-3 text-[13px] text-white">Save transport</button>
                          <button type="button" disabled={savingTransport} onClick={() => setEditing(null)} className="min-h-10 px-3 text-[13px]">Cancel</button>
                        </form>
                      ) : <button type="button" className="mt-2 min-h-10 rounded-lg border border-[#DCE7E1] px-3 text-[13px] font-semibold text-[#007A6E]"
                        onClick={() => setEditing({ id: a.id, termsVersion: a.termsVersion, policy: a.transportPolicy ?? { ...initialTransport, modes: ["delivery_collection"], deliveryBasePaise: a.charges.deliveryPaise, collectionBasePaise: a.charges.returnPaise } })}>Edit transport</button>)}
                      {a.moderationState !== "published" && (
                        <p className="text-[12px] text-[#DC2626] mt-2 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                          <span>{a.eligibility.explanation}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Add Listing Form with Savings Preview */}
            {canCreateListings && <form onSubmit={handleCreateAsset} className="lg:col-span-5 dash-card p-5 space-y-4">
              <h2 className="text-[18px] font-bold text-[#062756]">List idle equipment</h2>
              <label className="grid gap-1 text-[13px] text-[#334E68]">Equipment pickup village
                <select value={villageCode} onChange={(event) => setVillageCode(event.target.value)} className="h-10 rounded-lg border border-[#DCE7E1] px-2">
                  {!villages.some((village) => village.villageCode === villageCode) && <option value={villageCode}>Current village</option>}
                  {villages.map((village) => <option key={village.villageCode} value={village.villageCode}>{village.nameEn}</option>)}
                </select>
              </label>
              <div>
                <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Equipment title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#5C728A] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756]"
                >
                  <option value="pipes">Irrigation pipes</option>
                  <option value="pump">Water pump</option>
                  <option value="tractor">Tractor / implement</option>
                  <option value="generator">Generator</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Hire (₹/day)</label>
                  <input
                    type="number"
                    min="0"
                    value={baseRupees}
                    onChange={(e) => setBaseRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] font-mono-figures text-[#062756]"
                  />
                </div>
                {!smartTransport && <div>
                  <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Delivery (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={deliveryRupees}
                    onChange={(e) => setDeliveryRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] font-mono-figures text-[#062756]"
                  />
                </div>}
                <div>
                  <label className="block text-[12px] font-medium text-[#5C728A] mb-1">Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={depositRupees}
                    onChange={(e) => setDepositRupees(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] font-mono-figures text-[#062756]"
                  />
                </div>
              </div>

              <label className="flex min-h-10 items-center gap-2 text-[13px] text-[#334E68]">
                <input type="checkbox" checked={smartTransport} onChange={(event) => setSmartTransport(event.target.checked)} />
                Use equipment-specific transport pricing
              </label>
              {smartTransport && <TransportFields policy={transportPolicy} onChange={setTransportPolicy} />}
              {!smartTransport && <div className={`rounded-xl p-3.5 text-[13px] border ${previewEligible ? "bg-[#ECFAD9] border-[#C7EE94]" : "bg-[#FEE2E2] border-[#FECACA]"}`}>
                <div className="flex items-start gap-2">
                  {previewEligible ? (
                    <CheckCircle2 className="w-4 h-4 text-[#4EA808] shrink-0 mt-0.5" strokeWidth={1.75} />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" strokeWidth={1.75} />
                  )}
                  <div>
                    <p className="font-bold text-[#062756]">
                      All-in total: ₹{previewTotal} (vs. ₹500 local median)
                    </p>
                    <p className="text-[12px] text-[#334E68]">
                      {previewEligible
                        ? `Eligible: farmer saves ₹${500 - previewTotal} (${Math.round(((500 - previewTotal) / 500) * 100)}%).`
                        : "Held: total must be strictly lower than ₹500 to publish."}
                    </p>
                  </div>
                </div>
              </div>}

              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>Submit listing</span>
              </button>
            </form>}
          </div>
        )}
      </div>
  );
}
