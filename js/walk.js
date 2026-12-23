// 3D walkthrough: an image sequence (rendered frames) driven by scroll progress.
//
// Two parts. The first is pure maths (progress -> frame, damped movement, load order, stops,
// cover-fit, a small LRU) and is unit-tested without a browser. The second, WalkView,
// is the only part that touches the DOM: it loads the frames (same-origin requests only),
// keeps the compressed bytes of every loaded frame but only a window of decoded bitmaps in
// memory, and draws on a <canvas>.
//
// A tour is plain data (see tours.js): { kind: 'walk', dir, frames, stops: [{ at }, ...] }

/** Seconds the camera takes to settle behind the scroll. */
export const GLIDE_TIME = 0.16;
/** Top speed of the camera, in frames of the sequence per second, so a long jump is still a ride. */
export const MAX_FRAMES_PER_SECOND = 120;
/** Below this distance (and almost no speed) the camera stops exactly on the target. */
export const SNAP = 0.0004;
/** Loading passes: 1 frame in 8, then 1 in 4, 1 in 2, and all of them. */
export const STRIDES = Object.freeze([8, 4, 2, 1]);
/** Light version (phones, data saver): every other frame is never downloaded. */
export const LIGHT_STRIDES = Object.freeze([8, 4, 2]);

const clamp01 = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/** Scroll progress (0–1) -> zero-based frame index. Out-of-range input is clamped. */
export function frameForProgress(progress, count) {
  if (!(count > 1)) return 0;
  return Math.round(clamp01(progress) * (count - 1));
}

/** Zero-based frame index -> URL. Files are numbered from 001. */
export function frameUrl(dir, index) {
  return `${dir}/f_${String(index + 1).padStart(3, '0')}.webp`;
}

/**
 * One step of the camera, like a trolley on a rail: a critically damped spring that starts and
 * stops gently and never overshoots. It uses the real time between two screen refreshes (`dt`,
 * seconds), so it moves the same on a 60 Hz and on a 144 Hz screen.
 * Takes and returns { p, v }: position (0–1) and speed (per second).
 */
export function glide({ p, v }, target, dt, { time = GLIDE_TIME, maxSpeed = Infinity } = {}) {
  const goal = clamp01(target);
  const omega = 2 / time;
  const limit = maxSpeed * time;
  const offset = Math.min(limit, Math.max(-limit, p - goal));
  const step = (v + omega * offset) * dt;
  const decay = Math.exp(-omega * dt);
  const next = p - offset + (offset + step) * decay;
  const speed = (v - omega * step) * decay;
  const passed = (goal - p) * (next - goal) > 0;
  if (passed || (Math.abs(goal - next) < SNAP && Math.abs(speed) < SNAP * 20)) return { p: goal, v: 0 };
  return { p: next, v: speed };
}

/**
 * Loading passes for a sequence: lists of frame indexes, each frame in one list only.
 * The last frame always goes in the first pass, so both ends are there from the start.
 */
export function loadPasses(count, strides = STRIDES) {
  const seen = new Set();
  return strides.map((stride, i) => {
    const pass = [];
    const add = (index) => { if (index >= 0 && !seen.has(index)) { seen.add(index); pass.push(index); } };
    for (let index = 0; index < count; index += stride) add(index);
    if (i === 0) add(count - 1);
    return pass;
  });
}

/**
 * Takes the next frame to load out of `passes` (it is removed): from the first pass that still
 * has frames, the one nearest to `here`. Frames behind the camera count double. Only the first
 * `depth` passes are looked at. Returns -1 when there is nothing to load.
 */
export function takeNext(passes, here, { direction = 1, depth = passes.length } = {}) {
  const pass = passes.slice(0, depth).find((list) => list.length);
  if (!pass) return -1;
  const cost = (index) => Math.abs(index - here) * ((index - here) * direction < 0 ? 2 : 1);
  let best = 0;
  for (let i = 1; i < pass.length; i += 1) if (cost(pass[i]) < cost(pass[best])) best = i;
  return pass.splice(best, 1)[0];
}

/** Index of the stop the viewer is at: the one whose position is nearest to the progress. */
export function stopAt(stops, progress) {
  const p = clamp01(progress);
  let best = 0;
  stops.forEach((stop, i) => {
    if (Math.abs(stop.at - p) < Math.abs(stops[best].at - p)) best = i;
  });
  return best;
}

