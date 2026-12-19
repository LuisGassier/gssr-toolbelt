# Image and Media Effects

## Contents

- 1. Hover displacement + RGB shift (image plane)
- 2. Image reveal / shader wipe
- 3. Curved plane gallery / infinite draggable slider
- 4. Kinetic image trail following cursor (FBO ping-pong)
- 5. Video texture plane with distortion
- 6. Scroll image sequence / canvas
- Shared preflight

Image effects are the cheapest way to make an editorial or portfolio site feel custom: one textured
plane, one pointer axis, one pixel shader. They fail cheaply too — fighting legibility, hijacking
scroll, or running as six canvases. Keep **one Canvas** per media region (or one shared Canvas with
Drei `View`), keep real DOM links/images for semantics, and let the effect disappear into the art.

Shared rules for every pattern below:

- **Assets:** pre-crop media to the plane aspect when possible, otherwise implement CSS `cover` in
  shader. Export 1024–1600 px long edge (2K only full-bleed hero), AVIF/WebP; colour maps get
  `texture.colorSpace = THREE.SRGBColorSpace`, masks/data get `THREE.NoColorSpace`.
- **Pointer:** `onPointerMove` writes `e.uv` to a ref; damp in `useFrame` with
  `1 − exp(−k·dt)` (k 6–14). Never `setState` per pointer event.
- **Progress:** scroll-driven effects read a **ref object** (`progressRef.current`) updated by
  ScrollTrigger or rAF-throttled scroll math.
- **Colour:** sample sRGB textures (decoded to linear), compose in linear, finish with
  `#include <colorspace_fragment>` once; display-space grain/dither last if any.
- **Waste:** gate hover/wake work behind a smoothed strength uniform so the idle path is cheap.
- **Fallback:** static image/DOM list for no-WebGL and reduced motion; touch gets tap/drag/CSS
  equivalents, never hover-only information.


## 1. Hover displacement + RGB shift (image plane)

**Concept.** A soft liquid lens under the cursor: pixels bend away from the pointer with a noise
wobble, the image zooms slightly toward it, and a radial chromatic split appears only inside the lens.
At rest it is a crisp editorial image. Reference: `assets/recipes/hover-distortion.tsx`.

**When it elevates vs cliché.** Elevates 3–6 featured tiles in an editorial index, case-study gallery
or product grid when localized (2–5% warp, quick settle). Cliché when every thumbnail ripples wildly,
RGB split stays on, or the lens covers the tile. Reserve it for primary media; secondary items get a
clean image swap or CSS zoom.

**Math / uniforms.**
- `p = (uv − 0.5)·vec2(aspect, 1)`, `m = mouse` in the same space; `dir = normalize(p − m)`;
  `falloff = smoothstep(radius, 0.0, |p−m|)²` (squared tail, no hard ring).
- `warp = (dir·falloff·(1 + swirl·0.9) + perp(dir)·swirl·falloff·0.6)·strength·hover + (m−p)·falloff·0.035·hover`,
  where `swirl` = 1–2 slowly animated value-noise samples at `uv·aspect·3.4 + t`, `strength ≈ 0.055`.
- `ca = falloff·hover·shift` (shift 0.008–0.014); sample R/G/B at `uv + warp ± dir·ca`.
- Hover lift: `p.xy *= 1 + 0.015·hover`, `p.z += 0.04·hover`; optional grade
  `mix(vec3(1.0), uTint, hover·0.6)`.
- Cover: `scale = viewAspect > imageAspect ? vec2(1.0, imageAspect/viewAspect) : vec2(viewAspect/imageAspect, 1.0)`;
  `offset = (1 − scale)/2`; sample at `uv·scale + offset` after warping.
- Uniforms: `uMap`, `uTime`, `uHover`, `uMouse`, `uAspect`, `uRadius`, `uStrength`, `uShift`,
  `uCover` (vec4 scale+offset), `uTint`.

```glsl
float dist = length(p - m), fall = smoothstep(uRadius, 0.0, dist); fall *= fall;
vec2 dir = (p - m) / max(dist, 1e-4);
float n = vnoise(vUv * vec2(uAspect, 1.0) * 3.4 + vec2(0.0, uTime * 0.18));
vec2 warp = (dir * fall * (1.0 + (n - 0.5) * 0.9) + vec2(-dir.y, dir.x) * (n - 0.5) * fall * 0.6) * uStrength * vHover;
warp += (m - p) * fall * 0.035 * vHover;
float ca = fall * vHover * uShift;
gl_FragColor = vec4(sampleCover(vUv + warp + dir * ca).r, sampleCover(vUv + warp).g, sampleCover(vUv + warp - dir * ca).b, 1.0);
```

