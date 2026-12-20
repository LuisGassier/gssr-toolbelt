# Performance, Fallbacks, Accessibility and Robustness

## Contents

- 1. Budgets (set before coding)
- 2. Lazy loading and lifecycle layers
- 3. Measured bundle sizes (December 2026) and what they mean
- 4. Textures, geometry, draw calls
- 5. Mobile and low-power heuristics
- 6. Context loss, disposal, StrictMode, resize
- 7. LCP, SEO, accessibility and reduced motion
- 8. Preflight checklist

Performance is a design constraint set before tuning, not a cleanup pass. State the budget in the
brief; build the poster first; add the canvas only when the static composition already looks finished;
then make every mode — high, low, reduced-motion, no-WebGL, error — feel intentional.

Reference host: `assets/recipes/canvas-host.tsx`. Reference DPR governance:
`assets/recipes/post-effects.tsx`. Reference shader/gallery lifecycles: `assets/recipes/hero-aurora.tsx`,
`assets/recipes/curved-gallery.tsx`.

---

## 1. Budgets (set before coding)

Targets for a premium marketing/portfolio page; measure on a real mid-tier Android and an iPhone.

| Area | Desktop | Mobile / low power | Notes |
| --- | --- | --- | --- |
| DPR | `[1, 1.5]` default; up to 2 only with `PerformanceMonitor` | 1 (or 1.25 with monitor) | `dpr` range prop on Canvas; DPR 3 phones at 1.5 are already 2.25× the pixels of DPR 1 |
| Antialias | Shader-only hero: `gl.antialias:false`. Geometry scene: `antialias:true` OR composer `multisampling=4` | Composer MSAA 0 (+ optional SMAA) or no composer | R3F v9 defaults to antialias true; pass explicitly |
| Render loop | `frameloop="always"` only while visible; `"never"` offscreen/hidden; `"demand"` for static interactions | Same; poster when idle | `demand` needs `invalidate()` after manual mutations |
| Draw calls | < 100–150 | < 50–70 | Batch/instance repeats; avoid hundreds of separate meshes |
| Triangles | < 300k visible | < 100k | Hero product 40k–150k tris; terrain 10–20k verts; low Text3D segments |
| Particles | 8k–16k points | ≤ 4.5k | One Points draw call; fill-rate (overdraw) is the limit |
| Fullscreen shader passes | 1 primary fbm pass + optional post; ≤ 5 octaves | DPR 1, 3–4 octaves, no secondary fbm | Each extra full-res fbm pass roughly doubles cost |
| Post-processing | Bloom + 1–2 of {DoF, CA, Noise, Vignette}; MSAA 4 | Bloom + ToneMapping + optional Vignette; MSAA 0, DPR 1 | DoF is the first thing to cut |
| Glass/transmission | 1 material, samples 6, resolution 512, no backside | Physical material branch or poster | Extra full scene pass |
| FBO effects | 480×270 image trail; 256–512 px fluid sim | Usually off; fake/video fallback | Never viewport-res FBOs at DPR 2 |
| Textures | ≤ 2K for hero close-ups, 1K typical, KTX2 for GLB | 1K max, KTX2, video 720p | KTX2 reduces VRAM and bandwidth |
| WebGL contexts | 1 per page | 1 | Several canvases = multiple contexts; browsers evict the oldest when over limit |
| JS weight | Lazy-loaded three/R3F/drei/post chunk | Same chunk, lowPower branch | See measured sizes below |
| LCP | ≤ 2.5 s at p75 | ≤ 2.5 s at p75 | Canvas is not an LCP candidate; poster/text is |
| INP | < 200 ms | < 200 ms | No sync work in pointer/scroll handlers; no React state per frame |
| Main-thread JS | ≤ ~4 ms/frame | ≤ ~4 ms/frame | Use DevTools Performance; keep pointer/scroll work to refs |

---

## 2. Lazy loading and lifecycle layers

1. **Server-rendered page** renders the Client host; poster `<img>` (AVIF/WebP, `fetchPriority="high"`,
   width/height, `decoding="async"`) and real `<h1>`/copy/links paint before JS. LCP is the poster or
   text, never the canvas.
