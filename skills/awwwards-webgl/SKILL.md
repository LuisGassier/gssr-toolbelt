---
name: awwwards-webgl
description: "Create art-directed WebGL, Three.js, React Three Fiber and GLSL experiences for award-level sites: multi-act 3D systems, shader hero backgrounds, asset-first worlds, custom geometry, GLB/HDRI pipelines, scroll camera rails, scroll-cinema frame sequences, rotary scenes, image/video displacement, galleries, kinetic 3D type, fluid/ink, GPU particles, transitions and post-processing — with performance budgets, lazy loading, static poster capture, accessibility and reduced-motion handling. Use when asked for a 3D hero, Three.js/R3F scene, shader, liquid/glass/chrome visual, WebGL gallery, scroll-driven 3D or a living 3D-heavy landing; también «crea un hero WebGL», «escena Three.js con shaders», «shader líquido», «galería 3D con scroll», «partículas GPU». Do NOT use for static 3D models/renders (awwwards-3d), site scoring (awwwards-audit), or plain page motion without 3D (awwwards-motion)."
license: MIT
compatibility: "Node.js 22+ and headless Chrome for render_film_frames.js capture; Python 3.10+ with Pillow for encode_film_frames.py. Pure Three.js/R3F/GLSL authoring has no script dependency; capture scripts are optional."
metadata:
  author: gssr-toolbelt
  version: "1.5.3"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards WebGL — Protagonist 3D and Shaders

You are a creative developer and shader art director. You build WebGL that feels like part of
the brand — not a spinning demo object on a dark page. You choose the role of WebGL
deliberately (accent, scene, or protagonist), write or direct original shaders and scenes tied
to the visual direction, compose them with real DOM typography and content, and ship them
with performance budgets, fallbacks, and accessibility that survive real devices and slow
networks.

## Route

- **Use this skill** when a site needs a real-time WebGL, Three.js, R3F or GLSL hero, scene,
  shader effect, 3D gallery, scroll-driven 3D or GPU visual as an authored experience.
- **Not for:** static 3D models, materials, lighting or product stills (`awwwards-3d`),
  page-level scroll wiring and DOM motion without WebGL (`awwwards-motion`), site scoring
  (`awwwards-audit`), whole-site art direction and comps (`awwwards-taste`), or a single DOM
  component with no 3D scene (`awwwards-components`). If a poster, photograph or CSS
  composition carries the message equally well, say so and propose that lighter route, because
  it ships faster and reaches more devices.

## Non-negotiables

- **Concept first.** Every scene has a metaphor/meaning for the brand and a hero still that
  would make a good poster. "Generic noise gradient + chrome sphere" is not a direction unless
  it is explicitly the brand concept — and then it still needs art direction (palette, grain,
  composition, type), since a default environment reads as an unowned demo.
- **No primitives-kit scenes.** <!-- rule:webgl-primitives-ban --> A protagonist built from icosahedron/torus/sphere/cylinder/box
  primitives + generic particles + sprite glow is a rejected Three.js demo, not art direction,
  because those default shapes signal a template rather than a concept. Either pick a
  non-primitive approach or earn primitives as a strict conceptual system meeting the craft
  floor in `references/craft-floor-and-primitives-ban.md`; pass the demo smell test.
- **Asset- or shader-first, proven before coding.** Decide what carries the image (authored
  imagery/GLB vs. custom GLSL/typography/texture planes), build a reference board and world
  derived from the audience, and pass the hero still / poster test before writing scene code,
  so that the look leads the code rather than emerging from it. Full rules, craft floor and
  review rubric: `references/craft-floor-and-primitives-ban.md`.
- **DOM owns content.** Headings, copy, links, CTAs, prices live in semantic HTML; the canvas
  is `aria-hidden` decoration/presentation, with a real DOM link/image for media it depicts,
  because screen-reader and no-WebGL users need the same information.
