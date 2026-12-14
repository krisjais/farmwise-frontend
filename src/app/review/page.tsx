"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

export default function ReviewPage() {
  const { user, demoLogin } = useFarmWise();
  const [queue, setQueue] = useState<any>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isReviewer = user?.roles.includes("reviewer") || user?.roles.includes("admin");

  const loadQueue = useCallback(async () => {
    if (!isReviewer) return;
    const res = await fetch("/api/v1/review/queue", { credentials: "include" });
    if (res.ok) {
      setQueue(await res.json());
    }
  }, [isReviewer]);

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
    }
  };

  return (
    <AppShell>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#00665C] mb-1">Local reviewer &amp; admin console</p>
            <h1 className="font-serif-editorial text-[32px] leading-[1.15] font-medium text-[#10263B]">
              Evidence, rules &amp; moderation
            </h1>
          </div>
          {!isReviewer && (
            <button
              type="button"
              onClick={() => demoLogin("u_reviewer")}
              className="h-11 px-4 rounded-[8px] bg-[#00665C] text-[#FFFFFF] text-[15px] font-medium"
            >
              Sign in as Dr. Kulkarni (Demo Reviewer)
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-[10px] bg-[#E5EFE7] border border-[#00665C]/25 p-4 text-[14px] text-[#10263B]">
            {notice}
          </div>
        )}

        {isReviewer && queue && (
          <div className="space-y-8">
            {/* Rental Benchmark & Moderation Table */}
            <section className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 overflow-hidden">
              <div className="px-5 py-4 bg-[#F8F7F1] border-b border-[#10263B]/10 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#00665C]" strokeWidth={1.5} />
                <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">
                  Rental listings &amp; private local supplier quotes
                </h2>
              </div>
              <div className="divide-y divide-[#10263B]/10">
                {queue.assets.map((a: any) => (
                  <div key={a.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-[#10263B]">{a.title}</p>
                        <span className="px-2 py-0.5 rounded-[6px] text-[12px] font-mono-figures bg-[#EFECE3]">
                          {a.moderationState}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#5C6F82]">
                        Total {formatINR(a.eligibility.totalPaise)} vs. median {formatINR(a.eligibility.referencePaise ?? 0)} ·{" "}
                        {a.eligibility.explanation}
                      </p>
                      <p className="text-[12px] text-[#5C6F82]">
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
                        className="h-9 px-3.5 rounded-[8px] bg-[#E5EFE7] text-[#00665C] text-[13px] font-medium"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAssetDecision(a.id, "held")}
                        className="h-9 px-3.5 rounded-[8px] bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-medium"
                      >
                        Hold
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Crop Rules */}
            <section className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-3">
              <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">Reviewed crop rules</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {queue.rules.map((r: any) => (
                  <div key={r._id} className="rounded-[10px] bg-[#F8F7F1] border border-[#10263B]/10 p-4 text-[14px]">
                    <p className="font-medium text-[#10263B]">
                      {r.cropName?.en} ({r.season})
                    </p>
                    <p className="text-[12px] font-mono-figures text-[#5C6F82]">
                      v{r.version} · {r.status} · pH {r.phRange.min}–{r.phRange.max}
                    </p>
                    <p className="text-[12px] text-[#5C6F82] mt-1">{r.sourceAttribution}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Audit Log */}
            <section className="rounded-[14px] bg-[#FFFFFF] border border-[#10263B]/12 p-5 space-y-3">
              <h2 className="font-serif-editorial text-[20px] font-medium text-[#10263B]">Recent audit log</h2>
              <div className="space-y-1.5 text-[13px] font-mono-figures text-[#3D5265]">
                {queue.auditLogs.slice(0, 10).map((log: any, idx: number) => (
                  <p key={idx}>
                    {String(log.createdAt).slice(0, 19).replace("T", " ")} · {log.actorId} · {log.action}{" "}
                    {log.targetId ? `(${log.targetId})` : ""}
                  </p>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
