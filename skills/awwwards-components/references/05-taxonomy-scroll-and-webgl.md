# Scroll, Scrolltelling & WebGL Components (Families F, M-overlap, D/WebGL subset)

## Contents

- 0. Ownership & handoff matrix
- 1. Scroll & scrollytelling patterns — Family F (16)
  - Scroll implementation notes (all patterns)
- 2. Gallery & media patterns — Family M overlap summary
- 3. WebGL / shader patterns — Family D subset (16)
  - Scroll-driven WebGL (the bridge)
  - WebGL component contract (copy into every generated shader component)
  - Fallback / perf quick table

Scroll and WebGL are where showcase pages spend their "wow" budget, and where mediocre builds
lose performance, accessibility and scroll control. This reference tells you what to build
inside `awwwards-components` vs. what to hand to `awwwards-motion` (scroll choreography) or
`awwwards-webgl` (renderer, shaders, 3D), plus the contracts that keep integrations clean.

## 0. Ownership & handoff matrix

| Concern | Owned by | Hand off when |
|---|---|---|
| A single reveal wrapper, progress bar, CSS sticky stack, scroll-snap gallery, one-image parallax card | **`awwwards-components`** (build here) | — |
| Scroll-linked text highlight (one block), count-on-view, simple `useScroll` parallax on a hero visual | **`awwwards-components`** | Multiple sections must share one timeline/pin choreography → `awwwards-motion` |
| Pinned section with scrub timeline, horizontal pan, multi-step image sequence, Lenis/GSAP orchestration, page transitions | components may provide the *frame/fallback*, timeline belongs to **`awwwards-motion`** | Always declare the handoff boundary in the deliverable |
| One shader background with pointer interaction, image-distortion card, CSS fallback, DPR/pause discipline | **`awwwards-components`** if self-contained (see `06` ImageDistortionCard) | Full-bleed GPU scenes, fluid simulation, 3D scenes/models, scroll-driven shader sequences, multiple synced canvases → **`awwwards-webgl`** |
| Gallery layout/controls (buttons, a11y, native scroll) | **`awwwards-components`** | 3D ring/dome/WebGL wall visuals → `awwwards-webgl`; pinned morph sequence → `awwwards-motion` |
| Direction/beat sheet deciding where scroll moments go | **`awwwards-taste`** | — |
| Interaction model/fallbacks/microcopy for scroll-driven UI | **`awwwards-ux`** | — |

Design principle: **the component owns the accessible, static, no-JS baseline**; motion and
WebGL layers are progressive enhancements layered on top and can be removed without losing
content or navigation.

---

## 1. Scroll & scrollytelling patterns — Family F (16)

