import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface WhyBookTools3DProps {
  activePromiseIdx: number;
  onSelectPromise: (idx: number) => void;
}

/**
 * Creates a crisp luxury monochrome chronograph dial CanvasTexture for the 3D watch.
 */
function createWatchDialTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Sunburst dark obsidian dial
  const grad = ctx.createRadialGradient(cx * 0.85, cy * 0.8, 20, cx, cy, 240);
  grad.addColorStop(0, '#26272a');
  grad.addColorStop(0.55, '#0d0d0f');
  grad.addColorStop(1, '#040405');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric chapter ring
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.stroke();

  // 60 minute ticks + 12 crisp silver baton indices
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const isHour = i % 5 === 0;
    const rOuter = 205;
    const rInner = isHour ? 172 : 194;
    ctx.strokeStyle = isHour ? '#F4F4F4' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = isHour ? (i % 15 === 0 ? 7 : 4.5) : 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * rInner, cy - Math.cos(a) * rInner);
    ctx.lineTo(cx + Math.sin(a) * rOuter, cy - Math.cos(a) * rOuter);
    ctx.stroke();
  }

  // Sub-dial rings for chronograph realism
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy + 72, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 72, cy, 34, 0, Math.PI * 2);
  ctx.stroke();

  // Hands pointing sharply to 2:00 ("for a 2 pm chair.")
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  // Minute hand at 12
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 16);
  ctx.lineTo(cx, cy - 148);
  ctx.stroke();
  // Hour hand at 2
  const hourAngle = (60 * Math.PI) / 180;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - Math.sin(hourAngle) * 14, cy + Math.cos(hourAngle) * 14);
  ctx.lineTo(cx + Math.sin(hourAngle) * 102, cy - Math.cos(hourAngle) * 102);
  ctx.stroke();

  // Center brushed silver cap
  ctx.fillStyle = '#EAEAEA';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildWatch3D(
  chromeMat: THREE.MeshPhysicalMaterial,
  darkMetalMat: THREE.MeshStandardMaterial,
  dialTex: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();

  // Machined steel watch case
  const caseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.9, 0.28, 48), chromeMat);
  caseCyl.rotation.x = Math.PI / 2;
  g.add(caseCyl);

  // Polished chamfered bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.085, 16, 48), chromeMat);
  bezel.position.z = 0.13;
  g.add(bezel);

  // Sunburst dial face
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.8, 40),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.28, metalness: 0.2 }),
  );
  dial.position.z = 0.145;
  g.add(dial);

  // Subtle curved sapphire crystal sheen
  const crystal = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.22),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1,
    }),
  );
  crystal.rotation.x = Math.PI / 2;
  crystal.position.z = -0.52;
  g.add(crystal);

  // Fluted winding crown + twin chronograph pushers
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20), chromeMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.99, 0, 0);
  g.add(crown);

  for (const ang of [0.46, -0.46]) {
    const pusher = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14), chromeMat);
    pusher.rotation.z = Math.PI / 2 - ang;
    pusher.position.set(Math.cos(ang) * 0.96, Math.sin(ang) * 0.96, 0);
    g.add(pusher);
  }

  // Sculpted steel watch lugs (top & bottom)
  for (const sy of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.2), chromeMat);
      lug.position.set(sx * 0.44, sy * 0.98, -0.02);
      g.add(lug);
    }
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 0.12), darkMetalMat);
    strap.position.set(0, sy * 1.12, -0.04);
    g.add(strap);
  }

  return g;
}

function buildAtomizer3D(
  chromeMat: THREE.MeshPhysicalMaterial,
  matteBlackMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const g = new THREE.Group();

  // Matte-black anodized cylindrical barber spray bottle
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.55, 40), matteBlackMat);
  body.position.y = -0.32;
  g.add(body);

  // Rounded bottle shoulder + polished bottom ring
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matteBlackMat);
  shoulder.scale.y = 0.52;
  shoulder.position.y = 0.45;
  g.add(shoulder);

  const bottomRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 12, 36), chromeMat);
  bottomRing.rotation.x = Math.PI / 2;
  bottomRing.position.y = -1.08;
  g.add(bottomRing);

  // Knurled chrome neck collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.26, 28), chromeMat);
  collar.position.y = 0.78;
  g.add(collar);

  // Spray head housing & precision nozzle
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.28), chromeMat);
  head.position.set(-0.08, 1.04, 0);
  g.add(head);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.26, 16), chromeMat);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-0.38, 1.04, 0);
  g.add(nozzle);

  // Ergonomic curved chrome spray trigger lever
  const triggerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.96, 0),
    new THREE.Vector3(-0.38, 0.78, 0),
    new THREE.Vector3(-0.46, 0.56, 0),
  ]);
  const trigger = new THREE.Mesh(new THREE.TubeGeometry(triggerCurve, 18, 0.042, 10, false), chromeMat);
  g.add(trigger);

  return g;
}

