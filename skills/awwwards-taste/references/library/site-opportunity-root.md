# opportunity.waltonfamilyfoundation.org — a research report read as a scrollable magazine of chapters, photo collages and animated data graphics

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-11-28 (seen on awwwards.com).

- **id:** `site-opportunity-root` · **kind:** site · **url:** https://opportunity.waltonfamilyfoundation.org/ · **captured:** 2026-12-18
- **surface:** experience (an interactive research report) · **axes:** Editorial print · realism 2–3 · Editorial grid · Scroll-linked formation + Choreographed reveal
- **tech seen:** Lenis (runtime, dom), React (runtime), GSAP (bundle), ScrollTrigger (bundle), SplitText (bundle), Lottie (bundle) · canvas contexts: 2d · canvases 540×540 static, 675×675 static, 400×631 static, 505×319 static

## Mechanism (draft)
A research report read as a scrollable magazine: editorial spreads and numbered chapters interleave cutout photographs, full-bleed landscape imagery and animated data graphics, with a floating chapter control and a persistent full-report pill.

## First viewport
H1: "WHERE OPPORTUNITY TAKES ROOT". CTAs: —; nav: — (a separate menu button exists). `hero-1440.png`: cream paper field with a small "W" mark and three colour dots top-centre, a circular menu button top-right, and the black serif headline "WHERE OPPORTUNITY TAKES ROOT" built in four lines; six cutout photographs overlap the letters (people shaking hands, a road through a field, a child writing, a house, a woman in a field, a building with a sign) with small white pill "MENU" top-right. `hero-390.png` and the strip keep the same collage system. Measured page: 43.7 viewports tall, 16 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip)
Hero photo-collage headline → cream page with centred serif "The conditions that shape opportunity change over time. So we asked the question:" → "001 What does opportunity mean today?" surrounded by scattered photo cards → full-bleed forest/meadow image → dark image with a diagram of connected nodes labelled with categories and a bottom "01/08 FULL REPORT" pill → cream "Let's go deeper..." → "50% of adults say their community is moving in a positive direction" with a circular chart over a photo → "01 What creates or limits opportunity?" with stats "1 in 3 / about 1 in 3" and side photos → black photo spread → "57% of adults" over a hand/track photo with a circular control → "Roughly 8 in 10" over a photo grid → black spread with small photos and "03/08 FULL REPORT" → cream "support stronger pathways to opportunity." → speech-bubble data graphic "44% of non-metro residents" over a blue city illustration → cream body-copy columns with a black photo band → dark photo band with people → cream "Explore related content." with report links and the "W" mark. Measured headings include "Americans remain hopeful about the future", "64% of adults", "Agency is uneven", "Participation gap", "Conditions impact outcomes", "EDUCATION".

## Layout and navigation
- Max container ~823px · breakpoints 320, 390, 640, 767, 768, 1024, 1280, 1512, 1536, 1920, 2560px · section padding 0px / 0px; 0px / 634.516px · gaps normal 15.485px, 8px, normal 24px, 23.23px, 15.485px, 48px
- Fixed/sticky: `div.fixed.top-floating-control-inset` (fixed, 48×48); `div.fixed.inset-x-1/2` (fixed, 270×75); `div.ui-grid.relative` (fixed, 1440×900); two `div.sticky.top-0` (1440×900); `div.pointer-events-none.fixed` (fixed, 1440×71)
- At 390px: menu button `button.group.relative`; horizontal overflow no; `menu-390.png` captured
- Scroll evidence measured with `--deep`: sticky stage (medium; 2 sticky elements ≥ 90% of the viewport). Files fetched while scrolling: 1 request, 4 KB (Image 1).
- Navigation: no conventional navbar in the measured DOM; a floating menu control and chapter/progress pill ("01 / 08 FULL REPORT") anchor the report, with Share and report links in the body; the end page lists related content and the foundation mark.

