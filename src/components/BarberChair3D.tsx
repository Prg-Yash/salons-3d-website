import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface BarberChair3DProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollTurnRef?: React.MutableRefObject<number>;
  introPending: boolean;
  revealStartedAt: number | null;
}

/**
 * Generates procedural diamond-tufted black leather bump & roughness maps
 * so the seat and backrest catch crisp studio specular highlights without heavy geometry.
 */
function createTuftedLeatherTextures(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Rich jet-black leather base color
  cCtx.fillStyle = '#0e0e10';
  cCtx.fillRect(0, 0, size, size);

  // Base pillowed cushion height
  bCtx.fillStyle = '#b8b8b8';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, size, size);

  // Subtle leather pebble micro-grain
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(160 + rand() * 50);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.14)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Diamond grid creases + stitched shading
  const step = 128;
  cCtx.strokeStyle = '#040405';
  cCtx.lineWidth = 6;
  bCtx.strokeStyle = '#222222';
  bCtx.lineWidth = 5;
  rCtx.strokeStyle = '#d4d4d4';
  rCtx.lineWidth = 6;

  for (let i = -size; i <= size * 2; i += step) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i + size, size);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(i + size, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + size, size);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(i + size, 0);
    bCtx.lineTo(i, size);
    bCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(i, 0);
    rCtx.lineTo(i + size, size);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(i + size, 0);
    rCtx.lineTo(i, size);
    rCtx.stroke();
  }

  // Deep tuft pits & raised glossy diamond pillows
  for (let y = 0; y <= size; y += step / 2) {
    for (let x = 0; x <= size; x += step / 2) {
      const isIntersection = ((x / (step / 2) + y / (step / 2)) % 2) === 0;
      if (isIntersection) {
        const cPit = cCtx.createRadialGradient(x, y, 2, x, y, 24);
        cPit.addColorStop(0, '#020202');
        cPit.addColorStop(1, 'rgba(14,14,16,0)');
        cCtx.fillStyle = cPit;
        cCtx.beginPath();
        cCtx.arc(x, y, 24, 0, Math.PI * 2);
        cCtx.fill();

        const pit = bCtx.createRadialGradient(x, y, 2, x, y, 26);
        pit.addColorStop(0, '#050505');
        pit.addColorStop(0.55, '#3b3b3b');
        pit.addColorStop(1, 'rgba(184,184,184,0)');
        bCtx.fillStyle = pit;
        bCtx.beginPath();
        bCtx.arc(x, y, 26, 0, Math.PI * 2);
        bCtx.fill();
      } else {
        const cPuff = cCtx.createRadialGradient(x, y, 4, x, y, 48);
        cPuff.addColorStop(0, 'rgba(42,42,46,0.55)');
        cPuff.addColorStop(1, 'rgba(14,14,16,0)');
        cCtx.fillStyle = cPuff;
        cCtx.beginPath();
        cCtx.arc(x, y, 48, 0, Math.PI * 2);
        cCtx.fill();

        const puff = bCtx.createRadialGradient(x, y, 4, x, y, 50);
        puff.addColorStop(0, 'rgba(255,255,255,0.72)');
        puff.addColorStop(1, 'rgba(184,184,184,0)');
        bCtx.fillStyle = puff;
        bCtx.beginPath();
        bCtx.arc(x, y, 50, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2.2, 2.2);
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 2.2);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.2, 2.2);
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap, roughnessMap };
}

/**
 * Builds a high-craft vintage Belmont/Takara chrome & tufted leather barber chair.
 * Root pivot sits flush at bottom center (y = 0).
 */
