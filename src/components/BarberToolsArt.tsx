import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import toolClipperUrl from '../assets/images/tool_clipper_1796906558911.jpg';
import toolRazorUrl from '../assets/images/tool_razor_1796906561677.jpg';
import toolShearsUrl from '../assets/images/tool_shears_1796906559328.jpg';
import shelfPomadeUrl from '../assets/images/shelf_pomade_1796906559918.jpg';
import shelfOilUrl from '../assets/images/shelf_oil_1796906562084.jpg';
import shelfTonicUrl from '../assets/images/shelf_tonic_1796906562335.jpg';
import type { ToolKind } from '../data/shopData';

const TOOL_PHOTO_MAP: Record<ToolKind, { src: string; scaleClass: string }> = {
  clipper: { src: toolClipperUrl, scaleClass: 'w-44 h-60 sm:w-52 sm:h-68' },
  taper: { src: toolClipperUrl, scaleClass: 'w-44 h-60 sm:w-52 sm:h-68' },
  shears: { src: toolShearsUrl, scaleClass: 'w-44 h-60 sm:w-52 sm:h-68' },
  combo: { src: toolShearsUrl, scaleClass: 'w-44 h-60 sm:w-52 sm:h-68' },
  razor: { src: toolRazorUrl, scaleClass: 'w-48 h-48 sm:w-56 sm:h-56' },
  brush: { src: toolRazorUrl, scaleClass: 'w-48 h-48 sm:w-56 sm:h-56' },
  towel: { src: toolRazorUrl, scaleClass: 'w-48 h-48 sm:w-56 sm:h-56' },
};

// Shared cache of flood-fill transparent PNG cutouts keyed from pure-white studio JPGs
const cutoutCache = new Map<string, string>();
const cutoutPending = new Map<string, Array<(url: string) => void>>();

/**
 * Flood-fills pure white studio backdrop pixels from image borders into clean alpha transparency
 * so photorealistic chrome tools float with true silhouette shadows and zero rectangular bounding boxes.
 */
export function loadWhiteKeyedCutout(src: string, onReady: (dataUrl: string) => void) {
  const existing = cutoutCache.get(src);
  if (existing) {
    onReady(existing);
    return;
  }
  const waiters = cutoutPending.get(src);
  if (waiters) {
    waiters.push(onReady);
    return;
  }
  cutoutPending.set(src, [onReady]);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const maxDim = 540;
    const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight, 1);
    const w = Math.max(1, Math.round(img.naturalWidth * ratio));
    const h = Math.max(1, Math.round(img.naturalHeight * ratio));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isBackdrop = (idx: number) => d[idx] > 234 && d[idx + 1] > 234 && d[idx + 2] > 234;

    const enqueue = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const pos = y * w + x;
      if (visited[pos] || !isBackdrop(pos * 4)) return;
      visited[pos] = 1;
      queue[tail++] = pos;
    };

    for (let x = 0; x < w; x++) {
      enqueue(x, 0);
      enqueue(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      enqueue(0, y);
      enqueue(w - 1, y);
    }

    while (head < tail) {
      const pos = queue[head++];
      const x = pos % w;
      const y = (pos - x) / w;
      d[pos * 4 + 3] = 0;
      enqueue(x + 1, y);
      enqueue(x - 1, y);
      enqueue(x, y + 1);
      enqueue(x, y - 1);
    }

    // Softly feather 1px silhouette fringe
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const pos = y * w + x;
        if (visited[pos]) continue;
        if (visited[pos - 1] || visited[pos + 1] || visited[pos - w] || visited[pos + w]) {
          const i4 = pos * 4;
          const lum = (d[i4] + d[i4 + 1] + d[i4 + 2]) / 3;
          d[i4 + 3] = Math.round(d[i4 + 3] * (lum > 185 ? 0.25 : 0.78));
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    const url = c.toDataURL('image/png');
    cutoutCache.set(src, url);
    const callbacks = cutoutPending.get(src) ?? [];
    cutoutPending.delete(src);
    callbacks.forEach((cb) => cb(url));
  };
  img.src = src;
}

/**
 * Photorealistic transparent-cutout studio barber tools for the Guard Menu.
 */
