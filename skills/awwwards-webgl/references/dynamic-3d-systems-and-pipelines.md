# Dynamic 3D Systems, Asset Pipelines and Scroll Cinema (v1.2)

## Contents

- 1. One world, many scenes — architecture choices
- 2. Asset pipelines that avoid primitive-kit 3D
  - A. Engraving cut-outs (asset-first, tiny bytes)
  - B. Authored hardware from custom geometry
  - C. Real 3D models / HDRI (when the brief justifies a GLB)
- 3. Lighting, composition and dynamic life
- 4. Scroll cinema — bake a deterministic 3D scene to frames
- 5. Budgets, verification and anti-patterns

A single sculpted hero with a gentle float is not a 3D site. Frontier work from the 2026
teardown (Monet 100, Yogi Suria, Beyond Aero, Anime.js, MotionSites Academy + the MIT
`Motionsites-AI/claude-skill` recipes; accessed 2026-12-17) keeps **one continuous world alive
through chapters** and makes the "video-like" feeling from **progress mapping**, not from
autoplay. This file covers the engineering and art-direction decisions that turn a 3D demo into
a living site while staying under real byte/GPU budgets.

## 1. One world, many scenes — architecture choices

Pick deliberately; do not stack contexts by accident.

| Pattern | When | Notes |
| --- | --- | --- |
| **One fixed canvas, scene groups swapped by act** | Hero + outro share a fixed backdrop; middle acts are opaque DOM | Lowest context count; canvas is behind `main`; transparent canvas over paper or dark stage; swap group visibility per zone; clear/pause outside active acts. |
| **Stage canvas inside a sticky panel + fixed backdrop canvas** | Middle act has its own opaque dark stage that must slide in as a normal section | Two contexts max; the inner canvas inherits section clipping and sticky transforms; still skip 3D entirely on phones/reduced/data-saver. Both can share the same image URLs via browser cache, but each context uploads its own GPU textures. |
| **Multiple canvases per section** | Only when effects are trivial (one small shader each) | Hard limit 2–3; each context costs memory and init time; dispose offscreen. |
| **Real-time scene + pre-rendered film** | Hero/act interaction is real-time; a narrative act is a deterministic 3D corridor rendered offline into frames | Our V3: live WebGL for hero + rotary carousel + outro, and a 28-frame 3D film for Método. See §4. |

**Zone switching:** compute the active zone from section `getBoundingClientRect()` / a single
scroll progress, cache metrics, and update state only when scroll or layout changes. The rAF loop
runs idle animation; never build a second scroll listener per scene. Pause rendering when the
canvas is fully covered or the tab is hidden; dispose renderers, textures, geometries,
observers, listeners and rAF on unmount/`pagehide`.

**Art-direction proof still applies.** Before building, write the stage map: scene groups,
camera paths, lighting rig, materials, idle motions, pointer/click affordances, light/dark
backplate for DOM copy, post/no-post, mobile/reduced poster capture. If the same scene could be
a stock Three.js landing by swapping a texture, it fails.

## 2. Asset pipelines that avoid primitive-kit 3D

### A. Engraving cut-outs (asset-first, tiny bytes)

- Source public-domain plates (e.g. The Met Open Access CC0) and process to **RGBA ink-alpha
  WebP** at ~1024 px max, quality 60–70, alpha quality 70. Six to eight 1024 px plaids cost
  ~1.0–1.3 MB total and read as authored collage on paper.
- On light surfaces use the ink-alpha directly with `alphaTest` cut-out material (crisp printed
  edges, no transparency sorting). On dark stages the dark ink disappears — build a **light
  cut-out material** that samples only `texture.a` and outputs a flat paper/butter/vermilion
  colour in a custom `ShaderMaterial`. This turns the same public-domain texture into glowing
  paper-cut silhouettes and keeps collage language consistent.
- Geometry: gently bowed `PlaneGeometry` (subdivide 6–8, displace z with `sin(πu)sin(πv)*bow`)
  reads as paper instead of a flat sprite. Keep `side: DoubleSide`.
