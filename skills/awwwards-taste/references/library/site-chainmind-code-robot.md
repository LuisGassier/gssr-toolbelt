# Code-built mascot — a fixed canvas robot is posed by scroll and pointer with no image or model files

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its character, copy or name. Recipe: `chainmind`.

- **id:** `site-chainmind-code-robot` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** warm paper grid + white ceramic 3D · 2–3 · Timeline / journey · Scroll-blended code-built mascot
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/ES module; three.js 0.160 via import map; RoundedBoxGeometry, RoomEnvironment; no images, video or GLB

## Mechanism (one sentence, no style words)
A fixed transparent canvas holds a character assembled from three.js primitives behind three scroll sections; scroll progress blends its camera, body and head between three poses while pointer offset adds small camera/head parallax, and a canvas-texture face changes expression with progress.

## First viewport
Warm paper-white page with thin vertical guide lines, a white ceramic boxy creature centred on a soft stage, glowing eyes blinking periodically, a floating auto-typing prompt box above the headline, right-rail dots and a minimal nav. No photographic assets.

## Journey or states
Three 100vh sections: `p = clamp(scrollY/innerHeight, 0, 2)`. Intro pose → product pose → reviews pose with cubic ease-in-out blend and 8%/frame damping. Secondary loops: 4-prompt typing box (38ms/char, 2.6s hold, delete 2 chars/14ms), 10-tab carousel auto-advancing every 2.4s over .9s, review arrows click-swap, face changes eyes→quote mark past `p > 1.55`.

## Layout and navigation
Canvas fixed fullscreen; DOM sections scroll above it; guides at 17%/50%/83%, right rail with 14 dots and a floating section label, announcement bar slides away after 40px. ≤900px hides guides/rail/feature list, adds paper backing behind copy and pulls camera back ×1.25.

## Type, colour, material
IBM Plex Mono for labels/prompt box, Schibsted Grotesk for display/body; warm paper `#EFECE6`-family, dark ink, soft glow accents. Character material is clearcoat physical material from primitives.

## How it is made
All geometry in code: rounded boxes/extrusions, custom canvas textures (512px conic-gradient ring, 512px face texture with ellipse eyes and blink/quote states), PMREM RoomEnvironment plus key/hemisphere/rim lights. Zero author media; only three.js CDN and fonts.

## Motion and interaction
Pose table: intro (`z 11.6, y 1.1, yaw −.42, head −.6,.16,.22`), product (`z 6.9, y 1.95, yaw −.2`), reviews; interpolate by cubic ease-in-out. Pointer offset smoothed 6%/frame moves camera ±.25x/∓.1y and adds head yaw ±.45/pitch ±.18. Object bob ±.02 sin(1.4t). `.rv` reveals via IntersectionObserver at .15, 1s `cubic-bezier(.2,.7,.2,1)`. Prompt has no reduced-motion handling (the skill must add it).

## Take / do not take
- **Take:** zero-media code-built mascot; camera/pose keyframe table blended by scroll; independent pointer parallax layered on scroll pose; canvas-texture face state; typing prompt micro-loop; section rail dots.
- **Do not take:** robot character design, brand, copy, UI skin.

## Known weaknesses
No reduced motion, accessibility, fallback or acceptance in the prompt; long fragile primitive geometry; three competing DOM loops distract from scroll; pointer parallax desktop-only; unpkg CDN dependency; no no-JS story.
