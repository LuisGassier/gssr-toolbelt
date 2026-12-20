# Aero Drift selector — wheel-step swaps a product cutout and glides 15 theme tokens

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its art, copy or name. Recipe: `kicklab`.

- **id:** `site-kicklab-selector` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** game-console product UI · 2–3 · One stage · Discrete wheel-step re-theme
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS, WAAPI, CSS `@property`, alpha-bbox cutouts

## Mechanism (one sentence, no style words)
A wheel gesture or key press steps one large product variant out and the next one in, and the whole page — 15 colour tokens, giant name letter by letter, facts and thumbnails — re-themes with it; adding to bag flies a copy of the product to the cart.

## First viewport
One fixed non-scrolling stage: a giant white product name behind the centred cutout, product facts at top right, colourway selector and thumbnails beneath, size/wishlist/add-to-bag along the bottom. Not a hero-to-sections page.

## Journey or states
12 items, starting at index 5. One item leaves completely before the next slides in; the theme glides, the giant name sinks and rises from per-letter masks, the thumbnail rail re-centres and a select pill slides. Adding to bag flies a duplicate along a quadratic Bézier, pops the badge, squishes the key and counts the subtotal.

## Layout and navigation
Fixed 1440×900 design frame (`--u = min(100vw/1440, 100vh/900)`) with frame-coordinate helper classes. Phone/aspect <1:1 becomes a one-column scrolling grid; wheel stepping is off there, swipe and buttons step.

## Type, colour, material
Schibsted Grotesk 400–900; giant name 175u / 900. Twelve themes of 15 colours driven by `@property <color>` custom properties with one 1.1s transition; stage gradients and shadows are `color-mix()` of theme tokens.

## How it is made
Seven single transparent cutouts plus one 3×2 sheet holding six, cropped without slicing by the alpha-bbox div formula (`width: 100/bw %`, offsets in `%`). All UI icons are inline SVG.

## Motion and interaction
Wheel classifier: 180ms gap reset, impulse when armed and `> avg(last 4)*1.35 + 2`, sustained when ≥2 events and `≥ avg*.98`, `≥8` and 1200ms since last step, one-deep queue. Item out 380ms `cubic-bezier(.45,0,.55,1)`, in 820ms after 380ms delay `cubic-bezier(.22,1,.36,1)`, no crossfade. Theme 1100ms. Fly-to-cart 17 keyframes over 950ms. Reduced motion swaps instantly with no float, parallax or autoplay.

## Take / do not take
- **Take:** the reusable wheel-step gesture classifier; alpha-bbox sheet cropping; 15-token `@property` theme glide; no-crossfade item swap; per-letter mask name; quadratic fly-to-cart.
- **Do not take:** sneakers, console-game hex/rank/circle-key skin, brand and copy.

## Known weaknesses
No acceptance checklist, no accessibility/keyboard focus model, wheel hijacks scroll; autoplay and hover parallax can bother motion-sensitive users; heavy cutout payload; a hand-authored 12×15 theme table is brittle to edit.
