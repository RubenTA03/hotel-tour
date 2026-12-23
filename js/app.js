// Hotel Salnera — page behaviour. Rules live in booking.js / hotel-data.js / tours.js
// (unit-tested); this file only connects them to the page.
import { HOTEL, ROOM_TYPES, LEVELS, ZONES, ROOM_LEVELS, PLAN, roomsOnLevel, findRoom, roomFeatures, firstLevelOf } from './hotel-data.js';
import { RULES, parseDate, addDays, nightsBetween, quote, takenRoomIds, validateRequest, makeLocator, demoOccupancy, isWeekendNight } from './booking.js';
import { TOURS } from './tours.js';
import { STRINGS, translate } from './i18n.js';
import { WalkView, stopAt, stopBeyond, frameUrl } from './walk.js';

const $ = (id) => document.getElementById(id);
const SVG_NS = 'http://www.w3.org/2000/svg';
const STORE_KEY = 'salnera.bookings.v1';
const LANG_KEY = 'salnera.lang';
const canHover = window.matchMedia('(hover: hover)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Phones and data-saver connections get the light version of the tours (half of the frames). */
const wantsLight = () => window.matchMedia('(max-width: 760px), (max-height: 480px)').matches || navigator.connection?.saveData === true;

/** Builds an element. Text always goes in as plain text, never as markup. */
function h(tag, props = {}, ...children) {
  const svg = ['svg', 'g', 'rect', 'text', 'path', 'pattern', 'defs', 'circle', 'line', 'tspan'].includes(tag);
  const node = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.setAttribute('class', value);
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child !== null && child !== undefined && child !== false) node.append(child);
  }
  return node;
}

// ---------- state ----------
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const TODAY = todayIso();
const state = {
  lang: 'es',
  checkIn: addDays(TODAY, 1),
  checkOut: addDays(TODAY, 3),
  level: 1,
  roomId: null,
  mine: loadMine(),
};
const DEMO = demoOccupancy(`${TODAY.slice(0, 8)}01`, { days: 430 });

try {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved && STRINGS[saved]) state.lang = saved;
  else if (!navigator.language?.toLowerCase().startsWith('es')) state.lang = 'en';
} catch { /* storage blocked: keep default */ }

const t = (key, vars) => translate(state.lang, key, vars);
const list = (key) => key.split('.').reduce((node, part) => node[part], STRINGS[state.lang]);
const money = (cents) => new Intl.NumberFormat(state.lang === 'es' ? 'es-ES' : 'en-GB', {
  style: 'currency', currency: HOTEL.currency, minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2,
}).format(cents / 100);
const niceDate = (iso) => new Intl.DateTimeFormat(state.lang === 'es' ? 'es-ES' : 'en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
}).format(parseDate(iso));

/** Reads this browser's bookings, dropping anything that does not look like one. */
function loadMine() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((b) => b && typeof b.locator === 'string' && /^SAL-[A-Z0-9]{6}$/.test(b.locator)
      && findRoom(b.roomId) && parseDate(b.checkIn) !== null && parseDate(b.checkOut) !== null
      && nightsBetween(b.checkIn, b.checkOut) >= 1 && Number.isInteger(b.guests));
  } catch {
    return [];
  }
}
function saveMine() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.mine)); } catch { /* demo keeps working in memory */ }
}
const allBookings = () => [...DEMO, ...state.mine];
const datesOk = () => nightsBetween(state.checkIn, state.checkOut) >= 1;
function roomState(room) {
  if (!datesOk()) return 'free';
  if (takenRoomIds(state.checkIn, state.checkOut, state.mine).has(room.id)) return 'mine';
  return takenRoomIds(state.checkIn, state.checkOut, DEMO).has(room.id) ? 'taken' : 'free';
}
function stayPrice(room) {
  if (!datesOk() || nightsBetween(state.checkIn, state.checkOut) > RULES.maxNights) return null;
  return quote({ roomId: room.id, checkIn: state.checkIn, checkOut: state.checkOut, guests: 1 });
}

// ---------- static texts ----------
function applyTexts() {
  document.documentElement.lang = state.lang;
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]').content = t('meta.description');
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  $('langBtn').textContent = t('nav.langCode');
  $('langBtn').setAttribute('aria-label', t('nav.lang'));
  $('signText').textContent = t(canHover ? 'hero.signText' : 'hero.signTouch');
  $('facade').alt = state.lang === 'es'
    ? 'Edificio blanco del hotel, con cinco plantas de balcones, piscina y palmeras delante'
    : 'White hotel building with five floors of balconies, a pool and palm trees in front';
  $('rail').setAttribute('aria-label', t('hero.rail'));
}