export function FloatingServiceTool({
  tool,
  className,
}: {
  tool: ToolKind;
  className?: string;
}) {
  const asset = TOOL_PHOTO_MAP[tool] ?? TOOL_PHOTO_MAP.clipper;
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() => cutoutCache.get(asset.src) ?? null);

  useEffect(() => {
    setCutoutUrl(cutoutCache.get(asset.src) ?? null);
    loadWhiteKeyedCutout(asset.src, (url) => setCutoutUrl(url));
  }, [asset.src]);

  if (!cutoutUrl) {
    return (
      <img
        src={asset.src}
        alt=""
        aria-hidden="true"
        className={`${className ?? asset.scaleClass} object-contain mix-blend-multiply select-none pointer-events-none`}
      />
    );
  }

  return (
    <img
      src={cutoutUrl}
      alt=""
      aria-hidden="true"
      className={`${className ?? asset.scaleClass} object-contain select-none pointer-events-none drop-shadow-[0_22px_20px_rgba(0,0,0,0.28)]`}
    />
  );
}

/**
 * Crisp monochrome mini icons used inside the dark Booking Drawer service rows.
 */
export function ServiceMiniIcon({ tool }: { tool: ToolKind }) {
  switch (tool) {
    case 'razor':
    case 'towel':
    case 'brush':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6 shrink-0 opacity-85" aria-hidden="true">
          <path d="M6 7 L21 18 L18 22 L4 11 Z" fill="url(#miniChrome)" stroke="#fff" strokeOpacity="0.45" />
          <path d="M19 19 L9 27" stroke="#E5E5E5" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="19" cy="19" r="1.8" fill="#FFFFFF" />
          <defs>
            <linearGradient id="miniChrome" x1="4" y1="6" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#666666" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'shears':
    case 'combo':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6 shrink-0 opacity-85" aria-hidden="true">
          <path d="M10 4 L18 20 M22 4 L14 20" stroke="#E5E5E5" strokeWidth="2" strokeLinecap="round" />
          <circle cx="11.5" cy="24.5" r="3.2" stroke="#BDBDBD" strokeWidth="1.8" />
          <circle cx="20.5" cy="24.5" r="3.2" stroke="#BDBDBD" strokeWidth="1.8" />
          <circle cx="16" cy="15.5" r="1.4" fill="#FFFFFF" />
        </svg>
      );
    case 'clipper':
    case 'taper':
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6 shrink-0 opacity-85" aria-hidden="true">
          <rect x="10" y="4" width="12" height="5" rx="1" fill="#D4D4D4" />
          <rect x="9.5" y="9" width="13" height="18" rx="4" fill="#2A2A2A" stroke="#CCCCCC" strokeWidth="1.4" />
          <line x1="14" y1="12" x2="14" y2="24" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      );
  }
}

let cachedCombPhotoUrl: string | null = null;

/**
 * One-shot PBR Three.js studio render of the handmade Chrome-spine carbon comb resting on a
 * chiseled dark basalt plinth under a tight overhead spotlight cone, matching the other 3 Shelf photos.
 */
