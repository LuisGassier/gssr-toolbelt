# Craft Floor and the Primitives Ban

## Contents

- 1. The primitives-kit ban
  - Three.js demo smell test
- 2. Asset-first or shader-first decision (before coding)
- 3. World-fit and art-direction proof before coding
- 4. Craft floor for scenes
- 5. Scene review rubric (0–2 each; reject < 10/14)
  - Fresh-eyes reviewer questions
- 6. When WebGL should NOT be protagonist
- 7. Frontier alternatives to the "orb / blobs" rut

Read this **before** choosing a blueprint in `08-scene-blueprints.md`. Blueprints are starting
concepts, not permission to assemble a Three.js demo. A protagonist scene built from stock
geometry fails the same way every time: it looks like a tutorial with a nicer font. Frontier-level
work starts from a cultural world, real or authored assets, and a composed still — never from the
primitives kit.

## 1. The primitives-kit ban

A protagonist scene whose 3D assets are only `IcosahedronGeometry`, `TorusGeometry`,
`SphereGeometry`, `CylinderGeometry`, `BoxGeometry`, `Points` scatter and a radial-gradient sprite
for glow/depth is a **rejected Three.js demo**, not art direction. Stacked rings around a faceted
ball — or plates orbiting a glowing core — is the single most recognisable AI-generated 3D hero.
Do not ship it, however good the palette tokens are.

When the only planned 3D assets are default primitives, do one of two things:

- **Choose a non-primitive approach.** Switch to a textured/typographic/shader-led scene (§2),
  or make WebGL an accent/none (§6).
- **Earn primitive use as a strict system.** Primitives are allowed only when all of these hold:
  1. The primitive is the concept, named in the brief (e.g. "the product is literally one disc",
     "typographic plates as physical specimen cards") — not filler in space.
  2. Geometry is customised: custom shader material, authored texture/atlas, bevelled/cut/merged
     shapes, displacement, size hierarchy, or explicit placement logic that a viewer could
     describe as a system, not "a few objects floating".
  3. Composition includes brand typography or imagery as a first-class layer — primitives alone
     never fill the frame.
  4. A stranger would not call it "an icosahedron with torus rings" in one glance.
  5. It survives the smell test below.

A primitive may also appear as a **supporting prop** (1–2 props casting light/shadow behind a
hero texture or type), never as the protagonist.

### Three.js demo smell test

Run this on the plan, then on the first rendered frame. Any **two** hits = stop and re-decide.

- Faceted polyhedron (icosa/dodeca/octa) at centre with emissive rim or wireframe.
- Torus/tube rings orbiting or stacked around a sphere/cylinder.
- Disc/cylinder "plates" or slabs arranged in a neat arc or helix.
- `Points` dust/sparkle field added for "depth" with no relation to the concept.
- Sprite/ShaderMaterial radial glow as the main light source or halo.
- Default material grey (`#888`), default `MeshStandardMaterial` with no env map, default
  blue-grey background, default OrbitControls-like motion.
- Everything floats and slowly rotates; nothing touches, overlaps, or casts intent.
- Bloom + chromatic aberration + particles carry the "wow" because geometry is bare.
- The still frame could belong to any SaaS/AI/agency site with the logo swapped.
- Reviewer could name the geometry ("ball", "rings", "donuts") instead of the idea.

## 2. Asset-first or shader-first decision (before coding)

Decide what **carries the image** before choosing any geometry. Geometry complexity is the
cheapest place to look demo-ish; graphic design and authored surfaces are what read as award work.

| If the concept is… | Lead with | Notes |
| --- | --- | --- |
| A real object, product, sculpture, character, artefact, or physical brand world | **Asset-first**: custom GLB / commissioned or licensed sculpt / photographic multi-angle / physical model scan | Needs real model, UVs, textures, studio light rig and env map. No stand-in primitives. |
| Type, print, editorial, ink, glass, paper, archive imagery, pattern, map, material study | **Shader-first / texture-first**: custom GLSL on planes, authored canvas textures, displacement/refraction of real artwork | Cheap, distinctive, art-directable without a 3D artist. Usually the right call for agencies, SaaS, culture, finance, editorial. |
| Documentary/story, people, place, product photography, archive | **Images/video/canvas-2D carry it**; WebGL is planes, distortion, transitions, masking | Do not model what a photo does better. Keep real DOM images for content. |

Practical ways to get real art direction without a 3D artist — pick one and go deep:

- **Archival / public-domain imagery as planes**: museum open-access scans, engravings,
  botanical plates, old catalogues, maps (verify PD/CC0/OFL-compatible licence; record source and
  licence). Map on planes with custom halftone, duotone, risograph, scanline, grain or ink-bleed
  shaders; stack into a tunnel, wall, flip-book or stage.
- **Authored typographic textures**: typeset a poster/specimen/spec-sheet in canvas 2D or SVG →
  rasterise → use as albedo, displacement, bump, mask or refraction source. Kinetic type as real
  geometry (Text3D/MSDF/SDF) only when the wordform is the hero.
- **Stills you art-direct**: generate or shoot 3–6 disciplined frames (same light, palette, lens),
  grade them, use as textured planes. A strong photographic frame beats a weak 3D object.
- **Procedural material shaders**: ink-on-type erosion, letterpress/emboss, glass over print,
  risograph misregistration, film burn, liquid emulsion, topographic/contour extraction from
  height or data maps, woven/silk/foil. One material story, pushed hard.
- **Licensed GLB/scans** when budget exists; always optimised, art-directed with light and
  composition, never raw sample models (no DamagedHelmet, Suzanne, random chair).

Emphasise **composition and graphic design over geometry complexity**: crop, scale, negative
space, overlap with DOM headline, one focal object/plane, limited palette, deliberate lens.

## 3. World-fit and art-direction proof before coding

Do not open a scene file until all of this exists in the brief (compact paragraph + 3–5 images):

1. **Reference board** — 3–5 real references (award sites, print, film, photography, packaging,
   exhibition design). For each: what it does, what you borrow (composition, material, motion
   temperament, type relationship), what you must not copy. No reference = no direction.
2. **World / territory** derived from the brand's audience and cultural context — not the
   category default ("AI = dark gradient + orb", "agency = big type + chrome blob", "finance =
   glass cards"). Name the world in one sentence (e.g. "1990s print auction catalogue",
   "field survey archive", "press-room specimen sheets").
3. **Asset-vs-shader decision** (§2) with the chosen source assets/shaders and licences.
4. **Hero still / poster test** — produce a still frame (or keyframe comp) first. It must work
   as a poster on its own: readable hierarchy, palette, type, focal point, negative space. If it
   looks like a Three.js demo, the direction is not ready.
5. **Palette and material thesis** — 3–5 colours from brand/tokens, one dominant material story,
   explicit lighting direction (key/rim/fill, warm/cool, intensity contrast), grain/dither shared
   with DOM.
6. **Typography / DOM overlay composition** — which type scale, where it sits relative to the
   scene plane/object, overlap rules, contrast plan.
7. **One signature gesture** — the single motion/interaction the site will be remembered by
   (e.g. scroll peels print plates; type erodes under ink; plates align into a spread). Not a
   pile of effects.
8. **Gate**: answer "would this be screenshotted as a Three.js demo?" honestly. If yes or unsure,
   rework the still before coding.

## 4. Craft floor for scenes

Every protagonist/scene build must meet this floor regardless of stack:

- **Custom materials, lights, environment.** No default grey/white materials, no default
  background, no unlit bare primitives. Author a light rig (key, rim, bounce, ambient) or
  shader lighting; use env maps/HDRI sparingly and tastefully; grade colour to site tokens.
- **Bespoke composition.** Intentional crop, scale contrast, negative space for DOM type,
  foreground/background depth, overlap with headline. The scene is framed, not centred-and-floating.
- **DOM typography as co-star.** Headline/copy/labels are composed with the canvas grid, with
  contrast verified over the busiest frame. No dark scrim card crutch if layout can create quiet.
- **Frame restraint.** One focal motion (drift, scroll arc, pointer light, one transition). Do not
  stack bloom + chromatic aberration + particles + fluid + DoF at once. Post only when earned.
- **Grain/dither shared with DOM.** 2–4% film grain / dither on the canvas; match CSS grain
  overlay so canvas and page feel one image.
- **Camera/FOV discipline.** FOV ~28–40° for object/perspective scenes (avoid 75°+ wide distortion),
  stable horizon, damped small-range pointer parallax, no nauseating auto-orbit, framing verified
  at 390 px and 1440 px.
- **Object scale and placement.** Real-world/proportional scale, resting anchor or intentional
  float, visible contact/shadow/grounding where appropriate; nothing randomly scattered.
- **Art-directed fallback/poster.** The poster is a designed composition (same type, grade, grain,
  copy structure), not a blank frame or raw canvas screenshot; reduced motion, low power, no-WebGL
  and context loss all land on composed states.
- **Asset licensing.** Every image/font/model/HDRI has a recorded source and commercial-safe
  licence; generated assets documented; no sample-model dumps or copied signature scenes.
