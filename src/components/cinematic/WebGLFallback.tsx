"use client";

import React from "react";

interface WebGLFallbackProps {
  activeChapterIdx: number;
  reason?: "unsupported" | "reduced-motion" | "context-lost";
}

const CHAPTER_BACKDROPS = [
  "/images/chapter1-island.jpg",
  "/images/chapter2-soil.jpg",
  "/images/chapter3-aerial.jpg",
  "/images/chapter1-island.jpg",
  "/images/chapter2-soil.jpg",
  "/images/chapter3-aerial.jpg",
  "/images/chapter3-aerial.jpg",
  "/images/chapter8-sunrise.jpg",
];

export function WebGLFallback({ activeChapterIdx, reason = "unsupported" }: WebGLFallbackProps) {
  const src = CHAPTER_BACKDROPS[activeChapterIdx] ?? CHAPTER_BACKDROPS[0];

  return (
    <div
      aria-hidden="true"
      data-webgl-fallback={reason}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#10251C]"
    >
      <img
        src={src}
        alt=""
        className="w-full h-full object-cover opacity-55 transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#10251C]/50 via-[#10251C]/35 to-[#10251C]/85" />
    </div>
  );
}
