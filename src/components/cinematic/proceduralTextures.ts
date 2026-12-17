import * as THREE from "three";

export interface SoilTextureSet {
  soilBump: THREE.CanvasTexture;
  soilRoughness: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralSoilTextures(): SoilTextureSet {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d")!;

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  // Deterministic pseudo-noise for organic soil & rock micro-relief
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const macro =
        Math.sin(x * 0.07) * Math.cos(y * 0.07) * 0.35 +
        Math.sin((x + y) * 0.14) * 0.25 +
        0.4;
      const grain = rand() * 0.45;
      const val = Math.min(255, Math.max(0, Math.floor((macro * 0.6 + grain * 0.4) * 255)));
      const rough = Math.min(255, Math.max(120, Math.floor(175 + (rand() - 0.5) * 70)));

      bImg.data[idx] = val;
      bImg.data[idx + 1] = val;
      bImg.data[idx + 2] = val;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const soilBump = new THREE.CanvasTexture(bumpCanvas);
  soilBump.wrapS = THREE.RepeatWrapping;
  soilBump.wrapT = THREE.RepeatWrapping;
  soilBump.repeat.set(4, 4);

  const soilRoughness = new THREE.CanvasTexture(roughCanvas);
  soilRoughness.wrapS = THREE.RepeatWrapping;
  soilRoughness.wrapT = THREE.RepeatWrapping;
  soilRoughness.repeat.set(4, 4);

  return {
    soilBump,
    soilRoughness,
    dispose: () => {
      soilBump.dispose();
      soilRoughness.dispose();
    },
  };
}
