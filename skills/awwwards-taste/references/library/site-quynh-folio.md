# quynh.moe — scrolling flips a split-screen portfolio index while a dial and clock track the current project

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-17 (seen on awwwards.com).

- **id:** `site-quynh-folio` · **kind:** site · **url:** https://quynh.moe/ · **captured:** 2026-12-18
- **surface:** landing (a product & web designer's folio) · **axes:** Instrument / HUD over a lit illustration · realism 1–2 · Index + detail · Scroll-linked formation
- **tech seen:** React (runtime), Lenis (dom), GSAP (bundle), ScrollTrigger (bundle) · canvas contexts: 2d, webgl2 · canvases 529×768 absolute, 1488×948 fixed

## Mechanism (draft)
A single fixed split screen: the left black panel runs a numbered radial index, a live clock and tiny utility controls while the wheel swaps the right-hand stage through one project after another.

## First viewport
H1: "Quynh Cao (Zizi) - Folio". CTAs: —. Nav labels measured: "W O R K", "A B O U T", "P L A Y G R O U N D", email. Left: a rounded black panel with "NAM DINH, VIETNAM" top, a radial tick dial numbered 00–06 and a large live clock ("03:48" in `hero-1440.png`), "INVERT COLOR" and "SOUND: —" at the bottom. Right: an illustration of a person in a pink knit sweater against clouds and trees, the top navigation, project labels ("Web Design", "Mobile Application", "Trip.Social", "Chat Artify", "RunX Ring"), "01" and "2025". Page 1 viewport tall, 2 sections; scroll: no page scroll (single screen or virtual scroll). The consent section was removed by the teardown.

## Journey (from the strip)
The strip is a loop rather than a one-way story (16 frames; the capture reports "the page never came to rest", 81 distinct steps): the left panel and dial stay in place while the clock advances 03:48 → 03:51 and the right stage cycles through project cards in order — illustrated portrait → a flight-booking app mockup on a gallery wall (Travala Travel) → car by a mountain road → tote bag on a chair → two hands holding a ring (RunX Ring) → app on a phone → car → tote bag → portrait → phone → car → phone … DOM project labels include Chat Artify, RunX Ring, Monster Chat App and Travala Travel (all 2025).

## Layout and navigation
- Max container ~—px · breakpoints 600, 601, 900, 901, 1200px · section padding 32px / 32px; 0px / 0px · gaps 16px, 6px, 8px, 24px
- Fixed/sticky: `div.home` (fixed, 1440×900); `canvas.film-grain` (fixed, 1488×948)
- At 390px: menu button `button.mobile-nav-toggle`; horizontal overflow no; `menu-390.png` captured
- Scroll measured: virtual scroll (high; `scrollY` stayed 0, 31.14% of pixels changed per wheel step), a full-viewport canvas/WebGL scene driven by virtual scroll (medium), DOM transforms ~26 elements per step (medium). Files fetched while scrolling: 1 request, 3 KB (Script 1).
- Navigation: top-right WORK / ABOUT / PLAYGROUND and email; bottom utilities INVERT COLOR and SOUND; the left dial and numbered ticks serve as the project index/progress.

## Type, colour, material
- Helvetica Now Display (16px/400 links; 18px/600 "Mobile …") + JetBrains Mono (12px/400 uppercase labels; 10px/400 numerals). Sizes in use: 18px, 16px, 12px, 10px.
- Text colours: `#fef3ee`, `#fef3ee99`. Backgrounds: `#201f1e`, `#070707`, `#000000` (body `#201f1e`). CSS variables include `--color-frame: #070707`, `--color-ground: #201f1e`, `--ink-on-dark: #fef3ee`, `--color-highlight: #ff5610`.
- Radii: 8px ×3 · shadows: none · blend/filters: difference, overlay · font-display: swap.
- Reading: near-black frame and panel with warm off-white technical labels and one orange accent variable; the saturated project illustration supplies the colour.

## How it is made
27 requests, 861 KB (Document 1/7 KB, Stylesheet 2/18 KB, Script 11/408 KB, Font 3/51 KB, Image 7/373 KB, Media 1/0 KB, XHR 1/0 KB); third party: static.cloudflareinsights.com; no 3D/model files; video 0 KB. Canvases: 529×768 absolute and 1488×948 fixed (2d, webgl2). Reading: very light for a GSAP/WebGL site; the illustrated world is carried as image (7 images / 373 KB, no 3D models), so a Blender-free route is a flat painted image on the right with a DOM/2D-canvas dial, grain and GSAP transforms.

## Motion and interaction
- CSS transitions: `transform 0.62s cubic-bezier(0.16, 1, 0.3, 1)` ×31; `color 0.2s ease` ×4; `opacity 0.3s ease` ×2; `transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)` ×2; `background-color 0.62s cubic-bezier(0.65, 0, 0.35, 1)` ×1.
- CSS animation: `film-grain 0.34s steps(1) ∞` ×1; @keyframes 21 (theme-switch-out, theme-switch-in, film-grain, pt-overlap-old, pt-overlap-new, cookie-consent-in, cookie-consent-out, ob-spin).
- Durations: .2s×10, 1.4s×7, .5s×4, .3s×4, .26s×3, .42s×3, .62s×3, 1ms×2 · easings: cubic-bezier(.22,1,.36,1)×17, ease-in-out×6, cubic-bezier(.76,0,.24,1)×5, cubic-bezier(.4,.3,0,1)×3, cubic-bezier(.65,0,.35,1)×3.
- Ambient life: 0.26% of pixels change in 1.2 s with nobody touching it (static at rest); rAF 180/s at idle; WAAPI calls 7; audio contexts 0. Listeners include pointermove×5, wheel×5, pointerdown×5, pointerenter×7, scroll×4.
- Features: view transitions, backdrop-filter, mix-blend-mode, clip-path, mask, prefers-reduced-motion, hover/pointer media queries, :focus-visible, modern colour (oklch/lab/color-mix), text-wrap balance/pretty, will-change.
- **Cursor:** native in CSS (pointer×285, auto×135), but a pointer listener and a full-viewport canvas exist — teardown warns the pointer may be drawn inside the canvas.
- **Hover:** WORK children changed (4), 0.71%; ABOUT colour change, 1.62%; project link changes outside computed style, 2.85%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px auto rgb(0, 95, 204); 10 checked by pixels); first stop INVERT COLOR.

## Take / do not take
- **Take:** split screen where one half is a persistent instrument/readout (dial, clock, numbered index) and the other is a stage that swaps work on scroll; one fixed screen that never scrolls the document; small persistent utility controls (invert, sound); one bright accent on near-black; tiny mono labels.
- **Do not take:** the portrait illustration, the exact dial, the personal name/email, the project images or copy, the black/off-white palette.

## Known weaknesses (measured)
- LCP 5,360ms (img) · CLS 0.001 · long tasks 1 (longest 61ms).
- No-JS: 2,273 characters of text, h1 "Quynh Cao (Zizi) - Folio" (`nojs.png`) · reduced motion: 1 animation running, rAF 60/s, 0.05% of pixels change in 1.2 s → **a render loop or ticker runs, but nothing visibly changes**.
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 0 · skip link no · landmarks header, nav.
