# WebGL Art Direction: Protagonist, Not Demo Reel

## Contents

- 1. Decide the role (before choosing an effect)
- 2. What makes WebGL feel award-level (and not like a tutorial)
- 3. Signature scene blueprints
- 4. WebGL + DOM layout patterns
- 5. Cliches and failures to avoid (unless knowingly subverted)
- 6. Art-direction brief for a scene (fill before coding)

Most "3D websites" fail the same way: a spinning torus, a particle blob, or a chrome sphere
dropped on a dark page with a generic grotesk headline, no relationship to the brand, no
composition, no fallback. WebGL becomes a screensaver. Award-level WebGL is **art-directed**:
the scene has a concept, a color/material logic tied to the brand, a deliberate interaction
with scroll/pointer, and a DOM layer designed to sit with it.

## 1. Decide the role (before choosing an effect)

| Role | What it does | When to choose | Cost/risk |
| --- | --- | --- | --- |
| **None** | Static composition, type, photography, CSS motion | Brand does not benefit from real-time imagery; content/editorial site; performance-critical contexts | Lowest risk; do not force WebGL |
| **Accent** | A shader background, hover distortion, grain/light, small 3D object, transition | Most product/brand sites: adds atmosphere or tactility without owning the experience | Low–medium; easy fallback |
| **Scene** | One dedicated 3D moment: hero object, interactive product, gallery, scroll-driven set piece | Launch pages, creative portfolios, immersive stories; the 3D moment *is* the signature beat | Medium–high; needs blueprint + budget |
| **Protagonist** | The whole experience is spatial/3D (navigable world, persistent canvas, product as scene) | The concept requires it; brand is inherently spatial/physical/digital-first; team can maintain it | Highest; strict performance, a11y, mobile fallback, loading strategy |

Rule: the more protagonist the WebGL, the more the **DOM layer must remain real** (semantic
content, headings, links, pricing, CTA) and the more deliberate the fallback. Never make
essential information exist only inside a canvas.

## 2. What makes WebGL feel award-level (and not like a tutorial)

1. **Concept tie-in.** The shader/material/scene expresses the brand: silk for a fashion
   house, liquid chrome for a music tool, topographic lines for an outdoor label, soft
   translucent leaflets for a bank, an evolving ink bloom for a publisher. Not "random
   noise mesh gradient" unless the brand is literally about ambient gradients.
2. **Color grade and grain.** Scenes share the site's palette/tokens; apply subtle film grain
   and/or dithering to kill banding and unify canvas with DOM. No default three.js blue-grey
   background or harsh pure-#fff bloom.
3. **Composition with the DOM.** Decide the canvas's role in the grid: full-bleed backdrop
   with measured negative space for type; half-column object; object that overlaps the
   headline deliberately; DOM card floating with matching perspective/shadow. The page should
   feel designed around the canvas, not pasted over it.
4. **Typography does heavy lifting.** A 3D scene + giant editorial type + restrained micro-
   labels beats a 3D scene + default sans + three feature cards. DOM type on top is part of
   the art direction.
5. **Calm interaction.** Pointer parallax with smoothing/lerp, subtle hover distortion or
   camera drift; one clear scroll-driven arc. Avoid constant chaotic motion, dizzying auto
   orbit, and every element reacting to pointer.
6. **Material specificity.** Pick one material story (glass, chrome, matte clay, silk, ink,
   paper, halftone dots, point clouds) and use restraint. MeshTransmissionMaterial everywhere
   = demo look; one hero object in glass with matte type is a direction.
7. **Deliberate loading.** Show a composed poster or typographic frame immediately; mount the
   canvas after first paint/near viewport; fade/scale in once ready. Never blank-screen behind
   a 3D load.
8. **Invisible tech.** Users talk about the *image* or feeling, not "the Three.js scene". If
   the effect reads as "a WebGL component", push art direction further or remove it.

## 3. Signature scene blueprints

Use these as starting concepts; adapt materials, type, and interaction to the direction card.
Detailed implementation notes live in `references/08-scene-blueprints.md`.