2. **Client host** (`'use client'`) dynamically imports the scene:
   `const Scene = dynamic(() => import('./hero-aurora').then((m) => m.HeroAurora), { ssr: false, loading: () => null })`.
   `ssr:false` only works inside Client Components. The heavy chunk is not in the initial route JS.
3. **IntersectionObserver** mounts the scene when near the viewport (`rootMargin: '240px 0px'`,
   `threshold: 0.01`). Hero is in view immediately; below-the-fold scenes wait. Keep a stable wrapper
   with fixed/min height in CSS so mounting never shifts layout (CLS 0).
4. **Pause** offscreen/hidden: `frameloop={inView && !document.hidden && !failed ? 'always' : 'never'}`.
   Pause `<video>` explicitly (Drei `useVideoTexture`'s `start` doesn't pause an already-playing
   element); reset time/progress only with clamped `delta` (`Math.min(delta, 1/30)`) on resume.
5. **Unmount** the scene when reduced motion/Save-Data is active without opt-in, on error, on context
   loss, or when the persistent layout canvas is not needed by the route. The poster stays.
6. **Reduced-motion / data-saver opt-in**: a real "Play motion"/"Load motion" button flips `optIn`,
   mounts the scene (with `lowPower` when Save-Data) and fades it in after first frame. Respect the
   preference by default; allow choice.
7. **Persistent Canvas** (App Router layout): keep one Canvas across navigation, set frameloop never
   on routes without 3D, swap scenes via children, and never leak ScrollTriggers/listeners between
   routes.

```tsx
const shouldRender = optIn || (!reducedMotion && !saveData)
const active = inView && tabVisible && shouldRender && !failed
const mountCanvas = inView && shouldRender && !failed
// In JSX: {mountCanvas && <CanvasBoundary onError={handleError}><HeroAurora active={active} lowPower={lowPower} .../></CanvasBoundary>}
```

**Reduced-motion query**: use `matchMedia('(prefers-reduced-motion: reduce)')` with
`useSyncExternalStore` (server snapshot `false`) or a `change` listener; never read `window` during SSR
render. `Save-Data`: `navigator.connection?.saveData` + `effectiveType` matching `/(^|-)2g$/`.

---

## 3. Measured bundle sizes (December 2026) and what they mean

Measured from published npm tarballs (`gzip -9`, `brotli` CLI; three bundle via esbuild):

| Artifact | Raw | gzip | brotli |
| --- | --- | --- | --- |
| three 0.187.0 whole namespace, minified ESM | 752 kB | **192 kB** | 157 kB |
| three.module.js (unminified) | 659 kB | 129 kB | 103 kB |
| three.core.js (unminified) | 1.47 MB | 290 kB | 211 kB |
| postprocessing 6.39.6 build (unminified) | 635 kB | 157 kB | 126 kB |
| `@react-three/fiber` 9.8.2 main ESM chunk (unminified) | 716 kB | 160 kB | 122 kB |
| OGL 1.0.11 | — | — | README claims 29 kB minzipped full source (8+6+15 kB); tree-shakes smaller |

**Implications:**
- Expect **~150–190 kB gzip of three** before React/R3F/Drei/post. Tree-shaking helps for apps that
  import a few named classes; namespace imports and large scene graphs keep it near the top.
- R3F + Drei + postprocessing pushes the lazy chunk well above 250–400 kB gz. That is tolerable only
  behind a fast poster LCP and as a separate chunk loaded near viewport.
- If the site needs one fullscreen shader or a small plane effect, **OGL/vanilla is the budget
  choice**; don't ship React Three Fiber + postprocessing for one gradient.
- Dev-only tooling (`leva`, `stats.js`, `r3f-perf`, debug HUDs) must be dynamically imported under
  `process.env.NODE_ENV !== 'production'` and absent from the production chunk map.

---

## 4. Textures, geometry, draw calls

**Formats**
- DOM media/posters/sequence frames: AVIF first, WebP fallback; correct `srcset`/`sizes`; 36-frame
  sequences ≤ 70–90 kB per frame at 1280 px (2–3.5 MB total); reduce to 24 frames/960 px if payload
  matters.
