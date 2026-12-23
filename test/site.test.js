import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROOM_TYPES, ZONES, allRooms, roomFeatures } from '../js/hotel-data.js';
import { TOURS } from '../js/tours.js';
import { STRINGS, LANGS, translate, keysOf } from '../js/i18n.js';

const root = fileURLToPath(new URL('..', import.meta.url));

test('every room type and every shared space has a walkthrough, and none is left over', () => {
  const used = [...Object.values(ROOM_TYPES), ...Object.values(ZONES)].map((item) => item.tour);
  for (const id of used) assert.ok(TOURS[id], `missing tour ${id}`);
  assert.deepEqual([...used].sort(), Object.keys(TOURS).sort());
  assert.deepEqual(Object.keys(ZONES), ['lobby', 'restaurant', 'pool', 'gym', 'spa']);
});

// Pictures made from the renders. Take a name off this list once its file is in assets/img.
const PENDING_THUMBS = ['lobby', 'gym'];

test('every card has its picture', (t) => {
  assert.ok(existsSync(`${root}assets/img/facade-1920.jpg`) && existsSync(`${root}assets/img/facade.jpg`));
  for (const id of [...Object.keys(ROOM_TYPES), ...Object.keys(ZONES)]) {
    const there = existsSync(`${root}assets/img/thumb-${id}.jpg`);
    if (!there && PENDING_THUMBS.includes(id)) t.diagnostic(`pending picture: assets/img/thumb-${id}.jpg`);
    else assert.ok(there, `missing thumbnail for ${id}`);
  }
});

test('Spanish and English have exactly the same keys', () => {
  assert.deepEqual(keysOf('es'), keysOf('en'));
  assert.deepEqual([...LANGS].sort(), ['en', 'es']);
});

test('each tour has one caption per stop in both languages', () => {
  for (const lang of LANGS) {
    for (const [id, tour] of Object.entries(TOURS)) {
      const captions = STRINGS[lang].tours[id];
      assert.equal(captions.length, tour.stops.length, `${lang} ${id}`);
      for (const [title, text] of captions) assert.ok(title && text);
    }
  }
});

test('every feature, type and area shown on the page is translated', () => {
  for (const lang of LANGS) {
    for (const room of allRooms()) {
      for (const key of roomFeatures(room)) assert.notEqual(translate(lang, `features.${key}`), `features.${key}`);
    }
    for (const id of Object.keys(ROOM_TYPES)) assert.notEqual(translate(lang, `types.${id}.name`), `types.${id}.name`);
    for (const id of Object.keys(ZONES)) assert.notEqual(translate(lang, `zones.${id}.name`), `zones.${id}.name`);
  }
});

test('translate fills placeholders and returns the key when missing', () => {
  assert.equal(translate('es', 'level.floor', { n: 3 }), 'Planta 3');
  assert.equal(translate('en', 'no.such.key'), 'no.such.key');
});

test('nothing on the page still talks about 360-degree photos or uses the old viewer', () => {
  const page = ['index.html', 'css/styles.css', 'js/app.js', 'js/tours.js', 'js/walk.js', 'js/hotel-data.js'].map((f) => readFileSync(root + f, 'utf8'));
  for (const text of [...page, JSON.stringify(STRINGS)]) assert.doesNotMatch(text, /360 ?°|360-degree|panorama|pano\b|PanoView|assets\/pano/i);
});

test('the names of the room types changed, their internal ids did not', () => {
  assert.deepEqual(Object.keys(ROOM_TYPES), ['standard', 'twin', 'superior', 'suite']);
  assert.deepEqual(['twin', 'superior', 'suite'].map((id) => STRINGS.es.types[id].name), ['Estándar', 'Sénior', 'Suite Júnior']);
  assert.deepEqual(['twin', 'superior', 'suite'].map((id) => STRINGS.en.types[id].name), ['Standard', 'Senior', 'Junior Suite']);
});

test('the page keeps a strict content security policy and no inline code', () => {
  const html = readFileSync(`${root}index.html`, 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src 'self'/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.doesNotMatch(html, /\son[a-z]+="/);
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>/);
});

test('the page code never builds HTML from text', () => {
  const app = ['app.js', 'walk.js'].map((f) => readFileSync(`${root}js/${f}`, 'utf8')).join('\n');
  assert.doesNotMatch(app, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/);
});

test('the page stores nothing but the demo bookings and the language, and sends nothing', () => {
  const code = ['app.js', 'walk.js', 'tours.js', 'booking.js', 'hotel-data.js', 'i18n.js'].map((f) => readFileSync(`${root}js/${f}`, 'utf8')).join('\n');
  const keys = [...code.matchAll(/localStorage\.\w+\((\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(keys)].sort(), ['LANG_KEY', 'STORE_KEY']);
  assert.doesNotMatch(code, /sessionStorage|document\.cookie|sendBeacon|XMLHttpRequest|WebSocket|method: *'POST'/i);
  assert.equal([...code.matchAll(/\bfetch\(/g)].length, 1, 'only the frames of the tours are fetched');
});

test('the Google map is only requested when the visitor asks for it', () => {
  const [app, page] = ['js/app.js', 'index.html'].map((f) => readFileSync(root + f, 'utf8'));
  assert.doesNotMatch(page, /<iframe/i);
  assert.match(app, /state\.mapOn \? frame\(\) : ask\(\)/);
  assert.equal(app.match(/state\.mapOn = true/g).length, 1);
});
