import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, Check } from 'lucide-react';
import { SHELF_PRODUCTS, type ShelfProduct } from '../data/shopData';
import { ShelfProductSculpture } from './BarberToolsArt';
import { HardPartMark } from './Navbar';

interface ShelfAndGiftSectionProps {
  onAddToBag: (product: ShelfProduct) => void;
  bagQuantities: Record<string, number>;
  onSendGiftCard: (amount: number) => void;
}

const GIFT_AMOUNTS = [50, 100, 150] as const;

export function ShelfAndGiftSection({
  onAddToBag,
  bagQuantities,
  onSendGiftCard,
}: ShelfAndGiftSectionProps) {
  const [giftAmount, setGiftAmount] = useState<number>(100);
  const [printedAmount, setPrintedAmount] = useState(giftAmount);
  const [cardTilt, setCardTilt] = useState({ rx: -4, ry: 8, gx: 35, gy: 25 });
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const spin = useMotionValue(0);
  const tilt = useSpring(cardTilt.ry, { stiffness: 185, damping: 22 });
  const rotateY = useTransform(() => spin.get() + tilt.get());
  const spinAnimation = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    tilt.set(cardTilt.ry);
  }, [cardTilt.ry, tilt]);

  useEffect(() => () => spinAnimation.current?.stop(), []);

  const handleSelectAmount = (amount: number) => {
    if (amount === giftAmount) return;
    setGiftAmount(amount);
    spinAnimation.current?.stop();
    if (reducedMotion) {
      setPrintedAmount(amount);
      return;
    }

    const start = spin.get();
    const end = Math.floor((start + 90) / 360 + 1) * 360;
    const changeAt = start + (end - start) * 0.38;
    let changed = false;
    spinAnimation.current = animate(spin, end, {
      duration: 0.68,
      ease: [0.4, 0, 0.2, 1],
      onUpdate: (angle) => {
        if (changed || angle < changeAt) return;
        changed = true;
        setPrintedAmount(amount);
      },
    });
  };

  const handleAdd = (product: ShelfProduct) => {
    onAddToBag(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  return (
    <section
      id="shop"
      className="relative bg-[#090909] text-white px-5 sm:px-10 py-24 sm:py-32 overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto">
        {/* Part A: #6 THE SHELF */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-white/45 uppercase"
        >
          #6 · THE SHELF
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] tracking-[-0.035em] max-w-[720px] text-balance"
        >
          <span className="font-light text-white/90">What your barber </span>
          <span className="font-extrabold text-white">used on you.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="mt-4 max-w-[420px] text-[14px] sm:text-[15px] leading-[1.55] text-white/55"
        >
          Pick it up at the chair or have it delivered in Brooklyn the next day.
        </motion.p>

        {/* 4 Photorealistic Spotlight Pedestal Product Cards */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SHELF_PRODUCTS.map((product, index) => {
            const qty = bagQuantities[product.id] ?? 0;
            const justAdded = justAddedId === product.id;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col"
              >
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#060606] shadow-[0_20px_44px_-18px_rgba(0,0,0,0.85)]">
                  <ShelfProductSculpture kind={product.kind} />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-white">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                      {product.size}
                    </p>
                  </div>
                  <span className="text-[15px] font-medium text-white/90 tabular-nums">
                    ${product.price}
                  </span>
                </div>

                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={() => handleAdd(product)}
                    aria-label={`Add ${product.name} ($${product.price}) to bag`}
                    className={`inline-flex items-center gap-1.5 h-8 px-4 rounded-full text-[12px] font-medium border active:scale-[0.95] transition-all cursor-pointer whitespace-nowrap ${
                      justAdded
                        ? 'bg-white text-[#0A0A0A] border-white'
                        : 'bg-transparent text-white/80 border-white/18 hover:bg-white hover:text-[#0A0A0A] hover:border-white'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <span>{qty > 0 ? `Add (${qty})` : 'Add'}</span>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Part B: Interactive 3D Brushed Metallic Gift Card Showcase */}
        <div className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
          {/* Interactive 3D Metallic Chrome Card with Spring 360° Flip */}
          <div
            className="lg:col-span-7 flex items-center justify-center lg:justify-start"
            style={{ perspective: '1200px' }}
            onPointerMove={(e) => {
              if (reducedMotion || e.pointerType === 'touch') return;
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width;
              const ny = (e.clientY - rect.top) / rect.height;
              setCardTilt({
                rx: (0.5 - ny) * 20,
                ry: (nx - 0.5) * 26,
                gx: nx * 100,
                gy: ny * 100,
              });
            }}
            onPointerLeave={() => setCardTilt({ rx: -4, ry: 8, gx: 35, gy: 25 })}
          >
            <motion.div
              data-testid="gift-card-3d"
              style={{ rotateY: reducedMotion ? 0 : rotateY, transformStyle: 'preserve-3d' }}
              animate={{
                rotateX: reducedMotion ? 0 : cardTilt.rx,
              }}
              transition={{
                rotateX: { type: 'spring', stiffness: 220, damping: 24 },
              }}
              className="relative w-full max-w-[490px] aspect-[1.586/1] rounded-[22px] chrome-card-surface text-[#0B0B0B] p-7 sm:p-9 flex flex-col justify-between select-none overflow-hidden"
            >
              {/* Moving brushed specular glare */}
              <div
                className="pointer-events-none absolute inset-0 opacity-75"
                style={{
                  background: `radial-gradient(circle 300px at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(255,255,255,0.72) 0%, transparent 65%)`,
                }}
                aria-hidden="true"
              />

              {/* Top mark + brand */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="space-y-3">
                  <HardPartMark className="w-8 h-3.5 text-[#111111]" />
                  <p className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#141414] uppercase">
                    HARD PART
                  </p>
                </div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-black/45 uppercase">
                  NO EXPIRY
                </span>
              </div>

              {/* Center monumental metallic etched denomination */}
              <div className="relative z-10 my-auto">
                <span className="text-[clamp(3.1rem,6vw,4.5rem)] font-light tracking-[-0.04em] leading-none text-[#0F0F0F] tabular-nums">
                  ${printedAmount}
                </span>
              </div>

              {/* Bottom embossed metadata */}
              <div className="relative z-10 flex items-center justify-between font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-black/60 uppercase">
                <span>GIFT CARD · BEDFORD AVE, BROOKLYN</span>
              </div>
            </motion.div>
          </div>

          {/* Right Gift Card Copy & Controls */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <h3 className="text-[clamp(2.1rem,4vw,3.3rem)] leading-[1.06] tracking-[-0.03em] text-balance">
              <span className="font-light text-white/90">A chair, </span>
              <span className="font-extrabold text-white">gift-wrapped.</span>
            </h3>

            <p className="mt-4 max-w-[360px] text-[14px] sm:text-[15px] leading-[1.55] text-white/55">
              Sent by email in a minute, good for any service or product, never expires.
            </p>

            {/* Denomination Selector Buttons */}
            <div className="mt-6 flex items-center gap-2.5" role="radiogroup" aria-label="Gift card amount">
              {GIFT_AMOUNTS.map((amount) => {
                const active = giftAmount === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectAmount(amount)}
                    className={`h-10 px-5 rounded-full text-[13px] font-semibold tabular-nums active:scale-[0.95] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#0A0A0A] shadow-sm'
                        : 'bg-transparent text-white/75 border border-white/18 hover:border-white/45 hover:text-white'
                    }`}
                  >
                    ${amount}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSendGiftCard(giftAmount)}
                className="group inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Send a gift card</span>
                <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
