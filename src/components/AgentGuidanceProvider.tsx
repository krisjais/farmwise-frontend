"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CheckCircle2, ShieldAlert, Sparkles, Square, Volume2, X } from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { speakText, stopSpeaking } from "@/lib/i18n";

export type AgentInteractionMode = "assistant" | "agent";
export type VoiceAgentState = "idle" | "listening" | "processing" | "responding" | "executing";

export interface ClientAgentAction {
  type:
    | "NAVIGATE"
    | "SCROLL_TO_SECTION"
    | "HIGHLIGHT_COMPONENT"
    | "OPEN_MODAL"
    | "OPEN_REPORT"
    | "PREFILL_FORM"
    | "APPLY_RENTAL_FILTER"
    | "OPEN_TRACKING"
    | "CHANGE_LANGUAGE"
    | "OPEN_FARM_SELECTOR"
    | "SPEAK_RESPONSE"
    | "REQUEST_CONFIRMATION";
  screenId?: string;
  sectionId?: string;
  targetId?: string;
  instruction?: string;
  arrowDirection?: "up" | "down" | "left" | "right";
  modalId?: string;
  reportId?: string;
  fieldId?: string;
  formId?: string;
  values?: Record<string, unknown>;
  category?: string;
  radiusKm?: string;
  transportMode?: string;
  view?: "list" | "map";
  bookingId?: string;
  leg?: "delivery" | "collection";
  locale?: "en-IN" | "hi-IN" | "mr-IN";
  text?: string;
  operation?: string;
  targetScreenId?: string;
  summary?: string;
  requiresExplicitConfirm?: boolean;
}

const SCREEN_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  farm: "/farm",
  soil: "/farm#soil-evidence",
  soil_report: "/soil-report",
  soil_centres: "/soil-centres",
  compare: "/compare",
  budget: "/budget",
  rentals: "/rentals",
  bookings: "/bookings",
  tracking: "/bookings",
  owner: "/owner",
  weather: "/dashboard#hourly-forecast",
};

interface HighlightState {
  targetId: string;
  screenId: string;
  instruction: string;
  arrowDirection?: "up" | "down" | "left" | "right";
}

interface PendingConfirmationState {
  operation: string;
  targetScreenId: string;
  summary: string;
}

interface PrefillRequest {
  formId: string;
  values: Record<string, unknown>;
  stamp: number;
}

interface AgentGuidanceContextValue {
  interactionMode: AgentInteractionMode;
  setInteractionMode: (mode: AgentInteractionMode) => void;
  voiceState: VoiceAgentState;
  setVoiceState: (state: VoiceAgentState) => void;
  activeHighlight: HighlightState | null;
  lastActionFeedback: string | null;
  prefillRequest: PrefillRequest | null;
  clearPrefill: () => void;
  executeAgentActions: (actions: ClientAgentAction[], activeFieldId?: string | null) => Promise<void>;
  stopGuidance: () => void;
}

const AgentGuidanceContext = createContext<AgentGuidanceContextValue | null>(null);