- Texture colour space: `SRGBColorSpace` for colour maps; if a shader outputs raw sRGB display
  values, bypass tone mapping/color-space fragments intentionally and tune visually.

### B. Authored hardware from custom geometry

- Build bespoke `ExtrudeGeometry` gears from a toothed `Shape` with a hole (teeth count, outer
  radius, depth parameters), torus rings, axles, beads, rails. Do **not** rely on default
  box/sphere/torus primitives as the protagonist — hardware is earned when it is part of the
  world and carries custom materials, lighting and composition.
- Materials: one `MeshStandardMaterial` brass/dark metal with `envMap` from a tiny procedural
  equirect canvas or PMREM `RoomEnvironment`; one or two lights (warm key, cobalt rim, warm
  point). Brass needs `metalness ~0.75–0.85`, `roughness ~0.3`, `envMapIntensity ~1.2–1.4`.
- **Tone mapping bug (MotionSites lesson):** real-time PBR models often render dark/muddy
  without `renderer.toneMapping = THREE.ACESFilmicToneMapping` (or
  `THREE.NeutralToneMapping`) and an environment map; set exposure ~1.05–1.1. Check unlit/custom
  paper materials separately so they do not get dimmed.

### C. Real 3D models / HDRI (when the brief justifies a GLB)

- CC0 sources: **Poly Haven** (models/HDRI, commercial use allowed; e.g. vintage microscope
  1k glTF ≈ 2.2 MB, 20k tris; studio HDRI 1k ≈ 1.6 MB) or Smithsonian 3D (secondary, verify
  item licence). Avoid NC demo models (e.g. three.js DamagedHelmet is CC BY-NC).
- Optimise before shipping: `gltf-transform optimize in.glb out.glb --compress draco
  --texture-compress webp --texture-size 1024` (or Meshopt/Basis). Budget ≤ 2–3 MB per GLB,
  1–2K textures, ~50–150k tris total; load with `GLTFLoader` dynamically; poster before load;
  error → poster.
- Camera: FOV 30–45°; spline camera rail (`CatmullRomCurve3` 5–8 keyframes) mapped to damped
  section progress; subtle handheld noise ~0.002 rad. `setViewOffset` can place a 3D subject
  exactly in a DOM/dialog stage region.
- Adaptive quality: query renderer string (`WEBGL_debug_renderer_info`) or measure FPS after
  ~4–6 s, then set DPR 1–2 and toggle optional passes; respect `Save-Data`, reduced motion, and
  WebGL failure. One heavy mechanic per page; do not add bloom/DoF/CA on top of a heavy scene
  unless budgets and poster prove it.

## 3. Lighting, composition and dynamic life

- **Compose for DOM first:** reserve the right/centre region for 3D and keep headline copy in a
  clear left/paper region or on a solid card. Test the busiest frame; never rely on a vague
  dark gradient to make text readable.
- **World lighting:** paper light + cobalt sun + brass highlights on paper backplates; midnight
  stage + bright paper cut-outs + brass on dark backplates. Light in one direction, keep ink
  crisp, accent ≤ 2 inks + one highlight.
- **Dust / atmosphere:** `Points` with a small round radial canvas sprite (not square points),
  low opacity, additive only on dark; slow drift via group rotation, not per-point CPU updates.
- **Idle life hierarchy:** ambient (rings spin slowly, sun halftone shifts, 4–6 cut-outs bob,
  dust drifts, gears turn) < scroll (camera push, rotary wheel, material reveal) < pointer
  (parallax tilt ±0.1 rad/0.2 units, smooth lerp 0.05) < click (stamp, switch, crank). Idle
  motion must be slow enough to ignore while reading; never auto-orbit fast or loop a full
  camera tour.
- **Poster / fallback capture must come from the real scene.** Add a `?poster=1` hook; hide
  the DOM except the canvas; screenshot with transparency or flatten onto paper; save WebP
  ≤ ~100 KB at display size. This guarantees reduced-motion/no-WebGL/mobile posters match the
  live art direction instead of a hand-made approximation.
- Capture a **mobile art plate** separately (e.g. 800×800 square or lower-half composition) and
  place it in the flow as an `<img>`; never reuse a desktop poster cropped by `object-fit: cover`
  behind mobile text.

