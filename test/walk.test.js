import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TOURS } from '../js/tours.js';
import { STRINGS, LANGS } from '../js/i18n.js';
import {
  frameForProgress, frameUrl, glide, loadPasses, takeNext, stopAt, stopBeyond, nearestAvailable, coverRect, Lru, WalkView,
  GLIDE_TIME, MAX_FRAMES_PER_SECOND, STRIDES, LIGHT_STRIDES,
} from '../js/walk.js';

const root = fileURLToPath(new URL('..', import.meta.url));

test('progress maps to a frame and is clamped', () => {
  assert.equal(frameForProgress(0, 150), 0);
  assert.equal(frameForProgress(1, 150), 149);
  assert.equal(frameForProgress(0.5, 150), 75);
  assert.equal(frameForProgress(-3, 150), 0);
  assert.equal(frameForProgress(7, 150), 149);
  assert.equal(frameForProgress(Number.NaN, 150), 0);
  assert.equal(frameForProgress(0.7, 1), 0);
  let last = -1;
  for (let i = 0; i <= 1000; i += 1) {
    const f = frameForProgress(i / 1000, 150);
    assert.ok(f >= last, 'monotonic');
    last = f;
  }
});

test('frame files are numbered from 001', () => {
  assert.equal(frameUrl('assets/tour3d/spa', 0), 'assets/tour3d/spa/f_001.webp');
  assert.equal(frameUrl('assets/tour3d/spa', 399), 'assets/tour3d/spa/f_400.webp');
});

/** Runs the camera for some seconds and returns every step. */
function ride(target, { hz = 60, seconds = 3, from = { p: 0, v: 0 }, ...options } = {}) {
  const steps = [from];
  for (let i = 0; i < seconds * hz; i += 1) steps.push(glide(steps.at(-1), target, 1 / hz, options));
  return steps;
}

test('the camera starts gently, never overshoots and stops exactly on the target', () => {
  const steps = ride(1);
  steps.forEach((s, i) => { if (i) assert.ok(s.p >= steps[i - 1].p && s.p <= 1, `step ${i}`); });
  assert.deepEqual(steps.at(-1), { p: 1, v: 0 });
  const moved = steps.slice(1).map((s, i) => s.p - steps[i].p);
  assert.ok(moved[0] < Math.max(...moved) / 3, 'the first step is much smaller than the fastest one');
  const back = ride(0.25, { from: { p: 1, v: 0 } });
  back.forEach((s) => assert.ok(s.p >= 0.25 && s.p <= 1));
  assert.equal(back.at(-1).p, 0.25);
});

test('changing direction half way is smooth: the speed never jumps', () => {
  // With the top speed the page uses for its longest tour (400 frames).
  const maxSpeed = MAX_FRAMES_PER_SECOND / 399;
  let state = ride(1, { seconds: 0.4, maxSpeed }).at(-1);
  assert.ok(state.v > 0);
  const steps = ride(0, { from: state, maxSpeed });
  steps.forEach((s, i) => { if (i) assert.ok(Math.abs(s.v - steps[i - 1].v) < 0.6, `speed jump at ${i}`); });
  assert.equal(steps.at(-1).p, 0);
});

test('the ride is the same on a 60 Hz and on a 144 Hz screen, and the target is clamped', () => {
  const at = (hz) => ride(1, { hz, seconds: 0.5 }).at(-1).p;
  assert.ok(Math.abs(at(60) - at(144)) < 0.01);
  assert.equal(ride(7).at(-1).p, 1);
  assert.equal(ride(Number.NaN, { from: { p: 0.5, v: 0 } }).at(-1).p, 0);
});

test('a long jump is still a ride: the camera has a top speed', () => {
  const count = 400;
  const maxSpeed = MAX_FRAMES_PER_SECOND / (count - 1);
  const steps = ride(1, { seconds: 8, maxSpeed });
  assert.ok(steps.every((s) => s.v <= maxSpeed * 1.001));
  assert.equal(steps.at(-1).p, 1);
  assert.ok(steps.findIndex((s) => s.p === 1) / 60 > (count - 1) / MAX_FRAMES_PER_SECOND);
  assert.ok(GLIDE_TIME > 0 && GLIDE_TIME < 1);
});