function buildComb3D(
  chromeMat: THREE.MeshPhysicalMaterial,
  carbonMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 0.11), chromeMat);
  spine.position.x = 0.26;
  g.add(spine);

  const toothGeo = new THREE.BoxGeometry(0.54, 0.036, 0.055);
  const teeth = new THREE.InstancedMesh(toothGeo, carbonMat, 26);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const y = -1.04 + i * 0.083;
    const isFine = i > 12;
    dummy.position.set(isFine ? -0.08 : -0.11, y, 0);
    dummy.scale.set(isFine ? 0.88 : 1, isFine ? 0.78 : 1, 1);
    dummy.updateMatrix();
    teeth.setMatrixAt(i, dummy.matrix);
  }
  teeth.computeBoundingSphere();
  g.add(teeth);
  return g;
}

/**
 * Real interactive 3D Three.js floating barber tools stage for Section #2 ("WHY BOOK HERE").
 * Drag anywhere to spin all three objects in full 3D with inertia; click any tool to switch policies.
 */
export function WhyBookTools3D({ activePromiseIdx, onSelectPromise }: WhyBookTools3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeIdxRef = useRef(activePromiseIdx);
  const onSelectRef = useRef(onSelectPromise);
  activeIdxRef.current = activePromiseIdx;
  onSelectRef.current = onSelectPromise;

  // Shared drag & click impulse state
  const spinVelRef = useRef({ x: 0, y: 0 });
  const spinOffsetRef = useRef({ x: 0, y: 0 });
  const burstSpinRef = useRef([0, 0, 0]);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, moved: false });

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      burstSpinRef.current[activePromiseIdx] += Math.PI * 1.65;
    }
  }, [activePromiseIdx]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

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
      return;
    }

    const w = container.clientWidth || 1100;
    const h = container.clientHeight || 420;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 40);
    camera.position.set(0, 0, 9.2);

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe4e8ee,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.05,
    });

    const matteBlackMat = new THREE.MeshPhysicalMaterial({
      color: 0x111114,
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.65,
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c20,
      metalness: 0.35,
      roughness: 0.38,
      envMapIntensity: 0.55,
    });

    const dialTex = createWatchDialTexture();

    // 3 Sculptural floating 3D barber objects matching video 00:09–00:10
    const watch = buildWatch3D(chromeMat, carbonMat, dialTex);
    watch.userData.promiseIdx = 0;

    const atomizer = buildAtomizer3D(chromeMat, matteBlackMat);
    atomizer.userData.promiseIdx = 1;

    const comb = buildComb3D(chromeMat, carbonMat);
    comb.userData.promiseIdx = 2;

    const objects = [watch, atomizer, comb];
    objects.forEach((o) => scene.add(o));

    // Layout positions dynamically framing the central editorial headline without obstructing letters
    const layoutObjects = (aspect: number) => {
      const spreadX = Math.min(4.75, Math.max(2.6, aspect * 1.72));
      watch.position.set(-spreadX, -0.05, 0.3);
      atomizer.position.set(spreadX, -0.15, 0.3);
      comb.position.set(0.55, 0.85, -2.2);
    };
    layoutObjects(w / h);

    // Studio light-room rig suited for light bone #ECEBE7 backdrop
    scene.add(new THREE.HemisphereLight(0xffffff, 0x999999, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdce8ff, 1.4);
    rim.position.set(-5, 3, -3);
    scene.add(rim);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 1100;
      const ch = container.clientHeight || 420;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      layoutObjects(cw / ch);
    };
    window.addEventListener('resize', onResize);

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 4) dragStartRef.current.moved = true;
      dragStartRef.current.x = e.clientX;
      dragStartRef.current.y = e.clientY;
      spinOffsetRef.current.y += dx * 0.012;
      spinOffsetRef.current.x = Math.max(-0.65, Math.min(0.65, spinOffsetRef.current.x + dy * 0.008));
      spinVelRef.current.y = dx * 0.008;
      spinVelRef.current.x = dy * 0.004;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      // If user clicked without dragging, raycast to see which 3D tool was clicked
      if (!dragStartRef.current.moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(objects, true);
        if (hits.length > 0) {
          let curr: THREE.Object3D | null = hits[0].object;
          while (curr && curr.userData.promiseIdx === undefined) {
            curr = curr.parent;
          }
          if (curr && typeof curr.userData.promiseIdx === 'number') {
            onSelectRef.current(curr.userData.promiseIdx);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let disposed = false;
    let isVisible = false;
    let lastTime = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 10);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 95);
          }
        };
        frameId = window.setTimeout(poll, 10);
      } else {
        frameId = window.setTimeout(cb, 110);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisible && !document.hidden) {
        const reducedMotion = motionPreference.matches;
        const drift = reducedMotion ? 0 : 1;
        if (!isDraggingRef.current) {
          spinOffsetRef.current.y += spinVelRef.current.y * dt * 60;
          spinVelRef.current.y *= Math.pow(0.92, dt * 60);
          spinVelRef.current.x *= Math.pow(0.9, dt * 60);
          spinOffsetRef.current.x = THREE.MathUtils.damp(spinOffsetRef.current.x, 0, 2.5, dt);
        }

        const t = now * 0.001;
        const activeIdx = activeIdxRef.current;

        // Smooth decay of click spin bursts
        for (let i = 0; i < 3; i++) {
          burstSpinRef.current[i] = THREE.MathUtils.damp(burstSpinRef.current[i], 0, 3.6, dt);
        }

        // Watch (Left)
        const wScale = activeIdx === 0 ? 1.12 : 0.96;
        watch.scale.setScalar(THREE.MathUtils.damp(watch.scale.x, wScale, 5.5, dt));
        watch.rotation.y = 0.34 + spinOffsetRef.current.y + drift * (burstSpinRef.current[0] + Math.sin(t * 0.8) * 0.14);
        watch.rotation.x = -0.14 + spinOffsetRef.current.x + drift * Math.cos(t * 0.7) * 0.08;
        watch.rotation.z = -0.18 + drift * Math.sin(t * 0.5) * 0.04;
        watch.position.y = -0.15 + drift * Math.sin(t * 1.1) * 0.12;

        // Atomizer (Right)
        const aScale = activeIdx === 1 ? 1.14 : 0.96;
        atomizer.scale.setScalar(THREE.MathUtils.damp(atomizer.scale.x, aScale, 5.5, dt));
        atomizer.rotation.y = -0.42 + spinOffsetRef.current.y * 1.1 + drift * (burstSpinRef.current[1] + Math.cos(t * 0.75) * 0.16);
        atomizer.rotation.x = 0.08 + spinOffsetRef.current.x;
        atomizer.rotation.z = 0.22 + drift * Math.sin(t * 0.65) * 0.05;
        atomizer.position.y = -0.25 + drift * Math.cos(t * 1.0) * 0.12;

        // Comb (Top-Center behind text)
        const cScale = activeIdx === 2 ? 1.15 : 0.95;
        comb.scale.setScalar(THREE.MathUtils.damp(comb.scale.x, cScale, 5.5, dt));
        comb.rotation.y = -0.2 + spinOffsetRef.current.y * 1.25 + drift * (burstSpinRef.current[2] + Math.sin(t * 0.6) * 0.22);
        comb.rotation.x = 0.12 + spinOffsetRef.current.x;
        comb.rotation.z = 0.12 + drift * Math.cos(t * 0.55) * 0.06;
        comb.position.y = 0.72 + drift * Math.sin(t * 0.9 + 1.2) * 0.1;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      envRT.dispose();
      dialTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="whybook-tools-3d"
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-pan-y"
      aria-hidden="true"
    />
  );
}
