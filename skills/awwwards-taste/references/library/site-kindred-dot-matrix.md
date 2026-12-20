# Dot-matrix hands — a live luminance field dissolves one pose into another dot by dot

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its photo, copy or name. Recipe: `kindred`.

- **id:** `site-kindred-dot-matrix` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** black LED halftone on warm paper · 1–2 · One stage · Autonomous dot-field morph
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/vanilla JS, Canvas2D `getImageData`, rAF; one grayscale source sheet

## Mechanism (one sentence, no style words)
A full-viewport canvas samples two hand poses into tiny luminance grids and draws them as horizontal rows of circles whose radii follow brightness; each dot switches from one pose to the other at a seeded staggered time with a flickering front, so the image glitch-dissolves dot by dot and back.

## First viewport
Warm off-white hero, centred two-line headline (first line grey, second ink), black pill CTA with a rainbow blurred underglow, six grey partner wordmarks at the bottom; behind them two dot-matrix hands reach toward each other in a 20-second loop.

## Journey or states
No visitor state. 20s deterministic loop: right hand morphs pose A→B over 2.4–10.4s, left hand over 6.2–14.6s (each 1.6s dissolve); hands reach/breathe/roll in counter-phase; random rows glitch sideways at 7 Hz.

## Layout and navigation
Absolute canvas behind a centred nav, copy block and partner row. Portrait moves the hand band lower and wider with a copy-safe quiet zone around the CTA; ≤760px hides most nav links and wraps logos to two rows.

## Type, colour, material
Inter 400/500/600; background `#f7f7f5`, dots `#0d0d0d`, muted grey `#9a9a9a`; headline tracking −.035em, two-line contrast between grey and ink. Dot grid `step = max(5, W/205)`, row step `step*2.05`; five quantised radius levels.

## How it is made
One 2×2 black-and-white sheet of four isolated hands (two pointing pose, two open pose) loaded with CORS through an image proxy; four pre-downscaled 420px tiles; two tiny offscreen luminance canvases (`cols×rows`) drawn each frame; visible canvas draws dots from `getImageData` luminance. All partner logos are inline SVG; no video.

## Motion and interaction
Analytic loop `a = 2πt/20`; reach `(.035 sin + .012 sin2)·W`, scale `1+.07 sin`, roll `±.045 sin`; per-dot seed `0.55·hash(i,j)+0.45·hash(j·3.1,7.7)`; `useB = seed < m`; flicker front where `|seed−m|<.12`; row glitch based on `hash(tick,j)>.965`; quiet zones suppress dots near centre and headline ellipse. Deterministic `window.__render(t)` hook.

## Take / do not take
- **Take:** luminance-sampled dot-matrix field; two-pose seeded per-dot dissolve with glitch front; copy-safe quiet zones; analytic deterministic loop with a render-time hook; cheap 2-canvas luminance sampler.
- **Do not take:** the hands photo, the Creation-of-Adam composition, brand wordmarks, CTA copy.

## Known weaknesses
No reduced-motion handling for a continuously moving full-screen canvas; no no-JS/poster/ARIA; `getImageData` needs CORS and costs per frame on phones; exact 2×2 sheet registration is brittle; no acceptance checklist.