function levelName(level) {
  return level === 0 ? t('level.ground') : t('level.floor', { n: level });
}
function levelSub(level) {
  if (level === 0) return t('level.groundSub');
  const rooms = roomsOnLevel(level);
  const free = rooms.filter((r) => roomState(r) === 'free').length;
  return t('level.floorSub', { free, total: rooms.length });
}

// ---------- hero: scroll zooms into the building ----------
const IMG_RATIO = 3840 / 2563;
const FOCUS = { x: 0.43, y: 0.351 }; // centre of the building in the photo
const BUILDING = { w: 0.2, h: 0.33 }; // its size as a fraction of the photo
const BAND_X = { left: 0.335, width: 0.189 };
const BAND_Y = { 5: [0.224, 0.269], 4: [0.269, 0.316], 3: [0.316, 0.362], 2: [0.362, 0.409], 1: [0.409, 0.452], 0: [0.452, 0.507] };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);

function buildHero() {
  const bands = $('bands');
  const rail = $('rail');
  bands.replaceChildren();
  rail.replaceChildren();
  for (const { level } of [...LEVELS].reverse()) {
    const [top, bottom] = BAND_Y[level];
    const band = h('button', { class: 'band', type: 'button', 'data-level': level, tabindex: -1, 'aria-hidden': 'true' });
    band.style.left = `${BAND_X.left * 100}%`;
    band.style.width = `${BAND_X.width * 100}%`;
    band.style.top = `${top * 100}%`;
    band.style.height = `${(bottom - top) * 100}%`;
    bands.append(band);
    rail.append(h('button', { type: 'button', 'data-level': level },
      h('b', { text: level === 0 ? t('level.short0') : String(level) }),
      h('div', {}, h('span', { text: levelName(level) }), h('small', { text: levelSub(level) }))));
  }
}
function highlight(level) {
  for (const node of document.querySelectorAll('.band, .rail button')) {
    node.classList.toggle('on', level !== null && Number(node.dataset.level) === level);
  }
}
function showTip(level, event) {
  const tip = $('tip');
  if (level === null || !canHover) { tip.classList.remove('show'); return; }
  tip.replaceChildren(h('b', { text: levelName(level) }), levelSub(level));
  const box = $('hero').querySelector('.hero-sticky').getBoundingClientRect();
  tip.style.transform = `translate(${event.clientX - box.left + 18}px, ${event.clientY - box.top + 14}px)`;
  tip.classList.add('show');
}
function wireHero() {
  const levelOf = (target) => {
    const node = target.closest('[data-level]');
    return node ? Number(node.dataset.level) : null;
  };
  for (const box of [$('bands'), $('rail')]) {
    box.addEventListener('click', (e) => { const level = levelOf(e.target); if (level !== null) openSheet(level); });
    box.addEventListener('pointermove', (e) => { const level = levelOf(e.target); highlight(level); if (box.id === 'bands') showTip(level, e); });
    box.addEventListener('pointerleave', () => { highlight(null); showTip(null); });
    box.addEventListener('focusin', (e) => highlight(levelOf(e.target)));
    box.addEventListener('focusout', () => highlight(null));
  }
}
function layoutHero() {
  const hero = $('hero');
  const stage = $('stage');
  const vw = window.innerWidth;
  const vh = hero.querySelector('.hero-sticky').clientHeight;
  const width = Math.max(vw, vh * IMG_RATIO);
  const height = width / IMG_RATIO;
  const left = (vw - width) / 2;
  const top = (vh - height) / 2;
  const progress = clamp01(window.scrollY / Math.max(1, hero.offsetHeight - vh));
  const z = reducedMotion ? (progress > 0.05 ? 1 : 0) : ease(clamp01(progress / 0.75));
  const maxScale = Math.max(1, Math.min((0.74 * vh) / (BUILDING.h * height), (0.9 * vw) / (BUILDING.w * width)));
  const scale = 1 + (maxScale - 1) * z;
  const fx = FOCUS.x * width;
  const fy = FOCUS.y * height;
  const restX = vw > 900 ? vw * 0.44 : vw / 2; // leaves room for the floor list on the right
  const targetX = (left + fx) + (restX - (left + fx)) * z;
  const targetY = (top + fy) + (vh * 0.52 - (top + fy)) * z;
  stage.style.width = `${width}px`;
  stage.style.height = `${height}px`;
  stage.style.transform = `translate(${targetX - scale * fx}px, ${targetY - scale * fy}px) scale(${scale})`;
  $('heroCopy').style.opacity = String(1 - clamp01(progress / 0.3));
  $('heroCopy').style.visibility = progress > 0.3 ? 'hidden' : 'visible';
  hero.classList.toggle('ready', progress > 0.7);
  $('topbar').classList.toggle('solid', window.scrollY > hero.offsetHeight - 70);
  if (z > 0.5 && !$('facade').dataset.hd) { // sharper photo once the camera is close
    $('facade').dataset.hd = '1';
    const hd = new Image();
    hd.onload = () => { $('facade').src = hd.src; };
    hd.src = 'assets/img/facade.jpg';
  }
}
function goToBuilding() {
  const hero = $('hero');
  window.scrollTo({ top: hero.offsetTop + (hero.offsetHeight - window.innerHeight) * 0.86, behavior: reducedMotion ? 'auto' : 'smooth' });
}