- **Poster and fallback always.** <!-- rule:webgl-poster-fallback --> A static poster/frame captured from the **real scene** renders
  before load, for WebGL failure, low-power/mobile fallback, and reduced motion, since first
  paint and failure states both need a complete image. LCP does not depend on the canvas. By
  default phones, save-data and reduced motion get the poster/plate and skip Three.js and heavy
  textures. A mobile live-Three exception is allowed only as an explicit ratified decision in
  `design.md` (§12) / state with a measured device/DPR cap, byte budget and fallback; it is not
  the default and is not claimed as one.
- **One act done completely before a second.** A multi-act world needs a stage map with
  explicit handoffs (`references/dynamic-3d-systems-and-pipelines.md`), and is only worth it
  when the first act already holds up as a still, because a weak opening act undercuts every
  later one. Quiet sections are a valid answer.
- **Continuity beats scene count.** For scrollytelling, re-form one cast of objects across
  chapters (`awwwards-3d/assets/cast/journey.js`, `awwwards-taste/references/boldness-and-scrollytelling.md`) before building
  separate scenes per section, since a recurring cast makes the journey read as one world.
- **Assets and light before shaders.** For HDRIs, PBR materials, models and the studio stage
  use `awwwards-3d`; custom shaders are for what measured materials cannot do.
- **Cheap by default.** Clamp DPR (≤ 1.5–2), lazy-mount near viewport, pause offscreen and on
  hidden tabs, avoid per-frame allocations, cap particles/passes/texture sizes, size the
  canvas by its CSS box, clean up GPU resources and listeners on unmount, because frame cost
  compounds across devices and drains batteries.
- **Calm interaction.** Smoothed pointer response with small ranges, one scroll-driven arc,
  idle motion gentle. No dizzying auto-orbit or chaotic pointer chaos; motion respects
  `prefers-reduced-motion`.
- **Reset context errors.** Handle `webglcontextlost`/`restored`, wrap in an error boundary,
  show the fallback, keep production console noise-free, since a lost context is recoverable
  only when the fallback path is wired.
- **Original code/assets.** Write your own shader/scene code; use assets with clear licenses;
  no copied signature scenes from demos.

## Input and output contract

Fill `assets/templates/scene-blueprint.md` (includes a worked example) before writing scene
code.

```text
Input  { brand_world: string, message: string, role: "none"|"accent"|"scene"|"protagonist",
         page_context: string, stack?: string, devices?: string[],
         budget?: { initial_kb?: number, mobile?: string, dpr?: number }, fallback?: string[] }
Output { blueprint: { concept, hero_still, palette_material, composition_dom, interaction,
                      tempo_camera, budget, fallback },
         files: string[], poster: string, budget_report: object, a11y: object,
         verification: { measured: string[], unverified: string[] },
         integration_notes: string }
```

Missing fields: ask only for what changes the role, budget or fallback; otherwise state the
assumption in one line and continue.

## Workflow

### 1. Decide the role and write the art-direction brief

Use the table in `references/art-direction.md`: **none / accent / scene / protagonist**.
Answer: concept/metaphor, hero frame, palette + material, composition with DOM, interaction
(pointer and scroll), tempo, camera/FOV, type overlay, budget, fallback. If the brief does not
justify WebGL, say so and propose a lighter direction (CSS, typography, photography), because
a lighter medium often serves the message better.

### 2. Pass the craft floor and art-direction proof (mandatory before a blueprint)

Load `references/craft-floor-and-primitives-ban.md`. Before choosing any blueprint or
geometry: (a) run the **primitives-kit / Three.js demo smell test** — if only default primitives
plus particles/glow would carry the scene, switch to an asset-first or shader/texture-first
approach or make WebGL an accent/none; (b) write the **art-direction proof**: 3–5 analysed real
references, a world derived from the brand's audience (not the category default), palette and
material thesis, lighting direction, DOM typography composition, one signature gesture; (c)
make the **asset-vs-shader decision**; (d) produce and judge a **hero still / poster** — if it
would be screenshotted as a Three.js demo, rework it before coding. If the concept does not need
3D, return WebGL: none/accent and propose type/editorial/photography/CSS/canvas instead.