| ID | Pattern | Implementation approach | Build here vs hand off | Controls / props | Fallback & perf |
|---|---|---|---|---|---|
| F1 | Scroll progress | Fixed 2–3px bar at top (or circular ring): CSS `animation-timeline: scroll()` progressive, or Motion `useScroll` + `scaleX` on a spring, or one passive scroll listener updating a CSS var | Build here | `target?: 'document' \| RefObject`, `position`, `height`, `spring?` | Bar decorative `aria-hidden` (not a progressbar for whole page); prefers-reduced-motion: no spring, direct or hidden; transform only (`scaleX`), GPU |
| F2 | Reveal on scroll | `IntersectionObserver` adds `data-inview`, CSS transitions `opacity/translate/blur`; or Motion `whileInView`; unobserve after enter when `once` | Build here (see `06` SplitLinesReveal / `07` §3.1) | `once=true`, `threshold`, `rootMargin`, `delay`, `distance`, `as`, `className` | Content visible when JS off: only hide after arming on mount; never animate `display:none`; reduced motion = final state instantly; transform/opacity only |
| F3 | Parallax layers | Motion `useScroll({ target, offset })` → `useTransform` → `y` per layer (speed 0.1–0.4), or pointer parallax with CSS vars; CSS `animation-timeline: view()` as progressive option | Build here for 1–3 layers; multi-section choreography → `awwwards-motion` | `speed` per layer, `axis`, `clamp`, `disableOnMobile?` | No layout thrash (transform only); disable on reduced motion/touch if motion-sickness risk; don't parallax text people must read; keep within section bounds |
| F4 | Pinned scrub section | GSAP ScrollTrigger `pin: true, scrub: 0.5–1` with `useGSAP` context, or CSS `position: sticky` frame + scroll-driven inner transforms (lighter) | **Hand off to `awwwards-motion`** when timeline spans multiple elements/steps; build a CSS sticky frame if it's one simple effect | `start/end`, `scrub`, `pinSpacing`, `anticipatePin`, `invalidateOnRefresh` | Sticky container requires ancestors without `overflow: hidden`; reduced motion/mobile: un-pin, show final or stacked static layout; `ScrollTrigger.refresh()` after fonts/images; kill on unmount |
| F5 | Container scroll 3D | Scroll progress maps to card `rotateX(20°→0) translateY(40%→0) scale(.85→1)`; Motion `useScroll` + `useTransform`, or CSS `animation-timeline: view()` | Build here (single component) | `progress` range, `maxRotate`, `initialScale`, `perspective` | `perspective` wrapper; transform-only inner; reduced motion static upright card; avoid `filter` on 3D subtree; test iOS Safari |
| F6 | Sticky card stack | Pure CSS: each card `position: sticky; top: 12vh` with index offset/scale; optional scroll scrub for depth darkening | Build here (CSS baseline, see `07` §3.5) | `top`, `stackOffset`, `scaleStep`, `count` | Do not put `overflow:hidden` on scroll container (use `overflow-x: clip`); screen reader order is natural; reduced motion just removes scale/offset; cards taller than viewport need care |
| F7 | Scroll expand hero | Small framed media scales to full-bleed via sticky viewport + `useScroll`/ScrollTrigger scrub (width/border-radius/clip-path transforms) | Frame + fallback here; full choreography → `awwwards-motion` | `start/end`, `borderRadius`, `maxWidth`, `media`, `alt` | Hero/LCP image must not wait for JS (render full image path in HTML, animate via transforms after hydration); reduced motion/mobile = static full-bleed image; use `clip-path`/transform, not width animation where possible |
| F8 | Scroll word reveal | Words get per-word opacity/colour from `useScroll` progress (`useTransform` per word or `--p` on container + CSS `calc()`); CSS `animation-timeline: view()` enhancement | Build here (text component) | `text`, `startOffset`, `endOffset`, `as`, `dim` (base opacity ≥ .22) | Text readable without scroll JS (full opacity fallback), no layout shift; contrast of unlit words still AA if they're content; never use React state per frame; reduced motion all words lit |
| F9 | Velocity marquee | Marquee base + `useVelocity(useScroll())` → spring skew/speed multiplier clamped; GSAP `onUpdate` alternative | Build here if decorative strip; complex scroll storytelling → `awwwards-motion` | `baseSpeed`, `skewMax`, `boost` | Duplicate clones `aria-hidden`, pause on hover/focus/reduced; transform only; no essential info in strip |
| F10 | Horizontal scroll gallery | CSS: `display:grid; grid-auto-flow:column; overflow-x:auto; scroll-snap-type:x mandatory` (works everywhere, see `07` §3.8). JS pin + translateX for "vertical scroll drives horizontal track" | Native scroll-snap gallery → build here; pinned horizontal pan → `awwwards-motion`; WebGL frames → `awwwards-webgl` | `scrollBy` arrows, `snap`, `itemWidth`, `gap`, pin opts in motion skill | Pinned version must release pin, never hijack wheel, keep keyboard/tab order visible (scrollIntoView on focus), reduced motion = native horizontal scroll or grid; scrollbar hidden only if arrows + keys exist |
| F11 | Morphing image sequence | Scroll progress maps to frame index on canvas/WebGL plane, or FLIP morph between cards (`layout` / GSAP Flip) | Frame scrub → `awwwards-motion` (timeline) + `awwwards-webgl` (render) if GPU; small CSS crossfades/morphs build here | `frames[]`, `progress`, `eager?`, `alt`, `poster` | Always a static poster/fallback; preload policy; don't block LCP; decode frames off main thread if possible; reduced motion static |
| F12 | Progressive blur | Stack of 3–5 `backdrop-filter: blur(Npx)` layers masked by `mask-image: linear-gradient` at top/bottom edges; fixed headers over content | Build here (CSS) | `position`, `height`, `blurSteps`, `zIndex` | Fallback solid gradient scrim if no `backdrop-filter`; costly on mobile — cap layers/area; `pointer-events:none`; keep text contrast below header |
| F13 | Number count on scroll | A7/A34 triggered by in-view or progress range (0–1) mapping to formatted value via rAF | Build here | `value`, `from`, `format`, `trigger`, `duration` | Final value accessible at all times; reduced motion final; tabular nums; no per-frame state |
| F14 | Custom scroll area | Styled scroll container with `scrollbar-width`/`::-webkit-scrollbar` or custom thumb track synced to `scrollTop` | Build here | `maxHeight`, `fadeEdges`, `thumb?` | Real overflow scroll (keyboard, wheel, touch native); custom thumb `aria-hidden`; scroll-shadow masks optional; don't replace native scrollbars globally |
| F15 | Infinite / virtual list | IntersectionObserver sentinel loads next page; virtualise with a library only if already present / >1000 rows | Build here (sentinel) or use existing lib | `loadMore`, `hasMore`, `endMessage` | `aria-live` for appended count, focus stays put, loading/end/error states, pause when hidden; avoid scroll listeners in state |
| F16 | Scroll-linked text path | SVG `<textPath>` `startOffset` animated from scroll progress or text on a curved SVG path | Build here (decorative), or `awwwards-motion` with pinned choreography | `path`, `text`, `speed`, `progress` | Decorative: sr-only text; static path at rest for reduced motion; no essential copy only on a curve |

