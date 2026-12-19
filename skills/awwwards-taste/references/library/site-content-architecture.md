# contentarchitecture.dev — a hard vertical seam splits plain product copy from a generative type vortex, and scrolling turns the vortex into the argument

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-19) and a read of the 16-frame strip. Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. The awwwards.com page lists it as a Site of the Day (and a Developer Award); the date was not read. The email pop-up covers the lower-left of most strip frames and was left in place.

- **id:** `site-content-architecture` · **kind:** site · **url:** https://www.contentarchitecture.dev · **captured:** 2026-12-19
- **surface:** landing (a paid starter kit for developers) · **axes:** monospace and dithered ASCII over cream and near-black · realism 1–2 · Split-world · scroll turns one half into the next section
- **tech seen:** Lenis (runtime), React (runtime), Lottie (bundle) · canvas contexts: 2d (one 1440×900 plus five 300×150)

## Mechanism (draft)
The first screen is two worlds side by side — plain cream copy on the left, a dark canvas of rotating rings of lettering on the right — with the nav floating across the seam; scrolling then lets the right-hand world swell into the next argument (a white disc, a counter, a code editor, a field of ASCII).

## First viewport
`hero-1440.png`: the seam sits at 50.5% of the width. Left (cream): a mono label "FULL-STACK KIT FOR NEXT.JS AND ASTRO.", the H1 "The stack agents don't reinvent.", one paragraph, three buttons (GET · ACCESS with an orange dot · WATCH REEL) and "SCROLL TO DIVE IN" bottom-left. Right (near-black): concentric rings of the words "THE CONTENT ARCHITECTURE" spiralling to a centre, a small thumbnail top-right, a "LEARN MORE" tab and a "+" button bottom-right. Straddling the seam, a dark pill nav (logo, FEATURES, THE REPO, SHOWCASE, PRICING•, FAQ, BLOG) with a dithered line of offer text running under it ("€549, either edition, until 26 December…"). Page: 23.7 viewports tall, 10 sections.

## Journey (from the strip)
Split hero → the rings open into a large white disc over the dark half with a huge counter starting at "00" → full cream: "The page builder alone costs you days. Every single time." with "~22" then "~40 HOURS LOST PER PROJECT" and a dashed estimate table by day → dark: "Every decision already made. So you can skip to the actual work." over a faint ring, with numbered points ("001 / AGENT-NATIVE", "005 / THE HARD FIELDS, ALREADY BUILT", "006 / FETCH LAYER, SOLVED") → a white/black dithered skyline wipes up the screen → a dark code-editor view headed "THIS IS THE ACTUAL REPO": file tree, README, terminal → "The work that gets remembered." with ASCII-art project tiles and a testimonial typed in a text box → another dither wipe → close. An email capture ("Not buying today? Stay close.") sits bottom-left from mid-scroll.

## Layout and navigation
- Max container ~1280px · breakpoints 640 / 768 / 1024 / 1280 / 1536px.
- Fixed: `header` (1440×108, pointer-events none, the floating nav). Sticky stages ≥ 90% of the viewport: 5; two tall sticky columns (1280×3074 and 1440×1940) carry the pinned sections.
- At 390px: a menu button (`button.group.flex`); horizontal overflow no.
- Scroll: native position, smoothed (Lenis); DOM transforms (~5 elements per step) and sticky stages (medium); a full-viewport canvas on screen while scrolling (low confidence). Files fetched while scrolling: 2 requests, 1 KB.

## Type, colour, material
- Geist Mono (13.7–15.7px, uppercase labels, line numbers) and Geist Sans (15.7–17.5px body, 43–46px for pull quotes and headings). Sizes in use are few: 46, 43, 17.5, 15.7, 13.7px.
- Colour: an off-white field and a near-black field, one orange dot as the only accent; the ASCII art is greyscale. Contrast measured 5.96–15.7 on body and labels.
- Reading: a terminal-and-paper register; the generative lettering is the only "image".

## How it is made
84 requests, 1.8 MB: Image 23/944 KB, Script 33/424 KB, Font 2/138 KB, Fetch 17/63 KB. Third parties: Sanity CDN and a privacy-friendly analytics service. No 3D, no video. A person without Blender reaches it with a canvas 2D pass that lays text on rotating circles, an ASCII/dither shader written as 2D drawing, and plain sticky sections.

## Motion and interaction
- CSS: `transform, translate, scale 0.52s cubic-bezier(0.23, 1, 0.32, 1)` ×140 (the main easing), `color… 0.1–0.15s` ×133, `opacity 0.5s`; 12 @keyframes (spin, pulse, fadeIn, cursorBlink, statusPing, heroScrollCue, minimapScan, marquee).
- At rest: 12.02% of pixels change in 1.2 s (the rings turn); rAF 61/s; reduced motion: no animations run but the loop stays (nothing visibly changes).
- **Cursor:** not studied. **Keyboard:** not measured.

## Take / do not take
- **Take:** a seam that gives two registers one screen (explanation versus atmosphere) with the nav straddling it so neither half owns the nav; a single generative object that changes role as you scroll (rings → disc → counter) instead of being swapped for stock sections; proof shown as the product itself (a real repo view); dithered wipes as section transitions; the offer written as a ticker in the nav.
- **Do not take:** the Next.js/Sanity product, the copy and prices, the "THE CONTENT ARCHITECTURE" rings, the repo contents, the cream/black palette.

## Known weaknesses (measured)
- LCP 1,348ms · CLS 0 · long tasks 0.
- No-JS: the h1 "The stack agents don't reinvent." is in the HTML but the body shows no text. Reduced motion: a loop runs with nothing visible.
- Overlays: an email pop-up (dialog) covers the lower-left of most frames; no way to dismiss it was exercised.
- Accessibility basics: h1×1 · images without alt 0 · links and buttons without a name 0 · skip link no · landmarks header, nav, main, footer.
- Not measured: the split below 1024px (the seam is a desktop layout), hover states, the cursor.