/** Progress of the next stop (direction 1) or the previous one (-1); the ends when there is none. */
export function stopBeyond(stops, progress, direction) {
  const p = clamp01(progress);
  const margin = 0.005; // standing on a stop is not "before" it
  if (direction > 0) return stops.find((stop) => stop.at > p + margin)?.at ?? 1;
  return stops.findLast((stop) => stop.at < p - margin)?.at ?? 0;
}

/** Frame to show when `index` is not available: the nearest one `has` accepts, or -1. */
export function nearestAvailable(has, index, count) {
  for (let d = 0; d < count; d += 1) {
    if (index - d >= 0 && has(index - d)) return index - d;
    if (index + d < count && has(index + d)) return index + d;
  }
  return -1;
}

/** Source rectangle that makes an image cover a box (like CSS object-fit: cover). */
export function coverRect(srcW, srcH, dstW, dstH) {
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const sw = dstW / scale;
  const sh = dstH / scale;
  return { sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh };
}

/** Least-recently-used map; `onEvict(key, value)` lets the owner release what it held. */
export class Lru {
  constructor(limit, onEvict = () => {}) {
    this.limit = limit;
    this.onEvict = onEvict;
    this.map = new Map();
  }
  has(key) { return this.map.has(key); }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  set(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    while (this.map.size > this.limit) {
      const [oldKey, oldValue] = this.map.entries().next().value;
      this.map.delete(oldKey);
      this.onEvict(oldKey, oldValue);
    }
  }
  clear() {
    for (const [key, value] of this.map) this.onEvict(key, value);
    this.map.clear();
  }
  get size() { return this.map.size; }
}

const DECODED_LIMIT = 60; // 1280×720 bitmaps are ~3.7 MB each: keep a window, not the whole ride
const DECODED_LIMIT_LIGHT = 20;
const CONCURRENCY = 6;
const LOOKAHEAD = 12; // loaded frames decoded ahead of the camera
const GIVE_UP_AFTER = 6; // failed requests, with none that worked, before saying the tour is missing
const MAX_CANVAS_WIDTH = 1920; // the frames are 1280 wide: a bigger canvas only costs work

export class WalkView {
  /**
   * @param canvas   target <canvas>
   * @param def      tour data: { dir, frames, stops }
   * @param options  { reduced, light, onReady(), onError() }
   *   reduced: no camera movement, only the still of each stop. light: half of the frames.
   */
  constructor(canvas, def, { reduced = false, light = false, onReady = () => {}, onError = () => {} } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.def = def;
    this.reduced = reduced;
    this.onReady = onReady;
    this.onError = onError;
    this.count = def.frames;
    this.target = 0;
    this.progress = 0;
    this.speed = 0;
    this.lastTime = 0;
    this.blobs = new Map(); // index -> compressed bytes
    this.decoding = new Set();
    this.bitmaps = new Lru(light ? DECODED_LIMIT_LIGHT : DECODED_LIMIT, (_, bitmap) => bitmap.close?.());
    this.abort = new AbortController();
    this.passes = reduced
      ? [[...new Set(def.stops.map((stop) => frameForProgress(stop.at, this.count)))]]
      : loadPasses(this.count, light ? LIGHT_STRIDES : STRIDES);
    // Only the first pass (1 frame in 8) is asked for at first. The rest follows as soon as the
    // first picture is on screen, so the first scroll already finds the frames; the light version
    // (phones, data saver) and reduced motion wait for the visitor to move.
    this.eager = !light && !reduced;
    this.moved = false;
    this.active = 0;
    this.failures = 0;
    this.ready = false;
    this.failed = false;
    this.lastDrawn = -1;
    this.lastSize = '';
    this.raf = 0;
    this.destroyed = false;
    this.tick = this.tick.bind(this);
  }

  start() {
    this.pump();
    this.raf = requestAnimationFrame(this.tick);
  }

  setTarget(p) {
    this.target = this.reduced ? this.def.stops[stopAt(this.def.stops, p)].at : clamp01(p);
    if (!this.moved && this.target > SNAP) { this.moved = true; this.pump(); }
  }