### Scroll implementation notes (all patterns)

- **Use CSS scroll-driven animations as progressive enhancement:** `animation-timeline: view()/scroll()`
  with `@supports (animation-timeline: view())`; default state must be the visible/complete
  one so unsupported browsers and reduced motion get content, not blank space.
- **Never animate React state per scroll frame.** Use Motion values (`useScroll`, `useTransform`,
  `useSpring`), CSS vars written in rAF, or GSAP tweens; render static markup with refs.
- **Passive listeners, cleanup:** `{ passive: true }`, `cancelAnimationFrame`, unobserve
  IntersectionObserver, remove Lenis/GSAP instances (`ctx.revert()`), kill ScrollTriggers.
- **Scroll containers are a trap:** CSS sticky/pin breaks inside `overflow: hidden/auto/scroll`
  ancestors; document that rule and use `overflow-x: clip` on wrappers.
- **Reduced motion substitution:** every F row states one. Typical substitution: remove
  transform/scrub, render final layout, keep in-view opacity none, keep native scrolling.
- **Mobile:** disable pinning when it would trap vertical scroll; prefer `scroll-snap` and
  static layouts; avoid large `backdrop-filter` areas; test 390px + low-power mode.
- **LCP/SEO:** never gate the hero image or H1 behind a scroll scrub; render them visibly in
  HTML and animate after hydration; avoid scroll-driven opacity:0 on text unless observed.
- **Scroll budgets:** one pinned/scrubbed sequence per 2–3 sections at most; multiple
  ScrollTrigger pins + Lenis + WebGL on one page is a performance and UX smell — hand off to
  `awwwards-motion` / `awwwards-webgl` for a global budget.

---

## 2. Gallery & media patterns — Family M overlap summary

Full rows live in `04-taxonomy-sections-and-navigation.md` §4.8. Scroll/WebGL-specific notes:

| ID | Pattern | Baseline to ship (this skill) | Enhancement owner | Key risk |
|---|---|---|---|---|
| M1 | Circular / ring gallery | Static grid/list of images with links; prev/next buttons | `awwwards-motion` (CSS 3D rotate) or `awwwards-webgl` (three ring) | Drag-only; hidden slides in tab order; motion sickness |
| M2 | Coverflow carousel | Scroll-snap carousel with real slide buttons/keys | `awwwards-motion` (perspective interpolation) | Inactive slides focusable; touch conflicts; performance of 3D + blur |
| M3 | Accordion gallery | Vertical stacked cards with expand buttons (click/focus) | `awwwards-motion` for pinned horizontal expansion | Hover-only expansion; hidden text; mobile |
| M4 | Masonry / chroma grid | CSS grid with explicit spans, logical DOM order, links | optional C2/C1 hover | CSS columns break reading order; overflowing tall content |
| M5 | Dome / spiral / wall | Semantic list of works + fallback grid | `awwwards-webgl` | WebGL-only content; huge textures; no keyboard path |
| M6 | Morph slider | Crossfade/slide slider with buttons | `awwwards-motion` (FLIP/shared layout) | Layout jumps, image sizes, caption sync |
| M7 | Draggable infinite menu | Vertical list of links with hover/focus preview | `awwwards-motion` (drag inertia) | Drag-only nav; hijacked scroll; touch |
| M8 | Image trail | Grid/list of projects with real links | Canvas/DOM trail inside showcase region only | Decorative-only access; pointer-fine requirement |
| M9 | Lightbox | Dialog with image/caption/prev-next (J23) | — (build here) | Focus trap/return, zoom hijack, scroll bleed |
| M10 | Custom video player | Native `<video controls>` with poster + captions | `awwwards-ux` for custom control spec | Custom controls missing keyboard/ARIA/captions |
| M11 | Filmstrip / polaroid | Horizontal scroll-snap row, buttons | CSS-only tilt on hover | Drag-only; tilt on touch; CLS |
| M12 | Scroll image expand | Static full-bleed image at mobile/reduced motion; frame scaffold | `awwwards-motion` for scrub choreography | Hiding LCP behind JS; pinned container overflow traps |

---

## 3. WebGL / shader patterns — Family D subset (16)

Use WebGL only when a continuous field, true refraction/distortion or GPU particle count is
the idea. Everything else in D is CSS/SVG/Canvas (see `03-taxonomy-backgrounds.md`). For
full scenes, fluid simulations, 3D models, multiple canvases or post-processing chains, hand
off to **`awwwards-webgl`** — the table notes where a component-scope implementation is
reasonable (e.g., the `06` ImageDistortionCard).

