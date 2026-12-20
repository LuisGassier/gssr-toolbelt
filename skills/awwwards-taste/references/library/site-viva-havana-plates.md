# Split-plate Havana — a facade splits and strips fan out, then scroll crossfades day to night and lifts the columns

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its plates, copy or name.

- **id:** `site-viva-havana-plates` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** pastel Caribbean street + paper-craft · 2–3 · Timeline / journey · Two-act shader plate with LUT choreography
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/vanilla JS + WebGL2/GLSL; no libraries

## Mechanism (one sentence, no style words)
A flat facade hides a street scene; on load it splits and slides off while eight vertical strips of the picture fan from the centre to their places, then scrolling drives a shader crossfade from day to night and lifts each column along a curve like a tilting camera, while a ledge and title rise from below.

## First viewport
Sticky full-screen hero: a cream colonial facade with a centred wordmark; after a .4s hold it opens over ~1.2s (the pieces land at 1.17s) revealing the dark interior of the street, then the strips settle and the page is ready to scroll.

## Journey or states
Act 1 timed intro (facade halves slide, eight strips fan out with inner pieces leading up to .1s). Act 2 scroll over 260svh: progress drives `nightAmount`, `pan` column lift and ledge/title rise; scrolling up reverses exactly. No other states.

## Layout and navigation
Sticky 100svh hero inside a 260svh track. Geometry derived from the viewport: plate box `ph=max(W/1.506,1.26H)`, street strips are full-height triangles, outer pieces carry +9% mirrored image so edges never open. Nav wraps on phones; verified at 25 sizes.

## Type, colour, material
Black Ops One display, Montserrat variable nav/body; palette from generated daylight salsa street and neon night pair; white nav over daylight is a contrast risk.

## How it is made
Four plate layers: day street 2048×1360, pixel-aligned night street 2496×1664, facade 2496×1664, ledge band 3120×1328. Two small GLSL effects: vertex column displacement `r = min(.32, .022 + 1.02*|d|^1.5)` and fragment mix `day(u,v)` → `night(u + .0016*, v)`; fallback ladder WebGL2 → DOM pieces with day/night canvases → direct plates + fixed pan.

## Motion and interaction
Measured 30fps LUT arrays drive facade slide (30 samples) and strip fan (36 samples); scroll uses a 35-frame reel table with critically damped spring `ω=9`; ledge top LUT from frame 137; title `min(.118H,.105W)`. Reduced motion skips intro/spring; scroll maps directly to night/tilt/ledge.

## Take / do not take
- **Take:** "pieces are the picture from first frame to last" split-and-fan intro; day/night shader crossfade with column lift as fake camera tilt; LUT-driven measured choreography; explicit WebGL/image fallback ladder; geometry recomputed per aspect.
- **Do not take:** Havana scene, plates, title/copy, palette.

## Known weaknesses
Requires a pixel-aligned day/night plate pair (2.5px hand correction); hidden scrollbar/fake track; no keyboard alternative to scroll; ~1.2s forced intro; four large textures memory pressure; no no-JS/QA; contrast risk.
