import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SALON_LISTINGS } from '../data/salonPresentation';

export function ReviewsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SALON_LISTINGS.length);
  };

  const current = SALON_LISTINGS[activeIndex];
  const nextPreview = SALON_LISTINGS[(activeIndex + 1) % SALON_LISTINGS.length];

  return (
    <section
      data-theme="light"
      className="relative bg-[#ECEBE7] text-[#0A0A0A] px-5 sm:px-10 py-24 sm:py-32 overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto">
        <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-500 uppercase">
          #7 · RATINGS & LISTINGS
        </p>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8">
          {/* Left: Monumental 4.6 Google Rating Display */}
          <div className="lg:col-span-5">
            <span className="sr-only">4.6 out of 5</span>
            <motion.div
              initial="start"
              whileInView="settled"
              viewport={{ once: true, amount: 0.35 }}
              aria-hidden="true"
              className="flex h-[.98em] overflow-hidden text-[clamp(6.8rem,15.5vw,12.5rem)] font-light leading-[.98] tracking-[-0.06em] text-[#0A0A0A] tabular-nums select-none"
            >
              {reducedMotion ? '4.6' : [4, '.', 6].map((digit) => (
                typeof digit === 'number' ? (
                  <motion.span
                    key={digit}
                    className="inline-flex h-fit flex-col"
                    variants={{ start: { y: 0 }, settled: { y: `-${digit / (digit + 1) * 100}%` } }}
                    transition={{ duration: digit === 4 ? .95 : 1.13, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {Array.from({ length: digit + 1 }, (_, number) => <span key={number}>{number}</span>)}
                  </motion.span>
                ) : <span key={digit}>{digit}</span>
              ))}
            </motion.div>

            <div className="mt-6 flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-neutral-600 uppercase">
              <span className="text-[#0A0A0A] tracking-[0.15em]" aria-hidden="true">
                ★★★★★
              </span>
              <span aria-hidden="true">·</span>
              <span>ON MAGICPIN</span>
            </div>
          </div>

          {/* Right: Physics Stacked Tilted Obsidian Testimonial Deck */}
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[540px] pb-6">
              {/* Back-most deck card */}
              <div
                className="pointer-events-none absolute inset-0 bottom-6 rounded-[24px] bg-[#1E1E1E] opacity-55 -rotate-[3.5deg] translate-y-3 -translate-x-2"
                aria-hidden="true"
              />
              {/* Second card ready to spring forward */}
              <div
                className="pointer-events-none absolute inset-0 bottom-6 rounded-[24px] bg-[#141414] opacity-85 rotate-[2deg] translate-y-1.5 translate-x-1.5"
                aria-hidden="true"
              >
                <div className="p-8 sm:p-10 opacity-30">
                  <p className="text-[20px] leading-snug text-white">{nextPreview.title}</p>
                </div>
              </div>

              {/* Active Front Review Card with tactile physics card toss */}
              <div className="relative min-h-[250px] sm:min-h-[270px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, scale: 0.94, y: 16, rotate: 2.5 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: 96, y: -18, rotate: 8, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 310, damping: 26 }}
                    className="relative z-10 rounded-[24px] bg-[#0B0B0B] text-white p-8 sm:p-10 min-h-[250px] sm:min-h-[270px] flex flex-col justify-between shadow-[0_28px_60px_-14px_rgba(0,0,0,0.48)] border border-white/10"
                  >
                    <a href={current.href} target="_blank" rel="noreferrer" className="text-[clamp(1.25rem,2.2vw,1.65rem)] font-light leading-[1.34] tracking-[-0.02em] text-white/95">
                      {current.title}
                    </a>

                    <div className="mt-8 flex items-center justify-between gap-4">
                      <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-white/50 uppercase">
                        {current.label}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Overlapping White Shuffle Pill Button ("1 / 4 · NEXT →") */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleNext}
                aria-label={`Next listing (${activeIndex + 1} of ${SALON_LISTINGS.length})`}
                className="absolute z-20 right-5 bottom-1 inline-flex items-center gap-2.5 h-10 px-4 rounded-full kaichii-action font-mono text-[11px] font-medium tracking-[0.14em] uppercase shadow-[0_12px_28px_rgba(0,0,0,0.22)] border border-black/10 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="tabular-nums">
                  {activeIndex + 1} / {SALON_LISTINGS.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>NEXT →</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
