# Signature Scene Blueprints

## Contents

- 1. Atmospheres — mesh gradient / aurora
- 2. Liquid object hero — glass / chrome / raymarch orb
- 3. Editorial distortion gallery
- 4. Scroll story stage
- 5. Kinetic type 3D
- 6. Curved / draggable gallery
- 7. Fluid / ink bloom
- 8. Product stage / turntable
- Optional variant — Orbital data / globe
- Selection and restraint

Pick **one** blueprint as the page's signature WebGL moment. Each spec gives concept/layout, DOM
overlay, motion, palette/material, budget, implementation skeleton, fallback and recipe references.
Adapt palette, type and material to the art-direction brief; never ship one unchanged. All blueprints
assume the host pattern in `01-stack-and-setup.md` and fallbacks in `07-performance-and-fallbacks.md`
(poster + real DOM + `assets/recipes/canvas-host.tsx`).

| # | Blueprint | Best for | Cost | Recipes |
| --- | --- | --- | --- | --- |
| 1 | Atmospheres — mesh gradient / aurora | Mood/colour brands, agencies, events, AI tools | Low | `hero-aurora.tsx` |
| 2 | Liquid object hero — glass / chrome / raymarch orb | Product launches, luxury tech, music tools | Med–High | `glass-orb.tsx`, `post-effects.tsx` |
| 3 | Editorial distortion gallery | Portfolios, fashion, culture, case studies | Low–Med | `hover-distortion.tsx`, `dom-sync-view.tsx` |
| 4 | Scroll story stage | Launch narratives, explainers, studio stories | Med | `scroll-scene.tsx`, `video-distortion-plane.tsx` |
| 5 | Kinetic type 3D | Type-led brands, events, music, studios | Med | `hero-aurora.tsx`, `scroll-scene.tsx` |
| 6 | Curved / draggable gallery | Portfolios, lookbooks, film catalogs | Med | `curved-gallery.tsx` |
| 7 | Fluid / ink bloom | Experimental culture, beauty, manifestos | Med–High | `hero-aurora.tsx` |
| 8 | Product stage / turntable | E-commerce hero, hardware launch, configurator | Med–High | `product-turntable.tsx`, `glass-orb.tsx` |

## 1. Atmospheres — mesh gradient / aurora
**Concept → layout.** Brand-owned atmosphere: ink night with an ember/petrol aurora, or pale paper
with slow ink bloom. Full-bleed 100svh hero; type in the quiet third (left/bottom) with scrim only
where needed; brightest ribbon passes around type breaks, never under body copy. Meta row anchors grid.
**DOM overlay.** Real nav, `<h1>` + one-sentence value prop, two CTAs, bottom meta/scroll cue. Canvas
`aria-hidden`, `pointer-events:none`, pointer on `window`. If shader text is the visible hero, keep an
equivalent DOM heading and a poster with the same words.
**Motion.** Ribbon drift 15–30 s (`uTime` 0.05–0.12); pointer light damped `1 − exp(−5.5·dt)`, glow
fades on leave. Poster → canvas crossfade ~700 ms after first frame. Optional 5–10% scroll parallax.
**Palette / material.** Ink `#070B0D`, deep `#0E3A45`, ember `#DE6A3C`, cream `#F4D3A2`; accent
≤ 15% of pixels, one warm light source, no purple/cyan default gel. Grain 2–4% + dither after encode.
**Budget.** 1 draw call, ~5–7 fbm calls/px, no textures; DPR `[1, 1.5]` (lowPower 1, 3–4 octaves);
no post. Silk variant: domain warp + anisotropic stretch (`03-backgrounds-and-heroes.md` §2).

```glsl
float fold = fbm(vec2(p.x * 1.6 + t * 0.4, p.y * 0.9 - t * 0.7) + 2.7);
float centre = 0.12 + 0.16 * sin(p.x * 2.3 - t * 2.0) + 0.26 * (fold - 0.5);
float energy = smoothstep(0.30, 0.0, abs(p.y - centre)) * (0.38 + 0.72 * rays);
```

