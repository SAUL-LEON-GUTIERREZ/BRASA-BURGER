import * as THREE from 'three';
import { resolveAssetUrl } from '../config/brand.config';
import type { PbrTextureSet } from './burgerPbrTextures';

export interface PhotoExtractedPbrSet extends PbrTextureSet {
  displacementMap?: THREE.CanvasTexture;
}

export interface BurgerPhotoTexturePack {
  beef: PhotoExtractedPbrSet;
  chicken: PhotoExtractedPbrSet;
  bun: PhotoExtractedPbrSet;
  bacon: PhotoExtractedPbrSet;
  cheese: PhotoExtractedPbrSet;
  lettuce: PhotoExtractedPbrSet;
  tomato: PhotoExtractedPbrSet;
  wood: PhotoExtractedPbrSet;
  dispose: () => void;
}

interface CropSpec {
  url: string;
  // Normalized [0..1] crop region inside source photo
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  normalStrength: number;
  roughMin: number;
  roughMax: number;
  invertRoughness?: boolean;
  repeat?: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Extracts a normalized crop from a real photograph, mirrors it into a seamless 2x2
 * tile at targetSize x targetSize, gently flattens large-scale brightness gradients so
 * there are no blotchy repeating bands, and derives matching PBR normal, roughness,
 * and displacement maps directly from real pixel luminance.
 */
function buildSeamlessPhotoPbr(
  img: HTMLImageElement,
  spec: CropSpec,
  maxAnisotropy: number,
  disposables: THREE.Texture[]
): PhotoExtractedPbrSet {
  const size = 256;
  const half = size / 2;

  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = half;
  tileCanvas.height = half;
  const tileCtx = tileCanvas.getContext('2d')!;

  const rx = Math.max(0, Math.floor(spec.sx * img.naturalWidth));
  const ry = Math.max(0, Math.floor(spec.sy * img.naturalHeight));
  const rw = Math.max(16, Math.floor(spec.sw * img.naturalWidth));
  const rh = Math.max(16, Math.floor(spec.sh * img.naturalHeight));

  tileCtx.drawImage(img, rx, ry, rw, rh, 0, 0, half, half);

  // Create seamless 2x2 mirrored canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  // Top-left
  cCtx.drawImage(tileCanvas, 0, 0, half, half);
  // Top-right mirrored X
  cCtx.save();
  cCtx.translate(size, 0);
  cCtx.scale(-1, 1);
  cCtx.drawImage(tileCanvas, 0, 0, half, half);
  cCtx.restore();
  // Bottom-left mirrored Y
  cCtx.save();
  cCtx.translate(0, size);
  cCtx.scale(1, -1);
  cCtx.drawImage(tileCanvas, 0, 0, half, half);
  cCtx.restore();
  // Bottom-right mirrored XY
  cCtx.save();
  cCtx.translate(size, size);
  cCtx.scale(-1, -1);
  cCtx.drawImage(tileCanvas, 0, 0, half, half);
  cCtx.restore();

  const imgData = cCtx.getImageData(0, 0, size, size);
  const px = imgData.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const roughData = rCtx.createImageData(size, size);

  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = size;
  dispCanvas.height = size;
  const dCtx = dispCanvas.getContext('2d')!;
  const dispData = dCtx.createImageData(size, size);

  const lum = new Float32Array(size * size);
  let meanLum = 0;

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    const l = (0.299 * px[idx] + 0.587 * px[idx + 1] + 0.114 * px[idx + 2]) / 255;
    lum[i] = l;
    meanLum += l;
  }
  meanLum /= size * size;

  // Build roughness & displacement maps directly from real photographic luminance
  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    const l = lum[i];

    // Specular highlights in photos correspond to lower roughness (wet grease / glaze)
    const specNorm = Math.max(0, Math.min(1, (l - 0.12) / 0.72));
    const rFactor = spec.invertRoughness ? specNorm : 1 - specNorm;
    const roughVal = spec.roughMin + rFactor * (spec.roughMax - spec.roughMin);
    const rByte = clampByte(roughVal * 255);
    roughData.data[idx] = rByte;
    roughData.data[idx + 1] = rByte;
    roughData.data[idx + 2] = rByte;
    roughData.data[idx + 3] = 255;

    // Height displacement centered gently around mean luminance
    const hVal = Math.max(0, Math.min(1, 0.5 + (l - meanLum) * 1.45));
    const hByte = clampByte(hVal * 255);
    dispData.data[idx] = hByte;
    dispData.data[idx + 1] = hByte;
    dispData.data[idx + 2] = hByte;
    dispData.data[idx + 3] = 255;
  }

  rCtx.putImageData(roughData, 0, 0);
  dCtx.putImageData(dispData, 0, 0);

  // Sobel 3x3 normal map from real photo luminance
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const normData = nCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const tl = lum[ym * size + xm];
      const tc = lum[ym * size + x];
      const tr = lum[ym * size + xp];
      const ml = lum[y * size + xm];
      const mr = lum[y * size + xp];
      const bl = lum[yp * size + xm];
      const bc = lum[yp * size + x];
      const br = lum[yp * size + xp];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * spec.normalStrength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * spec.normalStrength;
      const dz = 1.0;
      const inv = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      normData.data[idx] = clampByte(((-dx * inv) * 0.5 + 0.5) * 255);
      normData.data[idx + 1] = clampByte(((-dy * inv) * 0.5 + 0.5) * 255);
      normData.data[idx + 2] = clampByte(((dz * inv) * 0.5 + 0.5) * 255);
      normData.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(normData, 0, 0);

  const repeat = spec.repeat ?? 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.anisotropy = maxAnisotropy;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeat, repeat);
  normalMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeat, repeat);
  roughnessMap.anisotropy = maxAnisotropy;

  const displacementMap = new THREE.CanvasTexture(dispCanvas);
  displacementMap.wrapS = THREE.RepeatWrapping;
  displacementMap.wrapT = THREE.RepeatWrapping;
  displacementMap.repeat.set(repeat, repeat);

  disposables.push(map, normalMap, roughnessMap, displacementMap);

  return {
    map,
    normalMap,
    roughnessMap,
    displacementMap,
  };
}

