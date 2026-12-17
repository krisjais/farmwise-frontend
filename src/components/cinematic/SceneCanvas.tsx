"use client";

import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { AtmosphericEnvironment } from "./AtmosphericEnvironment";
import { CameraRig } from "./CameraRig";
import { FarmlandIsland } from "./FarmlandIsland";
import { SoilCrossSection } from "./SoilCrossSection";
import { TerrainScanner } from "./TerrainScanner";
import { HarvestEnvironment } from "./HarvestEnvironment";
import { WebGLFallback } from "./WebGLFallback";
import type { PerformanceProfile } from "./PerformanceManager";
import type { ScrollState } from "./ScrollController";

interface SceneCanvasProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  activeChapterIdx: number;
  profile: PerformanceProfile;
}

export function SceneCanvas({ scrollStateRef, activeChapterIdx, profile }: SceneCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  if (!profile.webglSupported || profile.reducedMotion || contextLost) {
    return (
      <WebGLFallback
        activeChapterIdx={activeChapterIdx}
        reason={
          contextLost ? "context-lost" : profile.reducedMotion ? "reduced-motion" : "unsupported"
        }
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ willChange: "transform" }}
    >
      <Canvas
        shadows={profile.shadowsEnabled}
        dpr={profile.dpr}
        camera={{ fov: 45, near: 0.1, far: 80, position: [0.4, 3.6, 12.2] }}
        gl={{
          antialias: profile.tier !== "low",
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener("webglcontextrestored", () => {
            setContextLost(false);
          });
        }}
      >
        <AtmosphericEnvironment
          scrollStateRef={scrollStateRef}
          particleCount={profile.particleCount}
          shadowsEnabled={profile.shadowsEnabled}
        />
        <CameraRig scrollStateRef={scrollStateRef} reducedMotion={profile.reducedMotion} />
        <FarmlandIsland
          scrollStateRef={scrollStateRef}
          cropInstanceCount={profile.cropInstanceCount}
          reducedMotion={profile.reducedMotion}
        />
        <SoilCrossSection />
        <TerrainScanner />
        <HarvestEnvironment cropInstanceCount={profile.cropInstanceCount} />
      </Canvas>
    </div>
  );
}
