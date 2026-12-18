import { describe, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import {
  detectSpeechLocale,
  isSpeechSynthesisAvailable,
  listRankedIndianVoices,
  normalizeTextForIndianSpeech,
  speakText,
  stopSpeaking,
  TRANSLATIONS,
} from "../lib/i18n";
import { rentalDistanceLabel, rentalLocalDate, transportLabels, transportVehicles } from "../lib/rentals";
import { bookingTrackingLinks } from "../lib/tracking";
import { rentalText, trackingErrorLabel } from "../lib/rentalText";
import {
  fetchAdminDashboard,
  fetchAdminOverview,
  moderateAdminAsset,
  updateAccountAccess,
} from "../lib/admin";

describe("Frontend i18n translations and speech helpers", () => {
  it("provides complete non-empty packs for all three locales", () => {
    const enKeys = Object.keys(TRANSLATIONS["en-IN"]).sort();
    for (const locale of ["en-IN", "hi-IN", "mr-IN"] as const) {
      const pack = TRANSLATIONS[locale];
      assert.deepEqual(Object.keys(pack).sort(), enKeys);
      for (const value of Object.values(pack)) {
        assert.equal(typeof value, "string");
        assert.ok(value.trim().length > 0);
      }
    }
    assert.match(TRANSLATIONS["en-IN"].heroHeadline, /What can I grow/);
  });

  it("detects speech locale from Devanagari and Hinglish hints", () => {
    assert.equal(detectSpeechLocale("आज बारिश होगी?", "en-IN"), "hi-IN");
    assert.equal(detectSpeechLocale("आज पाऊस होईल का?", "mr-IN"), "mr-IN");
    assert.equal(detectSpeechLocale("Aaj baarish hogi?", "en-IN"), "hi-IN");
    assert.equal(detectSpeechLocale("Can I grow rice?", "mr-IN"), "mr-IN");
    assert.equal(detectSpeechLocale("Hello", "en-IN"), "en-IN");
  });

  it("normalizes currency, units and Hinglish for Indian speech", () => {
    assert.equal(normalizeTextForIndianSpeech("₹ 2,000 per quintal", "en-IN"), "2,000 rupees per quintal");
    assert.equal(normalizeTextForIndianSpeech("₹300 bachega", "hi-IN"), "300 रुपये बचेगा");
    assert.equal(normalizeTextForIndianSpeech("Temp 28°C and 60% rain 5 mm", "en-IN"), "Temp 28 degrees Celsius and 60 percent rain 5 millimeters");
    assert.equal(normalizeTextForIndianSpeech("Temp 28°C and 60% rain 5 mm", "hi-IN"), "Temp 28 डिग्री सेल्सियस and 60 प्रतिशत rain 5 मिलीमीटर");
    assert.equal(normalizeTextForIndianSpeech("Check pH now", "hi-IN"), "Check पी एच now");
    assert.match(
      normalizeTextForIndianSpeech("Aaj baarish hogi 3 to 4 pm", "hi-IN"),
      /आज बारिश होगी 3 से 4 बजे/
    );
  });

  it("degrades gracefully when speech synthesis is unavailable", () => {
    assert.equal(isSpeechSynthesisAvailable(), false);
    assert.deepEqual(listRankedIndianVoices(), { voices: [], hasHindiOrIndianVoice: false });
    let ended = false;
    assert.equal(speakText("Hello", "en-IN", () => { ended = true; }), false);
    assert.equal(ended, true);
    assert.doesNotThrow(() => stopSpeaking());
  });
});

describe("Frontend rentals and tracking helpers", () => {
  it("exposes transport labels and vehicles", () => {
    assert.deepEqual(Object.keys(transportLabels), ["delivery_collection", "delivery_only", "collection_only", "self_pickup"]);
    assert.equal(transportVehicles.length, 5);
    assert.ok(transportVehicles.includes("owner_arranged"));
  });

  it("formats local dates in YYYY-MM-DD and distance labels with road precedence", () => {
    assert.match(rentalLocalDate(), /^\d{4}-\d{2}-\d{2}$/);
    assert.match(rentalLocalDate(1), /^\d{4}-\d{2}-\d{2}$/);
    assert.notEqual(rentalLocalDate(0), rentalLocalDate(1));
    assert.equal(rentalDistanceLabel({ roadDistanceKm: 3.2, distanceKm: 2.1 }), "3.2 km by road");
    assert.equal(rentalDistanceLabel({ distanceKm: 2.1 }), "2.1 km straight-line");
    assert.equal(rentalDistanceLabel({ roadDistanceKm: null, distanceKm: null }), "");
    assert.equal(rentalDistanceLabel({}), "");
  });

  it("shows the right tracking leg for each transport mode and booking state", () => {
    assert.deepEqual(bookingTrackingLinks("delivery_collection", "CONFIRMED"), ["delivery"]);
    assert.deepEqual(bookingTrackingLinks("delivery_only", "CONFIRMED"), ["delivery"]);
    assert.deepEqual(bookingTrackingLinks("collection_only", "CONFIRMED"), []);
    assert.deepEqual(bookingTrackingLinks("delivery_collection", "ACTIVE"), ["collection"]);
    assert.deepEqual(bookingTrackingLinks("collection_only", "ACTIVE"), ["collection"]);
    assert.deepEqual(bookingTrackingLinks("delivery_only", "ACTIVE"), []);
    assert.deepEqual(bookingTrackingLinks("self_pickup", "ACTIVE"), []);
    assert.deepEqual(bookingTrackingLinks(undefined, "CONFIRMED"), []);
  });

  it("selects rental text by locale and maps error codes to labels", () => {
    const en = rentalText("en-IN");
    const hi = rentalText("hi-IN");
    const mr = rentalText("mr-IN");
    const fallback = rentalText(undefined);
    assert.equal(en("requestBooking"), "Accept charges and send request");
    assert.equal(hi("requestBooking"), "शुल्क स्वीकार कर अनुरोध भेजें");
    assert.equal(mr("requestBooking"), "शुल्क स्वीकारून विनंती पाठवा");
    assert.equal(fallback("requestBooking"), "Accept charges and send request");
    assert.equal(rentalText("fr-FR")("daily"), "per day");
    assert.equal(en("tracking"), "Track equipment");

    assert.equal(trackingErrorLabel("FARM_PIN_REQUIRED"), "pinHelp");
    assert.equal(trackingErrorLabel("GPS_INVALID"), "invalidGps");
    assert.equal(trackingErrorLabel("TRACKING_CODE_INVALID"), "invalidCode");
    assert.equal(trackingErrorLabel("TRACKING_CODE_REQUIRED"), "invalidCode");
    assert.equal(trackingErrorLabel("TRACKING_SCHEDULE"), "invalidSchedule");
    for (const code of ["TRACKING_FORBIDDEN", "TRACKING_STOPPED", "TRACKING_STATE", "NOT_FOUND"]) {
      assert.equal(trackingErrorLabel(code), "restricted");
    }
    assert.equal(trackingErrorLabel("SOMETHING_ELSE"), "failed");
  });
});

describe("Frontend admin API helpers", () => {
  const overview = {
    checkedAt: "2026-12-10T10:00:00.000Z",
    mode: "demo",
    services: {
      api: { status: "healthy", uptimeSeconds: 10, recentErrors: 0, errorWindowSeconds: 300 },
      database: { status: "connected" },
      worker: { status: "unknown", lastHeartbeatAt: null },
    },
    totals: { users: 5, fields: 2, plans: 2, listings: 4, bookings: 0 },
    queues: { heldListings: 1, requestedBookings: 0, openDisputes: 0, jobsQueued: 0, jobsProcessing: 0, jobsFailed: 0, jobsStalled: 0 },
    recentAudit: [{ id: "a1", action: "demo_login", createdAt: "2026-12-10T09:00:00.000Z" }],
  };

  it("updates account access and returns structured errors", async (t: TestContext) => {
    const fetchMock = t.mock.method(globalThis, "fetch", async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      assert.match(String(input), /\/api\/v1\/admin\/users\/u_1\/roles$/);
      assert.equal(init?.method, "PATCH");
      const body = JSON.parse(String(init?.body));
      if (body.reason === "fail") {
        return new Response(JSON.stringify({ error: { message: "Conflict happened." } }), { status: 409 });
      }
      return new Response(JSON.stringify({ roles: body.roles }), { status: 200 });
    });
    try {
      const saved = await updateAccountAccess("u_1", { roles: ["owner"], expectedRoles: [], reason: "Review" });
      assert.deepEqual(saved, { kind: "saved", roles: ["owner"] });
      const failed = await updateAccountAccess("u_1", { roles: ["owner"], expectedRoles: [], reason: "fail" });
      assert.deepEqual(failed, { kind: "error", status: 409, message: "Conflict happened." });
    } finally {
      fetchMock.mock.restore();
    }
  });

  it("returns ready, unauthorized or unavailable overview states", async (t: TestContext) => {
    let mode: "ready" | "unauthorized" | "unavailable" = "ready";
    const fetchMock = t.mock.method(globalThis, "fetch", async (input: Parameters<typeof fetch>[0]) => {
      const url = String(input);
      if (url.endsWith("/admin/overview")) {
        if (mode === "ready") {
          return new Response(JSON.stringify(overview), {
            status: 200, headers: { "x-request-id": "req-1" },
          });
        }
        if (mode === "unauthorized") return new Response("{}", { status: 403 });
        throw new Error("admin endpoint failed");
      }
      if (url.endsWith("/health/live")) return Response.json({ status: "ok", mode: "demo" });
      if (url.endsWith("/health/ready")) return Response.json({ status: "ready", db: "connected" });
      return new Response("{}", { status: 404 });
    });
    try {
      const controller = new AbortController();
      const ready = await fetchAdminOverview(controller.signal);
      assert.equal(ready?.kind, "ready");
      assert.deepEqual(ready && ready.kind === "ready" ? ready.snapshot.totals : null, overview.totals);

      mode = "unauthorized";
      const denied = await fetchAdminOverview(controller.signal);
      assert.deepEqual(denied, { kind: "unauthorized", status: 403 });

      mode = "unavailable";
      const unavailable = await fetchAdminOverview(controller.signal);
      assert.equal(unavailable?.kind, "unavailable");
      if (unavailable && unavailable.kind === "unavailable") {
        assert.equal(unavailable.requestId, null);
        assert.deepEqual(unavailable.checks, {
          checkedAt: unavailable.checks.checkedAt,
          mode: "demo",
          api: "healthy",
          database: "connected",
        });
        assert.ok(!Number.isNaN(Date.parse(unavailable.checks.checkedAt)));
      }

      const aborted = new AbortController();
      aborted.abort();
      assert.equal(await fetchAdminOverview(aborted.signal), null);
    } finally {
      fetchMock.mock.restore();
    }
  });

  it("fetches and validates the admin dashboard and moderates assets", async (t: TestContext) => {
    const dashboard = {
      users: [],
      assets: [],
      bookings: [],
      disputes: [],
      rules: [],
      auditLogs: [],
    };
    let failDashboard = false;
    const fetchMock = t.mock.method(globalThis, "fetch", async (input: Parameters<typeof fetch>[0]) => {
      const url = String(input);
      if (url.endsWith("/admin/dashboard")) {
        if (failDashboard) return new Response("{}", { status: 500 });
        return Response.json(dashboard);
      }
      if (url.includes("/review/assets/a1/decision")) {
        return new Response(JSON.stringify({ asset: { moderationState: "held" } }), { status: 200 });
      }
      return new Response("{}", { status: 500 });
    });
    try {
      const controller = new AbortController();
      const data = await fetchAdminDashboard(controller.signal);
      assert.ok(data);
      assert.deepEqual(data, dashboard);
      failDashboard = true;
      assert.equal(await fetchAdminDashboard(controller.signal), null);
      assert.equal(await moderateAdminAsset("a1", "held", "Review"), true);
    } finally {
      fetchMock.mock.restore();
    }
  });
});
