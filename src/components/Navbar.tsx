import { useEffect, useState } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';

interface NavbarProps {
  onOpenBooking: () => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function HardPartMark({ className = 'w-6 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M2 11.5 C12 10.5, 22 7.5, 34 2"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Navbar({ onOpenBooking, bagCount, onOpenBag }: NavbarProps) {
  const [overLightSection, setOverLightSection] = useState(false);

  useEffect(() => {
    const checkThemeUnderNav = () => {
      const lightSections = document.querySelectorAll<HTMLElement>('[data-theme="light"]');
      let isLight = false;
      const probeY = 38;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          isLight = true;
        }
      });
      setOverLightSection(isLight);
    };

    checkThemeUnderNav();
    window.addEventListener('scroll', checkThemeUnderNav, { passive: true });
    window.addEventListener('resize', checkThemeUnderNav, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkThemeUnderNav);
      window.removeEventListener('resize', checkThemeUnderNav);
    };
  }, []);

  return (
    <header className="site-nav fixed top-0 inset-x-0 z-40 px-5 sm:px-10 py-4 sm:py-5 pointer-events-none">
      <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className={`pointer-events-auto inline-flex items-center gap-2.5 hover:opacity-80 transition-colors duration-200 whitespace-nowrap shrink-0 ${
            overLightSection ? 'text-[#0A0A0A]' : 'text-white'
          }`}
        >
          <HardPartMark className="w-6 h-3" />
          <span className="text-[13px] font-bold tracking-[0.18em] uppercase">HARD PART</span>
        </a>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav
          aria-label="Primary"
          className="pointer-events-auto hidden md:flex items-center gap-7 px-6 py-2.5 rounded-full bg-[#111111]/88 border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.38)]"
        >
          <a
            href="#services"
            className="text-[13px] font-normal text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#barbers"
            className="text-[13px] font-normal text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Barbers
          </a>
          <a
            href="#club"
            className="text-[13px] font-normal text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Club
          </a>
          <a
            href="#shop"
            className="text-[13px] font-normal text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Shop
          </a>
          <a
            href="#visit"
            className="text-[13px] font-normal text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Visit
          </a>
        </nav>

        {/* Zone 3: Primary Action (+ conditional bag button when items added) */}
        <div className="pointer-events-auto flex items-center gap-2.5 shrink-0">
          {bagCount > 0 && (
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag with ${bagCount} items`}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-[#141414] border border-white/15 text-white text-xs font-mono hover:border-white/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">{bagCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenBooking}
            className="group inline-flex items-center gap-2.5 h-10 pl-4 pr-1.5 rounded-full bg-white text-[#0A0A0A] text-[13px] font-medium hover:bg-neutral-100 transition-colors shadow-[0_6px_24px_rgba(0,0,0,0.35)] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Book</span>
            <span className="w-7 h-7 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