- **Non-negotiables still hold.** Performance/DPR/pause/cleanup, LCP independent of canvas,
  a11y (`aria-hidden` canvas, real DOM content, keyboard/reduced-motion), budgets from `07`.
  Craft never overrides these.

## 5. Scene review rubric (0–2 each; reject < 10/14)

Score the built scene fresh, before shipping. Any 0 on rows 1, 2 or 7 is an automatic reject.

| # | Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- | --- |
| 1 | **Idea / world fit** | Generic, could be any brand | Brand-adjacent theme | World derived from audience, unmistakably this brand |
| 2 | **Distinctiveness beyond primitives** | Primitive kit + particles/glow | Primitives customised but still readable as demo | Authored asset/shader/type system; not nameable as "sphere + rings" |
| 3 | **Material / light** | Default grey, flat or default HDRI | Custom colour but generic lighting | Deliberate light rig, material story, grade, grain shared with DOM |
| 4 | **Composition with DOM** | Canvas pasted behind default layout | Object placed in a grid | Canvas + typography composed as one poster across breakpoints |
| 5 | **Motion choreography** | Auto-spin/chaos or nothing intentional | Gentle loop | One signature gesture, damped, narratively/scroll-driven, restrained |
| 6 | **Fallback craft** | Blank/CSS box/unstyled error | Poster image present | Poster is a designed still; reduced motion/no-WebGL low-power all composed |
| 7 | **Budget & robustness** | Blows perf/LCP/a11y or unknown | Within budget with caveats | Measured 60fps target, DPR clamp, lazy mount, cleanup, context loss, a11y |

### Fresh-eyes reviewer questions

- What is this scene *about* for this brand, in one sentence without reading copy?
- What are the 3D assets made of — and would I describe the frame as "a ball with rings"?
- Would this still be impressive as a static poster with the canvas paused?
- Does the DOM type feel designed with the scene, or dropped on top?
- Is there one memorable gesture, or several effects competing?
- What happens with WebGL blocked, reduced motion, 390 px, slow 4G?
- Could I swap the logo and reuse this for another client? If yes, fail.

## 6. When WebGL should NOT be protagonist

If the concept does not need space, material simulation or real-time interaction, **do not force
3D to look modern**. Choose:

- **Typography-led editorial** with CSS reveal, scroll snapping, editorial grid, print textures.
- **Photography/still sequences** with CSS clip/scale transitions, image sequences, video loops.
- **Canvas-2D or SVG** for grain, grain gradients, halftone/riso filters, map/data visuals, type
  distortion that is 2D in nature.
- **WebGL as accent** (one hover distortion, grain, one small transition) instead of protagonist.

Return "WebGL: none/accent" in the role decision when 3D adds cost without meaning. A strong
non-3D art direction beats a weak 3D hero every time.

## 7. Frontier alternatives to the "orb / blobs" rut

Each is shader/texture-first, art-directable without a 3D artist, with an intentional fallback.

1. **Photographic archive tunnel** (agency, culture, editorial) — 8–14 licensed archival/own
   photographs or engraving plates on planes; scroll flies through them with depth fog, halftone/
   duotone shader, edge lighting, DOM chapter titles pinned in negative space. Signature: plates
   align into a spread at rest.
   *Fallback:* stacked editorial stills with same grade and type; static collage poster.
2. **Typographic specimen wall** (studio, SaaS brand, event) — huge authored type posters
   (canvas → texture) on planes/tiles; hover/scroll ink erosion, refraction or letterpress
   displacement reveals sub-copy; DOM headline + meta anchors the grid. Signature: cursor ink
   dissolves the top specimen into the next layer.
   *Fallback:* real DOM specimen layout with CSS hover/clip; poster of the exact keyframe.
3. **Cartographic / data terrain scroll** (infra, fintech, logistics, climate) — real map/height
   data rendered as contour/terrain shader with labels as DOM; scroll travels the route, highlighting
   real nodes/regions; ink/engraving cartography palette. Signature: contour lines resolve into
   the product's network.
   *Fallback:* designed static map/contour SVG + DOM data list; reduced motion shows full map.
4. **Print-plate diorama with halftone shader** (publishing, heritage brand, food, fashion) —
   layered engraving/photo cut-outs on a few depth planes, lit like a paper theatre, halftone +
   duo-tone + paper grain; pointer parallax and scroll rotate plates slightly. Signature: layers
   fan like a pop-up plate at the hero moment.
   *Fallback:* designed collage poster + CSS subtle parallax; real DOM copy and CTAs.
