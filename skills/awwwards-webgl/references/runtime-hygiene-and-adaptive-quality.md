# Runtime Hygiene and Adaptive Quality (v1.3)

Most WebGL landings fail in production for boring reasons: a second renderer, per-frame
allocations, undisposed resources, DPR left at 3 on a phone, no pause when hidden, or a scene
that only runs on the author's M-series laptop. These are the non-negotiables for runtime
hygiene and graceful quality scaling; pair them with `dynamic-3d-systems-and-pipelines.md`.

## 1. Renderer and loop hygiene

- **One WebGL renderer per page** unless a second stage is absolutely required by the
  composition; when two contexts are intentional (e.g. fixed backdrop + sticky in-section
  stage), document both, keep each lightweight, don't initialize the second before it is needed
  if possible, and confirm the page stays under memory/context limits. Phones/reduced/save-data
  should not download Three at all when a poster/plate/CSS fallback is the mobile design.
- **No allocations in the animation loop:** preallocate vectors/matrices/quaternions/colors and
  reuse; don't create geometries, materials, textures, arrays or event listeners per frame;
  avoid `new` inside `render` and inside scroll callbacks.
- **Set up renderer once:** `antialias` only at construction; pixel ratio via
  `setPixelRatio(Math.min(devicePixelRatio, cap))`; size with `setSize(w, h, false)` from CSS
  box; cap DPR at 1.5–2 desktop / lower on mobile tiers; use ACES/Neutral tone mapping + env
  when using PBR materials (see dynamic-3d-systems-and-pipelines.md).
- **Visibility/offscreen lifecycle:** on `visibilitychange` hidden, stop drawing
  (`setAnimationLoop(null)` / pause rAF); with `IntersectionObserver` or zone checks pause
  canvases not visible; do not keep several full-screen scenes rendering under opaque sections.
  Resume only what's visible; recreate loop cleanly.
- **Pause in CSS loops too:** decorative CSS gear/star/marquee loops should disable under
  `prefers-reduced-motion` and not require a JS pause mechanism (WCAG 2.2.2 use case).
- **Live media queries:** use `matchMedia(...).addEventListener('change', ...)` for
  `prefers-reduced-motion`, pointer/coarse, and breakpoint transitions (re-init/teardown as
  needed); don't read `innerWidth` once at boot and assume it stays.
- **Resize/orientation:** ResizeObserver on the canvas box or throttled window resize; update
  camera aspect + renderer size; avoid reallocating textures; handle DPR changes when moving
  between displays.

## 2. Scene and interaction hygiene

- **Dispose everything on unmount/route/pagehide:** geometries, materials, textures, render
  targets, renderer (`renderer.dispose()`, forceContextLoss if appropriate), scenes' env maps;
  remove listeners/observers/resize handlers, GSAP tickers, Lenis; cancel rAF. In React, clean
  up effects; don't leak a context per navigation.
- **Shared raycasting:** one `Raycaster`, reuse NDC vector; NDC `y = -(clientY / height) * 2 + 1`;
  pointer events passive where possible; convert pointer coords once per frame/event, not per
  mesh.
- **Instancing for repetition:** use `InstancedMesh` for ≥50 repeated objects (dust, blocks,
  screws, rings, petals) and keep per-instance matrices updated in one buffer loop; merge static
  geometry for draw-call reduction (hundreds of small meshes/draw calls is a smell).
- **Materials/textures:** reuse geometries/materials; compress textures (WebP/AVIF/KTX2 as
  fits); cap texture dimensions to actual on-screen size; no giant 4K maps for a small object;
  avoid full post-processing chains (bloom/DoF/CA/passes) unless measured and tiered.
- **Pointer/touch:** smooth clamp + lerp; never block page scroll on canvas; touch/click
  alternatives or DOM equivalents for 3D-mediated controls; keyboard access for meaningful
  interactions; custom cursors never remove focus/pointer usability.
- **Accessibility:** canvas `aria-hidden` for decorative scene; real DOM headings/copy/CTA
  outside; contrast measured over busiest frame; WebGL failures don't hide content or trap
  focus. For 3D heavy background scenes, still pass `prefers-reduced-motion` static frame.
- **Context loss / errors:** listen `webglcontextlost` (preventDefault), hide canvas, show
  poster/fallback; catch renderer creation and dynamic import failure; no noisy production
  console errors.
- **Texture colors:** color maps sRGB; alpha/data maps linear; custom light-cutout shaders that
  output raw sRGB values bypass tone mapping intentionally; verify palette on screen.

## 3. Adaptive quality / tiers

Decide quality before tuning, not after the first stutter:

- **Tier signals:** device pixel ratio, viewport width, pointer coarse, `navigator.connection`
  (`saveData`, effectiveType), WebGL renderer string via `WEBGL_debug_renderer_info` (optional
  lightweight lookup table), FPS sample after 4–6 s, and user preference reduced motion.
- **Tier knobs:** DPR (1–2 desktop, 1–1.25 low), shadow map size/disable, post passes, particle
  counts, texture size, animation frame cap (30 vs 60), film frames subset / poster on low-power.
- **Fallbacks ladder:** full real-time scene → reduced DPR/effects → static poster/captured
  first frame → DOM/CSS alternative. Reduced motion = designed static frame (poster from the
  real scene) + all content. Mobile/reduced/Save-Data must avoid downloading Three.js and heavy
  frames unless the mobile experience is explicitly a lighter live scene and tested.
- **Frame-sequence alternative:** if pre-rendered scroll cinema is used, still obey budgets,
  lazy loading, poster-first, DPR-capped 2D canvas and reduced/mobile fallbacks (see dynamic-3d-systems-and-pipelines.md and
  `awwwards-webgl/scripts/render_film_frames.js`, `encode_film_frames.py`).
- **Measure honestly:** report local FPS/DPR/resolution/time window/device + whether it's lab or
  field; don't claim "60 fps on mobile" without testing a phone. Field CWV (LCP/INP/CLS p75)
  beats lab; if unavailable, say so. Prefer one heavy element over several medium ones; keep
  page scroll/input responsive while 3D runs.

## 4. Pre-ship checklist

- [ ] One renderer (or documented two-context architecture) with lazy/in-view initialization.
- [ ] No per-frame allocations; static assets/geometries/materials reused; InstancedMesh/merge
      where repetition is high; shared raycaster/NDC.
- [ ] Pause on hidden tab/offscreen; cleanup rAF, observers, listeners, tickers, textures,
      buffers, renderer; resize/DPR/live matchMedia handled.
- [ ] Tone mapping + env configured for PBR; palette verified on real frames; no unexplained
      post chain.
- [ ] Adaptive tiers defined; DPR cap; mobile/reduced/Save-Data fallback skips Three/heavy
      frames; blocked import/context loss shows poster cleanly.
- [ ] Canvas `aria-hidden`, DOM owns content/CTA, contrast verified, keyboard/touch alternative
      for any meaningful 3D interaction.
- [ ] Local FPS/time/resolution/device recorded; mobile payload measured; field CWV honestly
      marked unverified unless measured.
