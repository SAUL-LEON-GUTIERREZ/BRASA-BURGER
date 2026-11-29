import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
}

// Deterministic 2D hash & smooth value noise for tileable organic food textures
function hash2(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbmPeriodic(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * smoothNoise(u * freq, v * freq, Math.max(2, Math.round(freq)), seed + i * 19);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function createCanvasPair(size: number): {
  colorCanvas: HTMLCanvasElement;
  colorCtx: CanvasRenderingContext2D;
  roughCanvas: HTMLCanvasElement;
  roughCtx: CanvasRenderingContext2D;
  heightField: Float32Array;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;

  return {
    colorCanvas,
    colorCtx,
    roughCanvas,
    roughCtx,
    heightField: new Float32Array(size * size),
  };
}

function heightFieldToNormalTexture(
  heightField: Float32Array,
  size: number,
  strength: number,
  maxAnisotropy: number,
  repeat = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const tl = heightField[ym * size + xm];
      const tc = heightField[ym * size + x];
      const tr = heightField[ym * size + xp];
      const ml = heightField[y * size + xm];
      const mr = heightField[y * size + xp];
      const bl = heightField[yp * size + xm];
      const bc = heightField[yp * size + x];
      const br = heightField[yp * size + xp];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeat = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

/**
 * High-detail charred Angus beef or crispy buttermilk chicken PBR texture set.
 */
export function generatePattyTextureSet(
  isChicken: boolean,
  maxAnisotropy: number
): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const coarse = fbmPeriodic(u, v, 6, 4, isChicken ? 31 : 11);
      const medium = fbmPeriodic(u, v, 16, 3, isChicken ? 77 : 29);
      const fine = fbmPeriodic(u, v, 36, 2, isChicken ? 93 : 53);

      let h = coarse * 0.55 + medium * 0.3 + fine * 0.15;

      if (isChicken) {
        // Flaky crispy cornflake/flour ridges
        const ridge = Math.abs(medium - 0.5) * 2.0;
        h = Math.min(1, h * 0.72 + (1 - ridge) * 0.42);
        heightField[y * size + x] = h;

        const crispDark = Math.max(0, 1 - h * 1.15);
        const r = 178 + h * 54 - crispDark * 48;
        const g = 104 + h * 56 - crispDark * 42;
        const b = 34 + h * 26 - crispDark * 18;
        cImg.data[idx] = clampByte(r);
        cImg.data[idx + 1] = clampByte(g);
        cImg.data[idx + 2] = clampByte(b);
        cImg.data[idx + 3] = 255;

        // Oily crispy tips vs matte flour crevices
        const rough = Math.round((0.76 - h * 0.34) * 255);
        rImg.data[idx] = rough;
        rImg.data[idx + 1] = rough;
        rImg.data[idx + 2] = rough;
        rImg.data[idx + 3] = 255;
      } else {
        // Angus beef mince pockets + Maillard sear + grill marks + rendered fat gloss
        const grillWave = Math.pow(Math.max(0, Math.sin((u * 5 + v * 2.2) * Math.PI * 2)), 6);
        const charMask = Math.min(1, grillWave * 0.75 + Math.max(0, 0.38 - coarse) * 1.4);
        const juicePocket = Math.max(0, (medium - 0.62) * 2.6);

        h = Math.max(0, Math.min(1, h - grillWave * 0.12));
        heightField[y * size + x] = h;

        const baseR = 92 + coarse * 38 - charMask * 68 + juicePocket * 34;
        const baseG = 44 + coarse * 20 - charMask * 34 + juicePocket * 16;
        const baseB = 28 + coarse * 14 - charMask * 22 + juicePocket * 12;

        cImg.data[idx] = clampByte(baseR);
        cImg.data[idx + 1] = clampByte(baseG);
        cImg.data[idx + 2] = clampByte(baseB);
        cImg.data[idx + 3] = 255;

        // Rendered fat pockets are glossy (0.16), charred edges rougher (0.86)
        const roughVal = Math.max(0.14, Math.min(0.9, 0.56 + charMask * 0.32 - juicePocket * 0.44));
        const rough = Math.round(roughVal * 255);
        rImg.data[idx] = rough;
        rImg.data[idx + 1] = rough;
        rImg.data[idx + 2] = rough;
        rImg.data[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(
      heightField,
      size,
      isChicken ? 3.4 : 3.8,
      maxAnisotropy
    ),
  };
}

/**
 * Egg-washed artisanal brioche bun texture set (mahogany crown, slight grill-char rim, crumb base).
 */
export function generateBriocheBunTextureSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size; // Lathe UV: v=0 bottom rim, v=1 apex
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const bake = fbmPeriodic(u, v, 5, 4, 41);
      const pores = fbmPeriodic(u, v, 28, 2, 67);
      const h = bake * 0.6 + pores * 0.4;
      heightField[y * size + x] = h;

      // Lathe geometry maps v from bottom profile (0..1): darker toasted bottom lip, rich amber-mahogany dome
      const crownTone = Math.pow(Math.min(1, v * 1.15), 0.75);
      const bottomLip = Math.exp(-Math.pow((v - 0.14) / 0.08, 2));

      let r = 216 - crownTone * 38 + (bake - 0.5) * 32 - bottomLip * 58;
      let g = 148 - crownTone * 56 + (bake - 0.5) * 22 - bottomLip * 54;
      let b = 74 - crownTone * 48 + (bake - 0.5) * 14 - bottomLip * 36;

      // Subtle grill char flecks near bottom lip
      if (bottomLip > 0.35 && pores < 0.36) {
        r *= 0.45;
        g *= 0.4;
        b *= 0.38;
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      // Egg-washed crown is glossy (0.26), toasted rim/crumb is matte (0.85)
      const roughVal = Math.max(0.22, Math.min(0.92, 0.78 - crownTone * 0.48 + (0.5 - bake) * 0.18));
      const rough = Math.round(roughVal * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(heightField, size, 1.45, maxAnisotropy),
  };
}

/**
 * Smoked crispy bacon marbled lean/fat PBR texture set.
 */
export function generateBaconTextureSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const warp = fbmPeriodic(u, v, 4, 3, 101) * 0.25;
      const streak = Math.sin((v + warp) * Math.PI * 5.0) * 0.5 + 0.5;
      const crisp = fbmPeriodic(u, v, 20, 3, 137);
      const h = streak * 0.55 + crisp * 0.45;
      heightField[y * size + x] = h;

      // Marbled fat vs deep mahogany smoked lean pork
      const isFat = streak > 0.58;
      const r = isFat ? 215 + crisp * 25 : 108 + crisp * 40;
      const g = isFat ? 158 + crisp * 25 : 28 + crisp * 22;
      const b = isFat ? 124 + crisp * 20 : 20 + crisp * 14;

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const roughVal = isFat ? 0.16 + crisp * 0.15 : 0.34 + crisp * 0.25;
      const rough = Math.round(roughVal * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(heightField, size, 2.5, maxAnisotropy),
  };
}

/**
 * Fresh crisp romaine/arugula botanical texture with veined normal map.
 */
export function generateLettuceTextureSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const veinMain = Math.exp(-Math.pow((u - 0.5) / 0.04, 2));
      const subVein = Math.pow(
        Math.max(0, Math.sin((v * 9 + Math.abs(u - 0.5) * 8) * Math.PI)),
        8
      );
      const cell = fbmPeriodic(u, v, 14, 3, 211);
      const h = Math.min(1, veinMain * 0.5 + subVein * 0.22 + cell * 0.38);
      heightField[y * size + x] = h;

      const r = 46 + veinMain * 95 + cell * 36;
      const g = 112 + veinMain * 85 + cell * 52;
      const b = 26 + veinMain * 45 + cell * 18;

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const rough = Math.round((0.26 + cell * 0.2) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(heightField, size, 2.2, maxAnisotropy),
  };
}

/**
 * Sliced heirloom tomato interior texture with seed pockets and wet gloss.
 */
export function generateTomatoTextureSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x / size - 0.5;
      const dy = y / size - 0.5;
      const rad = Math.hypot(dx, dy) * 2;
      const ang = Math.atan2(dy, dx);
      const idx = (y * size + x) * 4;

      const spoke = Math.pow(Math.abs(Math.cos(ang * 3)), 4);
      const gelZone = rad > 0.3 && rad < 0.78 && spoke < 0.45;
      const seedDot = gelZone && Math.sin(rad * 42 + ang * 7) > 0.86;
      const outerRim = rad > 0.88;

      const h = outerRim ? 0.85 : gelZone ? 0.25 : 0.65;
      heightField[y * size + x] = h;

      let r = 202;
      let g = 34;
      let b = 26;
      if (seedDot) {
        r = 240;
        g = 198;
        b = 110;
      } else if (gelZone) {
        r = 165;
        g = 22;
        b = 18;
      } else if (outerRim) {
        r = 158;
        g = 20;
        b = 16;
      }

      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      const rough = Math.round((gelZone ? 0.08 : 0.22) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(heightField, size, 1.8, maxAnisotropy),
  };
}

