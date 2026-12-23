import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RULES, parseDate, addDays, nightsBetween, seasonOf, isWeekendNight, nightlyRateCents,
  quote, staysOverlap, isRoomFree, takenRoomIds, validateRequest, makeLocator,
  seededRandom, demoOccupancy,
} from '../js/booking.js';
import { ROOM_TYPES, ROOM_LEVELS, LEVELS, ZONES, PLAN, roomsOnLevel, allRooms, findRoom, roomFeatures } from '../js/hotel-data.js';

const TODAY = '2027-01-10';
const valid = (over = {}) => ({
  roomId: '202', checkIn: '2027-02-01', checkOut: '2027-02-04', guests: 2,
  name: 'Ana Demo', email: 'ana@example.com', ...over,
});

// ---- hotel data ----

test('each room level has 9 rooms with unique ids', () => {
  for (const level of ROOM_LEVELS) {
    const rooms = roomsOnLevel(level);
    assert.equal(rooms.length, 9);
    assert.equal(new Set(rooms.map((r) => r.id)).size, 9);
    assert.ok(rooms.every((r) => r.id.startsWith(String(level))));
  }
  assert.equal(allRooms().length, 9 * ROOM_LEVELS.length);
});

test('common levels have no rooms', () => {
  assert.deepEqual(roomsOnLevel(0), []);
  assert.equal(roomsOnLevel(1).length, 9);
  assert.deepEqual(roomsOnLevel(6), []);
});

test('every room type sits only on the floors and side it is meant for', () => {
  for (const room of allRooms()) {
    const type = ROOM_TYPES[room.type];
    assert.ok(type.levels.includes(room.level), `${room.id} (${room.type}) on level ${room.level}`);
    assert.ok(type.sides.includes(room.side), `${room.id} (${room.type}) on the ${room.side} side`);
  }
});

test('doubles, whose terrace shows the sea, are always on the sea side; floors differ', () => {
  const doubles = allRooms().filter((r) => ROOM_TYPES[r.type].features.includes('seaView'));
  assert.ok(doubles.length > 0 && doubles.every((r) => r.side === 'sea'));
  for (const id of Object.keys(ROOM_TYPES)) assert.ok(allRooms().some((r) => r.type === id), `no ${id} in the hotel`);
  const signature = (level) => roomsOnLevel(level).map((r) => r.type).join();
  assert.equal(new Set(ROOM_LEVELS.map(signature)).size, ROOM_LEVELS.length);
});

test('junior suites are the two large garden-side corners of the top room level', () => {
  const suites = allRooms().filter((r) => r.type === 'suite');
  assert.deepEqual(suites.map((r) => r.id), ['506', '509']);
  assert.ok(suites.every((r) => r.rect.w > 18));
  assert.ok(roomFeatures(suites[0]).includes('topFloor'));
});

test('the double lists what its walkthrough shows, and no desk', () => {
  assert.deepEqual(ROOM_TYPES.standard.features, ['seaView', 'bedsTogether', 'terrace', 'twoArmchairs', 'smartTv', 'ensuiteBath']);
});

test('one accessible room per level, next to the lift', () => {
  for (const level of ROOM_LEVELS) {
    const acc = roomsOnLevel(level).filter((r) => r.accessible);
    assert.equal(acc.length, 1);
    assert.ok(roomFeatures(acc[0]).includes('accessible'));
  }
});

test('plan rectangles stay inside the plan and never overlap', () => {
  const rooms = roomsOnLevel(2);
  const boxes = [...rooms.map((r) => r.rect), PLAN.core];
  for (const b of boxes) {
    assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= PLAN.width && b.y + b.h <= PLAN.height);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]; const b = boxes[j];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `boxes ${i} and ${j} overlap`);
    }
  }
});

test('every zone sits on a common level that lists it', () => {
  for (const zone of Object.values(ZONES)) {
    const level = LEVELS.find((l) => l.level === zone.level);
    assert.equal(level.kind, 'common');
    assert.ok(level.zones.includes(zone.id));
    assert.match(zone.hours, /^(24 h|\d{2}:\d{2}–\d{2}:\d{2})$/);
  }
});

test('findRoom accepts numbers and rejects unknown ids', () => {
  assert.equal(findRoom(203).id, '203');
  assert.equal(findRoom('999'), null);
  assert.equal(findRoom('601'), null);
});

