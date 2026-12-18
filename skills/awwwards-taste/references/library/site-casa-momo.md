# casamomo.at — scrolling plays a slow apartment film and unfolds editorial spreads on alternating fields

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-02 (seen on awwwards.com).

- **id:** `site-casa-momo` · **kind:** site · **url:** https://www.casamomo.at/ · **captured:** 2026-12-18
- **surface:** landing (boutique apartments) · **axes:** Cinematic / photographic · realism 3–4 · Editorial grid · Scroll-linked formation (scrubbed video) + Ambient life
- **tech seen:** Lenis (runtime, dom), Framer (runtime) · no WebGL/canvas measured

## Mechanism (draft)
Scrolling walks a filmed apartment tour: a room film plays behind the hero, a paused video scrubs with the wheel, and spreads for the apartment list, the host, the philosophy and reviews follow on alternating dark, cream and terracotta fields.

## First viewport
H1: "Casa Momo – Designer Apartments in Graz". Measured CTAs: "Skip to content"; visible controls: "Book Now", "Book Your Stay", nav "Apartments", "About", "Contact". `hero-1440.png`: a dark room photo/film with a green lamp on a design book; giant cream "CASA" top-left and "MOMO" bottom-right; header top-right with nav and the cream "Book Now ↗" pill; bottom-left "Boutique Apartments in the Historic Center of Graz" and "Book Your Stay ↗". `hero-390.png`: "CASA MOMO" + Menu label, room photo, and the start of "My Philosophy" below. Measured page: 21.5 viewports tall, 16 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip)
Hero room footage → centred statement "Between quiet minimalism and warm coziness a space emerges where you can arrive, breathe and let go." over a rounded interior image → "Apartments" with an asymmetric image grid of apartment cards → sticky stacked apartment cards (Boutique N°1–4, Loft N°1–2, Garden N°1, Loft N°3…) → "Hi, I'm Moritz" with his portrait → dark "Feel at Home. Beautifully." with a lamp and objects → cream statement "a temporary home deserves just as much care as your own home." with a rounded room photo → "My Philosophy" panels (1 Design dark, 2 Warmth terracotta, 3 cream) → "Recent Reviews" three cream cards → "Locations" building photo → terracotta footer with a cropped giant "CASA MOMO" wordmark, contact links and legal line.

## Layout and navigation
- Max container ~—px · breakpoints 809, 810px · section padding 0px / 0px; 256px / 0px; 256px / 64px; 32px / 256px; 64px / 256px · gaps 10px, 6px, 12px, normal 6.048px, 3px, 24px
- Fixed/sticky: `a.casa-skip` (fixed, 134×43); `header.framer-bg7hsc` (fixed, 1440×110); `div.framer-1a8ghlr-container.hidden-o5o8qi` (fixed, 20×20)
- At 390px: menu button not found by the DOM probe (hero-390 still shows a "Menu" label); horizontal overflow no
- Scroll evidence measured with `--deep`: scrubbed video (high; a paused video changed time between scroll steps). Files fetched while scrolling: 8 requests, 323 KB (Image 8). Ambient life at rest: 91.13% of pixels change in 1.2 s.
- Navigation: fixed 110px header; the measured nav labels carry doubled letters ("Apartments A A p p a r r t t m m e e n n t t s s"), and hovering "Apartments" changes children (3) and 21.47% of pixels. Two persistent booking pills; skip link present.

## Type, colour, material
- Lay Grotesk Regular for display and text at 135, 112.5, 72, 43.2, 28.8, 21.6, 18, 16, 15 and 13.5px; fonts loaded also EL PACRE Regular 400, Inter 400, Inter Placeholder normal · font-display: swap.
- Text colours: `#0e1201`, `#fff0ca`, `#bc6f45`, `#0e120199`, `#fff0cacc`. Backgrounds: `#0e1201`, `#fff0ca`, `#964317`, `#bc6f45` (body `#0e1201`).
- Radii: 2px ×17, 4px ×15, 64px ×14 · shadows: none · blend/filters: soft-light, backdrop blur(32px), blur(0px), backdrop blur(8px).
- CSS custom properties are mostly hashed `--token-…` colours plus `--casa-p1-size: 24px`, `--casa-p1-lh: 1.2em`, `--casa-phone: 1`.
- Reading: near-black olive, cream and two clay/terracotta fields; one grotesk for everything; warm interior photography/film supplies the texture and light; images and cards use small radii and 64px rounded rooms.

## How it is made
Lenis (runtime, dom) and Framer (runtime); no WebGL/canvas, no 3D/model files. Videos: 6,097 KB, 21 KB, 0 KB. Weight: 67 requests, 10,863 KB (Document 2/57 KB, Script 17/376 KB, Font 3/105 KB, Image 38/4,203 KB, Media 3/6,118 KB); third parties: hn1voalbgqbviafn.public.blob.vercel-storage.com, framerusercontent.com, events.framer.com, framer.com, app.framerstatic.com. Reading: Framer page with photo/video assets and Lenis; no Blender needed.

## Motion and interaction
- CSS transitions: — · CSS animations: — · @keyframes 3 (casa-pulse, casa-scroll-hint, __framer-editorbar-spinner-spin)
- Durations: .01ms×2, 2.55s×1, 2.4s×1, 0.4s×1, 600ms×1, 0s×1, 0.6s×1 · easings: cubic-bezier(0.66,0,0,1)×1, cubic-bezier(0.45,0,0.55,1)×1, ease-out×1, cubic-bezier(0.52,0,0,1)×1.
- Ambient life: 91.13% of pixels change in 1.2 s with nobody touching it; rAF 180/s at idle; WAAPI calls 23; audio contexts 0. Listeners include resize×77, visibilitychange×15, pointerdown×12, scroll×12, keydown×10, wheel×10, touchmove×9.
- **Cursor:** teardown says native, with values a 1×1 data URL and none×2431; no follower to time.
- **Hover:** Home changes outside computed style, 5.23%; Apartments children changed (3), 21.47%; Skip to content 0.36%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (2px solid rgb(255, 240, 202); 10 checked by pixels); first stop "Skip to content".

## Take / do not take
- **Take:** a filmed room as hero with the wordmark split across opposite corners; a scroll-scrubbed video passage; three flat fields (near-black, cream, terracotta) alternating with giant single-family type; apartment names as numbered cards and an owner-intro chapter as trust; skip link and visible 2px focus.
- **Do not take:** the rooms, photos or videos, the Casa Momo name and host, the exact palette, the copy, the Framer runtime.

## Known weaknesses (measured)
- LCP 620ms (span) · CLS 0.012 · long tasks 0 (longest 0ms).
- No-JS: 4,891 characters of text and an h1 (`nojs.png`) · reduced motion: 0 animations running, rAF 180/s, 0% of pixels change in 1.2 s → **a render loop or ticker runs, but nothing visibly changes**.
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 0 · skip link yes · landmarks header, nav, main, footer.
- Weight: 67 requests / 10,863 KB including three videos and 38 images.
