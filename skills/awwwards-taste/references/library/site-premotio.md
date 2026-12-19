# premotio.com — scattered design cards re-form into presets, editor panels and a phone while a motion tool explains itself

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-07 (seen on awwwards.com).

- **id:** `site-premotio` · **kind:** site · **url:** https://premotio.com/ · **captured:** 2026-12-18
- **surface:** landing (a motion-design tool) · **axes:** Flat graphic / poster · realism 1–2 · One stage · Scroll-linked formation + Ambient life
- **tech seen:** Lenis (runtime, dom), GSAP (bundle), ScrollTrigger (bundle), three.js (bundle), Draco / KTX2 / GLTF (bundle) · canvas contexts: 2d, webgl2 · WebGL/canvas 14×900 absolute, 1440×900 fixed, 297×297 absolute

## Mechanism (draft)
Tilted design cards float around the headline, then the wheel re-forms the same cards through a list of motion presets into editor panels, a phone and an embedded editor prompt at the end of a long product story.

## First viewport
H1: "Designed already Now make it ( move )". CTAs: "Open premotio". Nav: premotio home, Library, How it works, MCP, Pricing, Contact, Sign in, Open premotio. `hero-1440.png`: pale grey field with scattered tilted portfolio cards (some blurred with chromatic fringing), huge Inter Tight headline "Designed already" top-left and "Now make it (move)" top-right, frosted white pill nav bar top, and three small captions near the bottom ("Premotio turns finished design into polished motion — without sending you into a video editor", "Drop in your work. Pick a starting point. Take it as far as you want", "No account required"). Measured page: 56.4 viewports tall, 6 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip)
Hero scattered cards → "Start with the good" with many overlapping cards → preset list ("Carousels → Rings → Grids → Rolls → Fields → Reveals → Trails") cycling beside a ring of cards → selected "Fields" with cards breaking into a dotted field → "Take the shortcut." with a stack of cards → dark editor window with "Swap the media / Add type / Change the background / Stack shots" controls → centered editor window with red poster, then "Start from something finished then make it unmistakably (yours)" → "Distort anything" with a distorted photo and Off / Flare / Prism / Bend / Amount (read from the strip) controls → "Connect your AI agent through → MCP" with Claude, ChatGPT and Cursor cards and chat screens → "Make it once. → Send it out" with a phone showing a looping card animation and format pills → "Try the whole editor before we ask for your email" with "Opening premotio…" and a full dark editor screenshot at the bottom. Measured h2s: "Try the whole editor before we ask for your email", "Put your work in. See where it ( moves )"; h3s "Just try it", "Save your work", "Remove the limits".

## Layout and navigation
- Max container ~—px · breakpoints —px · section padding 0px / 0px; 32px / 63.9999px; 63.9999px / 32px · gaps 9.99999px, 7.99999px, 20px, 36px, 28px, 40px
- Fixed/sticky: `header.app-nav.app-nav--active` (fixed, 1312×56); `div.scroll-ruler` (fixed, 14×900); `div.story__stage.is-told` (sticky, 1440×900); `canvas.story-scene.is-drawn` (fixed, 1440×900)
- At 390px: menu button `button.app-menu-button.app-nav__menu-button`; horizontal overflow no; `menu-390.png` captured
- Scroll evidence measured with `--deep`: a full-viewport canvas/WebGL scene on screen while the page scrolls (low; 31.92% of pixels change per step, whether the scene responds is not proven), sticky stage (medium; 1 sticky element ≥ 90% of the viewport). Files fetched while scrolling: 0 requests, 0 KB.
- Navigation: fixed rounded nav bar with Library, How it works, MCP, Pricing, Contact, Sign in and the black "Open premotio" pill; a fixed thin scroll ruler on the left edge; primary action repeated as pill buttons.

