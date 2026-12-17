"use client";

import { useEffect, useState } from "react";

export type QualityTier = "high" | "medium" | "low";

export interface PerformanceProfile {
  webglSupported: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  tier: QualityTier;
  dpr: [number, number];
  particleCount: number;
  cropInstanceCount: number;
  shadowsEnabled: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function usePerformanceProfile(): PerformanceProfile {
  const [profile, setProfile] = useState<PerformanceProfile>({
    webglSupported: true,
    reducedMotion: false,
    isMobile: false,
    tier: "high",
    dpr: [1, 1.75],
    particleCount: 220,
    cropInstanceCount: 420,
    shadowsEnabled: true,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const webglSupported = detectWebGL();

    let tier: QualityTier = "high";
    if (reducedMotion || !webglSupported) {
      tier = "low";
    } else if (isMobile || cores <= 4) {
      tier = "medium";
    }

    setProfile({
      webglSupported,
      reducedMotion,
      isMobile,
      tier,
      dpr: tier === "high" ? [1, 1.75] : tier === "medium" ? [1, 1.25] : [1, 1],
      particleCount: tier === "high" ? 220 : tier === "medium" ? 110 : 0,
      cropInstanceCount: tier === "high" ? 420 : tier === "medium" ? 200 : 80,
      shadowsEnabled: tier === "high",
    });
  }, []);

  return profile;
}
