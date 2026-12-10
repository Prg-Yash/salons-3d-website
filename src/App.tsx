import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BookingDrawer, type BookingPrefill } from './components/BookingDrawer';
import { ClubSection } from './components/ClubSection';
import { GuardMenuSection } from './components/GuardMenuSection';
import { HeroSection } from './components/HeroSection';
import { LocationFooterSection } from './components/LocationFooterSection';
import { LookbookSection } from './components/LookbookSection';
import { MirrorsSection } from './components/MirrorsSection';
import { Navbar } from './components/Navbar';
import { RazorIntro } from './components/RazorIntro';
import { ReviewsSection } from './components/ReviewsSection';
import { ShelfAndGiftSection } from './components/ShelfAndGiftSection';
import { BagDrawer, ClubModal, GiftCardModal, HiringModal } from './components/ShopModals';
import { WhyBookSection } from './components/WhyBookSection';
import type { BarberItem, ClubTier, LookbookCut, ServiceItem, ShelfProduct } from './data/shopData';
import { getNextAvailableChairLabel, type ConfirmedBooking } from './utils/bookingLogic';

const BOOKINGS_STORAGE_KEY = 'hardpart_bookings_v1';
const BAG_STORAGE_KEY = 'hardpart_bag_v1';

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || window.location.hash) return true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  return false;
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => !shouldSkipIntro());
  const [revealStartedAt, setRevealStartedAt] = useState<number | null>(null);
  const startReveal = useCallback(() => setRevealStartedAt(performance.now()), []);
  const completeIntro = useCallback(() => setShowIntro(false), []);
  const revealState = revealStartedAt !== null ? 'entering' : showIntro ? 'waiting' : 'ready';

  const [bookings, setBookings] = useState<ConfirmedBooking[]>(() => {
    try {
      const saved = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ConfirmedBooking[]) : [];
    } catch {
      return [];
    }
  });

  const [bagQuantities, setBagQuantities] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [activeClubTier, setActiveClubTier] = useState<ClubTier | null>(null);
  const [activeGiftAmount, setActiveGiftAmount] = useState<number | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [hiringOpen, setHiringOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota issues
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagQuantities));
    } catch {
      // Ignore storage quota issues
    }
  }, [bagQuantities]);

  const nextChairLabel = useMemo(
    () =>
      getNextAvailableChairLabel(
        bookings.map((b) => ({
          dateIso: b.dateIso,
          barberId: b.barberId,
          timeLabel: b.timeLabel,
        })),
      ),
    [bookings],
  );

  const bagCount = useMemo(
    () => Object.values(bagQuantities).reduce((sum, n) => sum + n, 0),
    [bagQuantities],
  );

  const openBooking = (prefill: BookingPrefill | null = null) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  };

  const handleBookService = (service: ServiceItem) => {
    openBooking({ serviceId: service.id });
  };

  const handleBookBarber = (barber: BarberItem) => {
    openBooking({ barberId: barber.id });
  };

  const handleBookCut = (cut: LookbookCut) => {
    openBooking({ serviceId: cut.serviceId, barberId: cut.barberId });
  };

  const handleConfirmBooking = (booking: ConfirmedBooking) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const handleHoldFollowUp = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, followUpHeld: true } : b)),
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const handleAddToBag = (product: ShelfProduct) => {
    setBagQuantities((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] ?? 0) + 1,
    }));
  };

  const handleUpdateBagQty = (productId: string, delta: number) => {
    setBagQuantities((prev) => {
      const next = (prev[productId] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090909] text-white">
        {showIntro && (
          <RazorIntro
            onRevealStart={startReveal}
            onComplete={completeIntro}
          />
        )}

        <div className="intro-content" data-reveal={revealState} inert={showIntro}>
          <Navbar
            onOpenBooking={() => openBooking(null)}
            bagCount={bagCount}
            onOpenBag={() => setBagOpen(true)}
          />

          <main>
            <HeroSection
              nextChairLabel={nextChairLabel}
              introPending={revealState === 'waiting'}
              revealStartedAt={revealStartedAt}
              onOpenBooking={() => openBooking(null)}
            />

            <GuardMenuSection onBookService={handleBookService} />

            <WhyBookSection />

            <MirrorsSection onBookBarber={handleBookBarber} />

            <LookbookSection onBookCut={handleBookCut} />

            <ClubSection onSelectTier={(tier) => setActiveClubTier(tier)} />

            <ShelfAndGiftSection
              onAddToBag={handleAddToBag}
              bagQuantities={bagQuantities}
              onSendGiftCard={(amount) => setActiveGiftAmount(amount)}
            />

            <ReviewsSection />
          </main>

          <LocationFooterSection
            nextChairLabel={nextChairLabel}
            onOpenBooking={() => openBooking(null)}
            onOpenHiring={() => setHiringOpen(true)}
          />
        </div>

        <BookingDrawer
          open={bookingOpen}
          prefill={bookingPrefill}
          existingBookings={bookings}
          onClose={() => setBookingOpen(false)}
          onConfirmBooking={handleConfirmBooking}
          onHoldFollowUp={handleHoldFollowUp}
          onCancelBooking={handleCancelBooking}
        />

        <ClubModal tier={activeClubTier} onClose={() => setActiveClubTier(null)} />

        <GiftCardModal amount={activeGiftAmount} onClose={() => setActiveGiftAmount(null)} />

        <BagDrawer
          open={bagOpen}
          quantities={bagQuantities}
          onUpdateQty={handleUpdateBagQty}
          onClearBag={() => setBagQuantities({})}
          onClose={() => setBagOpen(false)}
        />

        <HiringModal open={hiringOpen} onClose={() => setHiringOpen(false)} />
      </div>
    </MotionConfig>
  );
}