test('loading passes: 1 frame in 8, then 1 in 4, 1 in 2 and all, for 200 to 400 frames', () => {
  for (const count of [200, 260, 300, 400]) {
    const passes = loadPasses(count);
    assert.equal(passes.length, STRIDES.length);
    const all = passes.flat();
    assert.equal(all.length, count);
    assert.equal(new Set(all).size, count, 'each frame once');
    let loaded = new Set();
    passes.forEach((pass, i) => {
      loaded = new Set([...loaded, ...pass]);
      for (let index = 0; index < count; index += STRIDES[i]) assert.ok(loaded.has(index), `pass ${i} leaves out ${index}`);
      assert.ok(loaded.size <= Math.ceil(count / STRIDES[i]) + 1, 'and brings nothing else');
    });
    assert.ok(passes[0].includes(0) && passes[0].includes(count - 1), 'both ends are in the first pass');
  }
  assert.deepEqual(loadPasses(3).flat().sort(), [0, 1, 2]);
});

test('the light version downloads about half of the frames', () => {
  const light = loadPasses(400, LIGHT_STRIDES).flat();
  assert.ok(light.length <= 201);
  assert.ok(light.includes(0) && light.includes(399));
});

test('what is near the camera loads first, and what is ahead before what is behind', () => {
  const passes = loadPasses(400);
  const firstSize = passes[0].length;
  const order = [];
  for (let i = takeNext(passes, 200); i >= 0; i = takeNext(passes, 200)) order.push(i);
  assert.equal(order.length, 400);
  assert.equal(new Set(order).size, 400);
  assert.deepEqual(order.slice(0, 5), [200, 208, 192, 216, 224]);
  assert.ok(order.slice(0, firstSize).every((i) => i % 8 === 0 || i === 399), 'a pass ends before the next one starts');
  assert.equal(order[firstSize], 204);
  assert.deepEqual([1, 2].map(() => takeNext([[10, 30]], 20, { direction: -1 })), [10, 10]);
});

test('before the visitor moves only the first pass is downloaded', () => {
  const passes = loadPasses(200);
  const first = passes[0].length;
  let n = 0;
  while (takeNext(passes, 0, { depth: 1 }) >= 0) n += 1;
  assert.equal(n, first);
  assert.ok(first <= 26);
  assert.ok(takeNext(passes, 0) > 0, 'and the rest follows afterwards');
});

test('stop lookup: the nearest stop, and the next or previous one', () => {
  const stops = [{ at: 0 }, { at: 0.3 }, { at: 0.8 }, { at: 1 }];
  assert.deepEqual([-1, 0, 0.14, 0.19, 0.54, 0.6, 0.89, 0.92, 1, 9].map((p) => stopAt(stops, p)), [0, 0, 0, 1, 1, 2, 2, 3, 3, 3]);
  assert.equal(stopBeyond(stops, 0, 1), 0.3);
  assert.equal(stopBeyond(stops, 0.299, 1), 0.8, 'standing on a stop goes to the following one');
  assert.equal(stopBeyond(stops, 0.5, -1), 0.3);
  assert.equal(stopBeyond(stops, 0.3, -1), 0);
  assert.equal(stopBeyond(stops, 1, 1), 1);
  assert.equal(stopBeyond(stops, 0, -1), 0);
});

test('missing frames: the nearest available one is shown', () => {
  const have = new Set([0, 8, 16]);
  const has = (i) => have.has(i);
  assert.equal(nearestAvailable(has, 8, 150), 8);
  assert.equal(nearestAvailable(has, 11, 150), 8);
  assert.equal(nearestAvailable(has, 13, 150), 16);
  assert.equal(nearestAvailable(has, 149, 150), 16);
  assert.equal(nearestAvailable(() => false, 5, 150), -1);
});