// ---------- page sections ----------
/** Card picture. If the file is missing, the plain background of the card is left. */
function thumb(id) {
  const img = h('img', { alt: '', loading: 'lazy', width: 960, height: 640 });
  img.addEventListener('error', () => { img.hidden = true; });
  img.src = `assets/img/thumb-${id}.jpg`;
  return h('div', { class: 'card-img' }, img);
}
/** Button that opens a tour. Pointing at it fetches the first frame, and nothing else. */
function tourButton(id, text) {
  const warm = () => { new Image().src = frameUrl(TOURS[id].dir, 0); };
  const button = h('button', { class: 'btn btn-primary', type: 'button', text, onclick: () => startTour(id, {}) });
  button.addEventListener('pointerenter', warm, { once: true });
  return button;
}
function typeCard(type) {
  return h('article', { class: 'card' },
    thumb(type.id),
    h('div', { class: 'card-body' },
      h('h3', { text: t(`types.${type.id}.name`) }),
      h('p', { text: t(`types.${type.id}.blurb`) }),
      h('p', { class: 'card-meta', text: `${t('facts.size', { n: type.size })} · ${t('facts.guests', { n: type.capacity })} · ${t('rooms.from', { price: money(type.baseCents) })}` }),
      h('div', { class: 'card-actions' },
        tourButton(type.tour, t('rooms.tour')),
        h('button', { class: 'btn btn-outline', type: 'button', text: t('rooms.plan'), onclick: () => openSheet(firstLevelOf(type.id)) }))));
}
function zoneCard(zone) {
  return h('article', { class: 'card' },
    thumb(zone.id),
    h('div', { class: 'card-body' },
      h('h3', { text: t(`zones.${zone.id}.name`) }),
      h('p', { text: t(`zones.${zone.id}.blurb`) }),
      h('p', { class: 'card-meta', text: `${t('sheet.hours')}: ${zone.hours}` }),
      zone.tour && h('div', { class: 'card-actions' }, tourButton(zone.tour, t('spaces.visit')))));
}
// Real Google Maps of the place where the facade photo was taken (HOTEL.place).
function buildMap() {
  const { lat, lon, mapsUrl } = HOTEL.place;
  const frame = () => h('iframe', { src: `https://www.google.com/maps?q=${lat},${lon}&z=14&hl=${state.lang}&output=embed`, title: t('location.mapLabel'), tabindex: '0', referrerpolicy: 'no-referrer' });
  // Nothing is requested from Google until the visitor asks for the map.
  const ask = () => h('div', { class: 'map-ask' },
    h('p', { text: t('location.mapNote') }),
    h('button', { class: 'btn btn-primary', type: 'button', text: t('location.mapLoad'), onclick: (event) => {
      const map = frame();
      state.mapOn = true;
      event.currentTarget.closest('.map-ask').replaceWith(map);
      map.focus();
    } }));
  return [
    state.mapOn ? frame() : ask(),
    h('a', { class: 'map-link', href: mapsUrl, target: '_blank', rel: 'noopener noreferrer', text: t('location.mapOpen') }),
  ];
}
function buildSections() {
  $('roomCards').replaceChildren(...Object.values(ROOM_TYPES).map(typeCard));
  $('zoneCards').replaceChildren(...Object.values(ZONES).map(zoneCard));
  $('serviceList').replaceChildren(...list('services.items').map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))));
  $('timesList').replaceChildren(
    h('li', { text: t('services.checkIn', { t: HOTEL.checkInFrom }) }),
    h('li', { text: t('services.checkOut', { t: HOTEL.checkOutUntil }) }),
    h('li', { text: t('services.breakfast') }));
  $('wayList').replaceChildren(...list('location.items').flatMap(([a, b]) => [h('dt', { text: a }), h('dd', { text: b })]));
  $('map').replaceChildren(...buildMap());
  $('reviewList').replaceChildren(...list('reviews.items').map(([quoteText, who]) =>
    h('figure', { class: 'card quote-card' }, h('p', { text: quoteText }), h('cite', { text: who }))));
  $('faqList').replaceChildren(...list('faq.items').map(([q, a]) => h('details', {}, h('summary', { text: q }), h('p', { text: a }))));
}

