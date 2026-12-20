# Kumo (motionsites.ai prompt) — one real 3D cup that turns and glides through four section poses

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional brand; do not reuse the model, copy or name. Rig documented in `awwwards-webgl/references/pinned-product-pose-rail.md`.

- **id:** `site-motionsites-kumo-cup` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a prompt the user pasted
- **surface:** landing
- **axes:** Soft 3D / clay · 3 · One stage · Scroll-linked object path + Ambient life
- **recognition:** none claimed · **tech seen (prompt):** three.js 0.160 (import map), GLTFLoader + Meshopt, RoomEnvironment, Lenis 1.1.13, SVG `textPath`, `IntersectionObserver`

## Mechanism (one sentence, no style words)
A single product model keeps turning like a turntable in a fixed transparent canvas while the scroll glides it between four screen poses (position, size, roll, pitch), so the same object is the hero of every section; the user can drag it to spin.

## First viewport
Saturated single-colour stage with a soft glow, a rotated headline reading bottom to top, four floating props, an orbit ring and drag handle under the object, a price, stepper, size chips and CTA. The object rises in from below, already spinning.

## Journey or states
Hero (centre, tipped to show the top) → section 2 (large, right) → section 3 (left, slight underside) → section 4 (tilted right, underside); a curved ribbon of marquee text and a wave cross section edges; reverse is exact.

## Layout and navigation
Four 100vh sections, each the same three background layers so edges are seamless; copy sits above the canvas (z 7 over canvas 6). Navigation: nav bar, arrow buttons (quarter turns), drag handle, links that Lenis-scroll over 1.6 s.

## Type, colour, material
Sour Gummy 900 display, Kaushan Script wordmark, DM Sans body; stage `#F4A3B8`, ink `#4A1B2C`, cream bands `#FFF5F7`. Unit `u = min(100vw/1440, 100vh/900)`, a separate phone unit and pose table.

## How it is made
Label-free packshot → image-to-3D → `weld`, simplify to 12 %, smooth normals by position, 2048 WebP textures, Meshopt (≈ 65 MB → 2–3 MB). The brand label is a curved cylinder band textured with real font lettering, found by ray-casting the mesh. ORM material needs metalness = roughness = 1.

## Motion and interaction
Pose by scroll: `k = easeInOutCubic(clamp((u − .04)/.68))`, damped `1 − exp(−dt·7.5)`; spin one turn per 4 s eased with `1 − exp(−dt·2.2)`; drag sets velocity `dx·.012·60` and coasts. Intro choreography with a failsafe at 6 s.

## Take / do not take
- **Take:** place → spin → model rig; one pose per section with a lerp window that finishes early; canvas between backgrounds and text; label drawn in code; separate phone poses; still-scroll-driven reduced motion.
- **Do not take:** the cup, brand, pink, copy, their GLB and sprite sheet.

## Known weaknesses
A generated mesh has an invented back; faceting after simplification; 230k-triangle budget is heavy for phones; no no-WebGL poster in the prompt.