function buildBarberChair(
  leatherMat: THREE.MeshPhysicalMaterial,
  smoothLeatherMat: THREE.MeshPhysicalMaterial,
  chromeMat: THREE.MeshPhysicalMaterial,
  brushedChromeMat: THREE.MeshStandardMaterial,
  darkSteelMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const chair = new THREE.Group();

  // 1. Stepped heavy chrome hydraulic base (LatheGeometry)
  const baseProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.72, 0.0),
    new THREE.Vector2(0.72, 0.045),
    new THREE.Vector2(0.66, 0.075),
    new THREE.Vector2(0.56, 0.088),
    new THREE.Vector2(0.46, 0.14),
    new THREE.Vector2(0.28, 0.18),
    new THREE.Vector2(0.19, 0.24),
    new THREE.Vector2(0.16, 0.42),
    new THREE.Vector2(0.13, 0.44),
    new THREE.Vector2(0.115, 0.72),
  ];
  const baseGeo = new THREE.LatheGeometry(baseProfile, 48);
  const baseMesh = new THREE.Mesh(baseGeo, chromeMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  chair.add(baseMesh);

  // Rubber anti-slip base trim ring
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.018, 12, 48), darkSteelMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.016;
  chair.add(baseRing);

  // 2. Hydraulic foot pump U-bar at rear/side of base
  const pumpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.24, -0.1),
    new THREE.Vector3(-0.36, 0.2, -0.32),
    new THREE.Vector3(-0.32, 0.18, -0.56),
    new THREE.Vector3(0.0, 0.17, -0.64),
    new THREE.Vector3(0.32, 0.18, -0.56),
    new THREE.Vector3(0.36, 0.2, -0.32),
    new THREE.Vector3(0.24, 0.24, -0.1),
  ]);
  const pumpBar = new THREE.Mesh(new THREE.TubeGeometry(pumpCurve, 32, 0.022, 12, false), chromeMat);
  pumpBar.castShadow = true;
  chair.add(pumpBar);

  // Upper rotating chassis group (sits atop hydraulic piston)
  const upper = new THREE.Group();
  upper.position.y = 0.72;
  chair.add(upper);

  // 3. Under-seat mechanical steel chassis box + chrome trim skirt
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.88), darkSteelMat);
  chassis.position.set(0, 0.06, 0.02);
  upper.add(chassis);

  const skirtCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.5, 0.1, -0.44),
    new THREE.Vector3(-0.52, 0.1, 0.44),
    new THREE.Vector3(0.52, 0.1, 0.44),
    new THREE.Vector3(0.5, 0.1, -0.44),
  ]);
  const skirtTrim = new THREE.Mesh(new THREE.TubeGeometry(skirtCurve, 28, 0.024, 10, false), chromeMat);
  upper.add(skirtTrim);

  // 4. Deep quilted black leather seat cushion (beveled ExtrudeGeometry)
  const seatShape = new THREE.Shape();
  const sw = 0.46;
  const sd = 0.44;
  const sr = 0.09;
  seatShape.moveTo(-sw + sr, -sd);
  seatShape.lineTo(sw - sr, -sd);
  seatShape.quadraticCurveTo(sw, -sd, sw, -sd + sr);
  seatShape.lineTo(sw, sd - sr);
  seatShape.quadraticCurveTo(sw, sd, sw - sr, sd);
  seatShape.lineTo(-sw + sr, sd);
  seatShape.quadraticCurveTo(-sw, sd, -sw, sd - sr);
  seatShape.lineTo(-sw, -sd + sr);
  seatShape.quadraticCurveTo(-sw, -sd, -sw + sr, -sd);

  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.17,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 6,
  });
  seatGeo.rotateX(Math.PI / 2);
  const seatMesh = new THREE.Mesh(seatGeo, leatherMat);
  seatMesh.position.set(0, 0.34, 0.04);
  seatMesh.castShadow = true;
  seatMesh.receiveShadow = true;
  upper.add(seatMesh);

  // Front rolled bolster edge on seat
  const frontRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.94, 24),
    smoothLeatherMat,
  );
  frontRoll.rotation.z = Math.PI / 2;
  frontRoll.position.set(0, 0.25, 0.49);
  upper.add(frontRoll);

  // 5. Tall curved button-tufted backrest + polished chrome shell
  const backrestGroup = new THREE.Group();
  backrestGroup.position.set(0, 0.32, -0.42);
  backrestGroup.rotation.x = -0.14;
  upper.add(backrestGroup);

  const backShape = new THREE.Shape();
  const bw = 0.44;
  const bh = 0.92;
  backShape.moveTo(-bw + 0.08, 0);
  backShape.lineTo(bw - 0.08, 0);
  backShape.quadraticCurveTo(bw, 0, bw, 0.1);
  backShape.lineTo(bw * 0.96, bh - 0.16);
  backShape.quadraticCurveTo(bw * 0.92, bh, bw * 0.65, bh + 0.04);
  backShape.quadraticCurveTo(0, bh + 0.11, -bw * 0.65, bh + 0.04);
  backShape.quadraticCurveTo(-bw * 0.92, bh, -bw * 0.96, bh - 0.16);
  backShape.lineTo(-bw, 0.1);
  backShape.quadraticCurveTo(-bw, 0, -bw + 0.08, 0);

  const backLeatherGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 6,
  });
  const backLeather = new THREE.Mesh(backLeatherGeo, leatherMat);
  backLeather.position.set(0, 0.05, 0);
  backLeather.castShadow = true;
  backLeather.receiveShadow = true;
  backrestGroup.add(backLeather);

  // Dark rear panel with a polished bevel catches the light during the turn.
  const backShellGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.035,
    bevelSegments: 4,
  });
  const backShell = new THREE.Mesh(backShellGeo, [smoothLeatherMat, chromeMat]);
  backShell.position.set(0, 0.04, -0.06);
  backShell.scale.set(1.03, 1.02, 1);
  backrestGroup.add(backShell);

  // Instanced leather tuft buttons across backrest for unmistakable vintage Belmont detail
  const buttonCoords: Array<[number, number]> = [
    [-0.22, 0.28],
    [0, 0.28],
    [0.22, 0.28],
    [-0.11, 0.44],
    [0.11, 0.44],
    [-0.22, 0.6],
    [0, 0.6],
    [0.22, 0.6],
    [-0.11, 0.76],
    [0.11, 0.76],
    [0, 0.9],
  ];
  const buttonGeo = new THREE.SphereGeometry(0.022, 12, 10);
  const buttons = new THREE.InstancedMesh(buttonGeo, smoothLeatherMat, buttonCoords.length);
  const dummy = new THREE.Object3D();
  buttonCoords.forEach(([bx, by], idx) => {
    dummy.position.set(bx, by, 0.175);
    dummy.scale.set(1, 1, 0.55);
    dummy.updateMatrix();
    buttons.setMatrixAt(idx, dummy.matrix);
  });
  buttons.computeBoundingSphere();
  backrestGroup.add(buttons);

  // 6. Adjustable twin-rod chrome headrest + leather bolster pillow
  for (const side of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 14), chromeMat);
    rod.position.set(side * 0.11, 1.12, 0.02);
    backrestGroup.add(rod);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 14), chromeMat);
    collar.position.set(side * 0.11, 1.02, 0.02);
    backrestGroup.add(collar);
  }
  const headrestPillow = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.088, 0.28, 12, 20),
    smoothLeatherMat,
  );
  headrestPillow.rotation.z = Math.PI / 2;
  headrestPillow.scale.set(1, 1, 0.78);
  headrestPillow.position.set(0, 1.32, 0.05);
  headrestPillow.castShadow = true;
  backrestGroup.add(headrestPillow);

  const headrestChromeBacking = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.12, 0.03),
    chromeMat,
  );
  headrestChromeBacking.position.set(0, 1.32, -0.015);
  backrestGroup.add(headrestChromeBacking);

  // 7. Curved chrome tubular armrests + upholstered leather arm pads (left & right)
  for (const side of [-1, 1]) {
    const xBase = side * 0.56;
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xBase * 0.9, 0.14, -0.36),
      new THREE.Vector3(xBase, 0.52, -0.34),
      new THREE.Vector3(xBase, 0.62, -0.18),
      new THREE.Vector3(xBase, 0.62, 0.38),
      new THREE.Vector3(xBase, 0.44, 0.48),
      new THREE.Vector3(xBase * 0.92, 0.12, 0.42),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 36, 0.028, 14, false), chromeMat);
    armTube.castShadow = true;
    upper.add(armTube);

    // Side structural chrome panel brace
    const sidePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.26, 0.58),
      brushedChromeMat,
    );
    sidePlate.position.set(xBase * 0.97, 0.26, 0.03);
    upper.add(sidePlate);

    // Upholstered black leather arm pad on top of chrome loop
    const armPad = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.44, 10, 16),
      smoothLeatherMat,
    );
    armPad.rotation.x = Math.PI / 2;
    armPad.scale.set(1.1, 1, 0.68);
    armPad.position.set(xBase, 0.665, 0.1);
    armPad.castShadow = true;
    upper.add(armPad);
  }

  // Reclining chrome handle lever on right side
  const leverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 12), chromeMat);
  leverArm.rotation.x = 0.65;
  leverArm.position.set(0.64, 0.32, -0.16);
  upper.add(leverArm);

  const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), chromeMat);
  leverKnob.position.set(0.64, 0.43, -0.07);
  upper.add(leverKnob);

  // 8. Iconic vintage flip-down calf rest & cast-chrome footrest assembly
  const footrestGroup = new THREE.Group();
  footrestGroup.position.set(0, 0.16, 0.5);
  upper.add(footrestGroup);

  // Twin side support arms dropping down
  for (const side of [-1, 1]) {
    const legStrut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.72, 14),
      chromeMat,
    );
    legStrut.rotation.x = -0.22;
    legStrut.position.set(side * 0.44, -0.32, 0.08);
    legStrut.castShadow = true;
    footrestGroup.add(legStrut);
  }

  // Padded leather calf support board
  const calfPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.34, 0.075),
    smoothLeatherMat,
  );
  calfPad.rotation.x = -0.22;
  calfPad.position.set(0, -0.26, 0.07);
  footrestGroup.add(calfPad);

  const calfChromeFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.38, 0.03),
    chromeMat,
  );
  calfChromeFrame.rotation.x = -0.22;
  calfChromeFrame.position.set(0, -0.26, 0.035);
  footrestGroup.add(calfChromeFrame);

  // Cast chrome horizontal footplate
  const footplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.04, 0.34),
    brushedChromeMat,
  );
  footplate.position.set(0, -0.62, 0.3);
  footplate.castShadow = true;
  footrestGroup.add(footplate);

  // Raised chrome bumper rail around front of footplate
  const footRailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, -0.59, 0.14),
    new THREE.Vector3(-0.44, -0.59, 0.46),
    new THREE.Vector3(0.44, -0.59, 0.46),
    new THREE.Vector3(0.46, -0.59, 0.14),
  ]);
  const footRail = new THREE.Mesh(
    new THREE.TubeGeometry(footRailCurve, 24, 0.018, 10, false),
    chromeMat,
  );
  footrestGroup.add(footRail);

  // Small rubber caster stops under footplate
  for (const side of [-1, 1]) {
    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.07, 12), darkSteelMat);
    bumper.position.set(side * 0.36, -0.66, 0.38);
    footrestGroup.add(bumper);
  }

  return chair;
}

