// Hotel Salnera — fictional hotel. Every figure here is demo data.
// Pure data + helpers: no DOM, so it can be unit-tested with node --test.

export const HOTEL = Object.freeze({
  name: 'Hotel Salnera',
  checkInFrom: '15:00',
  checkOutUntil: '12:00',
  currency: 'EUR',
  // Real place where the facade photo was taken (the hotel itself is fictional).
  place: Object.freeze({ lat: 27.7715935, lon: -15.5403144, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=27.7715935,-15.5403144' }),
});

/**
 * Room types. Prices are in euro cents per night (low season, VAT included).
 * The ids are internal and never change (saved bookings and plans rely on them); the name
 * people see is in i18n.js: twin is "Estándar", superior is "Sénior", suite is "Suite Júnior".
 * Features only list what the 3D walkthrough of that type actually shows.
 * `levels` and `sides` say where the type can be: the double has a terrace facing the sea,
 * so it is always on the sea side.
 */
export const ROOM_TYPES = Object.freeze({
  standard: {
    id: 'standard', size: 24, capacity: 2,
    levels: [1, 2, 3, 4, 5], sides: ['sea'],
    baseCents: 9500, tour: 'room-standard',
    features: ['seaView', 'bedsTogether', 'terrace', 'twoArmchairs', 'smartTv', 'ensuiteBath'],
  },
  twin: {
    id: 'twin', size: 24, capacity: 2,
    levels: [1, 2, 3, 4, 5], sides: ['garden'],
    baseCents: 8500, tour: 'room-twin',
    features: ['poolView', 'stripedAlcove', 'terrace', 'twoArmchairs', 'wardrobe', 'ensuiteBath'],
  },
  superior: {
    id: 'superior', size: 30, capacity: 2,
    levels: [2, 3, 4, 5], sides: ['sea'],
    baseCents: 13500, tour: 'room-superior',
    features: ['seaView', 'angledWindow', 'terrace', 'stripedPanel', 'ensuiteBath'],
  },
  suite: {
    id: 'suite', size: 42, capacity: 2,
    levels: [5], sides: ['garden'],
    baseCents: 19000, tour: 'room-suite',
    features: ['lounge', 'bedsTogether', 'longTerrace', 'twoArmchairs', 'ensuiteBath'],
  },
});

/** Levels of the building, bottom to top. `kind` decides what a click opens. */
export const LEVELS = Object.freeze([
  { level: 0, kind: 'common', zones: ['lobby', 'restaurant', 'pool', 'gym', 'spa'] },
  { level: 1, kind: 'rooms' },
  { level: 2, kind: 'rooms' },
  { level: 3, kind: 'rooms' },
  { level: 4, kind: 'rooms' },
  { level: 5, kind: 'rooms' },
]);

// Every zone has a walkthrough (`tour`). A zone without that id would only be listed.
export const ZONES = Object.freeze({
  lobby: { id: 'lobby', level: 0, tour: 'zone-lobby', hours: '24 h' },
  restaurant: { id: 'restaurant', level: 0, tour: 'zone-restaurant', hours: '07:30–23:00' },
  pool: { id: 'pool', level: 0, tour: 'zone-pool', hours: '09:00–20:00' },
  gym: { id: 'gym', level: 0, tour: 'zone-gym', hours: '07:00–22:00' },
  spa: { id: 'spa', level: 0, tour: 'zone-spa', hours: '10:00–21:00' },
});

export const ROOM_LEVELS = LEVELS.filter((l) => l.kind === 'rooms').map((l) => l.level);
const TOP_ROOM_LEVEL = Math.max(...ROOM_LEVELS);

// Floor plan grid: a corridor runs east–west. Sea side is south (bottom of the plan).
// Units are abstract (the SVG scales them). Corner rooms are wider.
const SEA_SLOTS = [
  { pos: 1, x: 0, w: 26, corner: true },
  { pos: 2, x: 26, w: 16 },
  { pos: 3, x: 42, w: 16 },
  { pos: 4, x: 58, w: 16 },
  { pos: 5, x: 74, w: 26, corner: true },
];
const GARDEN_SLOTS = [
  { pos: 6, x: 0, w: 18 },
  { pos: 7, x: 18, w: 18 },
  // x 36–64 is the lift lobby and stairs
  { pos: 8, x: 64, w: 18 },
  { pos: 9, x: 82, w: 18 },
];
// On the top level the two outer garden rooms are larger suites.
const TOP_GARDEN_SLOTS = [
  { pos: 6, x: 0, w: 26, corner: true },
  { pos: 7, x: 26, w: 10 },
  { pos: 8, x: 64, w: 10 },
  { pos: 9, x: 74, w: 26, corner: true },
];
export const PLAN = Object.freeze({
  width: 100, height: 60,
  garden: { y: 0, h: 22 }, corridor: { y: 22, h: 10 }, sea: { y: 32, h: 28 },
  core: { x: 36, y: 0, w: 28, h: 22 },
});

// Type of every room, by level: sea side (pos 1–5, west to east), garden side (pos 6–9).
// Doubles only on the sea side (that is what their terrace shows), "Estándar" on the garden side,
// "Sénior" from level 2 up and the two junior suites in the wide corners of the top floor.
const row = (type, n) => Array(n).fill(type);
const LAYOUT = {
  1: { sea: row('standard', 5), garden: row('twin', 4) },
  2: { sea: ['superior', 'standard', 'standard', 'standard', 'superior'], garden: row('twin', 4) },
  3: { sea: ['standard', 'superior', 'superior', 'superior', 'standard'], garden: row('twin', 4) },
  4: { sea: row('superior', 5), garden: row('twin', 4) },
  5: { sea: row('superior', 5), garden: ['suite', 'twin', 'twin', 'suite'] },
};

/** Rooms of one level, with their plan rectangle and type. */
export function roomsOnLevel(level) {
  if (!ROOM_LEVELS.includes(level)) return [];
  const rooms = [];
  SEA_SLOTS.forEach((s, i) => rooms.push(makeRoom(level, s, LAYOUT[level].sea[i], PLAN.sea)));
  (level === TOP_ROOM_LEVEL ? TOP_GARDEN_SLOTS : GARDEN_SLOTS).forEach((s, i) => {
    const room = makeRoom(level, s, LAYOUT[level].garden[i], PLAN.garden);
    if (s.pos === 7) room.accessible = true; // next to the lift
    rooms.push(room);
  });
  return rooms;
}

/** Lowest level that has a room of this type (where "see it on the plan" should open). */
export function firstLevelOf(typeId) {
  return ROOM_LEVELS.find((level) => roomsOnLevel(level).some((r) => r.type === typeId)) ?? ROOM_LEVELS[0];
}

function makeRoom(level, slot, type, band) {
  return {
    id: String(level * 100 + slot.pos),
    level, type, accessible: false,
    side: band === PLAN.sea ? 'sea' : 'garden',
    rect: { x: slot.x, y: band.y, w: slot.w, h: band.h },
  };
}

export function allRooms() {
  return ROOM_LEVELS.flatMap(roomsOnLevel);
}

export function findRoom(id) {
  return allRooms().find((r) => r.id === String(id)) ?? null;
}

/** Feature keys shown on hover: the type's features plus per-room extras. */
export function roomFeatures(room) {
  const list = [...ROOM_TYPES[room.type].features];
  if (room.accessible) list.push('accessible');
  if (room.level === TOP_ROOM_LEVEL) list.push('topFloor');
  return list;
}
