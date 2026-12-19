# 100yearsmonet.com — you enter Monet's world and scroll through his years into a flooded gallery

> **Draft.** Measured facts from `teardown.mjs --deep` with `--click-text "Enter"` and a `--do` wait (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-06 (seen on awwwards.com).

- **id:** `site-monet-100` · **kind:** site · **url:** https://100yearsmonet.com · **captured:** 2026-12-18
- **surface:** experience (an independent, non-commercial tribute to Claude Monet) · **axes:** Cinematic / photographic · realism 3–4 · Timeline / journey · Scroll-linked formation + Camera
- **tech seen:** GSAP (bundle), ScrollTrigger (bundle), three.js (bundle), Draco / KTX2 / GLTF (bundle) · canvas contexts: 2d, webgl, webgl2 · WebGL/canvas 1440×900 absolute

## Mechanism (draft)
After pressing Enter, scrolling advances one full-screen sequence through the years of Monet's painting — shore, sky, sea, a gallery of framed canvases, then an immersive Water Lilies room — each era replacing the last in place.

## First viewport
Before entry: "100 Years WITHOUT MONET" over a house façade with a circular Enter button on the door, a vertical "Download project" tab and a sound control (seen in the pre-entry pass). After clicking Enter and waiting 12 s (`hero-1440.png`): painted clouds with the year "1858" top-right, "Scroll to explore" in the middle, chapter label "II · The shore" bottom-left, "Skip" bottom-centre and a scrub bar along the bottom. H1 in the DOM: "100 years without Monet". Measured page: 20 viewports tall, 0 sections; the teardown's scroll line reads "wheel did not move the page" (`scrollY` stayed 0), while `--deep` walks 18 scroll steps.

## Journey (from the strip, after entry)
The year in the top-right is a counter that ticks up as you scroll (1857 on the shore with figures and an easel, 1858 on the first clouds in `hero-1440.png`, then 1864 and 1926): 1857 painted shore with figures and an easel → 1864 clouds with a paragraph beginning "He spent the next seventy…" → 1926 sea horizon with a paragraph → a dark museum corridor with framed paintings and an arched opening to Water Lilies, its floor a sheet of dark water with floating lilies that mirrors the type upside down (the "flooded gallery" of the title) → the same room with "100 YEARS WITHOUT MONET" set into the centre → "LIGHT, NOT THINGS." with "Monet painted the air between him and the subject" → "ONE SUBJECT, EVERY HOUR." → "HE BUILT HIS OWN MOTIF." → "HIS SIGHT FADED. HE KEPT PAINTING." / "1914–1926: the Water Lilies" → type breaks into full-bleed painting panels → "The pond became the whole world." Measured h2s: "The pond became the whole world." and "“I perhaps owe having become a painter to flowers.”".

## Layout and navigation
- Max container ~—px · breakpoints 600, 700, 760, 761, 800, 1100px · gaps 14px, 18px, 6px, 2px, 3px 16px, 34.56px
- Fixed/sticky: `#awwwards` (fixed, 26×111); `.mui` (fixed, 1440×900); `.mui-shade--bottom` (fixed, 1440×160); `#muiLabels` (fixed, 1440×900); `.mui-end__in` (sticky, 1440×900); `footer.mui-fin` (fixed, 1440×158)
- At 390px: menu button not found; horizontal overflow no
- Scroll evidence measured with `--deep`: frame sequence (medium; 24 files named like `/works/s#.jpg` loaded while scrolling), a full-viewport canvas/WebGL scene on screen while scrolling (low; 41.86% of pixels change per step, whether the scene responds to the scroll is not proven) and a sticky stage (medium; 1 sticky element ≥ 90% of the viewport). Files fetched while scrolling: 28 requests, 16,156 KB (Media 4, Image 24).
- Navigation is the in-scene year, chapter label, Skip control and bottom scrub bar. The DOM also carries 14 museum/archive links (Musée de l'Orangerie, Musée Marmottan Monet, Musée d'Orsay, Fondation Monet Giverny, The Met and others).

## Type, colour, material
- Quelia (display serif) at 54.72px (300) and 60.48px italic (400) for h2; sizes in use also 108px and 64px. Manrope for text/UI at 11.5–30.96px: 15px/500 body, 14px/400 links and controls, 16px/400 numerals, 13px/400 links, 11.5px/400 legal.
- Text colours (by volume): `#efe2bf` with alpha variants, `#ffffff`. Backgrounds by area: `#000000` (body), `#292c3288`. CSS variables include `--mui-cream: #EFE2BF`, `--mui-ink: #1a1a22`, `--mui-night: #15141f`, `--mui-gilt: #FBF4E6`.
- Radii: 3px ×1 · shadows: none · blend/filters: backdrop blur(8px), blur(0px) sepia(0) saturate(1) brightnes, backdrop blur(5px), blur(0.049586px).
- Fonts loaded: Quelia 100 900, Quelia 100 900 italic, Manrope 200 800 · font-display: block/swap.
- Reading: warm cream/gilt type over near-black and full-bleed painting surfaces; the material is the painted canvas plus a 3D museum corridor whose floor is reflective water.

## How it is made
GSAP, ScrollTrigger, three.js and Draco / KTX2 / GLTF (all from the bundle); one WebGL/canvas at 1440×900 absolute (contexts 2d, webgl, webgl2). Heavy assets: `/assets/house.glb`; video 2,473 KB, 2,333 KB, 2,258 KB, 1,285 KB. Weight: 984 requests, 37,292 KB (Image 524/23,866 KB, Media 10/11,336 KB, Fetch 425/1,577 KB, Script 14/420 KB, Font 2/43 KB, Document 1/27 KB); third parties: static.cloudflareinsights.com, cloudflareinsights.com. Reading: painting scans and films carry nearly all the weight; a Blender-free version would use image planes or curved panoramas and pre-rendered frames inside a WebGL scene rather than a scanned set.

## Motion and interaction
- CSS transitions: `opacity, filter, transform 0.55s ease` ×34; `color 0.3s ease` ×23; `height 0.35s ease` ×4; `opacity 2.2s ease` ×4; `transform 0.5s cubic-bezier(0.3, 0.7, 0.2, 1)` ×4.
- CSS animations: `mui-eq 1s ease-in-out ∞` ×4; `mui-snd 1.1s ease-in-out ∞` ×4 · @keyframes 33 (mui-drift, mui-clear, mui-eq, mui-pulse, mui-ch, mui-floaters, mui-clearsight, mui-cat).
- Durations: 1.1s×13, .5s×12, .6s×10, .9s×7, 1.6s×7, 1.2s×7, .3s×7, 1.4s×6 · easings: ease-in-out×20, cubic-bezier(.2,.7,.2,1)×8, cubic-bezier(.3,.7,.2,1)×6, cubic-bezier(.55,0,.25,1)×5, cubic-bezier(.4,0,.2,1)×4, cubic-bezier(.5,0,.3,1)×4, cubic-bezier(.2,.8,.2,1)×3, steps(5)×3.
- Ambient life: 20.49% of pixels change in 1.2 s with nobody touching it; rAF 964/s at idle; WAAPI calls 45; audio contexts 0. Listeners include resize×13, pointermove×14, keydown×8, wheel×8, pointerdown×5.
- **Cursor:** native hidden somewhere (`cursor:none`), no follower found · values: none×102, pointer×35, zoom-out×2.
- **Hover:** museum links change outside computed style, 3.2% / 3.18% of pixels; "Download project" color/background/border change, 3.25%; sound control 0%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px solid rgba(251, 244, 230, 0.85); 10 checked by pixels); first stop "Sound".

## Take / do not take
- **Take:** an entry click that starts a linear journey; one fixed full-screen stage where each chapter replaces the whole scene and type is laid over the image; real artwork as the world rather than thumbnails in cards; persistent year, chapter label, progress bar and Skip; a sound toggle kept at the edge.
- **Do not take:** Monet's name or paintings, the museum room, the house façade, the cream/gilt palette, the exact chapter copy, the 37 MB load.

## Known weaknesses (measured)
- LCP 544ms (i) · CLS 0.055 · long tasks 3 (longest 123ms).
- No-JS: 264 characters of text, h1 "100 years without Monet" (`nojs.png`) · reduced motion: 19 animations running, rAF 912/s, 4.7% of pixels change in 1.2 s → **still visibly animating**.
- Overlays over the page: `footer.mui-fin` "See the originals …" (docked to an edge) — part of the design.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 1 · links without a name 1 · skip link no · landmarks header, nav, footer.
- Weight: 984 requests / 37,292 KB; 28 requests / 16,156 KB load during scroll. These numbers are measured after the Enter gate; a first pass on the gate alone read 531 requests / 14,971 KB, so quote the post-entry figures for the experience and the gate figures only for first load.
