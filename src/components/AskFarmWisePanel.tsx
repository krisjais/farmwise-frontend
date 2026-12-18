"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  Square,
  RotateCcw,
  ArrowRight,
  X,
  ShieldCheck,
  AlertCircle,
  Settings2,
  Bot,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { useAgentGuidance } from "@/components/AgentGuidanceProvider";
import {
  isSpeechSynthesisAvailable,
  listRankedIndianVoices,
  speakText,
  stopSpeaking,
  type RankedVoiceOption,
} from "@/lib/i18n";

export interface CitationBadge {
  sourceId: string;
  label: string;
  sourceName: string;
  evidenceKind: string;
  observedAt: string | null;
  validInterval: string | null;
}

export interface AssistantAction {
  id: string;
  label: string;
  kind: "navigate" | "hourly_forecast" | "confirm_water";
  href: string;
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: CitationBadge[];
  followUpQuestion?: string | null;
  action?: AssistantAction | null;
  providerMode?: "gemini" | "rule_based";
  fieldName?: string;
  villageName?: string;
  createdAt?: string;
}

interface AskFarmWisePanelProps {
  fieldId: string | null;
  fieldName?: string;
  villageName?: string;
  reportId?: string | null;
  dashboardVersion?: string;
  variant?: "desktop" | "mobile_sheet" | "pet_drawer";
  open?: boolean;
  onClose?: () => void;
  onDashboardRefreshed?: (snapshot: any) => void;
  onOpenHourlyForecast?: () => void;
  onFocusWaterConfirm?: () => void;
}

const CONTEXTUAL_SUGGESTIONS = [
  "Aaj baarish hogi?",
  "Mere khet mein dhaan ho sakta hai?",
  "Mujhe paas mein pump chahiye",
  "₹300 ka pipe lene se kitna bachega?",
];

const AGENT_SUGGESTIONS = [
  "Mujhe mitti test karwani hai",
  "Mere khet ke 10 km andar tractor dikhao",
  "Hindi mein baat karo",
  "Mera tractor kitni door hai?",
];