## Type, colour, material
- Serrif 400 for display and text: 61.945px statement (leading 74.334px, tracking -0.775px), 21.875px body (leading 35px), 21.485px h3/p (leading 34.376px), 20.975px chart text, 15.875px caption (leading 22.225px); Mona Sans 500 uppercase labels at 15.875px (leading 22.225px) and 400 at 14px; SerrifCompressed 400/italic loaded. Sizes in use: 212.427px, 62.9699px, 61.945px, 50.5422px, 46.9699px, 39.485px, 38.715px, 32px, 21.875px, 21.485px, 20.975px, 19.745px, 15.875px, 14px.
- Text colours: `#12110e`, `#ffffff`, `#999999`, `#6e6e6e`, `#e7e72b`, `#fffcf8`, `#000000`, `#9b8b73`. Backgrounds: `#000000`, `#fffcf8`, `#12110e`, `#ffffff` (body `#ffffff`). Borders: `#4b4b4b`.
- Radii: 3.35544e+07px ×15 · shadows: none · blend/filters: multiply, backdrop blur(2px), contrast(5).
- Fonts loaded: Serrif 400, Serrif 400 italic, SerrifCompressed 400/italic, Mona Sans 200 900 · font-display: swap/auto. CSS variables include fluid site margin/gutter clamps, `--font-serrif`, `--font-sans`, `--color-black/white`.
- Reading: cream paper, near-black type, a serif editorial voice with compressed-serif giant quotes, a yellow-green highlight (`#e7e72b`) in data/chart moments, full-bleed landscape/nature photos and cutout photo collages; data graphics are flat and diagrammatic rather than 3D.

## How it is made
Lenis, React, GSAP, ScrollTrigger, SplitText and Lottie (runtime/bundle); 2d canvases 540×540, 675×675, 540×540, 400×631, 400×631, 505×319 static. Heavy assets: eight Lottie files (MoreThanTwice_002, 44percent_nonmetro, FeelingOfAgency, 7in10, 80percent_OfAdults, 67percent, 8in10_002, 61percent); video none. Weight: 128 requests, 3,606 KB (Document 1/63 KB, Stylesheet 1/14 KB, Script 14/649 KB, Font 6/321 KB, Image 68/1,990 KB, Fetch 36/568 KB); third parties: cdn.jsdelivr.net, googletagmanager.com, google-analytics.com. Reading: very light for a 43-viewport report; the data moments are Lottie animations and the photos are compressed images — a Blender-free route is SVG/Lottie charts plus editorial photo crops.

## Motion and interaction
- CSS transitions: `color, background-color, border-color 0.5s cubic-bezier(0.4, 0, 0.2, 1)` ×6; `transform, translate, scale 0.5s cubic-bezier(0.4, 0, 0.2, 1)` ×3; `all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)` ×2; `transform, translate, scale 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)` ×1; `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)` ×1.
- CSS animations: — · @keyframes 12 (spin, MenuButton_first_child_enter/exit, MenuButton_last_child_enter/exit, ContextMenuButton_first_child_enter/exit, ContextMenuButton_second_child_enter/exit); durations .6s×10, .3s×5, .5s×2, .15s×1, 1s×1, .8s×1, 1ms×1.
- Ambient life: 0% of pixels change in 1.2 s with nobody touching it (static at rest); rAF 124/s at idle; WAAPI calls 0; audio contexts 0. Listeners include resize×96, keydown×23, mouseenter×16, mouseleave×16, scroll×9, wheel×8, mousedown×6, pointerdown×6, pointermove×4.
- Features: @property, backdrop-filter, mix-blend-mode, clip-path, mask, hover/pointer media queries, container queries, modern colour, will-change.
- **Cursor:** native · values: auto×624, pointer×193.
- **Hover:** REPORT "Working with Nature to Strengthen Opportunity" 0%; body link "EDUCATION PROGRAM" children changed (8), 3.28%.
- **Keyboard:** 10 Tab presses reached 8 stops, focus lost 2×, 0 without visible focus change (7 checked by pixels); first stop "Open menu".

## Take / do not take
- **Take:** present a report as a magazine sequence: giant serif headline with cutout photos over it; numbered questions ("01 What creates or limits opportunity?"); each finding gets one big statistic plus one photo; occasional full-bleed landscape/black spreads; persistent chapter pill + floating menu; Lottie/data graphics embedded in photo scenes.
- **Do not take:** the Walton/Gallup research content, findings or statistics, the exact photos, the cream/serif house style, the "W" mark.

## Known weaknesses (measured)
- LCP 2,832ms (span) · CLS 0.005 · long tasks 1 (longest 69ms).
- No-JS: 13,958 characters of text, h1 "WHERE OPPORTUNITY TAKES ROOT" (`nojs.png`) · reduced motion: 1 animation running, rAF 124/s, 0% of pixels change in 1.2 s → **a render loop or ticker runs, but nothing visibly changes**.
- Overlays over the page: `div.pointer-events-none.fixed` "01 / 08 FULL REPORT FULL REPORT" (docked to an edge) — part of the design.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 12 · skip link no · landmarks header, nav, main, footer.
- Weight: 128 requests / 3,606 KB; 1 request / 4 KB loads during scroll.
