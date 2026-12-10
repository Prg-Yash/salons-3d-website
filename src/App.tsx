import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ClubSection } from './components/ClubSection';
import { GuardMenuSection } from './components/GuardMenuSection';
import { HeroSection } from './components/HeroSection';
import { LocationFooterSection } from './components/LocationFooterSection';
import { LookbookSection } from './components/LookbookSection';
import { MirrorsSection } from './components/MirrorsSection';
import { Navbar } from './components/Navbar';
import { RazorIntro } from './components/RazorIntro';
import { ReviewsSection } from './components/ReviewsSection';
import { SalonInquiry } from './components/SalonInquiry';
import { ShelfAndGiftSection } from './components/ShelfAndGiftSection';
import { WhyBookSection } from './components/WhyBookSection';

function shouldShowIntro() {
  const query = new URLSearchParams(window.location.search);
  return !window.location.hash && query.get('autostart') !== '1' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const [intro, setIntro] = useState(shouldShowIntro);
  const [revealAt, setRevealAt] = useState<number | null>(null);
  const [inquiry, setInquiry] = useState<string | null>(null);
  const startReveal = useCallback((startedAt: number) => setRevealAt(startedAt), []);
  const skipIntro = useCallback(() => {
    setRevealAt(null);
    setIntro(false);
  }, []);
  const endIntro = useCallback(() => setIntro(false), []);
  const book = () => setInquiry('');
  const revealState = revealAt !== null ? 'entering' : intro ? 'waiting' : 'ready';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090909] text-white">
        {intro && <RazorIntro onRevealStart={startReveal} onComplete={endIntro} onSkip={skipIntro} />}
        <div className="intro-content" data-reveal={revealState} inert={intro}>
          <Navbar onOpenBooking={book} />
          <main>
            <HeroSection introPending={revealState === 'waiting'} revealStartedAt={revealAt} onOpenBooking={book} />
            <GuardMenuSection onBookService={setInquiry} />
            <WhyBookSection />
            <MirrorsSection onBookBarber={setInquiry} />
            <LookbookSection onBookCut={setInquiry} />
            <ClubSection onSelectTier={setInquiry} />
            <ShelfAndGiftSection onInquiry={setInquiry} />
            <ReviewsSection />
          </main>
          <LocationFooterSection onOpenBooking={book} />
        </div>
        <SalonInquiry service={inquiry} onClose={() => setInquiry(null)} />
      </div>
    </MotionConfig>
  );
}