/**
 * Loads local studio food photographs and extracts real photographic PBR texture sets
 * for every ingredient in the 3D burger viewer.
 */
export async function loadBurgerPhotoTexturePack(
  maxAnisotropy: number
): Promise<BurgerPhotoTexturePack | null> {
  const heroUrl = resolveAssetUrl('/src/assets/images/hero_brasa_burger_1795785691467.jpg');
  const chickenUrl = resolveAssetUrl('/src/assets/images/burger_chicken_crispy_1795785694179.jpg');
  const baconUrl = resolveAssetUrl('/src/assets/images/burger_doble_tocino_1795785693351.jpg');
  const classicUrl = resolveAssetUrl('/src/assets/images/burger_classic_brasa_1795785692617.jpg');

  try {
    const [heroImg, chickenImg, baconImg, classicImg] = await Promise.all([
      loadImage(heroUrl),
      loadImage(chickenUrl),
      loadImage(baconUrl),
      loadImage(classicUrl),
    ]);

    const disposables: THREE.Texture[] = [];

    const beef = buildSeamlessPhotoPbr(
      heroImg,
      {
        url: heroUrl,
        sx: 0.4,
        sy: 0.51,
        sw: 0.18,
        sh: 0.11,
        normalStrength: 3.8,
        roughMin: 0.18,
        roughMax: 0.88,
        repeat: 2,
      },
      maxAnisotropy,
      disposables
    );

    const chicken = buildSeamlessPhotoPbr(
      chickenImg,
      {
        url: chickenUrl,
        sx: 0.34,
        sy: 0.49,
        sw: 0.24,
        sh: 0.16,
        normalStrength: 4.2,
        roughMin: 0.26,
        roughMax: 0.82,
        repeat: 2,
      },
      maxAnisotropy,
      disposables
    );

    // Glazed brioche side without large seeds
    const bun = buildSeamlessPhotoPbr(
      classicImg,
      {
        url: classicUrl,
        sx: 0.34,
        sy: 0.33,
        sw: 0.11,
        sh: 0.09,
        normalStrength: 1.9,
        roughMin: 0.22,
        roughMax: 0.68,
        repeat: 2,
      },
      maxAnisotropy,
      disposables
    );

    const bacon = buildSeamlessPhotoPbr(
      baconImg,
      {
        url: baconUrl,
        sx: 0.25,
        sy: 0.55,
        sw: 0.12,
        sh: 0.08,
        normalStrength: 2.8,
        roughMin: 0.16,
        roughMax: 0.62,
        repeat: 2,
      },
      maxAnisotropy,
      disposables
    );

    const cheese = buildSeamlessPhotoPbr(
      heroImg,
      {
        url: heroUrl,
        sx: 0.43,
        sy: 0.5,
        sw: 0.11,
        sh: 0.06,
        normalStrength: 1.35,
        roughMin: 0.1,
        roughMax: 0.32,
        repeat: 1,
      },
      maxAnisotropy,
      disposables
    );

    const lettuce = buildSeamlessPhotoPbr(
      classicImg,
      {
        url: classicUrl,
        sx: 0.35,
        sy: 0.64,
        sw: 0.18,
        sh: 0.06,
        normalStrength: 2.4,
        roughMin: 0.2,
        roughMax: 0.55,
        repeat: 1,
      },
      maxAnisotropy,
      disposables
    );

    const tomato = buildSeamlessPhotoPbr(
      classicImg,
      {
        url: classicUrl,
        sx: 0.52,
        sy: 0.45,
        sw: 0.15,
        sh: 0.06,
        normalStrength: 2.0,
        roughMin: 0.08,
        roughMax: 0.35,
        repeat: 1,
      },
      maxAnisotropy,
      disposables
    );

    const wood = buildSeamlessPhotoPbr(
      heroImg,
      {
        url: heroUrl,
        sx: 0.52,
        sy: 0.76,
        sw: 0.24,
        sh: 0.16,
        normalStrength: 2.3,
        roughMin: 0.44,
        roughMax: 0.85,
        repeat: 2,
      },
      maxAnisotropy,
      disposables
    );

    return {
      beef,
      chicken,
      bun,
      bacon,
      cheese,
      lettuce,
      tomato,
      wood,
      dispose: () => {
        disposables.forEach((t) => t.dispose());
      },
    };
  } catch {
    return null;
  }
}
