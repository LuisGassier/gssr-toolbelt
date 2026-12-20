# Field fields, chroma keys and code-built machines (from the 36-prompt corpus)

Reusable shader / procedural scene patterns distilled from the prompt corpus (`docs/recipe-pilot/all-prompts-comparison.md`,
`awwwards-taste/references/library/recipes/`). Each recipe gives parameters; this file explains the architecture.

## Signed hole field with a torn paper edge (`skytear`)

- One full-screen fragment shader composites a "top sheet" (sky) over a hidden layer (painting/photo) plus optional
  foreground cutout. A scalar field is positive where the top sheet is torn away:
  `field = smoothUnion(baseHole, cursorTears, blend .045)` + FBM edge noise (e.g. amplitudes `.05@13, .022@42, .006@120`).
- Store up to ~18 tear records (position, birth time, radius). Each grows over the first 7% of its life and heals
  with smoothstep; live pointer adds a small tear, click adds a big one. Subtract `fwidth(f)*.75` from the
  threshold so edges stay about a pixel wide at any resolution.
- Shade the edge as material: white torn core (`#fbfaf6`, width noise-varied .007–.023, fibre noise), lifted-lip
  darkening band, rim shadow (darken the hidden layer to ~42% at the rim and clear over .075 units).
- The same field works as a section divider band (split sky/stars along a slanted ragged line).
- Use physical targets where possible: hole is in aspect-corrected units (height = 1) so it holds on any viewport.
- Fallback: plain top photo when WebGL is absent; reduced motion opens the hole once, no tearing/drift.

## Shared-threshold metaball ink with hidden text (`abyssal-ink-reveal`)

- Sum a static RGB mask (three pre-baked blob channels, 0.5 level = edge) with a quarter-resolution additive trail
  FBO: instanced quads radius `64×2.4`, value `weight×exp(−d²)`. Final pass thresholds the sum with
  `smoothstep(.5 ± max(fwidth*.75, .001))` and outputs premultiplied ink alpha.
- Because trail + static blobs are added before one threshold, strokes bulge and fuse like liquid.
- A 2D canvas texture of hidden copy (or another image) is sampled in sand colour only where the ink alpha is 1;
  layer order `.copy → ink canvas → cutouts → nav` lets ink flow behind foreground objects.
- FIFO point life (grow .35s, hold 4s, shrink .6s) makes the stroke retract along its own path.
- Never put essential content only inside the ink: provide a DOM/keyboard equivalent.

## Luminance dot matrix (`kindred`, Canvas2D)

- Decode a high-contrast source sheet into 2 tiny offscreen canvases sized `cols × rows` (one pixel = one dot).
- Each frame draw the two poses into the tiny fields, read luminance, then map each dot to one of 5 quantised
  radii (`0, .26, .52, .78, 1`) and draw circles on the visible canvas. `step = max(5, W/205)`,
  `rowStep = step*2.05`, base radius `step*.46`.
- Per-dot seeds (`0.55*hash(i,j)+0.45*hash(j*3.1,7.7)`) drive a staggered pose dissolve and a glitch front.
- Suppress dots in copy-safe quiet zones (centre gap, headline ellipse) so text stays legible.
- Expose `window.__render(t)` for deterministic captures; cap DPR at 2; consider lowering grid density on phones.

## Chroma-key clip over page content (`ostara`, `coffee-spiral`)

- Two-slot WebGL video texture pipeline: `d = g − max(r,b)`, `alpha = 1 − smoothstep(.06,.32,d)`,
  un-mix key colour from RGB and despill `g = min(g, max(r,b))`. Draw premultiplied (`ONE, ONE_MINUS_SRC_ALPHA`).
- Pair a looping clip with a second player crossfading the last ~0.2s to avoid a jump; start incoming clips at
  a chosen offset so an effect lands after the section slide arrives.
- Chroma assets need flat lighting/background; test fringe edges and provide a still fallback.

## Code-built geometry as a zero-asset hero (`chainmind`, `medusa`, `moomoo-carton-ring`)

- **Primitive mascot** (`chainmind`): rounded boxes/extrusions, clearcoat physical material, PMREM RoomEnvironment
  and 2–3 lights; a canvas texture supplies eyes/face state (blink, quote mode); scroll blends camera/body/head
  between pose anchors and pointer adds small offset. No model pipeline needed.
- **Procedural machine + single playhead** (`medusa-field-simulator`): make every pose, camera and HUD value a pure
  function of one `t` (0–25s loop) from a keyframe table. Scrubbing/seek is then exact in both directions.
  Geometry catalogue: lathe profiles, extruded gears, instanced link chains updated by a quaternion solver,
  instanced bubbles, canvas shadow; render HUD from analytic functions of `t`; project 3D anchors to DOM labels.
- **Code-built product rig** (`moomoo-carton-ring`): `BoxGeometry` body + custom roof `BufferGeometry` + cap/straw
  pivots; a label sheet is UV-cropped (`repeat/offset`) onto the product. Keep a still or lower-poly pose for
  mobile; cap DPR and triangles.
- Budget rule from the corpus: keep GLB under ~3–5MB after decimation/compression (one prompt shipped 34MB and is
  a counter-example); code-built geometry has zero download but still costs GPU time — pause offscreen, lower DPR
  on phones, and never autoplay a heavy scene under reduced motion.

## Checklist before shipping any of these

- No-WebGL / reduced-motion / no-JS fallback visible and intentional (poster, stills or DOM state).
- Text contrast measured over moving/bright media; add scrims or solid plates, not hope.
- Keyboard equivalent for pointer fields, drag orbits, sliders and custom cursors.
- Cap DPR (1.5–2), pause rendering offscreen/hidden tab, dispose on unmount, handle `webglcontextlost`.
- A deterministic hook (`?still`, `?rec`, `__render(t)`) for audit captures.
