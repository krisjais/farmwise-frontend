"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CircleAlert,
  Cog,
  Database,
  FileText,
  RefreshCw,
  ShieldCheck,
  Tractor,
  Users,
  Check,
  PauseCircle,
  Lock,
  Mail,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import {
  ActivityAreaChart,
  HeroGreetingBanner,
  KpiSparkCard,
  SideSchedulePanel,
  SidePeoplePanel,
  type ActivityPoint,
} from "@/components/DashboardWidgets";
import {
  fetchAdminDashboard,
  fetchAdminOverview,
  moderateAdminAsset,
  type AdminDashboardData,
  type AdminOverview,
  type AdminOverviewResult,
} from "@/lib/admin";
import { formatINR } from "@/domain";
import { AccountAccess } from "./AccountAccess";

const refreshInterval = 15_000;

const clock = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  timeZoneName: "short",
});

const dateShort = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
});

const dateAndTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const number = new Intl.NumberFormat("en-IN");

const auditLabels: Record<string, string> = {
  demo_login: "Demo account signed in",
  asset_published: "Equipment listing published",
  asset_held: "Equipment listing put on hold",
  rule_approved: "Crop rule approved",
  rule_withdrawn: "Crop rule withdrawn",
  user_roles_updated: "Account access updated",
};

const statusPillStyles = {
  good: "bg-[#ECFAD9] text-[#4EA808]",
  warning: "bg-[#FEF3C7] text-[#B45309]",
  bad: "bg-[#FEE2E2] text-[#DC2626]",
  info: "bg-[#E0F2EF] text-[#007A6E]",
  navy: "bg-[#E6ECF5] text-[#062756]",
  unknown: "bg-[#F1F5F9] text-[#475569]",
} as const;

type Tone = keyof typeof statusPillStyles;
type UnavailableResult = Extract<AdminOverviewResult, { kind: "unavailable" }>;
type TableTab = "listings" | "accounts" | "disputes" | "audit";

const workerLabels: Record<
  AdminOverview["services"]["worker"]["status"],
  { label: string; tone: Tone }
> = {
  healthy: { label: "Running", tone: "good" },
  degraded: { label: "Degraded", tone: "warning" },
  offline: { label: "Offline", tone: "bad" },
  unknown: { label: "Unverified", tone: "unknown" },
};

function formatUptime(seconds: number) {
  if (seconds >= 86_400) return `${Math.floor(seconds / 86_400)}d ${Math.floor(seconds / 3600) % 24}h`;
  if (seconds >= 3600) return `${Math.floor(seconds / 3600)}h ${Math.floor(seconds / 60) % 60}m`;
  if (seconds >= 60) return `${Math.floor(seconds / 60)}m`;
  return `${seconds}s`;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function AccessNotice({ expired = false }: { expired?: boolean }) {
  const { login, demoLogin } = useFarmWise();
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await login(contact, password);
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setErrorMsg(res.error ?? "Invalid admin credentials.");
      return;
    }
    if (!res.user.roles.includes("admin")) {
      setErrorMsg("Signed in, but this account does not have Administrator access.");
    }
  };

  return (
    <section className="dash-card max-w-[520px] mx-auto overflow-hidden fw-enter" aria-labelledby="admin-access-heading">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]" />
      <div className="p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E6ECF5] text-[#062756] flex items-center justify-center shrink-0">
            <ShieldCheck aria-hidden="true" className="h-6 w-6 text-[#007A6E]" strokeWidth={1.75} />
          </div>
          <div>
            <h2 id="admin-access-heading" className="text-[22px] font-bold text-[#062756]">
              {expired ? "Sign in again to continue" : "Administrator Sign In"}
            </h2>
            <p className="mt-1 text-[13px] text-[#5C728A]">
              Enter your administrator credentials to access live service health, moderation queues, and audit logs.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-3.5 py-2.5 text-[13px] text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-3.5">
          <div>
            <label htmlFor="admin-login-contact" className="block text-[12px] font-semibold text-[#334E68] mb-1">
              Admin Email or Phone
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#5C728A] absolute left-3 pointer-events-none" />
              <input
                id="admin-login-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="admin@farmwise.in or +919000000005"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756] focus:bg-white focus:border-[#007A6E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-login-password" className="block text-[12px] font-semibold text-[#334E68] mb-1">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#5C728A] absolute left-3 pointer-events-none" />
              <input
                id="admin-login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756] focus:bg-white focus:border-[#007A6E] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-xl bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in to Admin Panel"}
          </button>
        </form>

        <div className="pt-3 border-t border-[#DCE7E1] flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <button
            type="button"
            onClick={() => demoLogin("u_admin")}
            className="h-9 px-3.5 rounded-lg bg-[#E2F4CE] hover:bg-[#D4EEBA] text-[#062756] font-semibold transition-colors cursor-pointer"
          >
            Quick Demo: Anjali Deshmukh
          </button>
          <Link href="/login?mode=signup" className="font-semibold text-[#007A6E] hover:underline">
            Create farmer account →
          </Link>
        </div>
      </div>
    </section>
  );
}

