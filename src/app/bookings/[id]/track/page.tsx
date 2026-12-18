"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { RentalMap } from "@/components/RentalMap";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";
import { rentalText, trackingErrorLabel, type RentalLabel } from "@/lib/rentalText";
import type { TrackingAction, TrackingLeg, TrackingPoint, TrackingSnapshot } from "@/lib/tracking";

function TrackingPageContent() {
  const { id } = useParams<{ id: string }>();
  const leg = useSearchParams().get("leg") === "collection" ? "collection" : "delivery";
  return <TrackingScreen key={id + ":" + leg} bookingId={id} leg={leg} />;
}

export default function TrackingPage() {
  return <AppShell><Suspense><TrackingPageContent /></Suspense></AppShell>;
}

const control = "rounded-lg bg-[#007A6E] px-4 py-2.5 text-[14px] font-semibold text-white disabled:opacity-50";
const secondary = "rounded-lg border border-[#DCE7E1] px-4 py-2.5 text-[14px] font-semibold text-[#062756] disabled:opacity-50";
const time = (locale: string, value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));

function TrackingScreen({ bookingId, leg }: { bookingId: string; leg: TrackingLeg }) {
  const { user, locale, loadingUser } = useFarmWise();
  const tr = rentalText(locale);
  const path = `/api/v1/bookings/${encodeURIComponent(bookingId)}/tracking/${leg}`;
  const [snapshot, setSnapshot] = useState<TrackingSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<RentalLabel | null>(null);
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [myRun, setMyRun] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [issued, setIssued] = useState<{ code: string; expiresAt: string } | null>(null);
  const [schedule, setSchedule] = useState("");
  const cursor = useRef("");
  const localPointAt = useRef(0);

  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    async function read() {
      while (!controller.signal.aborted) {
        try {
          const response = await fetch(`${path}?after=${encodeURIComponent(cursor.current)}`, { credentials: "include", cache: "no-store", signal: controller.signal });
          if (response.status === 401 || response.status === 403 || response.status === 404) {
            setSnapshot(null); setError("restricted"); return;
          }
          if (!response.ok) throw new Error("TRACKING_FETCH");
          const result: TrackingSnapshot = await response.json();
          if (controller.signal.aborted) return;
          cursor.current = result.cursor;
          setSnapshot(result); setConnected(true);
        } catch {
          if (!controller.signal.aborted) {
            setConnected(false);
            await new Promise((resolve) => setTimeout(resolve, 1600));
          }
        }
      }
    }
    void read();
    return () => controller.abort();
  }, [path, user?.id]);

  const runId = connected && snapshot?.sharing && snapshot.runId === myRun ? myRun : null;
  useEffect(() => {
    if (!runId || !navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition((position) => {
      if (Date.now() - localPointAt.current < 6500) return;
      localPointAt.current = Date.now();
      const data: TrackingPoint = { runId, latitude: position.coords.latitude, longitude: position.coords.longitude, accuracyM: position.coords.accuracy, capturedAt: position.timestamp };
      void fetch(path + "/location", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(async (response) => {
        if (response.ok) { setError((current) => current === "invalidGps" ? null : current); return; }
        const result = await response.json();
        if ([401, 403, 409].includes(response.status)) setMyRun(null);
        setError(trackingErrorLabel(result.error?.code ?? ""));
      }).catch(() => {});
    }, (positionError) => {
      setError(positionError.code === 1 ? "denied" : "invalidGps");
      if (positionError.code === 1) {
        setMyRun(null);
        void fetch(path + "/actions", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "stop" }) }).catch(() => {});
      }
    }, { enableHighAccuracy: false, maximumAge: 5000, timeout: 15000 });
    return () => navigator.geolocation.clearWatch(watch);
  }, [path, runId]);

  async function submit(action: TrackingAction) {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      if (action.action === "start") {
        if (!consent || !navigator.geolocation) { setError("denied"); return; }
        const gpsError = await new Promise<GeolocationPositionError | null>((resolve) => navigator.geolocation.getCurrentPosition(() => resolve(null), resolve, { timeout: 12000, maximumAge: 0 }));
        if (gpsError) { setError(gpsError.code === 1 ? "denied" : "invalidGps"); return; }
      }
      if (action.action === "stop") setMyRun(null);
      const response = await fetch(path + "/actions", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action) });
      const result = await response.json();
      if (!response.ok) { setError(trackingErrorLabel(result.error?.code ?? "")); return; }
      setSnapshot(result); setConnected(true);
      if (action.action === "start") { localPointAt.current = 0; setMyRun(result.runId); }
    } catch { setError("failed"); }
    finally { setBusy(false); }
  }

  async function issueCode() {
    setError(null);
    try {
      const response = await fetch(path + "/code", { method: "POST", credentials: "include" });
      const data = await response.json();
      if (response.ok) setIssued(data);
      else setError(trackingErrorLabel(data.error?.code ?? ""));
    } catch { setError("failed"); }
  }

  const operator = snapshot?.role === "operator";
  const starts = snapshot && ["prepared", "scheduled", "paused"].includes(snapshot.status);
  const point = snapshot?.destination?.coordinates;
  const stageIndex = !snapshot ? 0
    : snapshot.status === "handed_over" ? 4
    : snapshot.status === "arrived" ? 3
    : ["started", "en_route", "paused"].includes(snapshot.status) ? 2
    : ["prepared", "scheduled"].includes(snapshot.status) ? 1
    : 0;
  const stepKeys = ["stepConfirm", "stepPrepare", "stepWay", "stepArrive", "stepHandover"] as const;
  const quickSchedule = (dayOffset: number, hour: string) => {
    const base = new Date(Date.now() + dayOffset * 86_400_000);
    const istDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(base);
    setSchedule(`${istDate}T${hour}`);
  };
  return <div className="mx-auto max-w-4xl space-y-4 pb-16">
    <Link href="/bookings" className="inline-flex min-h-10 items-center text-[14px] font-semibold text-[#007A6E] hover:underline">← {tr("tracking")}</Link>
    <section className="dash-card space-y-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#062756]">{tr(operator ? leg === "delivery" ? "manage" : "manageCollection" : leg === "delivery" ? "tracking" : "trackCollection")}</h1>
          {snapshot && <p className="font-semibold text-[#334E68]">{snapshot.equipment} · {snapshot.startDate} – {snapshot.endDate}</p>}
        </div>
        {snapshot && (
          <div className="flex flex-wrap items-center gap-2">
            <span role="status" className="rounded-full bg-[#E0F2EF] px-3 py-1 text-[12px] font-semibold text-[#007A6E]">{tr(snapshot.status)}</span>
            <span className={`rounded-full px-3 py-1 text-[12px] font-semibold ${connected ? "bg-[#ECFAD9] text-[#3E8805]" : "bg-[#FEE2E2] text-[#9D2020]"}`}>
              {tr(connected ? "connected" : "offline")}
            </span>
            {snapshot.demo && <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#92400E]">{tr("demo")}</span>}
          </div>
        )}
      </div>
      {snapshot && snapshot.enabled && (
        <div className="grid grid-cols-5 gap-1.5 pt-2">
          {stepKeys.map((key, idx) => {
            const done = idx <= stageIndex;
            const current = idx === stageIndex;
            return (
              <div key={key} className="space-y-1.5">
                <div className={`h-2 rounded-full ${current ? "bg-[#007A6E]" : done ? "bg-[#57B809]" : "bg-[#DCE7E1]"}`} />
                <p className={`text-[11px] font-semibold leading-tight ${done ? "text-[#062756]" : "text-[#5C728A]"}`}>{tr(key)}</p>
              </div>
            );
          })}
        </div>
      )}
      {error && <p role="alert" className="rounded-lg bg-[#FEE2E2] p-3 text-[#9D2020]">{tr(error)}</p>}
      {!snapshot && !error && <p role="status">{tr(loadingUser || user ? "loading" : "restricted")}</p>}
    </section>
    {snapshot && <>
      <section data-guidance-section="delivery_tracking" data-guidance-id="tracking_map" className="dash-card space-y-3 p-4" aria-label={tr("tracking")}>
        {point && <RentalMap key={point.join(",")} origin={point} vehicle={snapshot.vehicle?.coordinates} path={snapshot.path}
          label={tr("tracking")} farmLabel={snapshot.destination?.name || tr("farmPin")} vehicleLabel={tr("vehicle")}
          recenterLabel={tr("center")} failureLabel={tr("mapUnavailable")} />}
        {point && (
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#5C728A]">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#007A6E] inline-block border border-white shadow-xs" /> {tr("legendFarm")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#18395d] inline-block border border-white shadow-xs" /> {tr("legendVehicle")}</span>
          </div>
        )}
        {!point && snapshot.enabled && <p className="rounded-xl bg-[#FEF3C7] p-3 text-[13px] text-[#92400E]">{tr("pinHelp")}</p>}
        <dl className="grid grid-cols-2 gap-2.5 text-[14px] sm:grid-cols-3">
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">{tr("farmPin")}</dt><dd className="mt-1 font-semibold text-[#062756]">{snapshot.destination?.name ?? "—"}</dd></div>
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">GPS</dt><dd className="mt-1 font-semibold text-[#062756]">{tr(connected ? snapshot.gps : "offline")}</dd></div>
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">{tr("remaining")}</dt><dd className="mt-1 font-mono-figures font-bold text-[#007A6E]">{connected && snapshot.remainingKm != null ? `${snapshot.remainingKm.toFixed(1)} ${tr(snapshot.distanceKind === "road" ? "road" : "straight")}` : "—"}</dd></div>
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">{tr("eta")}</dt><dd className="mt-1 font-mono-figures font-bold text-[#062756]">{connected && snapshot.etaMinutes != null ? `${snapshot.etaMinutes} ${tr("minutes")}` : "—"}</dd></div>
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">{tr("lastUpdate")}</dt><dd className="mt-1 text-[13px] font-medium text-[#062756]">{snapshot.lastUpdateAt ? time(locale, snapshot.lastUpdateAt) : "—"}</dd></div>
          <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5C728A]">{tr("payable")}</dt><dd className="mt-1 font-mono-figures font-bold text-[#062756]">{snapshot.payablePaise == null ? "—" : formatINR(snapshot.payablePaise)}</dd></div>
        </dl>
        {snapshot.scheduledAt && <p className="text-[14px] font-medium text-[#062756]">{tr("scheduled")} · {time(locale, snapshot.scheduledAt)}</p>}
      </section>
      {snapshot.enabled && <section data-guidance-id="tracking_controls" className="dash-card flex flex-wrap items-end gap-3 p-4" aria-label={tr("timeline")}>
        {operator && point && <a target="_blank" rel="noreferrer" className={secondary} href={`https://www.google.com/maps/dir/?api=1&destination=${point[1]},${point[0]}`}>{tr("navigation")}</a>}
        {operator && leg === "delivery" && snapshot.status === "pending" && <button type="button" className={control} disabled={busy} onClick={() => void submit({ action: "prepare" })}>{tr("prepare")}</button>}
        {operator && leg === "collection" && snapshot.status === "pending" && <form className="w-full space-y-2.5" onSubmit={(event) => {
          event.preventDefault(); if (schedule) void submit({ action: "schedule", scheduledAt: new Date(schedule + ":00+05:30").toISOString() });
        }}>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => quickSchedule(0, "17:00")} className="rounded-full border border-[#DCE7E1] bg-[#F4F8F6] px-3 py-1.5 text-[12px] font-semibold text-[#062756] cursor-pointer">Today 5:00 PM</button>
            <button type="button" onClick={() => quickSchedule(1, "09:00")} className="rounded-full border border-[#DCE7E1] bg-[#F4F8F6] px-3 py-1.5 text-[12px] font-semibold text-[#062756] cursor-pointer">Tomorrow 9:00 AM</button>
            <button type="button" onClick={() => quickSchedule(1, "17:00")} className="rounded-full border border-[#DCE7E1] bg-[#F4F8F6] px-3 py-1.5 text-[12px] font-semibold text-[#062756] cursor-pointer">Tomorrow 5:00 PM</button>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-[13px]">{tr("scheduleHint")}<input className={secondary} type="datetime-local" required value={schedule} onChange={(e) => setSchedule(e.target.value)} /></label>
            <button className={control} type="submit" disabled={busy}>{tr("schedule")}</button>
          </div>
        </form>}
        {operator && starts && <div className="space-y-2">
          <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="size-4 accent-[#007A6E]" />{tr("shareHint")}</label>
          <button type="button" className={control} disabled={!consent || busy || !point} onClick={() => void submit({ action: "start", consent: true })}>{tr(leg === "delivery" ? "start" : "startCollection")}</button>
        </div>}
        {operator && snapshot.sharing && <button type="button" className={secondary} disabled={busy} onClick={() => void submit({ action: "stop" })}>{tr("stop")}</button>}
        {operator && ["started", "en_route", "paused"].includes(snapshot.status) && <button type="button" className={control} disabled={busy} onClick={() => void submit({ action: "arrive" })}>{tr("arrive")}</button>}
        {snapshot.status === "arrived" && (operator ? <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); void submit({ action: "confirm", code }); }}>
          <label className="grid gap-1 text-[13px]">{tr("enterCode")}<input className={secondary} inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <button className={control} type="submit" disabled={busy}>{tr("confirm")}</button>
        </form> : <div className="w-full space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" className={control} disabled={busy} onClick={() => void submit({ action: "confirm" })}>{tr("confirm")}</button>
            <button type="button" className={secondary} onClick={() => void issueCode()}>{tr("code")}</button>
          </div>
          {issued && (
            <div role="status" className="rounded-xl border border-[#C7EE94] bg-[#ECFAD9] p-3.5">
              <p className="text-[12px] font-semibold text-[#3E8805]">Share this handover code with the owner</p>
              <p className="font-mono text-[22px] font-bold tracking-widest text-[#062756]">{issued.code} <span className="text-[12px] font-normal text-[#5C728A]">· {time(locale, issued.expiresAt)}</span></p>
            </div>
          )}
        </div>)}
      </section>}
      <section className="dash-card space-y-2 p-4">
        <h2 className="font-bold">{tr("timeline")}</h2>
        <ol className="space-y-1 text-[14px]">{snapshot.events.slice().reverse().map((event, i) => <li key={i}>{tr(event.status)} · {time(locale, event.at)}</li>)}</ol>
      </section>
    </>}
  </div>;
}

