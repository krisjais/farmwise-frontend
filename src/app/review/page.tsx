"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

export default function ReviewPage() {
  const { user } = useFarmWise();
  return <AppShell><ReviewWorkspace key={user?.id ?? "guest"} /></AppShell>;
}

function ReviewWorkspace() {
  const { user, demoLogin, refreshUser } = useFarmWise();
  const [queue, setQueue] = useState<any>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ruleEditingId, setRuleEditingId] = useState<string | null>(null);
  const [savingRule, setSavingRule] = useState(false);
  const [ruleError, setRuleError] = useState<string | null>(null);

  const isReviewer = user?.roles.includes("reviewer") || user?.roles.includes("admin");

  const loadQueue = useCallback(async () => {
    if (!isReviewer) return;
    const res = await fetch("/api/v1/review/queue", { credentials: "include" });
    if (res.ok) {
      setQueue(await res.json());
    } else if (res.status === 401 || res.status === 403) {
      setQueue(null);
      void refreshUser();
    }
  }, [isReviewer, refreshUser]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleAssetDecision = async (assetId: string, decision: "published" | "held") => {
    const res = await fetch(`/api/v1/review/assets/${assetId}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ decision, reason: `Reviewer marked ${decision}` }),
    });
    if (res.ok) {
      setNotice(`Asset updated to ${decision} and recorded in audit log.`);
      await loadQueue();
    } else {
      const data = await res.json();
      setNotice(data.error?.message ?? "Could not update the listing.");
      if (res.status === 401 || res.status === 403) void refreshUser();
    }
  };

  async function saveRule(event: React.FormEvent<HTMLFormElement>, ruleId: string, status: "approved" | "withdrawn") {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason") ?? "").trim();
    if (savingRule) return;
    if (reason.length < 3) {
      setRuleError("Enter a reason of at least 3 characters.");
      return;
    }
    setRuleError(null);
    setSavingRule(true);
    try {
      const response = await fetch("/api/v1/review/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ruleId, status, reason }),
      });
      if (!response.ok) {
        const data = await response.json();
        setRuleError(data.error?.message ?? "Could not update the crop rule.");
        if (response.status === 401 || response.status === 403) void refreshUser();
        return;
      }
      setRuleEditingId(null);
      setNotice(`Crop rule ${status}.`);
      await loadQueue();
    } catch {
      setRuleError("Could not confirm the crop rule decision. Try again.");
    } finally {
      setSavingRule(false);
    }
  }

  return (
      <div className="space-y-6 fw-enter">
        <SectionBanner
          eyebrow="Local reviewer & admin console"
          title="Evidence, rules & moderation"
          subtitle="Verify local supplier benchmark quotes, approve or hold equipment listings, and review crop rules."
          art="review"
        >
          {!user && (
            <button
              type="button"
              onClick={() => demoLogin("u_reviewer")}
              className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold cursor-pointer"
            >
              Sign in as Dr. Kulkarni (Demo Reviewer)
            </button>
          )}
        </SectionBanner>

        {user && !isReviewer && (
          <p className="dash-card px-5 py-4 text-[14px] text-[#334E68]">An administrator can grant you local reviewer access.</p>
        )}

        {notice && (
          <div role="status" className="dash-card border-[#C7EE94] bg-[#ECFAD9] p-4 text-[14px] font-semibold text-[#062756]">
            {notice}
          </div>
        )}

        {isReviewer && queue && (
          <div className="space-y-6">
            {/* Rental Benchmark & Moderation Table */}
            <section className="dash-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#062756] text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#86EFAC]" strokeWidth={1.75} />
                <h2 className="text-[16px] font-bold">
                  Rental listings &amp; private local supplier quotes
                </h2>
              </div>
              <div className="divide-y divide-[#DCE7E1]">
                {queue.assets.map((a: any) => (
                  <div key={a.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F7FBF9]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-[#062756]">{a.title}</p>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono-figures font-semibold capitalize ${
                            a.moderationState === "published"
                              ? "bg-[#ECFAD9] text-[#4EA808]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {a.moderationState}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#334E68]">
                        Total <span className="font-mono-figures font-semibold text-[#062756]">{formatINR(a.eligibility.totalPaise)}</span> vs. median{" "}
                        <span className="font-mono-figures font-semibold text-[#007A6E]">{formatINR(a.eligibility.referencePaise ?? 0)}</span> ·{" "}
                        {a.eligibility.explanation}
                      </p>
                      <p className="text-[12px] text-[#5C728A]">
                        Private quotes:{" "}
                        {(a.comparableQuotes ?? [])
                          .map((q: any) => `${q.supplierName}: ${formatINR(q.totalPaise)}`)
                          .join(" | ")}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAssetDecision(a.id, "published")}
                        className="h-9 px-3.5 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] text-[#3E8805] text-[13px] font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAssetDecision(a.id, "held")}
                        className="h-9 px-3.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[13px] font-semibold cursor-pointer"
                      >
                        Hold
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Crop Rules */}
            <section className="dash-card overflow-hidden">
              <div className="px-5 py-3 bg-[#007A6E] text-white">
                <h2 className="text-[16px] font-bold">Reviewed crop rules</h2>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                {queue.rules.map((r: any) => (
                  <div key={r._id} className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 text-[13px]">
                    <p className="font-bold text-[#062756]">
                      {r.cropName?.en} ({r.season})
                    </p>
                    <p className="text-[12px] font-mono-figures text-[#007A6E] mt-0.5">
                      v{r.version} · {r.status} · pH {r.phRange.min}–{r.phRange.max}
                    </p>
                    <p className="text-[12px] text-[#5C728A] mt-1">{r.sourceAttribution}</p>
                    {ruleEditingId === r._id ? (
                      <form onSubmit={(event) => void saveRule(event, r._id, r.status === "approved" ? "withdrawn" : "approved")} className="mt-3 space-y-2">
                        <label className="block font-semibold text-[#062756]">
                          Decision reason
                          <textarea name="reason" required minLength={3} maxLength={240} rows={2} disabled={savingRule} className="mt-1 block w-full resize-y rounded-lg border border-[#DCE7E1] bg-white p-2 text-[16px] font-normal" />
                        </label>
                        {ruleError && <p role="alert" className="text-[#B91C1C]">{ruleError}</p>}
                        <div className="flex flex-wrap gap-2">
                          <button type="submit" disabled={savingRule} className="min-h-11 rounded-lg bg-[#007A6E] px-3 font-semibold text-white disabled:opacity-60">{savingRule ? "Saving…" : "Save decision"}</button>
                          <button type="button" disabled={savingRule} onClick={() => setRuleEditingId(null)} className="min-h-11 px-3 font-semibold text-[#334E68]">Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button type="button" disabled={savingRule} onClick={() => { setRuleError(null); setRuleEditingId(r._id); }} className="mt-2 min-h-11 rounded-lg border border-[#DCE7E1] bg-white px-3 font-semibold text-[#007A6E]">
                        {r.status === "approved" ? "Withdraw rule" : "Approve rule"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Audit Log */}
            <section className="dash-card p-5 space-y-3">
              <h2 className="text-[16px] font-bold text-[#062756]">Recent audit log</h2>
              <div className="space-y-1.5 text-[12px] font-mono-figures text-[#334E68]">
                {queue.auditLogs.slice(0, 10).map((log: any, idx: number) => (
                  <p key={idx} className="py-1 border-b border-[#DCE7E1]/60 last:border-b-0">
                    <span className="text-[#5C728A]">{String(log.createdAt).slice(0, 19).replace("T", " ")}</span> ·{" "}
                    <span className="text-[#062756] font-semibold">{log.actorId}</span> ·{" "}
                    <span className="text-[#007A6E]">{log.action}</span>{" "}
                    {log.targetId ? `(${log.targetId})` : ""}
                  </p>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
  );
}