test('cover fit crops the long side and keeps the aspect', () => {
  const wide = coverRect(1280, 720, 400, 800); // tall screen: crop the sides
  assert.ok(Math.abs(wide.sh - 720) < 1e-9);
  assert.ok(Math.abs(wide.sw / wide.sh - 0.5) < 1e-9);
  assert.ok(Math.abs(wide.sx - (1280 - wide.sw) / 2) < 1e-9);
  const same = coverRect(1280, 720, 1920, 1080);
  assert.ok(Math.abs(same.sw - 1280) < 1e-9 && Math.abs(same.sh - 720) < 1e-9 && same.sx === 0 || Math.abs(same.sx) < 1e-9);
  const flat = coverRect(1280, 720, 1000, 200); // wide strip: crop top and bottom
  assert.ok(Math.abs(flat.sw - 1280) < 1e-9);
  assert.ok(flat.sh < 720 && flat.sy > 0);
});

test('LRU keeps the most recent entries and releases the evicted ones', () => {
  const released = [];
  const lru = new Lru(2, (key) => released.push(key));
  lru.set('a', 1); lru.set('b', 2);
  lru.get('a');
  lru.set('c', 3);
  assert.deepEqual(released, ['b']);
  assert.ok(lru.has('a') && lru.has('c') && !lru.has('b'));
  lru.clear();
  assert.equal(lru.size, 0);
  assert.deepEqual(released, ['b', 'a', 'c']);
});

// Folder, number of frames and stops, as handed over with the renders.
const RIDES = {
  'room-standard': ['doble2', 400, [1, 185, 300, 340, 400]],
  'room-twin': ['estandar', 260],
  'room-superior': ['senior', 260],
  'room-suite': ['junior', 260],
  'zone-lobby': ['recepcion', 300, [1, 130, 215, 300]],
  'zone-restaurant': ['restaurante', 200, [1, 60, 112, 150, 200]],
  'zone-pool': ['piscina', 200, [1, 60, 140, 200]],
  'zone-gym': ['gimnasio2', 200, [1, 72, 96, 150, 200]],
  'zone-spa': ['spa', 200],
};

test('the nine tours are walkthroughs with their folder, frames and stops', () => {
  assert.deepEqual(Object.keys(TOURS).sort(), Object.keys(RIDES).sort());
  for (const [id, [folder, frames, stops]] of Object.entries(RIDES)) {
    assert.equal(TOURS[id].kind, 'walk', id);
    assert.equal(TOURS[id].dir, `assets/tour3d/${folder}`);
    assert.equal(TOURS[id].frames, frames);
    if (stops) assert.deepEqual(TOURS[id].stops.map((stop) => stop.frame), stops);
  }
});

test('stops are in range, in order, from the first frame to the last, and land on their frame', () => {
  for (const [id, { frames, stops }] of Object.entries(TOURS)) {
    assert.ok(stops.length >= 3, id);
    assert.equal(stops[0].at, 0, id);
    assert.equal(stops.at(-1).at, 1, id);
    stops.forEach((stop, i) => {
      assert.ok(Number.isInteger(stop.frame) && stop.frame >= 1 && stop.frame <= frames, `${id} ${stop.frame}`);
      assert.equal(frameForProgress(stop.at, frames), stop.frame - 1, `${id} ${stop.frame}`);
      if (i) assert.ok(stop.at > stops[i - 1].at, `${id} stop ${i} is out of order`);
    });
  }
});

test('every stop has its name and text in Spanish and English, and they are translated', () => {
  for (const id of Object.keys(TOURS)) {
    for (const lang of LANGS) {
      const captions = STRINGS[lang].tours[id];
      assert.equal(captions.length, TOURS[id].stops.length, `${lang} ${id}`);
      for (const [name, text] of captions) assert.ok(name.trim() && text.trim().endsWith('.'), `${lang} ${id}`);
      assert.equal(new Set(captions.map((c) => c[0])).size, captions.length, `${lang} ${id} repeats a name`);
    }
    TOURS[id].stops.forEach((_, i) => assert.notEqual(STRINGS.es.tours[id][i][1], STRINGS.en.tours[id][i][1], `${id} ${i}`));
  }
  assert.equal(STRINGS.es.tour.credit3d, 'Recreación 3D');
  assert.equal(STRINGS.en.tour.credit3d, '3D rendering');
  for (const lang of LANGS) assert.ok(STRINGS[lang].tour.walkGo.includes('{name}') && STRINGS[lang].tour.failed);
});

