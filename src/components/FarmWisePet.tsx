"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  MessageSquareText,
  Sparkles,
  RefreshCw,
  CloudRain,
  Sprout,
  IndianRupee,
  Tractor,
  FlaskConical,
  Footprints,
  Pause,
  Heart,
  Minimize2,
  ArrowRight,
  Compass,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { AskFarmWisePanel } from "@/components/AskFarmWisePanel";
import { formatINR } from "@/domain";

type PetMood = "idle" | "happy" | "thinking" | "alert";
type PetGait = "rest" | "float" | "crawl";
type PetDesign = "moti" | "sprout" | "chidiya";

const PET_DESIGNS: Array<{ id: PetDesign; name: string; subtitle: string; patLine: string }> = [
  { id: "moti", name: "Moti", subtitle: "Village Calf", patLine: "Moo-yay! Checking your crops & weather right now!" },
  { id: "sprout", name: "Sprout", subtitle: "Seedling Bot", patLine: "Beep-sprout! All field checks are humming along!" },
  { id: "chidiya", name: "Chidiya", subtitle: "Farm Sparrow", patLine: "Chirp-chirp! Keeping an eye on your rain & mandi rates!" },
];

interface UpdateCardItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  meta: string;
  href: string;
  tone: "navy" | "teal" | "leaf" | "amber";
}

