"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { ScrollState } from "./ScrollController";

interface CameraRigProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  reducedMotion: boolean;
}

export function CameraRig({ scrollStateRef, reducedMotion }: CameraRigProps) {
  const { camera } = useThree();
  const smoothedProgress = useRef(0);
  const currentLookAt = useRef(new THREE.Vector3(0, 0.8, 0));

  const { positionCurve, targetCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      [
        // 0: Wide floating island establishing shot
        new THREE.Vector3(0.4, 3.6, 12.2),
        // 1: Slow orbital sweep & fly-in toward crops
        new THREE.Vector3(4.2, 2.3, 8.2),
        // 2: Low-angle glide over terraced farmland edge -> descent into soil cutaway
        new THREE.Vector3(1.1, -3.8, 7.6),
        // 3: Underground root & soil horizon exploration
        new THREE.Vector3(-1.4, -5.2, 6.4),
        // 4: Emergence upward into aerial terrain scanner
        new THREE.Vector3(0.2, 6.8, 9.6),
        // 5: Crop Match & Living Data mid-altitude view
        new THREE.Vector3(-3.2, 3.0, 8.8),
        // 6: Shared resources & ecosystem transition
        new THREE.Vector3(2.8, 2.6, 9.4),
        // 7: Final warm sunrise harvest glide
        new THREE.Vector3(0.0, 1.9, 7.8),
      ],
      false,
      "catmullrom",
      0.5
    );

    const tgtCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0.7, 0),
        new THREE.Vector3(0.2, 0.6, 0),
        new THREE.Vector3(0, -4.4, 0),
        new THREE.Vector3(0, -5.0, 0),
        new THREE.Vector3(0, 0.2, -1.5),
        new THREE.Vector3(0, 0.8, 0),
        new THREE.Vector3(0, 0.7, 0),
        new THREE.Vector3(0, 1.1, -2.0),
      ],
      false,
      "catmullrom",
      0.5
    );

    return { positionCurve: posCurve, targetCurve: tgtCurve };
  }, []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, pointerX, pointerY } = scrollStateRef.current;

    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      THREE.MathUtils.clamp(progress, 0, 1),
      reducedMotion ? 20 : 4.5,
      dt
    );

    const t = smoothedProgress.current;
    positionCurve.getPointAt(t, tmpPos);
    targetCurve.getPointAt(t, tmpTarget);

    const parallaxScale = reducedMotion ? 0 : 0.45;
    tmpPos.x += pointerX * parallaxScale;
    tmpPos.y -= pointerY * parallaxScale * 0.55;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, tmpPos.x, 5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, tmpPos.y, 5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, tmpPos.z, 5, dt);

    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, tmpTarget.x, 5, dt);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, tmpTarget.y, 5, dt);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, tmpTarget.z, 5, dt);

    camera.lookAt(currentLookAt.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 45 + Math.sin(t * Math.PI * 2) * 3.5;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4, dt);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
