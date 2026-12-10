import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Plus, Scissors, X } from 'lucide-react';
import { SALON } from '../data/salon';
import { SALON_FAQS } from '../data/salonPresentation';
import logo from '../assets/images/kaichii-logo.jpg';

interface LocationFooterSectionProps {
  onOpenBooking: () => void;
}

export function LocationFooterSection({
  onOpenBooking,
}: LocationFooterSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  return (
    <footer id="visit" className="relative bg-[#090909] text-white px-5 sm:px-10 pt-24 sm:pt-32 pb-12 overflow-hidden">
      <div className="max-w-[1260px] mx-auto">
        {/* Part 1: #8 FIND THE CHAIR (Hours + Williamsburg Vector Map) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left Column: Address & Hours */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/45 uppercase">
              #8 · FIND THE CHAIR
            </p>

            <h2 className="mt-4 text-[clamp(2.4rem,4.8vw,3.95rem)] leading-[1.03] tracking-[-0.035em] text-balance">
              <span className="block font-light text-white/90">Find Kaichii</span>
              <span className="block font-extrabold text-white">in Byculla East.</span>
            </h2>

            <address className="not-italic mt-6 space-y-1 text-[15px] text-white/65">
              <p>{SALON.street}</p>
              <p>{SALON.locality}</p>
              <p>{SALON.city}</p>
              <p className="pt-1.5 font-semibold text-white tabular-nums">
                <a href={SALON.telephone} className="hover:underline">
                  {SALON.phone}
                </a>
              </p>
            </address>

            {/* Hours Table */}
            <dl className="mt-8 border-t border-white/10 font-mono text-[11px] tracking-[0.14em] uppercase">
              <div className="flex items-center justify-between py-3.5 border-b border-white/10">
                <dt className="text-white/90">LISTED HOURS</dt>
                <dd className="text-white tabular-nums">{SALON.hours}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <span className="inline-block px-3.5 py-1.5 rounded-full border border-white/15 font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase">
                CALL TO CONFIRM HOURS
              </span>
            </div>
          </motion.div>

          {/* Right Column: Custom Dark Architectural Williamsburg Map with Self-Drawing Walk Path */}
          <div className="lg:col-span-7">
            <div
              className="relative w-full aspect-[16/10.5] rounded-[22px] bg-[#111214] border border-white/10 overflow-hidden"
              role="img"
              aria-label="Illustrated locator for Kaichii Unisex Salon in Byculla East"
            >
              <svg
                viewBox="0 0 640 420"
                className="w-full h-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Dark urban city blocks */}
                <rect width="640" height="420" fill="#101113" />

                {/* Diagonal Williamsburg street grid */}
                <g stroke="#1C1E22" strokeWidth="10">
                  <line x1="-40" y1="150" x2="290" y2="-40" />
                  <line x1="-40" y1="310" x2="540" y2="-40" />
                  <line x1="80" y1="450" x2="680" y2="85" />
                  <line x1="270" y1="450" x2="680" y2="205" />

                  {/* Cross avenues (Bedford Ave, Berry St, Driggs Ave) */}
                  <line x1="70" y1="-30" x2="350" y2="450" />
                  <line x1="220" y1="-30" x2="500" y2="450" />
                  <line x1="380" y1="-30" x2="660" y2="450" />
                </g>

                {/* Highlighted Bedford Ave & N 7th St */}
                <g stroke="#24272D" strokeWidth="14">
                  <line x1="220" y1="-30" x2="500" y2="450" />
                  <line x1="80" y1="450" x2="680" y2="85" />
                </g>

                {/* Street Labels */}
                <text
                  x="445"
                  y="140"
                  fill="rgba(255,255,255,0.28)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  letterSpacing="2"
                  transform="rotate(-31 445 140)"
                >
                  A.G. PAWAR MARG
                </text>
                <text
                  x="138"
                  y="156"
                  fill="rgba(255,255,255,0.28)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9.5"
                  letterSpacing="1.8"
                  transform="rotate(59 138 156)"
                >
                  GHODAPDEO
                </text>
                <text
                  x="336"
                  y="286"
                  fill="rgba(255,255,255,0.22)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9.5"
                  letterSpacing="1.8"
                  transform="rotate(59 336 286)"
                >
                  BYCULLA EAST
                </text>

                {/* Animated Self-Drawing Walking Path from L Station to Hard Part */}
                <motion.path
                  d="M 192 292 L 325 212 L 368 258 L 468 214"
                  stroke="#ff536b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* L Train Subway Marker */}
                <circle cx="192" cy="292" r="6" fill="#090909" stroke="#FFFFFF" strokeWidth="2.2" />
                <text
                  x="192"
                  y="324"
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.72)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10.5"
                  letterSpacing="1.8"
                >
                  MUMBAI
                </text>

                {/* Hard Part Barbershop Marker with pulsing studio beacon */}
                <motion.circle
                  cx="468"
                  cy="214"
                  r="24"
                  fill="rgba(255,255,255,0.12)"
                  animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.45, 0.08, 0.45] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '468px 214px' }}
                />
                <circle cx="468" cy="214" r="10.5" fill="#ff536b" />
                <text
                  x="468"
                  y="248"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fontWeight="500"
                  letterSpacing="2"
                >
                  KAICHII
                </text>
              </svg>
            </div>

            <p className="mt-3 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/45 uppercase">
              <a href={SALON.directions} target="_blank" rel="noreferrer" className="kaichii-link inline-flex items-center gap-2">Get directions <ArrowUpRight className="w-3.5 h-3.5" /></a>
            </p>
          </div>
        </div>

        {/* Part 2: Before You Book (Smooth Animated FAQ Accordion) */}
        <div className="mt-24 sm:mt-28 pt-16 sm:pt-20 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.1] tracking-[-0.03em]">
              <span className="font-light text-white/65">Before </span>
              <span className="font-bold text-white/95">you book</span>
            </h2>
          </div>

          <div className="lg:col-span-8 border-t border-white/10">
            {SALON_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-[16px] sm:text-[18px] font-medium text-white group-hover:text-white/85 transition-colors">
                      {faq.question}
                    </span>
                    <span className="w-7 h-7 flex items-center justify-center text-white/60 group-hover:text-white transition-transform duration-200 shrink-0">
                      {isOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pr-8 text-[14px] sm:text-[15px] leading-[1.6] text-white/60">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 3: Now Hiring Two Chairs Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
          className="mt-14 sm:mt-16 rounded-2xl border border-white/12 bg-[#0E0E0E] px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <span className="w-9 h-9 rounded-full border border-white/12 flex items-center justify-center text-white/55 shrink-0">
              <Scissors className="w-4 h-4" />
            </span>
            <p className="text-[14px] sm:text-[15px] text-white/65">
              See Kaichii’s latest salon work on Instagram.
            </p>
          </div>

          <a href={SALON.instagram} target="_blank" rel="noreferrer"
            className="self-start sm:self-auto inline-flex items-center justify-center h-9 px-5 rounded-full border border-white/20 text-[12px] font-medium text-white/90 hover:bg-white hover:text-[#0A0A0A] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Instagram
          </a>
        </motion.div>

        {/* Part 4: Monumental Closing CTA & Edge-to-Edge "hard part" Wordmark */}
        <div className="mt-20 sm:mt-24 pt-12 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <h2 className="text-[clamp(1.75rem,3.4vw,2.85rem)] leading-[1.08] tracking-[-0.03em]">
              <span className="font-light text-white/90">Plan your </span>
              <span className="font-extrabold text-white">next visit.</span>
            </h2>

            <button
              type="button"
              onClick={onOpenBooking}
              className="self-start sm:self-auto group inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full kaichii-action text-[13px] font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Book a visit</span>
              <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          </div>

          {/* Full-width Chrome Display Wordmark with cinematic rise */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 sm:mt-10 select-none text-center leading-[0.82] tracking-[-0.055em] overflow-hidden"
            aria-hidden="true"
          >
            <span className="footer-wordmark-hard text-[clamp(4.4rem,16.5vw,14.5rem)] font-extralight">
              kaichii{' '}
            </span>
            <span className="footer-wordmark-part text-[clamp(4.4rem,16.5vw,14.5rem)] font-black">
              salon
            </span>
          </motion.div>

          {/* Quiet Bottom Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <nav aria-label="Footer" className="flex items-center gap-5 flex-wrap text-[12px] text-white/50">
              <a href="#services" className="hover:text-white transition-colors">
                Services
              </a>
              <a href="#barbers" className="hover:text-white transition-colors">
                Mirrors
              </a>
              <a href="#book" className="hover:text-white transition-colors">
                The book
              </a>
              <a href="#club" className="hover:text-white transition-colors">
                Care
              </a>
              <a href="#shop" className="hover:text-white transition-colors">
                Styling
              </a>
              <a href="#visit" className="hover:text-white transition-colors">
                Visit
              </a>
              <a
                href={SALON.instagram} target="_blank" rel="noreferrer"
                className="hover:text-white transition-colors"
                aria-label={`Instagram (${SALON.instagramHandle})`}
              >
                Instagram
              </a>
            </nav>

            <p className="font-mono text-[10px] tracking-[0.14em] text-white/35 uppercase md:text-right">
              <a href="#top" aria-label="Back to top" className="inline-flex items-center gap-2"><img src={logo} width="32" height="32" alt="" className="rounded-full" /> KAICHII UNISEX SALON</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
