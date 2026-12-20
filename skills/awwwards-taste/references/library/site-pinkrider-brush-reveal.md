# Torn-brush reveal — pointer stamps punch a mask through one cutout and paint the matching second cutout through it

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its photos, copy or name.

- **id:** `site-pinkrider-brush-reveal` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** streetwear editorial diptych · 2 · One stage · Pointer-brush double-layer mask
- **recognition:** none claimed · **tech seen (prompt):** one HTML file, inline CSS/JS, Canvas2D, rAF, matchMedia; no libraries

## Mechanism (one sentence, no style words)
The pointer lays random multi-lobe blob stamps with a short life; the same stamp mask erases the front cutout and reveals the aligned second cutout only through the erased areas, so the second layer never leaks through the first layer's transparency.

## First viewport
Full-viewport hero: two opposing marquee rows of large type behind a transparent cutout figure, a flat tiny dot cursor, and a pill hint. Every pointer move changes the figure's outfit where the brush passed.

## Journey or states
Pointer move/drag paints stamps; stamps hold then shrink/fade over 1.1s. No click state. On coarse pointers after 2.5s idle the cursor auto-wanders along Lissajous-style sin paths and paints. Two marquees run left (38s) and right (32s).

## Layout and navigation
A 100svh hero panel; marquees and figure share the centre; figure anchored bottom-centre, cover-fit. ≤720px hides links, shifts marquees, resizes figure to `min(160vw, 64svh)` and hides cursor. Only nav CTA visible.

## Type, colour, material
Inter Tight 400–600; two flat outfit colourways from the paired cutouts; opaque hard-edged brush (no glow/ring/pulse) matches the cutout aesthetic; flat 14px custom cursor dot.

## How it is made
Two alias-registered transparent PNGs of the same pose and framing in different outfits; triple canvas: `mask` canvas holds strokes, main draws front image → `destination-out` with mask → temporary buffer draws mask `source-in` back image → composited back. DPR capped at 2. No libraries.

## Motion and interaction
Stamp geometry `base = max(W,260)*(.15 coarse | .12 fine)`, 3–5 lobes at random angle/offset/radius; stroke interpolation step `.04*base`, cap 40 stamps/move; life `k=1−age/1100`, radius scale `(k/.75)^.8` below .75; auto-wander `x=W(.5+sin(autoT*1.3)*.28)`, `y=H(.32+sin(autoT*.9+1)*.22)`. `matchMedia('(hover:none),(pointer:coarse)')` changes hint. Reduced motion only slows marquees in the prompt (skill must add a full fallback).

## Take / do not take
- **Take:** triple-canvas pointer mask compositing aligned layers; multi-lobe torn stamp; spacing-normalised stroke; coarse-pointer idle autopilot; opposing marquees; live media-query hint.
- **Do not take:** model photos, fashion brand, typography copy, cursor gimmick without keyboard alternative.

## Known weaknesses
No-JS shows no figure (canvas starts hidden); reduced motion nearly unhandled; no keyboard path to reveal; external image dependency; some markup stripped in the stored prompt; asset identity/rights risk if copied.