function PetMascotSvg({
  mood,
  gait = "rest",
  facingLeft,
  design = "moti",
  size = 64,
}: {
  mood: PetMood;
  gait?: PetGait;
  facingLeft?: boolean;
  design?: PetDesign;
  size?: number;
}) {
  const isCrawling = gait === "crawl" && mood !== "happy";
  const bodyAnim =
    mood === "happy" ? "fw-pet-hop" : isCrawling ? "fw-pet-crawl" : "fw-pet-bob";

  if (design === "sprout") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 88 86"
        fill="none"
        aria-hidden="true"
        className={`select-none transition-transform duration-300 ${facingLeft ? "-scale-x-100" : ""}`}
      >
        <ellipse
          cx="44"
          cy="80"
          rx={isCrawling ? 24 : gait === "float" ? 15 : 20}
          ry={isCrawling ? 4.2 : 3.4}
          fill="#062756"
          fillOpacity={isCrawling ? 0.22 : gait === "float" ? 0.12 : 0.16}
        />
        <g className={bodyAnim}>
          {/* Sprout Leaf Antenna */}
          <g className="fw-pet-leaf">
            <path d="M44 19 V11" stroke="#062756" strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M44 12 C44 6, 52 5, 55 9 C52 13, 46 13, 44 12 Z"
              fill="#57B809"
              stroke="#062756"
              strokeWidth="2"
            />
            <path
              d="M44 13 C42 8, 35 7, 33 11 C36 14, 41 14, 44 13 Z"
              fill="#C7EE94"
              stroke="#062756"
              strokeWidth="1.8"
            />
          </g>

          {/* Animated Little Bot Feet */}
          <g className={isCrawling ? "fw-pet-leg-l" : ""}>
            <rect x="29" y="64" width="10" height="11" rx="5" fill="#007A6E" stroke="#062756" strokeWidth="2.3" />
          </g>
          <g className={isCrawling ? "fw-pet-leg-r" : ""}>
            <rect x="49" y="64" width="10" height="11" rx="5" fill="#007A6E" stroke="#062756" strokeWidth="2.3" />
          </g>

          {/* Little Waving Arms */}
          <g className={isCrawling ? "fw-pet-arm-crawl" : ""}>
            <rect x="14" y="45" width="9" height="14" rx="4.5" fill="#FFFDF8" stroke="#062756" strokeWidth="2.2" />
            <rect x="65" y="45" width="9" height="14" rx="4.5" fill="#FFFDF8" stroke="#062756" strokeWidth="2.2" />
          </g>

          {/* Rounded Ceramic-White Torso with Teal Belly Badge */}
          <rect x="22" y="44" width="44" height="24" rx="12" fill="#FFFDF8" stroke="#062756" strokeWidth="2.5" />
          <rect x="31" y="50" width="26" height="12" rx="6" fill="#E0F2EF" stroke="#007A6E" strokeWidth="1.6" />
          <circle cx="44" cy="56" r="3" fill="#57B809" />

          {/* Cute Rounded Bot Head & Ear Pods */}
          <rect x="17" y="25" width="6" height="13" rx="3" fill="#57B809" stroke="#062756" strokeWidth="2" />
          <rect x="65" y="25" width="6" height="13" rx="3" fill="#57B809" stroke="#062756" strokeWidth="2" />
          <rect x="21" y="18" width="46" height="30" rx="14" fill="#FFFDF8" stroke="#062756" strokeWidth="2.5" />

          {/* Deep Navy Visor Screen */}
          <rect x="27" y="24" width="34" height="18" rx="9" fill="#062756" />

          {/* Expressive Glowing Eyes */}
          {mood === "happy" ? (
            <>
              <path d="M33 34 Q36.5 29.5 40 34" stroke="#C7EE94" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              <path d="M48 34 Q51.5 29.5 55 34" stroke="#C7EE94" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            </>
          ) : mood === "thinking" ? (
            <>
              <circle cx="36.5" cy="33" r="3.1" fill="#C7EE94" />
              <circle cx="51.5" cy="31" r="3.1" fill="#C7EE94" />
            </>
          ) : (
            <g className="fw-pet-blink">
              <circle cx="36.5" cy="33" r="3.4" fill="#C7EE94" />
              <circle cx="51.5" cy="33" r="3.4" fill="#C7EE94" />
              <circle cx="37.7" cy="31.7" r="1.1" fill="#FFFFFF" />
              <circle cx="52.7" cy="31.7" r="1.1" fill="#FFFFFF" />
            </g>
          )}
          {/* Rosy Cheek Dots */}
          <ellipse cx="30" cy="37" rx="2.4" ry="1.4" fill="#FDA4AF" fillOpacity="0.85" />
          <ellipse cx="58" cy="37" rx="2.4" ry="1.4" fill="#FDA4AF" fillOpacity="0.85" />

          {mood === "alert" && (
            <circle cx="67" cy="17" r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
          )}
        </g>
      </svg>
    );
  }

  if (design === "chidiya") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 88 86"
        fill="none"
        aria-hidden="true"
        className={`select-none transition-transform duration-300 ${facingLeft ? "-scale-x-100" : ""}`}
      >
        <ellipse
          cx="44"
          cy="80"
          rx={isCrawling ? 22 : gait === "float" ? 14 : 18}
          ry={isCrawling ? 4 : 3.2}
          fill="#062756"
          fillOpacity={isCrawling ? 0.2 : gait === "float" ? 0.12 : 0.16}
        />
        <g className={bodyAnim}>
          {/* Tail Feathers */}
          <g className="fw-pet-leaf">
            <path d="M22 51 L10 44 L14 55 L10 60 L23 58 Z" fill="#007A6E" stroke="#062756" strokeWidth="2.2" strokeLinejoin="round" />
          </g>

          {/* Tiny Hopping Legs */}
          <g className={isCrawling ? "fw-pet-leg-l" : ""}>
            <path d="M36 65 V74 M36 74 L32 76 M36 74 L39 76" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <g className={isCrawling ? "fw-pet-leg-r" : ""}>
            <path d="M50 65 V74 M50 74 L46 76 M50 74 L53 76" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Plump Cream & Sage Sparrow Body */}
          <ellipse cx="44" cy="46" rx="23" ry="21" fill="#FFFDF8" stroke="#062756" strokeWidth="2.5" />
          <path d="M26 49 C32 62, 56 62, 62 49 C55 56, 33 56, 26 49 Z" fill="#E0F2EF" />

          {/* Leaf Crest on Top */}
          <path
            d="M44 25 C43 18, 49 14, 53 17 C50 22, 46 25, 44 25 Z"
            fill="#57B809"
            stroke="#062756"
            strokeWidth="1.8"
          />

          {/* Fluttering Wing */}
          <g className={isCrawling ? "fw-pet-arm-crawl" : ""}>
            <ellipse
              cx="34"
              cy="48"
              rx="11"
              ry="7.5"
              transform="rotate(-12 34 48)"
              fill="#C7EE94"
              stroke="#062756"
              strokeWidth="2.2"
            />
          </g>

          {/* Cute Teal Scarf */}
          <path
            d="M35 42 C42 46, 52 46, 59 41 L57 47 C50 51, 41 51, 34 47 Z"
            fill="#007A6E"
            stroke="#062756"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Expressive Eyes */}
          {mood === "happy" ? (
            <>
              <path d="M40 34 Q43 29.5 46 34" stroke="#062756" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M54 34 Q57 29.5 60 34" stroke="#062756" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <g className="fw-pet-blink">
              <circle cx="43" cy="34" r="3.2" fill="#062756" />
              <circle cx="57" cy="34" r="3.2" fill="#062756" />
              <circle cx="44.2" cy="32.7" r="1.1" fill="#FFFFFF" />
              <circle cx="58.2" cy="32.7" r="1.1" fill="#FFFFFF" />
            </g>
          )}

          {/* Rosy Cheeks & Golden Beak */}
          <ellipse cx="38" cy="39" rx="2.6" ry="1.6" fill="#FFE4E6" />
          <ellipse cx="62" cy="39" rx="2.6" ry="1.6" fill="#FFE4E6" />
          <path d="M48 37 L54 39.5 L48 42 Z" fill="#F59E0B" stroke="#062756" strokeWidth="1.9" strokeLinejoin="round" />

          {mood === "alert" && (
            <circle cx="67" cy="19" r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
          )}
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 86"
      fill="none"
      aria-hidden="true"
      className={`select-none transition-transform duration-300 ${facingLeft ? "-scale-x-100" : ""}`}
    >
      {/* Ground soft shadow (wider & closer while crawling/trotting along the ground) */}
      <ellipse
        cx="44"
        cy="80"
        rx={isCrawling ? 26 : gait === "float" ? 16 : 22}
        ry={isCrawling ? 4.4 : 3.5}
        fill="#062756"
        fillOpacity={isCrawling ? 0.22 : gait === "float" ? 0.12 : 0.16}
      />

      <g className={bodyAnim}>
        {/* Wagging Calf Tail (with leaf-green tail tuft!) */}
        <g className="fw-pet-leaf">
          <path
            d="M19 52 C11 50, 9 43, 13 38"
            stroke="#062756"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="13"
            cy="37"
            rx="3.6"
            ry="4.8"
            transform="rotate(-22 13 37)"
            fill="#57B809"
            stroke="#062756"
            strokeWidth="2"
          />
        </g>

        {/* Back & Front Trotting Legs + Hooves (crawling stride animation) */}
        <g className={isCrawling ? "fw-pet-leg-r" : ""}>
          <rect x="23" y="61" width="9" height="14" rx="4.5" fill="#FFFDF8" stroke="#062756" strokeWidth="2.3" />
          <path d="M23.5 70.5 H31.5 V72.5 C31.5 74.2 30 75.2 27.5 75.2 C25 75.2 23.5 74.2 23.5 72.5 Z" fill="#062756" />
        </g>
        <g className={isCrawling ? "fw-pet-leg-l" : ""}>
          <rect x="46" y="61" width="9" height="14" rx="4.5" fill="#FFFDF8" stroke="#062756" strokeWidth="2.3" />
          <path d="M46.5 70.5 H54.5 V72.5 C54.5 74.2 53 75.2 50.5 75.2 C48 75.2 46.5 74.2 46.5 72.5 Z" fill="#062756" />
        </g>

        {/* Plump Cream-White Calf Body */}
        <rect
          x="19"
          y="42"
          width="43"
          height="26"
          rx="13"
          fill="#FFFDF8"
          stroke="#062756"
          strokeWidth="2.5"
        />
        {/* Gentle Village Patch on Flank */}
        <ellipse cx="29" cy="54" rx="6.5" ry="5" fill="#DCEFE6" />
        <circle cx="33" cy="59" r="2.6" fill="#C7EE94" />

        {/* Foreground Alternating Legs */}
        <g className={isCrawling ? "fw-pet-leg-l" : ""}>
          <rect x="28" y="62" width="9.5" height="14" rx="4.6" fill="#FFFDF8" stroke="#062756" strokeWidth="2.3" />
          <path d="M28.5 71.5 H37 V73.5 C37 75.2 35.2 76.2 32.8 76.2 C30.3 76.2 28.5 75.2 28.5 73.5 Z" fill="#062756" />
        </g>
        <g className={isCrawling ? "fw-pet-leg-r" : ""}>
          <rect x="52" y="62" width="9.5" height="14" rx="4.6" fill="#FFFDF8" stroke="#062756" strokeWidth="2.3" />
          <path d="M52.5 71.5 H61 V73.5 C61 75.2 59.2 76.2 56.8 76.2 C54.3 76.2 52.5 75.2 52.5 73.5 Z" fill="#062756" />
        </g>

        {/* Traditional Teal & Leaf-Green Village Scarf (Gamcha) around Neck */}
        <path
          d="M36 44 C43 49, 55 49, 63 44 L61 52 C53 56, 42 56, 35 51 Z"
          fill="#007A6E"
          stroke="#062756"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Fluttering Scarf Tail */}
        <g className="fw-pet-arm-crawl">
          <path
            d="M39 51 L33 59 L40 60 L44 52 Z"
            fill="#57B809"
            stroke="#062756"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
        {/* Golden Brass Ghungroo Bell */}
        <circle cx="53.5" cy="54.5" r="4.2" fill="#F59E0B" stroke="#062756" strokeWidth="2" />
        <circle cx="52.3" cy="53.5" r="1.1" fill="#FEF3C7" />

        {/* Floppy Ears (Left & Right) */}
        <ellipse
          cx="32"
          cy="24"
          rx="9"
          ry="5"
          transform="rotate(-24 32 24)"
          fill="#FFFDF8"
          stroke="#062756"
          strokeWidth="2.3"
        />
        <ellipse
          cx="32"
          cy="24.5"
          rx="5.2"
          ry="2.6"
          transform="rotate(-24 32 24.5)"
          fill="#FBCFE8"
        />
        <ellipse
          cx="70"
          cy="24"
          rx="9"
          ry="5"
          transform="rotate(24 70 24)"
          fill="#FFFDF8"
          stroke="#062756"
          strokeWidth="2.3"
        />
        <ellipse
          cx="70"
          cy="24.5"
          rx="5.2"
          ry="2.6"
          transform="rotate(24 70 24.5)"
          fill="#FBCFE8"
        />

        {/* Cute Rounded Golden Calf Horns */}
        <path
          d="M40 16 C37 10, 39 7, 43 9 C45 10, 45 14, 44 17 Z"
          fill="#FDE68A"
          stroke="#062756"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M62 16 C65 10, 63 7, 59 9 C57 10, 57 14, 58 17 Z"
          fill="#FDE68A"
          stroke="#062756"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Friendly Rounded Calf Head */}
        <rect
          x="33"
          y="15"
          width="36"
          height="32"
          rx="15"
          fill="#FFFDF8"
          stroke="#062756"
          strokeWidth="2.5"
        />
        {/* Cute Teal Forehead Patch & Tiny Leaf Sprout Tuft */}
        <path
          d="M55 15.5 C63 16, 68 21, 68 28 C62 29, 57 26, 55 15.5 Z"
          fill="#E2F4CE"
        />
        <path
          d="M49 15 C49 11, 53 9, 55 12 C53 14, 50 15, 49 15 Z"
          fill="#57B809"
          stroke="#062756"
          strokeWidth="1.6"
        />

        {/* Big Warm Calf Eyes */}
        {mood === "happy" ? (
          <>
            <path d="M40.5 28 Q43.5 23.5 46.5 28" stroke="#062756" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M55.5 28 Q58.5 23.5 61.5 28" stroke="#062756" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </>
        ) : mood === "thinking" ? (
          <>
            <circle cx="43.5" cy="27" r="3" fill="#062756" />
            <circle cx="58.5" cy="25.5" r="3" fill="#062756" />
            <circle cx="44.5" cy="26" r="1" fill="#FFFFFF" />
            <circle cx="59.5" cy="24.5" r="1" fill="#FFFFFF" />
          </>
        ) : (
          <g className="fw-pet-blink">
            <circle cx="43.5" cy="27" r="3.3" fill="#062756" />
            <circle cx="58.5" cy="27" r="3.3" fill="#062756" />
            <circle cx="44.7" cy="25.7" r="1.2" fill="#FFFFFF" />
            <circle cx="59.7" cy="25.7" r="1.2" fill="#FFFFFF" />
          </g>
        )}

        {/* Warm Rosy Calf Muzzle / Snout & Gentle Smile */}
        <rect
          x="37"
          y="31.5"
          width="28"
          height="14.5"
          rx="7.2"
          fill="#FFE4E6"
          stroke="#062756"
          strokeWidth="2.1"
        />
        <ellipse cx="45" cy="36.5" rx="1.6" ry="2.1" fill="#9D174D" fillOpacity="0.6" />
        <ellipse cx="57" cy="36.5" rx="1.6" ry="2.1" fill="#9D174D" fillOpacity="0.6" />
        <path
          d="M47 41 Q51 44 55 41"
          stroke="#062756"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Alert Sparkle Dot */}
        {mood === "alert" && (
          <circle cx="69" cy="14" r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
        )}
      </g>
    </svg>
  );
}

