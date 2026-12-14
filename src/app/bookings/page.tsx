"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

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
  eligibility: { totalPaise: number; savingPaise: number; savingPct: number };
  history: Array<{ state: string; at: string; note: string }>;
}

export default function BookingsPage() {
  const { user, demoLogin } = useFarmWise();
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
  }, [loadBookings]);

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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">Rental requests &amp; reservations</p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              Bookings
            </h1>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => demoLogin("u_meera")}
              className="h-11 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
            >
              Sign in as Meera to view bookings
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-[10px] bg-[#E5EFE7] border border-[#00665C]/25 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[15px] text-[#10263B]">
              <CheckCircle2 className="w-5 h-5 text-[#00665C] shrink-0" strokeWidth={1.5} />
              <span>{notice}</span>
            </div>
            <Link href="/budget" className="text-[14px] font-medium text-[#00665C] hover:underline inline-flex items-center gap-1 shrink-0">
              <span>View budget</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        )}

        {user && bookings.length === 0 && (
          <div className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/10 p-8 text-center space-y-3">
            <CalendarCheck className="w-8 h-8 text-[#5C6F82] mx-auto" strokeWidth={1.5} />
            <p className="text-[16px] text-[#3D5265]">No rental requests or bookings yet.</p>
            <Link
              href="/rentals"
              className="inline-flex h-11 px-5 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium items-center"
            >
              Browse equipment
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {bookings.map((b) => {
            const isOwner = user?.id === b.ownerId;
            const isRenter = user?.id === b.renterId;
            return (
              <div key={b.id} className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-serif-editorial text-[22px] font-medium text-[#10263B]">{b.assetTitle}</h2>
                      <span className="px-2.5 py-0.5 rounded-[6px] text-[12px] font-mono-figures font-medium bg-[#EFECE3] text-[#10263B]">
                        {b.state}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#5C6F82] mt-1">
                      Dates: <span className="font-mono-figures text-[#10263B]">{b.startDate} → {b.endDate}</span> ·
                      Renter: {b.renterName} · Owner: {b.ownerName}
                    </p>
                  </div>
                  <div className="text-right font-mono-figures">
                    <p className="text-[20px] font-medium text-[#10263B]">
                      {formatINR(b.eligibility?.totalPaise ?? 0)}
                    </p>
                    <p className="text-[13px] text-[#00665C]">
                      Saved {formatINR(b.eligibility?.savingPaise ?? 0)} ({b.eligibility?.savingPct ?? 0}%)
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#10263B]/10">
                  {isOwner && b.state === "REQUESTED" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(b, "accept")}
                        className="h-10 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[14px] font-medium"
                      >
                        Accept request
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(b, "decline")}
                        className="h-10 px-4 rounded-[8px] bg-[#EFECE3] text-[#10263B] text-[14px] font-medium"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {(b.state === "REQUESTED" || b.state === "CONFIRMED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "cancel")}
                      className="h-10 px-4 rounded-[8px] bg-[#FEF2F2] text-[#B91C1C] text-[14px] font-medium"
                    >
                      Cancel before handover
                    </button>
                  )}
                  {b.state === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "handover")}
                      className="h-10 px-4 rounded-[8px] bg-[#10263B] text-[#FFFFFF] text-[14px] font-medium"
                    >
                      Confirm handover
                    </button>
                  )}
                  {b.state === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "return")}
                      className="h-10 px-4 rounded-[8px] bg-[#10263B] text-[#FFFFFF] text-[14px] font-medium"
                    >
                      Confirm return
                    </button>
                  )}
                  {isRenter && b.paymentAck === "unreported" && (b.state === "ACTIVE" || b.state === "RETURNED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "payment_renter_reported")}
                      className="h-10 px-4 rounded-[8px] bg-[#E5EFE7] text-[#00665C] text-[14px] font-medium"
                    >
                      Mark direct payment sent
                    </button>
                  )}
                  {isOwner && b.paymentAck !== "owner_confirmed" && (b.state === "ACTIVE" || b.state === "RETURNED") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b, "payment_owner_confirmed")}
                      className="h-10 px-4 rounded-[8px] bg-[#E5EFE7] text-[#00665C] text-[14px] font-medium"
                    >
                      Confirm payment received
                    </button>
                  )}
                  <span className="ml-auto text-[13px] text-[#5C6F82]">
                    Direct payment: <span className="font-medium text-[#10263B]">{b.paymentAck.replace("_", " ")}</span>
                  </span>
                </div>

                {/* Dated History */}
                <details className="text-[13px] text-[#5C6F82]">
                  <summary className="cursor-pointer hover:text-[#10263B]">View dated state history ({b.history?.length ?? 0})</summary>
                  <ul className="mt-2 space-y-1 pl-3 border-l border-[#10263B]/15">
                    {b.history?.map((h, i) => (
                      <li key={i}>
                        <span className="font-mono-figures">{h.at.slice(0, 16).replace("T", " ")}</span> —{" "}
                        <span className="font-medium text-[#10263B]">{h.state}</span>: {h.note}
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