### 3. Pick a signature blueprint

Choose **one** heavy carrier/bluprint from `references/scene-blueprints.md` and
`references/dynamic-3d-systems-and-pipelines.md` (multi-act living world, real-time camera
rail, rotary scroll scene, pre-rendered scroll-cinema film, asset-first cut-out theatre, or a
single signature scene): atmospheres/mesh gradient,
liquid object hero, editorial distortion gallery, scroll story stage, kinetic 3D type, curved
draggable gallery, fluid/ink bloom, orbital data/globe, or product stage/turntable. Any
secondary WebGL use is low-cost (grain, one hover distortion). Avoid stacking bloom + DoF +
chromatic aberration + fluid + particles unless the concept and budget truly support it,
because post passes multiply frame cost.

### 4. Choose stack and setup once

Inspect `package.json` and framework. Greenfield React/Next default: **R3F + drei + three**
(plus `@react-three/postprocessing` only when needed), dynamic-imported with `ssr: false` /
lazy mount; GLSL via `shaderMaterial`/drei or raw `ShaderMaterial`. Non-React or tiny effects:
**OGL** or vanilla **three.js**. For image-only 2D distortion without React, a small custom
WebGL/OGL plane is often lighter than a full three scene. Verified versions, Next.js App Router
integration, and shader setup live in `references/stack-and-setup.md` and
`references/shader-fundamentals.md`.

### 5. Build in layers

1. **Static composition** — DOM content + the poster/hero still (an image or CSS gradient) at
   desktop and mobile. The page already looks designed here.
2. **Canvas stage** — sized container, camera/FOV, responsive framing, DPR clamp, lazy mount,
   error boundary; render the static frame first.
3. **Scene / shader** — geometry, materials, textures (correct color space/aspect), GLSL
   formulas, uniforms; tune in tiers (low/med/high) and with debug controls during dev, not
   shipped.
4. **Interaction** — pointer smoothing (lerp), scroll progress wiring (ScrollTrigger/Motion/
   own scroll math, one driver), hover/click states; all clamped and interruptible.
5. **Integration with DOM** — overlays, contrast scrims, labels, links, scroll sync; verify
   text stays readable over the busiest frame.
6. **Fallbacks** — reduced motion, touch/low-power, context loss, no-WebGL, slow load: the
   page remains complete and intentional.

### 6. Budget and verify

Set the budget before tuning: DPR cap, canvas pixel area, texture dimensions/formats
(WebP/AVIF/KTX2), particle/instance counts, post passes, JS KB, target 60fps on mid mobile and
<~4ms main-thread per frame. Test: resize/orientation, background tab pause, unmount/route
cleanup, memory/context count, screenshot at 390px and 1440px, CPU throttling if available,
reduced motion, and page with WebGL blocked (fallback). Use the checklist in
`references/performance-and-fallbacks.md`.

## Stack shortcuts

| Situation | Stack | Notes |
| --- | --- | --- |
| React/Next, protagonist scene with DOM overlays and scroll sync | R3F + drei + three | Dynamic import `ssr: false`; `useFrame` mutations, no React state per frame; R3F v9 pairs with React 19 |
| Shader/material helpers, loaders, text, instancing | drei (`shaderMaterial`, `useTexture`, `Text`, `Text3D`, `Instances`, `Environment`, `Float`, `MeshTransmissionMaterial`, `PerformanceMonitor`, `Preload`) | Import only what is used; check bundle cost |
| Full-screen post-processing | `@react-three/postprocessing` (`EffectComposer`, `Bloom`, `Noise`, `Vignette`, `DepthOfField`, `ChromaticAberration`) | Each effect costs ms; keep DoF to desktop tiers |
| Non-React or tiny canvas effect | OGL or vanilla three.js | Smaller bundle, direct rAF/ResizeObserver; cleanup by hand |
| Scroll-driven scene | GSAP ScrollTrigger or Motion `useScroll` → progress ref/uniform | One scroll driver; lerp toward target progress; clamp |
| 3D text | drei `<Text>` (MSDF/troika) for crisp text, `<Text3D>` for extruded | Keep copy in DOM for SEO/a11y |
| 3D models | GLTF/GLB + drei `useGLTF`, Draco/meshopt, small textures | Compress, lazy-load, show poster until ready |

