"use client";

import React from "react";
import { WindVegetation } from "./WindVegetation";

interface HarvestEnvironmentProps {
  cropInstanceCount: number;
}

export function HarvestEnvironment({ cropInstanceCount }: HarvestEnvironmentProps) {
  return (
    <group position={[0, 0.25, -2.5]}>
      {/* Warm golden wheat/soybean harvest belt swaying in the breeze */}
      <WindVegetation
        instanceCount={Math.max(60, Math.floor(cropInstanceCount * 0.55))}
        areaRadius={4.5}
        yOffset={0.42}
        baseColor="#8a6b2e"
        tipColor="#D7B76B"
      />
      {/* Warm sun halo plane in the distance */}
      <mesh position={[0, 3.2, -9]}>
        <circleGeometry args={[3.2, 32]} />
        <meshBasicMaterial color="#ffd588" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}
