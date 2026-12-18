# noomoagency.com — each headline word is paired with a 3D object that crosses its letters

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. Not verified as an award winner. Figures include what loads while scrolling.

- **id:** `site-noomo` · **kind:** site · **url:** https://noomoagency.com/ · **captured:** 2026-12-18
- **surface:** landing (agency) · **axes:** soft pastel stage with large uppercase type · realism 2–3 · one stage with sections after it · scroll-linked objects
- **tech seen:** Nuxt (runtime), GSAP and ScrollTrigger (bundle and script URL), three.js (bundle), Swiper (DOM and bundle), Draco / KTX2 / GLTF · one WebGL2 canvas, full viewport

## Mechanism (draft)
An agency shows what it does with objects instead of a list: as you scroll, each service word ("IMMERSIVE", "INTERACTIVE", "ENTERPRISE", "BESPOKE") is overlaid by a 3D model that passes through its letters, each with a small caption and a "view project" pill.

## First viewport
Headline in uppercase on a pale blue-lilac field (`#dee7f1`) with a soft warm glow; a few translucent pixel-like cubes drift over the letters; a thin top navigation (WORK, AI TRANSFORMATION, OUR STORY, LABS, INSIGHTS, CONNECT); "SCROLL" at the bottom.

## Journey (from the strip)
Hero → IMMERSIVE (jellyfish) → INTERACTIVE (gold sphere) → ENTERPRISE (stacked cards) → BESPOKE (a device) → a block of statement text → a video poster with a pixel play button → "INSPIRING INTERACTIVE…" on black → "GREAT WORK HAPPENS WHEN WE WORK AS ONE TEAM" with translucent testimonial cards → "DIGITAL MADE HUMAN" → client-name words with objects (a spring, a striped sphere) → "AWWWARDS" with a trophy → services as an accordion list → "OUR INSIGHTS" article list → contact form.

## Layout and navigation
~26.8 viewports of native scroll, one fixed canvas behind the DOM text; classic top bar. Breakpoints at 420, 767, 1023, 1100, 1250, 1380, 1600, 1800 px.

## Type, colour, material
NeueMachina (display, 60 px, uppercase) + NeueRoman (text, 16 px). Text `#181520` on `#dee7f1` (contrast 11.9). Pill radius `100px` on controls. No shadows. Material: soft, translucent, slightly glassy 3D objects on a flat pastel field.

## How it is made
GLB models per word (`Jellyfish`, `CoinbaseBall`, `Dendy`, `Cards2Anim`, `SoundOff`, `Bitcoin`, `goblet`, `Sun`), a ~20 MB video, 176 requests / ~29 MB. A render loop at ~184/s at rest.

## Motion and interaction
CSS transitions are plain: `all .3s ease-in-out` ×19, `color .3s` ×12. Easings: ease-in-out ×46 and `steps(4|8|2)` (the pixel cubes). Cursor native. Hover on "SEND": opacity 1 → .7 in .3 s; on a case card ~66% of the pixels around it change.

## Take / do not take
- **Take:** an object per idea crossing the type; one canvas behind ordinary DOM text (so text stays real); a restrained pastel ground that lets the objects carry colour.
- **Do not take:** the jellyfish, the cubes, the pastel.

## Known weaknesses (measured)
LCP ~4.3 s, **CLS 1.0**, ~29 MB first visit including a 20 MB video, 4 long tasks (longest 825 ms), and with reduced motion it still animates and renders at ~181 frames/s.