// ---- dates ----

test('parseDate rejects malformed and impossible dates', () => {
  assert.equal(parseDate('2027-02-30'), null);
  assert.equal(parseDate('2027-2-3'), null);
  assert.equal(parseDate('03/02/2027'), null);
  assert.equal(parseDate(null), null);
  assert.equal(typeof parseDate('2028-02-29'), 'number');
});

test('nights are counted across month ends and daylight-saving changes', () => {
  assert.equal(nightsBetween('2027-01-30', '2027-02-02'), 3);
  assert.equal(nightsBetween('2027-03-27', '2027-03-29'), 2); // DST starts 28 March in Spain
  assert.equal(nightsBetween('2027-10-30', '2027-11-01'), 2);
  assert.equal(nightsBetween('2027-02-02', '2027-02-02'), 0);
  assert.equal(addDays('2027-12-31', 1), '2028-01-01');
});

test('seasons change on the documented days', () => {
  assert.equal(seasonOf('2027-06-14'), 'mid');
  assert.equal(seasonOf('2027-06-15'), 'high');
  assert.equal(seasonOf('2027-09-15'), 'high');
  assert.equal(seasonOf('2027-09-16'), 'mid');
  assert.equal(seasonOf('2027-03-31'), 'low');
  assert.equal(seasonOf('2027-04-01'), 'mid');
  assert.equal(seasonOf('2027-11-01'), 'low');
});

test('weekend nights are Friday and Saturday', () => {
  assert.equal(isWeekendNight('2027-02-05'), true); // Friday
  assert.equal(isWeekendNight('2027-02-06'), true);
  assert.equal(isWeekendNight('2027-02-07'), false); // Sunday
});

// ---- price ----

test('base rate applies on a low-season weekday on the first room level', () => {
  assert.equal(nightlyRateCents(findRoom('101'), '2027-02-02'), ROOM_TYPES.standard.baseCents);
});

test('season, weekend and floor raise the rate', () => {
  const room = findRoom('202');
  const low = nightlyRateCents(room, '2027-02-02');
  assert.ok(nightlyRateCents(room, '2027-07-06') > low);
  assert.ok(nightlyRateCents(room, '2027-02-05') > low);
  assert.ok(nightlyRateCents(findRoom('502'), '2027-02-02') > low);
  assert.equal(nightlyRateCents(room, '2027-07-06') % 100, 0);
});

test('quote adds every night, breakfast and shows the VAT share', () => {
  const q = quote({ roomId: '101', checkIn: '2027-02-01', checkOut: '2027-02-04', guests: 2, breakfast: true });
  assert.equal(q.nights, 3);
  assert.equal(q.perNight.length, 3);
  assert.equal(q.roomCents, 3 * 9500);
  assert.equal(q.breakfastCents, RULES.breakfastCents * 2 * 3);
  assert.equal(q.totalCents, q.roomCents + q.breakfastCents);
  assert.equal(q.vatCents, Math.round(q.totalCents - q.totalCents / 1.1));
});

test('quote refuses an impossible stay', () => {
  assert.throws(() => quote({ roomId: '206', checkIn: '2027-02-04', checkOut: '2027-02-01', guests: 2 }), RangeError);
  assert.throws(() => quote({ roomId: '999', checkIn: '2027-02-01', checkOut: '2027-02-04', guests: 2 }), RangeError);
});

// ---- availability ----

test('stays overlap only when they share a night', () => {
  const a = { checkIn: '2027-02-01', checkOut: '2027-02-04' };
  assert.equal(staysOverlap(a, { checkIn: '2027-02-04', checkOut: '2027-02-06' }), false);
  assert.equal(staysOverlap(a, { checkIn: '2027-01-28', checkOut: '2027-02-01' }), false);
  assert.equal(staysOverlap(a, { checkIn: '2027-02-03', checkOut: '2027-02-05' }), true);
  assert.equal(staysOverlap(a, { checkIn: '2027-01-20', checkOut: '2027-02-20' }), true);
});

