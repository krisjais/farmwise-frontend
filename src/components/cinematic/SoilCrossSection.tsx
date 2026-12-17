"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createProceduralSoilTextures } from "./proceduralTextures";

export function SoilCrossSection() {
  const textures = useMemo(() => createProceduralSoilTextures(), []);
  const moistureRef = useRef<THREE.Points | null>(null);

  const { rootGeos, moistureGeo, moistureMat } = useMemo(() => {
    const roots = [
      [new THREE.Vector3(-1.8, 1.3, 0.6), new THREE.Vector3(-1.4, 0.1, 0.8), new THREE.Vector3(-0.9, -1.0, 0.5)],
      [new THREE.Vector3(-0.1, 1.3, 0.9), new THREE.Vector3(0.2, -0.2, 1.0), new THREE.Vector3(0.7, -1.3, 0.7)],
      [new THREE.Vector3(1.6, 1.3, 0.5), new THREE.Vector3(1.3, 0.2, 0.8), new THREE.Vector3(0.8, -0.9, 0.9)],
      [new THREE.Vector3(-0.8, 1.2, -0.2), new THREE.Vector3(-0.5, 0.3, 0.3), new THREE.Vector3(-0.2, -0.8, 0.4)],
    ].map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.045, 7, false));

    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7.2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      pos[i * 3 + 2] = 1.25 + Math.random() * 0.6;
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mMat = new THREE.PointsMaterial({
      color: "#7ad6e8",
      size: 0.065,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    return { rootGeos: roots, moistureGeo: mGeo, moistureMat: mMat };
  }, []);

  useEffect(() => {
    return () => {
      rootGeos.forEach((g) => g.dispose());
      moistureGeo.dispose();
      moistureMat.dispose();
      textures.dispose();
    };
  }, [rootGeos, moistureGeo, moistureMat, textures]);

  useFrame((_, delta) => {
    if (!moistureRef.current) return;
    const attr = moistureRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      let y = attr.getY(i) - delta * 0.25;
      if (y < -1.3) y = 1.2;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <group position={[0, -4.8, 0]}>
      {/* Horizon A: Dark Topsoil (0 - 15 cm) */}
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.75, 2.2]} />
        <meshStandardMaterial
          color="#3e2c20"
          bumpMap={textures.soilBump}
          bumpScale={0.07}
          roughness={0.92}
        />
      </mesh>

      {/* Horizon B: Clay-Loam Subsoil */}
      <mesh position={[0, 0.0, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.95, 2.2]} />
        <meshStandardMaterial
          color="#896044"
          bumpMap={textures.soilBump}
          bumpScale={0.09}
          roughness={0.9}
        />
      </mesh>

      {/* Horizon C: Weathered Parent Basalt / Bedrock */}
      <mesh position={[0, -0.95, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.95, 2.2]} />
        <meshStandardMaterial
          color="#463a33"
          bumpMap={textures.soilBump}
          bumpScale={0.14}
          roughness={0.96}
        />
      </mesh>

      {/* Curved Root Networks */}
      {rootGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#d8b982" roughness={0.82} />
        </mesh>
      ))}

      {/* Subtle Percolating Moisture Particles */}
      <points ref={moistureRef} geometry={moistureGeo} material={moistureMat} />
    </group>
  );
}