| ID | Pattern | Shader/render idea | Technique choice | Cost | Key controls (uniforms/props) | Fallback | Build here or hand off |
|---|---|---|---|---|---|---|---|
| D1 | Aurora mesh | 2–4 fbm noise bands mapped through brand colour stops, slow time drift, vertical fade | Raw WebGL2 fragment (full-screen triangle) or CSS blurred blobs when pointer reactivity isn't needed | High (shader) / low–med (CSS) | `colorStops[]`, `amplitude`, `blend`, `speed`, `height`, `glow`, `layers`, `direction`, `opacity`, `mouseInteraction`, `paused`, `dpr` | CSS gradient blob layer (often the shipping default) | Build here if single background; hand off if multiple/complex |
| D2 | Particles / starfield | Points on GPU with size attenuation/glow, noise drift, pointer attract/repel | Canvas 2D for <1–2k dots; WebGL points/instancing for 10k+ | Med (Canvas) / high (WebGL) | `count`, `size`, `speed`, `color`, `twinkle`, `drift`, `interaction`, `dpr` | Static starfield image/CSS dots | Build here (Canvas) / hand off (GPU large) |
| D3 | Beams / volumetric rays | Radial streak shader from top/corner, noise-modulated intensity, haze | Raw WebGL2 or SVG/CSS for few beams | High (shader) / low (SVG) | `beamWidth`, `beamNumber`, `colorFrom/To`, `speed`, `tilt`, `intensity`, `pointerFollow` | Static SVG rays | Build here; volumetric complexity → `awwwards-webgl` |
| D6 | Ripple / wire grid | Plane distance-field grid with travelling sine waves + pointer wave | Raw WebGL2 | High | `waveAmplitude`, `waveSpeed`, `rippleCount`, `lineColor`, `glow`, `mouseInteraction` | Static SVG grid | Build here (simple) or hand off |
| D10 | Orb / glowing ring | Ray-marched/analytic glow sphere or ring, smooth noise inner swirl, pointer force | Raw WebGL2 | High | `colors[]`, `size`, `speed`, `glow`, `hoverStrength`, `paused`, `dpr` | CSS radial orb + blur (static/paused) | Hand off to `awwwards-webgl` for complex orb; tiny one can live here |
| D11 | Paper-shader presets | Fragment shader library per visual (smoke, caustics, mesh drift, halftone, etc.) | WebGL (OGL or raw) | High | `preset`, `colors[]`, `scale`, `speed`, `intensity`, `grain`, `mask` | First-frame poster/CSS gradient | Hand off to `awwwards-webgl` (multi-preset system) |
| D15 | Hyperspeed / warp tunnel | Perspective streak lines/planes moving toward camera, boost easing | Raw WebGL2/OGL | High | `speed`, `boost`, `streaks`, `colors[]`, `distortion`, `fov` | Static radial streak image | Hand off to `awwwards-webgl` |
| D17 | Topography contours | Height-field noise → contour lines via `fract`/`abs`, pointer raises ridge | Raw WebGL2 | High | `contourDensity`, `elevation`, `lineColor`, `glow`, `hoverStrength`, `clickPulse` | Static contour SVG | Build here if single effect; hand off otherwise |
| D18 | Interactive globe | Points-on-sphere, arcs via slerp, markers via lat/long projection | three/R3F + cobe or raw WebGL | High | `markers[]`, `arcs[]`, `points`, `autoRotate`, `speed`, `color`, `scale`, `dpr` | Static SVG/2D dotted map | **Hand off to `awwwards-webgl`** |
| D19 | 3D shape fields | Instanced meshes/shards with fog and gentle rotation | three/R3F | High | `shape`, `count`, `spread`, `speed`, `rotation`, `fog`, `lights`, `dpr` | CSS gradient + SVG shapes | **Hand off to `awwwards-webgl`** |
| D21 | Voronoi / cells | Voronoi F1/F2 distance field with edge glow, pointer light | Raw WebGL2 | High | `scale`, `edgeWidth`, `speed`, `color`, `lightMode`, `hoverGlow` | Static SVG cells | Build here (single shader) |
| D23 | Fluid / plasma wave | Advected noise/velocity field ribbons with palette mapping | WebGL simulation shader | High | `colors[]`, `speed`, `intensity`, `distortion`, `swirl`, `glow`, `mouseInteraction` | Layered static gradient | **Hand off to `awwwards-webgl`** (simulation) |
| D24 | Image ripple / distortion | Texture quad; UV displaced by pointer-distance ripple/wave, cover-fit UV | Raw WebGL2 (or OGL) | High (per card) | `src`, `alt`, `intensity`, `radius`, `speed`, `mode`, `dpr`, `paused` | Plain `<img>` with CSS hover scale | Build here (see `06` ImageDistortionCard) |
| D34 | Fluid glass overlay | Background texture + refractive lens/pane sampling with chromatic offset | WebGL only for true refraction; CSS `backdrop-filter` approximation | High / low (CSS) | `refraction`, `blur`, `thickness`, `tint`, `shape`, `pointerFollow` | CSS frosted overlay | Hand off for true refraction; CSS version here |
| D13 | Dither / halftone | Bayer/halftone thresholding over gradient or image texture | Canvas 2D (cheap) or WebGL | Med (Canvas) / high | `pattern`, `scale`, `colorA/B`, `speed`, `contrast` | Static halftone image | Build here with Canvas |
| D33 | Image dithering reveal | Texture reveal through ordered-dither/noise threshold driven by `progress` | WebGL fragment (or Canvas) | High | `src`, `alt`, `progress`, `pixelSize`, `pattern`, `softness` | Plain image | Build here if single card; scroll-linked sequence → `awwwards-webgl` + `awwwards-motion` |