- WebGL textures: **KTX2 (Basis Universal)** via `KTX2Loader` for GPU-compressed, transcoded textures
  (smaller VRAM, faster sampling, mobile-friendly). Host `/basis/` WASM transcoder locally.
- Data textures (masks, LUTs, noise): single-channel PNG or raw `DataTexture`, `NoColorSpace`,
  `generateMipmaps=false`, Linear filter, ClampToEdge.
- No 4K JPEGs as shader textures; no huge textures on hidden/offscreen objects.

**Colour space & sampling**
- Colour maps → `SRGBColorSpace`; data/mask/normal/roughness → `NoColorSpace`.
- Mipmaps for 3D/minified textures (≈33% memory overhead, large cache benefit); no mipmaps for
  fullscreen 1:1 shader textures or masks. Anisotropy 4–8 for grazing-angle image planes.
- Compressed textures need care with normal/roughness channels; don't reuse colour textures as data.

**Geometry & draw calls**
- Reuse geometry/material objects across repeated meshes; use `InstancedMesh` for > ~20 repeats,
  merged geometry for static clutter, Points for big particle counts.
- Budget: hero glass sphere 64–96 segments; Text3D `curveSegments ≤ 10`, `bevelSegments ≤ 3`;
  terrain 160×96 desktop / 96×56 low power; product 40k–150k tris.
- Count with `renderer.info.render.calls`, `.triangles`, `renderer.info.memory.geometries/textures`.
  Reset per frame when post-processing uses multiple passes (`renderer.info.autoReset = false`).
- Avoid runtime mount/unmount of heavy objects and lights — shader compiles cause hitches. Toggle
  `visible` or switch material parameters instead. Keep one Warm-up frame before fading in.

---

## 5. Mobile and low-power heuristics

Detection is a hint, never truth. Evaluate on the client after hydration or via
`useSyncExternalStore` with server snapshot `false`.

| Signal | Use | Caveat |
| --- | --- | --- |
| `matchMedia('(prefers-reduced-motion: reduce)')` | Poster/static; opt-in for motion | Listen to `change`; user can toggle live |
| `navigator.connection?.saveData` / `effectiveType` 2G | Data saver: poster by default, opt-in motion | Chromium-heavy; absent elsewhere |
| `matchMedia('(hover: none), (pointer: coarse)')` | Disable cursor-follow effects (image trail, hover lens); touch drag still works | Hybrid laptops may report coarse |
| `navigator.hardwareConcurrency <= 4` | `lowPower` tier (DPR 1, fewer particles/segments, cheaper glass) | Rough / can be spoofed |
| `navigator.deviceMemory <= 4` | `lowPower` tier | Chromium-only; undefined elsewhere → assume 8 |
| WebGL2 support | Probe once or rely on error boundary/fallback | WebGL2 ≈ 97.3% global; still can be blocked by GPU/driver policy |
| `devicePixelRatio` | Clamp DPR; refresh on change | Zoom changes DPR; don't assume > 2 |
| `failIfMajorPerformanceCaveat: true` | Optional: reject software renderers → poster | WebGLRenderer option; can reject slow real devices; test |
| Battery saver / Low Power Mode | Can't read reliably; video `play()` rejection → poster | iOS blocks autoplay silently |
| `document.visibilityState`, IntersectionObserver | Pause loop/audio/video when invisible | Always implement |

**Tiering model**
- `lowPower = saveData || cores <= 4 || deviceMemory <= 4` → DPR 1, particles ≤ 4.5k, terrain 96×56,
  glass physical branch, no composer or Bloom/ToneMapping only, no pointer-heavy effects.
- `static = reducedMotion || saveData` → poster by default; optional opt-in.
- `failed / no WebGL2` → poster forever (with optional retry on error, not on missing WebGL).
- Coarse pointer: disable hover-only effects; keep touch drag/keyboard alternatives.

