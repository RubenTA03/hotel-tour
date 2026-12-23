// Copies the files the site needs into demo/ — the folder that gets published.
// The site has no build step, so this is a plain copy that leaves out tests, tools, the
// working material and any tour folder no walkthrough uses.
// It also lists the frames and card pictures that are still missing.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOURS } from '../js/tours.js';
import { ROOM_TYPES, ZONES } from '../js/hotel-data.js';
import { frameUrl } from '../js/walk.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'demo');
const parts = ['index.html', 'css', 'js', 'assets'];
const tourDirs = new Set(Object.values(TOURS).map((tour) => tour.dir));

function isPublished(source) {
  const path = relative(root, source).split(sep).join('/');
  const [, dir] = path.match(/^(assets\/tour3d\/[^/]+)/) ?? [];
  return !dir || tourDirs.has(dir);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const part of parts) {
  if (!existsSync(join(root, part))) throw new Error(`Missing ${part}`);
  cpSync(join(root, part), join(out, part), { recursive: true, filter: isPublished });
}

function size(dir) {
  return readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    const path = join(dir, entry.name);
    return sum + (entry.isDirectory() ? size(path) : statSync(path).size);
  }, 0);
}
console.log(`demo/ ready: ${(size(out) / 1024 / 1024).toFixed(1)} MB`);

for (const [id, { dir, frames }] of Object.entries(TOURS)) {
  let missing = 0;
  for (let i = 0; i < frames; i += 1) if (!existsSync(join(out, frameUrl(dir, i)))) missing += 1;
  if (missing) console.warn(`NOT READY  ${id}: ${missing} of ${frames} frames missing in ${dir}`);
}
for (const id of [...Object.keys(ROOM_TYPES), ...Object.keys(ZONES)]) {
  if (!existsSync(join(out, `assets/img/thumb-${id}.jpg`))) console.warn(`NOT READY  missing picture assets/img/thumb-${id}.jpg`);
}
