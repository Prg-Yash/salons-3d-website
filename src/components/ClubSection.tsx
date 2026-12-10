import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CLUB_TIERS, type ClubTier } from '../data/shopData';

interface ClubSectionProps {
  onSelectTier: (tier: ClubTier) => void;
}

export function ClubSection({ onSelectTier }: ClubSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [counterProgress, setCounterProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  // Scroll-linked fanned card deck choreography matching video 00:16
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const leftCardX = useTransform(scrollYProgress, [0.15, 0.9], [72, 0]);
  const leftCardRotate = useTransform(scrollYProgress, [0.15, 0.9], [0, -4]);
  const rightCardX = useTransform(scrollYProgress, [0.15, 0.9], [-72, 0]);
  const rightCardRotate = useTransform(scrollYProgress, [0.15, 0.9], [0, 4]);
  const centerCardY = useTransform(scrollYProgress, [0.1, 0.9], [36, 0]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    if (!hasAnimated || reducedMotion) return;
    const start = performance.now();
    const duration = 900;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCounterProgress(eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasAnimated, reducedMotion]);

  return (
    <section
      id="club"
      data-theme="light"
      ref={sectionRef}
      className="relative bg-[#ECEBE7] text-[#0A0A0A] px-5 sm:px-10 py-24 sm:py-32 overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-500 uppercase"
        >
          #5 · THE CLUB
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] tracking-[-0.035em] text-balance"
        >
          <span className="font-light text-[#0A0A0A]">Your cut, </span>
          <span className="font-extrabold text-[#0A0A0A]">on a schedule.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="mt-4 max-w-[420px] text-[14px] sm:text-[15px] leading-[1.55] text-neutral-600"
        >
          A fade holds about three weeks. Members keep a standing chair and pay less than walking
          in.
        </motion.p>

        {/* 3-Card Scroll-Fanned Overlapping Membership Deck */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 lg:grid-cols-3 items-center gap-6 lg:gap-0 max-w-[1040px] mx-auto">
          {CLUB_TIERS.map((tier, index) => {
            const displaySavings = Math.round(
              tier.monthlySavings * (hasAnimated && !reducedMotion ? counterProgress : 1),
            );
            const paddedSavings = String(displaySavings).padStart(2, '0');

            if (tier.featured) {
              return (
                <motion.div
                  key={tier.id}
                  style={reducedMotion ? undefined : { y: centerCardY }}
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="relative z-20 lg:-mx-5 rounded-[26px] bg-[#0B0B0B] text-white p-8 sm:p-9 shadow-[0_34px_75px_-14px_rgba(0,0,0,0.52)] border border-white/10"
                >
                  {tier.badge && (
                    <span className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-white text-[#0A0A0A] font-mono text-[10px] font-medium tracking-[0.16em] uppercase shadow-sm">
                      {tier.badge}
                    </span>
                  )}

                  <span className="font-mono text-[11px] tracking-[0.2em] text-white/55 uppercase">
                    {tier.name}
                  </span>

                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-[clamp(3.2rem,5vw,4.25rem)] font-extrabold tracking-[-0.04em] leading-none tabular-nums">
                      ${tier.price}
                    </span>
                    <span className="text-[14px] text-white/55">/month</span>
                  </div>

                  <ul className="mt-7 space-y-3 text-[14px] text-white/80">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <span className="text-white/40 select-none" aria-hidden="true">
                          —
                        </span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 pt-6 border-t border-white/10">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase">
                      YOU SAVE
                    </p>
                    <p className="mt-1 text-[34px] font-extrabold tracking-[-0.03em] leading-none tabular-nums">
                      ${paddedSavings}
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase">
                      A MONTH
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTier(tier)}
                    className="group mt-7 inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>{tier.ctaLabel}</span>
                    <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                </motion.div>
              );
            }

            const isLeft = index === 0;

            return (
              <motion.div
                key={tier.id}
                style={reducedMotion ? undefined : {
                  x: isLeft ? leftCardX : rightCardX,
                  rotate: isLeft ? leftCardRotate : rightCardRotate,
                }}
                whileHover={{ rotate: 0, y: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="relative z-10 rounded-[24px] bg-[#F5F4F0] text-[#0A0A0A] p-7 sm:p-8 border border-black/10 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.14)] lg:translate-y-3"
              >
                <span className="font-mono text-[11px] tracking-[0.2em] text-neutral-500 uppercase">
                  {tier.name}
                </span>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-[clamp(2.6rem,4vw,3.35rem)] font-extrabold tracking-[-0.04em] leading-none tabular-nums">
                    ${tier.price}
                  </span>
                  <span className="text-[13px] text-neutral-500">/month</span>
                </div>

                <ul className="mt-6 space-y-2.5 text-[13px] sm:text-[14px] text-neutral-700">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <span className="text-neutral-400 select-none" aria-hidden="true">
                        —
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-neutral-500 uppercase tabular-nums">
                  YOU SAVE ${paddedSavings} A MONTH
                </p>

                <button
                  type="button"
                  onClick={() => onSelectTier(tier)}
                  className="mt-6 inline-flex items-center justify-center h-9 px-5 rounded-full border border-black/18 text-[12px] font-medium text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                >
                  {tier.ctaLabel}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
