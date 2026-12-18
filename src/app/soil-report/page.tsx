"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileUp,
  FlaskConical,
  Sparkles,
  Volume2,
  Square,
  Download,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ArrowLeft,
  History,
  MessageSquareText,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { DataStatusBadge } from "@/components/DataStatusBadge";
import { AskFarmWisePanel } from "@/components/AskFarmWisePanel";
import { speakText, stopSpeaking, isSpeechSynthesisAvailable } from "@/lib/i18n";

type LabClass = "within_range" | "attention" | "outside_range" | "missing";

interface NutrientRow {
  key: string;
  label: string;
  value: number | null;
  unit: string;
  referenceRange: string | null;
  labClassification: LabClass;
}

interface SoilReportDoc {
  id: string;
  fieldId: string;
  fileName: string;
  mimeType: string | null;
  previewDataUrl: string | null;
  status: "draft" | "confirmed";
  labName: string | null;
  shcNumber: string | null;
  sampleId: string | null;
  sampleCollectionDate: string | null;
  testDate: string | null;
  samplingDepthCm: [number, number] | null;
  fertilizerGuidance: string | null;
  readings: NutrientRow[];
  extractionWarnings: string[];
  ocrProvider: "gemini_vision" | "manual";
  aiAnalyses?: Array<{
    id: string;
    locale: string;
    explanation: string;
    model: string;
    generatedAt: string;
  }>;
}

const SUGGESTED_REPORT_QUESTIONS = [
  "Meri mitti kaise hai?",
  "Nitrogen kya hota hai?",
  "Mere khet ke liye kaunsi fasal suitable hai?",
  "Meri report mein kya kami hai?",
  "Kya meri mitti soybean ke liye suitable hai?",
  "Mujhe ab aage kya karna chahiye?",
  "Report mein fertilizer recommendation ka kya matlab hai?",
];

const CLASS_BADGE: Record<LabClass, { label: string; cls: string }> = {
  within_range: { label: "Within range", cls: "bg-[#ECFAD9] text-[#15803D] border-[#BBF7D0]" },
  attention: { label: "Requires attention", cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]" },
  outside_range: { label: "Outside range", cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]" },
  missing: { label: "Missing / not tested", cls: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]" },
};

export default function SoilReportPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading Soil Report Analyzer...</div>}>
        <SoilReportContent />
      </Suspense>
    </AppShell>
  );
}