export function FarmWisePet() {
  const pathname = usePathname();
  const {
    user,
    loadingUser,
    locale,
    selectedVillageCode,
    activeFieldId,
    setActiveFieldId,
  } = useFarmWise();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "updates">("chat");
  const [minimized, setMinimized] = useState(false);
  const [roamEnabled, setRoamEnabled] = useState(true);
  const [design, setDesign] = useState<PetDesign>("moti");
  const [mood, setMood] = useState<PetMood>("idle");
  const [gait, setGait] = useState<PetGait>("rest");
  const [moveDurationMs, setMoveDurationMs] = useState(2600);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [petChirp, setPetChirp] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("fw_pet_design") as PetDesign | null;
    if (saved === "moti" || saved === "sprout" || saved === "chidiya") {
      setDesign(saved);
    }
  }, []);

  const selectDesign = useCallback((next: PetDesign) => {
    setDesign(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("fw_pet_design", next);
    }
  }, []);

  const activeDesignMeta = PET_DESIGNS.find((d) => d.id === design) ?? PET_DESIGNS[0];

  // Floating/crawling offset relative to fixed bottom-4 right-4 anchor
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const posRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const updatePos = useCallback((next: { x: number; y: number }) => {
    if (Math.abs(next.x - posRef.current.x) > 1) {
      setFacingLeft(next.x <= posRef.current.x);
    }
    posRef.current = next;
    setPos(next);
  }, []);
  const [facingLeft, setFacingLeft] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const justDraggedRef = useRef(false);
  const dragOriginRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  // Live farm snapshot / updates state
  const [resolvedFieldId, setResolvedFieldId] = useState<string | null>(null);
  const [fieldSnapshot, setFieldSnapshot] = useState<any>(null);
  const [generalSnapshot, setGeneralSnapshot] = useState<any>(null);
  const [syncingUpdates, setSyncingUpdates] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [bubbleIndex, setBubbleIndex] = useState(0);

  const syncSeqRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerHappy = useCallback((customMsg?: string) => {
    setMood("happy");
    if (customMsg) {
      setPetChirp(customMsg);
      setBubbleDismissed(false);
    }
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => {
      setMood("idle");
      setPetChirp(null);
    }, 2600);
  }, []);

  const fetchPetUpdates = useCallback(async () => {
    if (loadingUser) return;
    const seq = ++syncSeqRef.current;
    setSyncingUpdates(true);
    setFieldSnapshot((prev: any) => (prev?.field?.id && prev.field.id !== activeFieldId ? null : prev));

    try {
      let targetFieldId = activeFieldId;
      if (user && !targetFieldId) {
        const fieldsRes = await fetch("/api/v1/fields", { credentials: "include" });
        if (syncSeqRef.current !== seq) return;
        if (fieldsRes.ok) {
          const d = await fieldsRes.json().catch(() => null);
          const firstId = d?.fields?.[0]?.id ?? null;
          if (firstId) {
            targetFieldId = firstId;
            setActiveFieldId(firstId);
          }
        }
      }

      if (syncSeqRef.current !== seq) return;
      setResolvedFieldId(targetFieldId ?? null);

      if (user && targetFieldId) {
        const res = await fetch(`/api/v1/fields/${encodeURIComponent(targetFieldId)}/dashboard`, {
          credentials: "include",
        });
        if (syncSeqRef.current !== seq) return;
        if (res.ok) {
          const text = await res.text();
          if (syncSeqRef.current !== seq) return;
          const snap = text ? JSON.parse(text) : null;
          if (snap?.field?.id) {
            setFieldSnapshot(snap);
            setLastSyncedAt(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
            return;
          }
        }
      }

      setFieldSnapshot(null);
      const genRes = await fetch(
        `/api/v1/dashboard/general?villageCode=${encodeURIComponent(selectedVillageCode)}`
      );
      if (syncSeqRef.current !== seq) return;
      if (genRes.ok) {
        const gen = await genRes.json().catch(() => null);
        if (syncSeqRef.current === seq && gen) {
          setGeneralSnapshot(gen);
          setLastSyncedAt(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
        }
      }
    } catch {
      // Quietly preserve last known updates
    } finally {
      if (syncSeqRef.current === seq) setSyncingUpdates(false);
    }
  }, [loadingUser, user, activeFieldId, selectedVillageCode, setActiveFieldId]);

  useEffect(() => {
    fetchPetUpdates();
    const onSnapshotSynced = (e: Event) => {
      const snap = (e as CustomEvent).detail;
      if (snap?.field?.id) {
        setResolvedFieldId(snap.field.id);
        setFieldSnapshot(snap);
        setLastSyncedAt(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
      }
    };
    window.addEventListener("fw:snapshot-synced", onSnapshotSynced);
    const timer = setInterval(fetchPetUpdates, 90_000);
    return () => {
      syncSeqRef.current += 1;
      window.removeEventListener("fw:snapshot-synced", onSnapshotSynced);
      clearInterval(timer);
    };
  }, [fetchPetUpdates]);

  const isQuietDockRoute =
    Boolean(pathname?.startsWith("/rentals")) ||
    Boolean(pathname?.startsWith("/bookings")) ||
    Boolean(pathname?.startsWith("/owner"));

  // Crawl along the bottom edge + float smoothly across safe-zone spots
  useEffect(() => {
    if (isQuietDockRoute || !roamEnabled || drawerOpen || minimized || isHovered || dragging) {
      setGait("rest");
      if (isQuietDockRoute) {
        updatePos({ x: 0, y: 0 });
      }
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let phase = 0;

    const runStep = () => {
      const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
      const maxTravelLeft = Math.min(460, Math.max(40, vw - 150));

      // Alternate between crawling along y=0, pausing to look around, and floating higher
      const action = phase % 4;
      phase += 1;

      if (action === 0 || action === 2) {
        // Crawl along the bottom edge with walking legs
        const crawlDur = 2700;
        setMoveDurationMs(crawlDur);
        setGait("crawl");
        const nextX = -Math.round(Math.random() * maxTravelLeft);
        updatePos({ x: nextX, y: 0 });
        timeoutId = setTimeout(() => {
          setGait("rest");
          timeoutId = setTimeout(runStep, 1300);
        }, crawlDur);
      } else if (action === 1) {
        // Float upward gently and drift to a nearby perch
        const floatDur = 3400;
        setMoveDurationMs(floatDur);
        setGait("float");
        const nextX = -Math.round(Math.random() * maxTravelLeft);
        const nextY = -(36 + Math.round(Math.random() * 68));
        updatePos({ x: nextX, y: nextY });
        timeoutId = setTimeout(runStep, floatDur + 900);
      } else {
        // Brief curious pause before crawling back down
        setGait("rest");
        timeoutId = setTimeout(runStep, 1400);
      }
    };

    timeoutId = setTimeout(runStep, 900);
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isQuietDockRoute, roamEnabled, drawerOpen, minimized, isHovered, dragging]);

  // Build grounded live farm update feed from real snapshot values
  const liveUpdates = useMemo<UpdateCardItem[]>(() => {
    const items: UpdateCardItem[] = [];
    const weather = fieldSnapshot?.weather?.data ?? generalSnapshot?.weather ?? null;
    const mandi = fieldSnapshot?.earnings?.mandi ?? generalSnapshot?.mandi ?? null;
    const equipment = fieldSnapshot?.equipment?.items ?? generalSnapshot?.equipment ?? [];
    const villageLabel =
      fieldSnapshot?.field?.villageName ?? generalSnapshot?.village?.nameEn ?? "Maharashtra Pilot";

    if (weather) {
      const temp =
        weather.current?.tempC !== null && weather.current?.tempC !== undefined
          ? `${weather.current.tempC}°C`
          : "Temp unavailable";
      const rainMsg = weather.peakRainWindow?.summaryText ?? "Rain outlook updating";
      const freshTag =
        weather.freshness === "live"
          ? "Live"
          : weather.freshness === "cached"
            ? "Cached"
            : weather.freshness === "unavailable"
              ? "Unavailable"
              : "Demo data";
      items.push({
        id: "weather",
        category: "Weather",
        title: `${villageLabel}: ${temp}`,
        detail: rainMsg,
        meta: `${weather.source ?? "Weather"} · ${freshTag}`,
        href: "/dashboard",
        tone: "teal",
      });
    }

    if (fieldSnapshot?.prioritisedNextStep) {
      const step = fieldSnapshot.prioritisedNextStep;
      items.push({
        id: "next_step",
        category: "Next step",
        title: step.title,
        detail: step.question,
        meta: fieldSnapshot.field?.name ?? "Active field",
        href: step.ctaHref || "/dashboard",
        tone: "navy",
      });
    }

    if (fieldSnapshot?.soil) {
      const soil = fieldSnapshot.soil;
      items.push({
        id: "soil",
        category: "Soil",
        title: soil.confirmedReading
          ? `Lab pH: ${soil.confirmedReading.value}`
          : soil.mapEstimate?.value !== null && soil.mapEstimate?.value !== undefined
            ? `Map pH estimate: ${soil.mapEstimate.value}`
            : "Soil pH unknown",
        detail: soil.confirmedReading
          ? `Tested ${soil.reportedTestDate ?? "on file"} (${soil.confirmedReading.sourceName})`
          : "250 m map estimate — add a Soil Health Card reading to upgrade crop certainty.",
        href: "/farm",
        meta: soil.confirmedReading ? "Verified test" : "Needs lab test",
        tone: "amber",
      });
    }

    if (fieldSnapshot?.crops?.items?.length > 0) {
      const top = fieldSnapshot.crops.items[0];
      items.push({
        id: "crops",
        category: "Crops",
        title: `${top.cropName?.en ?? top.cropId}: ${top.status.replace(/_/g, " ").toLowerCase()}`,
        detail: top.primaryReason,
        meta: `${fieldSnapshot.crops.items.length} evaluated crops`,
        href: "/compare",
        tone: "leaf",
      });
    }

    if (fieldSnapshot?.earnings?.plan) {
      const plan = fieldSnapshot.earnings.plan;
      items.push({
        id: "budget",
        category: "Budget",
        title: `${plan.isLoss ? "Projected loss" : "Expected net"}: ${plan.isLoss ? "-" : "+"}${formatINR(Math.abs(plan.projectedNetPaise))}`,
        detail: `Saved costs ${formatINR(plan.totalCostPaise)}${plan.breakEvenPerQuintalPaise ? ` · Break-even ${formatINR(plan.breakEvenPerQuintalPaise)}/qtl` : ""}`,
        meta: plan.name,
        href: "/budget",
        tone: plan.isLoss ? "amber" : "leaf",
      });
    } else if (mandi?.observations?.[0]) {
      const obs = mandi.observations[0];
      items.push({
        id: "mandi",
        category: "Mandi quote",
        title: `${obs.commodity}: ${formatINR(obs.modalPricePaise)}/${obs.unit}`,
        detail: `${obs.market} · Arrival ${obs.arrivalDate}`,
        meta: obs.isHistorical ? "Historical" : "Dated quote",
        href: "/budget",
        tone: "navy",
      });
    }

    if (equipment?.length > 0) {
      const topEq = equipment[0];
      items.push({
        id: "rentals",
        category: "Equipment",
        title: `${topEq.title} (${formatINR(topEq.totalPaise)}/${topEq.unitLabel})`,
        detail: topEq.savingPct > 0 ? `Save ${topEq.savingPct}% (${formatINR(topEq.savingPaise)}) vs local median` : topEq.villageName,
        meta: topEq.sameVillage ? "In your village" : topEq.villageName,
        href: "/rentals",
        tone: "leaf",
      });
    }

    return items;
  }, [fieldSnapshot, generalSnapshot]);

  // Rotate proactive speech bubble every ~11s
  const speechMessages = useMemo(() => {
    const msgs: Array<{ id: string; text: string; targetTab: "chat" | "updates" }> = [];
    msgs.push({
      id: "invite_hi",
      text:
        locale === "mr-IN"
          ? "शेतीबद्दल काहीही विचारा — हवामान, पिके किंवा भाडे!"
          : locale === "hi-IN"
            ? "खेती से जुड़ा कोई भी सवाल पूछें — बारिश, फसल या किराया!"
            : "Tap me to chat in Hinglish, Hindi, Marathi or check live farm updates!",
      targetTab: "chat",
    });
    for (const u of liveUpdates.slice(0, 3)) {
      msgs.push({ id: u.id, text: `${u.title} — ${u.detail}`, targetTab: "updates" });
    }
    return msgs;
  }, [liveUpdates, locale]);

  useEffect(() => {
    setBubbleIndex(0);
  }, [locale]);

  useEffect(() => {
    if (drawerOpen || minimized || speechMessages.length <= 1) return;
    const id = setInterval(() => {
      setBubbleIndex((i) => (i + 1) % speechMessages.length);
    }, 11000);
    return () => clearInterval(id);
  }, [drawerOpen, minimized, speechMessages.length]);

  // Hide pet on admin / reviewer consoles so staff telemetry stays uncluttered
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/review")) {
    return null;
  }

  const activeBubble = petChirp
    ? { id: "chirp", text: petChirp, targetTab: "chat" as const }
    : speechMessages[bubbleIndex % Math.max(1, speechMessages.length)];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, input, select")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOriginRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: pos.x,
      startY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragOriginRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startClientX;
    const dy = e.clientY - d.startClientY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      d.moved = true;
    }
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const clampedX = Math.min(0, Math.max(-(vw - 120), d.startX + dx));
    const clampedY = Math.min(0, Math.max(-(vh - 180), d.startY + dy));
    if (Math.abs(dx) > 2) setFacingLeft(dx < 0);
    posRef.current = { x: clampedX, y: clampedY };
    setPos({ x: clampedX, y: clampedY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragOriginRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const wasDrag = d.moved;
    dragOriginRef.current = null;
    setDragging(false);
    if (wasDrag) {
      justDraggedRef.current = true;
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 150);
    }
  };

  const handleOpenPetDrawer = () => {
    if (justDraggedRef.current) return;
    triggerHappy();
    setDrawerOpen(true);
  };

  const activeFieldObj = fieldSnapshot?.field ?? null;
  const activeVillageName =
    activeFieldObj?.villageName ?? generalSnapshot?.village?.nameEn ?? "Maharashtra Pilot";

  if ((minimized || isQuietDockRoute) && !drawerOpen) {
    return (
      <div className="fixed bottom-3 right-3 z-40">
        <button
          type="button"
          onClick={() => {
            setMinimized(false);
            if (isQuietDockRoute) {
              setDrawerOpen(true);
            } else {
              triggerHappy("Moo-hello! Need a field update?");
            }
          }}
          aria-label="Wake up Moti AI Pet"
          className="h-10 px-3.5 rounded-full bg-white/95 backdrop-blur-xs border border-[#C7EE94] shadow-md flex items-center gap-2 text-[13px] font-semibold text-[#062756] hover:bg-[#ECFAD9] cursor-pointer transition-colors"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#57B809] animate-pulse" />
          <span>Moti Buddy</span>
          {liveUpdates.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#062756] text-white text-[10px] font-bold">
              {liveUpdates.length}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Floating / Roaming Pet Buddy */}
      {!drawerOpen && (
        <div
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
            transition: dragging
              ? "none"
              : gait === "crawl"
                ? `transform ${moveDurationMs}ms linear`
                : `transform ${moveDurationMs}ms cubic-bezier(0.37, 0, 0.63, 1)`,
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="fixed bottom-4 right-4 sm:right-6 z-40 flex flex-col items-end gap-2 select-none pointer-events-none"
        >
          {/* Proactive Cute Speech Bubble */}
          {!isQuietDockRoute && !bubbleDismissed && activeBubble && (
            <div className="pointer-events-auto max-w-[235px] sm:max-w-[265px] rounded-2xl rounded-br-md bg-white/95 backdrop-blur-xs border border-[#DCE7E1] shadow-[0_12px_28px_-10px_rgba(6,39,86,0.22)] px-3 py-2.5 text-[12px] text-[#062756]">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(activeBubble.targetTab);
                    setDrawerOpen(true);
                  }}
                  className="text-left leading-snug hover:text-[#007A6E] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#007A6E] mr-1.5">
                    <Sparkles className="w-3 h-3 text-[#57B809]" />
                    Moti
                  </span>
                  <span className="font-medium text-[#062756] line-clamp-2">{activeBubble.text}</span>
                </button>
                <button
                  type="button"
                  aria-label="Hide pet bubble"
                  onClick={() => setBubbleDismissed(true)}
                  className="text-[#5C728A] hover:text-[#062756] p-0.5 shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Cute Mascot Interactive Wrapper */}
          <div className="pointer-events-auto relative flex items-center gap-1.5">
            {/* Hover Quick Action Pills */}
            <div
              className={`flex items-center gap-1 bg-white/95 border border-[#DCE7E1] rounded-full px-1.5 py-1 shadow-md transition-opacity duration-200 ${
                isHovered ? "opacity-100" : "opacity-0 sm:pointer-events-none"
              } hidden sm:flex`}
            >
              <button
                type="button"
                title={`Pat ${activeDesignMeta.name}`}
                aria-label={`Pat ${activeDesignMeta.name}`}
                onClick={() => triggerHappy(activeDesignMeta.patLine)}
                className="w-7 h-7 rounded-full hover:bg-[#ECFAD9] text-[#57B809] flex items-center justify-center cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title={roamEnabled ? "Park pet" : "Let pet roam"}
                aria-label={roamEnabled ? "Park pet" : "Let pet roam"}
                onClick={() => setRoamEnabled((r) => !r)}
                className="w-7 h-7 rounded-full hover:bg-[#E0F2EF] text-[#007A6E] flex items-center justify-center cursor-pointer"
              >
                {roamEnabled ? <Pause className="w-3.5 h-3.5" /> : <Footprints className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                title="Minimize pet"
                aria-label="Minimize pet"
                onClick={() => setMinimized(true)}
                className="w-7 h-7 rounded-full hover:bg-[#F4F8F6] text-[#5C728A] flex items-center justify-center cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Draggable / Clickable Pet Sprite */}
            <div
              role="button"
              tabIndex={0}
              aria-label={`Open ${activeDesignMeta.name} Farm AI Pet and live updates`}
              onClick={handleOpenPetDrawer}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenPetDrawer();
                }
              }}
              className={`relative rounded-2xl p-1 cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007A6E] transition-transform ${
                isHovered ? "scale-105" : ""
              }`}
            >
              <PetMascotSvg mood={mood} gait={gait} facingLeft={facingLeft} design={design} size={78} />
              {liveUpdates.length > 0 && (
                <span className="absolute -top-0.5 right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#062756] text-white border-2 border-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {liveUpdates.length}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Pet AI Chat + Live Updates Window */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${activeDesignMeta.name} AI Farm Buddy`}
          style={{ backgroundColor: "#FFFFFF" }}
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[400px] h-[min(82dvh,600px)] z-50 rounded-2xl bg-white border border-[#DCE7E1] shadow-[0_24px_54px_-16px_rgba(6,39,86,0.3)] flex flex-col overflow-hidden"
        >
          {/* Logo Accent Stripe */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809] shrink-0" />

          {/* Cute Pet Header */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#F8FCF9] via-white to-[#ECFAD9]/60 border-b border-[#DCE7E1] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => triggerHappy(activeDesignMeta.patLine)}
                aria-label={`Pat ${activeDesignMeta.name}`}
                className="shrink-0 cursor-pointer"
              >
                <PetMascotSvg mood={mood} design={design} size={46} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[15px] font-bold text-[#062756] leading-tight">
                    {activeDesignMeta.name} · Farm Buddy
                  </h2>
                  {(() => {
                    const isDemo = Boolean(fieldSnapshot?.isDemoEnvironment || generalSnapshot?.isDemoEnvironment);
                    const wxFresh = fieldSnapshot?.weather?.metadata?.freshness ?? generalSnapshot?.weather?.freshness;
                    const badgeText =
                      wxFresh === "unavailable"
                        ? "Data Unavailable"
                        : wxFresh === "cached"
                          ? "Cached Weather"
                          : isDemo
                            ? "Demo Mode"
                            : "Live Weather";
                    const badgeClass =
                      wxFresh === "unavailable"
                        ? "bg-[#FEE2E2] text-[#B91C1C]"
                        : isDemo || wxFresh === "cached"
                          ? "bg-[#FEF3C7] text-[#92400E]"
                          : "bg-[#ECFAD9] text-[#15803D]";
                    return (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}`}>
                        {badgeText}
                      </span>
                    );
                  })()}
                </div>
                <p className="text-[11px] text-[#007A6E] font-medium truncate">
                  {activeFieldObj ? `${activeFieldObj.name} · ${activeVillageName}` : activeVillageName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={fetchPetUpdates}
                disabled={syncingUpdates}
                title="Refresh farm updates"
                aria-label="Refresh farm updates"
                className="w-8 h-8 rounded-lg bg-white border border-[#DCE7E1] text-[#062756] hover:bg-[#E0F2EF] flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingUpdates ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setRoamEnabled((r) => !r)}
                title={roamEnabled ? "Park pet in corner" : "Let pet float & roam"}
                aria-label={roamEnabled ? "Park pet in corner" : "Let pet float & roam"}
                className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                  roamEnabled
                    ? "bg-[#ECFAD9] border-[#C7EE94] text-[#4EA808]"
                    : "bg-white border-[#DCE7E1] text-[#5C728A]"
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Close Moti AI Farm Buddy"
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 rounded-lg bg-white border border-[#DCE7E1] text-[#062756] hover:bg-[#F4F8F6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Companion Design Switcher */}
          <div className="px-3 py-1.5 bg-white border-b border-[#DCE7E1] flex items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] font-medium text-[#5C728A] shrink-0">Buddy look</span>
            <div className="flex items-center gap-1">
              {PET_DESIGNS.map((opt) => {
                const active = design === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      selectDesign(opt.id);
                      triggerHappy(opt.patLine);
                    }}
                    className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#E0F2EF] text-[#007A6E] border border-[#007A6E]/30"
                        : "bg-[#F4F8F6] text-[#5C728A] hover:text-[#062756]"
                    }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Tabs: Chat vs Updates Everything */}
          <div className="px-3 py-2 bg-[#F4F8F6] border-b border-[#DCE7E1] grid grid-cols-2 gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("chat")}
              className={`h-8 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "chat"
                  ? "bg-[#062756] text-white shadow-xs"
                  : "bg-white text-[#334E68] border border-[#DCE7E1] hover:text-[#062756]"
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Chat with {activeDesignMeta.name}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("updates")}
              className={`h-8 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "updates"
                  ? "bg-[#007A6E] text-white shadow-xs"
                  : "bg-white text-[#334E68] border border-[#DCE7E1] hover:text-[#062756]"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Farm Updates ({liveUpdates.length})</span>
            </button>
          </div>

          {/* Body Content */}
          {activeTab === "chat" ? (
            <div className="flex-1 min-h-0 flex flex-col">
              {/* Compact 1-line Weather & Next Step ticker above chat */}
              {liveUpdates.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("updates")}
                  className="px-3.5 py-2 bg-[#ECFAD9]/55 border-b border-[#DCE7E1] text-left flex items-center justify-between gap-2 text-[11px] hover:bg-[#ECFAD9] transition-colors shrink-0 cursor-pointer"
                >
                  <span className="truncate font-medium text-[#062756]">
                    <strong className="text-[#007A6E]">Latest:</strong> {liveUpdates[0].title} · {liveUpdates[0].detail}
                  </span>
                  <span className="text-[#007A6E] font-bold shrink-0">See all</span>
                </button>
              )}

              <div className="flex-1 min-h-0">
                <AskFarmWisePanel
                  variant="pet_drawer"
                  fieldId={resolvedFieldId}
                  fieldName={activeFieldObj?.name}
                  villageName={activeVillageName}
                  dashboardVersion={fieldSnapshot?.dashboardVersion}
                  onDashboardRefreshed={(refreshed) => {
                    if (refreshed?.field?.id) setFieldSnapshot(refreshed);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8FCF9]">
              <div className="flex items-center justify-between text-[11px] text-[#5C728A]">
                <span>
                  Synced {lastSyncedAt ?? "just now"} ·{" "}
                  {fieldSnapshot?.isDemoEnvironment || generalSnapshot?.isDemoEnvironment ? "Demo data active" : "Live"}
                </span>
                <button
                  type="button"
                  onClick={() => triggerHappy(activeDesignMeta.patLine)}
                  className="text-[#007A6E] font-semibold hover:underline cursor-pointer"
                >
                  Pat {activeDesignMeta.name} ♥
                </button>
              </div>

              {liveUpdates.length === 0 ? (
                <div className="rounded-xl bg-white border border-[#DCE7E1] p-4 text-[13px] text-[#334E68]">
                  Loading local weather, soil, crop and rental updates...
                </div>
              ) : (
                liveUpdates.map((item) => {
                  const Icon =
                    item.id === "weather"
                      ? CloudRain
                      : item.id === "soil"
                        ? FlaskConical
                        : item.id === "crops"
                          ? Sprout
                          : item.id === "rentals"
                            ? Tractor
                            : IndianRupee;
                  const badgeBg =
                    item.tone === "leaf"
                      ? "bg-[#ECFAD9] text-[#4EA808]"
                      : item.tone === "teal"
                        ? "bg-[#E0F2EF] text-[#007A6E]"
                        : item.tone === "amber"
                          ? "bg-[#FEF3C7] text-[#D97706]"
                          : "bg-[#E6ECF5] text-[#062756]";
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-xl bg-white border border-[#DCE7E1] hover:border-[#007A6E] p-3 transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${badgeBg}`}>
                          <Icon className="w-3 h-3" />
                          <span>{item.category}</span>
                        </span>
                        <span className="text-[10px] text-[#5C728A]">{item.meta}</span>
                      </div>
                      <p className="text-[13px] font-bold text-[#062756] leading-snug">{item.title}</p>
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[#334E68]">
                        <span className="line-clamp-2">{item.detail}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
                      </div>
                    </Link>
                  );
                })
              )}

              {(!user || !resolvedFieldId) && (
                <div className="rounded-xl bg-[#E6ECF5]/60 border border-[#C7D7EA] p-3 text-[12px] text-[#062756] space-y-2">
                  <p className="font-semibold">
                    {!user ? "Sign in so Sprout tracks your exact plot" : "Add your first field to unlock soil & crop updates"}
                  </p>
                  <Link
                    href={!user ? "/login?next=/farm" : "/farm?setup=1"}
                    onClick={() => setDrawerOpen(false)}
                    className="h-8 px-3 rounded-lg bg-[#062756] text-white text-[12px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>{!user ? "Sign in" : "Choose your field"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