## Type, colour, material
- Inter Tight only: 99.9999px/500 display (leading 89.9999px), 51.9999px/500 section titles, 16px/600 caption text (leading 17.6px), 15px/500 UI links, 16px/500 buttons. Sizes in use: 99.9999px, 51.9999px, 16px, 15px.
- Text colours: `#1d1d1f`, `#f5f5f7`, `#00000000`, `#6e6e73`, `#98989d`, `#ffffff`. Backgrounds: `#f5f5f7` (body), `#000000`, `#ffffff`, `#1d1d1f`. Borders: `#1d1d1f1a`, `#1d1d1f`.
- Radii: 999px ×15, 26px ×5, 20px ×4 · shadows: rgba(29, 29, 31, 0.12) 0px 7.99999px 24px 0px · blend/filters: difference, backdrop blur(9.99999px).
- Fonts loaded: Inter Tight Fallback: Helvetica Neue normal, Inter Tight Fallback: Arial normal, Loader Digits 500, Inter Tight 100 900 · font-display: auto/block/swap.
- CSS variables include `--bg: #f5f5f7`, `--fg: #1d1d1f`, `--glass: rgba(255, 255, 255, 0.5)`, `--hairline: rgba(29, 29, 31, 0.1)`, `--fg-muted: #6e6e73`, `--border: #e5e5ea`, `--track: #ededf0`, `--field: #f0f0f2`.
- Reading: light near-white field with black type, one frosted glass nav bar, tilted full-colour card images and dark editor windows as contrast; colour comes from the sample designs, not the UI chrome.

## How it is made
Lenis, GSAP, ScrollTrigger, three.js and Draco / KTX2 / GLTF (runtime/bundle); canvases 14×900 absolute, 1440×900 fixed, 297×297 absolute (2d, webgl2). Heavy assets: `/devices/iphone.glb`; video none. Weight: 86 requests, 2,083 KB (Document 1/42 KB, Stylesheet 2/10 KB, Script 11/496 KB, Font 2/77 KB, Image 48/1,002 KB, Fetch 11/416 KB); third party: app.premotio.com. Reading: very light product site; the 3D carrier is one iPhone GLB, everything else is image cards and DOM/CSS transforms inside a sticky story stage.

## Motion and interaction
- CSS transitions: `transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)` ×1.
- CSS animations: `hero-marquee-321f34ea 3s linear ∞` ×1; `start-marquee-edc3f623 3s linear ∞` ×1; @keyframes 8 (hero-marquee, agents-bob, agents-blink, start-marquee); durations 3s×6, .12s×2, 2.8s×2, 3.3s×2, 1.06s×2, .35s×2, .3s×2, .4s×1.
- Ambient life: 31.76% of pixels change in 1.2 s with nobody touching it; rAF 124/s at idle; WAAPI calls 0; audio contexts 0. Listeners include pointerenter×31, keydown×23, resize×9, scroll×7, wheel×6, pointerdown×6, mousemove×3.
- Features: backdrop-filter, mix-blend-mode, clip-path, mask, prefers-reduced-motion, hover/pointer media queries, :focus-visible, will-change.
- **Cursor:** native in CSS, but a pointer listener and a full-viewport canvas exist — teardown warns the pointer may be drawn inside the canvas · values: pointer×491, auto×266, default×5.
- **Hover:** Library children changed (7), 43.54% of pixels; Open premotio children changed (5), 11.12% and 25.57% on the two buttons; logo 0%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px auto rgb(29, 29, 31) and 2px solid rgb(29, 29, 31); 10 checked by pixels); first stop "premotio, home".

## Take / do not take
- **Take:** one pile of tilted work cards that persists across the story and re-forms into each feature (ring, grid, field, editor, phone); a light field with one dark editor window as the contrast beat; a sticky stage with a thin left scroll ruler; a repeated "try before email" promise as the closing step.
- **Do not take:** the exact presets, the Chromium-style editor screenshots, the premotio name/claims, the sample card images, the warm-grey palette.

## Known weaknesses (measured)
- LCP 436ms (span) · CLS 0.002 · long tasks 2 (longest 107ms).
- No-JS: 2,888 characters of text and an h1 (`nojs.png`) · reduced motion: 0 animations running, rAF 124/s, 0% of pixels change in 1.2 s → **a render loop or ticker runs, but nothing visibly changes**.
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 2 · skip link no · landmarks header, nav, main, footer.
- Weight: 86 requests / 2,083 KB; 0 requests during scroll.
