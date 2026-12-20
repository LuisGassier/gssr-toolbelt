# Entrance-clip slider — each slide's short film plays once from a matched still, holds its last frame, then a product copy flies to the cart

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `brewnight`.

- **id:** `site-brewnight-cold-brew` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** studio product photography · 3–4 · One stage · Slide set with entrance clips + fly-to-cart
- **recognition:** none claimed · **tech seen (prompt):** single HTML, no libraries; rAF + WAAPI, native `<video>`, embedded variable fonts

## Mechanism (one sentence, no style words)
Three product slides switch with measured acceleration, ghost clones and a stage-colour dissolve; each arriving slide plays a short clip from a matching "before" still to its final plate at 1.5× and holds, and "Shop Now" detaches a crop of the product and flies it along an arc into the cart.

## First viewport
One fixed 1440×900 stage: a tall product with a glass on a studio floor, headline and copy block, two CTA pills, side arrows, slide dashes and a cart pill. The first slide's clip has already played or is about to.

## Journey or states
Three slides. Autoplay 4500ms or wheel, keys, swipe (40px), dashes and arrows; wheel-step uses the shared classifier (180ms reset, impulse/sustained, 1100ms guard, one-deep queue). A switch lasts 1.7s; outgoing plate accelerates sideways with 3–12 ghost clones; incoming copy settles exponentially; stage colour dissolves. Shop Now triggers a 1050ms can flight, cart squish and badge count.

## Layout and navigation
Fixed stage on desktop with mirrored side plates and edge-gradient fades; phone/portrait flips to product crop above and copy below with its own unit. Dashes act as tab list; arrows sit at the edges.

## Type, colour, material
Archivo variable (width 100–125, weight 700–900) display, Inter body, Newsreader 600 serif accents; each slide has a measured stage colour with radial glow; product imagery is photoreal studio.

## How it is made
For each of 3 slides: a "before" still and a final plate (2048×1360, cropped to top 2048×1280) plus a generated 1920×1080, 25fps, 130-frame clip whose first frame matches the before still and last matches the plate; native `<video>` with `requestVideoFrameCallback`; per-clip alignment (`vy/vs`), seam mask and edge fades hide joins.

## Motion and interaction
Switch constants `K=2302, P=2.4, T0=.533, TAU=.197, END=1.7, inArt=.47`; ghost smear `L=max(0, speed−750)*.07` capped 220px with shrinking clones and a canvas snapshot of the current frame; can flight quadratic Bézier 1050ms easeInOutCubic with pick-up pop/rotation, cart squish 560ms and badge pop; reduced motion uses static plates, swaps instantly, no autoplay, no flight.

## Take / do not take
- **Take:** `plates-with-entrance-clips` carrier (before still → one-shot clip → final plate hold); ghost-clone smear without blur; measured switch constants with interruptible carry; arc snapshot fly-to-cart; shared wheel-step controller; reduced-motion plate fallback.
- **Do not take:** cold-brew brand, can/glass imagery, copy, fixed flavours.

## Known weaknesses
Nine large media files; before-still/clip/plate pixel matching is brittle; many ghost clones and canvas snapshots cost on low-end GPUs; no acceptance checklist or QA hook; no no-JS; a11y partial (tablist lacks tab keyboard semantics).