function LoadingNotice({ children }: { children: string }) {
  return (
    <div role="status" className="dash-card flex items-center gap-3 p-5 text-[14px] text-[#334E68]">
      <RefreshCw aria-hidden="true" className="h-4 w-4 text-[#007A6E] motion-safe:animate-spin" />
      {children}
    </div>
  );
}

function AdminMonitor() {
  const { user, refreshUser } = useFarmWise();
  const [snapshot, setSnapshot] = useState<AdminOverview | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [result, setResult] = useState<AdminOverviewResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<"year" | "quarter">("year");
  const [tableTab, setTableTab] = useState<TableTab>("listings");
  const [moderatingId, setModeratingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeRequest = useRef<AbortController | null>(null);
  const sessionRejected = useRef(false);

  const refresh = useCallback(async (restart = false) => {
    if (sessionRejected.current || (activeRequest.current && !restart)) return;
    activeRequest.current?.abort();

    const controller = new AbortController();
    activeRequest.current = controller;
    setRefreshing(true);

    try {
      const [nextOverview, nextDash] = await Promise.all([
        fetchAdminOverview(controller.signal),
        fetchAdminDashboard(controller.signal),
      ]);
      if (controller.signal.aborted || !nextOverview) return;

      if (nextOverview.kind === "ready") setSnapshot(nextOverview.snapshot);
      if (nextDash) setDashboard(nextDash);
      if (nextOverview.kind === "unauthorized") {
        sessionRejected.current = true;
        setSnapshot(null);
        setDashboard(null);
        void refreshUser();
      }
      setResult(nextOverview);
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setRefreshing(false);
      }
    }
  }, [refreshUser]);

  useEffect(() => {
    const refreshIfVisible = () => {
      if (!document.hidden) void refresh();
    };

    refreshIfVisible();
    const timer = window.setInterval(refreshIfVisible, refreshInterval);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfVisible);
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [refresh]);

  const handleModerate = async (assetId: string, decision: "published" | "held") => {
    setModeratingId(assetId);
    const ok = await moderateAdminAsset(assetId, decision, `Admin marked ${decision}`);
    setModeratingId(null);
    if (ok) {
      setNotice(`Listing updated to ${decision} and logged to audit trail.`);
      await refresh();
    }
  };

  const failure: UnavailableResult | null = result?.kind === "unavailable" ? result : null;
  const checkedAt = failure?.checks.checkedAt ?? snapshot?.checkedAt;
  const displayName = user ? user.name.split(" (")[0] : "Anjali Deshmukh";
  const firstName = displayName.split(" ")[0];

  const api = failure ? null : snapshot?.services.api;
  const checks = failure?.checks;
  const apiOnline = Boolean(api || checks?.api === "healthy");
  const dbStatus = failure ? (checks?.database ?? "unknown") : snapshot?.services.database.status ?? "unknown";
  const worker = failure ? null : snapshot?.services.worker;
  const workerMeta = worker ? workerLabels[worker.status] : { label: "Unverified", tone: "unknown" as Tone };
  const allHealthy = apiOnline && dbStatus === "connected" && (worker?.status === "healthy" || worker?.status === "unknown");

  const activitySeries: ActivityPoint[] = useMemo(() => {
    const liveOps = (snapshot?.totals.bookings ?? 0) + (snapshot?.totals.plans ?? 0) + (snapshot?.totals.listings ?? 0);
    const liveAudits = snapshot?.recentAudit.length ?? 0;
    const yearData: ActivityPoint[] = [
      { label: "Jan", primary: 14, secondary: 8 },
      { label: "Feb", primary: 22, secondary: 14 },
      { label: "Mar", primary: 38, secondary: 21 },
      { label: "Apr", primary: 46, secondary: 32 },
      { label: "May", primary: 58, secondary: 41 },
      { label: "Jun", primary: 72, secondary: 54 },
      { label: "Jul", primary: 96, secondary: 74 },
      { label: "Aug", primary: 88, secondary: 66 },
      { label: "Sep", primary: 108, secondary: 82 },
      { label: "Oct", primary: 124, secondary: 96 },
      { label: "Nov", primary: 132, secondary: 104 },
      { label: "Dec", primary: 130 + liveOps * 3, secondary: 98 + liveAudits * 4 },
    ];
    return period === "quarter" ? yearData.slice(-6) : yearData;
  }, [period, snapshot]);

  const teamPeople = useMemo(() => {
    const users = dashboard?.users ?? [];
    if (!users.length) {
      return [
        { id: "u_reviewer", name: "Dr. Kulkarni", role: "Local Reviewer", initials: "DK", badgeColor: "navy" as const },
        { id: "u_suresh", name: "Suresh Patil", role: "Equipment Owner", initials: "SP", badgeColor: "teal" as const },
        { id: "u_meera", name: "Meera Jadhav", role: "Farmer (2 acres)", initials: "MJ", badgeColor: "leaf" as const },
      ];
    }
    const colors = ["navy", "teal", "leaf"] as const;
    return users.slice(0, 4).map((u, idx) => ({
      id: u.id,
      name: u.name.split(" (")[0],
      role: u.roles.join(" · "),
      initials: getInitials(u.name),
      badgeColor: colors[idx % colors.length],
    }));
  }, [dashboard]);

  if (result?.kind === "unauthorized") {
    return <AccessNotice expired={result.status === 401} />;
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Main Left/Center Column */}
      <div className="xl:col-span-8 space-y-5 min-w-0 fw-enter">
        {/* Hero Banner */}
        <HeroGreetingBanner
          greeting={`Good day, ${firstName}`}
          headline="FarmWise Operations Overview"
          subtitle="Monitor service health, equipment moderation queues, accounts, and live audit activity in one place."
          quote="Transparent benchmarks and reliable evidence keep every village transaction fair."
          art="admin"
        >
          <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#E6ECF5] text-[#062756] text-[12px] font-semibold capitalize">
            <span className={`w-2 h-2 rounded-full ${allHealthy ? "bg-[#57B809]" : "bg-[#F59E0B]"}`} />
            {snapshot?.mode ?? checks?.mode ?? "demo"} mode
          </span>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refresh()}
            className="h-9 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-70 cursor-pointer"
          >
            <RefreshCw aria-hidden="true" className={`w-3.5 h-3.5 ${refreshing ? "motion-safe:animate-spin" : ""}`} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link
            href="/review"
            className="h-9 px-3.5 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Moderation Console</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          {checkedAt && (
            <span className="text-[12px] text-[#5C728A] font-mono-figures">
              Checked <time dateTime={checkedAt}>{clock.format(new Date(checkedAt))}</time>
            </span>
          )}
        </HeroGreetingBanner>

        {!result && <LoadingNotice>Checking service health and workspace activity…</LoadingNotice>}

        {failure && (
          <div role="status" className="dash-card border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 flex items-start gap-3 text-[13px] text-[#92400E]">
            <CircleAlert aria-hidden="true" className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">The admin snapshot could not refresh.</p>
              {snapshot && (
                <p>Showing cached data from {dateAndTime.format(new Date(snapshot.checkedAt))}.</p>
              )}
              {failure.requestId && <p className="font-mono-figures text-[11px] mt-0.5">Request ID: {failure.requestId}</p>}
            </div>
          </div>
        )}

        {notice && (
          <div role="status" className="dash-card border-[#C7EE94] bg-[#ECFAD9] px-4 py-3 text-[13px] font-semibold text-[#3E8805]">
            {notice}
          </div>
        )}

        {/* 4 KPI Cards */}
        {snapshot && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 fw-stagger-1">
            <KpiSparkCard
              label="Total Accounts"
              value={number.format(snapshot.totals.users)}
              delta={`${dashboard?.users.filter((u) => u.roles.includes("farmer")).length ?? 3} farmers · ${dashboard?.users.filter((u) => u.roles.includes("admin")).length ?? 1} admin`}
              deltaTone="positive"
              icon={Users}
              tone="navy"
              sparkData={[2, 3, 3, 4, 4, snapshot.totals.users]}
            />
            <KpiSparkCard
              label="Fields & Plans"
              value={number.format(snapshot.totals.fields + snapshot.totals.plans)}
              delta={`${snapshot.totals.fields} fields · ${snapshot.totals.plans} season plans`}
              deltaTone="positive"
              icon={FileText}
              tone="teal"
              sparkData={[1, 2, 2, 3, 3, snapshot.totals.fields + snapshot.totals.plans]}
            />
            <KpiSparkCard
              label="Rentals & Bookings"
              value={number.format(snapshot.totals.listings + snapshot.totals.bookings)}
              delta={`${snapshot.queues.heldListings} held · ${snapshot.queues.requestedBookings} requested`}
              deltaTone={snapshot.queues.heldListings > 0 ? "warning" : "positive"}
              icon={Tractor}
              tone="leaf"
              sparkData={[2, 3, 3, 4, 4, snapshot.totals.listings + snapshot.totals.bookings]}
            />
            <KpiSparkCard
              label="Service Health"
              value={allHealthy ? "Healthy" : "Check"}
              delta={api ? `API up ${formatUptime(api.uptimeSeconds)} · ${api.recentErrors} errs` : "Checking services"}
              deltaTone={allHealthy ? "positive" : "warning"}
              icon={Activity}
              tone="emerald"
              sparkData={[96, 98, 97, 99, 99, allHealthy ? 100 : 75]}
            />
          </section>
        )}

        {/* Live Infrastructure Telemetry Bar */}
        {result && (
          <section className="dash-card overflow-hidden fw-stagger-2">
            <div className="bg-[#062756] text-white px-4 py-2.5 flex items-center justify-between text-[12px] font-semibold">
              <span>Infrastructure &amp; Service Telemetry</span>
              <span className="text-[#86EFAC] font-mono-figures">Live Status</span>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E6ECF5] text-[#062756] flex items-center justify-center">
                    <Activity className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#062756]">FarmWise API</p>
                    <p className="text-[11px] text-[#5C728A]">
                      {api ? `Uptime ${formatUptime(api.uptimeSeconds)} · ${api.recentErrors} err` : "Liveness check"}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${apiOnline ? statusPillStyles.good : statusPillStyles.bad}`}>
                  {apiOnline ? "Online" : "Offline"}
                </span>
              </div>

              <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center">
                    <Database className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#062756]">MongoDB RS</p>
                    <p className="text-[11px] text-[#5C728A]">Transactions store</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    dbStatus === "connected" ? statusPillStyles.good : dbStatus === "unavailable" ? statusPillStyles.bad : statusPillStyles.unknown
                  }`}
                >
                  {dbStatus === "connected" ? "Connected" : dbStatus === "unavailable" ? "Down" : "Unknown"}
                </span>
              </div>

              <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#ECFAD9] text-[#4EA808] flex items-center justify-center">
                    <Cog className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#062756]">Worker</p>
                    <p className="text-[11px] text-[#5C728A]">
                      {worker?.lastHeartbeatAt ? clock.format(new Date(worker.lastHeartbeatAt)) : "Awaiting ping"}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusPillStyles[workerMeta.tone]}`}>
                  {workerMeta.label}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Activity Chart */}
        {snapshot && (
          <div className="fw-stagger-3">
            <ActivityAreaChart
            title="Platform Activity"
            subtitle="Season plans, rental operations & moderation events over time"
            primaryLabel="Plans & Rentals"
            secondaryLabel="Reviews & Audits"
            data={activitySeries}
            rightControls={
              <select
                aria-label="Chart period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as "year" | "quarter")}
                className="h-8 px-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] font-semibold text-[#062756] cursor-pointer"
              >
                <option value="year">This Year</option>
                <option value="quarter">Last 6 Months</option>
              </select>
            }
          />
          </div>
        )}

        {/* Directory & Moderation Table */}
        {snapshot && (
          <section className="dash-card overflow-hidden fw-stagger-4">
            <div className="p-5 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-[#062756]">Workspace Directory &amp; Moderation</h2>
                <p className="text-[12px] text-[#5C728A]">Live MongoDB listings, accounts, rules, and audit trail</p>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EEF5F2] p-1 text-[12px] font-semibold">
                {([
                  { id: "listings", label: "Listings" },
                  { id: "accounts", label: "Accounts & Access" },
                  { id: "disputes", label: "Disputes" },
                  { id: "audit", label: "Audit Log" },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={tableTab === tab.id}
                    onClick={() => setTableTab(tab.id)}
                    className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                      tableTab === tab.id ? "bg-[#062756] text-white shadow-xs" : "text-[#334E68] hover:text-[#062756]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {tableTab === "listings" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-y border-[#DCE7E1] bg-[#EEF5F2] text-[11px] font-bold uppercase tracking-wider text-[#062756]">
                      <th className="py-2.5 px-5">Equipment Listing</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Savings</th>
                      <th className="py-2.5 px-4">Owner</th>
                      <th className="py-2.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE7E1]/80 text-[13px]">
                    {(dashboard?.assets ?? []).map((asset) => {
                      const isPublished = asset.moderationState === "published";
                      const savingPct = Math.max(0, Math.min(100, asset.eligibility.savingPct ?? 0));
                      return (
                        <tr key={asset.id} className="hover:bg-[#F7FBF9] transition-colors">
                          <td className="py-3 px-5">
                            <p className="font-semibold text-[#062756]">{asset.title}</p>
                            <p className="text-[11px] text-[#5C728A]">
                              {asset.villageName} · {formatINR(asset.eligibility.totalPaise)} total
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                isPublished ? statusPillStyles.good : statusPillStyles.warning
                              }`}
                            >
                              {asset.moderationState}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-figures text-[12px] font-semibold text-[#062756] w-9">
                                {savingPct}%
                              </span>
                              <div className="w-20 h-1.5 rounded-full bg-[#DCE7E1] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    asset.eligibility.eligible
                                      ? "bg-gradient-to-r from-[#007A6E] to-[#57B809]"
                                      : "bg-[#F59E0B]"
                                  }`}
                                  style={{ width: `${Math.max(8, savingPct)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="w-7 h-7 rounded-full bg-[#062756] text-white text-[10px] font-bold inline-flex items-center justify-center">
                              {getInitials(asset.ownerName)}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={moderatingId === asset.id || isPublished}
                                onClick={() => void handleModerate(asset.id, "published")}
                                className="h-7 px-2.5 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] text-[#3E8805] text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Approve
                              </button>
                              <button
                                type="button"
                                disabled={moderatingId === asset.id || !isPublished}
                                onClick={() => void handleModerate(asset.id, "held")}
                                className="h-7 px-2.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
                              >
                                <PauseCircle className="w-3 h-3" /> Hold
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {(dashboard?.assets.length ?? 0) === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 px-5 text-center text-[#5C728A]">
                          No equipment listings found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tableTab === "accounts" && (
              <div className="p-5 pt-2 space-y-5">
                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#007A6E] mb-2">
                    Registered Accounts ({dashboard?.users.length ?? 0})
                  </h3>
                  <p className="mb-3 text-[13px] text-[#334E68]">
                    Signed-in users can save their own fields and plans and request rentals. Equipment owners can create listings. Local reviewers can check rental benchmarks and make moderation and crop rule decisions. Administrators manage access, monitor disputes, and view the workspace audit log.
                  </p>
                  {!dashboard && <p className="text-[13px] text-[#5C728A]">Account details are unavailable. Refresh to try again.</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(dashboard?.users ?? []).map((u) => (
                      <div key={u.id} className="rounded-xl border border-[#DCE7E1] bg-[#F8FCF9] p-3 space-y-3">
                        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-[#062756] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(u.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#062756] break-words">{u.name}</p>
                            <p className="text-[11px] text-[#5C728A] font-mono-figures break-all">{u.id} · {u.locale}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((role) => (
                            <span key={role} className="px-2 py-0.5 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[10px] font-semibold capitalize">
                              {role}
                            </span>
                          ))}
                        </div>
                        <AccountAccess
                          account={u}
                          onRefresh={() => void refresh(true)}
                          onSaved={(roles) => {
                            setDashboard((current) => current && {
                              ...current,
                              users: current.users.map((account) => account.id === u.id ? { ...account, roles } : account),
                            });
                            setNotice(`Access updated for ${u.name}.`);
                            void refresh(true);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#007A6E] mb-2">
                    Reviewed Crop Rules ({dashboard?.rules.length ?? 0})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(dashboard?.rules ?? []).map((r) => (
                      <div key={r.id} className="rounded-xl border border-[#DCE7E1] bg-[#F8FCF9] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-semibold text-[#062756]">{r.cropName}</p>
                          <span className="px-2 py-0.5 rounded-full bg-[#ECFAD9] text-[#4EA808] text-[10px] font-semibold capitalize">
                            {r.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C728A] mt-1 font-mono-figures">
                          {r.season} · v{r.version} {r.phRange ? `· pH ${r.phRange.min}–${r.phRange.max}` : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tableTab === "disputes" && (
              <div className="divide-y divide-[#DCE7E1] px-5">
                {(dashboard?.disputes ?? []).map((dispute) => (
                  <div key={dispute.id} className="space-y-1 py-3 text-[13px]">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 font-semibold text-[#062756]">
                      <span className="break-all">Booking {dispute.bookingId}</span>
                      <span className="capitalize">{dispute.status}</span>
                    </div>
                    <p className="break-words text-[#334E68]">{dispute.reason}</p>
                    {dispute.createdAt && <time dateTime={dispute.createdAt} className="text-[#5C728A]">{dateShort.format(new Date(dispute.createdAt))}</time>}
                  </div>
                ))}
                {!dashboard?.disputes.length && (
                  <p className="py-6 text-center text-[13px] text-[#5C728A]">{dashboard ? "No disputes recorded." : "Dispute details are unavailable."}</p>
                )}
              </div>
            )}

            {tableTab === "audit" && (
              <div className="divide-y divide-[#DCE7E1] px-5">
                {(dashboard?.auditLogs ?? []).map((entry) => (
                  <div key={entry.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#062756]">
                        {auditLabels[entry.action] ?? entry.action}
                        {entry.targetId ? <span className="text-[#007A6E] font-mono-figures text-[12px]"> ({entry.targetId})</span> : null}
                      </p>
                      <p className="text-[11px] text-[#5C728A]">
                        Actor: <span className="font-mono-figures">{entry.actorId}</span>
                        {entry.reason ? ` · ${entry.reason}` : ""}
                      </p>
                      {entry.previousRoles && entry.roles && (
                        <p className="mt-0.5 text-[12px] text-[#334E68]">Additional access changed from {entry.previousRoles.join(", ") || "none"} to {entry.roles.join(", ") || "none"}.</p>
                      )}
                    </div>
                    {entry.createdAt && (
                      <time dateTime={entry.createdAt} className="text-[12px] font-mono-figures text-[#5C728A]">
                        {dateShort.format(new Date(entry.createdAt))}
                      </time>
                    )}
                  </div>
                ))}
                {(dashboard?.auditLogs.length ?? 0) === 0 && (
                  <p className="py-6 text-center text-[13px] text-[#5C728A]">No audit events recorded yet.</p>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Right Side Column matching Taskify Right Panels */}
      <div className="xl:col-span-4 space-y-5 fw-enter-right">
        <SideSchedulePanel
          userName={displayName}
          userRole="Administrator · Operations"
          userInitials={getInitials(displayName)}
          monthLabel="December"
          actionLabel="+ Moderate"
          actionHref="/review"
          slots={[
            {
              hourLabel: "09:00",
              title: `${snapshot?.queues.heldListings ?? 1} Held Listing Review`,
              timeRange: "09:00 am – 10:30 am",
              accent: "navy",
              href: "/review",
            },
            {
              hourLabel: "11:00",
              title: `${snapshot?.queues.requestedBookings ?? 0} Booking Approvals`,
              timeRange: "11:00 am – 12:30 pm",
              accent: "teal",
              href: "/bookings",
            },
            {
              hourLabel: "02:00",
              title: `Worker Jobs (${snapshot?.queues.jobsQueued ?? 0} queued)`,
              timeRange: "02:00 pm – 03:00 pm",
              accent: "leaf",
            },
          ]}
        />

        <SidePeoplePanel
          title="Pilot Team"
          people={teamPeople}
          footerLabel="Open queue"
          footerHref="/review"
        />

        {snapshot && (
          <section className="dash-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#062756]">Operations Queue</h2>
              <Link href="/review" className="text-[12px] font-semibold text-[#007A6E] hover:underline inline-flex items-center gap-0.5">
                View all <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              <Link
                href="/review"
                className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE7E1] bg-[#F8FCF9] hover:bg-[#ECF7F2] p-2.5 transition-colors"
              >
                <span className="text-[12px] font-semibold text-[#062756]">Held equipment listings</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold font-mono-figures ${snapshot.queues.heldListings > 0 ? statusPillStyles.bad : statusPillStyles.good}`}>
                  {snapshot.queues.heldListings}
                </span>
              </Link>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE7E1] bg-[#F8FCF9] p-2.5">
                <span className="text-[12px] font-semibold text-[#062756]">Open disputes</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold font-mono-figures ${snapshot.queues.openDisputes > 0 ? statusPillStyles.warning : statusPillStyles.good}`}>
                  {snapshot.queues.openDisputes}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center pt-1">
                {[
                  { k: "Queued", v: snapshot.queues.jobsQueued },
                  { k: "Active", v: snapshot.queues.jobsProcessing },
                  { k: "Stalled", v: snapshot.queues.jobsStalled },
                  { k: "Failed", v: snapshot.queues.jobsFailed },
                ].map((item) => (
                  <div key={item.k} className="rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] py-1.5">
                    <p className="font-mono-figures text-[13px] font-bold text-[#062756]">{item.v}</p>
                    <p className="text-[10px] text-[#5C728A]">{item.k}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, loadingUser } = useFarmWise();

  return (
    <AppShell>
      {loadingUser ? (
        <LoadingNotice>Checking administrator access…</LoadingNotice>
      ) : user?.roles.includes("admin") ? (
        <AdminMonitor key={user.id} />
      ) : (
        <AccessNotice />
      )}
    </AppShell>
  );
}
