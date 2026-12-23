# Hotel Salnera — scroll-driven hotel tour (fictional hotel)

![Screenshot](docs/screenshot.jpg)

**Live demo:** https://rubenta03.github.io/portfolio/hotel-tour/
**Source:** https://github.com/RubenTA03/hotel-tour
**Full portfolio:** https://rubenta03.github.io/portfolio/

A single-page website for **Hotel Salnera**, an invented hotel set in San Agustín (Gran Canaria), where the building in the facade photo really stands. You land on a real photo of
the whole building, scroll to zoom the camera into it, pick a floor, open its floor plan, walk through a
room or a shared space in 3D, and book. It is a portfolio project built to show hand-written
frontend work: plain HTML, CSS and vanilla JavaScript ES modules, with no framework, no dependencies and
no build step.

> **Honest note:** Hotel Salnera does not exist. The hotel, its prices, the reviews and the room
> occupancy are invented. The facade is a real photograph (credited). The rooms and shared spaces are **3D
> recreations made with code** (Python scripts for Blender), using photographs of real hotels as a reference;
> those photographs are not included here. The tours say so on screen. There is no backend: nothing is sent
> anywhere, availability is simulated and bookings live only in your browser's `localStorage`.

> Built with AI assistance (Claude Code), with the author reviewing and testing the result. All data in it is fictional.

## What it does

1. **Landing.** A real photo of the hotel building fills the screen. Scrolling zooms the camera into the
   building; a sign asks you to click a floor.
2. **Pick a floor.** Floors light up on hover and are clickable. The same floors are also a keyboard-accessible
   list next to the building, with the number of free rooms for the chosen dates.
3. **Floor plan.** Clicking a floor opens a plan drawn in SVG by code. Rooms taken on the chosen dates are
   hatched (the occupancy is seeded demo data). Hovering a room shows its features and price for those dates.
4. **Room tour.** Clicking a room (or "Step in and walk") starts a 3D walkthrough: a sequence of rendered
   frames moved by the scroll, as if the camera were on a rail. A progress bar has one labelled button per stop.
   At the end, a button books that room.
5. **Shared spaces.** Reception and lobby, restaurant, pool, gym and spa work the same way.
6. **Booking demo.** Dates, guests, price by season, weekend and floor, optional breakfast, VAT shown as a
   breakdown, validation, and a rule that a taken room cannot be booked. A confirmation gives a locator
   (for example `SAL-7K3QXD`); "My bookings" lists them and lets you cancel. Everything is saved only in
   `localStorage`.
7. **The rest of the page.** Rooms, spaces, services, a location section with the real Google Maps of the building and real distances,
   fictitious reviews marked as such, a FAQ and a contact form that validates and sends nothing.
8. **Spanish / English** switch for all text, with number, currency and date formats from `Intl`.

## What it demonstrates

| Area | How |
| --- | --- |
| Image-sequence walkthrough | `js/walk.js` turns scroll progress into a frame and draws it on a 2D `<canvas>` (cover-fit, `devicePixelRatio`) |
| Movement | A critically damped spring follows the scroll: it starts and stops gently, never overshoots, has a top speed, and uses real elapsed time, so it is the same on 60 Hz and 144 Hz screens |
| Progressive loading | 1 frame in 8 on opening; as soon as the first picture is on screen, 1 in 4, 1 in 2 and then all, always nearest to the camera first. Phones and data-saver connections wait for the visitor to move and skip every other frame. Until a frame arrives, the nearest one is shown |
| Bounded memory | Compressed frames are kept, but only a window of decoded bitmaps. Closing the tour aborts the loads and releases everything |
| Failing well | If the images of a tour are missing, a few requests are enough to notice: the page says so and keeps the way out and the booking button |
| Scroll-driven hero | The zoom into the building is a pure function of the scroll position, with easing |
| Generated SVG | Floor plan (rooms, corridor, lift, stairs, hatch pattern) is built from data by code |
| Domain logic kept pure | Prices, seasons, availability, validation and the demo occupancy live in DOM-free modules (`js/booking.js`, `js/hotel-data.js`, `js/tours.js`) and are unit-tested |
| i18n | ES/EN dictionary (`js/i18n.js`) with placeholder substitution; sets `<html lang>`, title and meta description; choice saved in `localStorage` |
| Accessibility | Native `<dialog>` elements, floor list and rooms reachable by keyboard, `aria-live` regions for the room card and tour captions, skip link, text alternatives. With `prefers-reduced-motion` the camera does not travel: each stop is shown as a still |
| Security | Strict Content-Security-Policy, no inline scripts or styles, text always inserted as text nodes, stored bookings validated on load |

## Structure

```
hotel-tour/
├── index.html           the single page (Spanish text filled in by JavaScript, CSP in a <meta>)
├── css/styles.css       all styles
├── js/
│   ├── app.js           page behaviour: hero zoom, floor sheet, plan, tours, booking, my bookings, contact
│   ├── hotel-data.js    hotel, room types, levels, zones, floor-plan geometry (pure data)
│   ├── booking.js       dates, price, availability, validation, locator, demo occupancy (pure)
│   ├── tours.js         the nine walkthroughs: folder, number of frames and stops (pure data)
│   ├── walk.js          the player: scroll -> frame, movement, loading order, canvas (pure logic + WalkView)
│   └── i18n.js          Spanish and English strings and translate()
├── assets/
│   ├── tour3d/<space>/  rendered frames of each walkthrough (f_001.webp, f_002.webp ...)
│   └── img/             facade photos and card thumbnails
├── test/                booking.test.js, site.test.js, walk.test.js
└── tools/
    ├── serve.js         tiny static server for local preview
    └── build-demo.js    copies the site into demo/ (the publishable folder)
```

