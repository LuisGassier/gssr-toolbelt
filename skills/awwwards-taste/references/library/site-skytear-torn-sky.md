# Torn paper sky — pointer-painted signed holes reveal a hidden painting behind the sky

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its images, copy or name. Recipe: `skytear`.

- **id:** `site-skytear-torn-sky` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** baroque oil under printed paper · 3–4 · One stage (+ divider band) · Pointer-painted signed field + autoplay intro
- **recognition:** none claimed · **tech seen (prompt):** single HTML, plain CSS/JS, one hand-written WebGL fragment shader, no libraries

## Mechanism (one sentence, no style words)
The hero's cloudy sky behaves like printed paper: the cursor records tear circles into a signed field that soft-unions with a base opening to reveal a painting beneath ragged white paper edges, and a later band reuses the same tear to split day sky from starry night.

## First viewport
A white framed sheet on a grey backdrop with a full-bleed cloudy sky hero, white logo box, sign-in/contact buttons and a tiny "move to tear the sky" hint; on load a central hole tears open in 1.5s showing an eye in a baroque painting.

## Journey or states
Intro waits .35s after textures, opens the base hole with quartic ease-out + slight overshoot. Pointer tears grow in their first 7% of life and heal over 2.8s; a click drops a bigger tear for 4.2s; touch drag tears too. A second inset band splits roughly 60% across with a ragged slanted edge and sweeps in; feature tabs auto-advance every 4.2s with a sliding progress slab and chart bars.

## Layout and navigation
White sheet max 1480px with 6px frame on `#bdbdbd`; hero height `clamp(440px, 46.6vw, 100svh − 12px)`; below: avatar strip, serif headline, logo marquee, tabbed feature grid with floating glass chart card, night band, footer. Breakpoints stack under 860px.

## Type, colour, material
Inter Tight sans for UI, Newsreader serif light for editorial display; blue `#2b8bf2`, ink `#14161c`, hairline `#e6e7ea`; square buttons/cards except chart card. White torn core about `#fbfaf6`, fibre noise, darkened printed lip, rim shadow into the hole.

## How it is made
Six generated stills used through seven URLs (sky full + small placeholder, painting, transparent hand cutout, statue collage, starry night, 2×2 avatar sheet); one full-screen fragment shader composites sky + painting + hand with noise-warped hole SDF, soft-max union blend .045, three octaves of edge noise and dynamic paper edge; no video or 3D.

## Motion and interaction
Live cursor carries a 0.075 circle; a new tear is added every 0.055 travel units; max 18 tears. Inside hole painting darkens to 42% at rim and clears .075 units in; sky zooms 6% with slow drift + pointer parallax, painting 10% opposite parallax; hand drawn last with drop shadow and wrist fade. DPR ≤1.5, render only while canvas on screen. Reduced motion: hole open, nothing animates; no WebGL: plain sky photo.

## Take / do not take
- **Take:** signed hole field with soft-union pointer history and lifetime; paper core + lifted lip + rim shadow shading; hidden layer visible only through the field; same shader reused as a section divider; glass chart card and auto-advance tab bar as supporting craft.
- **Do not take:** CRM copy, painting/hand imagery, cloud photo, brand colours.

## Known weaknesses
No JS/WebGL fallback beyond a still sky; no reduced-motion handling for tabs/marquee; pointer tearing has no keyboard path and no aria on tabs; white hint over bright clouds is a contrast risk; multi-octave per-pixel shader is heavy on phones; no QA hook/acceptance in the prompt.
