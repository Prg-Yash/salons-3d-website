import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BarberChair3D } from './BarberChair3D';
import { SALON } from '../data/salon';

interface HeroSectionProps {
  introPending: boolean;
  revealStartedAt: number | null;
  onOpenBooking: () => void;
}

export function HeroSection({ introPending, revealStartedAt, onOpenBooking }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollTurnRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const pointerX = useSpring(0, { stiffness: 100, damping: 22 });
  const pointerY = useSpring(0, { stiffness: 100, damping: 22 });
  const beamAngle = useTransform(pointerX, [-1, 1], [17, -17]);
  const floorX = useTransform(pointerX, [-1, 1], ['34%', '66%']);
  const glowX = useTransform(pointerX, [-1, 1], ['30%', '70%']);
  const glowY = useTransform(pointerY, [-1, 1], ['37%', '61%']);
  const glowPosition = useMotionTemplate`radial-gradient(ellipse at ${glowX} ${glowY}, #ffffff22, transparent 52%)`;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const hardX = useTransform(scrollYProgress, [0, 0.58], ['0%', '-16%']);
  const partX = useTransform(scrollYProgress, [0, 0.58], ['0%', '19%']);
  const titleOpacity = useTransform(scrollYProgress, [0.02, 0.48], [1, 0]);
  const copyOpacity = useTransform(scrollYProgress, [0.02, 0.32], [1, 0]);
  const chairScale = useTransform(scrollYProgress, [0, 0.75], [1, 1.12]);
  const chairY = useTransform(scrollYProgress, [0, 0.76], ['0svh', '62svh']);
  const boneCurtainOpacity = useTransform(scrollYProgress, [0.36, 0.76], [0, 1]);

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      scrollTurnRef.current = reducedMotion ? 0 : v;
    });
  }, [scrollYProgress, reducedMotion]);

  const resetPointer = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    pointerX.set(0);
    pointerY.set(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;

    pointerX.set(nx);
    pointerY.set(ny);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="relative min-h-[520px] h-svh w-full bg-[#070707] text-white overflow-hidden flex flex-col justify-between px-5 sm:px-10 pt-[max(5.2rem,12svh)] pb-[5svh]"
    >
      {/* 1. VOLUMETRIC OVERHEAD STUDIO SPOTLIGHT CONE — visibly pivots & sweeps with cursor */}
      <div
        className="hero-lighting pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Overhead ceiling fixture hot core */}
        <div
          className="absolute left-1/2 -top-12 -translate-x-1/2 w-[320px] h-[110px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, #ffffff32, #ffffff09 49%, transparent 78%)',
          }}
        />

        {/* Pivoting volumetric spotlight cone shaft (180deg = straight down from ceiling) */}
        <motion.div
          className="absolute left-1/2 -top-[4%] w-[min(88vw,68rem)] h-[119%] origin-top -translate-x-1/2 mix-blend-screen"
          style={{
            rotate: beamAngle,
            background:
              'conic-gradient(at 50% 0%, transparent 152deg, rgba(255,255,255,0.05) 161deg, rgba(255,255,255,0.19) 172deg, rgba(255,255,255,0.34) 180deg, rgba(255,255,255,0.19) 188deg, rgba(255,255,255,0.05) 199deg, transparent 208deg)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.78) 54%, rgba(0,0,0,0.14) 88%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.78) 54%, rgba(0,0,0,0.14) 88%, transparent 100%)',
            filter: 'blur(18px)',
          }}
        />

        {/* Tight inner specular core beam */}
        <motion.div
          className="absolute left-1/2 -top-[4%] w-[min(58vw,36rem)] h-[105%] origin-top -translate-x-1/2 mix-blend-screen"
          style={{
            rotate: beamAngle,
            background:
              'conic-gradient(at 50% 0%, transparent 168deg, rgba(255,255,255,0.16) 175deg, rgba(255,77,92,0.28) 180deg, rgba(255,255,255,0.16) 185deg, transparent 192deg)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 56%, transparent 92%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 56%, transparent 92%)',
            filter: 'blur(10px)',
          }}
        />

        {/* Cursor-tracking atmospheric scatter glow behind chair */}
        <motion.div
          className="absolute inset-0"
          style={{ background: glowPosition }}
        />

        {/* Studio floor spotlight pool beneath chrome chair base */}
        <motion.div
          className="absolute bottom-[5%] w-[min(75%,42rem)] h-[17%] -translate-x-1/2 rounded-full blur-2xl"
          style={{
            left: floorX,
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.08) 45%, transparent 76%)',
          }}
        />
      </div>

      {/* Top Hero Row: Headline Left + Open Status Right */}
      <motion.div
        style={{ opacity: reducedMotion ? 1 : copyOpacity }}
        className="relative z-20 max-w-[1380px] w-full mx-auto flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-2 sm:pt-4"
      >
        <h1 className="hero-entry hero-entry-top text-[clamp(1.65rem,2.7vw,2.55rem)] leading-[1.06] tracking-[-0.03em] max-w-md">
          <span className="block font-light text-white/88">You pick the look.</span>
          <span className="block font-bold text-white">We make it yours.</span>
        </h1>

        <div className="hero-entry hero-entry-top font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/65 uppercase inline-flex items-center gap-2 sm:pt-2">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          <span>BYCULLA EAST · MUMBAI</span>
        </div>
      </motion.div>

      {/* Monumental Layered Parallax Typography + Center Real 3D Barber Chair */}
      <div className="hero-wordmark wordmark-stage absolute inset-0 select-none" aria-hidden="true">
        <motion.span
          style={reducedMotion ? undefined : { x: hardX, opacity: titleOpacity }}
          className="wordmark-hard hero-word-hard"
        >
          kaichii
        </motion.span>

        <motion.span
          style={reducedMotion ? undefined : { x: partX, opacity: titleOpacity }}
          className="wordmark-part hero-word-part"
        >
          salon
        </motion.span>
      </div>

      <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-[3svh] sm:pb-[5svh]">
        <motion.div
          style={reducedMotion ? undefined : { scale: chairScale, y: chairY }}
          className="relative z-10 w-[min(88vw,54rem)] h-[69%] sm:h-[72%] pointer-events-auto max-sm:mb-[10svh]"
        >
          <BarberChair3D
            pointerRef={pointerRef}
            scrollTurnRef={scrollTurnRef}
            introPending={introPending}
            revealStartedAt={revealStartedAt}
          />
        </motion.div>
      </div>

      {/* Bottom-Left Value Copy, Primary/Secondary CTAs & Google Rating */}
      <motion.div
        style={{ opacity: reducedMotion ? 1 : copyOpacity }}
        className="relative z-20 max-w-[1380px] w-full mx-auto flex flex-col items-start"
      >
        <div className="hero-entry hero-entry-bottom max-w-[340px]">
          <p className="text-[14px] sm:text-[15px] leading-[1.5] text-white/62">
            Custom cuts, colour and beauty in Byculla East, Mumbai.{' '}
            <strong className="font-semibold text-white">
              Kaichii Unisex Salon.
            </strong>
          </p>

          <div className="mt-5 flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onOpenBooking}
              className="group inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full kaichii-action text-[13px] font-semibold hover:bg-neutral-100 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Book a visit</span>
              <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>

            <a
              href="#services"
              className="inline-flex items-center justify-center h-11 px-5 rounded-full border border-white/18 bg-black/50 text-white/85 text-[13px] font-medium hover:border-white/45 hover:text-white transition-colors whitespace-nowrap"
            >
              See services
            </a>
          </div>

          <div className="mt-4 flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-white/50 uppercase">
            <span className="text-white/85 tracking-[0.14em]" aria-hidden="true">
              ★★★★★
            </span>
            <span className="text-white/90 font-medium tabular-nums">4.6</span>
            <span aria-hidden="true">·</span>
            <a href={SALON.ratings} target="_blank" rel="noreferrer" className="hover:text-white">ON MAGICPIN</a>
          </div>
        </div>
      </motion.div>

      {/* Silky studio light wash transition into #1 THE GUARD MENU on scroll (matches video 00:06) */}
      <motion.div
        style={{ opacity: reducedMotion ? 0 : boneCurtainOpacity }}
        className="pointer-events-none absolute inset-0 z-30 bg-[#ECEBE7]"
        aria-hidden="true"
      />
    </section>
  );
}
