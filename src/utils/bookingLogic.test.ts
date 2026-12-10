import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingSummary,
  computeFollowUpDate,
  formatCardNumber,
  generateICSContent,
  generateTimeSlotsForDay,
  generateUpcomingDays,
  getNextAvailableChairLabel,
  validateBookingForm,
} from './bookingLogic';

test('calculateBookingSummary deducts $10 deposit cleanly', () => {
  assert.deepEqual(calculateBookingSummary(55), {
    total: 55,
    deposit: 10,
    remainingAtChair: 45,
  });
  assert.deepEqual(calculateBookingSummary(25), {
    total: 25,
    deposit: 10,
    remainingAtChair: 15,
  });
  assert.deepEqual(calculateBookingSummary(8), {
    total: 8,
    deposit: 8,
    remainingAtChair: 0,
  });
});

test('generateUpcomingDays starts on TODAY and builds 7 consecutive days', () => {
  const days = generateUpcomingDays(new Date(2026, 9, 27)); // Oct 27, 2026
  assert.equal(days.length, 7);
  assert.equal(days[0].weekdayShort, 'TODAY');
  assert.equal(days[0].dayNumber, 27);
  assert.equal(days[0].isoDate, '2026-10-27');
  assert.equal(days[1].dayNumber, 28);
  assert.equal(days[5].dayNumber, 1); // Nov 1
});

test('computeFollowUpDate returns exact date 3 weeks ahead', () => {
  const followUp = computeFollowUpDate('2026-10-27', 3);
  assert.equal(followUp.isoDate, '2026-11-17');
  assert.equal(followUp.shortLabel, 'Nov 17');
  assert.equal(followUp.fullLabel, 'Tuesday, November 17');
});

test('generateTimeSlotsForDay marks already-booked slots unavailable and shifts next free chair', () => {
  const today = new Date(2026, 9, 27);
  const initialNext = getNextAvailableChairLabel([], today);
  assert.equal(initialNext, '2:40 PM');

  const afterBookingNext = getNextAvailableChairLabel(
    [{ dateIso: '2026-10-27', barberId: 'dre', timeLabel: '2:40 PM' }],
    today,
  );
  assert.notEqual(afterBookingNext, '2:40 PM');

  const slots = generateTimeSlotsForDay(
    0,
    'dre',
    [{ dateIso: '2026-10-27', barberId: 'dre', timeLabel: '3:00 PM' }],
    '2026-10-27',
  );
  const slot3pm = slots.find((s) => s.label === '3:00 PM');
  assert.equal(slot3pm?.available, false);
});

test('validateBookingForm rejects incomplete fields and accepts valid entries', () => {
  const emptyCheck = validateBookingForm({ name: '', phone: '123', cardNumber: '4242' });
  assert.equal(emptyCheck.valid, false);
  assert.ok(emptyCheck.errors.name);
  assert.ok(emptyCheck.errors.phone);
  assert.ok(emptyCheck.errors.cardNumber);

  const validCheck = validateBookingForm({
    name: 'Marcus Reed',
    phone: '(718) 555-0142',
    cardNumber: formatCardNumber('4242424242424242'),
  });
  assert.equal(validCheck.valid, true);
  assert.deepEqual(validCheck.errors, {});
});

test('generateICSContent emits valid VEVENT calendar file', () => {
  const ics = generateICSContent({
    id: 'bk-101',
    serviceId: 'skin-fade',
    serviceName: 'Skin fade',
    durationMin: 45,
    price: 55,
    barberId: 'dre',
    barberName: 'Dre',
    dateIso: '2026-10-27',
    dateLabel: 'Tuesday, October 27',
    timeLabel: '3:00 PM',
    customerName: 'Marcus Reed',
    customerPhone: '(718) 555-0142',
    followUpDateLabel: 'Tuesday, November 17',
    followUpHeld: false,
    createdAt: '2026-10-27T12:00:00.000Z',
  });
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20261027T150000/);
  assert.match(ics, /DTEND:20261027T154500/);
  assert.match(ics, /Skin fade with Dre/);
});
