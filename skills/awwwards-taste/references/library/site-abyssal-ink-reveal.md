# Ink reveal — pointer-painted metaball ink fuses with corner blobs and reveals a hidden second layer

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its art, copy or name.

- **id:** `site-abyssal-ink-reveal` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** vintage engraving collage on sand paper · 2–3 · One stage · Pointer-painted threshold field + hidden reveal
- **recognition:** none claimed · **tech seen (prompt):** vanilla HTML/CSS/JS, WebGL2, WAAPI; no libraries

## Mechanism (one sentence, no style words)
Moving the pointer deposits weighted ink points along its path; they sum with three pre-baked corner-blob masks and every pixel above a 0.5 threshold renders as ink containing stars and a hidden second text layer, while the stroke holds about four seconds and retracts oldest-first.

## First viewport
Fixed 1440×968 stage: giant extruded outline headline with a stacked hard-shadow extrusion, six engraved cutouts arranged around it, navy corner blobs full of tiny stars, a difference-blended nav and a thin ring cursor alongside the native arrow. No scrolling.

## Journey or states
Intro ~3.8s: cutouts drift in from above on exponential curves and the jellyfish sweeps an arc over the headline. Painting: pointermove adds points every 16 frame-px after a weight-1.0 first point; touch/pen paint while pressed; max 1400 live points; life = grow .35s, hold 4.0s, shrink .6s FIFO. Pointer leave/down resets stroke.

## Layout and navigation
All copy/scene layers live in one fixed 1440×968 frame scaled by `max(vw/1440*.88, vh/968)` centred; portrait switches to flowing copy with a bottom-anchored scene. Scene cutouts sit above the ink canvas so ink flows behind them; nav uses `mix-blend-mode: difference`.

## Type, colour, material
Rubik 800 display, Rubik 500 reveal, Bebas Neue nav/logo, Fira Mono meta; sand `#E8E5D9`, deep ink `#0B2238`, aqua accent `#B8E0EC`; paper grain via SVG fractal noise; headline depth from 66 hard text-shadows.

## How it is made
Two transparent cutout sheets (4 sea creatures + 2 objects) produced by background removal; a 3-channel blob mask derived offline from a plate (threshold luma <120, keep 3 largest shapes, gaussian sigma 10 px at 1024 wide, pack R/G/B); a 2D-canvas hidden-text texture. WebGL2: quarter-res offscreen trail field (RGBA16F or RGBA8×.25) with additive quads radius `64*2.4`, value `weight*exp(−d²)`; final pass sums blobs + trail and thresholds with `smoothstep(.5±aa)`, `aa=max(fwidth*.75,.001)`.

## Motion and interaction
Trail life is FIFO so ink withdraws along its path; corner blob channels ride with creatures via shader offsets during intro; stars on a 22-px hash grid; intro animations are expo curves sampled into 49 WAAPI keyframes; frame draws only while something changes. Reduced motion: no intro/ink, static blobs/stars/nav; no WebGL: canvas hidden, paper/cutouts remain.

## Take / do not take
- **Take:** shared-threshold ink field so painted strokes fuse with static blobs; hidden text layer shown only inside the field; FIFO point life envelope; shader layer between copy and cutouts; offline mask packing; difference-blend nav.
- **Do not take:** deep-sea art, headline, hidden copy, palette.

## Known weaknesses
Offline mask derivation is not reproducible in-browser; two very different layout systems; hidden reveal is canvas-only (no keyboard/screen reader); reduced motion removes the only interaction; no acceptance/QA; external cutout dependencies.
