# Tin burst and colour flood — one product's contents erupt from its mouth, are sucked back, and a new colour floods out of it

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `mint-tin`.

- **id:** `site-mint-tin-burst-flood` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Flat gradient colour + sprite-sheet product art · 2 · One stage · State change (burst-in, pull-back, circle flood)
- **recognition:** none claimed · **tech seen (prompt):** one HTML file, GSAP 3.12 (no plugins), canvas sprites, one rAF loop for parallax and float

## Mechanism (one sentence, no style words)
An open tin sits bottom-right under a giant tilted two-line headline; switching flavour pulls the splash, mints, fruit and letters back into the tin, shuts the lid and spins it, floods the new background colour out of the lid as an expanding circle, then bursts the new flavour out again.

## First viewport
A two-stop gradient with grain; cream tilted headline at the left; a splash from the tin mouth across to the left edge carrying ten tablets; a fruit above the tin; a starburst sticker; a lid leaning on the tin and cut by the bottom edge; five small selector tins and two round arrows at the right edge; description, quantity and add pills bottom-left; cart pill top-right. The page never scrolls.

## Journey or states
Five flavours in a loop (wrap). One change = pull-back (about .5 s), flood plus lid spin (.85 s, art swapped while the lid is edge-on), burst-in (about 1.3 s); input is ignored during it. Selector, arrows, arrow keys, wheel (threshold 60) and swipe (50 px) all change flavour.

## Layout and navigation
A 1344×752 design stage scaled by script; a separate art group with its own translate and scale so the tin keeps its bottom-right anchor and never covers the controls; a stacked phone layout (row of five tins above a full-width add button) when portrait.

## Type, colour, material
Archivo italic 900 on its variable width axis (headline width 74, sticker width 100) uppercase, each letter an inline-block in an overflow-hidden line; DM Sans for UI. A cream, an ink and a dark sticker colour; one gradient pair per flavour.

## How it is made
Per flavour one transparent sheet (splash, tin with mints, ten loose tablets) cut once into canvases; separate lid and fruit images; all five flavours decoded before the first change. GSAP timelines with named eases.

## Motion and interaction
Everything leaves and returns through one point, the tin mouth (also the splash's clip origin). Pointer parallax with a depth per layer (the headline moves the opposite way); idle float on an extra inner wrapper; letters squash on hover; lid click rattles the lid and hops the mints; add flies up to five mints to the cart in a lob. Reduced motion: no burst, float or flood, instant swap, parallax stays.

## Take / do not take
- **Take:** one origin point for departures, returns and the colour flood; a flood circle that starts at the product; three transform wrappers (tween, parallax, float) so they never fight; prepare all states before the first change.
- **Do not take:** the mint subject, the sprite art, the palette, the copy.

## Known weaknesses
Wheel, swipe and keys can hijack scrolling on a page that never scrolls anyway; many simultaneous transforms are costly on weak GPUs; headline letters rely on motion for their reveal; flavour sheets are large.