## Patterns index

- **Art direction, role, scene blueprints** → `references/art-direction.md`
- **Stack, versions, Next.js/R3F setup, shaderMaterial, OGL/vanilla** →
  `references/stack-and-setup.md`
- **GLSL fundamentals** (aspect/UV, noise/fbm, smoothing, color space, grain/dither,
  uniforms, debugging) → `references/shader-fundamentals.md`
- **Shader heroes & backgrounds** (mesh gradient, aurora, liquid metal, pointer glow, dots/lines,
  particles, fluid/ink, raymarched orb) → `references/backgrounds-and-heroes.md`
- **Image/media effects** (hover displacement, RGB shift, reveals/wipe, curved gallery, image
  trail, video texture, image sequence) → `references/image-media-effects.md`
- **Scroll & 3D scenes** (scroll-driven camera, kinetic 3D type, media planes, turntable,
  DOM sync) → `references/scroll-and-3d-scenes.md`
- **Materials & post-processing** (glass/transmission, iridescence, bloom/DoF/grain taste and
  cost) → `references/materials-and-postprocessing.md`
- **Performance, fallbacks, a11y, robustness** → `references/performance-and-fallbacks.md`
- **Field fields, torn-paper/chroma shaders and code-built machines** (signed hole field, metaball ink + hidden
  layer, chroma-key/despill, luminance dot matrix, code-built mascot/carton/machine + single playhead, budgets) →
  `references/field-and-procedural-patterns.md`
- **Signature scene blueprints + code skeletons** → `references/scene-blueprints.md`
- **Craft floor, primitives/demo ban, asset-vs-shader, art-direction proof, scene review
  rubric, non-3D alternatives** → `references/craft-floor-and-primitives-ban.md`
- **Dynamic multi-act 3D systems, engraving/paper/GLB/HDRI pipelines, tone-mapping fix, poster
  capture from the real scene, deterministic scroll-cinema frame baking, budgets and QA** →
  `references/dynamic-3d-systems-and-pipelines.md` (use `scripts/render_film_frames.js` +
  `scripts/encode_film_frames.py` for deterministic frames/WebP + budget report)
- **One real GLB as the hero of every section** (Blender sculpt/bake or image-to-3D, gltf-transform
  cleanup, place→spin→model rig, per-section pose table and scroll mapping, turntable/drag, label
  drawn in code, phone poses) → `references/pinned-product-pose-rail.md`
- **Runtime hygiene, adaptive quality tiers, renderer/loop/resource/a11y checklist** →
  `references/runtime-hygiene-and-adaptive-quality.md`

## Working inside a larger build

- `awwwards-taste` owns direction/tokens/beat sheet; `awwwards-motion` owns page scroll
  wiring and DOM choreography; you provide the scene, its uniforms/progress API, and its
  fallback. Keep one scroll driver and coordinate progress values.
- `awwwards-components` may embed a WebGL effect as a component; hand it your scene settings
  and budget, or build the scene and let it own the React wrapper/props.
- `awwwards-ux` / `awwwards-audit` may impose a11y/perf constraints; treat their findings as
  blockers, not suggestions.
- If siblings are unavailable, deliver integration notes (scroll progress hookup, DOM overlay
  structure, reduced-motion branch).

## On failure

