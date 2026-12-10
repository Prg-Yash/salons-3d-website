import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/shopData';
import { FloatingServiceTool } from './BarberToolsArt';

interface GuardMenuSectionProps {
  onBookService: (service: ServiceItem) => void;
}

export function GuardMenuSection({ onBookService }: GuardMenuSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Spring physics for magnetic floating photorealistic barber tool
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawTilt = useMotionValue(6);

  const springX = useSpring(rawX, { stiffness: 210, damping: 24, mass: 0.7 });
  const springY = useSpring(rawY, { stiffness: 190, damping: 23, mass: 0.8 });
  const springTilt = useSpring(rawTilt, { stiffness: 170, damping: 20 });
  const reducedMotion = useReducedMotion();

  const activeService = activeIndex !== null ? SERVICES[activeIndex] : null;

  const handleRowActivate = (index: number, rowEl: HTMLDivElement | null) => {
    setActiveIndex(index);
    if (rowEl && listRef.current) {
      const listRect = listRef.current.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();
      rawY.set(rowRect.top - listRect.top + rowRect.height / 2);
      rawTilt.set(index % 2 === 0 ? -9 : 9);
    }
  };

  return (
    <section
      id="services"
      data-theme="light"
      className="relative bg-[#ECEBE7] text-[#0A0A0A] px-5 sm:px-10 pt-24 sm:pt-32 pb-16 sm:pb-20"
    >
      <div className="max-w-[1260px] mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55 }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-500 uppercase"
        >
          #1 · THE GUARD MENU
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] tracking-[-0.035em] text-balance"
        >
          <span className="font-light text-[#0A0A0A]">Every cut </span>
          <span className="font-extrabold text-[#0A0A0A]">has a number.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 max-w-[430px] text-[14px] sm:text-[15px] leading-[1.55] text-neutral-600"
        >
          Prices include the wash, the hot towel on the neck and a line-up on the way out. No
          surprises at the chair.
        </motion.p>

        {/* Service list with spring-physics floating photorealistic studio barber tool */}
        <div
          ref={listRef}
          className="relative mt-14 sm:mt-16 border-t border-black/10"
          onPointerLeave={() => {
            if (!listRef.current?.contains(document.activeElement)) setActiveIndex(null);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setActiveIndex(null);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch' || reducedMotion) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            rawX.set((Math.min(0.68, Math.max(0.29, x)) - 0.5) * rect.width);
            rawY.set(e.clientY - rect.top);
            rawTilt.set((x - 0.5) * 24 + (activeIndex !== null && activeIndex % 2 === 0 ? -6 : 6));
          }}
        >
          {/* Floating photorealistic tool gliding smoothly on springs across active rows */}
          {!reducedMotion && (
            <motion.div
              style={{
                x: springX,
                y: springY,
                rotate: springTilt,
              }}
              className="pointer-events-none hidden lg:grid place-items-center absolute z-20 left-1/2 top-0 w-56 h-64 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <AnimatePresence>
                {activeService && <motion.div
                  key={activeService.tool}
                  className="col-start-1 row-start-1"
                  initial={{ opacity: 0, scale: 0.82, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.88, rotate: 8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <FloatingServiceTool tool={activeService.tool} />
                </motion.div>}
              </AnimatePresence>
            </motion.div>
          )}

          {SERVICES.map((service, index) => {
            const isActive = activeIndex === index;
            const isDimmed = activeIndex !== null && !isActive;

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') handleRowActivate(index, e.currentTarget);
                }}
                onFocus={(e) => handleRowActivate(index, e.currentTarget)}
                className="group relative border-b border-black/10 py-6 sm:py-7 transition-colors duration-200"
              >
                <div className="grid grid-cols-[52px_1fr_auto] sm:grid-cols-[90px_1fr_92px_96px_104px] items-center gap-3 sm:gap-5">
                  {/* Guard Number */}
                  <span
                    className={`text-[clamp(1.65rem,2.6vw,2.4rem)] font-light tracking-[-0.03em] tabular-nums transition-all duration-300 ${
                      isDimmed
                        ? 'text-black/26'
                        : isActive
                          ? 'text-[#0A0A0A] translate-x-1'
                          : 'text-[#0A0A0A]'
                    }`}
                  >
                    {service.guard}
                  </span>

                  {/* Name & Description */}
                  <div className="min-w-0 pr-2">
                    <h3
                      className={`text-[18px] sm:text-[21px] leading-snug tracking-[-0.02em] transition-all duration-200 ${
                        isActive
                          ? 'font-bold text-[#0A0A0A] translate-x-1'
                          : isDimmed
                            ? 'font-medium text-black/36'
                            : 'font-semibold text-[#0A0A0A]'
                      }`}
                    >
                      {service.name}
                    </h3>
                    <p
                      className={`mt-0.5 text-[12px] sm:text-[13px] transition-colors duration-200 ${
                        isDimmed ? 'text-black/30' : 'text-neutral-500'
                      }`}
                    >
                      {service.description}
                    </p>
                  </div>

                  {/* Duration */}
                  <span
                    className={`hidden sm:block font-mono text-[11px] tracking-[0.14em] uppercase tabular-nums text-right transition-colors duration-200 ${
                      isDimmed ? 'text-black/24' : 'text-neutral-500'
                    }`}
                  >
                    {service.durationMin} MIN
                  </span>

                  {/* Price */}
                  <span
                    className={`text-[18px] sm:text-[21px] tabular-nums text-right transition-all duration-200 ${
                      isActive
                        ? 'font-bold text-[#0A0A0A]'
                        : isDimmed
                          ? 'font-normal text-black/34'
                          : 'font-medium text-[#0A0A0A]'
                    }`}
                  >
                    ${service.price}
                  </span>

                  {/* Book Button */}
                  <div className="col-span-3 sm:col-span-1 flex justify-end mt-2 sm:mt-0">
                    <button
                      type="button"
                      onClick={() => onBookService(service)}
                      aria-label={`Book ${service.name} for $${service.price}`}
                      className={`inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full text-[12px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.96] ${
                        isActive
                          ? 'bg-[#0A0A0A] text-white border border-[#0A0A0A] shadow-sm'
                          : 'bg-transparent text-neutral-600 border border-black/15 hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A]'
                      }`}
                    >
                      <span>Book</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Kids pricing quiet metadata line */}
        <div className="mt-8 flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-neutral-600 uppercase">
          <span aria-hidden="true">•</span>
          <span>KIDS UNDER 12 · $35 · WEEKDAYS BEFORE 4 PM</span>
        </div>
      </div>
    </section>
  );
}