/**
 * Charred dark oak butcher block board PBR texture set.
 */
export function generateCharredWoodBoardSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const grain = fbmPeriodic(u * 0.25, v * 3.5, 8, 4, 313);
      const rings = Math.sin((v * 14 + grain * 4.5) * Math.PI) * 0.5 + 0.5;
      const wear = fbmPeriodic(u, v, 12, 2, 349);
      const h = rings * 0.55 + wear * 0.45;
      heightField[y * size + x] = h;

      const base = 24 + rings * 18 + wear * 10;
      cImg.data[idx] = clampByte(base * 1.18);
      cImg.data[idx + 1] = clampByte(base * 0.92);
      cImg.data[idx + 2] = clampByte(base * 0.74);
      cImg.data[idx + 3] = 255;

      const rough = Math.round((0.52 + (1 - rings) * 0.28) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy, 1.4),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy, 1.4),
    normalMap: heightFieldToNormalTexture(heightField, size, 1.8, maxAnisotropy, 1.4),
  };
}

/**
 * Glowing charcoal lumps PBR texture + ember fissure emissiveMap.
 */
export function generateEmberCharcoalSet(maxAnisotropy: number): PbrTextureSet {
  const size = 256;
  const { colorCanvas, colorCtx, roughCanvas, roughCtx, heightField } = createCanvasPair(size);
  const eCanvas = document.createElement('canvas');
  eCanvas.width = size;
  eCanvas.height = size;
  const eCtx = eCanvas.getContext('2d')!;

  const cImg = colorCtx.createImageData(size, size);
  const rImg = roughCtx.createImageData(size, size);
  const eImg = eCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const n1 = fbmPeriodic(u, v, 6, 4, 401);
      const n2 = fbmPeriodic(u, v, 14, 2, 419);
      const ridge = Math.abs(n1 - 0.5) * 2.0; // Crack crevices near 0
      const glow = Math.pow(Math.max(0, 1 - ridge * 3.4), 2.2);

      heightField[y * size + x] = ridge * 0.7 + n2 * 0.3;

      const ash = 18 + n2 * 24;
      cImg.data[idx] = clampByte(ash);
      cImg.data[idx + 1] = clampByte(ash * 0.94);
      cImg.data[idx + 2] = clampByte(ash * 0.9);
      cImg.data[idx + 3] = 255;

      const rough = Math.round((0.88 - glow * 0.2) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      eImg.data[idx] = clampByte(glow * 255);
      eImg.data[idx + 1] = clampByte(glow * glow * 135);
      eImg.data[idx + 2] = clampByte(glow * glow * 18);
      eImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    normalMap: heightFieldToNormalTexture(heightField, size, 3.0, maxAnisotropy),
    emissiveMap: finalizeTexture(eCanvas, true, maxAnisotropy),
  };
}

export function generateSoftGlowSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 220, 140, 1)');
  grad.addColorStop(0.35, 'rgba(255, 105, 29, 0.72)');
  grad.addColorStop(1, 'rgba(255, 40, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