**Mobile live-Three exception (ratified, not default).** The default on phones is the
poster/plate without downloading Three.js or heavy textures. When the 3D world is the
protagonist, a live-Three mobile tier is allowed only as an explicit ratified decision in
`design.md` (§12) / state that records a measured device/DPR cap (e.g. DPR ≤ 1.25–1.3, no
shadows/Bloom), a byte budget, and the fallback (poster on failure, reduced motion or
Save-Data). Never present it as the default; report the measured mobile bytes.

---

## 6. Context loss, disposal, StrictMode, resize

**Context loss** (VRAM pressure, driver reset, too many contexts, mobile backgrounding):
- Listen on `gl.domElement` for `webglcontextlost`; call `event.preventDefault()`, notify the host,
  unmount the scene or show the poster. Recipe `hero-aurora.tsx` wires `onContextLost`; host sets
  `failed=true` and keeps the poster/Retry.
- For marketing sites, falling back to the poster is more reliable than trying to restore FBOs,
  uniforms, PMREM/env maps on `webglcontextrestored`. If you must restore, rebuild every GPU
  resource and reset time.
- Vanilla/OGL: remove listeners/observers, cancel rAF, release program/geometry, call
  `WEBGL_lose_context.loseContext()`, zero canvas dimensions. Guard `dispose()` against double calls.

**Disposal in React**
- R3F auto-disposes JSX-attached geometries/materials/meshes on unmount unless `dispose={null}`. If
  using cached/shared assets (`useTexture`, `useGLTF`, `useLoader`) with primitives, pass
  `dispose={null}` to avoid disposing shared cache entries.
- Imperative resources (`new BufferGeometry`, `new ShaderMaterial`, textures created manually,
  render targets outside `useFBO`) need `.dispose()` in effect cleanup.
- Shared cached assets (`useTexture`, `useGLTF`) survive unmount by design. For huge models not
  revisited, call `useGLTF.clear(url)` and loader `dispose()` at route teardown; don't dispose from a
  component that another view may still use.
- **StrictMode (dev) double-mount:** effects mount → cleanup → mount. Clean up fully (listeners,
  observers, GSAP context, ScrollTriggers, imperative renderer). Don't create a GPU object in
  `useMemo`, dispose it in cleanup, then reuse the disposed object after remount. Let R3F own JSX
  objects; create imperative instances inside `useEffect`/state with idempotent `dispose()`.
- `useMemo` is not a lifecycle guarantee; React may discard memoized values without cleanup. Use it
  for uniforms/arrays/simple values; use effects for side-effecting GPU resources.

**Resize**
- R3F sizes Canvas via `ResizeObserver` (`react-use-measure`); update shader `uResolution` when size
  or DPR changes (in an effect, or every frame from `state.size` + `gl.getPixelRatio()` if DPR can
  change live).
- Vanilla: observe the **canvas** or its container with `ResizeObserver({ box: 'device-pixel-content-box' })`
  where supported; fall back to content-box × DPR. Do not rely on `window.resize` alone; use
  `100svh`/`dvh` or fixed height to avoid mobile URL-bar resize loops.
- Pointer UV normalisation uses `clientX / rect.width` for canvas-local effects or window dimensions
  for full-page listeners; keep coordinate space consistent after resize.
- Recompute camera aspect automatically in R3F; for custom orthographic/fullscreen scenes ensure
  aspect-corrected shader math uses the current `uResolution`.

---

## 7. LCP, SEO, accessibility and reduced motion

**LCP & loading**
- Good LCP is ≤ 2.5 s at p75. LCP candidates: `<img>`, SVG `<image>`, video poster/first frame,
  CSS `background-image: url()`, block-level text. `<canvas>` is not an LCP candidate. So:
  - Put the poster `<img>` + `<h1>` in server HTML; no `opacity:0` poster waiting for JS.
  - Do not lazy-load the LCP poster; optimize its bytes (`AVIF/WebP`, dimensions, priority).
  - Load web fonts with `font-display: swap`; preload only the hero font; text block periods delay LCP.
  - Fade the canvas in after first rendered frame (`onReady`), not before.
- Lighthouse (lab) + DevTools Performance (4× CPU, Fast 3G) + field data when available. Watch INP as
  much as FPS: heavy JS on pointer/scroll handlers makes the page feel worse than a 40 fps shader.