export function BarberChair3D({
  pointerRef,
  scrollTurnRef,
  introPending,
  revealStartedAt,
}: BarberChair3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Refs read inside animation loop so WebGLRenderer mounts once and never tears down
  const dragOffsetRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const dragActiveRef = useRef(false);
  const lastDragXRef = useRef(0);
  const introRef = useRef({ pending: introPending, startedAt: revealStartedAt });
  useEffect(() => {
    introRef.current = { pending: introPending, startedAt: revealStartedAt };
  }, [introPending, revealStartedAt]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader / llvmpipe) to pace renders cleanly
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 740;
    const height = container.clientHeight || 700;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 0.8 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment map for crisp chrome specular reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studio = new RoomEnvironment();
    const envRT = pmrem.fromScene(studio, 0.04, 0.1, 100, { size: isSoftwareGl ? 64 : 256 });
    scene.environment = envRT.texture;
    studio.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0.28, 1.5, 5.15);
    camera.lookAt(0, 1.06, 0);

    // Procedural diamond-tufted leather textures (dark obsidian albedo + bump + roughness)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { colorMap, bumpMap, roughnessMap } = createTuftedLeatherTextures(maxAniso);

    // Calibrated PBR materials: deep glossy obsidian leather contrasted against gleaming chrome
    const tuftedLeatherMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: colorMap,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.68,
      clearcoatRoughness: 0.2,
      bumpMap,
      bumpScale: 0.06,
      roughnessMap,
      envMapIntensity: 0.28,
    });

    const smoothLeatherMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0a0c,
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.28,
    });

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce2,
      metalness: 0.97,
      roughness: 0.11,
      clearcoat: 0.5,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.88,
    });

    const brushedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xa2a6ac,
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 0.74,
    });

    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0f,
      metalness: 0.68,
      roughness: 0.45,
      envMapIntensity: 0.32,
    });

    // Assemble hero chair
    const chairGroup = buildBarberChair(
      tuftedLeatherMat,
      smoothLeatherMat,
      chromeMat,
      brushedChromeMat,
      darkSteelMat,
    );
    chairGroup.position.set(0, -0.05, 0);
    scene.add(chairGroup);

    // Soft radial contact shadow grounded beneath base
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 16, 128, 128, 122);
    sGrad.addColorStop(0, 'rgba(0,0,0,0.88)');
    sGrad.addColorStop(0.55, 'rgba(0,0,0,0.38)');
    sGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.22, 36),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.035;
    scene.add(contactShadow);

    // Dramatic noir studio lighting rig: low ambient + crisp sweeping overhead spotlight
    const hemiLight = new THREE.HemisphereLight(0xb8c5dc, 0x050507, 0.11);
    scene.add(hemiLight);

    const spotLight = new THREE.SpotLight(0xffffff, 16.5, 16, Math.PI / 5.8, 0.66, 1.55);
    spotLight.position.set(0.5, 4.4, 2.3);
    spotLight.target.position.set(0, 1.05, 0);
    if (!isSoftwareGl) {
      spotLight.castShadow = true;
      spotLight.shadow.mapSize.set(1024, 1024);
      spotLight.shadow.bias = -0.0005;
    }
    scene.add(spotLight);
    scene.add(spotLight.target);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 0.92);
    keyLight.position.set(2.4, 3.1, 3.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce8ff, 2.25);
    rimLight.position.set(-3.1, 2.9, -2.5);
    scene.add(rimLight);

    const frontFill = new THREE.PointLight(0xffffff, 0.72, 7.5, 1.6);
    frontFill.position.set(0.2, 1.6, 2.8);
    scene.add(frontFill);

    // Pre-compile on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 740;
      const h = container.clientHeight || 700;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with smooth exponential damping + 360° drag inertia + cursor spotlight tracking
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const restingAngle = -0.14;
    const openingAngle = Math.PI - 0.14;
    let entranceComplete = !introRef.current.pending && introRef.current.startedAt === null;
    let currentRotY = entranceComplete ? restingAngle : openingAngle;
    chairGroup.rotation.y = currentRotY;
    let currentLightX = 0.5;
    let currentLightY = 3.8;
    let isVisible = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const gl = renderer.getContext() as WebGL2RenderingContext;
    let pendingSync: WebGLSync | null = null;
    const afterDraw = (cb: () => void, drawnAt: number) => {
      const waitForNextFrame = () => {
        frameId = window.setTimeout(cb, Math.max(0, 1000 / 30 - (performance.now() - drawnAt)));
      };
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        pendingSync = sync;
        gl.flush();
        const poll = () => {
          if (disposed || gl.isContextLost()) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            pendingSync = null;
            waitForNextFrame();
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        waitForNextFrame();
      }
    };

    const tick = () => {
      if (disposed || gl.isContextLost()) return;
      const now = performance.now();
      const dt = Math.min(0.075, (now - lastTime) / 1000);
      lastTime = now;

      const { pending, startedAt } = introRef.current;
      if (!isVisible || document.hidden || pending) {
        frameId = window.setTimeout(tick, pending ? 32 : 120);
        return;
      }

      const px = pointerRef.current.x; // -1..1
      const py = pointerRef.current.y; // -1..1
      const scrollTurn = (scrollTurnRef?.current ?? 0) * 0.92;

      if (!dragActiveRef.current) {
        dragOffsetRef.current += dragVelocityRef.current * dt * 60;
        dragVelocityRef.current *= Math.pow(0.92, dt * 60);
        if (Math.abs(dragVelocityRef.current) < 0.0002) dragVelocityRef.current = 0;
      }

      const targetRotY =
        restingAngle +
        px * 0.64 +
        dragOffsetRef.current + scrollTurn;

      if (!entranceComplete) {
        const turn = startedAt === null ? 1 : THREE.MathUtils.smoothstep(now - startedAt, 480, 1240);
        currentRotY = THREE.MathUtils.lerp(openingAngle, targetRotY, turn);
        entranceComplete = turn === 1;
      } else {
        currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 6.2, dt);
      }
      chairGroup.rotation.y = currentRotY;
      // Subtle hydraulic poise pitch responding to vertical cursor position
      chairGroup.rotation.x = THREE.MathUtils.damp(chairGroup.rotation.x, py * 0.05, 4.5, dt);

      // Cursor-following studio spotlight ("The light follows you.")
      const targetLightX = px * 4.2;
      const targetLightY = 4.0 - py * 1.1;
      currentLightX = THREE.MathUtils.damp(currentLightX, targetLightX, 6.2, dt);
      currentLightY = THREE.MathUtils.damp(currentLightY, targetLightY, 6.2, dt);

      spotLight.position.set(currentLightX, currentLightY + 0.5, 2.45);
      spotLight.target.position.set(currentLightX * 0.34, 1.02 - py * 0.32, 0);
      spotLight.target.updateMatrixWorld();

      keyLight.position.set(currentLightX * 1.3 + 0.9, currentLightY, 3.3);
      rimLight.position.set(-currentLightX * 1.15 - 1.4, 2.95, -2.5);
      frontFill.position.set(currentLightX * 0.85, 1.55 - py * 0.55, 2.85);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick, now);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const firstDrawAt = performance.now();
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick, firstDrawAt);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (pendingSync && !gl.isContextLost()) gl.deleteSync(pendingSync);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envRT.dispose();
      colorMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      contactShadowTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef, scrollTurnRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragActiveRef.current = true;
    lastDragXRef.current = e.clientX;
    dragVelocityRef.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    const dx = e.clientX - lastDragXRef.current;
    lastDragXRef.current = e.clientX;
    const deltaRad = dx * 0.011;
    dragOffsetRef.current += deltaRad;
    dragVelocityRef.current = deltaRad * 0.65;
  };

  const handlePointerUp = () => {
    dragActiveRef.current = false;
    setIsDragging(false);
  };

  if (webglFailed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center"
        data-testid="barber-chair-fallback"
      >
        <div className="w-64 h-80 rounded-3xl border border-white/15 bg-gradient-to-b from-white/10 to-black flex flex-col items-center justify-center text-center p-6">
          <span className="font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase">
            BELMONT CLASSIC CHAIR
          </span>
          <span className="mt-2 text-2xl font-light text-white">Kaichii Salon</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="barber-chair-3d"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`w-full h-full touch-pan-y select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Interactive 3D vintage chrome and black leather barber chair — drag to rotate 360 degrees"
    />
  );
}