// ---------- floor sheet ----------
function openSheet(level) {
  state.level = level;
  state.roomId = null;
  renderSheet();
  if (!$('sheet').open) $('sheet').showModal();
}
function renderSheet() {
  const { level } = state;
  const isRooms = ROOM_LEVELS.includes(level);
  $('sheetTitle').textContent = isRooms ? t('sheet.roomsTitle', { n: level }) : t('sheet.groundTitle');
  $('sheetLead').textContent = isRooms ? t(canHover ? 'sheet.roomsLead' : 'sheet.roomsLeadTouch') : t('sheet.groundLead');
  $('levelTabs').setAttribute('aria-label', t('sheet.floors'));
  $('levelTabs').replaceChildren(...LEVELS.map((l) => h('button', {
    type: 'button', 'aria-pressed': l.level === level ? 'true' : 'false', text: l.level === 0 ? t('level.ground') : String(l.level),
    'aria-label': levelName(l.level), onclick: () => openSheet(l.level),
  })));
  $('sheetDates').hidden = !isRooms;
  $('dateIn').value = state.checkIn;
  $('dateOut').value = state.checkOut;
  $('dateIn').min = TODAY;
  $('dateOut').min = addDays(state.checkIn, 1);
  $('sheetMsg').textContent = isRooms && !datesOk() ? t('sheet.badDates') : '';
  const body = $('sheetBody');
  body.classList.toggle('common', !isRooms);
  if (!isRooms) {
    body.replaceChildren(...LEVELS.find((l) => l.level === level).zones.map((id) => zoneCard(ZONES[id])));
    return;
  }
  body.replaceChildren(
    h('div', { class: 'plan-box' }, buildPlan(level),
      h('ul', { class: 'legend' },
        h('li', {}, h('i'), t('sheet.legendFree')),
        h('li', {}, h('i', { class: 'l-taken' }), t('sheet.legendTaken')),
        h('li', {}, h('i', { class: 'l-mine' }), t('sheet.legendYou')))),
    h('aside', { class: 'room-card', id: 'roomCard', 'aria-live': 'polite' }));
  renderRoomCard();
}
function buildPlan(level) {
  const pad = 6;
  const svg = h('svg', { class: 'plan', viewBox: `${-pad} ${-pad - 3} ${PLAN.width + pad * 2} ${PLAN.height + pad * 2 + 6}`, role: 'group', 'aria-label': t('sheet.planLabel', { n: level }) },
    h('defs', {}, h('pattern', { id: 'hatch', width: 2.4, height: 2.4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      h('rect', { width: 2.4, height: 2.4, fill: '#e4e0d8' }), h('rect', { width: 0.7, height: 2.4, fill: '#b9b1a3' }))),
    h('text', { class: 'side', x: PLAN.width / 2, y: -4.4, text: `▲ ${t('sheet.garden')}` }),
    h('text', { class: 'side', x: PLAN.width / 2, y: PLAN.height + 6.4, text: `▼ ${t('sheet.sea')}` }),
    h('rect', { class: 'fixed', x: 0, y: PLAN.corridor.y, width: PLAN.width, height: PLAN.corridor.h }),
    h('text', { class: 'label', x: 18, y: PLAN.corridor.y + 5.8, text: t('sheet.corridor') }),
    h('rect', { class: 'fixed', x: PLAN.core.x, y: PLAN.core.y, width: PLAN.core.w / 2, height: PLAN.core.h }),
    h('rect', { class: 'fixed', x: PLAN.core.x + PLAN.core.w / 2, y: PLAN.core.y, width: PLAN.core.w / 2, height: PLAN.core.h }),
    h('text', { class: 'label', x: PLAN.core.x + PLAN.core.w / 4, y: 12, text: t('sheet.lift') }),
    h('text', { class: 'label', x: PLAN.core.x + (PLAN.core.w * 3) / 4, y: 12, text: t('sheet.stairs') }));
  for (const room of roomsOnLevel(level)) {
    const status = roomState(room);
    const { x, y, w, h: height } = room.rect;
    const stateText = t(status === 'mine' ? 'sheet.yours' : status === 'taken' ? 'sheet.taken' : 'sheet.free');
    const g = h('g', {
      class: `room ${room.side} ${status}`, tabindex: 0, role: 'button', 'data-room': room.id,
      'aria-label': t('sheet.roomLabel', { id: room.id, type: t(`types.${room.type}.name`), state: stateText }),
    },
    h('rect', { x: x + 0.4, y: y + 0.4, width: w - 0.8, height: height - 0.8, rx: 0.8 }),
    h('text', { x: x + w / 2, y: y + height / 2 + 0.4, text: room.id }),
    // The type name only fits in the wider rooms; the card beside the plan always shows it.
    w >= 18 && h('text', { class: 'sub', x: x + w / 2, y: y + height / 2 + 4, text: t(`types.${room.type}.name`) }));
    g.addEventListener('pointerenter', () => { if (canHover) selectRoom(room.id); });
    g.addEventListener('focus', () => selectRoom(room.id));
    g.addEventListener('click', () => { selectRoom(room.id); if (canHover) enterRoom(room.id); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterRoom(room.id); } });
    svg.append(g);
  }
  return svg;
}
function selectRoom(id) {
  if (state.roomId === id) return;
  state.roomId = id;
  for (const node of document.querySelectorAll('.plan .room')) node.classList.toggle('sel', node.dataset.room === id);
  renderRoomCard();
}
function renderRoomCard() {
  const card = $('roomCard');
  if (!card) return;
  const room = state.roomId ? findRoom(state.roomId) : null;
  if (!room) {
    card.replaceChildren(h('h3', { text: t('sheet.pick') }), h('p', { class: 'note', text: t('sheet.pickText') }));
    return;
  }
  const type = ROOM_TYPES[room.type];
  const status = roomState(room);
  const price = stayPrice(room);
  card.replaceChildren(
    h('p', { class: 'num', text: room.id }),
    h('h3', { text: t(`types.${room.type}.name`) }),
    h('span', { class: `state ${status === 'taken' ? 'taken' : ''}`, text: t(status === 'mine' ? 'sheet.yours' : status === 'taken' ? 'sheet.taken' : 'sheet.free') }),
    h('p', { class: 'card-meta', text: `${t('facts.size', { n: type.size })} · ${t('facts.guests', { n: type.capacity })}` }),
    h('ul', {}, roomFeatures(room).map((key) => h('li', { text: t(`features.${key}`) }))),
    price && h('p', { class: 'price' }, h('b', { text: money(Math.round(price.roomCents / price.nights)) }), ` ${t('sheet.perNight')}`,
      h('br'), h('span', { class: 'note', text: t('sheet.forStay', { n: price.nights, total: money(price.roomCents) }) })),
    h('div', { class: 'card-actions' },
      h('button', { class: 'btn btn-primary', type: 'button', text: t('sheet.enter'), onclick: () => enterRoom(room.id) }),
      h('button', { class: 'btn btn-outline', type: 'button', text: t('sheet.bookIt'), disabled: status !== 'free', onclick: () => openBooking(room.id) })));
}
function enterRoom(id) {
  const room = findRoom(id);
  startTour(ROOM_TYPES[room.type].tour, { room });
}

