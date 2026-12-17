"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function TerrainScanner() {
  const { terrainGeo, scannerMat } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(14, 14, 48, 48);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const elev =
        Math.sin(x * 0.45) * Math.cos(z * 0.45) * 0.55 +
        Math.sin(x * 0.9 + z * 0.6) * 0.2;
      pos.setY(i, elev);
    }
    geo.computeVertexNormals();

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        varying float vElev;
        void main() {
          vElev = position.y;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorld;
        varying float vElev;
        void main() {
          float dist = length(vWorld.xz - vec2(0.0, -3.5));
          float ring = smoothstep(0.18, 0.0, abs(fract(dist * 0.22 - uTime * 0.35) - 0.5));
          float contour = smoothstep(0.08, 0.0, abs(fract(vElev * 3.5) - 0.5));
          vec3 base = vec3(0.07, 0.16, 0.12);
          vec3 scanCol = vec3(0.737, 0.922, 0.408); // #BCEB68
          vec3 col = mix(base, scanCol, contour * 0.28 + ring * 0.45);
          float fade = 1.0 - smoothstep(4.5, 7.5, dist);
          gl_FragColor = vec4(col, fade * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    return { terrainGeo: geo, scannerMat: mat };
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      scannerMat.dispose();
    };
  }, [terrainGeo, scannerMat]);

  useFrame((state) => {
    scannerMat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group position={[0, 1.6, -3.5]}>
      <mesh geometry={terrainGeo} material={scannerMat} />
      {/* Location Marker Pin */}
      <mesh position={[0, 0.75, 0]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#BCEB68" emissive="#BCEB68" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}
