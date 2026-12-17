"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { ScrollState } from "./ScrollController";

interface AtmosphericEnvironmentProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  particleCount: number;
  shadowsEnabled: boolean;
}

export function AtmosphericEnvironment({
  scrollStateRef,
  particleCount,
  shadowsEnabled,
}: AtmosphericEnvironmentProps) {
  const { scene } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  const fogColorCool = useMemo(() => new THREE.Color("#10251C"), []);
  const fogColorSoil = useMemo(() => new THREE.Color("#1c1510"), []);
  const fogColorAerial = useMemo(() => new THREE.Color("#173428"), []);
  const fogColorHarvest = useMemo(() => new THREE.Color("#2b2416"), []);

  const sunCool = useMemo(() => new THREE.Color("#e8f4d9"), []);
  const sunWarm = useMemo(() => new THREE.Color("#ffd085"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    scene.fog = new THREE.FogExp2("#10251C", 0.036);
    scene.background = new THREE.Color("#10251C");
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  const { positions, geometry, material } = useMemo(() => {
    const count = Math.max(particleCount, 1);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: "#D7B76B",
      size: 0.075,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { positions: pos, geometry: geo, material: mat };
  }, [particleCount]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const t = scrollStateRef.current.progress;
    const elapsed = state.clock.elapsedTime;

    // Color temperature transition across chapters:
    // Cool morning forest -> Earthy underground -> Crisp aerial -> Warm golden harvest
    if (t < 0.28) {
      tmpColor.lerpColors(fogColorCool, fogColorSoil, t / 0.28);
    } else if (t < 0.55) {
      tmpColor.lerpColors(fogColorSoil, fogColorAerial, (t - 0.28) / 0.27);
    } else {
      tmpColor.lerpColors(fogColorAerial, fogColorHarvest, (t - 0.55) / 0.45);
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(tmpColor, 0.08);
      scene.fog.density = THREE.MathUtils.lerp(0.032, 0.048, t > 0.22 && t < 0.46 ? 1 : 0.2);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(tmpColor, 0.08);
    }

    if (dirLightRef.current) {
      dirLightRef.current.color.lerpColors(sunCool, sunWarm, Math.pow(t, 1.4));
      dirLightRef.current.intensity = THREE.MathUtils.lerp(2.1, 2.9, t);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = t > 0.22 && t < 0.46 ? 0.55 : 0.9;
    }

    if (particlesRef.current && particleCount > 0) {
      const attr = particlesRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let y = attr.getY(i) + delta * 0.14;
        const x = attr.getX(i) + Math.sin(elapsed * 0.4 + i) * 0.002;
        if (y > 7) y = -7;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiLightRef} args={["#d9f0c8", "#3d2c1e", 0.85]} />
      <directionalLight
        ref={dirLightRef}
        position={[9, 13, 8]}
        intensity={2.2}
        castShadow={shadowsEnabled}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={35}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-8, -4, -6]} intensity={0.45} color="#896044" />

      {particleCount > 0 && (
        <points ref={particlesRef} geometry={geometry} material={material} frustumCulled={false} />
      )}
    </>
  );
}