test('a booking blocks only its own room', () => {
  const bookings = [{ roomId: '202', checkIn: '2027-02-02', checkOut: '2027-02-05' }];
  assert.equal(isRoomFree('202', '2027-02-01', '2027-02-04', bookings), false);
  assert.equal(isRoomFree(203, '2027-02-01', '2027-02-04', bookings), true);
  assert.equal(isRoomFree('202', '2027-02-05', '2027-02-07', bookings), true);
  assert.deepEqual([...takenRoomIds('2027-02-01', '2027-02-04', bookings)], ['202']);
});

// ---- validation ----

test('a correct request has no errors', () => {
  assert.deepEqual(validateRequest(valid(), { today: TODAY }), []);
});

test('date errors are reported', () => {
  const check = (over) => validateRequest(valid(over), { today: TODAY });
  assert.deepEqual(check({ checkIn: '2027-01-09', checkOut: '2027-01-12' }), ['checkIn.past']);
  assert.deepEqual(check({ checkOut: '2027-02-01' }), ['checkOut.beforeCheckIn']);
  assert.deepEqual(check({ checkOut: '2027-03-10' }), ['stay.tooLong']);
  assert.deepEqual(check({ checkIn: '2028-02-01', checkOut: '2028-02-03' }), ['checkIn.tooFar']);
  assert.deepEqual(check({ checkIn: 'mañana' }), ['checkIn.invalid']);
});

test('check-in today is allowed', () => {
  assert.deepEqual(validateRequest(valid({ checkIn: TODAY, checkOut: '2027-01-11' }), { today: TODAY }), []);
});

test('a taken room cannot be booked again', () => {
  const bookings = [{ roomId: '202', checkIn: '2027-02-03', checkOut: '2027-02-06' }];
  assert.deepEqual(validateRequest(valid(), { today: TODAY, bookings }), ['room.taken']);
});

test('guests must fit the room', () => {
  const check = (over) => validateRequest(valid(over), { today: TODAY });
  assert.deepEqual(check({ guests: 3 }), ['guests.overCapacity']); // room 202 is a double: sleeps 2
  assert.deepEqual(check({ guests: 0 }), ['guests.invalid']);
  assert.deepEqual(check({ guests: 1.5 }), ['guests.invalid']);
  assert.deepEqual(check({ roomId: '506', guests: 2 }), []); // the junior suite sleeps 2
  assert.deepEqual(check({ roomId: '506', guests: 3 }), ['guests.overCapacity']);
});

test('name, email and room are checked', () => {
  const check = (over) => validateRequest(valid(over), { today: TODAY });
  assert.deepEqual(check({ name: ' ' }), ['name.invalid']);
  assert.deepEqual(check({ name: 'x'.repeat(81) }), ['name.invalid']);
  assert.deepEqual(check({ email: 'ana@example' }), ['email.invalid']);
  assert.deepEqual(check({ email: undefined }), ['email.invalid']);
  assert.deepEqual(check({ roomId: '999' }), ['room.unknown']);
});

// ---- locator and demo occupancy ----

test('locator has the expected shape and no look-alike characters', () => {
  let i = 0;
  const loc = makeLocator((n) => (i++ * 7) % n);
  assert.match(loc, /^SAL-[A-HJKMNP-Z2-9]{6}$/);
});

test('seeded random is repeatable and stays in [0, 1)', () => {
  const a = seededRandom(7); const b = seededRandom(7);
  for (let i = 0; i < 50; i++) {
    const v = a();
    assert.equal(v, b());
    assert.ok(v >= 0 && v < 1);
  }
});

test('demo occupancy is deterministic, valid and never double-books a room', () => {
  const one = demoOccupancy('2027-01-10');
  assert.deepEqual(one, demoOccupancy('2027-01-10'));
  assert.ok(one.length > 100);
  const byRoom = new Map();
  for (const b of one) {
    assert.ok(findRoom(b.roomId));
    assert.ok(nightsBetween(b.checkIn, b.checkOut) >= 1);
    const list = byRoom.get(b.roomId) ?? [];
    assert.ok(!list.some((other) => staysOverlap(other, b)));
    list.push(b);
    byRoom.set(b.roomId, list);
  }
});

test('demo occupancy leaves free rooms on any night', () => {
  const bookings = demoOccupancy('2027-01-10');
  for (let d = 0; d < 60; d += 7) {
    const taken = takenRoomIds(addDays('2027-01-10', d), addDays('2027-01-10', d + 2), bookings);
    assert.ok(taken.size < allRooms().length);
  }
});