**Integration.** Mesh inside an existing Canvas (use Drei `<Image>` unless you need the custom lens
and cover math). Mesh pointer events set `hoverTarget`/cursor; damp `hover` at k≈9 and mouse at k≈12
in `useFrame`. Captions over canvas need `pointer-events:none`. Many tiles share one Canvas/geometry.

**Cost.** Low–medium: idle = 1 tap; hover = 4 taps + 2 noise calls, gated by `hover > 0.001`. DPR 1.5
desktop, 1 mobile; no hover logic on touch.

**Fallback.** Coarse pointer/reduced motion: plain image + CSS scale/opacity. A11y: real `<a>`,
`<figure>`, `<figcaption>` in DOM; canvas `aria-hidden`; keyboard focus mirrors hover state if tile is
interactive. No-WebGL: static image.

**Pitfalls.** Mesh/CSS aspect mismatch; raw-UV radii producing ellipse falloffs; untagged sRGB texture
double-encoded by `colorspace_fragment`; cursor stuck as pointer after unmount; overlay captions
stealing pointer events; `uRadius` so large adjacent tiles look bent from nowhere.


## 2. Image reveal / shader wipe

**Concept.** Image B wipes over A along a noisy diagonal seam with a thin liquid-light line, slight
opposite parallax slides and a chromatic fringe only at the front. Uses: scroll reveal, hover swap,
before/after slider, route transition. Drive with a progress ref.

**When it elevates vs cliché.** Elevates when the seam reads as liquid metal/darkroom light and is
used once or twice as the site's signature transition. Cliché as a straight clip on every section,
neon "energy blade", or a 1.5 s transition delaying navigation. Keep one edge parameter set across
the site so wipes feel like one language.

**Math / uniforms.**
- `coord = uv.x·0.72 + (1 − uv.y)·0.28 + (fbm3(uv·aspect·3.2) − 0.5)·wobble` (wobble 0.08–0.14).
- `edge = mix(−0.2, 1.2, p)`; `maskB = 1 − smoothstep(edge − soft, edge + soft, coord)`.
- `seam = 1 − smoothstep(0.0, soft·1.35, |coord − edge|)`; `env = sin(π·p)`.
- `uvA = uv + sweepDir·(maskB·0.055 − seam·0.018)`,
  `uvB = uv − sweepDir·((1−maskB)·0.055 − seam·0.018)`, `sweepDir = normalize(vec2(0.72, −0.28))`.
- Fringe: sample B at `uvB ± sweepDir·seam·0.008` for R/B. `col = mix(A, B, maskB)`;
  `col += uEdgeColor·seam·env·0.55`.
- Uniforms: `uFrom`, `uTo`, `uProgress`, `uAspect`, `uEdge` (softness 0.03–0.12), `uWobble`,
  `uEdgeColor`.

```glsl
float coord = vUv.x * 0.72 + (1.0 - vUv.y) * 0.28 + (fbm3(vUv * vec2(uAspect, 1.0) * 3.2 + 1.7) - 0.5) * uWobble;
float edge = mix(-0.2, 1.2, uProgress);
float maskB = 1.0 - smoothstep(edge - uEdge, edge + uEdge, coord);
float seam = 1.0 - smoothstep(0.0, uEdge * 1.35, abs(coord - edge));
vec3 col = mix(texture2D(uFrom, clamp(uvA, 0.001, 0.999)).rgb, sampleB(uvB, seam), maskB);
col += uEdgeColor * seam * sin(uProgress * 3.14159265) * 0.55;
```

**Integration.** `useTexture([from, to])` with both images pre-cropped to the same aspect (or cover
transforms). Progress ref from a GSAP timeline, ScrollTrigger `onUpdate`, or pointer x for a
before/after slider (parity: real `<input type="range">` or keyboard buttons updating the same ref).
For route transitions keep one persistent Canvas in the layout and a small store `{from,to,phase}`:
trigger navigation, animate 500–800 ms, reveal the new page, focus its `<h1>`, kill old timelines on
rapid clicks.

**Cost.** Low: 2 texture samples (+2 for B fringe), 3-octave noise.

**Fallback.** Reduced motion: ink fade/instant swap, no seam. No-WebGL: CSS crossfade or instant
navigation. Never remove old content before new content is ready; reset scroll and manage focus.

**Pitfalls.** Reversed texture order; aspect mismatch; seam over-bright in HDR (keep ≤ 1.5); React
state as progress; ScrollTrigger not refreshed after images load; focus trapped or navigation delayed.


