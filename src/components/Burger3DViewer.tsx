import { ChevronDown, ChevronUp, Eye, Layers, RotateCcw, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  fbmPeriodic,
  generateBaconTextureSet,
  generateBriocheBunTextureSet,
  generateCharredWoodBoardSet,
  generateEmberCharcoalSet,
  generateLettuceTextureSet,
  generatePattyTextureSet,
  generateSoftGlowSprite,
  generateTomatoTextureSet,
} from '../utils/burgerPbrTextures';
import { formatPEN } from '../utils/format';
import { loadBurgerPhotoTexturePack } from '../utils/photoTextureExtractor';
import { OptimizedImage } from './OptimizedImage';

export type Burger3DPreset = 'clasica' | 'doble_tocino' | 'alopobre' | 'pollo_crispy';
export type CameraPreset = 'studio' | 'front' | 'top';

interface BurgerPresetMeta {
  id: Burger3DPreset;
  label: string;
  price: number;
  subtitle: string;
  defaultDouble: boolean;
  defaultBacon: boolean;
  defaultEgg: boolean;
  isChicken?: boolean;
}

const PRESETS: Record<Burger3DPreset, BurgerPresetMeta> = {
  clasica: {
    id: 'clasica',
    label: 'Clásica Brasa',
    price: 21.9,
    subtitle: 'Angus 140g · Cheddar · Salsa ahumada',
    defaultDouble: false,
    defaultBacon: false,
    defaultEgg: false,
  },
  doble_tocino: {
    id: 'doble_tocino',
    label: 'Doble Tocino',
    price: 31.9,
    subtitle: '280g doble carne · Tocino ahumado · Aros',
    defaultDouble: true,
    defaultBacon: true,
    defaultEgg: false,
  },
  alopobre: {
    id: 'alopobre',
    label: 'A lo Pobre',
    price: 28.9,
    subtitle: 'Angus al carbón · Huevo frito · Tocino',
    defaultDouble: false,
    defaultBacon: true,
    defaultEgg: true,
  },
  pollo_crispy: {
    id: 'pollo_crispy',
    label: 'Crispy Pollo',
    price: 22.9,
    subtitle: 'Pechuga buttermilk · Crema ají amarillo',
    defaultDouble: false,
    defaultBacon: false,
    defaultEgg: false,
    isChicken: true,
  },
};

// Pre-allocated camera presets (85mm food-photography lens framing, zero GC in tick)
const _camPosStudio = new THREE.Vector3(2.55, 0.96, 3.65);
const _camTargetStudio = new THREE.Vector3(0, 0.42, 0);
const _camPosFront = new THREE.Vector3(0.0, 0.72, 4.15);
const _camTargetFront = new THREE.Vector3(0, 0.44, 0);
const _camPosTop = new THREE.Vector3(0.05, 4.4, 1.15);
const _camTargetTop = new THREE.Vector3(0, 0.3, 0);

function detectSoftwareWebGL(): { hasWebGL: boolean; isSoftwareGl: boolean } {
  const probe = document.createElement('canvas');
  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    gl =
      probe.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      probe.getContext('webgl');
  } catch {
    return { hasWebGL: false, isSoftwareGl: true };
  }
  if (!gl) {
    return { hasWebGL: false, isSoftwareGl: true };
  }
  let isSoftwareGl = false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Microsoft Basic Render/i.test(gpu);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    isSoftwareGl = false;
  }
  return { hasWebGL: true, isSoftwareGl };
}

function createRadialContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0,0,0,0.88)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.48)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

function createStudioBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 260, 20, 256, 260, 320);
  grad.addColorStop(0, '#2a180d');
  grad.addColorStop(0.42, '#160e0a');
  grad.addColorStop(0.8, '#0b0909');
  grad.addColorStop(1, '#060606');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSteamWispsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
  grad.addColorStop(0, 'rgba(255, 245, 234, 0.22)');
  grad.addColorStop(0.55, 'rgba(235, 224, 212, 0.08)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sculptHandFormedPatty(geo: THREE.BufferGeometry, seed: number): void {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    const u = angle / (Math.PI * 2) + 0.5;
    const v = (y + 0.14) / 0.28;

    const coarse = fbmPeriodic(u, v, 5, 4, seed) - 0.5;
    const fine = fbmPeriodic(u, v, 14, 3, seed + 17) - 0.5;
    // Hand-shaped irregular perimeter lobes
    const lobe = Math.sin(angle * 3 + seed) * 0.04 + Math.cos(angle * 7 - seed) * 0.025;

    if (r > 0.25) {
      const radialScale = Math.min(1, r / 0.94);
      const bulge = Math.cos((y / 0.13) * 1.15) * 0.065 * radialScale;
      const noiseOut = (coarse * 0.13 + fine * 0.055 + lobe) * radialScale;
      const dr = bulge + noiseOut;
      pos.setX(i, x + Math.cos(angle) * dr);
      pos.setZ(i, z + Math.sin(angle) * dr);
    }

    const vertBump = (coarse * 0.075 + fine * 0.03) * (y >= 0 ? 1.0 : 0.6);
    pos.setY(i, y + vertBump);
  }
  geo.computeVertexNormals();
}

function sculptOrganicBunDome(geo: THREE.BufferGeometry, seed: number): void {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.1) {
      const ang = Math.atan2(z, x);
      const asym = Math.sin(ang * 2 + seed) * 0.028 + Math.cos(ang * 3 - seed) * 0.018;
      pos.setX(i, x * (1 + asym));
      pos.setZ(i, z * (1 - asym * 0.7));
      pos.setY(i, y + Math.sin(ang * 4 + seed) * 0.008 * Math.min(1, r));
    }
  }
  geo.computeVertexNormals();
}

function createOrganicLeafGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.84, 0.72, 20, 18);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / 0.42;
    const nz = z / 0.36;
    const taper = Math.max(0.2, 1 - Math.abs(nz - 0.12) * 0.72);
    const nextX = x * taper;

    const edgeDist = Math.max(0, Math.abs(nx) - 0.32);
    const curlY =
      Math.sin(nz * 9.5 + nx * 3.4) * 0.052 * edgeDist +
      Math.sin(nx * 12) * 0.026 * edgeDist -
      (nx * nx + nz * nz) * 0.036;

    pos.setX(i, nextX);
    pos.setY(i, curlY);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Single continuous sculpted melted cheddar blanket whose edges drape organically
 * down over the bumpy patty without separate pill shapes.
 */
function createContinuousMeltedCheeseMesh(
  cheeseMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>,
  rotationY: number,
  seed: number
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(1.88, 0.038, 1.88, 44, 2, 44);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Round off sharp square corners slightly for natural sliced cheddar shape
    const maxC = Math.max(Math.abs(x), Math.abs(z));
    if (maxC > 0.72) {
      const radial = Math.hypot(x, z);
      if (radial > 1.15) {
        const pull = 1.15 / radial;
        x *= 0.65 + 0.35 * pull;
        z *= 0.65 + 0.35 * pull;
      }
    }

    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);

    // Organic parabolic melted overhang & corner tongue drips
    const overhang = Math.max(0, r - 0.85);
    const tongue =
      0.7 +
      0.55 * Math.pow(Math.abs(Math.cos(ang * 2 + seed)), 1.6) +
      0.28 * Math.sin(ang * 5 - seed);
    const drape = overhang > 0 ? Math.pow(overhang, 1.38) * 0.62 * tongue : 0;
    const ripple = Math.sin(x * 4.5 + z * 3.9 + seed) * 0.015;

    // Pull inward slightly as it drapes down around patty wall
    const hugFactor = overhang > 0.14 ? 1 - Math.min(0.14, (overhang - 0.14) * 0.42) : 1;
    pos.setXYZ(i, x * hugFactor, y - drape + ripple, z * hugFactor);
  }
  geo.computeVertexNormals();
  disposables.push(geo);

  const mesh = new THREE.Mesh(geo, cheeseMat);
  mesh.rotation.y = rotationY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Continuous sculpted glossy BBQ sauce glaze collar with organic hanging drips.
 */
function createContinuousSauceDripCollar(
  sauceMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>,
  radius: number,
  seed: number
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.03, 0.048, 72, 6, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > radius * 0.82 && y < 0.005) {
      const ang = Math.atan2(z, x);
      const dripFactor =
        Math.pow(Math.max(0, Math.sin(ang * 4 + seed)), 4) * 0.12 +
        Math.pow(Math.max(0, Math.cos(ang * 7 - seed * 1.3)), 6) * 0.095;
      pos.setY(i, y - dripFactor);
    }
  }
  geo.computeVertexNormals();
  disposables.push(geo);
  const mesh = new THREE.Mesh(geo, sauceMat);
  mesh.castShadow = true;
  return mesh;
}

interface Burger3DViewerProps {
  onOrderPreset?: (preset: Burger3DPreset) => void;
}

