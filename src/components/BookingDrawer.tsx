import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Clock, X } from 'lucide-react';
import { BARBERS, SERVICES, type BarberItem, type ServiceItem } from '../data/shopData';
import {
  calculateBookingSummary,
  computeFollowUpDate,
  formatCardNumber,
  formatPhoneInput,
  generateICSContent,
  generateTimeSlotsForDay,
  generateUpcomingDays,
  validateBookingForm,
  type ConfirmedBooking,
} from '../utils/bookingLogic';
import { ServiceMiniIcon } from './BarberToolsArt';
import { HardPartMark } from './Navbar';

export interface BookingPrefill {
  serviceId?: string;
  barberId?: string;
}

interface BookingDrawerProps {
  open: boolean;
  prefill?: BookingPrefill | null;
  existingBookings: ConfirmedBooking[];
  onClose: () => void;
  onConfirmBooking: (booking: ConfirmedBooking) => void;
  onHoldFollowUp: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
}

type DrawerStep = 1 | 2 | 3 | 4 | 'confirmed' | 'manage';

export function BookingDrawer({
  open,
  prefill,
  existingBookings,
  onClose,
  onConfirmBooking,
  onHoldFollowUp,
  onCancelBooking,
}: BookingDrawerProps) {
  const upcomingDays = useMemo(() => generateUpcomingDays(), []);

  const [step, setStep] = useState<DrawerStep>(1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedBarberId, setSelectedBarberId] = useState<string | null>(null);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [selectedTimeLabel, setSelectedTimeLabel] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
    cardNumber?: string;
  }>({});

  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBooking | null>(null);
  const [calendarSaved, setCalendarSaved] = useState(false);

  // Sync prefill whenever drawer opens
  useEffect(() => {
    if (!open) return;
    setFormErrors({});
    setCalendarSaved(false);
    setConfirmedBooking(null);
    setSelectedDayIdx(0);
    setSelectedTimeLabel(null);

    if (prefill?.serviceId && prefill?.barberId) {
      setSelectedServiceId(prefill.serviceId);
      setSelectedBarberId(prefill.barberId);
      setStep(3);
    } else if (prefill?.serviceId) {
      setSelectedServiceId(prefill.serviceId);
      setSelectedBarberId(null);
      setStep(2);
    } else if (prefill?.barberId) {
      setSelectedServiceId(null);
      setSelectedBarberId(prefill.barberId);
      setStep(1);
    } else {
      setSelectedServiceId(null);
      setSelectedBarberId(null);
      setStep(1);
    }
  }, [open, prefill]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (open) headingRef.current?.focus({ preventScroll: true });
  }, [open, step]);

  const selectedService: ServiceItem | undefined = SERVICES.find((s) => s.id === selectedServiceId);
  const selectedBarber: BarberItem | undefined = BARBERS.find((b) => b.id === selectedBarberId);
  const activeDay = upcomingDays[selectedDayIdx] ?? upcomingDays[0];

  const timeSlots = useMemo(() => {
    const bookedRef = existingBookings.map((b) => ({
      dateIso: b.dateIso,
      barberId: b.barberId,
      timeLabel: b.timeLabel,
    }));
    return generateTimeSlotsForDay(
      selectedDayIdx,
      selectedBarberId ?? 'first-free',
      bookedRef,
      activeDay.isoDate,
    );
  }, [selectedDayIdx, selectedBarberId, existingBookings, activeDay.isoDate]);

  const resolvedBarberName =
    selectedBarberId === 'first-free'
      ? 'Dre'
      : selectedBarber?.name ?? 'Dre';

  const resolvedBarberId =
    selectedBarberId === 'first-free'
      ? 'dre'
      : selectedBarber?.id ?? 'dre';

  const progress = typeof step === 'number' ? step / 4 : 1;

  const headerEyebrow =
    step === 'confirmed'
      ? 'CONFIRMED'
      : step === 'manage'
        ? 'YOUR BOOKINGS'
        : `STEP ${step} OF 4`;

  const headerTitle =
    step === 1
      ? 'Pick a service'
      : step === 2
        ? 'Pick your barber'
        : step === 3
          ? 'Pick a time'
          : step === 4
            ? 'Hold the chair'
            : step === 'confirmed'
              ? 'Your chair is held'
              : 'Manage booking';

  const footerSummary = (() => {
    if (!selectedService) return 'NOTHING PICKED YET';
    const parts = [selectedService.name.toUpperCase(), `$${selectedService.price}`];
    if (selectedBarberId) {
      parts.push(
        selectedBarberId === 'first-free'
          ? 'FIRST FREE'
          : (selectedBarber?.name ?? 'DRE').toUpperCase(),
      );
    }
    if (selectedTimeLabel) {
      parts.push(selectedTimeLabel);
    }
    return parts.join(' · ');
  })();

  const handleContinue = () => {
    if (step === 1 && selectedServiceId) {
      setStep(selectedBarberId ? 3 : 2);
      return;
    }
    if (step === 2 && selectedBarberId) {
      setStep(3);
      return;
    }
    if (step === 3 && selectedTimeLabel) {
      setStep(4);
      return;
    }
  };

  const handleSubmitDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedTimeLabel) return;

    const validation = validateBookingForm({
      name: customerName,
      phone: customerPhone,
      cardNumber,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    const followUp = computeFollowUpDate(activeDay.isoDate, 3);
    const newBooking: ConfirmedBooking = {
      id: `hp-${Date.now()}`,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      durationMin: selectedService.durationMin,
      price: selectedService.price,
      barberId: resolvedBarberId,
      barberName: resolvedBarberName,
      dateIso: activeDay.isoDate,
      dateLabel: activeDay.fullLabel,
      timeLabel: selectedTimeLabel,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      followUpDateLabel: followUp.fullLabel,
      followUpHeld: false,
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(newBooking);
    setConfirmedBooking(newBooking);
    setStep('confirmed');
  };

  const handleDownloadICS = (booking: ConfirmedBooking) => {
    const ics = generateICSContent(booking);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hard-part-${booking.dateIso}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCalendarSaved(true);
  };

  // Look up live copy of confirmedBooking in case followUpHeld toggled
  const liveConfirmed = confirmedBooking
    ? existingBookings.find((b) => b.id === confirmedBooking.id) ?? confirmedBooking
    : null;

  const followUpShort = liveConfirmed
    ? computeFollowUpDate(liveConfirmed.dateIso, 3).shortLabel
    : '';

  const drawer = open && (
    <motion.div
      key="booking"
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Book a barber chair"
    >
      {/* Dimmed Backdrop */}
      <motion.div
        className="fixed inset-0 bg-black/65 backdrop-blur-[5px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Obsidian Drawer */}
      <motion.div
        className="relative z-10 w-full max-w-[468px] h-full bg-[#0A0A0A] text-white border-l border-white/10 shadow-[-24px_0_70px_rgba(0,0,0,0.85)] flex flex-col"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%', transition: { duration: 0.23, ease: [0.55, 0, 0.85, 0.36] } }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Drawer Header */}
        <div className="px-6 pt-6 pb-4 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
                {headerEyebrow}
              </p>
              <h2 ref={headingRef} tabIndex={-1} className="mt-1.5 text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] text-white outline-none">
                {headerTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking drawer"
              className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:border-white/40 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Crisp Step Progress Bar */}
          <div className="mt-5 h-[2px] w-full bg-white/12 overflow-hidden">
            <div
              className="h-full w-full origin-left bg-white transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>

        {/* Scrollable Step Body */}
        <div key={step} className="booking-step flex-1 overflow-y-auto px-6 py-3">
          {/* STEP 1: Pick a service */}
          {step === 1 && (
            <div className="space-y-2.5">
              {SERVICES.map((service) => {
                const active = selectedServiceId === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setSelectedServiceId(service.id);
                      setSelectedTimeLabel(null);
                      setStep(selectedBarberId ? 3 : 2);
                    }}
                    className={`w-full rounded-2xl p-4 border text-left flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-white/[0.09] border-white/70 shadow-sm'
                        : 'bg-[#101010] border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                        <ServiceMiniIcon tool={service.tool} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-white truncate">
                          {service.guard} {service.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase tabular-nums">
                          {service.durationMin} MIN
                        </p>
                      </div>
                    </div>

                    <span className="text-[16px] font-semibold text-white tabular-nums shrink-0">
                      ${service.price}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 2: Pick your barber */}
          {step === 2 && (
            <div className="space-y-2.5">
              {/* First free chair */}
              <button
                type="button"
                onClick={() => {
                  setSelectedBarberId('first-free');
                  setSelectedTimeLabel(null);
                  setStep(3);
                }}
                className={`w-full rounded-2xl p-4 border text-left flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer ${
                  selectedBarberId === 'first-free'
                    ? 'bg-white/[0.09] border-white/70'
                    : 'bg-[#101010] border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-white/[0.07] border border-white/15 flex items-center justify-center text-white/80 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-white">First free chair</p>
                    <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                      WHOEVER IS FREE FIRST
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/45 shrink-0" />
              </button>

              {BARBERS.map((barber) => {
                const active = selectedBarberId === barber.id;
                return (
                  <button
                    key={barber.id}
                    type="button"
                    onClick={() => {
                      setSelectedBarberId(barber.id);
                      setSelectedTimeLabel(null);
                      setStep(3);
                    }}
                    className={`w-full rounded-2xl p-4 border text-left flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-white/[0.09] border-white/70'
                        : 'bg-[#101010] border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={barber.image}
                        alt={barber.name}
                        referrerPolicy="no-referrer"
                        className={`w-11 h-11 rounded-xl object-cover ${barber.imagePosition} grayscale border border-white/15 shrink-0`}
                      />
                      <div>
                        <p className="text-[15px] font-semibold text-white">{barber.name}</p>
                        <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                          {barber.shortSpecialty}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/45 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 3: Pick a time */}
          {step === 3 && (
            <div>
              {/* 7-Day Horizontal Date Strip */}
              <div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label="Select date">
                {upcomingDays.map((day) => {
                  const active = selectedDayIdx === day.index;
                  return (
                    <button
                      key={day.isoDate}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedDayIdx(day.index);
                        setSelectedTimeLabel(null);
                      }}
                      className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#0A0A0A] border-white'
                          : 'bg-[#101010] text-white/75 border-white/10 hover:border-white/30'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[8.5px] tracking-[0.1em] uppercase ${
                          active ? 'text-black/65 font-medium' : 'text-white/45'
                        }`}
                      >
                        {day.weekdayShort}
                      </span>
                      <span className="mt-0.5 block text-[17px] font-bold tabular-nums leading-tight">
                        {day.dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 4-Column Time Slot Grid */}
              <div className="mt-5 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Select time">
                {timeSlots.map((slot) => {
                  const selected = selectedTimeLabel === slot.label;
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={!slot.available}
                      onClick={() => setSelectedTimeLabel(slot.label)}
                      className={`h-10 rounded-xl font-mono text-[11px] tabular-nums transition-all border whitespace-nowrap ${
                        !slot.available
                          ? 'bg-[#0D0D0D] border-white/[0.04] text-white/20 cursor-not-allowed'
                          : selected
                            ? 'bg-white text-[#0A0A0A] border-white font-semibold shadow-sm cursor-pointer'
                            : 'bg-[#121212] text-white/85 border-white/10 hover:border-white/40 hover:text-white cursor-pointer'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Hold the chair */}
          {step === 4 && (
            <form id="booking-hold-form" onSubmit={handleSubmitDeposit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="booking-name"
                  className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2"
                >
                  NAME
                </label>
                <input
                  id="booking-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Marcus Reed"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#111111] border border-white/15 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white transition-colors"
                />
                {formErrors.name && (
                  <p className="mt-1.5 text-[12px] text-amber-300">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2"
                >
                  MOBILE, FOR THE REMINDER TEXT
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="(718) 555-0100"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(formatPhoneInput(e.target.value))}
                  className="w-full h-12 px-4 rounded-xl bg-[#111111] border border-white/15 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white transition-colors tabular-nums"
                />
                {formErrors.phone && (
                  <p className="mt-1.5 text-[12px] text-amber-300">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-card"
                  className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2"
                >
                  CARD FOR THE $10 DEPOSIT
                </label>
                <input
                  id="booking-card"
                  type="text"
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className="w-full h-12 px-4 rounded-xl bg-[#111111] border border-white/15 text-[15px] font-mono text-white placeholder:text-white/25 focus:outline-none focus:border-white transition-colors tabular-nums"
                />
                {formErrors.cardNumber && (
                  <p className="mt-1.5 text-[12px] text-amber-300">{formErrors.cardNumber}</p>
                )}
              </div>

              <div className="rounded-xl bg-[#111111] border border-white/10 p-4 text-[12.5px] leading-[1.55] text-white/60">
                <strong className="font-semibold text-white">
                  The $10 deposit comes off your bill.
                </strong>{' '}
                Cancel or move up to 12 hours before and you get it back. Later than that, or a
                no-show, and it covers your barber&apos;s time. We text you the day before.
              </div>
            </form>
          )}

          {/* CONFIRMED: Your chair is held */}
          {step === 'confirmed' && liveConfirmed && (
            <div className="pt-2 space-y-6">
              <HardPartMark className="booking-confirmation-mark w-10 h-4 text-white" />

              {/* Booking Receipt Table */}
              <dl className="border-t border-white/10 text-[13px]">
                <div className="py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    SERVICE
                  </dt>
                  <dd className="text-white font-medium text-right tabular-nums">
                    {liveConfirmed.serviceName} · {liveConfirmed.durationMin} min
                  </dd>
                </div>
                <div className="py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    BARBER
                  </dt>
                  <dd className="text-white font-medium text-right">{liveConfirmed.barberName}</dd>
                </div>
                <div className="py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    WHEN
                  </dt>
                  <dd className="text-white font-medium text-right tabular-nums">
                    {liveConfirmed.dateLabel}, {liveConfirmed.timeLabel}
                  </dd>
                </div>
                <div className="py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    PAID NOW
                  </dt>
                  <dd className="text-white font-medium text-right tabular-nums">
                    ${calculateBookingSummary(liveConfirmed.price).deposit} deposit · $
                    {calculateBookingSummary(liveConfirmed.price).remainingAtChair} at the chair
                  </dd>
                </div>
              </dl>

              {/* 3-Week Follow-Up Rebooking Callout */}
              <div className="rounded-2xl bg-[#111111] border border-white/10 p-4 text-[13px] leading-[1.55] text-white/65">
                We&apos;ll text <span className="text-white">{liveConfirmed.customerPhone}</span> the
                day before. A {liveConfirmed.serviceName.toLowerCase()} holds about 3 weeks, so your
                next one lands around{' '}
                <strong className="font-semibold text-white">
                  {liveConfirmed.followUpDateLabel}
                </strong>
                . Want us to hold it?
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleDownloadICS(liveConfirmed)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white text-[#0A0A0A] text-[12.5px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {calendarSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Calendar saved</span>
                    </>
                  ) : (
                    <span>Add to calendar</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onHoldFollowUp(liveConfirmed.id)}
                  disabled={liveConfirmed.followUpHeld}
                  className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-[12.5px] font-medium border transition-colors whitespace-nowrap ${
                    liveConfirmed.followUpHeld
                      ? 'bg-white/15 text-white border-white/30 cursor-default'
                      : 'bg-transparent text-white/85 border-white/20 hover:border-white/50 hover:text-white cursor-pointer'
                  }`}
                >
                  {liveConfirmed.followUpHeld ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Held {followUpShort}</span>
                    </>
                  ) : (
                    <span>Hold {followUpShort} too</span>
                  )}
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setStep('manage')}
                  className="font-mono text-[10px] tracking-[0.18em] text-white/50 hover:text-white underline underline-offset-4 uppercase transition-colors cursor-pointer"
                >
                  MANAGE BOOKING
                </button>
              </div>
            </div>
          )}

          {/* MANAGE BOOKINGS VIEW */}
          {step === 'manage' && (
            <div className="space-y-3.5 pt-2">
              {existingBookings.length === 0 ? (
                <div className="rounded-2xl bg-[#111111] border border-white/10 p-6 text-center">
                  <p className="text-[14px] text-white/65">No active appointments held yet.</p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="mt-4 h-9 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-semibold cursor-pointer"
                  >
                    Book a chair
                  </button>
                </div>
              ) : (
                existingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-2xl bg-[#111111] border border-white/10 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[15px] font-semibold text-white">
                          {booking.serviceName} with {booking.barberName}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-white/55">
                          {booking.dateLabel} · {booking.timeLabel}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] text-white/85 tabular-nums">
                        ${booking.price}
                      </span>
                    </div>

                    {booking.followUpHeld && (
                      <p className="font-mono text-[10px] tracking-[0.14em] text-white/70 uppercase">
                        FOLLOW-UP HELD · {booking.followUpDateLabel}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-between border-t border-white/10">
                      <span className="text-[12px] text-white/45">{booking.customerName}</span>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.id)}
                        className="font-mono text-[10px] tracking-[0.14em] text-white/60 hover:text-white uppercase cursor-pointer"
                      >
                        Cancel &amp; refund $10
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-[#0A0A0A] shrink-0 flex items-center justify-between gap-3">
          {step === 'confirmed' ? (
            <>
              <span className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                BOOKING SAVED · BEDFORD AVE
              </span>
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-6 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                Done
              </button>
            </>
          ) : step === 'manage' ? (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-[13px] text-white/65 hover:text-white transition-colors cursor-pointer"
              >
                Book another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-6 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Close
              </button>
            </>
          ) : (
            <>
              <span className="font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase truncate">
                {footerSummary}
              </span>

              <div className="flex items-center gap-3 shrink-0">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (typeof s === 'number' && s > 1 ? ((s - 1) as DrawerStep) : 1))}
                    className="text-[13px] text-white/65 hover:text-white transition-colors cursor-pointer px-2 py-1"
                  >
                    Back
                  </button>
                )}

                {step === 4 ? (
                  <button
                    type="submit"
                    form="booking-hold-form"
                    className="h-10 px-5 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Pay $10 deposit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={
                      (step === 1 && !selectedServiceId) ||
                      (step === 2 && !selectedBarberId) ||
                      (step === 3 && !selectedTimeLabel)
                    }
                    className="h-10 px-5 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 disabled:bg-white/20 disabled:text-white/40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Continue
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );

  return <AnimatePresence>{drawer}</AnimatePresence>;
}
