# Saltline build — a sketch-to-finished film is scrubbed by scroll, then composed sections continue the story

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `saltline`.

- **id:** `site-saltline-build` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** paper-and-wash architecture · 2–3 · Timeline / journey · Decoded-film scrub + composed scroll sections
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/JS, Lenis 1.1.13, mp4box.js 0.5.2 in worker, WebCodecs `VideoDecoder`, 4 encoder workers, OffscreenCanvas, ImageBitmap LRU

## Mechanism (one sentence, no style words)
A 330vh pinned hero scrubs a generated construction film from sketch to finished building while copy crossfades over it; then scrolling drives a horizontal 3D-tilted card gallery, a four-stage sticky process card that wipes between images, and a fixed parallax photo band.

## First viewport
A sepia pencil-and-wash sketch of a half-built cliff house fills a pinned stage under a thin nav; a staircase of vertical reveal bars clears on load, then the headline and copy types on.

## Journey or states
Hero film: scroll builds the house 0→6s, camera glides 6→8.6s, last part holds (film is 10s but never plays to the end). Then proof/stats, pinned horizontal 4-slide gallery, 4-stage process with sticky image card, full-width parallax band.

## Layout and navigation
Sticky 100vh hero inside a 330vh track; inline sections after; gallery section height = viewport + `pitch*3`; process uses sticky card and stacked stage columns. Phones get a real recomposition (`--u: 100vw/760`, 5 reveal bars, gallery cards 86vw, process becomes column).

## Type, colour, material
Inter Tight 100–900 embedded; sand paper `#EDE3D8`, near-black sections, terracotta accent, ink types. Copy is DOM, never baked in the film.

## How it is made
One generated 10s film (1920×1080, 25fps, 250 frames) plus a plate still, two 2×2 sprite sheets (gallery and process photos) and one band photo. Decode pipeline: worker demuxes with mp4box, `VideoDecoder` frames → four encoder workers → JPEG q.88 blobs; main thread caches ImageBitmaps in a 96-entry LRU with 6 decodes in flight; draws two neighbouring frames at alpha `frac`.

## Motion and interaction
`heroP = clamp(raw/.82)`, `tShow` damps toward target with `1−exp(−9dt)` capped at 4 clip-s/s; sub-frame crossfade; gallery card `rotateY` from distance; active slide triggers 340ms glyph scramble and 1000ms count-up; process card `clip-path` wipe `.36s cubic-bezier(.65,0,.35,1)`; band is a fixed image revealed by moving `clip-path: inset(0)`. Reduced motion removes reveals/Lenis but hero still scrubs with scroll.

## Take / do not take
- **Take:** frame-cache pipeline with backpressure; sub-frame crossfade; staircase bar loader; glyph scramble + count-up on active index; sticky-image process wipe; pinned horizontal perspective card gallery; fixed band inside clip-path.
- **Do not take:** the house, sketch style, imagery, copy.

## Known weaknesses
Very heavy memory/CPU (≈6s decode, 250 blobs, 96 bitmaps); WebCodecs support gap with no UI fallback (plate remains); no-JS blank; no acceptance checklist or QA hook; low-contrast small text; weak keyboard/ARIA; Lenis injected from CDN.