**SEO & accessibility**
- Canvas wrapper `aria-hidden="true"` when decorative/presentational; if it is the only visual for a
  piece of content, provide an adjacent real image/link/text. Real headings hierarchy, links, alt
  text, captions/transcripts.
- Focus: every link/button reachable, visible `:focus-visible` ring not hidden by fixed canvas or
  overlays; overlays `pointer-events:none` unless interactive. Gallery keyboard arrows, before/after
  sliders via `<input type="range">`, "Play motion" buttons.
- Contrast: DOM copy over shader needs a scrim or solid backing; target WCAG AA (4.5:1 body, 3:1
  large). Test the brightest/busiest animation frame. Don't encode meaning in colour alone; ensure
  forced-colors/high-contrast keeps text readable.
- Motion/flashing: no more than 3 flashes/sec; avoid rapid full-screen luminance inversions,
  aggressive parallax, zoom or spinning; motion can trigger vestibular symptoms. Offer pause/opt-in.
- `prefers-reduced-motion`: stop/replace WebGL animation, GSAP pins/tweens, autoplay video, CSS
  parallax; listen live to `change`; reduced-motion path must preserve all content and actions, not
  just show a dark box.
- Loading progress (`useProgress`, phase text) should be in DOM with polite announcements for long
  loads; errors should be human-readable ("Motion unavailable — showing still image"), not console
  noise.
- No autoplay audio ever. If media carries information, provide controls/captions/transcript.

---

## 8. Preflight checklist

**Correctness**
- [ ] No console errors/warnings: shader compile, hydration, missing keys, WebGL warnings.
- [ ] Idle/pointer animation causes no React commits (Profiler) except one-time ready.
- [ ] Colour: sRGB texturing, one `colorspace_fragment`, display-space grain/dither; no banding on
      dark gradients.
- [ ] Resize/orientation/zoom: crisp output, `uResolution` current, camera aspect right, no CLS.
- [ ] Pause: offscreen/hidden stops loop and video; no time jump on resume; timers/observers cleaned.
- [ ] Navigate away/back 5× (and StrictMode dev): no duplicate listeners/triggers/canvases, memory
      stable, context count does not grow.
- [ ] Motion modes: high, lowPower, reduced-motion, Save-Data opt-in, error, context loss, no-WebGL.

**Performance**
- [ ] Initial JS excludes three/R3F; dynamic chunk loaded near viewport; dev tools absent from prod.
- [ ] LCP ≤ 2.5 s lab on Fast 3G + 4× CPU; CLS ~0; INP < 200 ms on pointer/scroll.
- [ ] DPR clamp, draw calls/tris within budget, no per-frame allocations in `useFrame`.
- [ ] 60 fps target desktop; ≥ 30–45 fps mid mobile; PerformanceMonitor settles DPR without ping-pong.
- [ ] One composer, NormalPass off unless needed, DoF half-res desktop only, Canvas `antialias:false`.
- [ ] Textures sized/compressed/KTX2; mipmaps for 3D textures; video short, muted, paused offscreen.
- [ ] `highp float` for noise/UV/time; cost reduced via octaves/DPR/segments, not mediump.

**Resilience & accessibility**
- [ ] Reduced motion + Save-Data: poster/static immediately, opt-in works live; phones default
      to poster/no Three unless a ratified mobile live-Three exception documents device/DPR
      cap, byte budget and fallback.
- [ ] WebGL blocked/context lost/missing asset/decoder 404 → poster, content intact, retry works.
- [ ] Keyboard path complete; focus visible; no scroll trap; arrow/slider equivalents exist.
- [ ] Screen reader: canvas hidden, headings/links/labels announce; video captions/transcript if needed.
- [ ] Contrast AA on busiest frame; all copy/CTA readable with WebGL off.
- [ ] Mobile: `svh/dvh`, no horizontal overflow, touch targets ≥ 44 px, `touch-action: pan-y` for
      horizontal drags, tested on a real iPhone/Android (video autoplay, KTX2/WASM, context loss).