function renderSpotlightCombSnapshot(): string | null {
  if (cachedCombPhotoUrl) return cachedCombPhotoUrl;
  try {
    const w = 520;
    const h = 600;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setClearColor(0x030304, 1);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 30);
    camera.position.set(0.18, 0.95, 5.15);
    camera.lookAt(0, -0.05, 0);

    // Chiseled dark basalt rock plinth with organic displaced top vertices
    const stoneCanvas = document.createElement('canvas');
    stoneCanvas.width = 512;
    stoneCanvas.height = 512;
    const sCtx = stoneCanvas.getContext('2d')!;
    sCtx.fillStyle = '#0e0e10';
    sCtx.fillRect(0, 0, 512, 512);
    let seed = 4321;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 14000; i++) {
      const v = Math.floor(6 + rand() * 44);
      sCtx.fillStyle = `rgb(${v},${v},${v})`;
      sCtx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 4, 1 + rand() * 3);
    }
    const stoneTex = new THREE.CanvasTexture(stoneCanvas);
    const plinthGeo = new THREE.BoxGeometry(2.55, 1.45, 1.85, 22, 12, 18);
    const posAttr = plinthGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const n = Math.sin(vx * 7.3 + vz * 5.1) * 0.032 + Math.cos(vy * 9.2 + vx * 4.4) * 0.025;
      posAttr.setXYZ(i, vx + n * 0.7, vy + n * 0.45, vz + n * 0.7);
    }
    plinthGeo.computeVertexNormals();

    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x161618,
      map: stoneTex,
      bumpMap: stoneTex,
      bumpScale: 0.08,
      roughness: 0.92,
      metalness: 0.06,
      envMapIntensity: 0.22,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, -1.26, 0);
    scene.add(plinth);

    // Forged brushed chrome spine + 30 milled carbon teeth resting cleanly on basalt stone
    const combGroup = new THREE.Group();
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce2,
      metalness: 0.98,
      roughness: 0.16,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.1,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      metalness: 0.38,
      roughness: 0.34,
      envMapIntensity: 0.48,
    });

    const spineGeo = new THREE.CapsuleGeometry(0.088, 1.78, 10, 20);
    spineGeo.rotateZ(Math.PI / 2);
    const spine = new THREE.Mesh(spineGeo, chromeMat);
    spine.position.set(0, 0.22, 0);
    combGroup.add(spine);

    const toothGeo = new THREE.BoxGeometry(0.026, 0.42, 0.042);
    const teeth = new THREE.InstancedMesh(toothGeo, carbonMat, 30);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 30; i++) {
      const x = -0.84 + i * 0.058;
      const isFine = i > 14;
      dummy.position.set(x, -0.02, 0);
      dummy.scale.set(isFine ? 0.76 : 1, isFine ? 0.9 : 1, 1);
      dummy.updateMatrix();
      teeth.setMatrixAt(i, dummy.matrix);
    }
    teeth.computeBoundingSphere();
    combGroup.add(teeth);

    combGroup.position.set(0, -0.14, 0.12);
    combGroup.rotation.set(-0.22, 0.26, 0.26);
    scene.add(combGroup);

    // Tight high-contrast gallery spotlight matching shelf_pomade / shelf_oil / shelf_tonic
    const spot = new THREE.SpotLight(0xffffff, 34, 12, Math.PI / 8.5, 0.78, 1.6);
    spot.position.set(0, 3.85, 0.85);
    spot.target.position.set(0, -0.45, 0);
    scene.add(spot);
    scene.add(spot.target);

    const rim = new THREE.DirectionalLight(0xe6eeff, 1.45);
    rim.position.set(-2.2, 2.8, -1.8);
    scene.add(rim);

    renderer.render(scene, camera);

    const comp = document.createElement('canvas');
    comp.width = w;
    comp.height = h;
    const cCtx = comp.getContext('2d')!;
    cCtx.drawImage(renderer.domElement, 0, 0);

    // Narrow feathered overhead gallery light cone matching the photography series
    cCtx.save();
    cCtx.globalCompositeOperation = 'screen';
    cCtx.filter = 'blur(18px)';
    const beam = cCtx.createLinearGradient(w * 0.5, 0, w * 0.5, h * 0.72);
    beam.addColorStop(0, 'rgba(255,255,255,0.52)');
    beam.addColorStop(0.28, 'rgba(255,255,255,0.16)');
    beam.addColorStop(0.68, 'rgba(255,255,255,0.03)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = beam;
    cCtx.beginPath();
    cCtx.moveTo(w * 0.44, -10);
    cCtx.lineTo(w * 0.56, -10);
    cCtx.lineTo(w * 0.76, h * 0.76);
    cCtx.lineTo(w * 0.24, h * 0.76);
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();

    cachedCombPhotoUrl = comp.toDataURL('image/jpeg', 0.92);

    envRT.dispose();
    stoneTex.dispose();
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else m.material?.dispose();
      }
    });
    renderer.dispose();
    return cachedCombPhotoUrl;
  } catch {
    return null;
  }
}

const SHELF_PHOTOS: Record<'pomade' | 'oil' | 'tonic', { src: string; alt: string }> = {
  pomade: {
    src: shelfPomadeUrl,
    alt: 'Matte pomade jar on obsidian plinth under studio spotlight',
  },
  oil: {
    src: shelfOilUrl,
    alt: 'Smoked glass beard oil dropper bottle on obsidian plinth under studio spotlight',
  },
  tonic: {
    src: shelfTonicUrl,
    alt: 'Hair tonic mist bottle on obsidian plinth under studio spotlight',
  },
};

export function ShelfProductSculpture({ kind }: { kind: 'pomade' | 'oil' | 'tonic' | 'comb' }) {
  const [combUrl, setCombUrl] = useState<string | null>(() => cachedCombPhotoUrl);

  useEffect(() => {
    if (kind === 'comb' && !combUrl) {
      const rendered = renderSpotlightCombSnapshot();
      if (rendered) setCombUrl(rendered);
    }
  }, [kind, combUrl]);

  if (kind === 'comb') {
    return (
      <div className="relative w-full aspect-[4/4.6] bg-[#040404] overflow-hidden">
        {combUrl ? (
          <img
            src={combUrl}
            alt="Handmade chrome-spine carbon comb on dark basalt plinth under studio spotlight"
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="w-full h-full bg-[#060606]" />
        )}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 50% 0%, rgba(255,255,255,0.16) 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />
      </div>
    );
  }

  const photo = SHELF_PHOTOS[kind];
  return (
    <div className="relative w-full aspect-[4/4.6] bg-[#040404] overflow-hidden">
      <img
        src={photo.src}
        alt={photo.alt}
        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse 48% 55% at 50% 0%, rgba(255,255,255,0.18) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
}
