# Walkable photo stage — one fixed canvas blends photo nodes, walk films and live switches

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `bakery-tour`.

- **id:** `site-bakery-tour` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** warm isometric dollhouse photo tour · 3 · One stage · Walk / wheel / drag / click state compositor
- **recognition:** none claimed · **tech seen (prompt):** single HTML, WebGL1 full-screen triangle, mp4box 0.5.2 in worker, WebCodecs `VideoDecoder`, OffscreenCanvas

## Mechanism (one sentence, no style words)
One fixed WebGL canvas shows a graph of photo nodes — an isometric plan, a roofless miniature, and five eye-level rooms — and the visitor walks or hops between them through bidirectional clips while five live switches blend alternate photo versions over the same scene and product hotspots fill an order box.

## First viewport
A photoreal isometric roofless interior with five switches (lights, ovens, street lamps, fresh bread, front door) and a heading. A click on a room drops the roof and swoops into an eye-level walk.

## Journey or states
Positions 0 plan, 1 isometric miniature, 2 front door, 3 counter, 4 window seat, 5 dough room, 6 ovens. Inputs: tags/chips/tabs/minimap/logo hops, W/S walk, wheel, drag to look, A/D look. Clicking product dots opens cards and adds priced items to a box with quantities/total.

## Layout and navigation
Fullscreen fixed canvas with DOM interface on top: top tabs, minimap, room chips, switch pill rows, hotspots, box panel. Desktop model views shift the camera centre; phones scroll pill rows and open cards centred above the dot.

## Type, colour, material
Archivo variable (stretch/weight) and Figtree; warm cocoa/cream palette; measured stage colours. 21:9 room photos are aligned to a centred 16:9 crop that matches the clip end frames.

## How it is made
27 pixel-aligned stills (7 nodes, variants per switch) and 6 generated 1920×1080 clips that join consecutive nodes. WebGL shader composites photo nodes, film frames and five switch weights without ghosting (replace or multiply-ratio per switch). Clip frame pipeline uses mp4box + VideoDecoder → JPEG blobs → bitmap cache; per-clip 17-point playback tables equalise apparent speed.

## Motion and interaction
Position eases between stops; walking speed eases to .34 stops/s with release decay; wheel adds speed; drag look eased `1−exp(−7dt)`; arrival crossfades film→photo 0.2s; switch weights ease 7/s in, 9/s out. Reduced motion (or missing VideoDecoder) cuts straight to photos, no clips load.

## Take / do not take
- **Take:** node graph of photo/film with crossfade on arrival; switch compositor that replaces or multiplies-ratios variants without ghosting; 17-point playback table for constant apparent speed; hotspots to collect/configure an order in-place; photo-only fallback.
- **Do not take:** bakery, rooms, food assets, menu copy.

## Known weaknesses
Huge asset burden (27 registered stills + 6 clips, fragile pixel/matte alignment and clipped endpoints); no WebGL/no-JS fallback; external CDN/worker dependency; ordering is demo-only; no QA hook.