## 3. Curved plane gallery / infinite draggable slider

**Concept.** 5–9 cards wrap on a virtual cylinder: drag horizontally with inertia, trackpad
horizontal delta nudges, arrow keys step, edges dissolve into a dark stage. Each card bends like a
curved page. Reference: `assets/recipes/curved-gallery.tsx`.

**When it elevates vs cliché.** Elevates portfolio indices, lookbooks and film catalogs into a
tactile contact sheet with clear centre emphasis. Cliché when cards spin constantly, vertical scroll
is hijacked, or curvature makes titles unreadable. If projects live as rows, keep the DOM list and
link the gallery to the same items.

**Math / uniforms.**
- Constants: `COUNT = 7`, `SPACING = CARD_W + gap`, `TOTAL = COUNT·SPACING`, `RADIUS ≈ 4.4`.
- `lane = wrap(i·SPACING + offset, TOTAL)` with `wrap(v,T) = ((v + T/2) mod T) − T/2`.
- `θ = lane / RADIUS`; position `(R·sinθ, 0, R·cosθ − R)`; `rotation.y = θ`.
- Vertex bend: `p.z −= uBend·((uv.x − 0.5)·2)²`; facing scale `0.90 + 0.10·max(0, cosθ)`.
- Edge fade `fade = 1 − smoothstep(0.34·TOTAL, 0.47·TOTAL, |lane|)`; hide beyond `0.47·TOTAL`.
- Shared ref `{ offset, target, velocity, dragging }`: drag `target += dxPx·0.011`, record
  `velocity = clamp(dWorld/dt, −9, 9)`; releasing after > 90 ms rest zeros velocity. Each frame when
  not dragging: `target += velocity·dt; velocity *= exp(−3·dt)`; then
  `offset += (target − offset)·(1 − exp(−8·dt))`.
- Uniforms per card: `uMap`, `uBend` (~0.10), `uFacing`, `uDim` (1 − fade).

```glsl
// vertex — bend each card on the cylinder
varying vec2 vUv; uniform float uBend; uniform float uFacing;
void main() {
  vUv = uv; vec3 p = position;
  float cx = (uv.x - 0.5) * 2.0;
  p.z -= uBend * cx * cx;
  p.xy *= 0.90 + 0.10 * uFacing;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
```

**Integration.** One Canvas + one component per card; pointer handlers on `gl.domElement` with
`setPointerCapture`; `canvas.style.touchAction = 'pan-y'` preserves vertical scroll. Wheel acts only
when `|deltaX| > |deltaY|·1.2`; passive, never `preventDefault`. Arrow keys step `±SPACING` only while
the gallery is focused/active. Real project links in an sr-only list or visible grid below.

**Cost.** Low: ~7 cards × 2 draw calls, 24×1 segments, 1 texture sample + tiny shader; 30+ cards → instanced/atlas mesh.

**Fallback.** Touch drag with `pan-y`, DPR 1, optionally 5 cards. Reduced motion: static 3-up grid of
the same links, no inertia. No-WebGL: CSS horizontal `scroll-snap` gallery. A11y: visible or sr-only
link list, focus states, optional current-item counter announced.

**Pitfalls.** Missing pointer capture; vertical scroll blocked; edge pop before hiding; global arrow
listener firing offscreen; z-fighting card/lip (offset 0.011); Suspense blocking whole canvas; 2K
textures on edge cards.


## 4. Kinetic image trail following cursor (FBO ping-pong)

**Concept.** Nothing at rest; moving the cursor stamps crisp images that zoom/swirl toward the pointer
and fade exponentially. Pointer rests → trail returns to nothing. Fits editorial indexes where project
previews follow the cursor.

**When it elevates vs cliché.** Elevates a DOM project list with imagery — hover preview as kinetic
memory — while the page stays readable. Cliché as a permanent lava-lamp covering body copy, or on
touch with no cursor. It is an accent, never navigation.

**Math / pipeline.** Two `WebGLRenderTarget`s A/B (HalfFloat, 480×270, `depthBuffer:false`, Linear
filters), manual `useFrame(..., 1)` pass:

1. **Sim pass** into `next`: sample `prev` with feedback zoom+swirl around pointer
   (`fbUv = ptr + R(0.012)·(uv − ptr)·(1 − 0.012)`); decay **alpha only**:
   `prevA = prev.a·decay`, `decay = pow(0.935, dt·60)` (same fade at 60/120 Hz).