## Run it locally

ES modules do not load from `file://`, so serve the folder over HTTP:

```bash
npm run serve        # node tools/serve.js -> http://localhost:4178/ (listens on 127.0.0.1)
# or any static server, e.g.: python -m http.server 4178
```

No `npm install` is needed: there are no dependencies, and the tools use only Node built-ins (Node 18+).

## Tests

```bash
npm test             # node --test "test/*.test.js" (Node built-in runner)
```

63 tests:

- `test/booking.test.js` covers the hotel model and the rules: nine rooms per room level with unique ids,
  each room type only on its floors and side (doubles always face the sea, the two junior suites on the top
  floor), one accessible room per level, plan rectangles inside the plan and never overlapping, strict date
  parsing, nights across month ends and daylight-saving changes, seasons, weekend nights, quotes with breakfast
  and VAT, overlapping stays, validation errors, locator shape and the seeded demo occupancy (repeatable,
  valid, never double-booking a room).
- `test/site.test.js` checks that every room type and shared space has a walkthrough, that Spanish and English
  have exactly the same keys, that the page keeps a strict Content-Security-Policy with no inline code, that no
  HTML is built from text, and that only the demo bookings and the language are stored.
- `test/walk.test.js` covers the player: progress to frame, movement (no overshoot, no speed jumps, same on any
  screen), loading passes for 200 to 400 frames, nearest-first order, stops in range and in order with their
  text in both languages, and, with a fake browser, what is requested on opening, on moving, with reduced
  motion and when a folder is missing, and that closing frees everything.

The tests do not need the rendered frames; they only report which ones are missing. The canvas drawing and the
DOM wiring (focus, dialogs, scroll) are not covered by automated tests; they were checked in a browser.

## Build the demo folder

```bash
npm run build        # node tools/build-demo.js
```

The site has no real build step. This command copies `index.html`, `css/`, `js/` and `assets/` into
`demo/`, leaving out tests, tools and working material, and lists any frame or picture still missing.
`demo/` is the folder that gets published. All paths are relative, so it works from a subfolder (for example
GitHub Pages).

## Security

- **Content-Security-Policy** in a `<meta>` tag: `default-src 'self'`, scripts and styles only from the
  site itself (no inline code, no `eval`), images from the site and `data:`, no plugins, `base-uri 'none'`
  and `form-action 'none'`.
- **Nothing is sent.** The contact form and the booking only validate and store locally; `form-action 'none'`
  blocks a real submission even if the script fails.
- **Text is inserted as text.** The page builds its elements with a small helper that sets `textContent`;
  a test fails if the page code ever uses `innerHTML`, `insertAdjacentHTML`, `document.write` or `eval`.
- **No third party by default.** The Google map is only requested when the visitor presses "Show the map".
- **Only two things are stored**, both in `localStorage`: the demo bookings and the chosen language.
- **Stored data is not trusted.** Bookings read from `localStorage` are filtered on load (locator format,
  known room, real dates, at least one night, integer guests).
- **Local preview server** (`tools/serve.js`): listens on 127.0.0.1 and refuses paths outside the folder.

Known limit: a `<meta>` CSP cannot set `frame-ancestors`, so the page can be framed.

## 3D walkthroughs

They are **not photographs**. Each space is built, lit and filmed by Python scripts that drive Blender. The
method: look at photographs of real hotels, work out the camera and the measurements, rebuild the place by code
and compare both side by side. The photographs are only a reference: they are not included and no texture was
taken from them. Some textures, plants and objects are CC0 assets from Poly Haven (see `CREDITS.md`).

A tour is one line of data in `js/tours.js` (folder, number of frames, frame of each stop) plus its texts in
`js/i18n.js`. While you walk, the arrow keys move a little, Page Up, Page Down and Space go from stop to stop,
and Home and End go to the ends. The page labels every tour "3D rendering" ("Recreación 3D"). The Blender
sources are kept in `assets-src/` and are not published.

## Browser support

Current Chrome, Edge, Firefox and Safari. The walkthroughs need a 2D canvas, WebP and `createImageBitmap`.

## Resumen en español

Hotel Salnera es un hotel **inventado**, situado en San Agustín (Gran Canaria), donde está de verdad el edificio de la foto, y este proyecto es una demostración de portfolio:
una foto real del edificio, un scroll que acerca la cámara, un plano por plantas dibujado con SVG, recorridos en 3D
por las habitaciones y los espacios comunes, y una reserva de prueba que funciona solo en el navegador. Los
recorridos no son fotos: son recreaciones hechas por código (Python y Blender) tomando como referencia
fotografías de hoteles reales, que no se incluyen. Se mueven con el scroll, como una cámara sobre un raíl. Está
hecho con HTML, CSS y JavaScript sin frameworks, sin dependencias y sin paso de compilación, con 63 tests en el
ejecutor de Node. Los precios, las reseñas y la ocupación son inventados y no se envía nada a ningún servidor.

## Limitations

- No backend, so availability is simulated and bookings exist only in the visitor's browser.
- The location section can load the real Google Maps of that building and gives real road and walking
  distances (calculated from OpenStreetMap data); everything else about the hotel is invented.
- The walkthroughs follow a fixed rail: you choose where to stop, not where to look.
- The frames are 1280x720 images, so on very large screens they look softer than a real-time 3D scene, and a
  whole tour is a download of several megabytes (that is why it is loaded little by little).
- The spaces are recreations of a fictional hotel: details may differ from any real place.

## Credits and licence

The code is MIT (see `LICENSE`). The facade photo is from Wikimedia Commons (CC BY-SA 4.0). The walkthroughs are
the author's own renders, with some CC0 assets from Poly Haven. Authors and links are in `CREDITS.md`.
