"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface WindVegetationProps {
  instanceCount: number;
  areaRadius?: number;
  yOffset?: number;
  baseColor?: string;
  tipColor?: string;
}

export function WindVegetation({
  instanceCount,
  areaRadius = 4.2,
  yOffset = 0.65,
  baseColor = "#3f7d3a",
  tipColor = "#BCEB68",
}: WindVegetationProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.11, 0.72, 1, 4);
    geo.translate(0, 0.36, 0);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBaseColor: { value: new THREE.Color(baseColor) },
        uTipColor: { value: new THREE.Color(tipColor) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vHeight;
        void main() {
          vHeight = clamp(position.y / 0.72, 0.0, 1.0);
          vec4 worldPos = instanceMatrix * vec4(position, 1.0);
          float sway = sin(uTime * 1.9 + worldPos.x * 1.3 + worldPos.z * 1.1) * 0.16 * (vHeight * vHeight);
          float gust = cos(uTime * 0.9 + worldPos.z * 0.8) * 0.07 * vHeight;
          worldPos.x += sway + gust;
          worldPos.z += sway * 0.4;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uBaseColor;
        uniform vec3 uTipColor;
        varying float vHeight;
        void main() {
          vec3 col = mix(uBaseColor, uTipColor, smoothstep(0.15, 0.95, vHeight));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.DoubleSide,
    });

    return { geometry: geo, material: mat };
  }, [baseColor, tipColor]);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < instanceCount; i++) {
      const r = Math.sqrt(rand()) * areaRadius;
      const theta = rand() * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      // Terrace height matches island contour roughly
      const terraceY = yOffset + Math.sin(x * 0.5) * 0.12 + Math.cos(z * 0.5) * 0.1;
      dummy.position.set(x, terraceY, z);
      dummy.rotation.y = rand() * Math.PI;
      const s = 0.75 + rand() * 0.65;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [instanceCount, areaRadius, yOffset]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, instanceCount]} frustumCulled />;
}
