import { useLayoutEffect, useRef, useState } from 'react';
import logo from '../assets/images/kaichii-logo.jpg';

const OPENING_HOLD_MS = 650;
const CUT_MS = 1720;
const SEAM_GLOW_MS = 500;
const REVEAL_MS = 1400;
type IntroPhase = 'holding' | 'cutting' | 'glowing' | 'splitting';

function seamPath(width: number, height: number) {
  const point = (x: number, y: number) => `${x * width} ${y * height}`;
  return `M ${point(1.02, -.18)} C ${point(.92, .04)}, ${point(.89, .34)}, ${point(.78, .44)}
    C ${point(.68, .55)}, ${point(.47, .51)}, ${point(0, .49)} L ${point(-.30, .475)}`;
}

const SEAM = seamPath(1, 1);

function paintHair(canvas: HTMLCanvasElement) {
  const width = Math.min(window.innerWidth, 1440);
  const height = Math.min(window.innerHeight, 980);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#090909';
  ctx.fillRect(0, 0, width, height);
  let seed = 8291;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  ctx.lineCap = 'round';
  const strandCount = Math.round(width * height / 49);
  for (let i = 0; i < strandCount; i++) {
    const x = random() * (width + 120) - 100;
    const y = random() * (height + 100) - 80;
    const across = x / width;
    const down = y / height;
    const highlight = Math.max(0, 1 - Math.abs(down - across * 0.41 - 0.14) * 1.7);
    const direction = 0.61 + 0.16 * Math.sin(across * 9 - down * 5) + (random() - 0.5) * 0.18;
    const length = 24 + random() * 75;
    const dx = Math.cos(direction) * length;
    const dy = Math.sin(direction) * length;

    ctx.strokeStyle = `rgba(220,215,207,${(0.02 + random() ** 3 * (0.13 + 0.53 * highlight)).toFixed(3)})`;
    ctx.lineWidth = 0.35 + random() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * 0.47, y + dy * 0.26, x + dx, y + dy);
    ctx.stroke();
  }

  const shade = ctx.createLinearGradient(0, 0, width, height * 0.15);
  shade.addColorStop(0, 'transparent');
  shade.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

interface RazorIntroProps {
  onRevealStart: (startedAt: number) => void;
  onComplete: () => void;
  onSkip: () => void;
}

export function RazorIntro({ onRevealStart, onComplete, onSkip }: RazorIntroProps) {
  const intro = useRef<HTMLDivElement>(null);
  const topHair = useRef<HTMLCanvasElement>(null);
  const bottomHair = useRef<HTMLCanvasElement>(null);
  const path = useRef<SVGPathElement>(null);
  const halo = useRef<SVGPathElement>(null);
  const razor = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<IntroPhase>('holding');

  useLayoutEffect(() => {
    const stage = intro.current;
    const top = topHair.current;
    const bottom = bottomHair.current;
    const curve = path.current;
    const glow = halo.current;
    const tool = razor.current;
    if (!stage || !top || !bottom || !curve || !glow || !tool) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    paintHair(top);
    bottom.width = top.width;
    bottom.height = top.height;
    bottom.getContext('2d')?.drawImage(top, 0, 0);

    let length = 0;
    let progress = 0;
    const drawSeam = () => stage.style.setProperty('--cut-offset', `${length * (1 - progress)}px`);
    const fitSeam = () => {
      const outline = seamPath(stage.clientWidth, stage.clientHeight);
      curve.setAttribute('d', outline);
      glow.setAttribute('d', outline);
      length = curve.getTotalLength();
      stage.style.setProperty('--cut-length', `${length}px`);
      drawSeam();
    };
    fitSeam();
    const resize = new ResizeObserver(fitSeam);
    resize.observe(stage);

    let frame = 0;
    let timer = 0;
    let cutFinished = false;

    let start: number | undefined;
    const tick = (now: number) => {
      if (start === undefined) tool.style.setProperty('--razor-visible', 'visible');
      start ??= now;
      const elapsed = now - start;
      if (elapsed >= CUT_MS + SEAM_GLOW_MS) {
        setPhase('splitting');
        return;
      }

      if (elapsed < CUT_MS) {
        const time = elapsed / CUT_MS;
        progress = time * time * (3 - 2 * time);
        const distance = length * progress;
        const point = curve.getPointAtLength(distance);
        const before = curve.getPointAtLength(Math.max(0, distance - 4));
        const after = curve.getPointAtLength(Math.min(length, distance + 4));
        const tangent = Math.atan2(before.y - after.y, before.x - after.x);
        drawSeam();
        tool.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) rotate(${tangent}rad)`;
      } else {
        if (!cutFinished) {
          cutFinished = true;
          setPhase('glowing');
          progress = 1;
          drawSeam();
        }
        const glowProgress = (elapsed - CUT_MS) / SEAM_GLOW_MS;
        stage.style.setProperty('--cut-glow', String(Math.sin(Math.PI * glowProgress)));
        stage.style.setProperty('--cut-light', String(Math.min(1, (1 - glowProgress) / 0.42)));
      }
      frame = requestAnimationFrame(tick);
    };

    // Start the hold once the intro can be painted, even if the 3D scene took time to load.
    frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        setPhase('cutting');
        frame = requestAnimationFrame(tick);
      }, OPENING_HOLD_MS);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      resize.disconnect();
      root.style.overflow = previousOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== 'splitting') return;
    onRevealStart(performance.now());
    // Keep the overlay until the CSS handoff has had a frame to start.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(onComplete, REVEAL_MS);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [phase, onComplete, onRevealStart]);

  return (
    <div ref={intro} data-testid="razor-intro" data-phase={phase} className="razor-intro fixed inset-0 z-50 overflow-hidden select-none">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="razor-upper-hair" clipPathUnits="objectBoundingBox">
            <path d={`${SEAM} L -.3 -1 L 1.02 -1 Z`} />
          </clipPath>
          <clipPath id="razor-lower-hair" clipPathUnits="objectBoundingBox">
            <path d={`${SEAM} L -.3 1 L 1.02 1 Z`} />
          </clipPath>
        </defs>
      </svg>
      <div className="razor-curtain razor-curtain-upper" aria-hidden="true">
        <canvas ref={topHair} className="size-full" />
      </div>
      <div className="razor-curtain razor-curtain-lower" aria-hidden="true">
        <canvas ref={bottomHair} className="size-full" />
      </div>
      <svg className="razor-seam absolute inset-0 size-full" aria-hidden="true">
        <path ref={halo} className="razor-seam-halo" />
        <path ref={path} className="razor-seam-edge" />
      </svg>
      <div ref={razor} className="razor-tool absolute top-0 left-0" aria-hidden="true">
        <span className="razor-tool-shaft" />
        <span className="razor-tool-head" />
      </div>
      <div className="wordmark-stage absolute inset-0" aria-hidden="true">
        <span className="wordmark-hard razor-word">kaichii</span>
        <span className="wordmark-part razor-word">salon</span>
      </div>
      <img src={logo} alt="Kaichii Unisex Salon" width="72" height="72" className="razor-brand-logo" />
      <button type="button" className="razor-skip" onClick={onSkip}>
        Skip intro <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