**Fallback.** Poster from the same still; reduced motion/Save-Data poster + opt-in button; error/context
loss poster + retry; mobile keeps DOM h1 visible over poster/gradient.
**Avoid.** Rainbow mesh gradients, beat pulsing, hard spotlight cursor, centre-brightest frame behind copy.

## 2. Liquid object hero — glass / chrome / raymarch orb
**Concept → layout.** One object carries the brand: glass orb refracting ember/teal arcs, chrome orb
catching strip lights, or raymarched SDF orb. 12-col split: object right 55–60% desktop / upper 45–50%
mobile; headline + value prop lower-left; overlap ≤ 1–2 characters, type in front.
**DOM overlay.** Nav, eyebrow, `<h1>`, paragraph, primary + secondary CTA, specs/price if product, scroll
cue. Canvas `aria-hidden`; copy stays out of the refracting centre. Ink background on both DOM and Canvas.
**Motion.** Idle float ±0.06–0.08 units at speed 1.1; slow self-rotation 0.08–0.12 rad/s only if legible.
Pointer tilt ±0.2–0.42 rad yaw, ±0.12–0.24 pitch, damping 3–4/s. Optional scroll: camera z +10–15%,
object yaw ≤ 90° over 300vh. No auto-orbit.
**Palette / material.** Ink `#070A0C–#0B1114`, chrome/dark glass, ember `#E06A3B`, teal `#155B60–#3EA8A3`,
cream `#F4EFE6`. Light rig: warm softbox, cool strip, ember bounce, white kicker; no rainbow HDRI.
**Budget.** 1 sphere 96×96, `MeshTransmissionMaterial samples 6`, `resolution 512`, no backside; 3–4
basic props; env `resolution=256`, `frames=1`; post desktop Bloom + ToneMapping (+ optional Vignette).

```tsx
<MeshTransmissionMaterial samples={6} resolution={512} thickness={1.15} roughness={0.06} ior={1.46}
  chromaticAberration={0.045} anisotropicBlur={0.08} distortion={0.22} temporalDistortion={0.04} backside={false} />
// lowPower: <meshPhysicalMaterial color="#0d3036" roughness={0.07} clearcoat={1} envMapIntensity={1.8} />
```

**Implementation.** Props at z ≈ −1.6: ember arc left-top, teal arc lower-right, cream disc top-center,
fine rule. Pointer rig → `<Float>` → orb. HDR core `new THREE.Color(5.5, 1.5, 0.45)` + `toneMapped={false}`
only when Bloom earns it. Chrome/raymarch variant: one fullscreen orb, 32–64 steps, no extra scene pass.
**Fallback.** lowPower physical orb; reduced motion still; error/no-WebGL poster; mobile object above
copy; Save-Data poster. Glass is the first simplification on low-end devices.
**Avoid.** Glass with nothing behind it, two transmissive objects, default HDRI, max bloom + heavy CA,
copy over refraction. Recipes: `assets/recipes/glass-orb.tsx`, `post-effects.tsx`.

## 3. Editorial distortion gallery
**Concept → layout.** Text-first work index: real DOM project rows/links, living image preview. Left
sticky heading + filters; right list of 6–10 rows (index, title, category, year). Fixed preview frame
(~28–34vw) follows cursor or pins left, swapping on row hover/focus. Mobile: inline thumbnail per row.
**DOM overlay.** Rows are `<a href>` with hover underline/offset and visible focus rings. Preview Canvas
`position:fixed; pointer-events:none`, `aria-hidden`; text never covered. Reduced motion/no-WebGL use
inline images or a static preview.
**Motion.** Preview position damped k≈10–12, clamped offset; row hover/focus cross-fades 150–250 ms and
enables lens (2–5% warp, RGB shift inside 0.36 radius, hover damp k≈9). Click: 700 ms shader wipe into
case study (≤ 900 ms). Optional image trail only on fine-pointer desktop. Rows reveal via CSS rise.
**Palette / material.** Paper/ink editorial (`#F2EFE8`, `#111111`) or ink + cream; project photography
carries colour; accent only for underline/focus ring and seam light; grain 2% shared with images.
**Budget.** DOM rows free; Canvas = 1–2 textured planes (preview + optional 480×270 trail FBO); 1–4
taps + 2-octave hover noise; no post; lazy-mount preview Canvas when list approaches viewport.

