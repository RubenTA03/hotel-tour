// The walkthroughs of the hotel, as plain data (no DOM). Each one is an image sequence
// rendered in Blender and moved by the scroll (see walk.js):
//   { kind: 'walk', dir, frames, stops: [{ frame, at }] }
//   frame = number of the rendered image (1 to `frames`), at = the same point as progress (0-1).
// The name and text of each stop live in i18n.js (tours.<id>), in the same order.
// If a folder has not been rendered yet, the page says so and goes on (see WalkView.onError).

const walk = (folder, frames, stopFrames) => Object.freeze({
  kind: 'walk',
  dir: `assets/tour3d/${folder}`,
  frames,
  stops: Object.freeze(stopFrames.map((frame) => Object.freeze({ frame, at: (frame - 1) / (frames - 1) }))),
});

export const TOURS = Object.freeze({
  // Double: corridor, bathroom, bedroom, reading corner, terrace.
  'room-standard': walk('doble2', 400, [1, 185, 300, 340, 400]),
  // The other three: door, bathroom, bedroom, sitting area or window, terrace.
  'room-twin': walk('estandar', 260, [1, 112, 155, 200, 260]), // shown as "Estándar" / "Standard"
  'room-superior': walk('senior', 260, [1, 112, 150, 196, 260]), // shown as "Sénior" / "Senior"
  'room-suite': walk('junior', 260, [1, 112, 170, 202, 260]), // shown as "Suite Júnior" / "Junior Suite"

  'zone-lobby': walk('recepcion', 300, [1, 130, 215, 300]),
  'zone-restaurant': walk('restaurante', 200, [1, 60, 112, 150, 200]),
  'zone-pool': walk('piscina', 200, [1, 60, 140, 200]),
  'zone-gym': walk('gimnasio2', 200, [1, 72, 96, 150, 200]),
  'zone-spa': walk('spa', 200, [1, 50, 105, 160, 200]),
});