// ---------- tour: the scroll moves the camera along its rail ----------
const tour = { open: false, def: null, id: null, room: null, stop: -1, raf: 0, walk: null, failed: false, returnTo: null };
/** Last part of the scroll, in screens: the final view stays while the end card comes in. */
const END_HOLD = 0.4;

function startTour(id, { room = null }) {
  const def = TOURS[id];
  if (!def) return;
  tour.returnTo = $('sheet').open ? state.level : null;
  if ($('sheet').open) $('sheet').close();
  stopWalk();
  Object.assign(tour, { open: true, def, id, room, stop: -1, failed: false });
  const root = $('tour');
  root.classList.remove('failed', 'ended');
  root.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  $('tourTrack').style.height = `${160 + def.frames * 2}vh`; // longer tours get more scroll, same pace
  root.scrollTop = 0;
  $('tourTitle').textContent = room ? `${window.innerWidth < 600 ? room.id : t('tour.room', { id: room.id })} · ${t(`types.${room.type}.name`)}` : t(id.startsWith('room-') ? `types.${id.replace('room-', '')}.name` : `zones.${id.replace('zone-', '')}.name`);
  $('tourHint').textContent = t(canHover ? 'tour.walkHint' : 'tour.hintTouch');
  $('tourHint').classList.remove('off');
  $('tourEnd').classList.remove('show');
  $('tourBadge').textContent = t('tour.credit3d');
  $('tourWalkbar').setAttribute('aria-label', t('tour.walkBar'));
  $('tourWalkCanvas').setAttribute('aria-label', `${$('tourTitle').textContent} · ${t('tour.credit3d')}`);
  $('tourStatus').textContent = t('tour.walkLoading');
  buildWalkStops(def);
  renderTourEnd();
  tour.walk = new WalkView($('tourWalkCanvas'), def, {
    reduced: reducedMotion,
    light: wantsLight(),
    onReady: () => { $('tourStatus').textContent = ''; },
    onError: failTour,
  });
  tour.walk.start();
  root.focus({ preventScroll: true });
  cancelAnimationFrame(tour.raf);
  tour.raf = requestAnimationFrame(tourFrame);
}
/** Progress bar: one labelled button per stop. */
function buildWalkStops(def) {
  const names = list(`tours.${tour.id}`).map((entry) => entry[0]);
  $('walkFill').style.width = '0%';
  $('walkStops').replaceChildren(...def.stops.map((stop, i) => {
    const li = h('li', { class: i === 0 ? 'first' : i === def.stops.length - 1 ? 'last' : null },
      h('button', { type: 'button', 'aria-label': t('tour.walkGo', { name: names[i] }), onclick: () => walkScrollTo(stop.at) }, h('i'), h('span', { text: names[i] })));
    li.style.left = `${stop.at * 100}%`;
    return li;
  }));
}
/** The images are not there: say so and leave the way out (and the booking) in view. */
function failTour() {
  tour.failed = true;
  $('tour').classList.add('failed');
  $('tourStatus').textContent = t('tour.failed');
  renderTourEnd();
  $('tourEnd').classList.add('show');
}
function stopWalk() {
  tour.walk?.destroy();
  tour.walk = null;
}
/** Scroll distance that covers the whole ride. */
function walkRange() {
  const root = $('tour');
  return Math.max(1, $('tourTrack').offsetHeight - root.clientHeight * (1 + END_HOLD));
}
/** Scrolls the tour to a progress (0–1); the glide itself is done by WalkView. */
function walkScrollTo(p) {
  $('tour').scrollTo({ top: clamp01(p) * walkRange(), behavior: 'auto' });
}
const ARROW_STEP = 0.05;
const WALK_KEYS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 1, PageUp: -1, ' ': 1 };
/** Arrows move a little; Page Up/Down and Space go from stop to stop; Home and End, to the ends. */
function onWalkKey(e) {
  if (!tour.open || !tour.walk || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); walkScrollTo(e.key === 'Home' ? 0 : 1); return; }
  if (e.key === ' ' && e.target.closest?.('button')) return; // let Space press the focused button
  let direction = WALK_KEYS[e.key];
  if (!direction) return;
  if (e.key === ' ' && e.shiftKey) direction = -1;
  e.preventDefault();
  const from = tour.walk.target;
  const small = e.key.startsWith('Arrow') && !reducedMotion; // with reduced motion there are only stops
  walkScrollTo(small ? from + direction * ARROW_STEP : stopBeyond(tour.def.stops, from, direction));
}
function tourFrame() {
  if (!tour.open || tour.failed) return;
  tour.walk.setTarget($('tour').scrollTop / walkRange());
  const { progress } = tour.walk;
  $('walkFill').style.width = `${(progress * 100).toFixed(2)}%`;
  const stop = stopAt(tour.def.stops, progress);
  if (stop !== tour.stop) showStop(stop);
  if (progress > 0.02) $('tourHint').classList.add('off');
  const ended = progress > 0.995; // when the camera arrives, not when the scroll does
  $('tourEnd').classList.toggle('show', ended);
  $('tour').classList.toggle('ended', ended);
  tour.raf = requestAnimationFrame(tourFrame);
}
function showStop(index) {
  tour.stop = index;
  const caption = $('tourCaption');
  const texts = list(`tours.${tour.id}`)[index];
  const total = tour.def.stops.length;
  const apply = () => {
    $('tourStep').textContent = t('tour.step', { n: index + 1, total });
    $('tourHead').textContent = texts[0];
    $('tourText').textContent = texts[1];
    caption.classList.remove('swap');
  };
  [...$('walkStops').querySelectorAll('button')].forEach((b, i) => { b.classList.toggle('on', i === index); if (i === index) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  if (reducedMotion) { apply(); return; }
  caption.classList.add('swap');
  setTimeout(apply, 220);
}
function renderTourEnd() {
  const { room, id, failed } = tour;
  const again = !failed && h('button', { class: 'btn btn-outline', type: 'button', text: t('tour.again'), onclick: () => walkScrollTo(0) });
  const action = room
    ? h('button', { class: 'btn btn-primary', type: 'button', text: t('tour.bookRoom'), onclick: () => openBooking(room.id) })
    : h('button', { class: 'btn btn-primary', type: 'button', text: t('tour.pickRoom'), onclick: () => { closeTour(false); openSheet(id.startsWith('room-') ? firstLevelOf(id.replace('room-', '')) : 1); } });
  $('tourEnd').replaceChildren(...[
    !failed && h('h3', { text: t(room ? 'tour.endRoom' : 'tour.endZone') }),
    h('p', { text: room ? t('tour.endRoomText', { id: room.id }) : t('tour.endZoneText') }),
    room && roomState(room) === 'taken' && h('p', { class: 'note', text: t('tour.takenNote') }),
    h('div', { class: 'card-actions' }, action, again),
  ].filter(Boolean));
}
function closeTour(reopen = true) {
  if (!tour.open) return;
  tour.open = false;
  cancelAnimationFrame(tour.raf);
  stopWalk();
  $('tour').hidden = true;
  document.documentElement.style.overflow = '';
  if (reopen && tour.returnTo !== null) {
    const keep = tour.room?.id ?? null;
    openSheet(tour.returnTo);
    if (keep) selectRoom(keep);
  }
}

// ---------- booking ----------
function openBooking(roomId) {
  const room = findRoom(roomId);
  const type = ROOM_TYPES[room.type];
  const form = { roomId: room.id, checkIn: state.checkIn, checkOut: state.checkOut, guests: Math.min(2, type.capacity), breakfast: false, name: '', email: '' };
  const body = $('bookingBody');
  const summary = h('div', { class: 'summary', 'aria-live': 'polite' });
  const errorBox = h('ul', { class: 'errors', role: 'alert' });
  const field = (label, input) => h('label', {}, h('span', { text: label }), input);
  const inputs = {
    checkIn: h('input', { type: 'date', name: 'checkIn', value: form.checkIn, min: TODAY, required: true }),
    checkOut: h('input', { type: 'date', name: 'checkOut', value: form.checkOut, min: TODAY, required: true }),
    guests: h('select', { name: 'guests' }, Array.from({ length: type.capacity }, (_, i) => h('option', { value: i + 1, selected: i + 1 === form.guests, text: String(i + 1) }))),
    breakfast: h('input', { type: 'checkbox', name: 'breakfast' }),
    name: h('input', { name: 'name', autocomplete: 'name', maxlength: 80, required: true }),
    email: h('input', { name: 'email', type: 'email', autocomplete: 'email', maxlength: 120, required: true }),
  };
  const read = () => Object.assign(form, {
    checkIn: inputs.checkIn.value, checkOut: inputs.checkOut.value, guests: Number(inputs.guests.value),
    breakfast: inputs.breakfast.checked, name: inputs.name.value, email: inputs.email.value,
  });
  const stayErrors = () => validateRequest(form, { today: TODAY, bookings: allBookings() }).filter((code) => !code.startsWith('name') && !code.startsWith('email'));
  const refresh = () => {
    read();
    const errors = stayErrors();
    if (errors.length) {
      summary.replaceChildren(h('h3', { text: t('booking.summary') }), h('p', { class: 'note', text: t('booking.fix') }),
        h('ul', { class: 'errors' }, errors.map((code) => h('li', { text: t(`errors.${code}`) }))));
      return;
    }
    const q = quote(form);
    const line = (a, b, dim) => h('tr', {}, h('td', {}, a, dim && h('div', { class: 'dim', text: dim })), h('td', { text: b }));
    summary.replaceChildren(
      h('h3', { text: t('booking.summary') }),
      h('p', { class: 'note', text: `${t('tour.room', { id: room.id })} · ${t(`types.${room.type}.name`)} · ${q.nights === 1 ? t('booking.night') : t('booking.nights', { n: q.nights })}` }),
      h('table', {},
        q.perNight.map((n) => line(niceDate(n.date), money(n.cents), `${t(`booking.season.${n.season}`)}${isWeekendNight(n.date) ? ` · ${t('booking.weekend')}` : ''}`)),
        q.breakfastCents > 0 && line(t('booking.breakfastLine'), money(q.breakfastCents), `${form.guests} × ${q.nights} × ${money(RULES.breakfastCents)}`),
        h('tr', { class: 'total' }, h('td', { text: t('booking.total') }), h('td', { text: money(q.totalCents) }))),
      h('p', { class: 'dim', text: t('booking.vat', { v: money(q.vatCents) }) }));
  };
  const formNode = h('form', { novalidate: true },
    h('div', { class: 'row' }, field(t('booking.checkIn'), inputs.checkIn), field(t('booking.checkOut'), inputs.checkOut)),
    field(t('booking.guests'), inputs.guests),
    h('label', { class: 'check' }, inputs.breakfast, h('span', { text: t('booking.breakfast', { price: money(RULES.breakfastCents) }) })),
    field(t('booking.name'), inputs.name), field(t('booking.email'), inputs.email),
    errorBox,
    h('button', { class: 'btn btn-primary btn-lg', type: 'submit', text: t('booking.confirm') }),
    h('p', { class: 'note', text: t('booking.demo') }));
  formNode.addEventListener('input', refresh);
  formNode.addEventListener('submit', (e) => {
    e.preventDefault();
    read();
    const errors = validateRequest(form, { today: TODAY, bookings: allBookings() });
    errorBox.replaceChildren(...errors.map((code) => h('li', { text: t(`errors.${code}`) })));
    if (errors.length) return;
    const q = quote(form);
    const random = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
    let locator = makeLocator(random);
    while (state.mine.some((b) => b.locator === locator)) locator = makeLocator(random);
    state.mine.push({ locator, roomId: form.roomId, checkIn: form.checkIn, checkOut: form.checkOut, guests: form.guests, breakfast: form.breakfast, name: form.name.trim(), totalCents: q.totalCents });
    saveMine();
    state.checkIn = form.checkIn;
    state.checkOut = form.checkOut;
    buildHero();
    body.replaceChildren(
      h('div', { class: 'modal-head' }, h('h2', { id: 'bookingTitle', text: t('booking.doneTitle') })),
      h('div', { class: 'modal-body' },
        h('p', { text: t('booking.doneText') }), h('p', { class: 'locator', text: locator }),
        h('p', { text: `${niceDate(form.checkIn)} → ${niceDate(form.checkOut)} · ${money(q.totalCents)}` }),
        h('p', { class: 'note', text: t('booking.doneNote', { id: room.id }) }),
        h('div', { class: 'card-actions' },
          h('button', { class: 'btn btn-primary', type: 'button', text: t('booking.doneClose'), onclick: () => { $('booking').close(); closeTour(false); openSheet(room.level); selectRoom(room.id); } }),
          h('button', { class: 'btn btn-outline', type: 'button', text: t('booking.seeMine'), onclick: () => { $('booking').close(); closeTour(false); openMine(); } }))));
  });
  body.replaceChildren(
    h('div', { class: 'modal-head' }, h('h2', { id: 'bookingTitle', text: t('booking.title', { id: room.id }) }),
      h('button', { class: 'btn btn-ghost', type: 'button', text: t('booking.close'), onclick: () => $('booking').close() })),
    h('div', { class: 'modal-body book-grid' }, formNode, summary));
  refresh();
  $('booking').showModal();
}

function openMine(message = '') {
  const body = $('mineBody');
  const items = state.mine.map((b) => h('li', {},
    h('div', {}, h('code', { text: b.locator }), ` · ${t('mine.room', { id: b.roomId })}`, h('br'),
      h('span', { class: 'note', text: `${niceDate(b.checkIn)} → ${niceDate(b.checkOut)} · ${t('mine.guests', { n: b.guests })}${b.breakfast ? ` · ${t('mine.breakfast')}` : ''} · ${money(b.totalCents ?? 0)}` })),
    h('button', { class: 'btn btn-outline', type: 'button', text: t('mine.cancel'), onclick: () => {
      state.mine = state.mine.filter((x) => x.locator !== b.locator);
      saveMine();
      buildHero();
      openMine(t('mine.cancelled'));
    } })));
  body.replaceChildren(
    h('div', { class: 'modal-head' }, h('h2', { id: 'mineTitle', text: t('mine.title') }),
      h('button', { class: 'btn btn-ghost', type: 'button', text: t('mine.close'), onclick: () => $('mine').close() })),
    h('div', { class: 'modal-body' },
      h('p', { class: 'form-msg', role: 'status', text: message }),
      items.length ? h('ul', { class: 'mine-list' }, items) : h('p', { class: 'note', text: t('mine.empty') })));
  if (!$('mine').open) $('mine').showModal();
}

// ---------- contact (demo: validates, sends nothing) ----------
function wireContact() {
  $('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const msg = $('contactMsg');
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const text = String(data.get('message')).trim();
    const error = name.length < 2 ? 'contact.errName' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'contact.errEmail' : text.length < 10 ? 'contact.errMessage' : null;
    msg.classList.toggle('error', Boolean(error));
    msg.textContent = t(error ?? 'contact.ok');
    if (!error) e.currentTarget.reset();
  });
}

// ---------- wiring ----------
function renderAll() {
  applyTexts();
  buildHero();
  buildSections();
  if ($('sheet').open) renderSheet();
}
function init() {
  renderAll();
  wireHero();
  wireContact();
  layoutHero();
  window.addEventListener('scroll', layoutHero, { passive: true });
  window.addEventListener('resize', layoutHero);
  $('langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* not saved */ }
    renderAll();
  });
  $('bookBtn').addEventListener('click', goToBuilding);
  $('ctaPick').addEventListener('click', goToBuilding);
  $('mineBtn').addEventListener('click', () => openMine());
  $('ctaMine').addEventListener('click', () => openMine());
  $('sheetClose').addEventListener('click', () => $('sheet').close());
  $('sheet').addEventListener('close', () => { buildHero(); });
  const onDates = () => {
    state.checkIn = $('dateIn').value || state.checkIn;
    state.checkOut = $('dateOut').value || state.checkOut;
    if (nightsBetween(state.checkIn, state.checkOut) < 1) state.checkOut = addDays(state.checkIn, 1);
    const keep = state.roomId;
    renderSheet();
    state.roomId = null;
    if (keep) selectRoom(keep);
  };
  $('dateIn').addEventListener('change', onDates);
  $('dateOut').addEventListener('change', onDates);
  $('tourClose').addEventListener('click', () => closeTour());
  $('tour').addEventListener('keydown', onWalkKey);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tour.open && !$('booking').open) closeTour();
  });
}
init();

