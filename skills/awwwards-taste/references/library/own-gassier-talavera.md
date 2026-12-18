# Gassier — the last tile goes in

- **id:** `own-gassier-talavera` · **kind:** own · **path:** `examples/gassier-talavera` · **built:** 2026-12 (guided; approved comp A)
- **surface:** landing · **axes:** handmade glazed tile · realism 2 · one stage (a wall) then conventional sections · state change on scroll

## Mechanism
The brand's sentence is painted by hand on a Talavera tile wall; its last tile ("n.") floats over
its gap with combed mortar, and scrolling sets it in. "Software a la medida" = every piece painted
for its place.

## First viewport
The wall fills the viewport; the headline is the painted sign on it; a cobalt skirting strip holds the
short paragraph and two actions; the pointer nudges the camera slightly.

## Journey (7 sections)
Wall hero → three stuck-points on cobalt → eight stages as a tile board whose corners form rosettes
→ six projects as painted signs → eight services as an accordion → a painted price list → a form
where a tile paints the visitor's name.

## Layout and navigation
Counter under the wall (hero), cream bar with a double rule elsewhere, mobile menu as a tile board
in a `dialog`, footer with a border pattern.

## Type, colour, material
Young Serif + Red Hat Text. Cobalt `#142a72`, cream `#f3ecdf`, ochre `#9a5b00`, clay `#a35f3c`. Square
corners: they are tiles. CC0 studio HDRI; tile pattern painted by code (`src/tiles.js`).

## How it is made
three.js wall (instanced tiles, painted textures), occlusion only on desktop, DPR ≤ 1.5, render
paused offscreen; same wall as a poster image for no-JS, reduced motion and data saver.

## Take / do not take
- **Take:** the brand statement *becomes* the material; one object completes on scroll; the
  skirting strip carries copy without a generic bar.
- **Do not take:** tiles, Talavera, the n.

## Known weaknesses (blind jury, rounds 1–3)
The flat cream/blue band under the wall reads as a template strip pasted below a rich render; grout
lines cut through the painted words; every tile repeats the same two motifs and glaze (no chips or
pooling); lettering looks like a flat font overlay rather than brush-painted. Lesson: whatever
sits next to the hero render must belong to the same world, and hand-made needs variation.