  get direction() { return Math.sign(this.target - this.progress) || 1; }

  /** Starts loads until CONCURRENCY are in flight. */
  pump() {
    while (!this.destroyed && !this.failed && this.active < CONCURRENCY) {
      const here = frameForProgress(this.progress, this.count);
      const all = this.moved || (this.eager && this.ready);
      const index = takeNext(this.passes, here, { direction: this.direction, depth: all ? this.passes.length : 1 });
      if (index < 0) return;
      this.fetchFrame(index);
    }
  }

  async fetchFrame(index) {
    this.active += 1;
    try {
      const response = await fetch(frameUrl(this.def.dir, index), { signal: this.abort.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      if (this.destroyed) return;
      this.blobs.set(index, blob);
      // The first pass is decoded as it arrives, so a jump finds something near to show.
      if (!this.ready || this.bitmaps.size + this.decoding.size < this.bitmaps.limit / 2) this.decode(index);
    } catch {
      this.failures += 1; // tolerated: the nearest loaded frame is shown instead
    } finally {
      this.active -= 1;
      this.checkMissing();
      this.pump();
    }
  }

  /** Gives up when nothing has loaded: the folder is missing or there is no connection. */
  checkMissing() {
    if (this.destroyed || this.failed || this.ready || this.blobs.size || this.decoding.size) return;
    const nothingLeft = this.active === 0 && this.passes[0].length === 0;
    if (this.failures < GIVE_UP_AFTER && !nothingLeft) return;
    this.failed = true;
    this.abort.abort();
    this.onError();
  }

  async decode(index) {
    if (this.destroyed || this.bitmaps.has(index) || this.decoding.has(index) || !this.blobs.has(index)) return;
    this.decoding.add(index);
    try {
      const bitmap = await createImageBitmap(this.blobs.get(index));
      if (this.destroyed) { bitmap.close?.(); return; }
      this.bitmaps.set(index, bitmap);
      if (!this.ready) { this.ready = true; this.onReady(); this.pump(); }
    } catch {
      this.blobs.delete(index); // undecodable: treat as missing
      this.failures += 1;
    } finally {
      this.decoding.delete(index);
      this.checkMissing();
    }
  }

  /** Decodes the loaded frame nearest to the camera and the next few in the direction of travel. */
  decodeAround(index) {
    const nearest = nearestAvailable((i) => this.blobs.has(i), index, this.count);
    if (nearest < 0) return;
    this.decode(nearest);
    const step = this.direction;
    for (let i = nearest + step, found = 0; i >= 0 && i < this.count && found < LOOKAHEAD; i += step) {
      if (this.blobs.has(i)) { found += 1; this.decode(i); }
    }
  }

  tick(now) {
    if (this.destroyed || this.failed) return;
    const dt = Math.min(0.1, Math.max(0, (now - (this.lastTime || now)) / 1000)); // a paused tab must not jump
    this.lastTime = now;
    if (this.reduced) {
      this.progress = this.target;
    } else {
      const maxSpeed = MAX_FRAMES_PER_SECOND / Math.max(1, this.count - 1);
      ({ p: this.progress, v: this.speed } = glide({ p: this.progress, v: this.speed }, this.target, dt, { maxSpeed }));
    }
    const index = frameForProgress(this.progress, this.count);
    this.decodeAround(index);
    this.draw(index);
    this.raf = requestAnimationFrame(this.tick);
  }

  draw(index) {
    const { canvas, ctx } = this;
    const width = Math.max(1, canvas.clientWidth);
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, MAX_CANVAS_WIDTH / width));
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const shown = nearestAvailable((i) => this.bitmaps.has(i), index, this.count);
    const size = `${w}x${h}`;
    if (shown < 0 || (shown === this.lastDrawn && size === this.lastSize)) return;
    const bitmap = this.bitmaps.get(shown);
    const { sx, sy, sw, sh } = coverRect(bitmap.width, bitmap.height, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, w, h);
    this.lastDrawn = shown;
    this.lastSize = size;
  }

  /** Stops the loop, aborts pending loads and releases every frame. */
  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.abort.abort();
    this.passes = [[]];
    this.blobs.clear();
    this.bitmaps.clear();
    this.decoding.clear();
    this.canvas.width = 1;
    this.canvas.height = 1;
  }
}