### Scroll-driven WebGL (the bridge)

- **Two systems max:** scroll timeline (`awwwards-motion` / Motion `useScroll` / CSS
  `animation-timeline`) writes a normalized progress value (`0..1`) to a CSS var / Motion
  value / shared store; the renderer reads it in its rAF loop as a uniform (`uProgress`).
  Never run two rAF loops fighting over scroll; never call `setState` per frame.
- **Uniform lerp:** smooth the progress value (`current += (target - current) * 0.12`) in the
  renderer for scrub without jitter; supply a reduced-motion take (e.g., poster at 100% or 0%).
- **Pinned WebGL sections** (scroll expands a shader plane, image sequence, tunnel through
  sections) belong to `awwwards-motion` (pin/scrub) + `awwwards-webgl` (scene); the component
  skill supplies the frame, semantic content, poster, and accessibility contract.

### WebGL component contract (copy into every generated shader component)

1. **Lazy mount:** dynamic import (`next/dynamic` `ssr:false`) or initialise only when near
   viewport (IntersectionObserver `rootMargin: '200px'`); render fallback/poster immediately.
2. **Canvas:** absolutely positioned layer, `aria-hidden="true"`, `pointer-events: none`
   (unless interactive by design), sized via ResizeObserver × `Math.min(devicePixelRatio, 2)`
   (default `dpr = 1.5–2`), `context lost` listener → show fallback, try restore once.
3. **Render loop:** only while in view AND document visible AND `!paused` AND
   `!prefersReducedMotion`; single rAF handle; time delta clamped (≤ 1/30s) so tab-back doesn't
   jump; pause also when tab hidden (`visibilitychange`).
4. **Reduced motion:** render one frame at a representative time (e.g., t = 4s) or show CSS
   fallback; no loop.
5. **Text & UI:** always DOM above the canvas; scrim/mask for contrast; no text inside shader
   unless duplicate decorative.
6. **Performance budget:** fragment shader loop iterations modest (fbm 3–5 octaves max),
   no heavy branch per pixel, cap canvas CSS size influence (don't run 4K shader at 4K DPR);
   prefer CSS/SVG if only a static gradient is needed.
7. **Cleanup:** cancel rAF, disconnect observers/remove listeners, delete buffers/textures/
   programs, lose context (`WEBGL_lose_context`) on unmount; StrictMode double-mount safe.
8. **Failure paths:** shader compile/link failure, image CORS/load failure, WebGL context
   creation failure → fallback visible, no thrown error; `console.warn` at most, no spam.
9. **Error boundary:** wrap in an error boundary at the section level when dynamic-imported;
   component itself never throws during render.
10. **When to hand off:** the moment you need 3D models, multi-pass post-processing, fluid
    simulation, multiple synced canvases, scroll-pinned GPU sequences, or more than ~2
    high-cost effects on a page → `awwwards-webgl`.

### Fallback / perf quick table

| Situation | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Static poster / CSS gradient / first frame; no loop; native scroll; final states |
| No WebGL / context lost / shader compile error | Fallback layer (CSS gradient, poster image, or plain `<img>`) |
| Offscreen / hidden tab | Loop paused, GPU idle; resume only in view |
| Mobile / low-power | Lower DPR + particle counts, simplify shader octaves, disable pointer interaction, consider CSS-only variant |
| SSR / before hydration | Fallback/poster in HTML; dynamic import after mount |
| High-contrast / forced-colors | DOM text and controls unaffected; decorative canvas hidden; focus rings visible |
| Keyboard user | All navigation/actions exist in DOM; scroll effects don't trap focus; drag/pin effects have static or keyboard alternative |
