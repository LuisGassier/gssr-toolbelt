# aptransit.co — the whole product is one live dark map of the New York subway: trains as moving markers, a route sheet on demand and a side drawer

> **Draft.** Measured facts from `teardown.mjs --deep` and from five recorded states (`shoot.mjs --steps`: map, tap a station, focus the destination field, open the routes sheet, open the side menu; 2026-12-18). Mechanism, states and take / do-not-take are a first reading by Claude from the teardown and the state strip; the owner should review. Awwwards Honorable Mention, 2026-09-12 (seen on the awwwards.com listing, no other award checked). The page does not scroll: the wheel zooms the map, so the scroll strip is not meaningful.

- **id:** `site-ap-transit` · **kind:** site · **url:** https://aptransit.co · **captured:** 2026-12-18
- **surface:** app / dashboard (a real transit app on the web) · **axes:** dark base map with saturated route colours and emoji status chips · realism 2 · Canvas / map · pan and zoom, with sheets over the map
- **tech seen:** anime.js · canvas contexts webgl and 2d, one full-viewport canvas 1440×900 · map data from `api.mapbox.com` (the map library itself was not identified) · weather from OpenWeather

## Mechanism (draft)
The interface is a single full-screen map that never changes page: live trains move along the lines as coloured route bullets, and every other control (search, routes, menu, weather, status) floats over it as a glass chip or a sheet.

## First viewport
H1 in the DOM: "NYC Subway Live Map 3D" (the page is a map, the h1 is not shown). `hero-1440.png`: a dark grey map of Manhattan, Brooklyn and Hoboken with every subway line drawn in its official colour and a lettered/numbered bullet on every train; top-left a round menu button, an info button and an Instagram button; a top bar "Download App — Download our app on the App Store or Google Play"; top-right a weather chip "44°F"; bottom-left a live counter "57943 Police Presence" with an emoji; bottom-centre a two-field search "Your Location → Destination" with close buttons, a locate-me button and a bookmark button bottom-right.

## States (from the recorded steps)
1. **Map at rest** — trains and stations visible, nothing selected.
2. **Tap on the map** — no visible change at the point tried (a station pop-up was not found).
3. **Focus "Destination"** — a bottom sheet "Routes" slides up with the two fields (location, destination) and a close button; the map stays visible above it.
4. The sheet stays open while the map keeps animating.
5. **Menu** — a left drawer over blurred map: Map, Download, Roadmap, Analytics, Art Objects, About Us, Contact Us, Settings, Language.

## Layout and navigation
- Fixed: `ul#nav-mobile.sidenav` (350×900, the drawer). The route sheet is `div#modalMtaSearchRoute.modal.bottom-sheet`.
- Navigation: the map itself, a drawer for secondary pages, a bottom sheet for the one task (find a route). No page transitions.
- At 390px: no menu button found by the teardown (the drawer toggle is the round button); horizontal overflow no.
- Scroll measured: virtual (high; `scrollY` stays 0 and 27.9% of pixels change per wheel step: it is the map zooming), canvas/WebGL driven (medium). 16 requests / 955 KB during the wheel steps (tiles).

## Type, colour, material
- Futura Medium for UI (12–30px; 30px/500 for the drawer links, 16px for status chips, 12px for fine print) and Material Icons Round for the glyphs.
- Colours: black base (`#000000`), glass chips `#141414cc`, text `#ffffff`, `#9e9e9e`, `#616161`; the MTA line colours (red, green, purple, blue, orange, yellow, grey) are the only saturated colours.
- Radii 50% ×7, 50px ×3, 8px ×3 · shadows `rgba(0,0,0,.35) 0 2px 8px` · `backdrop-filter: blur(14px) saturate(1.6)` on every chip and sheet.
- Reading: a night-mode map used as the entire background; colour belongs to the data, chrome stays grey glass.

## How it is made
178 requests, 4.8 MB: Fetch 123/3.3 MB (map tiles and live feeds), Script 11/703 KB, Font 6/396 KB, Image 22/286 KB. Third parties: `api.mapbox.com`, `events.mapbox.com`, `openweathermap.org`, analytics. No 3D model files. A person without Blender reaches it with a dark vector-map style (the site fetches from Mapbox), a GeoJSON of the lines, a markers layer updated from the live feed, and plain HTML chips over the canvas.

## Motion and interaction
- 197 @keyframes (the animate.css set: bounce, flash, pulse, rubberBand, shake, tada…), `opacity 0.2s ease` ×196; most motion is the map's own: trains advance continuously.
- At rest: 2.23% of pixels change in 1.2 s (the page moves on its own); a render loop runs constantly; reduced motion: 8 animations still run.
- Listeners include `mousedown` ×434 (probably one per map marker), `mousemove`, `wheel`, `keydown`, `pointerdown`.
- **Cursor:** native `grab` (×197) over the map and pointer over chips.

## Take / do not take
- **Take:** a product whose interface is one surface (the map) with floating glass chips and one bottom sheet for the single task; a dark base map so data colour carries the meaning; live counters as chips; a drawer for everything secondary; a data-first first screen with no hero.
- **Do not take:** the NYC subway data and line colours, the police-presence chip, the "Download App" banner, the animate.css bounce set.

## Known weaknesses (measured)
- LCP 1,412ms · **CLS 0.915** · long tasks 11 (longest 287ms).
- No-JS: 460 characters with an h1 · reduced motion: 8 animations still run, 1.72% of pixels change in 1.2 s.
- Accessibility basics: h1×1 · images without alt 2 · links without a name 9 · skip link no · landmarks nav, main; a map of 400+ markers has no text equivalent.
- Overlay: the routes bottom sheet has a close control (design).
- Not measured: a station detail, a computed route, and the 390px state.