export const Burger3DViewer: React.FC<Burger3DViewerProps> = ({ onOrderPreset }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [preset, setPreset] = useState<Burger3DPreset>('doble_tocino');
  const [exploded, setExploded] = useState(false);
  const [hasDouble, setHasDouble] = useState(true);
  const [hasBacon, setHasBacon] = useState(true);
  const [hasEgg, setHasEgg] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    preset: 'doble_tocino' as Burger3DPreset,
    exploded: false,
    hasDouble: true,
    hasBacon: true,
    hasEgg: false,
    cameraPreset: 'studio' as CameraPreset,
    cameraTweenActive: false,
  });

  useEffect(() => {
    stateRef.current.preset = preset;
    stateRef.current.exploded = exploded;
    stateRef.current.hasDouble = hasDouble;
    stateRef.current.hasBacon = hasBacon;
    stateRef.current.hasEgg = hasEgg;
  }, [preset, exploded, hasDouble, hasBacon, hasEgg]);

  const selectPreset = (next: Burger3DPreset) => {
    const meta = PRESETS[next];
    setPreset(next);
    setHasDouble(meta.defaultDouble);
    setHasBacon(meta.defaultBacon);
    setHasEgg(meta.defaultEgg);
  };

  const triggerCameraPreset = (cam: CameraPreset) => {
    stateRef.current.cameraPreset = cam;
    stateRef.current.cameraTweenActive = true;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { hasWebGL, isSoftwareGl } = detectSoftwareWebGL();
    if (!hasWebGL) {
      setWebglError(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    const backdropTex = createStudioBackdropTexture();
    scene.background = backdropTex;
    scene.fog = new THREE.FogExp2(0x090707, 0.075);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.48;

    // 85mm telephoto food-photography lens compression
    const camera = new THREE.PerspectiveCamera(27, width / height, 0.1, 40);
    camera.position.copy(_camPosStudio);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 6.6;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.copy(_camTargetStudio);
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.48;

    // Dramatic low-key studio food-photography lighting
    const hemi = new THREE.HemisphereLight(0x7c92ad, 0x160b07, 0.36);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe4c4, 2.7);
    keyLight.position.set(3.2, 4.9, 3.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 2.8;
      keyLight.shadow.camera.bottom = -2.8;
      keyLight.shadow.camera.near = 0.8;
      keyLight.shadow.camera.far = 12;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff7224, 2.75);
    rimLight.position.set(-2.9, 2.5, -3.2);
    scene.add(rimLight);

    const coolEdge = new THREE.DirectionalLight(0xbad1eb, 0.9);
    coolEdge.position.set(-3.5, 1.4, 2.1);
    scene.add(coolEdge);

    const emberLight = new THREE.PointLight(0xff3c0a, 5.8, 6.8, 1.8);
    emberLight.position.set(0.2, 0.04, -2.0);
    scene.add(emberLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff1de, 3.8, 2.8, 2.0);
      softbox.position.set(1.75, 3.1, 2.0);
      softbox.lookAt(0, 0.38, 0);
      scene.add(softbox);
    }

    const disposables: Array<{ dispose: () => void }> = [backdropTex, envRT, roomEnv, pmrem];
    const trackSet = (s: {
      map: THREE.Texture;
      normalMap: THREE.Texture;
      roughnessMap: THREE.Texture;
      emissiveMap?: THREE.Texture;
    }) => {
      disposables.push(s.map, s.normalMap, s.roughnessMap);
      if (s.emissiveMap) disposables.push(s.emissiveMap);
    };

    // Instant procedural PBR sets (upgraded asynchronously with photo-sampled PBR below)
    const beefTex = generatePattyTextureSet(false, maxAnisotropy);
    const chickenTex = generatePattyTextureSet(true, maxAnisotropy);
    const bunTex = generateBriocheBunTextureSet(maxAnisotropy);
    const baconTex = generateBaconTextureSet(maxAnisotropy);
    const lettuceTex = generateLettuceTextureSet(maxAnisotropy);
    const tomatoTex = generateTomatoTextureSet(maxAnisotropy);
    const woodTex = generateCharredWoodBoardSet(maxAnisotropy);
    const charcoalTex = generateEmberCharcoalSet(maxAnisotropy);
    const glowSprite = generateSoftGlowSprite();
    const steamSprite = createSteamWispsTexture();
    const shadowTex = createRadialContactShadowTexture();

    trackSet(beefTex);
    trackSet(chickenTex);
    trackSet(bunTex);
    trackSet(baconTex);
    trackSet(lettuceTex);
    trackSet(tomatoTex);
    trackSet(woodTex);
    trackSet(charcoalTex);
    disposables.push(glowSprite, steamSprite, shadowTex);

    const segs = isSoftwareGl ? 36 : 72;

    // 1. Studio Slate Table, Charred Oak Butcher Board, Ramekin, Salt & Charcoal Bed
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const tableGeo = new THREE.PlaneGeometry(18, 18);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x0b0a09,
      roughness: 0.78,
      metalness: 0.04,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.position.y = -0.44;
    tableMesh.receiveShadow = true;
    stageGroup.add(tableMesh);
    disposables.push(tableGeo, tableMat);

    const boardShape = new THREE.Shape();
    const bw = 1.92;
    const bd = 1.48;
    const br = 0.14;
    boardShape.moveTo(-bw + br, -bd);
    boardShape.lineTo(bw - br, -bd);
    boardShape.quadraticCurveTo(bw, -bd, bw, -bd + br);
    boardShape.lineTo(bw, bd - br);
    boardShape.quadraticCurveTo(bw, bd, bw - br, bd);
    boardShape.lineTo(-bw + br, bd);
    boardShape.quadraticCurveTo(-bw, bd, -bw, bd - br);
    boardShape.lineTo(-bw, -bd + br);
    boardShape.quadraticCurveTo(-bw, -bd, -bw + br, -bd);

    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 3,
    });
    boardGeo.rotateX(Math.PI / 2);
    const bUv = boardGeo.attributes.uv;
    const bPos = boardGeo.attributes.position;
    for (let i = 0; i < bUv.count; i++) {
      bUv.setXY(i, bPos.getX(i) * 0.28 + 0.5, bPos.getZ(i) * 0.34 + 0.5);
    }
    bUv.needsUpdate = true;

    const boardMat = new THREE.MeshStandardMaterial({
      map: woodTex.map,
      normalMap: woodTex.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: woodTex.roughnessMap,
      roughness: 0.85,
      metalness: 0.03,
    });
    const boardMesh = new THREE.Mesh(boardGeo, boardMat);
    boardMesh.position.set(0.06, -0.26, 0.04);
    boardMesh.receiveShadow = true;
    boardMesh.castShadow = true;
    stageGroup.add(boardMesh);
    disposables.push(boardGeo, boardMat);

    const contactGeo = new THREE.PlaneGeometry(2.7, 2.7);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.set(0, -0.226, 0);
    stageGroup.add(contactMesh);
    disposables.push(contactGeo, contactMat);

    // Ceramic sauce ramekin
    const ramekinProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.35, 0.18),
      new THREE.Vector2(0.32, 0.2),
      new THREE.Vector2(0.27, 0.06),
      new THREE.Vector2(0.0, 0.06),
    ];
    const ramekinGeo = new THREE.LatheGeometry(ramekinProfile, 32);
    const ramekinMat = new THREE.MeshStandardMaterial({
      color: 0x3b342d,
      roughness: 0.45,
      metalness: 0.04,
    });
    const ramekin = new THREE.Mesh(ramekinGeo, ramekinMat);
    ramekin.position.set(-1.34, -0.228, 0.64);
    ramekin.castShadow = true;
    ramekin.receiveShadow = true;
    stageGroup.add(ramekin);

    const ramekinSauceGeo = new THREE.CircleGeometry(0.3, 28);
    const saucePhysicalMat = new THREE.MeshPhysicalMaterial({
      color: 0x420c04,
      roughness: 0.06,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.48,
    });
    const ramekinSauce = new THREE.Mesh(ramekinSauceGeo, saucePhysicalMat);
    ramekinSauce.rotation.x = -Math.PI / 2;
    ramekinSauce.position.set(-1.34, -0.072, 0.64);
    stageGroup.add(ramekinSauce);
    disposables.push(ramekinGeo, ramekinMat, ramekinSauceGeo, saucePhysicalMat);

    // Flaky sea salt & cracked peppercorns
    const flakeGeo = new THREE.DodecahedronGeometry(0.017, 0);
    const flakeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f0e8,
      roughness: 0.34,
      metalness: 0.02,
    });
    const saltCount = 30;
    const saltInst = new THREE.InstancedMesh(flakeGeo, flakeMat, saltCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < saltCount; i++) {
      const ang = (i / saltCount) * Math.PI * 1.4 - 0.5;
      const dist = 1.04 + (i % 5) * 0.1;
      dummy.position.set(
        Math.cos(ang) * dist - 0.28,
        -0.222,
        Math.sin(ang) * dist * 0.72 + 0.4
      );
      dummy.rotation.set(i * 0.7, i * 1.3, i * 0.4);
      const sc = 0.65 + (i % 4) * 0.24;
      dummy.scale.set(sc * 1.25, sc * 0.55, sc);
      dummy.updateMatrix();
      saltInst.setMatrixAt(i, dummy.matrix);
    }
    saltInst.instanceMatrix.needsUpdate = true;
    saltInst.computeBoundingSphere();
    stageGroup.add(saltInst);
    disposables.push(flakeGeo, flakeMat);

    // Glowing Charcoal Lumps behind board
    const charcoalMat = new THREE.MeshStandardMaterial({
      map: charcoalTex.map,
      normalMap: charcoalTex.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: charcoalTex.roughnessMap,
      emissiveMap: charcoalTex.emissiveMap,
      emissive: new THREE.Color(0xff5214),
      emissiveIntensity: 2.15,
      roughness: 0.9,
      metalness: 0.05,
    });
    disposables.push(charcoalMat);

    for (let i = 0; i < 12; i++) {
      const lumpGeo = new THREE.IcosahedronGeometry(0.24 + (i % 3) * 0.07, 2);
      const lp = lumpGeo.attributes.position;
      for (let v = 0; v < lp.count; v++) {
        const vx = lp.getX(v);
        const vy = lp.getY(v);
        const vz = lp.getZ(v);
        const n = fbmPeriodic(vx * 0.5 + 0.5, vz * 0.5 + 0.5, 4, 2, 500 + i * 11);
        const s = 0.78 + n * 0.52;
        lp.setXYZ(v, vx * s, vy * s * 0.72, vz * s);
      }
      lumpGeo.computeVertexNormals();
      const lump = new THREE.Mesh(lumpGeo, charcoalMat);
      const t = (i / 11) * 2 - 1;
      lump.position.set(t * 2.15, -0.32 + (i % 2) * 0.08, -1.9 - Math.abs(t) * 0.35);
      lump.rotation.set(i * 0.8, i * 1.4, i * 0.3);
      stageGroup.add(lump);
      disposables.push(lumpGeo);
    }

    // Rising embers behind charcoal
    const sparkCount = 26;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkSeeds = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 3.8;
      sparkPos[i * 3 + 1] = -0.25 + Math.random() * 2.1;
      sparkPos[i * 3 + 2] = -1.65 - Math.random() * 1.1;
      sparkSeeds[i] = Math.random() * 10;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      map: glowSprite,
      size: 0.085,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xff9436,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    stageGroup.add(sparks);
    disposables.push(sparkGeo, sparkMat);

    // Subtle warm grill steam wisps rising off the hot burger
    const steamCount = 14;
    const steamPos = new Float32Array(steamCount * 3);
    const steamSeeds = new Float32Array(steamCount);
    for (let i = 0; i < steamCount; i++) {
      const ang = (i / steamCount) * Math.PI * 2;
      steamPos[i * 3] = Math.cos(ang) * (0.25 + (i % 3) * 0.22);
      steamPos[i * 3 + 1] = 0.25 + Math.random() * 1.25;
      steamPos[i * 3 + 2] = Math.sin(ang) * (0.25 + (i % 3) * 0.22);
      steamSeeds[i] = i * 1.7;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
      map: steamSprite,
      size: 0.82,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      color: 0xf7eee3,
    });
    const steam = new THREE.Points(steamGeo, steamMat);
    stageGroup.add(steam);
    disposables.push(steamGeo, steamMat);

    // 2. Hero Photorealistic Gourmet Burger Assembly
    const burgerGroup = new THREE.Group();
    scene.add(burgerGroup);

    const layers = {
      bottomBun: new THREE.Group(),
      sauceBottom: new THREE.Group(),
      lettuce: new THREE.Group(),
      patty1: new THREE.Group(),
      cheese1: new THREE.Group(),
      patty2: new THREE.Group(),
      cheese2: new THREE.Group(),
      bacon: new THREE.Group(),
      egg: new THREE.Group(),
      tomato: new THREE.Group(),
      onions: new THREE.Group(),
      sauceTop: new THREE.Group(),
      topBun: new THREE.Group(),
    };
    Object.values(layers).forEach((g) => burgerGroup.add(g));

    // Brioche Bun Material
    const bunMat = new THREE.MeshPhysicalMaterial({
      map: bunTex.map,
      normalMap: bunTex.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: bunTex.roughnessMap,
      roughness: 0.78,
      metalness: 0.0,
      clearcoat: 0.56,
      clearcoatRoughness: 0.24,
    });
    disposables.push(bunMat);

    const bottomProfile = [
      new THREE.Vector2(0.0, -0.15),
      new THREE.Vector2(0.81, -0.15),
      new THREE.Vector2(0.93, -0.09),
      new THREE.Vector2(0.98, 0.01),
      new THREE.Vector2(0.94, 0.09),
      new THREE.Vector2(0.85, 0.12),
      new THREE.Vector2(0.0, 0.12),
    ];
    const bottomBunGeo = new THREE.LatheGeometry(bottomProfile, segs);
    sculptOrganicBunDome(bottomBunGeo, 3.2);
    const bottomBunMesh = new THREE.Mesh(bottomBunGeo, bunMat);
    bottomBunMesh.castShadow = true;
    bottomBunMesh.receiveShadow = true;
    layers.bottomBun.add(bottomBunMesh);
    disposables.push(bottomBunGeo);

    // Continuous smoky BBQ sauce drip collar
    layers.sauceBottom.add(createContinuousSauceDripCollar(saucePhysicalMat, disposables, 0.91, 1.4));

    // Multi-layered crisp organic lettuce
    const lettuceMat = new THREE.MeshPhysicalMaterial({
      map: lettuceTex.map,
      normalMap: lettuceTex.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: lettuceTex.roughnessMap,
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
    });
    const leafGeo = createOrganicLeafGeometry();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + (i % 2) * 0.22;
      const leaf = new THREE.Mesh(leafGeo, lettuceMat);
      const r = 0.52 + (i % 3) * 0.06;
      leaf.position.set(Math.cos(ang) * r, (i % 3) * 0.014, Math.sin(ang) * r);
      leaf.rotation.y = -ang + Math.PI / 2;
      leaf.rotation.x = 0.11 * ((i % 2) * 2 - 1);
      leaf.rotation.z = 0.07 * ((i % 3) - 1);
      leaf.scale.set(0.95 + (i % 3) * 0.09, 1, 1.04);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      layers.lettuce.add(leaf);
    }
    disposables.push(leafGeo, lettuceMat);

    // Craggly Hand-Formed Angus Beef & Crispy Chicken Patties (with real photo displacement!)
    const beefMat = new THREE.MeshPhysicalMaterial({
      map: beefTex.map,
      normalMap: beefTex.normalMap,
      normalScale: new THREE.Vector2(1.85, 1.85),
      roughnessMap: beefTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.02,
      clearcoat: 0.36,
      clearcoatRoughness: 0.2,
      displacementScale: 0.065,
      displacementBias: -0.032,
    });
    const chickenMat = new THREE.MeshPhysicalMaterial({
      map: chickenTex.map,
      normalMap: chickenTex.normalMap,
      normalScale: new THREE.Vector2(2.1, 2.1),
      roughnessMap: chickenTex.roughnessMap,
      roughness: 0.84,
      metalness: 0.01,
      clearcoat: 0.28,
      clearcoatRoughness: 0.26,
      displacementScale: 0.105,
      displacementBias: -0.05,
    });

    const pattySegs = isSoftwareGl ? 48 : 88;
    const pattyHeightSegs = isSoftwareGl ? 10 : 18;
    const patty1Geo = new THREE.CylinderGeometry(0.96, 0.98, 0.26, pattySegs, pattyHeightSegs);
    sculptHandFormedPatty(patty1Geo, 17);
    const patty1Mesh = new THREE.Mesh(patty1Geo, beefMat);
    patty1Mesh.castShadow = true;
    patty1Mesh.receiveShadow = true;
    layers.patty1.add(patty1Mesh);

    const patty2Geo = new THREE.CylinderGeometry(0.94, 0.96, 0.25, pattySegs, pattyHeightSegs);
    sculptHandFormedPatty(patty2Geo, 43);
    const patty2Mesh = new THREE.Mesh(patty2Geo, beefMat);
    patty2Mesh.rotation.y = 1.15;
    patty2Mesh.castShadow = true;
    patty2Mesh.receiveShadow = true;
    layers.patty2.add(patty2Mesh);
    disposables.push(patty1Geo, patty2Geo, beefMat, chickenMat);

    // Continuous Draped Melted Cheddar Cheese
    const cheeseMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb32c,
      roughness: 0.16,
      metalness: 0.01,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      sheen: 0.22,
      sheenColor: new THREE.Color(0xffe096),
    });
    disposables.push(cheeseMat);

    layers.cheese1.add(createContinuousMeltedCheeseMesh(cheeseMat, disposables, Math.PI / 5, 1.2));
    layers.cheese2.add(createContinuousMeltedCheeseMesh(cheeseMat, disposables, -Math.PI / 6, 4.7));

    // Smoked Crispy Bacon Strips
    const baconGeo = new THREE.BoxGeometry(1.68, 0.04, 0.34, 32, 2, 6);
    const bPosAttr = baconGeo.attributes.position;
    for (let i = 0; i < bPosAttr.count; i++) {
      const x = bPosAttr.getX(i);
      const z = bPosAttr.getZ(i);
      const wave = Math.sin(x * 5.4 + z * 3.1) * 0.048 + Math.cos(x * 11.2) * 0.015;
      bPosAttr.setY(i, bPosAttr.getY(i) + wave);
      bPosAttr.setZ(i, z + Math.sin(x * 3.4) * 0.042);
    }
    baconGeo.computeVertexNormals();
    const baconMat = new THREE.MeshPhysicalMaterial({
      map: baconTex.map,
      normalMap: baconTex.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: baconTex.roughnessMap,
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
    });
    for (let i = -1; i <= 1; i++) {
      const strip = new THREE.Mesh(baconGeo, baconMat);
      strip.position.set(i * 0.13, Math.abs(i) * 0.016, i * 0.27);
      strip.rotation.y = i * 0.36 + 0.18;
      strip.castShadow = true;
      strip.receiveShadow = true;
      layers.bacon.add(strip);
    }
    disposables.push(baconGeo, baconMat);

    // Fried Egg ("A lo Pobre")
    const eggWhiteGeo = new THREE.CylinderGeometry(0.76, 0.78, 0.04, 44, 2);
    const ewPos = eggWhiteGeo.attributes.position;
    for (let i = 0; i < ewPos.count; i++) {
      const x = ewPos.getX(i);
      const z = ewPos.getZ(i);
      const ang = Math.atan2(z, x);
      const s = 1 + Math.sin(ang * 5 + 0.4) * 0.11 + Math.cos(ang * 9) * 0.05;
      ewPos.setX(i, x * s);
      ewPos.setZ(i, z * s);
    }
    eggWhiteGeo.computeVertexNormals();
    const eggWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf5e8,
      roughness: 0.22,
      clearcoat: 0.75,
      clearcoatRoughness: 0.15,
    });
    const eggWhite = new THREE.Mesh(eggWhiteGeo, eggWhiteMat);
    eggWhite.castShadow = true;
    layers.egg.add(eggWhite);

    const yolkGeo = new THREE.SphereGeometry(0.28, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const yolkMat = new THREE.MeshPhysicalMaterial({
      color: 0xff9b0f,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const yolk = new THREE.Mesh(yolkGeo, yolkMat);
    yolk.position.set(0.08, 0.012, -0.05);
    yolk.scale.set(1, 0.68, 1);
    layers.egg.add(yolk);
    disposables.push(eggWhiteGeo, eggWhiteMat, yolkGeo, yolkMat);

    // Heirloom Beefsteak Tomato Slices
    const tomatoGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.056, 36);
    const tomatoMat = new THREE.MeshPhysicalMaterial({
      map: tomatoTex.map,
      normalMap: tomatoTex.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: tomatoTex.roughnessMap,
      roughness: 0.3,
      clearcoat: 0.95,
      clearcoatRoughness: 0.07,
    });
    const tom1 = new THREE.Mesh(tomatoGeo, tomatoMat);
    tom1.position.set(-0.28, 0, 0.16);
    tom1.rotation.z = 0.04;
    tom1.castShadow = true;
    const tom2 = new THREE.Mesh(tomatoGeo, tomatoMat);
    tom2.position.set(0.3, 0.015, -0.14);
    tom2.rotation.z = -0.04;
    tom2.castShadow = true;
    layers.tomato.add(tom1, tom2);
    disposables.push(tomatoGeo, tomatoMat);

    // Red Onion Rings + Crispy Golden Onion Rings
    const redOnionGeo = new THREE.TorusGeometry(0.46, 0.028, 12, 36);
    const redOnionMat = new THREE.MeshPhysicalMaterial({
      color: 0x7c1c54,
      roughness: 0.22,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
    });
    const ro1 = new THREE.Mesh(redOnionGeo, redOnionMat);
    ro1.rotation.x = Math.PI / 2;
    ro1.position.set(-0.22, 0.02, -0.14);
    const ro2 = new THREE.Mesh(redOnionGeo, redOnionMat);
    ro2.rotation.x = Math.PI / 2;
    ro2.position.set(0.24, 0.028, 0.2);

    const crispyRingGeo = new THREE.TorusGeometry(0.44, 0.072, 16, 36);
    const crispyRingMat = new THREE.MeshPhysicalMaterial({
      map: chickenTex.map,
      normalMap: chickenTex.normalMap,
      normalScale: new THREE.Vector2(1.6, 1.6),
      roughnessMap: chickenTex.roughnessMap,
      roughness: 0.76,
      clearcoat: 0.22,
    });
    const cr1 = new THREE.Mesh(crispyRingGeo, crispyRingMat);
    cr1.rotation.x = Math.PI / 2;
    cr1.position.set(-0.24, 0.045, 0.12);
    cr1.castShadow = true;
    const cr2 = new THREE.Mesh(crispyRingGeo, crispyRingMat);
    cr2.rotation.x = Math.PI / 2;
    cr2.position.set(0.25, 0.06, -0.1);
    cr2.castShadow = true;

    layers.onions.add(ro1, ro2, cr1, cr2);
    disposables.push(redOnionGeo, redOnionMat, crispyRingGeo, crispyRingMat);

    // Top Sauce Glaze Collar
    layers.sauceTop.add(createContinuousSauceDripCollar(saucePhysicalMat, disposables, 0.85, 3.9));

    // Plump Artisanal Brioche Crown + 72 Natural Clustered Sesame Seeds
    const topProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(0.98, 0.07),
      new THREE.Vector2(0.95, 0.22),
      new THREE.Vector2(0.81, 0.39),
      new THREE.Vector2(0.54, 0.52),
      new THREE.Vector2(0.24, 0.58),
      new THREE.Vector2(0.0, 0.59),
    ];
    const topBunGeo = new THREE.LatheGeometry(topProfile, segs);
    sculptOrganicBunDome(topBunGeo, 7.1);
    const topBunMesh = new THREE.Mesh(topBunGeo, bunMat);
    topBunMesh.castShadow = true;
    topBunMesh.receiveShadow = true;
    layers.topBun.add(topBunMesh);
    disposables.push(topBunGeo);

    const seedProfile = [
      new THREE.Vector2(0.0, -0.022),
      new THREE.Vector2(0.011, -0.012),
      new THREE.Vector2(0.013, 0.004),
      new THREE.Vector2(0.006, 0.02),
      new THREE.Vector2(0.0, 0.026),
    ];
    const seedGeo = new THREE.LatheGeometry(seedProfile, 10);
    seedGeo.scale(1.0, 1.0, 0.45);
    const seedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.0,
    });
    const seedCount = 72;
    const seeds = new THREE.InstancedMesh(seedGeo, seedMat, seedCount);
    const seedDummy = new THREE.Object3D();
    const seedColor = new THREE.Color();
    for (let i = 0; i < seedCount; i++) {
      // Natural jittered distribution over upper brioche dome
      const jitterR = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.07;
      const jitterA = Math.sin(i * 78.233) * 0.25;
      const t = (i + 0.5) / (seedCount + 2);
      const r = Math.min(0.82, Math.sqrt(t) * 0.78 + jitterR);
      const theta = i * 2.3999632 + jitterA;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = 0.578 - Math.pow(r, 2.05) * 0.46;
      seedDummy.position.set(x, y, z);
      seedDummy.lookAt(x * 1.6, y + 0.9, z * 1.6);
      seedDummy.rotateZ(i * 1.37);
      const sc = 0.78 + (i % 5) * 0.085;
      seedDummy.scale.setScalar(sc);
      seedDummy.updateMatrix();
      seeds.setMatrixAt(i, seedDummy.matrix);

      const toast = (i % 5) * 0.055;
      seedColor.setRGB(0.96 - toast * 0.55, 0.87 - toast * 1.25, 0.67 - toast * 1.9);
      seeds.setColorAt(i, seedColor);
    }
    seeds.instanceMatrix.needsUpdate = true;
    if (seeds.instanceColor) seeds.instanceColor.needsUpdate = true;
    seeds.computeBoundingSphere();
    layers.topBun.add(seeds);
    disposables.push(seedGeo, seedMat);

    // Hot-swap REAL photographic PBR textures extracted from our local burger photographs
    let disposed = false;
    let photoPackCleanup: (() => void) | null = null;
    void loadBurgerPhotoTexturePack(maxAnisotropy).then((pack) => {
      if (!pack || disposed) {
        pack?.dispose();
        return;
      }
      photoPackCleanup = pack.dispose;

      beefMat.map = pack.beef.map;
      beefMat.normalMap = pack.beef.normalMap;
      beefMat.roughnessMap = pack.beef.roughnessMap;
      beefMat.displacementMap = pack.beef.displacementMap || null;
      beefMat.needsUpdate = true;

      chickenMat.map = pack.chicken.map;
      chickenMat.normalMap = pack.chicken.normalMap;
      chickenMat.roughnessMap = pack.chicken.roughnessMap;
      chickenMat.displacementMap = pack.chicken.displacementMap || null;
      chickenMat.needsUpdate = true;

      bunMat.map = pack.bun.map;
      bunMat.normalMap = pack.bun.normalMap;
      bunMat.roughnessMap = pack.bun.roughnessMap;
      bunMat.needsUpdate = true;

      baconMat.map = pack.bacon.map;
      baconMat.normalMap = pack.bacon.normalMap;
      baconMat.roughnessMap = pack.bacon.roughnessMap;
      baconMat.needsUpdate = true;

      cheeseMat.map = pack.cheese.map;
      cheeseMat.normalMap = pack.cheese.normalMap;
      cheeseMat.roughnessMap = pack.cheese.roughnessMap;
      cheeseMat.color.setHex(0xffffff);
      cheeseMat.needsUpdate = true;

      lettuceMat.map = pack.lettuce.map;
      lettuceMat.normalMap = pack.lettuce.normalMap;
      lettuceMat.roughnessMap = pack.lettuce.roughnessMap;
      lettuceMat.needsUpdate = true;

      tomatoMat.map = pack.tomato.map;
      tomatoMat.normalMap = pack.tomato.normalMap;
      tomatoMat.roughnessMap = pack.tomato.roughnessMap;
      tomatoMat.needsUpdate = true;

      crispyRingMat.map = pack.chicken.map;
      crispyRingMat.normalMap = pack.chicken.normalMap;
      crispyRingMat.roughnessMap = pack.chicken.roughnessMap;
      crispyRingMat.needsUpdate = true;

      boardMat.map = pack.wood.map;
      boardMat.normalMap = pack.wood.normalMap;
      boardMat.roughnessMap = pack.wood.roughnessMap;
      boardMat.needsUpdate = true;
    });

    // Optional GPU Postprocessing: subtle optical bloom strictly on glowing charcoal cracks
    let composer: EffectComposer | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.22,
        0.4,
        0.92
      );
      const outputPass = new OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      renderer.compile(scene, camera);
    }

    const currentY: Record<keyof typeof layers, number> = {
      bottomBun: -0.08,
      sauceBottom: 0.04,
      lettuce: 0.08,
      patty1: 0.21,
      cheese1: 0.35,
      patty2: 0.47,
      cheese2: 0.61,
      bacon: 0.68,
      egg: 0.74,
      tomato: 0.78,
      onions: 0.84,
      sauceTop: 0.9,
      topBun: 0.92,
    };

    let animId = 0;
    let prevTime = performance.now();

    const onControlStart = () => {
      stateRef.current.cameraTweenActive = false;
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlStart);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            animId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            animId = window.setTimeout(cb, 80);
          }
        };
        animId = window.setTimeout(poll, 5);
      } else {
        animId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const s = stateRef.current;
      const isChicken = s.preset === 'pollo_crispy';
      patty1Mesh.material = isChicken ? chickenMat : beefMat;
      patty2Mesh.material = isChicken ? chickenMat : beefMat;

      layers.patty2.visible = s.hasDouble;
      layers.cheese2.visible = s.hasDouble;
      layers.bacon.visible = s.hasBacon;
      layers.egg.visible = s.hasEgg;
      const showCrispyRings = s.preset === 'doble_tocino' || s.hasDouble;
      cr1.visible = showCrispyRings;
      cr2.visible = showCrispyRings;

      // Living charcoal pulse & ember sparks
      const pulse = Math.sin(now * 0.0024) * 0.24 + Math.sin(now * 0.0051) * 0.1;
      emberLight.intensity = 5.4 + pulse * 2.2;
      charcoalMat.emissiveIntensity = 1.95 + pulse * 0.4;

      const spAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sparkCount; i++) {
        let sy = spAttr.getY(i) + dt * (0.26 + (i % 4) * 0.07);
        const sx = spAttr.getX(i) + Math.sin(now * 0.0015 + sparkSeeds[i]) * dt * 0.11;
        if (sy > 1.9) sy = -0.25;
        spAttr.setXY(i, sx, sy);
      }
      spAttr.needsUpdate = true;

      // Lazy rising hot grill steam wisps
      const stAttr = steamGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < steamCount; i++) {
        let sy = stAttr.getY(i) + dt * (0.14 + (i % 3) * 0.04);
        const sx = stAttr.getX(i) + Math.sin(now * 0.0009 + steamSeeds[i]) * dt * 0.07;
        if (sy > 1.65) sy = 0.22;
        stAttr.setXY(i, sx, sy);
      }
      stAttr.needsUpdate = true;

      const gap = s.exploded ? 0.24 : 0.0;
      let cursor = -0.08;

      const targets: Record<keyof typeof layers, number> = {
        bottomBun: cursor,
        sauceBottom: (cursor += 0.115 + gap * 0.55),
        lettuce: (cursor += 0.04 + gap * 0.65),
        patty1: (cursor += 0.135 + gap * 0.85),
        cheese1: (cursor += 0.125 + gap * 0.6),
        patty2: s.hasDouble ? (cursor += 0.175 + gap * 0.85) : cursor,
        cheese2: s.hasDouble ? (cursor += 0.125 + gap * 0.6) : cursor,
        bacon: s.hasBacon ? (cursor += 0.055 + gap * 0.7) : cursor,
        egg: s.hasEgg ? (cursor += 0.06 + gap * 0.7) : cursor,
        tomato: (cursor += 0.055 + gap * 0.65),
        onions: (cursor += 0.055 + gap * 0.65),
        sauceTop: (cursor += 0.042 + gap * 0.5),
        topBun: (cursor += 0.024 + gap * 0.85),
      };

      (Object.keys(layers) as Array<keyof typeof layers>).forEach((key) => {
        currentY[key] = THREE.MathUtils.damp(currentY[key], targets[key], 8.5, dt);
        layers[key].position.y = currentY[key];
      });

      if (s.cameraTweenActive) {
        const destPos =
          s.cameraPreset === 'front'
            ? _camPosFront
            : s.cameraPreset === 'top'
            ? _camPosTop
            : _camPosStudio;
        const destTarget =
          s.cameraPreset === 'front'
            ? _camTargetFront
            : s.cameraPreset === 'top'
            ? _camTargetTop
            : _camTargetStudio;
        const alpha = 1 - Math.exp(-6 * dt);
        camera.position.lerp(destPos, alpha);
        controls.target.lerp(destTarget, alpha);
        if (camera.position.distanceTo(destPos) < 0.025) {
          s.cameraTweenActive = false;
        }
      }

      controls.update();
      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        animId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      animId = window.requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animId);
      window.clearTimeout(animId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      composer?.dispose();
      photoPackCleanup?.();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const currentMeta = PRESETS[preset];

  return (
    <div className="relative w-full h-full min-h-[400px] sm:min-h-[460px] lg:min-h-[520px] rounded-2xl overflow-hidden bg-[#060606] border border-white/15 select-none">
      {/* 3D Canvas Container or Fallback */}
      {webglError ? (
        <div className="relative w-full h-full min-h-[400px]">
          <OptimizedImage
            src="/src/assets/images/hero_brasa_burger_1795785691467.jpg"
            alt="Hamburguesa artesanal BRASA BURGER"
            priority
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-[#141414] border border-white/15 rounded-xl p-3 text-xs text-[#FFF4E3]">
            Vista 3D interactiva disponible en navegadores con aceleración WebGL.
          </div>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full min-h-[400px] sm:min-h-[460px] lg:min-h-[520px] cursor-grab active:cursor-grabbing"
        />
      )}

      {/* Top Subtle Info Strip (Solid surface, zero backdrop-filter over WebGL) */}
      {!webglError && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="bg-[#141414]/95 border border-white/15 rounded-lg px-3 py-1.5 pointer-events-auto">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF651D]">
              Estudio Fotográfico 3D · Arrastra para rotar
            </p>
            <p className="text-xs font-extrabold text-white">
              {currentMeta.label}{' '}
              <span className="font-mono text-[#FF651D] ml-1">{formatPEN(currentMeta.price)}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => triggerCameraPreset('studio')}
              className="px-2.5 py-1.5 rounded-lg bg-[#141414]/95 border border-white/15 text-[11px] font-semibold text-[#FFF4E3] hover:border-[#FF651D] cursor-pointer"
            >
              3/4
            </button>
            <button
              type="button"
              onClick={() => triggerCameraPreset('front')}
              className="px-2.5 py-1.5 rounded-lg bg-[#141414]/95 border border-white/15 text-[11px] font-semibold text-[#FFF4E3] hover:border-[#FF651D] cursor-pointer"
            >
              Frontal
            </button>
            <button
              type="button"
              onClick={() => triggerCameraPreset('top')}
              className="px-2.5 py-1.5 rounded-lg bg-[#141414]/95 border border-white/15 text-[11px] font-semibold text-[#FFF4E3] hover:border-[#FF651D] cursor-pointer"
            >
              Cenital
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Compact Bottom Dock */}
      {!webglError && (
        <div className="absolute bottom-3 left-3 right-3 flex justify-center pointer-events-none">
          {dockCollapsed ? (
            <button
              type="button"
              onClick={() => setDockCollapsed(false)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] border border-white/20 text-xs font-semibold text-white hover:border-[#FF651D] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#FF651D]" aria-hidden="true" />
              <span>Controles 3D</span>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <div className="pointer-events-auto w-full bg-[#141414]/95 border border-white/15 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xl">
              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1">
                {(Object.values(PRESETS) as BurgerPresetMeta[]).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectPreset(item.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      preset === item.id
                        ? 'bg-[#FF651D] text-white'
                        : 'bg-[#262626] text-[#FFF4E3]/80 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Ingredient & Exploded Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                    exploded
                      ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                      : 'bg-[#222] border-white/15 text-[#FFF4E3] hover:border-[#FF651D]'
                  }`}
                >
                  <Layers className="w-3 h-3" aria-hidden="true" />
                  {exploded ? 'Unir' : 'Despiezar'}
                </button>

                <button
                  type="button"
                  onClick={() => setHasDouble((v) => !v)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                    hasDouble
                      ? 'border-[#FF651D] text-[#FF651D] bg-[#FF651D]/10'
                      : 'border-white/15 text-neutral-400'
                  }`}
                >
                  +Doble
                </button>
                <button
                  type="button"
                  onClick={() => setHasBacon((v) => !v)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                    hasBacon
                      ? 'border-[#FF651D] text-[#FF651D] bg-[#FF651D]/10'
                      : 'border-white/15 text-neutral-400'
                  }`}
                >
                  +Tocino
                </button>
                <button
                  type="button"
                  onClick={() => setHasEgg((v) => !v)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                    hasEgg
                      ? 'border-[#FF651D] text-[#FF651D] bg-[#FF651D]/10'
                      : 'border-white/15 text-neutral-400'
                  }`}
                >
                  +Huevo
                </button>

                {onOrderPreset && (
                  <button
                    type="button"
                    onClick={() => onOrderPreset(preset)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white text-[#181818] text-[11px] font-extrabold hover:bg-[#FFF4E3] cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#FF651D]" aria-hidden="true" />
                    Pedir
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setExploded(false);
                    triggerCameraPreset('studio');
                  }}
                  title="Restablecer cámara"
                  aria-label="Restablecer cámara 3D"
                  className="p-1 rounded-md text-neutral-400 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setDockCollapsed(true)}
                  title="Ocultar barra (H)"
                  aria-label="Colapsar controles 3D"
                  className="p-1 rounded-md text-neutral-400 hover:text-white cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