export function AgentGuidanceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { setLocale, voiceTtsEnabled, preferredVoiceUri, activeFieldId } = useFarmWise();

  const [interactionMode, setInteractionMode] = useState<AgentInteractionMode>("agent");
  const [voiceState, setVoiceState] = useState<VoiceAgentState>("idle");
  const [activeHighlight, setActiveHighlight] = useState<HighlightState | null>(null);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);
  const [lastActionFeedback, setLastActionFeedback] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingConfirmationState | null>(null);
  const [prefillRequest, setPrefillRequest] = useState<PrefillRequest | null>(null);

  const cancelledRef = useRef(false);
  const lastEscRef = useRef(0);

  const stopGuidance = useCallback(() => {
    cancelledRef.current = true;
    stopSpeaking();
    setActiveHighlight(null);
    setHighlightRect(null);
    setPendingConfirmation(null);
    setVoiceState("idle");
    setLastActionFeedback(null);
  }, []);

  // Freefall-inspired emergency stop ("Esc Esc")
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const now = Date.now();
      if (now - lastEscRef.current < 900) {
        stopGuidance();
      }
      lastEscRef.current = now;
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stopGuidance]);

  // Keep spotlight rect synced on scroll / resize
  useEffect(() => {
    if (!activeHighlight) {
      setHighlightRect(null);
      return;
    }
    let alive = true;
    let attempts = 0;

    const locate = () => {
      if (!alive) return;
      const el = document.querySelector(`[data-guidance-id="${activeHighlight.targetId}"]`);
      if (el instanceof HTMLElement) {
        setHighlightRect(el.getBoundingClientRect());
        return;
      }
      if (attempts < 12) {
        attempts += 1;
        setTimeout(locate, 180);
      }
    };
    locate();

    const sync = () => {
      const el = document.querySelector(`[data-guidance-id="${activeHighlight.targetId}"]`);
      if (el instanceof HTMLElement) setHighlightRect(el.getBoundingClientRect());
    };
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      alive = false;
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [activeHighlight, pathname]);

  const scrollTargetIntoView = useCallback((selector: string) => {
    let tries = 0;
    const step = () => {
      if (cancelledRef.current) return;
      const el = document.querySelector(selector);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (tries < 14) {
        tries += 1;
        setTimeout(step, 180);
      }
    };
    step();
  }, []);

  const executeAgentActions = useCallback(
    async (actions: ClientAgentAction[], fieldOverride?: string | null) => {
      if (!Array.isArray(actions) || actions.length === 0) return;
      cancelledRef.current = false;
      setVoiceState("executing");

      const currentField = fieldOverride ?? activeFieldId ?? undefined;

      for (const action of actions) {
        if (cancelledRef.current) break;

        if (action.type === "NAVIGATE" && action.screenId && SCREEN_ROUTES[action.screenId]) {
          const base = SCREEN_ROUTES[action.screenId];
          const [rawPath, hash] = base.split("#");
          const sep = rawPath.includes("?") ? "&" : "?";
          const nextHref =
            currentField && ["farm", "compare", "budget", "soil_centres", "soil_report", "soil"].includes(action.screenId)
              ? `${rawPath}${sep}fieldId=${encodeURIComponent(currentField)}${hash ? `#${hash}` : ""}`
              : base;
          setLastActionFeedback(`Opened ${action.screenId.replace("_", " ")}`);
          router.push(nextHref);
        } else if (action.type === "APPLY_RENTAL_FILTER") {
          const qs = new URLSearchParams();
          if (action.category) qs.set("category", action.category);
          if (action.radiusKm) qs.set("radiusKm", action.radiusKm);
          if (action.transportMode) qs.set("transportMode", action.transportMode);
          if (action.view) qs.set("view", action.view);
          setLastActionFeedback(`Filtered ${action.category ?? "equipment"} within ${action.radiusKm ?? "10"} km`);
          router.push(`/rentals?${qs.toString()}`);
        } else if (action.type === "OPEN_TRACKING" && action.bookingId) {
          setLastActionFeedback("Opened live delivery tracking");
          router.push(`/bookings/${encodeURIComponent(action.bookingId)}/track?leg=${action.leg ?? "delivery"}`);
        } else if (action.type === "OPEN_REPORT" && action.reportId) {
          const fParam = action.fieldId || currentField || "";
          setLastActionFeedback("Opened soil report");
          router.push(`/soil-report?reportId=${encodeURIComponent(action.reportId)}${fParam ? `&fieldId=${encodeURIComponent(fParam)}` : ""}`);
        } else if (action.type === "CHANGE_LANGUAGE" && action.locale) {
          await setLocale(action.locale);
          setLastActionFeedback(
            action.locale === "hi-IN" ? "भाषा: हिन्दी" : action.locale === "mr-IN" ? "भाषा: मराठी" : "Language: English"
          );
        } else if (action.type === "OPEN_FARM_SELECTOR") {
          const sel = document.querySelector('[data-guidance-id="dashboard_farm_selector"]');
          if (sel instanceof HTMLElement) {
            sel.scrollIntoView({ behavior: "smooth", block: "center" });
            sel.focus();
          } else {
            router.push("/dashboard");
          }
          setLastActionFeedback("Opened farm selector");
        } else if (action.type === "OPEN_MODAL" && action.modalId) {
          if (action.modalId === "farm_location") {
            router.push("/farm?editLocation=1");
          }
          window.dispatchEvent(new CustomEvent("fw:agent-modal", { detail: { modalId: action.modalId } }));
        } else if (action.type === "PREFILL_FORM" && action.formId && action.values) {
          setPrefillRequest({ formId: action.formId, values: action.values, stamp: Date.now() });
          setLastActionFeedback("Prefilled draft fields — please review before saving");
        } else if (action.type === "SCROLL_TO_SECTION" && action.sectionId) {
          scrollTargetIntoView(`[data-guidance-section="${action.sectionId}"]`);
        } else if (action.type === "HIGHLIGHT_COMPONENT" && action.targetId && action.screenId) {
          setActiveHighlight({
            targetId: action.targetId,
            screenId: action.screenId,
            instruction: action.instruction ?? "Review this highlighted section.",
            arrowDirection: action.arrowDirection,
          });
          scrollTargetIntoView(`[data-guidance-id="${action.targetId}"]`);
        } else if (action.type === "REQUEST_CONFIRMATION" && action.summary) {
          setPendingConfirmation({
            operation: action.operation ?? "confirm",
            targetScreenId: action.targetScreenId ?? "dashboard",
            summary: action.summary,
          });
        } else if (action.type === "SPEAK_RESPONSE" && action.text && action.locale && voiceTtsEnabled) {
          setVoiceState("responding");
          speakText(
            action.text,
            action.locale,
            () => {
              setVoiceState("idle");
            },
            preferredVoiceUri
          );
        }
      }

      if (!cancelledRef.current) {
        setTimeout(() => {
          setVoiceState((prev) => (prev === "executing" ? "idle" : prev));
        }, 500);
      }
    },
    [activeFieldId, preferredVoiceUri, router, scrollTargetIntoView, setLocale, voiceTtsEnabled]
  );

  return (
    <AgentGuidanceContext.Provider
      value={{
        interactionMode,
        setInteractionMode,
        voiceState,
        setVoiceState,
        activeHighlight,
        lastActionFeedback,
        prefillRequest,
        clearPrefill: () => setPrefillRequest(null),
        executeAgentActions,
        stopGuidance,
      }}
    >
      {children}

      {/* Non-blocking visual spotlight ring */}
      {activeHighlight && highlightRect && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            top: Math.max(4, highlightRect.top - 6),
            left: Math.max(4, highlightRect.left - 6),
            width: Math.min(window.innerWidth - 8, highlightRect.width + 12),
            height: highlightRect.height + 12,
            zIndex: 45,
          }}
          className="pointer-events-none rounded-2xl border-2 border-[#57B809] shadow-[0_0_0_4px_rgba(87,184,9,0.22)] transition-all duration-300"
        />
      )}

      {/* Non-blocking contextual MOTI guidance card */}
      {activeHighlight && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,440px)] rounded-2xl border border-[#C7EE94] bg-white/95 backdrop-blur-xs shadow-lg p-3.5 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#ECFAD9] text-[#3E8805] flex items-center justify-center shrink-0">
              {activeHighlight.arrowDirection === "up" ? (
                <ArrowUp className="w-4 h-4" />
              ) : (
                <ArrowDown className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#007A6E] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#57B809]" />
                MOTI Agent Guide
              </p>
              <p className="text-[13px] font-medium text-[#062756] leading-snug mt-0.5">
                {activeHighlight.instruction}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {voiceTtsEnabled && (
              <button
                type="button"
                aria-label="Speak guidance"
                onClick={() => speakText(activeHighlight.instruction, "hi-IN", undefined, preferredVoiceUri)}
                className="w-8 h-8 rounded-lg bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              aria-label="Stop guidance"
              onClick={stopGuidance}
              className="h-8 px-2.5 rounded-lg bg-[#FEE2E2] text-[#9D2020] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Square className="w-3 h-3" />
              <span>Stop</span>
            </button>
            <button
              type="button"
              aria-label="Dismiss guidance"
              onClick={() => setActiveHighlight(null)}
              className="w-8 h-8 rounded-lg hover:bg-[#F4F8F6] text-[#5C728A] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Explicit confirmation gate before any mutating action */}
      {pendingConfirmation && (
        <div className="fixed inset-0 z-50 bg-[#062756]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white border border-[#DCE7E1] p-5 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[17px] font-bold text-[#062756]">Farmer Confirmation Required</h2>
                <p className="text-[13px] text-[#334E68] mt-1 leading-relaxed">{pendingConfirmation.summary}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingConfirmation(null)}
                className="h-10 px-4 rounded-lg border border-[#DCE7E1] text-[13px] font-semibold text-[#334E68] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = SCREEN_ROUTES[pendingConfirmation.targetScreenId] ?? "/dashboard";
                  setPendingConfirmation(null);
                  router.push(target);
                }}
                className="h-10 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Review &amp; Proceed</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AgentGuidanceContext.Provider>
  );
}

export function useAgentGuidance() {
  const ctx = useContext(AgentGuidanceContext);
  if (!ctx) {
    throw new Error("useAgentGuidance must be used inside AgentGuidanceProvider");
  }
  return ctx;
}