2. **Stamp** in UV box `q = (uv − ptr)/size + 0.5`, `size = (0.17, 0.17·viewAspect/imageAspect)`;
   soft border mask from `smoothstep` at 0.07 and 0.93; multiply by `uStamp` (0..1).
3. **Straight-alpha over**: `a = max(prevA, mask)`;
   `rgb = (prev.rgb·prevA·(1−mask) + img·mask) / max(a, 1e-4)`; zero RGB where `a < 0.003`.
4. **Composite pass** to screen: sample newest target, discard alpha < 0.003, output with
   `colorspace_fragment`; transparent material, `depthTest/Write=false`, Canvas `pointer-events:none`.
5. Swap `prev = next` each frame; full quad overwrites every pixel; clear both targets once on mount.

Pointer: compute UV/s speed in pointermove, clamp ~1.4; `uStamp` target `clamp(speed·14, 0, 1)·inside`;
bleed speed to zero after > 85 ms rest. Smooth position at k≈22, `uStamp` at k≈18. Uniforms: `uPrev`, `uImage`, `uPointer`, `uSize`, `uDecay`, `uStamp`.

```glsl
// Sim fragment core
vec4 prev = texture2D(uPrev, clamp(uPointer + mat2(ca,-sa,sa,ca) * (vUv - uPointer) * 0.988, 0.001, 0.999));
float prevA = prev.a * uDecay;
vec2 q = (vUv - uPointer) / uSize + 0.5;
vec2 e = smoothstep(vec2(0.0), vec2(0.07), q) * (1.0 - smoothstep(vec2(0.93), vec2(1.0), q));
float mask = e.x * e.y * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0) * uStamp;
vec3 img = texture2D(uImage, clamp(q, 0.002, 0.998)).rgb;
float a = max(prevA, mask);
gl_FragColor = vec4((prev.rgb * prevA * (1.0 - mask) + img * mask) / max(a, 1e-4) * step(0.003, a), a);
```

**Integration.** Fixed Canvas overlay (`pointer-events:none`, high z-index) above a real DOM list;
`useTexture(url)` with sRGB tag. Hide on `(hover: none)`, reduced motion, Save-Data; pause offscreen.
Swap the image uniform/texture on row hover/focus rather than remounting.

**Cost.** Medium: two 480×270 FBO passes + full-size transparent composite. Never size sim FBOs to the viewport.

**Fallback.** Touch/reduced motion: don't mount; the list keeps inline thumbnails or a static preview
on focus. No essential meaning lives in the trail.

**Pitfalls.** Aspect error (stretched stamps); stamping at rest (saturated blob); not clearing both
FBOs; letting R3F auto-render too (priority 1 takes over); not restoring mesh visibility; FBO
reallocation on resize.


## 5. Video texture plane with distortion

**Concept.** A muted looping clip mapped with CSS-cover math on a full-bleed shader plane; hover
refracts locally, scroll velocity adds a vertical wave and subtle fringe, then settles. Reference:
`assets/recipes/video-distortion-plane.tsx`.

**When it elevates vs cliché.** Elevates campaign films and manifestos when footage is graded to the
site palette and distortion is an accent (2–3% warp, ±0.002 fringe). Cliché when a showreel fights
copy, distortion muddies footage, or a 4K video kills mobile data. Never scroll-jack video.

**Math / uniforms.**
- `cover(uv, viewAspect, contentAspect)` per shared rules; `uVideoAspect` from
  `video.videoWidth / video.videoHeight` after metadata.
- Hover: `hoverFall = smoothstep(0.34, 0.0, |aUv − aMouse|)·uHover`;
  `warp += dir·hoverFall·0.032 + perp(dir)·hoverFall·0.010`.
- Noise: `(vec2(n1, n2) − 0.5)·0.030·uWarp·(0.28 + 0.72·hoverFall)`.
- Scroll: `warp.y += (n1 − 0.5)·0.060·|v|·sign(v) + v·0.018`; fringe
  `0.0012 + hoverFall·0.0038 + |v|·0.0026`.
- Sample R/G/B at `baseUv ± x fringe`; grade `mix(col, col·vec3(1.035,1.0,0.955) + uInk·0.015, uGrade)`;
  vignette; `colorspace_fragment`; then light grain.
- Scroll velocity JS: `(scrollY − lastY)/innerHeight/dt`, clamp ±1.5, zero after ~90 ms; smooth k≈8.
- Uniforms: `uVideo`, `uResolution`, `uTime`, `uMouse`, `uHover`, `uScrollVel`, `uVideoAspect`,
  `uWarp`, `uInk`, `uGrade`.