```glsl
vec2 dir = (p - m) / max(length(p - m), 1e-4);
float fall = smoothstep(0.36, 0.0, length(p - m)); fall *= fall;
vec2 warp = (dir * fall + vec2(-dir.y, dir.x) * (vnoise(vUv * 5.0 + uTime * 0.2) - 0.5) * 0.5) * 0.055 * vHover;
```

**Implementation.** Reuse `HoverImage` (cover uniform, sRGB texture, `e.uv` ref, damped hover/position).
Trail = ping-pong FBO (`04-image-media-effects.md` §4). Click wipe = GSAP timeline → `progressRef`;
cross-route transitions need one persistent layout Canvas.
**Fallback.** Touch: inline thumbnails + CSS clip reveal, no trail. Reduced motion: static preview on
keyboard focus, opacity swap. Low power: CSS zoom only. No-WebGL: plain image list.
**Avoid.** Preview over titles, hover-only info, trail on touch, six canvases, neon on paper.
Recipes: `assets/recipes/hover-distortion.tsx`, `dom-sync-view.tsx` (inline 3D object variant).

## 4. Scroll story stage
**Concept → layout.** One pinned viewport for 3–4 screens: camera pushes through a 3D title and floating
planes, or a film-strip/video scrubs with scroll as DOM chapters change. Section 300–400vh, sticky
100vh, Canvas absolute. Meta bar above, chapter caption bottom-left, scroll cue bottom-right; normal DOM
sections resume after the pin (specs, story, CTA).
**DOM overlay.** Real chapter headings/copy switched via CSS opacity (same progress ref) or stacked DOM
with tiny state; CTA at end; nav. 3D title hero → sr-only `<h1>` + visible DOM chapter titles; chapters
stay readable when pinning is skipped. Canvas `aria-hidden`.
**Motion.** ScrollTrigger scrubs `{p}` (`scrub 0.6–0.8`, `invalidateOnRefresh: true`). Camera
`(sin(πp)·0.65, 0.55 − 0.95p, 7.4 − 4.2p)`, `lookAt(0, 0.15 − 0.45p, −1.5p)`. Per-object windows
0–0.7, 0.15–0.9, 0.3–1.0 with `smoothstep`; drift/rotate 3 planes + 1 SDF title; fog hides far plane.
**Palette / material.** Ink background/fog, cream type, 2 accents; media planes graded warm
highlights/teal shadows; thin frame lips `#1B2528`; one cream SDF title; grain 2–3%.
**Budget.** 5–8 draw calls, 3 textures 1024–1280 px, no post; DPR `[1, 1.5]`; pin ≤ 4 screens.
Film-strip variant: 24–36 frames ≤ 3.5 MB or 720–1080p video ≤ 1.5 MB mobile.

```tsx
const tween = gsap.to(timeline.current, { p: 1, ease: 'none', scrollTrigger: {
  trigger, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true } })
// cleanup: cancelAnimationFrame(raf); tween.scrollTrigger?.kill(); tween.kill()
```

**Implementation.** `useGSAP` inside Canvas child with `triggerRef` + `timeline`; refresh once after
fonts/images. Camera rig reads `timeline.current.p`. Planes: `useTexture`, sRGB tag, drift + small
rotation, backing frame at z −0.012. Overlay `pointer-events:none` except CTA. Mobile: 2 planes, DPR 1,
240vh pin, `svh/dvh` heights.
**Fallback.** Reduced motion: stacked chapters with stills + full copy (no pin). No-WebGL: same stacked
layout. Context loss/error: unmount Canvas, keep CSS heights, poster still per chapter. Save-Data: stills.
**Avoid.** Pins > 4 screens, motion without narrative beats, 3D title duplicating visible DOM h1,
orphaned ScrollTriggers. Recipes: `assets/recipes/scroll-scene.tsx`, `video-distortion-plane.tsx`.