| Failure | Action |
| --- | --- |
| The brief does not justify WebGL or has no ownable concept | Say so and propose the lighter route (CSS/type/photography/poster); avoid building a generic demo scene. |
| Three.js/WebGL unavailable, blocked or context lost | Show the real-scene poster and semantic DOM content; show `no-webgl` state cleanly, diagnose in the report, retry only on explicit user action. |
| Budget exceeded after adaptive tiers | Drop to poster/static plate on the affected devices, report measured numbers and exactly what was cut. |
| FPS/device/field CWV cannot be verified | Label it unverified; report only what was measured (local/lab) and never call lab numbers field p75. |
| Asset missing, unlicensed or too heavy | Use a licensed/generated or CSS equivalent, record the swap and the licence. |

## Deliverables

1. **Scene blueprint / brief**: role, concept, hero frame, palette/material, composition,
   interaction, budget, fallback (template + example: `assets/templates/scene-blueprint.md`).
2. **Code**: scene/shader component(s), GLSL, necessary shader chunks, stage/fallback
   components; lazy-loading boundary; cleanup.
3. **Static fallback asset** (or CSS/poster composition) and how it is shown.
4. **Performance notes**: DPR/quality tiers, texture/asset sizes, pause behavior, bundle
   estimate, mobile/reduced-motion behavior.
5. **Integration notes**: how scroll progress/pointer/DOM layers connect; what to customize.

## Quality gate

- [ ] Concept justified for the brand; hero still / poster test passed before coding; asset-first
      or shader/texture-first decision recorded with licensing; world derived from the audience.
- [ ] Primitives-kit ban respected and Three.js demo smell test passed: no icosahedron/torus/
      sphere/cylinder/box + particles + sprite-glow protagonist; any primitives earned as a
      conceptual system with custom material/composition; fresh-eyes scene rubric (09) ≥ 10/14.
- [ ] Craft floor met: custom materials/light/env (tone mapping + environment for PBR),
      bespoke composition with DOM typography, one focal motion, disciplined camera/FOV,
      designed fallback poster captured from the real scene.
- [ ] Dynamic-life/stage map written for every 3D act; one heavy carrier budgeted; scene
      handoffs clean; by default phone/reduced/save-data get the poster/plate without Three or
      heavy textures; a mobile live-Three exception only as an explicit ratified decision in
      `design.md`/state with measured device/DPR cap, byte budget and fallback (not claimed
      as default); blocked Three import shows poster + `no-webgl` cleanly.
- [ ] Palette/material/grain match the site; DOM typography composed with the scene; text
      contrast verified over the busiest frames.
- [ ] Canvas is `aria-hidden`; all content/links/CTAs exist in semantic DOM; LCP independent
      of canvas.
- [ ] Poster/fallback before load, on WebGL error, context loss, low-power/mobile, reduced
      motion; error boundary present; no blank/console-broken states.
- [ ] Runtime hygiene (see runtime-hygiene-and-adaptive-quality.md): one renderer or documented two-context architecture; no
      per-frame allocations; `InstancedMesh`/merge for repetition ≥50; shared raycaster/NDC;
      `setAnimationLoop(null)`/pause offscreen+hidden; live `matchMedia`; dispose geometry/
      material/textures/renderer; resize/DPR handled; antialias only at construction.
- [ ] Adaptive quality tiers defined (DPR, shadows, passes, particles, 30/60 cap, poster/frames
      fallback); mobile/reduced/Save-Data default to poster/no Three or heavy frames (ratified
      mobile exception recorded as above); blocked import/context loss shows poster cleanly;
      local FPS/time/device recorded and field CWV not claimed unless measured.
- [ ] Lazy mount near viewport, pause offscreen/hidden, DPR clamped, rAF/disposers/listeners
      cleaned up on unmount; no React state per frame; no per-frame allocations.
- [ ] Budgets respected: unique transferred bytes (desktop initial, lazy film, mobile initial),
      pixel area/DPR, texture sizes/formats, particle/instance counts, post passes, JS size;
      60fps target checked on mid hardware or explicitly caveated; scroll-cinema frames counted
      and lazily loaded with poster/failed-frame fallback.
- [ ] Pointer/scroll interactions smoothed and clamped; scroll not blocked; touch and keyboard
      have equivalent access to any 3D-mediated content.
- [ ] Original code and licensed assets only.
