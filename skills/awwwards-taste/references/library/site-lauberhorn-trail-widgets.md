# Trail widgets over a living plate — a landscape photo and a forward-reverse drone loop carry the scene while cream glass widgets enter

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `lauberhorn`.

- **id:** `site-lauberhorn-trail-widgets` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Photographic plate + cream glass widgets · 3 · One stage · Ambient life (looping plate) + Choreographed reveal
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS, Web Animations, muted looping `<video>`, SVG charts; no libraries

## Mechanism (one sentence, no style words)
A single landscape photo and a muted drone clip laid over it are the whole scene and never animate in code, while a big thin title, chips and nine glass widgets (search, map, photo, chart, gauge, stats) float over it and enter in one 2.8 s timeline.

## First viewport
A full-bleed golden valley with a turquoise lake and snowy peaks; a logo tile and a user pill top-left; breadcrumb, a 96 px light title and two chips; a search card, a topographic map card, a photo card and an altitude chart along the bottom; a weather gauge and three stat panels in a right column. Nothing scrolls.

## Journey or states
One state. The chart has four tabs; the play button grows on hover. The entrance draws the gauge arc, the map route and the chart line and counts the temperature up.

## Layout and navigation
A 1440×900 frame that covers the viewport (so widgets crop with the plate); every element placed in frame units. On phones the plate fills the top 62% and the widgets stack full width below.

## Type, colour, material
Inter Tight 300/400 for text, JetBrains Mono for uppercase labels with a "::" prefix; cream glass at 94% with 14 px blur, no shadows; amber and one orange and one violet pin as accents.

## How it is made
A 1728×1080 photo, a 10 s 1280×720 clip rendered from the photo mirror-padded to 16:9, laid at 111.11% width so its middle sits on the plate; it plays forward then reversed so it loops with no seam. A cover photo for the photo card.

## Motion and interaction
Only the UI animates: drop-in, blur-rise title, staggered right and bottom cards, draw-on SVG strokes, a counter. Reduced motion: no entrance, no video, the still plate only.

## Take / do not take
- **Take:** a still plate under a seamless forward-reverse loop; widgets in cover-fit frame units; draw-on SVG for gauge, route and chart; mono "::" labels on glass.
- **Do not take:** the alpine subject, the photo, the clip, the copy.

## Known weaknesses
Widgets can crop on tall or narrow windows because the frame covers; many glass blurs over a moving video are costly; text contrast depends on the plate under it; entrance timings are not given beyond the total.