## 5. Kinetic type 3D
**Concept → layout.** The wordmark is the sculpture: extruded metal/clay with strip-light reflections,
SDF type choreographed in space, or shader-warped mask type. Giant word centred or anchored left at
10–12vw over the atmosphere/field; eyebrow and bottom meta row. Mobile: 80–90vw, stacked, never cropped.
**DOM overlay.** Real `<h1>`: visible next to/below a different 3D word, or same word sr-only while the
poster visibly shows it. Nav, CTA, meta labels in DOM; Canvas `aria-hidden`.
**Motion.** Pointer tilt damped k≈4 (`rot.x = −py·0.20`, `rot.y = px·0.42`); idle z-roll
`sin(t·0.35)·0.015`; Float bob ≤ 0.18. Optional scroll exit: 15–25° yaw, 0.3–0.8 world drift. SDF
supporting lines stagger 60–100 ms on load. No full spins or pulsing.
**Palette / material.** One material story (chrome/pewter, matte clay, glass), ink background, one
accent. Light rig: warm key strip top-right, cool rim left, ember bounce below, white kicker; no rainbow
iridescence unless playful. Grain 2–3%.
**Budget.** Text3D: one mesh/material, env `128`, `frames=1`, `curveSegments ≤ 10`, `bevelSegments ≤ 3`;
SDF: 1–4 meshes, atlas once, `characters`; mask: 1 plane, 4 taps, 2 fbm. No post; optional desktop-only
Bloom/DoF. Fonts: WOFF2 for DOM, WOFF/TTF troika, JSON Text3D, PNG mask.

```tsx
<Text3D font="/fonts/display-bold.json" size={0.96} height={0.34} curveSegments={10} bevelSegments={3} bevelEnabled>
  AURA<meshPhysicalMaterial color="#e9e2d4" metalness={1} roughness={0.17} clearcoat={1} envMapIntensity={1.1} />
</Text3D>
```

**Implementation.** Env = `<Environment resolution={128} frames={1}>` with 4 Lightformers; never remount
Text3D per render (toggle `visible`). Mask: `NoColorSpace`, no mipmaps, Linear, ClampToEdge; warp amp
0.007 idle / 0.032 hover; repel radius 0.36; fringe ±0.006 x. Keep the word legible at rest.
**Fallback.** Reduced motion: static pose, no warp/tilt, poster. Mobile: Text3D `curveSegments 6`, SDF or
mask, DPR 1. No-WebGL: large DOM headline + static 3D render. Slow network: DOM headline + poster first.
**Avoid.** Text3D remounts, huge glyph sets, default rounded font in chrome, illegible mask warp,
WebGL-only `<h1>`. Technique code: `05-scroll-and-3d-scenes.md` §2; backdrop `hero-aurora.tsx`.

## 6. Curved / draggable gallery
**Concept → layout.** Projects on a virtual cylinder: drag horizontally with inertia, arrows step,
trackpad horizontal nudges, edges dissolve. Dark stage 60–70vh; 7 cards (1.45×1.85), spacing 1.83,
radius 4.4, camera fov 34 at z 5.4. Heading above, counter/label below, hint "Drag · ← →" bottom-centre.
**DOM overlay.** Section title/caption outside canvas; real project links in sr-only list or visible
grid; focusable "Open project" link; keyboard arrows when active. Overlay labels `pointer-events:none`;
Canvas `aria-hidden`.
**Motion.** Drag `target += dx·0.011`; `velocity = clamp(dWorld/dt, −9, 9)`; release inertia
`target += v·dt; v *= exp(−3dt)` (zero fling if rested > 90 ms); offset follows `1 − exp(−8dt)`.
`θ = wrap(i·SPACING + offset, TOTAL)/R`; position `(R·sinθ, 0, R·cosθ − R)`; rotation.y = θ; facing
scale `0.90 + 0.10·max(0, cosθ)`; edge fade 0.34→0.47·TOTAL, hide beyond. No auto-spin.
**Palette / material.** Stage `#080B0D`, lips `#1B2528`, cream labels; project photography carries
colour; one accent for hover/focus; fog = stage colour; grain 2% only if shared with hero.
**Budget.** 7 cards × 2 draw calls, 24×1 segments, 1 tap + tiny shader; DPR `[1, 1.5]`; textures 1024 px
(2K only centre); no post; preload first 3; COUNT 5–9 (30+ needs instancing/atlas).