export function AskFarmWisePanel({
  fieldId,
  fieldName,
  villageName,
  reportId,
  dashboardVersion,
  variant = "desktop",
  open = true,
  onClose,
  onDashboardRefreshed,
  onOpenHourlyForecast,
  onFocusWaterConfirm,
}: AskFarmWisePanelProps) {
  const {
    user,
    locale,
    t,
    voiceTtsEnabled,
    setVoiceTtsEnabled,
    voiceSttEnabled,
    setVoiceSttEnabled,
    preferredVoiceUri,
    setPreferredVoiceUri,
  } = useFarmWise();

  const {
    interactionMode,
    setInteractionMode,
    voiceState,
    setVoiceState,
    lastActionFeedback,
    executeAgentActions,
    stopGuidance,
  } = useAgentGuidance();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [snapshotNotice, setSnapshotNotice] = useState<string | null>(null);

  const [externalAiConfigured, setExternalAiConfigured] = useState(false);
  const [aiConsent, setAiConsent] = useState<"external_ai" | "local_only" | null>(null);
  const [statusLoaded, setStatusLoaded] = useState(false);

  const [errorState, setErrorState] = useState<{
    message: string;
    lastQuestion: string;
    fallback?: any;
  } | null>(null);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechUnavailableNote, setSpeechUnavailableNote] = useState<string | null>(null);
  const [listeningMic, setListeningMic] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<RankedVoiceOption[]>([]);
  const [hasIndianVoice, setHasIndianVoice] = useState(true);

  const askSeqRef = useRef<number>(0);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      const res = listRankedIndianVoices();
      setAvailableVoices(res.voices);
      setHasIndianVoice(res.hasHindiOrIndianVoice);
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setStatusLoaded(true);
      setExternalAiConfigured(false);
      setAiConsent("local_only");
      return;
    }
    let active = true;
    fetch("/api/v1/assistant/status", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        setExternalAiConfigured(Boolean(d.externalAiConfigured));
        setAiConsent(d.aiExternalConsent ?? null);
        setStatusLoaded(true);
      })
      .catch(() => {
        if (active) setStatusLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    askSeqRef.current += 1;
    stopSpeaking();
    setSpeakingId(null);
    setSending(false);
    setErrorState(null);
    setSnapshotNotice(null);
    setConversationId(null);
    setMessages([]);

    if (!user || !fieldId) {
      setLoadingHistory(false);
      return;
    }

    let cancelled = false;
    setLoadingHistory(true);
    fetch(`/api/v1/assistant/conversations?fieldId=${encodeURIComponent(fieldId)}`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d?.conversation) {
          setConversationId(d.conversation.id);
          setMessages(d.conversation.messages ?? []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, fieldId]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, sending]);

  const handleConsentChoice = async (choice: "external_ai" | "local_only") => {
    setAiConsent(choice);
    await fetch("/api/v1/assistant/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ choice }),
    }).catch(() => {});
  };

  const submitQuestion = useCallback(
    async (questionText: string, overrideMode?: "auto" | "local_summary") => {
      const clean = questionText.trim();
      if (!clean || !user || !fieldId) return;

      const seq = ++askSeqRef.current;

      setErrorState(null);
      setSending(true);

      const modeToSend: "auto" | "local_summary" =
        overrideMode ?? (aiConsent === "local_only" ? "local_summary" : "auto");
      setVoiceState("processing");

      try {
        const res = await fetch("/api/v1/assistant/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            message: clean,
            language: locale,
            fieldId,
            reportId: reportId ?? undefined,
            conversationId: conversationId ?? undefined,
            dashboardVersion,
            mode: modeToSend,
            interactionMode,
          }),
        });

        if (askSeqRef.current !== seq) return;
        const rawText = await res.text();
        if (askSeqRef.current !== seq) return;
        let data: any = {};
        if (rawText) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = {};
          }
        }

        if (!res.ok) {
          setDraft(clean);
          setErrorState({
            message: data.error?.message ?? "Ask FarmWise AI could not answer right now.",
            lastQuestion: clean,
            fallback: data.fallback ?? undefined,
          });
          if (data.snapshotUpdated && data.refreshedDashboard && onDashboardRefreshed) {
            onDashboardRefreshed(data.refreshedDashboard);
            setSnapshotNotice("Dashboard facts updated.");
          }
          return;
        }

        if (data.snapshotUpdated && data.refreshedDashboard && onDashboardRefreshed) {
          onDashboardRefreshed(data.refreshedDashboard);
          setSnapshotNotice("Field facts refreshed to match the latest snapshot.");
        }

        setConversationId(data.conversationId ?? conversationId);
        const nowIso = new Date().toISOString();
        setMessages((prev) => [
          ...prev,
          { id: `u_${nowIso}`, role: "user", text: clean, fieldName, villageName, createdAt: nowIso },
          data.turn,
        ]);
        setDraft("");
        if (interactionMode === "agent" && Array.isArray(data.turn?.agentActions) && data.turn.agentActions.length > 0) {
          void executeAgentActions(data.turn.agentActions, fieldId);
        } else {
          setVoiceState("idle");
        }
      } catch {
        if (askSeqRef.current !== seq) return;
        setVoiceState("idle");
        setDraft(clean);
        setErrorState({
          message: "Could not reach Ask FarmWise AI. Your question is kept below — tap Retry.",
          lastQuestion: clean,
        });
      } finally {
        if (askSeqRef.current === seq) setSending(false);
      }
    },
    [user, fieldId, aiConsent, locale, conversationId, dashboardVersion, onDashboardRefreshed, interactionMode, executeAgentActions, setVoiceState]
  );

  const handleSpeakTurn = (turn: ChatTurn) => {
    setSpeechUnavailableNote(null);
    if (!voiceTtsEnabled) {
      setSpeechUnavailableNote("Spoken answers are turned off in voice settings.");
      return;
    }
    if (speakingId === turn.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!isSpeechSynthesisAvailable()) {
      setSpeechUnavailableNote("Device speech output is unavailable on this browser.");
      return;
    }
    setSpeakingId(turn.id);
    const ok = speakText(turn.text, locale, () => setSpeakingId(null), preferredVoiceUri);
    if (!ok) {
      setSpeakingId(null);
      setSpeechUnavailableNote("Device speech output is unavailable on this browser.");
    }
  };

  const handleMicTap = () => {
    setMicNote(null);
    if (!voiceSttEnabled) {
      setMicNote("Microphone input is disabled in voice settings. Enable it or type your question.");
      return;
    }
    if (listeningMic && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setListeningMic(false);
      return;
    }
    if (typeof window === "undefined") return;
    if (!window.isSecureContext) {
      setMicNote("Voice dictation requires HTTPS or localhost. Type your question below.");
      return;
    }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicNote("Voice dictation is unavailable on this browser. Try Chrome or Edge, or type below.");
      return;
    }
    try {
      const rec = new SpeechRec();
      recognitionRef.current = rec;
      rec.lang = locale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListeningMic(true);
      setVoiceState("listening");
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) {
          if (interactionMode === "agent") {
            setMicNote(`Voice command: "${transcript}"`);
            void submitQuestion(transcript);
          } else {
            setDraft((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
            setMicNote("Review or edit the transcript before sending.");
            setTimeout(() => inputRef.current?.focus(), 40);
          }
        }
        setListeningMic(false);
        if (!transcript || interactionMode !== "agent") setVoiceState("idle");
      };
      rec.onerror = (event: any) => {
        setListeningMic(false);
        setVoiceState("idle");
        const errCode = String(event?.error ?? "");
        if (errCode === "network") {
          setMicNote(
            "Browser speech service is blocked or offline (Brave disables Web Speech by default — use Chrome/Edge or type below)."
          );
        } else if (errCode === "not-allowed" || errCode === "service-not-allowed") {
          setMicNote(
            "Microphone permission was denied. Allow mic access in browser site settings, or type your question below."
          );
        } else if (errCode === "no-speech") {
          setMicNote("No speech detected. Tap the mic and speak clearly, or type your question below.");
        } else if (errCode === "audio-capture") {
          setMicNote("No microphone was found on this device. Type your question below.");
        } else {
          setMicNote("Voice dictation could not start. Type your question below.");
        }
      };
      rec.onend = () => {
        setListeningMic(false);
      };
      rec.start();
    } catch {
      setListeningMic(false);
      setMicNote("Could not start voice dictation. Type your question below.");
    }
  };

  const handleActionTrigger = (action: AssistantAction) => {
    if (action.kind === "hourly_forecast" && onOpenHourlyForecast) {
      onOpenHourlyForecast();
      if (variant === "mobile_sheet" && onClose) onClose();
      return;
    }
    if (action.kind === "confirm_water" && onFocusWaterConfirm) {
      onFocusWaterConfirm();
      if (variant === "mobile_sheet" && onClose) onClose();
      return;
    }
  };

  if (variant === "mobile_sheet" && !open) return null;

  const needsExternalDisclosure =
    Boolean(user) && Boolean(fieldId) && statusLoaded && externalAiConfigured && aiConsent === null;

  const panelBody = (
    <div
      className={`flex flex-col bg-white overflow-hidden ${
        variant === "mobile_sheet"
          ? "h-[100dvh] w-full rounded-none border-0"
          : variant === "pet_drawer"
            ? "h-full w-full rounded-none border-0"
            : "border border-[#DCE7E1] rounded-2xl shadow-sm h-[min(620px,calc(100vh-14.5rem))] min-h-[460px]"
      }`}
    >
      {/* Logo-Colored Accent Stripe on Desktop Panel */}
      {variant === "desktop" && (
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809] shrink-0"
        />
      )}

      {/* Panel Header */}
      {variant === "pet_drawer" ? (
        <div className="px-3.5 py-1.5 border-b border-[#DCE7E1] bg-white flex items-center justify-between gap-2 shrink-0 text-[11px]">
          <span className="text-[#5C728A] font-medium">
            {fieldName ? `Context: ${fieldName}` : "General farm guidance"}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-[#ECFAD9] text-[#4EA808] font-semibold">
              {!externalAiConfigured || aiConsent === "local_only" ? "Rule-based" : "Gemini AI"}
            </span>
            <button
              type="button"
              aria-label="Voice settings"
              onClick={() => setVoiceSettingsOpen((s) => !s)}
              className="w-7 h-7 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#E6F7EB] cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 border-b border-[#DCE7E1] bg-gradient-to-r from-white via-[#F9FCFA] to-[#EBF7F2] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/farmwise-logo.png"
              alt="FarmWise"
              width={24}
              height={24}
              className="w-6 h-6 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-[17px] font-bold tracking-tight text-[#062756] leading-tight whitespace-nowrap">
                {t.askFarmWiseTitle}
              </h2>
              <p className="text-[12px] text-[#007A6E] font-medium truncate">
                {fieldName ? `${fieldName}${villageName ? ` · ${villageName}` : ""}` : "Select a field to ask"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ECFAD9] text-[#4EA808] text-[11px] font-semibold whitespace-nowrap">
              {!externalAiConfigured || aiConsent === "local_only" ? "Rule-based" : "Gemini AI"}
            </span>
            <button
              type="button"
              aria-label="Voice settings"
              onClick={() => setVoiceSettingsOpen((s) => !s)}
              className="w-8 h-8 rounded-lg bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#E6F7EB] cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            {variant === "mobile_sheet" && onClose && (
              <button
                type="button"
                aria-label="Close Ask FarmWise AI"
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-white border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#E6F7EB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Agent vs Assistant Mode Strip + Live Status */}
      <div className="px-3.5 py-2 border-b border-[#DCE7E1] bg-[#F8FCF9] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="inline-flex rounded-lg border border-[#DCE7E1] bg-white p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            aria-pressed={interactionMode === "assistant"}
            onClick={() => setInteractionMode("assistant")}
            className="px-2.5 py-1 rounded-md text-[#5C728A] aria-pressed:bg-[#062756] aria-pressed:text-white cursor-pointer"
          >
            Assistant Mode
          </button>
          <button
            type="button"
            aria-pressed={interactionMode === "agent"}
            onClick={() => setInteractionMode("agent")}
            className="px-2.5 py-1 rounded-md text-[#5C728A] aria-pressed:bg-[#007A6E] aria-pressed:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <Bot className="w-3 h-3" />
            <span>Agent Mode</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {voiceState !== "idle" && (
            <span className="px-2 py-0.5 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[10px] font-bold uppercase tracking-wide">
              {voiceState}…
            </span>
          )}
          {(voiceState !== "idle" || lastActionFeedback) && (
            <button
              type="button"
              onClick={stopGuidance}
              className="h-6 px-2 rounded-md bg-[#FEE2E2] text-[#9D2020] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Square className="w-2.5 h-2.5" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {lastActionFeedback && interactionMode === "agent" && (
        <div className="px-3.5 py-1.5 bg-[#ECFAD9] border-b border-[#C7EE94] text-[11px] font-semibold text-[#3E8805] shrink-0">
          {lastActionFeedback}
        </div>
      )}

      {/* Independent Voice Feature Controls & Voice Picker */}
      {voiceSettingsOpen && (
        <div className="px-4 py-2.5 bg-[#F4F8F6] border-b border-[#DCE7E1] space-y-2 text-[12px] shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-[#062756] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={voiceTtsEnabled}
                onChange={(e) => setVoiceTtsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#007A6E]"
              />
              <span>Spoken answers (Listen)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-[#062756] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={voiceSttEnabled}
                onChange={(e) => setVoiceSttEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#007A6E]"
              />
              <span>Voice dictation (Mic)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Preferred Hindi or Indian voice"
              value={preferredVoiceUri ?? ""}
              onChange={(e) => setPreferredVoiceUri(e.target.value || null)}
              className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white border border-[#DCE7E1] text-[12px] text-[#062756]"
            >
              <option value="">Auto (Best Hindi / Indian Natural)</option>
              {availableVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}){v.isNaturalIndian ? " ★ Natural" : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                speakText(
                  "नमस्ते, मैं फार्मवाइज हूँ। आज आपके खेत का मौसम और फसल जांचें।",
                  "hi-IN",
                  undefined,
                  preferredVoiceUri
                )
              }
              className="h-8 px-2.5 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] text-[#3E8805] border border-[#C7EE94] text-[11px] font-semibold cursor-pointer shrink-0"
            >
              Test Hindi
            </button>
          </div>

          {!hasIndianVoice && availableVoices.length > 0 && (
            <p className="text-[11px] text-[#B45309] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-2.5 py-1.5 leading-snug">
              Only US English desktop voices are installed here. For natural ChatGPT-style Hindi (Swara / Madhur Neural), open FarmWise in <strong>Microsoft Edge</strong> or install Windows Hindi Speech.
            </p>
          )}
        </div>
      )}

      {/* Scrollable Conversation Area */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#F8FCF9]">
        {!user || !fieldId ? (
          <div className="rounded-xl bg-white border border-[#DCE7E1] p-4 space-y-2.5 text-[13px] text-[#334E68]">
            <p className="font-bold text-[#062756]">
              {!user ? "Sign in to ask about your saved field" : "Choose a field to start"}
            </p>
            <p>
              Ask FarmWise AI answers using your saved field evidence, dated weather forecast, crop rules and nearby rental prices—without pasting numbers into chat.
            </p>
            <div className="pt-1 flex flex-wrap gap-2">
              {!user ? (
                <Link
                  href="/login?next=/dashboard"
                  className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center transition-colors"
                >
                  Sign in
                </Link>
              ) : (
                <Link
                  href="/farm?setup=1"
                  className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center transition-colors"
                >
                  {t.chooseYourField}
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {needsExternalDisclosure && (
              <div className="rounded-xl bg-white border border-[#007A6E]/30 p-3.5 space-y-2.5 text-[13px]">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#007A6E] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-[#062756]">External AI notice before first use</p>
                    <p className="text-[12px] text-[#334E68]">
                      Questions and non-personal field facts (no name, phone number or exact coordinates) are processed using Gemini. You can also choose plain rule-based dashboard summaries without external AI.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleConsentChoice("external_ai")}
                    className="h-8 px-3 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Use Ask FarmWise AI
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConsentChoice("local_only")}
                    className="h-8 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[#062756] text-[12px] font-semibold cursor-pointer"
                  >
                    Plain summary only
                  </button>
                </div>
              </div>
            )}

            {snapshotNotice && (
              <div className="rounded-lg bg-[#ECFAD9] border border-[#C7EE94] px-3 py-1.5 text-[12px] text-[#062756] font-medium">
                {snapshotNotice}
              </div>
            )}

            {/* Contextual Question & Agent Command Suggestions */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#007A6E]">
                {interactionMode === "agent" ? "Try voice or agent commands" : "Try asking"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(interactionMode === "agent" ? AGENT_SUGGESTIONS : CONTEXTUAL_SUGGESTIONS).map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={sending}
                    onClick={() => submitQuestion(q)}
                    className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFAD9] border border-[#DCE7E1] hover:border-[#57B809]/40 text-[12px] font-medium text-[#062756] text-left transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {loadingHistory && (
              <p className="text-[12px] text-[#5C728A]">Loading field conversation...</p>
            )}

            {/* Historical Location Change Banner */}
            {(() => {
              const lastTurn = messages[messages.length - 1];
              if (lastTurn?.villageName && villageName && lastTurn.villageName !== villageName) {
                return (
                  <div className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-3 py-2 text-[11px] text-[#92400E]">
                    Showing earlier saved messages from <strong>{lastTurn.villageName}</strong>. Ask a new question below for live <strong>{villageName}</strong> data.
                  </div>
                );
              }
              return null;
            })()}

            {/* Messages */}
            <div className="space-y-3 pt-1">
              {messages.map((m) => {
                const isOldVillage = Boolean(m.villageName && villageName && m.villageName !== villageName);
                const timeLabel = m.createdAt
                  ? new Date(m.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : null;
                return (
                <div
                  key={m.id}
                  className={
                    m.role === "user"
                      ? "ml-8 rounded-xl bg-[#062756] text-white px-3.5 py-2.5 text-[14px]"
                      : "rounded-xl bg-white border border-[#DCE7E1] p-3.5 space-y-2.5 shadow-2xs"
                  }
                >
                  {(m.villageName || timeLabel) && (
                    <div className={`flex items-center justify-between gap-2 text-[10px] mb-1 ${m.role === "user" ? "text-[#CBE6DC]" : "text-[#5C728A]"}`}>
                      <span>
                        {m.villageName ? `${isOldVillage ? "Historical · " : ""}${m.villageName}` : ""}
                      </span>
                      {timeLabel && <span className="font-mono-figures">{timeLabel} IST</span>}
                    </div>
                  )}
                  {m.role === "user" ? (
                    <p>{m.text}</p>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[14px] text-[#062756] leading-relaxed">{m.text}</p>
                        {voiceTtsEnabled && (
                          <button
                            type="button"
                            onClick={() => handleSpeakTurn(m)}
                            className="h-7 px-2.5 rounded-lg bg-[#ECFAD9] hover:bg-[#DFF6C0] border border-[#C7EE94] text-[11px] font-semibold text-[#3E8805] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            {speakingId === m.id ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                            <span>{speakingId === m.id ? t.stopAudio : t.listenShort}</span>
                          </button>
                        )}
                      </div>

                      {m.followUpQuestion && (
                        <p className="text-[13px] font-semibold text-[#007A6E] bg-[#E0F2EF]/65 rounded-lg px-2.5 py-1.5">
                          {m.followUpQuestion}
                        </p>
                      )}

                      {m.citations && m.citations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#5C728A]">
                          {m.citations.map((c) => (
                            <span
                              key={c.sourceId}
                              className="px-2 py-0.5 rounded-full bg-[#F4F8F6] border border-[#DCE7E1]"
                            >
                              {c.sourceName}
                              {c.observedAt ? ` · ${c.observedAt}` : ""}
                            </span>
                          ))}
                          {m.providerMode === "rule_based" && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E6ECF5] text-[#062756] font-semibold">
                              Rule-based summary
                            </span>
                          )}
                        </div>
                      )}

                      {m.action && (
                        <div className="pt-0.5">
                          {m.action.kind === "hourly_forecast" || m.action.kind === "confirm_water" ? (
                            <button
                              type="button"
                              onClick={() => handleActionTrigger(m.action!)}
                              className="h-8 px-3 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>{m.action.label}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <Link
                              href={m.action.href}
                              onClick={() => variant === "mobile_sheet" && onClose?.()}
                              className="h-8 px-3 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[12px] font-semibold inline-flex items-center gap-1.5"
                            >
                              <span>{m.action.label}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
                );
              })}

              {sending && (
                <div className="rounded-xl bg-white border border-[#DCE7E1] p-3 text-[13px] text-[#5C728A]">
                  Checking your field snapshot...
                </div>
              )}

              {errorState && (
                <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3 space-y-2 text-[13px] text-[#DC2626]">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorState.message}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => submitQuestion(errorState.lastQuestion)}
                      className="h-8 px-3 rounded-lg bg-[#DC2626] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => submitQuestion(errorState.lastQuestion, "local_summary")}
                      className="h-8 px-3 rounded-lg bg-white border border-[#FECACA] text-[#DC2626] text-[12px] font-semibold cursor-pointer"
                    >
                      Use rule-based summary
                    </button>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>
          </>
        )}
      </div>

      {/* Input Footer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(draft);
        }}
        className="p-3 border-t border-[#DCE7E1] bg-white space-y-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        {(speechUnavailableNote || micNote) && (
          <p className="text-[11px] text-[#5C728A] px-1">
            {micNote ?? speechUnavailableNote}
          </p>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            maxLength={500}
            disabled={!user || !fieldId || sending}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t.askPlaceholder}
            aria-label={t.askFarmWiseTitle}
            className="flex-1 h-10 px-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[14px] text-[#062756] placeholder:text-[#5C728A] focus:bg-white focus:border-[#007A6E] focus:outline-none disabled:opacity-50"
          />

          <button
            type="button"
            aria-label={listeningMic ? "Listening" : "Speak question into editable box"}
            disabled={!user || !fieldId || sending}
            onClick={handleMicTap}
            className={`h-10 w-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
              listeningMic
                ? "bg-[#ECFAD9] border-[#57B809] text-[#4EA808]"
                : voiceSttEnabled
                  ? "bg-[#F4F8F6] border-[#DCE7E1] text-[#062756] hover:bg-[#E0F2EF] hover:text-[#007A6E]"
                  : "bg-[#F4F8F6] border-[#DCE7E1] text-[#94A3B8]"
            }`}
          >
            {voiceSttEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>

          <button
            type="submit"
            disabled={!user || !fieldId || sending || !draft.trim()}
            aria-label="Send question"
            className="h-10 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] disabled:opacity-45 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );

  if (variant === "mobile_sheet") {
    return (
      <div role="dialog" aria-modal="true" aria-label={t.askFarmWiseTitle} className="fixed inset-0 z-50 xl:hidden bg-[#F4F8F6]">
        {panelBody}
      </div>
    );
  }

  return panelBody;
}
