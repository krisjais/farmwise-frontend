"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createProceduralSoilTextures } from "./proceduralTextures";
import { WindVegetation } from "./WindVegetation";
import type { ScrollState } from "./ScrollController";

interface FarmlandIslandProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  cropInstanceCount: number;
  reducedMotion: boolean;
}

export function FarmlandIsland({
  scrollStateRef,
  cropInstanceCount,
  reducedMotion,
}: FarmlandIslandProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const textures = useMemo(() => createProceduralSoilTextures(), []);

  // Top terraced farmland terrain + rocky underside cone
  const { topGeo, rockGeo, rootGeos, waterMaterial } = useMemo(() => {
    const tGeo = new THREE.CylinderGeometry(5.1, 4.7, 0.9, 56, 4);
    const pos = tGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const grass = new THREE.Color("#427b3c");
    const terraceSoil = new THREE.Color("#6b4c35");
    const lush = new THREE.Color("#5c9844");
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const dist = Math.sqrt(x * x + z * z);

      // Irregular organic island silhouette + terraced elevation steps
      const angle = Math.atan2(z, x);
      const edgeNoise = Math.sin(angle * 3) * 0.35 + Math.cos(angle * 5) * 0.2;
      const radialScale = 1 + edgeNoise * (dist / 5.2) * 0.14;
      pos.setX(i, x * radialScale);
      pos.setZ(i, z * radialScale);

      if (y > 0.2) {
        const terrace = Math.floor((x + 4.5) * 0.55) * 0.11;
        const undulation = Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.12;
        // Carve shallow irrigation channel along z ~ 0.4
        const channel = Math.exp(-Math.pow(z - 0.35 * Math.sin(x * 0.5), 2) * 3.5) * -0.22;
        pos.setY(i, y + terrace + undulation + channel);
        tmp.copy(channel < -0.1 ? terraceSoil : dist > 4.2 ? terraceSoil : x > 0 ? lush : grass);
      } else {
        tmp.copy(terraceSoil);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    tGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();

    // Rocky tapered underside
    const rGeo = new THREE.ConeGeometry(4.65, 3.3, 44, 8);
    rGeo.rotateX(Math.PI);
    const rPos = rGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const x = rPos.getX(i);
      const y = rPos.getY(i);
      const z = rPos.getZ(i);
      const n = Math.sin(x * 1.4 + y * 1.7) * Math.cos(z * 1.3 - y) * 0.32;
      rPos.setX(i, x + n * 0.45);
      rPos.setZ(i, z + n * 0.45);
    }
    rGeo.computeVertexNormals();

    // Hanging exposed root curves beneath the island
    const roots: THREE.TubeGeometry[] = [];
    const rootPaths = [
      [new THREE.Vector3(-1.8, -1.6, 1.5), new THREE.Vector3(-2.1, -2.5, 1.8), new THREE.Vector3(-1.7, -3.5, 1.4)],
      [new THREE.Vector3(1.4, -1.7, 1.9), new THREE.Vector3(1.9, -2.8, 2.1), new THREE.Vector3(1.5, -3.8, 1.7)],
      [new THREE.Vector3(-0.3, -2.2, -1.4), new THREE.Vector3(-0.5, -3.2, -1.7), new THREE.Vector3(-0.1, -4.1, -1.3)],
      [new THREE.Vector3(2.2, -1.4, -1.1), new THREE.Vector3(2.6, -2.3, -1.2), new THREE.Vector3(2.1, -3.1, -0.9)],
    ];
    for (const pts of rootPaths) {
      roots.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.055, 6, false));
    }

    // Animated irrigation channel water shader
    const wMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float ripple = sin(vUv.x * 28.0 - uTime * 2.6) * 0.5 + 0.5;
          vec3 deepWater = vec3(0.08, 0.34, 0.36);
          vec3 shimmer = vec3(0.45, 0.78, 0.76);
          vec3 col = mix(deepWater, shimmer, ripple * 0.35);
          gl_FragColor = vec4(col, 0.88);
        }
      `,
      transparent: true,
    });

    return { topGeo: tGeo, rockGeo: rGeo, rootGeos: roots, waterMaterial: wMat };
  }, []);

  useEffect(() => {
    return () => {
      topGeo.dispose();
      rockGeo.dispose();
      rootGeos.forEach((g) => g.dispose());
      waterMaterial.dispose();
      textures.dispose();
    };
  }, [topGeo, rockGeo, rootGeos, waterMaterial, textures]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    waterMaterial.uniforms.uTime.value = t;
    if (groupRef.current && !reducedMotion) {
      const scrollT = scrollStateRef.current.progress;
      groupRef.current.position.y = Math.sin(t * 0.65) * 0.14;
      groupRef.current.rotation.y = Math.sin(t * 0.22) * 0.06 + scrollT * 0.35;
    }
  });

  const treePositions: Array<[number, number, number, number]> = [
    [-3.1, 0.65, -1.6, 1.15],
    [-2.5, 0.72, -2.2, 0.85],
    [2.8, 0.92, -1.8, 1.05],
    [3.3, 0.86, 1.6, 0.9],
  ];

  return (
    <group ref={groupRef} position={[0, 0.3, 0]}>
      {/* Topsoil terraced layer */}
      <mesh geometry={topGeo} position={[0, 0.2, 0]} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          bumpMap={textures.soilBump}
          bumpScale={0.05}
          roughnessMap={textures.soilRoughness}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Rocky underside strata */}
      <mesh geometry={rockGeo} position={[0, -1.85, 0]} castShadow>
        <meshStandardMaterial
          color="#6d503b"
          bumpMap={textures.soilBump}
          bumpScale={0.12}
          roughness={0.94}
          metalness={0.05}
        />
      </mesh>

      {/* Irrigation channel */}
      <mesh position={[0, 0.57, 0.15]} rotation={[-Math.PI / 2, 0, 0.06]} material={waterMaterial}>
        <planeGeometry args={[7.4, 0.48, 16, 2]} />
      </mesh>

      {/* Hanging roots beneath floating island */}
      {rootGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#896044" roughness={0.9} />
        </mesh>
      ))}

      {/* Small agricultural border trees */}
      {treePositions.map(([x, y, z, scale], idx) => (
        <group key={idx} position={[x, y, z]} scale={scale}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.11, 0.85, 7]} />
            <meshStandardMaterial color="#5c402c" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.98, 0]} castShadow>
            <icosahedronGeometry args={[0.45, 1]} />
            <meshStandardMaterial color="#356834" roughness={0.82} />
          </mesh>
          <mesh position={[0.22, 0.84, 0.15]} castShadow>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial color="#4b853e" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Instanced wind-animated crops */}
      <WindVegetation instanceCount={cropInstanceCount} areaRadius={4.0} yOffset={0.62} />
    </group>
  );
}