```glsl
// vertex bend per card
float cx = (uv.x - 0.5) * 2.0;
p.z -= uBend * cx * cx;        // uBend ≈ 0.10
p.xy *= 0.90 + 0.10 * uFacing; // uFacing = max(0.0, cos(theta))
```

**Implementation.** Pointer listeners on `gl.domElement`, `setPointerCapture`, `touchAction='pan-y'`;
wheel only if `|deltaX| > |deltaY|·1.2` (passive, no preventDefault); scoped ArrowLeft/Right. Shared
ref `{offset,target,velocity,dragging}`. `wrap(v,T) = (((v + T/2) % T) + T) % T − T/2`.
**Fallback.** Touch drag works; 5 cards; DPR 1. Reduced motion: static 3-up grid (same links), no
inertia. No-WebGL: CSS horizontal `scroll-snap` gallery. Keyboard arrows + visible links.
**Avoid.** Vertical scroll hijack, missing pointer capture, edge pop, global arrow listener offscreen,
card/lip z-fighting (offset 0.011). Recipe: `assets/recipes/curved-gallery.tsx`.

## 7. Fluid / ink bloom
**Concept → layout.** Living ink surface: pointer motion drags colour through a deep field with marbling
striations and warm resting glow. 70–100vh interlude between chapters with lower-left scrim for a
two-line heading + paragraph + CTA, or a route-transition overlay with no copy. Never behind long body
copy; if splat-driven play is the product, budget a real FBO solver.
**DOM overlay.** Real `<h2>`, paragraph, CTA, micro-label ("Move your cursor through it"), section id.
Canvas `aria-hidden`, `pointer-events:none`; pointer on `window`; poster carries the same ink art.
**Motion.** Ambient drift slow (`t = uTime·0.11`); velocity wake stretches Gaussian along motion and
warps dye; resting pool glows; velocity bleeds out in ~80 ms. No auto splats/pulses. In-view intensity
ramp 0→1 over 600 ms; offscreen pauses. Transition use: 600–900 ms wipe across/away.
**Palette / material.** Deep `#041317`, mid `#125E63`, foam `#D6F0DE`, glow `#F0A05A`; one saturated
accent on deep field; foam only in thin crests (≤ 15% pixels); vignette + bottom ink bias; dither last.
**Budget.** Single-pass fake: ~14 noise samples/px → medium–high; DPR `[1, 1.25]` desktop, 1 lowPower.
Real solver: velocity 256–512 px, dye 512–1024 px, half-float FBOs, 2–6 Jacobi mobile / 20–40 desktop,
20+ passes/frame → high; mount in view, pause hidden, check float RT support.

```glsl
vec2 w = vec2(fbm3(q * 0.85 + vec2(t, -t * 0.6) + 3.1), fbm3(q * 0.85 + vec2(5.2 - t * 0.5, 1.3 + t) + 8.4));
vec2 q2 = q + (w - 0.5) * 1.45 + dir * wake * 0.62 - vel * pool * 0.12;
float dye = fbm4(q2 * 1.22 + vec2(-t * 0.7, t * 0.35) + wake * 0.55);
float striation = fbm3(vec2(q2.x * 3.1 + dye * 1.9, q2.y * 0.62 - t * 0.8));
```

**Implementation.** Velocity in UV/s clamped ±2, rest bleed after 80 ms; position k≈7, velocity k≈8;
`dt` clamp 1/30. Body `smoothstep(0.24, 0.86, dye·0.72 + striation·0.34)`; crest via
`pow(smoothstep(0.55, 0.95, striation + dye·0.22 + wake·0.16), 2.3)`; `colorspace_fragment` then dither.
Real solver order: splat → curl/vorticity → divergence → Jacobi pressure → gradient subtract → advect
velocity → advect dye → display; fixed FBO sizes; no readbacks.
**Fallback.** Mobile/low power: DPR 1 fake fluid or looping video; touch ambient drift only. Reduced
motion: poster + CSS grain, no autoplay. Save-Data: poster. No-WebGL: gradient/poster CTA band.
**Avoid.** Rainbow dye on black, permanent max-energy swirl, touch scrolling blocked, viewport-sized
HDR FBOs at DPR 2. Base + host: `assets/recipes/hero-aurora.tsx`; formulas: `03-backgrounds-and-heroes.md` §6.

