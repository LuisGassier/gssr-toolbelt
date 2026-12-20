# Curved archive — drag/wheel steps a DOM 3D arc; clicking the cover grows a detail sheet from it

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its art, copy or name. Recipe: `vasari`.

- **id:** `site-vasari-archive` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** worn print archive · 2 · Index + detail · Drag/wheel-stepped 3D arc + clip-grown detail sheet
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS, no libraries; CSS `preserve-3d`, WAAPI, SVG `feTurbulence`/`feDisplacementMap`

## Mechanism (one sentence, no style words)
An endless curved shelf loops from spine to cover at the centre as the visitor drags or steps; selecting the centred cover grows a full-screen paper sheet out of the cover's measured rectangle and reveals a poster through growing displaced ink circles.

## First viewport
Single fixed screen: one worn object at centre turned to face the viewer on a curved shelf of spines receding both ways, a halftone glyph backdrop, a caption line and a year ruler. No scroll.

## Journey or states
36 shelf slots for 12 works, starting at slot 17. Drag, wheel, arrows/keys, year-ruler click or spine click glide the target to centre; the cover turns from spine to front and neighbours open outward. Click the centred cover: sheet grows from its exact rect in 1050ms, poster appears via seven growing turbulent circles; Escape/Close clips back to the current cover rect.

## Layout and navigation
Fullscreen fixed. Screen x is precomputed by integrating a falloff function so far spines pack tighter; cover-face and spine-face live in zero-size `preserve-3d` boxes. A 1px year ruler with a dot and ticks (1955–1990) navigates by year.

## Type, colour, material
Inter Tight display/body, Newsreader serif captions, Noto Sans JP for the halftone glyphs. Paper grain tile via `feTurbulence` multiply; cobalt accent line, Worn paper palette; SVG displacement for the ink-blot reveal.

## How it is made
Four transparent sheets (cover grid, spine rows, two redrawn correction sheets), 24 CSS crop rectangles; no WebGL. Detail-sheet poster is an SVG `<image>` cropped by viewBox math.

## Motion and interaction
Spring `s += (T − s)(1 − e^(−k·dt))`, `k = 5.2` / `18` while dragging; wheel snaps after 160ms idle; captions slide through masks only (650ms `cubic-bezier(.2,.8,.2,1)`, no opacity fades); detail sheet `clip-path: inset(...)` 1050ms `cubic-bezier(.76,0,.18,1)`; ink circles 1250ms ease-out cubic inside displacement map. Reduced motion makes spring instant, captions swap without slide, poster appears at once.

## Take / do not take
- **Take:** pure-DOM/CSS arc solver (cheap alternative to WebGL arcs); mask-only caption slide; detail sheet growing from the source rect; ink-blot SVG displacement reveal; wheel-step + spring; year-ruler index.
- **Do not take:** film titles, VHS/worn-tape skin, kanji backdrop, palette, custom cursor label.

## Known weaknesses
No acceptance checklist; custom cursor `cursor:none` with no focus-visible styles; 24 crops from generated sheets are fragile, three spines needed a correction pass; wheel interception; CJK font payload; no no-JS fallback.
