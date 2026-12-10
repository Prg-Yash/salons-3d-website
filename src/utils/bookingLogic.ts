export const DEPOSIT_AMOUNT = 10;

export interface BookingSummary {
  total: number;
  deposit: number;
  remainingAtChair: number;
}

export interface DayOption {
  index: number;
  isoDate: string;
  weekdayShort: string;
  dayNumber: number;
  isToday: boolean;
  fullLabel: string;
}

export interface TimeSlot {
  label: string;
  minutesFromMidnight: number;
  available: boolean;
}

export interface BookingFormInput {
  name: string;
  phone: string;
  cardNumber: string;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    phone?: string;
    cardNumber?: string;
  };
}

export interface ConfirmedBooking {
  id: string;
  serviceId: string;
  serviceName: string;
  durationMin: number;
  price: number;
  barberId: string;
  barberName: string;
  dateIso: string;
  dateLabel: string;
  timeLabel: string;
  customerName: string;
  customerPhone: string;
  followUpDateLabel: string;
  followUpHeld: boolean;
  createdAt: string;
}

const WEEKDAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const WEEKDAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function calculateBookingSummary(
  servicePrice: number,
  depositAmount: number = DEPOSIT_AMOUNT,
): BookingSummary {
  const safeTotal = Math.max(0, Math.round(servicePrice));
  const deposit = Math.min(safeTotal, Math.max(0, Math.round(depositAmount)));
  return {
    total: safeTotal,
    deposit,
    remainingAtChair: Math.max(0, safeTotal - deposit),
  };
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLongDate(date: Date): string {
  return `${WEEKDAYS_LONG[date.getDay()]}, ${MONTHS_LONG[date.getMonth()]} ${date.getDate()}`;
}

export function formatShortMonthDay(date: Date): string {
  const shortMonth = MONTHS_LONG[date.getMonth()].slice(0, 3);
  return `${shortMonth} ${date.getDate()}`;
}

export function generateUpcomingDays(baseDate: Date = new Date()): DayOption[] {
  const days: DayOption[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + i);
    days.push({
      index: i,
      isoDate: formatIsoDate(d),
      weekdayShort: i === 0 ? 'TODAY' : WEEKDAYS_SHORT[d.getDay()],
      dayNumber: d.getDate(),
      isToday: i === 0,
      fullLabel: formatLongDate(d),
    });
  }
  return days;
}

export function computeFollowUpDate(isoDate: string, weeksAhead: number = 3): {
  isoDate: string;
  fullLabel: string;
  shortLabel: string;
} {
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d + weeksAhead * 7);
  return {
    isoDate: formatIsoDate(target),
    fullLabel: formatLongDate(target),
    shortLabel: formatShortMonthDay(target),
  };
}

export function formatMinutesToLabel(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${period}`;
}

export function generateTimeSlotsForDay(
  dayIndex: number,
  barberId: string,
  bookedSlots: Array<{ dateIso: string; barberId: string; timeLabel: string }> = [],
  isoDate: string = '',
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  // 9:00 AM (540) to 8:00 PM (1200) in 20-minute increments
  const barberSeed = barberId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  for (let mins = 9 * 60; mins <= 20 * 60; mins += 20) {
    const label = formatMinutesToLabel(mins);

    // Deterministic realism: on day 0 (Today), morning through 2:20 PM is past/filled,
    // leaving 2:40 PM / 3:00 PM onward with realistic busy gaps.
    let available = true;
    if (dayIndex === 0) {
      if (mins < 14 * 60 + 40) {
        available = false;
      } else if (mins === 14 * 60 + 40 && barberId !== 'dre' && barberId !== 'first-free') {
        available = false;
      } else if ((mins / 20 + barberSeed) % 5 === 0) {
        available = false;
      }
    } else {
      if ((mins / 20 + dayIndex * 3 + barberSeed) % 4 === 0) {
        available = false;
      }
    }

    // Check against already confirmed bookings
    if (
      available &&
      isoDate &&
      bookedSlots.some(
        (b) =>
          b.dateIso === isoDate &&
          b.timeLabel === label &&
          (barberId === 'first-free' || b.barberId === barberId),
      )
    ) {
      available = false;
    }

    slots.push({
      label,
      minutesFromMidnight: mins,
      available,
    });
  }
  return slots;
}

export function getNextAvailableChairLabel(
  bookedSlots: Array<{ dateIso: string; barberId: string; timeLabel: string }> = [],
  baseDate: Date = new Date(),
): string {
  const todayIso = formatIsoDate(baseDate);
  const slots = generateTimeSlotsForDay(0, 'first-free', bookedSlots, todayIso);
  const firstOpen = slots.find((s) => s.available);
  return firstOpen ? firstOpen.label : 'TOMORROW 9:00 AM';
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function validateBookingForm(input: BookingFormInput): BookingValidationResult {
  const errors: BookingValidationResult['errors'] = {};
  const trimmedName = input.name.trim();
  const phoneDigits = input.phone.replace(/\D/g, '');
  const cardDigits = input.cardNumber.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.name = 'Enter your name so your barber knows who is in the chair.';
  }
  if (phoneDigits.length < 10) {
    errors.phone = 'Enter a 10-digit mobile number for the reminder text.';
  }
  if (cardDigits.length < 16) {
    errors.cardNumber = 'Enter a 16-digit card number for the $10 refundable deposit.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateICSContent(booking: ConfirmedBooking): string {
  const cleanDate = booking.dateIso.replace(/-/g, '');
  const match = booking.timeLabel.match(/^(\d{1,2}):(\d{2})\s(AM|PM)$/);
  let hours = 15;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]) % 12;
    if (match[3] === 'PM') hours += 12;
    minutes = Number(match[2]);
  }
  const startMinutes = hours * 60 + minutes;
  const endMinutes = startMinutes + booking.durationMin;
  const fmtTime = (totalMins: number) =>
    `${String(Math.floor(totalMins / 60)).padStart(2, '0')}${String(totalMins % 60).padStart(2, '0')}00`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HARD PART//Williamsburg Barbershop//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@hardpart.brooklyn`,
    `DTSTART:${cleanDate}T${fmtTime(startMinutes)}`,
    `DTEND:${cleanDate}T${fmtTime(endMinutes)}`,
    `SUMMARY:HARD PART — ${booking.serviceName} with ${booking.barberName}`,
    'LOCATION:Bedford Ave & N 7th St, Williamsburg, Brooklyn, NY 11249',
    `DESCRIPTION:$10 deposit paid. Remaining $${Math.max(0, booking.price - DEPOSIT_AMOUNT)} due at the chair.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