**Integration.** Drei `useVideoTexture(src, { muted:true, loop:true, playsInline:true, start:true, preload:'metadata' })`
sets `texture.colorSpace = gl.outputColorSpace`. Pause the actual `<video>` when inactive
(`video.pause()`), resume with `play().catch(...)` (iOS Low Power Mode may block autoplay). Mount near
viewport only, unmount when far, keep poster underneath. DOM owns headline/copy/CTA.

**Cost.** Medium: hardware decode + 3 taps + 2 noise calls + cover math. 1080p, 6–8 Mbps H.264
faststart, 6–10 s loop; ≤ 1.5 MB mobile (720p or poster).

**Fallback.** Reduced motion: no autoplay, poster + play button. Save-Data/2G: poster. No-WebGL:
`<video controls poster>` or poster with play affordance. Touch: no hover warp; scroll accent only.

**Pitfalls.** iOS autoplay requires `muted` + `playsInline`; Drei's `start` toggle doesn't pause an
already-playing element; CORS taint; scroll listener/timer leaks; `100vh` URL-bar jumps (use
`svh`/`dvh`); `videoWidth` 0 before metadata; not pausing on hidden tabs.


## 6. Scroll image sequence / canvas

**Concept.** For product spins or frame-by-frame film effects, pre-render 24–48 frames and scrub them
on a 2D `<canvas>` (no WebGL): sticky canvas in a 250–350vh section with DOM chapters.

**When it elevates vs cliché.** Elevates a product spin, assembly sequence or hand-drawn motion piece
where precise scrubbing matters more than interactivity. Cliché as a generic spinning shoe on a dark
background, or a 5-screen pin with no story. Use video when bytes matter more than scrub precision.

**Math / algorithm.**
- `progress = clamp(−sectionRect.top / (sectionHeight − innerHeight), 0, 1)`;
  `idx = round(progress·(N−1))`.
- Sticky wrapper `position: sticky; top: 0; height: 100svh` inside a section of `N·screens`.
- Backing store `canvas.width = round(cssW·min(DPR, 2)); canvas.height = round(cssH·dpr)`; resize only
  when CSS box or DPR changes.
- `drawCover(ctx, img)`: `scale = max(cw/iw, ch/ih)`, crop centred,
  `ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)`.
- Repaint only when `idx !== lastIdx` or size changed; compute inside a rAF-throttled scroll handler,
  observe canvas with `ResizeObserver`.
- Preload with `new Image()`, `decoding='async'`, first frame `fetchPriority='high'`, rest `'low'`;
  release with `img.src = ''` on unmount; show load % in DOM.

```ts
const paint = () => {
  rafId = 0
  const rect = section.getBoundingClientRect()
  const p = reduced ? 0 : Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)))
  const idx = Math.round(p * (frames.length - 1))
  if (idx === lastIdx) return
  lastIdx = idx
  const img = images.current[idx] ?? images.current.find(Boolean)
  if (img && ctx) drawCover(ctx, img, img.naturalWidth, img.naturalHeight, canvas.width, canvas.height)
}
```

**Integration.** Client component with refs; reduced motion pins frame 0; frame 0 poster in HTML or
first paint; DOM captions/step list; canvas has `role="img"` + `aria-label` plus nearby text (or is
decorative with copy beside it). `screens` 2.5–3; release listeners/rAF on unmount; guard StrictMode.

**Cost.** Low GPU, medium network/CPU: 36 frames at 1280 px AVIF q≈55–70 ≈ 2–3.5 MB; decode memory can
spike on phones — use 720p/960 px and 24 frames on mobile. Under ~1 MB total, switch to a video loop.

**Fallback.** Reduced motion: frame 0. Slow network/Save-Data: poster + loading state, skip or offer
opt-in. No JS: static figure in the section. Touch scroll scrubs natively; don't preventDefault.

**Pitfalls.** 4K frames; painting on every scroll event without rAF; resizing canvas every paint
(clears/stalls); drawing before decode (blank frames); pinning too long; payload hidden from budget;
missing semantic content beyond frames.

## Shared preflight

- [ ] One Canvas per media region (or Drei `View`); textures sRGB, masks `NoColorSpace`; crop checked at 390/768/1440 px + ultrawide.
- [ ] Passive handlers, pointer capture for drag, no vertical scroll block, cleanup of
      listeners/observers/FBOs/rAF; idle path cheap, hover/wake gated, DPR clamped, offscreen pause.
- [ ] Reduced motion and no-WebGL keep every image, link and caption reachable in DOM; captions/CTAs
      not covered by canvas; contrast passes AA over the busiest frame.
