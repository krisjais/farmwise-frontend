"use client";

import React from "react";

export interface ChapterMeta {
  id: string;
  num: string;
  title: string;
  stage: "Seed" | "Roots" | "Sprout" | "Plant" | "Harvest";
}

export const FARMWISE_CHAPTERS: ChapterMeta[] = [
  { id: "chapter-01", num: "01", title: "Living Farmland", stage: "Seed" },
  { id: "chapter-02", num: "02", title: "Beneath the Surface", stage: "Roots" },
  { id: "chapter-03", num: "03", title: "Location Intelligence", stage: "Roots" },
  { id: "chapter-04", num: "04", title: "Crop Match Engine", stage: "Sprout" },
  { id: "chapter-05", num: "05", title: "Farmwise AI", stage: "Sprout" },
  { id: "chapter-06", num: "06", title: "Shared Resources", stage: "Plant" },
  { id: "chapter-07", num: "07", title: "Farmwise Ecosystem", stage: "Plant" },
  { id: "chapter-08", num: "08", title: "Next Harvest", stage: "Harvest" },
];

const STAGES: Array<ChapterMeta["stage"]> = ["Seed", "Roots", "Sprout", "Plant", "Harvest"];

export function GrowthJourneyNav({ activeIndex }: { activeIndex: number }) {
  const active = FARMWISE_CHAPTERS[activeIndex] ?? FARMWISE_CHAPTERS[0];
  const activeStageIdx = STAGES.indexOf(active.stage);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside
      aria-label="FarmWise growth journey chapter navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[95vw]"
    >
      <div className="rounded-full bg-[#10251C]/90 backdrop-blur-md border border-[#BCEB68]/25 px-3.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.35)] flex items-center gap-3 text-[#F5F3E8]">
        {/* Stage Evolution Pill */}
        <div className="flex items-center gap-1.5 pr-2 border-r border-white/15">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {activeStageIdx === 0 && <ellipse cx="12" cy="14" rx="4" ry="5" fill="#D7B76B" />}
            {activeStageIdx === 1 && (
              <path d="M12 6 V14 M12 14 C10 17 8 19 6 20 M12 14 C14 17 16 19 18 20" stroke="#896044" strokeWidth="2" strokeLinecap="round" />
            )}
            {activeStageIdx === 2 && (
              <path d="M12 19 V10 M12 11 C12 7 17 6 18 9 C16 11 13 11 12 11 Z" stroke="#BCEB68" strokeWidth="2" fill="#BCEB68" fillOpacity="0.4" strokeLinecap="round" />
            )}
            {activeStageIdx === 3 && (
              <path d="M12 20 V7 M12 13 C8 12 6 9 8 7 C10 8 11 11 12 13 Z M12 10 C16 9 18 6 16 4 C14 5 13 8 12 10 Z" stroke="#BCEB68" strokeWidth="2" fill="#BCEB68" fillOpacity="0.5" strokeLinecap="round" />
            )}
            {activeStageIdx === 4 && (
              <path d="M12 20 V5 M8 9 L12 5 L16 9 M8 14 L12 10 L16 14" stroke="#D7B76B" strokeWidth="2.2" strokeLinecap="round" />
            )}
          </svg>
          <span className="font-mono text-[11px] font-semibold text-[#BCEB68] whitespace-nowrap">
            {active.stage}
          </span>
        </div>

        {/* Direct Chapter Dots */}
        <div className="flex items-center gap-1">
          {FARMWISE_CHAPTERS.map((ch, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                title={`Chapter ${ch.num}: ${ch.title}`}
                aria-label={`Jump to Chapter ${ch.num}: ${ch.title}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isCurrent ? "w-6 bg-[#BCEB68]" : "w-2.5 bg-white/25 hover:bg-white/55"
                }`}
              />
            );
          })}
        </div>

        <span className="hidden sm:inline font-mono text-[11px] text-[#F5F3E8]/85 whitespace-nowrap pl-1">
          {active.num} · {active.title}
        </span>
      </div>
    </aside>
  );
}
