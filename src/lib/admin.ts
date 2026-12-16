import { z } from "zod";

const count = z.number().int().nonnegative();
const timestamp = z.string().datetime();

const overviewSchema = z.object({
  checkedAt: timestamp,
  mode: z.string(),
  services: z.object({
    api: z.object({
      status: z.literal("healthy"),
      uptimeSeconds: count,
      recentErrors: count,
      errorWindowSeconds: count,
    }),
    database: z.object({ status: z.literal("connected") }),
    worker: z.object({
      status: z.enum(["healthy", "degraded", "offline", "unknown"]),
      lastHeartbeatAt: timestamp.nullable(),
    }),
  }),
  totals: z.object({ users: count, fields: count, plans: count, listings: count, bookings: count }),
  queues: z.object({
    heldListings: count,
    requestedBookings: count,
    openDisputes: count,
    jobsQueued: count,
    jobsProcessing: count,
    jobsFailed: count,
    jobsStalled: count,
  }),
  recentAudit: z.array(z.object({
    id: z.string(),
    action: z.enum(["demo_login", "asset_published", "asset_held", "rule_approved", "rule_withdrawn", "user_roles_updated"]),
    createdAt: timestamp,
  })),
});

const dashboardSchema = z.object({
  users: z.array(z.object({
    id: z.string(),
    name: z.string(),
    roles: z.array(z.string()),
    locale: z.string(),
    isDemo: z.boolean(),
    createdAt: z.string().nullable(),
  })),
  assets: z.array(z.object({
    id: z.string(),
    title: z.string(),
    category: z.string(),
    ownerName: z.string(),
    villageName: z.string(),
    moderationState: z.string(),
    eligibility: z.object({
      eligible: z.boolean(),
      totalPaise: z.number(),
      referencePaise: z.number().nullable(),
      savingPct: z.number().nullable(),
      explanation: z.string(),
    }),
    createdAt: z.string().nullable(),
  })),
  bookings: z.array(z.object({
    id: z.string(),
    assetId: z.string(),
    assetTitle: z.string(),
    renterName: z.string(),
    ownerName: z.string(),
    state: z.string(),
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
    totalPaise: z.number(),
    createdAt: z.string().nullable(),
  })),
  disputes: z.array(z.object({
    id: z.string(),
    bookingId: z.string(),
    reason: z.string(),
    status: z.string(),
    createdAt: z.string().nullable(),
  })),
  rules: z.array(z.object({
    id: z.string(),
    ruleKey: z.string(),
    cropName: z.string(),
    season: z.string(),
    version: z.string(),
    status: z.string(),
    phRange: z.object({ min: z.number(), max: z.number() }).nullable(),
    reviewedBy: z.string(),
  })),
  auditLogs: z.array(z.object({
    id: z.string(),
    actorId: z.string(),
    action: z.string(),
    targetId: z.string().nullable(),
    reason: z.string().nullable(),
    previousRoles: z.array(z.string()).optional(),
    roles: z.array(z.string()).optional(),
    createdAt: z.string().nullable(),
  })),
});

const livenessSchema = z.object({ status: z.literal("ok"), mode: z.string() });
const readinessSchema = z.union([
  z.object({ status: z.literal("ready"), db: z.literal("connected") }),
  z.object({ error: z.object({ code: z.literal("DB_UNAVAILABLE") }) }),
]);

export type AdminOverview = z.infer<typeof overviewSchema>;
export type AdminDashboardData = z.infer<typeof dashboardSchema>;
export type ManagedRole = "owner" | "reviewer";

const accessResultSchema = z.object({ roles: z.array(z.string()) });
const errorSchema = z.object({ error: z.object({ message: z.string() }) });

export async function updateAccountAccess(
  accountId: string,
  change: { roles: ManagedRole[]; expectedRoles: ManagedRole[]; reason: string },
) {
  const response = await fetch(`/api/v1/admin/users/${encodeURIComponent(accountId)}/roles`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(change),
    signal: AbortSignal.timeout(8000),
  });
  const data: unknown = await response.json();
  if (response.ok) return { kind: "saved", roles: accessResultSchema.parse(data).roles } as const;
  const error = errorSchema.safeParse(data);
  return {
    kind: "error",
    status: response.status,
    message: error.success ? error.data.error.message : "Could not update account access.",
  } as const;
}

type PublicServiceChecks = {
  checkedAt: string;
  mode: string | null;
  api: "healthy" | "unreachable";
  database: "connected" | "unavailable" | "unknown";
};

export type AdminOverviewResult =
  | { kind: "ready"; snapshot: AdminOverview }
  | { kind: "unauthorized"; status: 401 | 403 }
  | { kind: "unavailable"; checks: PublicServiceChecks; requestId: string | null };

function fetchAdminStatus(path: string, signal: AbortSignal, credentials: RequestCredentials) {
  return fetch(`/api/v1/${path}`, {
    cache: "no-store",
    credentials,
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    headers: { Accept: "application/json" },
  });
}

async function checkPublicServices(signal: AbortSignal): Promise<PublicServiceChecks> {
  const [liveness, readiness] = await Promise.allSettled([
    fetchAdminStatus("health/live", signal, "omit").then(async (response) =>
      livenessSchema.parse(await response.json())
    ),
    fetchAdminStatus("health/ready", signal, "omit").then(async (response) =>
      readinessSchema.parse(await response.json())
    ),
  ]);

  const live = liveness.status === "fulfilled" ? liveness.value : null;
  const ready = readiness.status === "fulfilled" ? readiness.value : null;
  let database: PublicServiceChecks["database"] = "unknown";
  if (ready) database = "status" in ready ? "connected" : "unavailable";

  return {
    checkedAt: new Date().toISOString(),
    mode: live?.mode ?? null,
    api: live ? "healthy" : "unreachable",
    database,
  };
}

export async function fetchAdminOverview(signal: AbortSignal): Promise<AdminOverviewResult | null> {
  let requestId: string | null = null;
  try {
    const response = await fetchAdminStatus("admin/overview", signal, "include");
    requestId = response.headers.get("x-request-id");
    if (response.status === 401 || response.status === 403) {
      return { kind: "unauthorized", status: response.status };
    }
    if (response.ok) {
      return { kind: "ready", snapshot: overviewSchema.parse(await response.json()) };
    }
  } catch {
    // Check liveness and readiness separately when the authenticated snapshot fails.
  }

  if (signal.aborted) return null;
  const checks = await checkPublicServices(signal);
  return { kind: "unavailable", checks, requestId };
}

export async function fetchAdminDashboard(signal: AbortSignal): Promise<AdminDashboardData | null> {
  try {
    const response = await fetchAdminStatus("admin/dashboard", signal, "include");
    if (!response.ok) return null;
    return dashboardSchema.parse(await response.json());
  } catch {
    return null;
  }
}

export async function moderateAdminAsset(
  assetId: string,
  decision: "published" | "held",
  reason: string
): Promise<boolean> {
  const res = await fetch(`/api/v1/review/assets/${encodeURIComponent(assetId)}/decision`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ decision, reason }),
  });
  return res.ok;
}