## 8. Product stage / turntable
**Concept → layout.** Real product on a dark satin stage, rotated by scroll, lit by a strip-light
studio. Desktop: sticky 3D stage left 60% in a 300vh section, right column scrolls through name, story,
specs `<dl>`, edition, reserve CTA. Mobile: sticky stage top 46svh, specs below. Stage: satin disc
(radius 4.2), thin ring, ink fog, soft horizon.
**DOM overlay.** Name `<h1>`, price, story, materials, specs, variants, CTA, shipping microcopy, loading
bar (`useProgress`, polite). Canvas `aria-hidden`; CTA reachable before/after the pin; don't hide
commerce UI behind three viewports.
**Motion.** Scroll `p` 0→1 scrubs yaw −0.7 → +2.75 rad (~200°), camera z 5.0 → 4.45 with y easing down
0.2; pointer tilt ±0.22 yaw, ±0.12 pitch (fine pointer only), damped 3.4/s. No idle auto-spin. Loading
crossfades poster → first frame. Optional slow glass/iridescent detail in a specs card.
**Palette / material.** Ink `#070A0C`, warm neutral product, satin stage `#091013`, one glaze accent,
cream type. Studio: warm softbox, cool strip, ember bounce, white kicker; one transmissive material max;
grain 2% shared with product photography.
**Budget.** 40k–150k tris, ≤ 2 MB GLB (≤ 1 MB ideal), Meshopt/Draco + KTX2 1K (2K only close-up), env
cube 256 baked once, ≤ 15 product draw calls; DPR `[1, 1.5]` (1 lowPower); KTX2 workers ≤ 2 low power;
no post or Bloom low tier; pin ≤ 300vh.

```tsx
const ktx2 = new KTX2Loader().setTranscoderPath('/basis/')
const gltf = useGLTF('/models/vessel.glb', '/draco/', true, (loader) => {
  loader.setKTX2Loader(ktx2.detectSupport(gl))
})
```

**Implementation.** glTF-Transform `optimize` → self-host `/draco/` + `/basis/` → `useGLTF(...)` with
`extendLoader` → `<Center>` wrapper → `useGSAP` ScrollTrigger ref → `useFrame` damped yaw/pitch + camera.
`useProgress` outside Canvas, poster behind, error boundary for missing GLB/WASM; recheck texture sRGB.
Inline 3D chips elsewhere: Drei `<View>` (`assets/recipes/dom-sync-view.tsx`) with cheap lights.
**Fallback.** Reduced motion: 2–4 still angles with CSS scroll-snap/crossfade or 24-frame sequence; no
pin. Low power: DPR 1, lower-fidelity GLB or stills. Save-Data: 3 AVIF stills. No-WebGL/error: poster +
full specs + CTA. Mobile: GLB > 1.5 MB → prefer static renders.
**Avoid.** 30 MB GLB, 404 decoders, KTX2 before `detectSupport`, cached loader retained on route leave,
DOM controls under fixed canvas. Recipes: `assets/recipes/product-turntable.tsx`, `glass-orb.tsx`.

## Optional variant — Orbital data / globe

When the brand is a network, platform or global community, replace the orb in Blueprint 2 with a
Fibonacci dot globe: `y = 1 − 2(i+0.5)/N`, `radius = sqrt(1−y²)`, `theta = π(1+sqrt(5))·i`; one `Points`
draw call (8k desktop, 2–3k mobile), size by facing `dot(n, viewDir)`, accent colour for real nodes.
Orbit via scroll/pointer damping; node hover/focus mirrors a real DOM list item with a tooltip via Drei
`<Html>` or fixed panel. Arcs only if they encode real routes. Fallback: static SVG/map with the same
content as text. Cost medium; no composer required.

## Selection and restraint

- One blueprint per page; any second WebGL moment stays low-cost (grain, one hover distortion, one small
  View object) and shares palette, grain and lens.
- Decide the still frame and poster before coding; if the poster doesn't sell the concept, the blueprint
  isn't art-directed yet.
- Test the fallback path first (WebGL off, reduced motion, 390 px). If the page still looks finished,
  the blueprint is ready to build.
