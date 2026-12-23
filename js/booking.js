// Booking rules for the demo: dates, price, availability and validation.
// Pure functions (no DOM, no storage) so they are unit-tested with node --test.
// Dates are 'YYYY-MM-DD' strings handled in UTC, so daylight saving never shifts a night.

import { ROOM_TYPES, ROOM_LEVELS, allRooms, findRoom } from './hotel-data.js';

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const RULES = Object.freeze({
  maxNights: 30,
  maxAdvanceDays: 365,
  weekendSurcharge: 0.10, // Friday and Saturday nights
  floorSurcharge: 0.02, // per level above the first room level
  breakfastCents: 1400, // per guest and night
  vatRate: 0.10, // already included in prices; shown as a breakdown
});

/** Parses a strict ISO date into a UTC timestamp, or returns null if it is not a real date. */
export function parseDate(iso) {
  if (typeof iso !== 'string' || !ISO_DATE.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
  return t;
}

export function formatDate(t) {
  return new Date(t).toISOString().slice(0, 10);
}

export function addDays(iso, days) {
  return formatDate(parseDate(iso) + days * DAY_MS);
}

/** Number of nights between check-in and check-out (0 or negative when not a valid stay). */
export function nightsBetween(checkIn, checkOut) {
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
  if (a === null || b === null) return 0;
  return Math.round((b - a) / DAY_MS);
}

/** Season of one night: high (15 Jun–15 Sep), mid (Apr–14 Jun, 16 Sep–Oct), low (rest). */
export function seasonOf(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const md = m * 100 + d;
  if (md >= 615 && md <= 915) return 'high';
  if ((md >= 401 && md < 615) || (md > 915 && md <= 1031)) return 'mid';
  return 'low';
}

const SEASON_FACTOR = { low: 1, mid: 1.15, high: 1.4 };

export function isWeekendNight(iso) {
  const dow = new Date(parseDate(iso)).getUTCDay();
  return dow === 5 || dow === 6;
}

/** Price of one night for a room, in cents, rounded to the euro. */
export function nightlyRateCents(room, iso) {
  const type = ROOM_TYPES[room.type];
  let rate = type.baseCents * SEASON_FACTOR[seasonOf(iso)];
  if (isWeekendNight(iso)) rate *= 1 + RULES.weekendSurcharge;
  rate *= 1 + RULES.floorSurcharge * (room.level - ROOM_LEVELS[0]);
  return Math.round(rate / 100) * 100;
}

/**
 * Full quote for a stay. Returns { nights, perNight[], roomCents, breakfastCents, totalCents, vatCents }.
 * Throws if the request is not valid: call validateRequest first.
 */
export function quote({ roomId, checkIn, checkOut, guests, breakfast = false }) {
  const room = findRoom(roomId);
  const nights = nightsBetween(checkIn, checkOut);
  if (!room || nights < 1) throw new RangeError('invalid stay');
  const perNight = [];
  for (let i = 0; i < nights; i++) {
    const date = addDays(checkIn, i);
    perNight.push({ date, season: seasonOf(date), cents: nightlyRateCents(room, date) });
  }
  const roomCents = perNight.reduce((sum, n) => sum + n.cents, 0);
  const breakfastCents = breakfast ? RULES.breakfastCents * guests * nights : 0;
  const totalCents = roomCents + breakfastCents;
  const vatCents = Math.round(totalCents - totalCents / (1 + RULES.vatRate));
  return { nights, perNight, roomCents, breakfastCents, totalCents, vatCents };
}

/** Two stays overlap when they share at least one night. Check-out day is free for a new check-in. */
export function staysOverlap(a, b) {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

export function isRoomFree(roomId, checkIn, checkOut, bookings) {
  const wanted = { checkIn, checkOut };
  return !bookings.some((b) => b.roomId === String(roomId) && staysOverlap(b, wanted));
}

/** Ids of the rooms already taken for a stay. */
export function takenRoomIds(checkIn, checkOut, bookings) {
  const wanted = { checkIn, checkOut };
  return new Set(bookings.filter((b) => staysOverlap(b, wanted)).map((b) => b.roomId));
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates a booking request. Returns a list of error codes (empty when it is valid).
 * `today` is an ISO date, passed in so the rule is testable.
 */
export function validateRequest(req, { today, bookings = [] }) {
  const errors = [];
  const room = findRoom(req.roomId);
  if (!room) errors.push('room.unknown');

  const inT = parseDate(req.checkIn);
  const outT = parseDate(req.checkOut);
  if (inT === null) errors.push('checkIn.invalid');
  if (outT === null) errors.push('checkOut.invalid');
  if (inT !== null && outT !== null) {
    const nights = nightsBetween(req.checkIn, req.checkOut);
    if (req.checkIn < today) errors.push('checkIn.past');
    else if (nightsBetween(today, req.checkIn) > RULES.maxAdvanceDays) errors.push('checkIn.tooFar');
    if (nights < 1) errors.push('checkOut.beforeCheckIn');
    else if (nights > RULES.maxNights) errors.push('stay.tooLong');
    else if (room && !isRoomFree(room.id, req.checkIn, req.checkOut, bookings)) errors.push('room.taken');
  }

  const guests = Number(req.guests);
  if (!Number.isInteger(guests) || guests < 1) errors.push('guests.invalid');
  else if (room && guests > ROOM_TYPES[room.type].capacity) errors.push('guests.overCapacity');

  const name = typeof req.name === 'string' ? req.name.trim() : '';
  if (name.length < 2 || name.length > 80) errors.push('name.invalid');
  const email = typeof req.email === 'string' ? req.email.trim() : '';
  if (email.length > 120 || !EMAIL.test(email)) errors.push('email.invalid');
  return errors;
}

// Locator alphabet without look-alike characters (no 0/O, 1/I/L).
const LOCATOR_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Booking reference such as SAL-7K3QXD. `randomInt(n)` returns an integer in [0, n). */
export function makeLocator(randomInt) {
  let code = '';
  for (let i = 0; i < 6; i++) code += LOCATOR_CHARS[randomInt(LOCATOR_CHARS.length)];
  return `SAL-${code}`;
}

/** Small deterministic generator (mulberry32) for the demo occupancy. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Invented bookings so the hotel looks lived-in: for each room, stays of 1–6 nights
 * separated by gaps, over the next `days` days. Same seed and start date, same result.
 */
export function demoOccupancy(startIso, { days = 120, seed = 2026 } = {}) {
  const rand = seededRandom(seed);
  const bookings = [];
  for (const room of allRooms()) {
    let offset = Math.floor(rand() * 6);
    while (offset < days) {
      const nights = 1 + Math.floor(rand() * 6);
      bookings.push({
        roomId: room.id,
        checkIn: addDays(startIso, offset),
        checkOut: addDays(startIso, offset + nights),
        demo: true,
      });
      offset += nights + Math.floor(rand() * 9);
    }
  }
  return bookings;
}