## 4. Scroll cinema — bake a deterministic 3D scene to frames

When a narrative act should feel like a film scrubbed by scroll, pre-render your own scene.

1. **Build a deterministic scene:** one `renderAt(t)` function maps `t ∈ [0,1]` to camera
   position/target, FOV, object transforms and shader time. No `Math.random()` without a seed,
   no wall-clock time, no physics delta. `film.html` + `film.js` stay in the project for
   reproducibility.
2. **Capture with Playwright (Chrome channel) at fixed viewport** (e.g. 1280×800) and loop
   `window.__renderFilmFrame(i, N)` → wait two rAFs → screenshot. 28–32 frames take seconds on
  Apple Silicon. Prefer finer camera paths / strong compositions over 100+ frames.
3. **Encode for scroll scrubbing, not cinema.** WebP q50–60 at ~1100–1200 px wide (or AVIF via
   ffmpeg `libsvtav1` if your toolchain supports it); measure total bytes and average KB/frame.
   Dense 1440×900 × 600 frames above is 6–12 MB and decodes to hundreds of MB — unacceptable as
   the default. Our V3 film: **28 frames, 1120×700, WebP q56 = 1.8 MB total** + 104 KB poster;
   lazy-loaded only near the act. A 30-frame q54 variant is ~2.0 MB. Set a hard budget and
   count it.
4. **Runtime scrubber (2D canvas, no WebGL needed):** sticky section of 300–400svh; progress =
   `clamp(-section.top / (section.height - innerHeight))`; damped index `cur += (idx-cur)*0.15`;
   paint only when the rounded frame index changes or the canvas resizes; DPR cap 1.5;
   `drawImage` cover crop. Preload frame 0 first, then batches; show the poster until frame 0 is
   decoded; on frame error keep the poster and never show blank canvas.
5. **Fallback ladder:** desktop motion → live canvas scrub + active title card per phase; mobile
   → poster + all phase cards stacked (do **not** download frames); reduced motion → poster +
   stacked cards; no-JS → poster + cards; failures → poster stays.
6. **Integrate with the page story:** film frames should depict the same world (same materials,
   palette, hardware, engravings) and hand off cleanly: rotary carousel → film → paper intermission.
   Keep DOM copy semantic and readable over the adjacent panel, not baked into frames.

## 5. Budgets, verification and anti-patterns

- **Measure unique transferred bytes** (not duplicate cache hits) for desktop initial, desktop
  after film lazy-load, and mobile initial; report them in the handoff. V3 reference: desktop
  initial ≈ 2.7 MB (Three 795 KB + GSAP/ST/Lenis 138 KB + fonts ~572 KB + textures ~1.13 MB +
  CSS/HTML), film +1.8 MB lazy; mobile initial ≈ 1.1–1.3 MB with no Three and no film frames.
- **Axe at every state:** top, carousel mid, film mid, archive, form errors, receipt, footer,
  credits open; false positives from off-screen transformed elements should be removed by
  giving cards opaque paper backgrounds and explicit states, then re-run.
- **QA matrix:** 1440×900, 1280×800, 1024×768, 390×844, 360×844; console clean; blocked
  Three import → `.no-webgl` + poster; reduced motion → static poster + stacked cards; no-JS →
  all content visible; save-data/mobile → no Three requests.
- **Reject:** primitive-kit hero, glowing stock orbs, 400+ frame prologues, multi-MB raw GLBs,
  per-frame layout reads causing thrash, unlabeled canvases with essential copy inside, autoplay
  audio gates blocking the main CTA, posters hand-drawn to look different from the live scene.

**Sources to cite in handoffs:** MotionSites Academy public lessons (Astra 6, 3D scroll, NovaAI
scroll-video) and `Motionsites-AI/claude-skill` (MIT for code/instructions; example prompts &
media © MotionSites) accessed 2026-12-17; live teardown notes for Monet 100, Yogi Suria, Nick Ho,
EDOLUS, Lidar Drone, Anime.js, Beyond Aero; Poly Haven CC0; The Met Open Access CC0.
