# santionispirits.com — after an age check the wheel advances an ink comic in one fixed stage

> **Draft.** Measured facts from `teardown.mjs --deep` with a timed click at the YES button (`--do '[{"wait":3000},{"move":[517,448]},{"wait":500},{"click":[517,448]},{"wait":12000}]'`, `--settle 7000`) (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Month, 2026-10 (seen on awwwards.com).

- **id:** `site-santioni-spirits` · **kind:** site · **url:** https://santionispirits.com/ · **captured:** 2026-12-18
- **surface:** experience (a cocktail brand) · **axes:** Flat graphic / poster · realism 1 · One stage · Scroll-linked formation + Ambient life
- **tech seen:** Lottie (runtime, script url, bundle), SplitText (bundle), Draco / KTX2 / GLTF (bundle) · canvas contexts: webgl2, 2d · WebGL/canvas 2160×1350 absolute

## Mechanism (draft)
After an age check, the wheel steps through a comic story in one fixed full-screen stage: each panel replaces the last as a robed figure walks toward a temple, then a closing collection card.

## First viewport
Before entry: a charcoal screen with "ARE YOU OF LEGAL AGE?" in a white high-contrast serif, outlined YES and NO buttons and a small figure between them (`hero-390.png` kept this gate because the desktop click point fell outside 390px). After the timed click on YES + 12 s, `hero-1440.png`: dark charcoal field with grey swirling brush lines, white display title "THE NOTTURNO EXPERIENCE" (ligature in the O/O), circular emblem plus "Santioni Spirits" script wordmark top-left, a cream pill nav top-right with "EXPERIENCE" and "COLLECTION" (small red emblem between), a sound-bars icon bottom-right and a white ink cloud/foam shape rising from the bottom edge. H1: —; CTAs measured after entry: "collection", "experience"; nav: "experience", "collection". Measured page: 1 viewport tall, 1 section; scroll: no page scroll (single screen or virtual scroll).

## Journey (from the strip)
Cover "THE NOTTURNO EXPERIENCE" → comic page with a robed figure walking past a cloud and framed inset panels → a figure climbing white steps toward a golden bowl → a robed figure approaching a huge red circular door in a white architectural structure → a red-curtained stage/arch with an inset line of columns → an arch opening → red interior with a face/eyes panel above candles → red room with a figure seen from behind and an inset bowl → black spread with a bottle pouring blue liquid into a red panel (a "HOLD & POUR" bubble) → red field with a blue glass spilling white liquid → black wind swirl with a running blue figure and a "HOLD" bubble → red/white columns with a blue-robed figure and inset portrait → blue-robed figure ascending white columns toward a red opening → red spread "INDULGE NOW, ATONE LATER" → white/cream "SELECT HOUSES FORTHCOMING" / "COLLECTION" end card with small labels → final black footer with the Santioni emblem, "INSTAGRAM", contact email and credits (Active Theory, Plan8, Legal). Sound icon sits bottom-right across panels; "Toggle audio" is present in the DOM.

## Layout and navigation
- Max container ~950px · breakpoints 320, 390, 399, 400, 767, 768, 959, 1024, 1279, 1280, 1920px · section padding 0px / 0px · gaps 16px, 63.4px, 100px, 20px, 114px, 63px
- Fixed/sticky: `div.Story` (fixed, 1440×30824); `nav.HeaderMenu` (fixed, 310×40)
- At 390px: menu button not found; horizontal overflow no
- Scroll evidence measured with `--deep`: virtual scroll (high; `scrollY` stayed 0, 69.2% of pixels changed per wheel step), canvas/WebGL scene driven by virtual scroll (medium; full-viewport canvas, document does not scroll), DOM motion driven by transforms (medium; ~18 elements change transform per step). Files fetched while scrolling: 2 requests, 0 KB (Fetch 2).
- Navigation: only EXPERIENCE / COLLECTION in the top-right pill, a sound toggle bottom-right, and the story's own ink panels; no menu bar in the experience.

## Type, colour, material
- PPNikkeiMaru-Ultrabold 15px/800 uppercase labels (nav, buttons; leading 18px); GT-Era-Text-Light 12px/300 email/footer text (leading 18px); Charles Rosie Regular 400 for display wordmark (measured 16px "Toggle audio" and one 0px link); sizes in use: 16px, 15px, 12px, 0px.
- Text colours: `#121212`, `#ffffff`, `#0000ee`, `#c82924`, `#000000`. Backgrounds: `#000000`, `#ffffff` (body `#1d1d1d`). Borders: —. Radii: none · shadows: none · blend/filters: —.
- Fonts loaded: Charles Rosie Regular 400, PPNikkeiMaru-Ultrabold 800, GT-Era-Text-Light 200 · font-display: swap. CSS custom properties: — (none measured).
- Reading: engraved/hatched ink illustration in flat white, black and a saturated red, with blue-robed figures and occasional gold/blue glass; panels are framed like comic pages inside a black stage; typography is editorial high-contrast serif for titles and monospaced/tiny labels for UI.

## How it is made
Lottie, SplitText and Draco / KTX2 / GLTF (runtime/bundle); WebGL/canvas 2160×1350 absolute (webgl2, 2d). Heavy assets: no 3D/model files; video none. Weight: 103 requests, 9,951 KB (Document 1/7 KB, Script 3/612 KB, Font 3/122 KB, Image 3/18 KB, Fetch 91/9,192 KB); third parties: googletagmanager.com, us-central1-at-services.cloudfunctions.net, google-analytics.com. Reading: almost all of the 9.9 MB arrives as 91 data fetches (measured Fetch 91 / 9,192 KB, against Image 3 / 18 KB); a Blender-free route is a sequence of illustrated panels with a WebGL/DOM stage and scroll-linked transforms.

## Motion and interaction
- CSS transitions: `opacity, transform 0.8s cubic-bezier(0.215, 0.61, 0.355, 1)` ×3; `opacity 0.4s ease-out` ×2; `transform 1.1s cubic-bezier(0.215, 0.61, 0.355, 1)` ×1; `color 0.1s ease` ×1.
- CSS animations: — · @keyframes 0 · durations: .1s×2, .3s×2, .4s×1, .2s×1 · easings: ease-in-out×2, ease-out×2.
- Ambient life: 9.69% of pixels change in 1.2 s with nobody touching it; rAF 60/s at idle; WAAPI calls 0; audio contexts 1 (sound toggle in DOM).
- Listeners: resize×1, keydown×2, mousedown×6, mousemove×2, mouseleave×6, visibilitychange×2, mouseenter×5, wheel×1.
- Features: mix-blend-mode, clip-path, perspective / 3D, hover/pointer media queries, :focus-visible, text-wrap balance/pretty, will-change.
- **Cursor:** native · values: auto×54, pointer×15, grab×5, default×4.
- **Hover:** EXPERIENCE 32.76% (outside computed style); COLLECTION 37.91%; Toggle audio 9.22%.
- **Keyboard:** 10 Tab presses reached 9 stops, focus lost 1×, 0 without visible focus change (2 checked by pixels); first stop "experience" (1px auto rgb(0, 95, 204)).

**Gesture inside the scroll story (from the strip, not tried by hand).** Two panels carry a "HOLD & POUR" and a "HOLD" bubble: the story asks the visitor to press and hold at those moments, not only to scroll. The teardown measured no gesture handler beyond `mousedown`×6 and `wheel`×1, so what holding does (a pour, a lift) was not verified.

## Take / do not take
- **Take:** an age gate typeset as the cover of the story rather than a system dialog; one fixed full-screen stage where each wheel step swaps a whole illustrated panel; a cover → comic sequence → collection end card; sound toggle and two-item nav kept at the corners; panel transitions built from 0.8s opacity/transform.
- **Do not take:** the Santioni name, brand mark, the robed figure, the comic art, the red/black/white ink style, the copy, the cocktail product.

## Known weaknesses (measured)
- LCP 5,752ms (h2) · CLS 1.04 · long tasks 2 (longest 131ms).
- No-JS: 24 characters of text, no h1 (`nojs.png`) · reduced motion: 0 animations running, rAF 60/s, 9.74% of pixels change in 1.2 s → **still visibly animating**.
- Overlays over the page: none seen after the timed YES click.
- Accessibility basics: h1×0 · images without alt 0 · buttons without a name 0 · links without a name 0 · skip link no · landmarks header, nav.
- Weight: 103 requests / 9,951 KB; 2 requests / 0 KB load during scroll. The age gate uses a desktop coordinate click; at 390px the gate remains unless clicked.