// The renders arrive little by little, so a missing folder is only reported here;
// tools/build-demo.js repeats the list when the site is prepared for publishing.
test('rendered folders (report only)', (t) => {
  for (const [id, { dir, frames }] of Object.entries(TOURS)) {
    const found = existsSync(root + dir) ? readdirSync(root + dir).filter((f) => /^f_\d{3}\.webp$/.test(f)).length : 0;
    if (found !== frames) t.diagnostic(`${id}: ${found} of ${frames} frames in ${dir}`);
  }
});

// ---- WalkView with a fake browser: which files it asks for, and when it gives up ----

const settle = async () => { for (let i = 0; i < 200; i += 1) await Promise.resolve(); };

/** Minimal stand-ins for what WalkView needs; `serve(index)` says whether a frame exists. */
function fakeBrowser(t, serve) {
  const asked = [];
  const open = new Set();
  const saved = {};
  const fakes = {
    fetch: async (url) => {
      const index = Number(url.match(/f_(\d+)\.webp$/)[1]) - 1;
      asked.push(index);
      return { ok: serve(index), status: serve(index) ? 200 : 404, blob: async () => ({ index }) };
    },
    createImageBitmap: async () => { const bitmap = { width: 1280, height: 720, close: () => open.delete(bitmap) }; open.add(bitmap); return bitmap; },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
  };
  for (const [name, fake] of Object.entries(fakes)) { saved[name] = globalThis[name]; globalThis[name] = fake; }
  t.after(() => Object.assign(globalThis, saved));
  return { asked, open, canvas: { getContext: () => ({ drawImage() {} }), clientWidth: 1280, clientHeight: 720 } };
}
const DEF = { dir: 'assets/tour3d/fake', frames: 200, stops: [{ at: 0 }, { at: 0.5 }, { at: 1 }] };

test('a missing folder is noticed after a few requests, once, and nothing else is asked for', async (t) => {
  const { asked, canvas } = fakeBrowser(t, () => false);
  let errors = 0;
  const view = new WalkView(canvas, DEF, { onError: () => { errors += 1; }, onReady: () => assert.fail('not ready') });
  view.start();
  await settle();
  assert.equal(errors, 1);
  assert.ok(asked.length <= 12, `${asked.length} requests`);
  view.setTarget(1);
  await settle();
  assert.equal(errors, 1);
  assert.ok(asked.length <= 12);
});

test('the light version loads 1 in 8 on opening and the rest of its frames only once the visitor moves', async (t) => {
  const { asked, canvas } = fakeBrowser(t, () => true);
  const view = new WalkView(canvas, DEF, { light: true });
  view.start();
  await settle();
  assert.equal(asked.length, loadPasses(200)[0].length);
  view.setTarget(0.5);
  await settle();
  await settle();
  await settle();
  assert.equal(new Set(asked).size, 101, 'half of the frames, and the last one');
  view.destroy();
});

test('it loads the first picture first, then every frame without waiting, and frees everything on closing', async (t) => {
  const { asked, open, canvas } = fakeBrowser(t, (i) => i !== 16); // one lost frame changes nothing
  let ready = 0;
  const view = new WalkView(canvas, DEF, { onReady: () => { ready += 1; }, onError: () => assert.fail('no error') });
  view.start();
  await settle();
  assert.equal(ready, 1);
  assert.equal(asked[0], 0, 'the first picture comes first');
  assert.deepEqual([...asked.slice(0, 10)].sort((a, b) => a - b), loadPasses(200)[0].slice(0, 10), 'the first pass goes first');
  await settle();
  await settle();
  await settle();
  assert.equal(new Set(asked).size, 200);
  assert.ok(open.size > 0 && open.size <= 60, `${open.size} decoded pictures in memory`);
  view.destroy();
  assert.equal(open.size, 0);
  assert.equal(view.blobs.size, 0);
});

test('with reduced motion only the still of each stop is loaded and shown', async (t) => {
  const { asked, canvas } = fakeBrowser(t, () => true);
  const view = new WalkView(canvas, DEF, { reduced: true });
  view.start();
  view.setTarget(0.4);
  await settle();
  assert.equal(view.target, 0.5);
  assert.deepEqual([...asked].sort((a, b) => a - b), [0, 100, 199]);
  view.destroy();
});
