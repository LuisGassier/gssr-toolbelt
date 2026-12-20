# Travelling product — one object travels from an arc carousel into a pinned flip story and onto its own card

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its art, copy or name. Recipe: `stride`.

- **id:** `site-stride-traveller` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** bright flat product stage · 3 · Timeline / journey · Arc carousel + object traveller
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/ES module; three.js 0.160 + RoomEnvironment + CanvasTexture; one sprite sheet and one entrance clip

## Mechanism (one sentence, no style words)
Pick a product from a draggable 3D arc; scrolling lifts that same object out of the arc into a pinned section where each ×4 scroll step flips it, then a burst of ingredient sprites spins it, and it settles onto its own shop card before a small builder adds it to the cart.

## First viewport
Warm bright stage with a giant product name behind an arc of seven visible 3D packages (five flavours, looped), a counter and next arrow, tiny nav. The centre package is largest and faces forward.

## Journey or states
Hero arc (drag, pointer, clicks, ←/→ keys, 3.2s autoplay) → scroll into a 500vh pinned section: four steps (180° flip per step, text crossfades, time-tweened not scrubbed) → storm of 20 sprites → object blends onto its flavour card in the shop grid → 3-slot builder with add-to-bag flight to nav.

## Layout and navigation
One fixed WebGL canvas at `z 2`, DOM front layer at `z 3`; sticky 100svh sections inside the page; a separate phone layout frames the pinned section at 390×780 and turns shop cards into a snap strip.

## Type, colour, material
Archivo Black display, Inter body, DM Mono labels; per-flavour stage colour grows as a feathered radial wipe from behind the centre item, committing the CSS token on completion.

## How it is made
One transparent sheet 2688×1520 (five wrappers + five ingredient bits) cropped by CSS or uploaded as canvas textures; package geometry is code-built `PlaneGeometry(30,64)` with pillow/crimp vertex displacement, back label drawn to a canvas texture; no GLB.

## Motion and interaction
Arc slot table (`dx` up to 860u, height 430→280u, rotate up to 40°); slide 650ms + 160ms per extra slot `cubic-bezier(.25,.75,.2,1)`, snap after drag. Traveller position blends screen arc → DOM rect of pinned target → live card rect. Flip is a 720ms time tween inside the scroll range. Fly-to-cart 900ms arc. Reduced motion skips intro/autoplay/float/storm/flight.

## Take / do not take
- **Take:** slot-table arc; pointer-dragged arc with nearest-slot settle; one object travelling through screen-space / DOM-rect / card-rect anchors; feathered colour wipe; time-tween flips inside a scroll story; sprite-crop formula; fly-to-cart arc.
- **Do not take:** bar brand, flavours, wrapper art, colour palette.

## Known weaknesses
WebGL-only hero with no fallback; white controls can lose contrast on pale flavour stages; smooth-scroll interception; many magic numbers; heavy task surface for one page; no no-JS fallback.
