import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BARBERS, type BarberItem } from '../data/shopData';

interface MirrorsSectionProps {
  onBookBarber: (barber: BarberItem) => void;
}

export function MirrorsSection({ onBookBarber }: MirrorsSectionProps) {
  const [activeBarberId, setActiveBarberId] = useState<string>('malik');

  return (
    <section
      id="barbers"
      className="relative bg-[#090909] text-white px-5 sm:px-10 pt-24 sm:pt-32 pb-20 sm:pb-24"
    >
      <div className="max-w-[1260px] mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/45 uppercase"
        >
          #3 · THE CHAIRS
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] tracking-[-0.035em] text-balance"
        >
          <span className="font-light text-white/90">Four mirrors. </span>
          <span className="font-extrabold text-white">Pick yours.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="mt-4 max-w-[390px] text-[14px] sm:text-[15px] leading-[1.55] text-white/55"
        >
          Each barber has his own station and his own diary. Pick a mirror to switch its lamp on.
        </motion.p>

        {/* Four Interactive Mirrors with Overhead Pendant Sconces */}
        <div className="mt-14 sm:mt-16 flex flex-col lg:flex-row gap-4 sm:gap-5 min-h-[460px] lg:h-[520px]">
          {BARBERS.map((barber) => {
            const isActive = barber.id === activeBarberId;

            return (
              <div
                key={barber.id}
                className={`relative flex min-w-0 flex-col transition-[flex-grow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:basis-0 ${
                  isActive ? 'lg:grow-[3.5]' : 'lg:grow'
                }`}
              >
                {/* Overhead Pendant Mirror Lamp Fixture */}
                <div className="flex flex-col items-center mb-2.5" aria-hidden="true">
                  <div className="w-[1.5px] h-5 bg-white/25" />
                  <motion.div
                    animate={
                      isActive
                        ? {
                            boxShadow: [
                              '0 0 8px rgba(255,255,255,0.4)',
                              '0 0 36px rgba(255,255,255,0.98)',
                              '0 0 26px rgba(255,255,255,0.88)',
                            ],
                          }
                        : { boxShadow: '0 0 0px rgba(255,255,255,0)' }
                    }
                    transition={{ duration: 0.42 }}
                    className={`w-8 h-3 rounded-t-full border transition-colors duration-300 ${
                      isActive
                        ? 'bg-white border-white'
                        : 'bg-[#262626] border-white/20'
                    }`}
                  />
                </div>

                {/* Mirror Frame */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveBarberId(barber.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveBarberId(barber.id);
                    }
                  }}
                  aria-expanded={isActive}
                  aria-label={`Select ${barber.name}'s mirror`}
                  className={`group relative flex-1 min-h-[220px] lg:min-h-0 rounded-[22px] overflow-hidden text-left transition-all duration-500 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                    isActive
                      ? 'border-[2px] border-white/85 shadow-[0_0_55px_rgba(255,255,255,0.14)]'
                      : 'border border-white/12 hover:border-white/30'
                  }`}
                >
                  {/* Barber Monochrome Editorial Portrait */}
                  <img
                    src={barber.image}
                    alt={`${barber.name} cutting hair at Hard Part barbershop`}
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 w-full h-full object-cover ${barber.imagePosition} transition-all duration-700 ${
                      isActive
                        ? 'opacity-95 scale-[1.02] grayscale contrast-[1.08]'
                        : 'opacity-28 scale-105 grayscale brightness-75 group-hover:opacity-45'
                    }`}
                  />

                  {/* Overhead Volumetric Lamp Light Cone Illuminating Active Mirror */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, scaleY: isActive ? 1 : 0.6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-64 origin-top"
                    style={{
                      background:
                        'radial-gradient(ellipse 56% 68% at 50% 0%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 45%, transparent 82%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Measured Bottom Contrast Scrim */}
                  <div
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? 'bg-gradient-to-t from-black/95 via-black/45 to-black/10'
                        : 'bg-gradient-to-t from-black/95 via-black/65 to-black/45'
                    }`}
                    aria-hidden="true"
                  />

                  {/* Mirror Content */}
                  <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6">
                    <span className="font-mono text-[11px] tracking-[0.16em] text-white/55">
                      {barber.number}
                    </span>

                    <h3 className="mt-1 text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
                      {barber.name}
                    </h3>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key={`${barber.id}-details`}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-2.5 space-y-3"
                        >
                          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] text-white/70 uppercase">
                            {barber.specialty}
                          </p>
                          <p className="text-[13px] text-white/65 max-w-md hidden sm:block">
                            {barber.bio}
                          </p>
                          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase">
                              <span className="text-white/45">NEXT FREE </span>
                              <span className="text-white font-medium">{barber.nextFree}</span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onBookBarber(barber);
                              }}
                              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                            >
                              <span>Book with {barber.name}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