| # | Scene | Visual | Interaction | Best for | Cost | Fallback |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Atmospheres** — mesh gradient / aurora / silk | Full-bleed animated color field with grain, one warm light source, type over it | Subtle pointer light + slow scroll parallax of color stops | Hero for brands whose identity is mood/color (music, AI tools, agencies, events) | Low (plane shader) | Static gradient poster (same colors + grain) |
| 2 | **Liquid object hero** | Distorted/specular/glass orb, ribbon, or blob centered or off-grid; dramatic rim light | Pointer pushes distortion; scroll tilts/zooms; click/hover state | Product launch, creative tool, luxury tech | Med–high | Rendered poster PNG/AVIF of the hero frame |
| 3 | **Editorial distortion gallery** | Grid/full-bleed images as planes with displacement on hover/scroll | Hover or in-view wave/ripple/RGB-shift; scroll wipe reveal | Portfolio, fashion, culture, case studies | Low–med (planes + textures) | Static images with CSS hover/clip reveal |
| 4 | **Scroll story stage** | One persistent scene across chapters: object/plane arrangement changes with scroll (camera push, planes fly in, text sync) | Scrub timeline tied to scroll progress; steps drive DOM copy | Product story, launch narrative, feature explainer | Med–high | Normal stacked sections with stills |
| 5 | **Kinetic type 3D** | Extruded or MSDF text as the hero object with light sweeping across, grain, depth of field | Pointer tilt / scroll rotate / shader distortion on glyphs | Type-led brands, events, music, studios | Med | Big DOM headline with static render behind/blended |
| 6 | **Curved / draggable gallery** | Cylindrical or infinite strip of media planes with inertia | Drag/wheel/scroll with snap; keyboard arrows; click opens real project link | Portfolios, lookbooks, film catalogs | Med | Horizontal CSS scroll-snap gallery |
| 7 | **Fluid / ink bloom** | Interactive ink/smoke simulation reacting to pointer or scroll, single saturated accent on deep field | Move pointer to bleed color; scroll advances bloom; auto-idle gentle motion | Experimental culture, beauty, finance-as-ink, manifesto pages | High (FBO sim) | Static ink artwork + CSS grain and slow CSS transform |
| 8 | **Orbital data / globe** | Point-cloud or instanced-dot globe/constellation with hover arcs and labels | Scroll orbits, hover highlights real nodes with DOM tooltip | Global brands, networks, data stories, infra | Med–high | SVG/static map or infographic |
| 9 | **Product stage / turntable** | Real GLTF product (shoe, bottle, device) with studio lighting, floor shadow, glass/iridescence accents | Scroll rotates/assembles; pointer look-around; hotspots with DOM labels | E-commerce hero, hardware launch, configurator | Med–high (model weight) | High-quality renders per angle + CSS transitions |

Pick **one** blueprint as the signature moment. If a second WebGL element exists, keep it
low-cost (grain overlay, hover distortion on one media block).

## 4. WebGL + DOM layout patterns

- **Backdrop + typography**: fixed/absolute canvas fills the hero or section; DOM copy sits
  on a clear area (use composition/negative space rather than heavy dark cards). Use a
  subtle scrim only where contrast demands. Canvas `aria-hidden`, `pointer-events: none`
  when interaction is scroll-driven; pointer events enabled only on the interactive layer.
- **Split stage**: 6/6 or 7/5 grid, DOM copy one side, canvas stage the other, aligned to
  the same optical center; object color echoes the accent.
- **Overlap**: display type crosses in front/behind the 3D object using z-index and a
  transparent canvas; keep legibility with outline or difference blending.
- **Persistent canvas**: single `<Canvas>` with DOM sections scrolling over/alongside;
  use scroll progress (ScrollTrigger/useScroll) to drive the scene; unmount or freeze when
  out of view.
- **Media planes**: images as textures with correct color space and aspect; keep real `<img>`
  or link in DOM for SEO/a11y/screen readers; canvas is presentation.

## 5. Cliches and failures to avoid (unless knowingly subverted)

- Generic dark page + chrome sphere / torus knot / floating cube / random particle cloud with
  no semantic link to the brand.
- "Ambient purple-blue goo gradient" with Inter headline and glassmorphism cards.
- Neon bloom + chromatic aberration + DoF all at once on every element (demo-reel stack).
- Mouse-follow camera with zero smoothing or extreme rotation; users feel motion sick.
- Textures/images stretched, wrong UVs, washed-out color space, aliasing; no DPR handling.
- Canvas blocking scroll on mobile; 3D hero that destroys LCP and mobile battery.
- Everything waits for the 3D bundle: empty page or 4s loader before any content.
- Generic GLTF sample model (DamagedHelmet, Suzanne, random chair) with no art direction.
- Unreadable DOM text floating over busy 3D with no contrast plan.
- No fallback: WebGL unavailable → blank area or JS error; reduced-motion ignored.
- No pause when tab hidden/offscreen; continuous full-DPR rendering of an invisible canvas.

## 6. Art-direction brief for a scene (fill before coding)

- **Concept / metaphor**: what the scene *means* for this brand.
- **Hero frame**: describe a still at the most iconic moment; if it doesn't make a good poster,
  the scene is not art-directed enough.
- **Palette & material**: 3–5 colors, one dominant material, lighting direction/mood.
- **Composition**: where the 3D sits in the grid, where type/CTA sits, overlap behavior.
- **Interaction**: pointer response (with smoothing), scroll arc (start/end states),
  click/hover states, auto-idle limits.
- **Motion tempo**: calm drifting vs punchy transitions; speeds; pauses.
- **Camera**: FOV (avoid extreme wide), distance, parallax limits, mobile framing.
- **Type overlay**: font/scale/color, scrim/contrast strategy, micro-labels.
- **Budget**: canvas resolution/DPR cap, triangle/particle counts, texture sizes, shader
  passes, estimated JS KB, target devices.
- **Fallback**: poster/static frame, reduced-motion static, low-power/mobile behavior,
  error boundary state.
- **Success check**: squint test (composition reads), 3-second meaning test, 60fps/no-jank
  test on mid mobile, content-with-canvas-disabled test.
