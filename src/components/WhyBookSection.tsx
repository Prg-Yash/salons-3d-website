import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { WHY_BOOK_PROMISES } from '../data/shopData';
import { WhyBookTools3D } from './WhyBookTools3D';

export function WhyBookSection() {
  const [activePromiseIdx, setActivePromiseIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const prepareTools = useInView(stageRef, { once: true, margin: '320px' });
  const currentPromise = WHY_BOOK_PROMISES[activePromiseIdx];

  return (
    <section
      id="why-book"
      data-theme="light"
      className="relative bg-[#ECEBE7] text-[#0A0A0A] px-5 sm:px-10 pt-16 sm:pt-24 pb-24 sm:pb-32 overflow-hidden border-t border-black/[0.06]"
    >
      <div className="max-w-[1260px] mx-auto">
        {/* Top micro-row */}
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-500 uppercase">
          <span>#2 · WHY BOOK HERE</span>
          <span>DRAG TO SPIN · CLICK A TOOL</span>
        </div>

        {/* Center interactive 3D sculptural stage */}
        <div ref={stageRef} className="relative mt-10 sm:mt-16 mb-10 sm:mb-12 min-h-[340px] sm:min-h-[420px] flex items-center justify-center select-none">
          {/* Real 3D Floating Barber Objects (Watch, Atomizer, Comb) — Drag to Spin / Click to Select */}
          <div className="absolute inset-0 z-10">
            {prepareTools && <WhyBookTools3D
              activePromiseIdx={activePromiseIdx}
              onSelectPromise={setActivePromiseIdx}
            />}
          </div>

          {/* Center Editorial Statement cleanly readable above central comb */}
          <motion.h2
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 pointer-events-none max-w-[680px] mx-auto text-center text-[clamp(2rem,4.5vw,3.85rem)] leading-[1.06] tracking-[-0.035em] px-4 text-balance"
          >
            <span className="block font-light text-[#0A0A0A]">Nobody should have to</span>
            <span className="block font-light text-[#0A0A0A]">DM a barber at midnight</span>
            <span className="block font-extrabold text-[#0A0A0A]">for a 2 pm chair.</span>
          </motion.h2>
        </div>

        {/* Interactive Feature Pill Badge with Mechanical Spring Flip */}
        <div className="flex flex-col items-center gap-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setActivePromiseIdx((prev) => (prev + 1) % WHY_BOOK_PROMISES.length)}
            className="relative overflow-hidden inline-flex items-center gap-3.5 px-6 py-3.5 rounded-full bg-[#0A0A0A] text-white shadow-[0_18px_40px_rgba(0,0,0,0.24)] hover:bg-neutral-900 transition-colors cursor-pointer min-h-[52px]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={currentPromise.id}
                initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -14, filter: 'blur(4px)' }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-3.5"
              >
                <span className="text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] tabular-nums">
                  {currentPromise.lead}
                </span>
                <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-white/75 uppercase">
                  {currentPromise.detail}
                </span>
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Direct selector buttons for keyboard & fast switching */}
          <div className="flex items-center gap-5 font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
            {WHY_BOOK_PROMISES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePromiseIdx(idx)}
                className={`pb-1 border-b transition-colors cursor-pointer ${
                  idx === activePromiseIdx
                    ? 'text-[#0A0A0A] border-[#0A0A0A] font-medium'
                    : 'text-neutral-500 border-transparent hover:text-[#0A0A0A]'
                }`}
              >
                {item.lead}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
