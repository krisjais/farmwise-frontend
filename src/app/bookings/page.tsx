"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";
import { transportLabels, type TransportQuote } from "@/lib/rentals";
import { bookingTrackingLinks, type TrackingSnapshot } from "@/lib/tracking";
import { rentalText } from "@/lib/rentalText";

interface BookingItem {
  id: string;
  assetTitle: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  state: string;
  paymentAck: string;
  version: number;
  transport?: TransportQuote;
  tracking?: Partial<Record<"delivery" | "collection", { status: TrackingSnapshot["status"] }>>;
  eligibility: { totalPaise: number; savingPaise: number; savingPct: number };
  history: Array<{ state: string; at: string; note: string }>;
}

export default function BookingsPage() {
  const { user, demoLogin, locale } = useFarmWise();
  const tr = rentalText(locale);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    const res = await fetch("/api/v1/bookings", { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings ?? []);
    }
  }, [user]);

  useEffect(() => {
    loadBookings();
    if (!user) return;
    const timer = window.setInterval(() => { if (!document.hidden) void loadBookings(); }, 10_000);
    return () => window.clearInterval(timer);
  }, [loadBookings, user]);

  const handleAction = async (booking: BookingItem, action: string) => {
    setNotice(null);
    const res = await fetch(`/api/v1/bookings/${booking.id}/actions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action, expectedVersion: booking.version }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error?.message ?? "Action failed.");
    } else {
      setNotice(data.budgetNotice ?? `Booking updated to ${data.booking.state}.`);
      await loadBookings();
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-16 fw-enter">
        <SectionBanner
          eyebrow="Rental requests & reservations"
          title="Bookings"
          subtitle="Track equipment requests, confirmations, handovers, and direct payments with local owners."
          art="bookings"
        >
          {!user && (
            <button
              type="button"
              onClick={() => demoLogin("u_meera")}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
            >
              Sign in as Meera to view bookings
            </button>
          )}
        </SectionBanner>

        {notice && (
          <div className="dash-card border-[#C7EE94] bg-[#ECFAD9] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#062756]">
              <CheckCircle2 className="w-5 h-5 text-[#4EA808] shrink-0" strokeWidth={1.75} />
              <span>{notice}</span>
            </div>
            <Link href="/budget" className="text-[13px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-1 shrink-0">
              <span>View budget</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
        )}

        {user && bookings.length === 0 && (
          <div className="dash-card p-8 text-center space-y-3">
            <CalendarCheck className="w-8 h-8 text-[#007A6E] mx-auto" strokeWidth={1.75} />
            <p className="text-[15px] text-[#334E68]">No rental requests or bookings yet.</p>
            <Link
              href="/rentals"
              className="inline-flex h-10 px-5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold items-center"
            >
              Browse equipment
            </Link>
          </div>
        )}

        <div data-guidance-id="bookings_list" className="space-y-4">
          {bookings.filter((b) => b.ownerId === user?.id || b.renterId === user?.id).map((b) => {
            const isOwner = user?.id === b.ownerId;
            const isRenter = user?.id === b.renterId;
            return (
              <div key={b.id} className="dash-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-[19px] font-bold text-[#062756]">{b.assetTitle}</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-figures font-semibold bg-[#E6ECF5] text-[#062756]">
                        {b.state}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#5C728A] mt-1">
                      Dates: <span className="font-mono-figures text-[#062756]">{b.startDate} → {b.endDate}</span> ·
                      Renter: {b.renterName} · Owner: {b.ownerName}
                      {b.transport && ` · ${transportLabels[b.transport.mode]}`}
                    </p>
                  </div>
                  <div className="text-right font-mono-figures">
                    <p className="text-[20px] font-bold text-[#062756]">
                      {formatINR(b.eligibility?.totalPaise ?? 0)}
                    </p>
                    <p className="text-[12px] text-[#5C728A]">
                      {tr("hire")} + {tr("delivery").toLowerCase()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DCE7E1]">
                  {bookingTrackingLinks(b.transport?.mode, b.state).map((leg) => (
                    <Link key={leg} className="inline-flex min-h-10 items-center rounded-lg bg-[#007A6E] hover:bg-[#006157] px-4 py-2 text-[13px] font-semibold text-white"
                      href={`/bookings/${encodeURIComponent(b.id)}/track?leg=${leg}`}>
                      {tr(isOwner ? leg === "delivery" ? "manage" : "manageCollection" : leg === "delivery" ? "tracking" : "trackCollection")}
                      {b.tracking?.[leg] && ` · ${tr(b.tracking[leg]!.status)}`}
                    </Link>
                  ))}
                  {isOwner && b.state === "REQUESTED" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(b, "accept")}
                        className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Accept request
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(b, "decline")}
                        className="h-9 px-4 rounded-lg bg-[#EEF5F2] text-[#062756] text-[13px] font-semibold cursor-pointer"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {(b.state === "REQUESTED" || b.state === "CONFIRMED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "cancel")}
                      className="h-9 px-4 rounded-lg bg-[#FEE2E2] text-[#DC2626] text-[13px] font-semibold cursor-pointer"
                    >
                      Cancel before handover
                    </button>
                  )}
                  {b.state === "CONFIRMED" && !b.tracking?.delivery && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "handover")}
                      className="h-9 px-4 rounded-lg bg-[#062756] text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Confirm handover
                    </button>
                  )}
                  {b.state === "ACTIVE" && (!b.tracking?.collection || b.tracking.collection.status === "handed_over") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "return")}
                      className="h-9 px-4 rounded-lg bg-[#062756] text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Confirm return
                    </button>
                  )}
                  {isRenter && b.paymentAck === "unreported" && (b.state === "ACTIVE" || b.state === "RETURNED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "payment_renter_reported")}
                      className="h-9 px-4 rounded-lg bg-[#E0F2EF] text-[#007A6E] text-[13px] font-semibold cursor-pointer"
                    >
                      Mark direct payment sent
                    </button>
                  )}
                  {isOwner && b.paymentAck !== "owner_confirmed" && (b.state === "ACTIVE" || b.state === "RETURNED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "payment_owner_confirmed")}
                      className="h-9 px-4 rounded-lg bg-[#ECFAD9] text-[#4EA808] text-[13px] font-semibold cursor-pointer"
                    >
                      Confirm payment received
                    </button>
                  )}
                  <span className="ml-auto text-[12px] text-[#5C728A]">
                    Direct payment: <span className="font-semibold text-[#062756]">{b.paymentAck.replace("_", " ")}</span>
                  </span>
                </div>

                {/* Dated History */}
                <details className="text-[12px] text-[#5C728A]">
                  <summary className="cursor-pointer hover:text-[#062756] font-medium">View dated state history ({b.history?.length ?? 0})</summary>
                  <ul className="mt-2 space-y-1 pl-3 border-l-2 border-[#007A6E]/30">
                    {b.history?.map((h, i) => (
                      <li key={i}>
                        <span className="font-mono-figures">{h.at.slice(0, 16).replace("T", " ")}</span> —{" "}
                        <span className="font-semibold text-[#062756]">{h.state}</span>: {h.note}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