function SoilReportContent() {
  const searchParams = useSearchParams();
  const requestedFieldId = searchParams.get("fieldId");

  const { user, loadingUser, locale, activeFieldId, setActiveFieldId, demoLogin, preferredVoiceUri } = useFarmWise();

  const [fields, setFields] = useState<Array<{ id: string; name: string; village?: { nameEn: string } | null }>>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(requestedFieldId ?? activeFieldId ?? null);
  const [reports, setReports] = useState<SoilReportDoc[]>([]);
  const [activeReport, setActiveReport] = useState<SoilReportDoc | null>(null);

  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Editable draft fields
  const [draftLabName, setDraftLabName] = useState("");
  const [draftShcNumber, setDraftShcNumber] = useState("");
  const [draftSampleId, setDraftSampleId] = useState("");
  const [draftTestDate, setDraftTestDate] = useState("");
  const [draftGuidance, setDraftGuidance] = useState("");
  const [draftReadings, setDraftReadings] = useState<NutrientRow[]>([]);

  const hydrateDraft = useCallback((rep: SoilReportDoc) => {
    setDraftLabName(rep.labName ?? "");
    setDraftShcNumber(rep.shcNumber ?? "");
    setDraftSampleId(rep.sampleId ?? "");
    setDraftTestDate(rep.testDate ?? new Date().toISOString().slice(0, 10));
    setDraftGuidance(rep.fertilizerGuidance ?? "");
    setDraftReadings(rep.readings ?? []);
  }, []);

  const loadFieldsAndReports = useCallback(async () => {
    if (!user) return;
    const fRes = await fetch("/api/v1/fields", { credentials: "include" });
    if (fRes.ok) {
      const fData = await fRes.json();
      const list = fData.fields ?? [];
      setFields(list);
      const targetId =
        (requestedFieldId && list.some((x: any) => x.id === requestedFieldId) ? requestedFieldId : null) ??
        (selectedFieldId && list.some((x: any) => x.id === selectedFieldId) ? selectedFieldId : null) ??
        list[0]?.id ??
        null;
      setSelectedFieldId(targetId);
      if (targetId) {
        setActiveFieldId(targetId);
        const rRes = await fetch(`/api/v1/reports?fieldId=${encodeURIComponent(targetId)}`, { credentials: "include" });
        if (rRes.ok) {
          const rData = await rRes.json();
          const reps = (rData.reports ?? []) as SoilReportDoc[];
          setReports(reps);
          if (reps[0]) {
            setActiveReport(reps[0]);
            hydrateDraft(reps[0]);
          } else {
            setActiveReport(null);
          }
        }
      }
    }
  }, [user, requestedFieldId, selectedFieldId, setActiveFieldId, hydrateDraft]);

  useEffect(() => {
    if (!loadingUser && user) {
      loadFieldsAndReports();
    }
  }, [loadingUser, user, loadFieldsAndReports]);

  const handleFileUpload = async (file: File | null, manualOnly = false) => {
    if (!selectedFieldId) return;
    setErrorMsg(null);
    setNoticeMsg(null);
    setUploading(true);
    try {
      let fileBase64: string | undefined;
      let mimeType: string | undefined;
      if (file && !manualOnly) {
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg("File exceeds 5 MB limit. Please upload a smaller image or PDF.");
          return;
        }
        mimeType = file.type || "image/jpeg";
        fileBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("File read failed"));
          reader.readAsDataURL(file);
        });
      }

      const res = await fetch("/api/v1/reports/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fieldId: selectedFieldId,
          fileName: file?.name ?? "Manual Soil Health Card",
          mimeType,
          fileBase64,
          manualOnly,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error?.message ?? "Could not process soil report.");
        return;
      }
      const rep = data.report as SoilReportDoc;
      setActiveReport(rep);
      hydrateDraft(rep);
      setReports((prev) => [rep, ...prev]);
      setNoticeMsg("Review the extracted readings below, correct anything if needed, then click Confirm & Save.");
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReport) return;
    setConfirming(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await fetch(`/api/v1/reports/${activeReport.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          labName: draftLabName || null,
          shcNumber: draftShcNumber || null,
          sampleId: draftSampleId || null,
          testDate: draftTestDate || null,
          fertilizerGuidance: draftGuidance || null,
          readings: draftReadings,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error?.message ?? "Could not confirm report.");
        return;
      }
      const confirmed = data.report as SoilReportDoc;
      setActiveReport(confirmed);
      setReports((prev) => prev.map((r) => (r.id === confirmed.id ? confirmed : r)));
      setNoticeMsg("Confirmed readings saved to this field and synchronized with Dashboard, Crop Comparison, and FarmWise AI.");
    } finally {
      setConfirming(false);
    }
  };

  const handleAnalyzeWithAI = async () => {
    if (!activeReport) return;
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/v1/reports/${activeReport.id}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error?.message ?? "FarmWise AI is currently unavailable.");
        return;
      }
      const updatedAnalyses = [...(activeReport.aiAnalyses ?? []), data.analysis];
      setActiveReport({ ...activeReport, aiAnalyses: updatedAnalyses });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    const res = await fetch(`/api/v1/reports/${reportId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      const remaining = reports.filter((r) => r.id !== reportId);
      setReports(remaining);
      if (activeReport?.id === reportId) {
        setActiveReport(remaining[0] ?? null);
        if (remaining[0]) hydrateDraft(remaining[0]);
      }
      setNoticeMsg("Soil report deleted.");
    }
  };

  const latestAnalysis = activeReport?.aiAnalyses?.at(-1) ?? null;

  const handleListenReport = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!isSpeechSynthesisAvailable()) {
      setErrorMsg("Speech playback is unavailable on this browser.");
      return;
    }
    const present = (activeReport?.readings ?? [])
      .filter((r) => r.value !== null)
      .map((r) => `${r.label}: ${r.value} ${r.unit}`)
      .join(". ");
    const textToSpeak = latestAnalysis?.explanation ?? `Soil report from ${activeReport?.labName ?? "lab"}. ${present}`;
    setSpeaking(true);
    speakText(textToSpeak, locale, () => setSpeaking(false), preferredVoiceUri);
  };

  const handleDownloadSummary = () => {
    if (!activeReport) return;
    const lines = [
      `FarmWise Soil Report Summary`,
      `Field: ${fields.find((f) => f.id === activeReport.fieldId)?.name ?? activeReport.fieldId}`,
      `Lab: ${activeReport.labName ?? "Not specified"}`,
      `Test Date: ${activeReport.testDate ?? "Not specified"}`,
      ``,
      `Confirmed Readings:`,
      ...activeReport.readings
        .filter((r) => r.value !== null)
        .map((r) => `- ${r.label}: ${r.value} ${r.unit} (${CLASS_BADGE[r.labClassification].label})`),
      ``,
      latestAnalysis ? `FarmWise AI Explanation:\n${latestAnalysis.explanation}` : "",
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `farmwise-soil-report-${activeReport.testDate ?? "summary"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeFieldObj = fields.find((f) => f.id === selectedFieldId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farm" className="text-[13px] font-semibold text-[#007A6E] inline-flex items-center gap-1 hover:underline mb-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My farm</span>
          </Link>
          <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[#062756]">
            AI Soil Report Analyzer
          </h1>
          <p className="text-[14px] text-[#334E68]">
            Upload your Soil Health Card or laboratory report and let FarmWise AI explain it in simple language.
          </p>
        </div>

        {fields.length > 0 && (
          <select
            aria-label="Select field for soil report"
            value={selectedFieldId ?? ""}
            onChange={(e) => {
              setSelectedFieldId(e.target.value);
              setActiveFieldId(e.target.value);
            }}
            className="h-10 px-3 rounded-xl bg-white border border-[#DCE7E1] text-[14px] font-semibold text-[#062756]"
          >
            {fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} {f.village?.nameEn ? `(${f.village.nameEn})` : ""}
              </option>
            ))}
          </select>
        )}
      </div>

      {!user ? (
        <div className="dash-card p-8 text-center space-y-3 bg-white">
          <p className="text-[15px] text-[#334E68]">Sign in to upload and analyze your field&apos;s Soil Health Card privately.</p>
          <button
            type="button"
            onClick={() => demoLogin("u_meera")}
            className="h-10 px-5 rounded-xl bg-[#007A6E] text-white text-[14px] font-semibold cursor-pointer"
          >
            Load Meera&apos;s Demo Account
          </button>
        </div>
      ) : (
        <>
          {errorMsg && (
            <div role="alert" className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-4 py-3 text-[13px] text-[#B91C1C] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {noticeMsg && (
            <div className="rounded-xl bg-[#ECFAD9] border border-[#C7EE94] px-4 py-3 text-[13px] text-[#062756] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#4EA808] shrink-0" />
              <span>{noticeMsg}</span>
            </div>
          )}

          {/* Upload & Manual Entry Bar */}
          <section className="dash-card p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[17px] font-bold text-[#062756]">Upload Soil Health Card or Lab Report</h2>
              <p className="text-[13px] text-[#5C728A]">
                Supports PDF, JPG, JPEG, and PNG up to 5 MB. Readings are attached strictly to <strong>{activeFieldObj?.name ?? "selected field"}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <label data-guidance-id="soil_upload_btn" className="h-10 px-4 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors">
                <FileUp className="w-4 h-4" />
                <span>{uploading ? "Extracting..." : "Upload Report"}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/jpg,image/png"
                  className="hidden"
                  disabled={uploading || !selectedFieldId}
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (f) handleFileUpload(f, false);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                disabled={uploading || !selectedFieldId}
                onClick={() => handleFileUpload(null, true)}
                className="h-10 px-4 rounded-xl bg-[#F4F8F6] hover:bg-[#E0F2EF] border border-[#DCE7E1] text-[#062756] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-[#007A6E]" />
                <span>Manual Entry</span>
              </button>
            </div>
          </section>

          {activeReport && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Review & Correct Extracted Readings */}
              <form onSubmit={handleConfirmSave} className="lg:col-span-7 dash-card p-5 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[18px] font-bold text-[#062756]">{activeReport.fileName}</h2>
                      <DataStatusBadge
                        status={activeReport.status === "confirmed" ? "VERIFIED" : "USER_PROVIDED"}
                        source={activeReport.labName}
                        timestamp={activeReport.testDate}
                      />
                    </div>
                    <p className="text-[12px] text-[#5C728A] mt-0.5">
                      Review and correct extracted measurements before saving. Missing values stay empty—never fabricated.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(activeReport.id)}
                    className="h-8 px-2.5 rounded-lg text-[12px] text-[#DC2626] hover:bg-[#FEE2E2] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {activeReport.extractionWarnings?.length > 0 && (
                  <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] p-3 text-[12px] text-[#92400E] space-y-1">
                    {activeReport.extractionWarnings.map((w, i) => (
                      <p key={i}>{w}</p>
                    ))}
                  </div>
                )}

                {activeReport.previewDataUrl && (
                  <div className="rounded-xl border border-[#DCE7E1] overflow-hidden max-h-56 bg-[#F4F8F6]">
                    <img src={activeReport.previewDataUrl} alt="Uploaded soil report preview" className="w-full h-full object-contain" />
                  </div>
                )}

                {/* Report Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Laboratory / Center Name</label>
                    <input
                      value={draftLabName}
                      onChange={(e) => setDraftLabName(e.target.value)}
                      placeholder="e.g. KVK Soil Testing Lab"
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Test Date</label>
                    <input
                      type="date"
                      value={draftTestDate}
                      onChange={(e) => setDraftTestDate(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Soil Health Card No.</label>
                    <input
                      value={draftShcNumber}
                      onChange={(e) => setDraftShcNumber(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#5C728A] mb-1">Sample ID</label>
                    <input
                      value={draftSampleId}
                      onChange={(e) => setDraftSampleId(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756]"
                    />
                  </div>
                </div>

                {/* 12 Nutrient Readings Table */}
                <div className="space-y-2">
                  <h3 className="text-[14px] font-bold text-[#062756]">Soil Measurements (preserve original units)</h3>
                  <div className="divide-y divide-[#DCE7E1] border border-[#DCE7E1] rounded-xl overflow-hidden">
                    {draftReadings.map((row, idx) => {
                      const clsBadge = CLASS_BADGE[row.labClassification];
                      return (
                        <div key={row.key} className="p-3 bg-white flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-[160px] flex-1">
                            <p className="text-[13px] font-semibold text-[#062756]">{row.label}</p>
                            <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${clsBadge.cls}`}>
                              {clsBadge.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="0.01"
                              placeholder="—"
                              value={row.value ?? ""}
                              onChange={(e) => {
                                const val = e.target.value === "" ? null : Number(e.target.value);
                                setDraftReadings((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          value: val,
                                          labClassification: val === null ? "missing" : item.labClassification === "missing" ? "within_range" : item.labClassification,
                                        }
                                      : item
                                  )
                                );
                              }}
                              className="w-24 h-8 px-2 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] font-mono-figures text-right text-[#062756]"
                            />
                            <input
                              value={row.unit}
                              onChange={(e) => {
                                const u = e.target.value;
                                setDraftReadings((prev) => prev.map((item, i) => (i === idx ? { ...item, unit: u } : item)));
                              }}
                              aria-label={`${row.label} unit`}
                              className="w-16 h-8 px-2 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] text-[#5C728A]"
                            />
                            <select
                              aria-label={`${row.label} lab classification`}
                              value={row.labClassification}
                              onChange={(e) => {
                                const c = e.target.value as LabClass;
                                setDraftReadings((prev) => prev.map((item, i) => (i === idx ? { ...item, labClassification: c } : item)));
                              }}
                              className="h-8 px-2 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[11px] text-[#062756]"
                            >
                              <option value="within_range">Within range</option>
                              <option value="attention">Attention</option>
                              <option value="outside_range">Outside range</option>
                              <option value="missing">Missing</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] text-[#5C728A] mb-1">Lab Fertilizer Recommendations (if printed)</label>
                  <textarea
                    rows={2}
                    value={draftGuidance}
                    onChange={(e) => setDraftGuidance(e.target.value)}
                    placeholder="Copy any fertilizer note printed on the report..."
                    className="w-full p-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={confirming}
                  className="w-full h-11 rounded-xl bg-[#007A6E] hover:bg-[#006157] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{confirming ? "Saving..." : "Confirm & Save Readings to Field"}</span>
                </button>
              </form>

              {/* Right: AI Explanation, Voice, Download & Interactive Q&A */}
              <div className="lg:col-span-5 space-y-5">
                <div className="dash-card p-5 bg-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[18px] font-bold text-[#062756]">Simple Farmer Explanation</h2>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={handleAnalyzeWithAI}
                        disabled={analyzing}
                        className="h-9 px-3.5 rounded-lg bg-[#062756] hover:bg-[#0B3570] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#86EFAC]" />
                        <span>{analyzing ? "Analyzing..." : "Explain with FarmWise AI"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleListenReport}
                        className="h-9 px-3 rounded-lg bg-[#ECFAD9] text-[#3E8805] border border-[#C7EE94] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{speaking ? "Stop" : "Listen"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadSummary}
                        className="h-9 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Summary</span>
                      </button>
                    </div>
                  </div>

                  {latestAnalysis ? (
                    <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 text-[13px] text-[#062756] whitespace-pre-line leading-relaxed">
                      {latestAnalysis.explanation}
                      <p className="mt-3 pt-2 border-t border-[#DCE7E1] text-[11px] text-[#5C728A]">
                        Generated by {latestAnalysis.model} · {new Date(latestAnalysis.generatedAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-4 text-[13px] text-[#334E68]">
                      Click <strong>Explain with FarmWise AI</strong> after confirming your readings to get a structured, farmer-friendly breakdown in your chosen language.
                    </div>
                  )}

                  {/* Suggested Questions */}
                  <div className="space-y-2 pt-2 border-t border-[#DCE7E1]">
                    <p className="text-[12px] font-bold text-[#007A6E]">Ask about this soil report</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_REPORT_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setChatOpen(true)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F4F8F6] hover:bg-[#ECFAD9] border border-[#DCE7E1] text-[12px] text-[#062756] cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setChatOpen((v) => !v)}
                      className="w-full h-10 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <MessageSquareText className="w-4 h-4" />
                      <span>
                        {chatOpen
                          ? locale === "hi-IN"
                            ? "MOTI सहायक बंद करें"
                            : locale === "mr-IN"
                              ? "MOTI सहाय्यक बंद करा"
                              : "Hide MOTI Soil Report Assistant"
                          : locale === "hi-IN"
                            ? "MOTI के साथ अपनी मिट्टी रिपोर्ट समझें"
                            : locale === "mr-IN"
                              ? "MOTI सह तुमचा माती अहवाल समजून घ्या"
                              : "Understand Your Soil Report with MOTI"}
                      </span>
                    </button>
                  </div>
                </div>

                {chatOpen && (
                  <AskFarmWisePanel
                    variant="desktop"
                    fieldId={selectedFieldId}
                    fieldName={activeFieldObj?.name}
                    villageName={activeFieldObj?.village?.nameEn}
                    reportId={activeReport?.id ?? null}
                  />
                )}

                {/* Report History for this Field */}
                <div className="dash-card p-5 bg-white space-y-3">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[#007A6E]" />
                    <h3 className="text-[16px] font-bold text-[#062756]">Report History ({reports.length})</h3>
                  </div>
                  <div className="space-y-2">
                    {reports.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setActiveReport(r);
                          hydrateDraft(r);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          activeReport.id === r.id
                            ? "bg-[#E0F2EF]/50 border-[#007A6E]"
                            : "bg-[#F4F8F6] border-[#DCE7E1] hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-bold text-[#062756] truncate">{r.fileName}</span>
                          <DataStatusBadge status={r.status === "confirmed" ? "VERIFIED" : "USER_PROVIDED"} />
                        </div>
                        <p className="text-[11px] text-[#5C728A] mt-0.5">
                          {r.testDate ?? "No date"} · {r.labName ?? "Manual / Draft"}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
