"use client";

import React from "react";

interface CropGrowthModelProps {
  cropId: string;
  growthStage: number; // 0: Seedling, 1: Vegetative, 2: Flowering, 3: Mature
}

export function CropGrowthModel({ cropId, growthStage }: CropGrowthModelProps) {
  const stemHeight = 28 + growthStage * 22;
  const rootDepth = 16 + growthStage * 12;
  const leafCount = 2 + growthStage * 2;

  const palette =
    cropId === "rice"
      ? { stem: "#79b94f", leaf: "#BCEB68", fruit: "#D7B76B", label: "Indrayani Paddy" }
      : cropId === "onion"
        ? { stem: "#4f9b4c", leaf: "#8de05b", fruit: "#b85d6f", label: "Bhima Super Onion" }
        : { stem: "#4f8d42", leaf: "#BCEB68", fruit: "#D7B76B", label: "Soybean JS-335" };

  return (
    <div className="rounded-xl bg-[#10251C]/90 border border-white/10 p-4 flex flex-col items-center gap-2">
      <div className="w-full flex items-center justify-between text-[11px] font-mono text-[#F5F3E8]/70">
        <span>{palette.label}</span>
        <span>Stage {growthStage + 1}/4</span>
      </div>

      <svg
        viewBox="0 0 220 155"
        className="w-full max-w-[240px] h-[145px]"
        role="img"
        aria-label={`${palette.label} growth stage visualization`}
      >
        {/* Soil Surface & Underground Horizon */}
        <rect x="10" y="102" width="200" height="44" rx="8" fill="#2c1f16" />
        <line x1="10" y1="102" x2="210" y2="102" stroke="#896044" strokeWidth="2" />

        {/* Developing Roots Beneath Soil */}
        <g stroke="#d7b76b" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.85">
          <path d={`M110 102 Q110 ${102 + rootDepth * 0.6} 110 ${102 + rootDepth}`} />
          {growthStage >= 1 && (
            <>
              <path d={`M110 108 Q96 ${112 + rootDepth * 0.4} ${86 - growthStage * 4} ${116 + rootDepth * 0.65}`} />
              <path d={`M110 108 Q124 ${112 + rootDepth * 0.4} ${134 + growthStage * 4} ${116 + rootDepth * 0.65}`} />
            </>
          )}
          {growthStage >= 2 && (
            <>
              <path d="M100 120 Q88 128 76 135" />
              <path d="M120 120 Q132 128 144 135" />
            </>
          )}
        </g>

        {/* Onion Bulb Formation */}
        {cropId === "onion" && growthStage >= 1 && (
          <ellipse
            cx="110"
            cy="106"
            rx={6 + growthStage * 4}
            ry={5 + growthStage * 3}
            fill={palette.fruit}
            opacity="0.92"
          />
        )}

        {/* Crop-Specific Above-Ground Stem & Canopy */}
        {cropId === "rice" ? (
          // Tillering paddy culms + golden panicles at Flowering/Mature
          <g stroke={palette.stem} strokeWidth="2.4" fill="none" strokeLinecap="round">
            {[-14, -5, 5, 14].slice(0, Math.min(4, growthStage + 2)).map((dx, i) => (
              <g key={i}>
                <path
                  d={`M110 102 Q${110 + dx * 0.7} ${102 - stemHeight * 0.5} ${110 + dx * 1.4} ${
                    102 - stemHeight + Math.abs(dx) * 0.4
                  }`}
                />
                {growthStage >= 2 && (
                  <ellipse
                    cx={110 + dx * 1.45}
                    cy={102 - stemHeight + Math.abs(dx) * 0.4}
                    rx={growthStage === 3 ? 4.2 : 2.8}
                    ry={7}
                    fill={palette.fruit}
                    stroke="none"
                  />
                )}
              </g>
            ))}
          </g>
        ) : (
          <g>
            <path
              d={`M110 102 L110 ${102 - stemHeight}`}
              stroke={palette.stem}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {Array.from({ length: leafCount }).map((_, idx) => {
              const side = idx % 2 === 0 ? -1 : 1;
              const y = 92 - idx * (stemHeight / (leafCount + 1));
              const spread = cropId === "onion" ? 12 : 20 + growthStage * 3;
              return (
                <path
                  key={idx}
                  d={`M110 ${y} Q${110 + side * spread} ${y - 10} ${110 + side * (spread + 6)} ${y - 2}`}
                  stroke={palette.leaf}
                  strokeWidth={cropId === "onion" ? 2.5 : 5}
                  fill="none"
                  strokeLinecap="round"
                />
              );
            })}
            {cropId === "soybean" && growthStage >= 2 && (
              <>
                <circle cx="96" cy={102 - stemHeight * 0.65} r={growthStage === 3 ? 4.2 : 3} fill={palette.fruit} />
                <circle cx="124" cy={102 - stemHeight * 0.75} r={growthStage === 3 ? 4.2 : 3} fill={palette.fruit} />
                <circle cx="105" cy={102 - stemHeight * 0.88} r={growthStage === 3 ? 4.2 : 3} fill={palette.fruit} />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
