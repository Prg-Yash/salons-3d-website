import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LOOKBOOK_CUTS } from '../data/shopData';
import { SALON } from '../data/salon';
import skinFade from '../assets/images/lookbook_skin_fade_1796905078594.jpg';
import curlTaper from '../assets/images/lookbook_curl_taper_1796905078934.jpg';
import frenchCrop from '../assets/images/lookbook_french_crop_1796905076301.jpg';
import beardFade from '../assets/images/lookbook_beard_fade_1796905083080.jpg';

const photos = [skinFade, curlTaper, frenchCrop, skinFade, frenchCrop, beardFade];
const looks = LOOKBOOK_CUTS.map((cut, index) => ({ ...cut, photo: photos[index], category: index === 5 ? 'Grooming' : [1, 4].includes(index) ? 'Texture' : 'Cuts' }));

interface LookbookSectionProps {
  onBookCut: (service: string) => void;
}

export function LookbookSection({ onBookCut }: LookbookSectionProps) {
  const [selectedBarber, setSelectedBarber] = useState<string>('all');
  const [flippedCutIds, setFlippedCutIds] = useState<Record<string, boolean>>({});

  const filteredCuts =
    selectedBarber === 'all'
      ? looks
      : looks.filter((cut) => cut.category === selectedBarber);

  const toggleAngle = (id: string) => {
    setFlippedCutIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs = [
    { id: 'all', label: 'All' },
    ...['Cuts', 'Texture', 'Grooming'].map((label) => ({ id: label, label })),
  ];

  return (
    <section
      id="book"
      className="relative bg-[#090909] text-white px-5 sm:px-10 pt-14 sm:pt-20 pb-24 sm:pb-32"
    >
      <div className="max-w-[1260px] mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/45 uppercase"
        >
          #4 · THE BOOK
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] tracking-[-0.035em] text-balance"
        >
          <span className="font-light text-white/90">Find your </span>
          <span className="font-extrabold text-white">next look.</span>
        </motion.h2>

        <p className="mt-3 text-sm text-white/65">Style references. See Kaichii’s salon work on <a className="kaichii-link" href={SALON.instagram} target="_blank" rel="noreferrer">Instagram</a>.</p>
        {/* Interactive Barber Filter Bar with Spring Sliding Pill */}
        <div
          className="mt-7 flex items-center gap-2.5 flex-wrap"
          role="tablist"
          aria-label="Filter styling ideas"
        >
          {tabs.map((tab) => {
            const active = selectedBarber === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedBarber(tab.id)}
                className={`relative h-9 px-4 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-white'
                    : 'text-white/65 border border-white/15 hover:border-white/35 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lookbookFilterPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#b51e38]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 3-Column Monochrome Lookbook Grid with Spring Reflow */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredCuts.map((cut, index) => {
              const isFlipped = Boolean(flippedCutIds[cut.id]);

              return (
                <motion.article
                  key={cut.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => toggleAngle(cut.id)}
                    aria-label={`Show ${cut.title} haircut details`}
                    aria-pressed={isFlipped}
                    className="group/portrait relative block aspect-[3/3.65] w-full rounded-2xl overflow-hidden bg-[#101010] border border-white/10 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {/* Main Studio Portrait */}
                    <img
                      src={cut.photo} loading="lazy"
                      alt={cut.title}
                      referrerPolicy="no-referrer"
                      className={`lookbook-portrait w-full h-full object-cover ${cut.imagePosition} grayscale`}
                    />

                    {/* Top-left hover cue */}
                    <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 font-mono text-[9px] sm:text-[10px] tracking-[0.18em] text-white/80 uppercase bg-black/65 px-2.5 py-1 rounded-full border border-white/15">
                      <span>{isFlipped ? 'STYLE NOTES' : 'STYLE REFERENCE'}</span>
                    </div>

                    {/* Technical back-view overlay revealed on hover or tap */}
                    <div
                      className={`absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent transition-all duration-300 ${
                        isFlipped
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-2 group-hover/portrait:opacity-100 group-hover/portrait:translate-y-0 group-focus-visible/portrait:opacity-100 group-focus-visible/portrait:translate-y-0'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-white/75 uppercase">
                        <span>{cut.guardSpec}</span>
                        <span>{cut.category}</span>
                      </div>
                      <p className="mt-1.5 text-[12px] leading-snug text-white/85">
                        {cut.backAngleNote}
                      </p>
                    </div>
                  </button>

                  {/* Footer Row: Cut Name, Price & Book This Cut */}
                  <div className="mt-3.5 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-white">
                        {cut.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onBookCut(cut.category === 'Grooming' ? 'Beard styling & trimming' : 'Men?s haircut')}
                        className="mt-1 font-mono text-[10px] tracking-[0.18em] text-white/55 hover:text-white uppercase transition-colors cursor-pointer"
                      >
                        ASK ABOUT THIS LOOK
                      </button>
                    </div>

                    <span className="text-[16px] font-medium text-white/85 tabular-nums">
                      {cut.category}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
