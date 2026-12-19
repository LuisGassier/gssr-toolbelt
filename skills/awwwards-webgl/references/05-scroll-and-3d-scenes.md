# Scroll and 3D Scenes: Timelines, Type, DOM Sync, Products, Terrain

## Contents

- 1. Scroll-driven camera / scene timeline (GSAP ScrollTrigger)
- 2. Kinetic 3D type
- 3. Media planes and DOM overlays
- 4. DOM sync: Drei View vs ScrollControls vs single Canvas + DOM
- 5. Product stage / turntable
- 6. Scroll noise displacement: terrain, waves, ribbons
- 7. Common pitfalls across scroll scenes

Scroll-driven 3D fails when scene and DOM run on two timelines that drift apart, or when scroll
hijacking turns a three-second story into a five-screen hostage situation. Use **one scroll driver**,
write progress to refs, derive camera/scene/DOM state from that single number, and keep native scroll.

Core contract:

```ts
type Progress = { current: { p: number; velocity?: number } } // p 0..1 across the pinned section
```

- One driver (GSAP ScrollTrigger, Drei `ScrollControls`, Motion `useScroll`, or own rAF-throttled
  math) owns the scroll range and writes `p`.
- `useFrame` only reads `p`, damped if the driver is raw: `pSmooth += (p − pSmooth)·(1 − exp(−6·dt))`.
- DOM overlays read `p` via CSS custom properties or small IntersectionObserver states — never React
  state at scroll rate.
- Cleanup on unmount: kill triggers/tweens, disconnect observers, remove listeners, restore styles.
- One pinned arc per page, 200–400vh for a chapter (not 800vh). Reduced motion skips pinning and
  renders the static composition.
- Recipes: `assets/recipes/scroll-scene.tsx`, `curved-gallery.tsx`, `dom-sync-view.tsx`,
  `product-turntable.tsx`.

## 1. Scroll-driven camera / scene timeline (GSAP ScrollTrigger)
**Concept.** A 300–400vh section pins a 100vh viewport while the camera pushes through a compact scene:
a 3D title drifts/rotates, media planes move at different depths, fog swallows the far plane, DOM copy
stays fixed and legible.

**Elevates vs cliché.** Elevates brand/studio stories where depth and tempo carry the narrative
(launch, process, manifesto). Cliché when the camera moves for no reason, everything rotates, or
scroll is hijacked. The path needs a clear start, mid beat and end frame that hands off.

**Driver pattern** (GSAP 3.15 + `@gsap/react` 2.1.2, both free for commercial use since 3.13).
Register plugins once in a client module; `useGSAP` wraps `gsap.context()` and auto-reverts triggers.

```tsx
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
gsap.registerPlugin(useGSAP, ScrollTrigger)

function ScrollDriver({ triggerRef, timeline }: { triggerRef: React.RefObject<HTMLElement | null>; timeline: { current: { p: number } } }) {
  useGSAP(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const tween = gsap.to(timeline.current, {
      p: 1, ease: 'none',
      scrollTrigger: { trigger, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true },
    })
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh()) // once, after fonts/layout settle
    return () => { cancelAnimationFrame(raf); tween.scrollTrigger?.kill(); tween.kill() }
  }, { dependencies: [triggerRef, timeline] })
  return null
}
```

- `scrub: 0.6–0.8` for story pacing; `0.2–0.4` for tighter scrubbing. Never call
  `ScrollTrigger.refresh()` inside scroll callbacks.
- `invalidateOnRefresh: true` recomputes start/end after resize. Refresh once after lazy assets mount.
- Don't tween the same Three property with GSAP and R3F; GSAP only writes `p`, `useFrame` maps `p`.

**Camera rig** — scalar arguments, no per-frame allocations:

```tsx
function CameraRig({ timeline }: { timeline: { current: { p: number } } }) {
  const camera = useThree((s) => s.camera)
  useFrame(() => {
    const p = timeline.current.p
    camera.position.set(Math.sin(p * Math.PI) * 0.65, 0.55 - p * 0.95, 7.4 - p * 4.2)
    camera.lookAt(0, 0.15 - p * 0.45, -p * 1.5)
  })
  return null
}
```

- Per object: `k = smoothstep(clamp((p − a)/(b − a), 0, 1))`; mix authored positions/rotations/scales.
  Overlap ranges (0–0.7, 0.15–0.9, 0.3–1.0) so elements flow; keep FOV 30–45° for product/type.
- For `aspect < 1` (mobile), frame vertically or pull the camera back; don't crop the title.
- Raw scroll alternative: rAF-throttled scroll/resize listener computes
  `p = clamp(−rect.top / (rect.height − innerHeight), 0, 1)` into a ref; damp in `useFrame`.
- **Drei ScrollControls** (full-page immersive only): `<ScrollControls pages={4} damping={0.2} maxSpeed={0.6}>`
  with `<Scene/>`, `<Scroll>` for 3D, `<Scroll html>` for DOM. Inside the canvas `const data = useScroll()`
  gives damped `offset`, `delta`, and `data.range(start, length, margin)`, `data.curve(...)`,
  `data.visible(...)`. It owns the scroll container, so don't combine it with normal page sections
  or ScrollTrigger on the same region. Use ScrollTrigger for embedded sections in a standard site.

**Fallback.** Reduced motion: remove pin; stack chapters as normal sections with stills and full copy.
No-WebGL: same. Mobile: DPR 1, fewer planes, shorter pin, `scrub 0.4`, `svh`/`dvh` heights, refresh on
orientation change only. Context loss/error: unmount canvas, keep section heights with poster stills.

**Pitfalls.** Orphaned triggers on route change; trigger created before ref has layout; nested pins;
animating the same property twice; per-frame `setState`/allocations; collapsed section height when
Canvas unmounts (set heights in CSS independent of WebGL); `ScrollTrigger.refresh()` loops.

Recipe: `assets/recipes/scroll-scene.tsx`.

## 2. Kinetic 3D type

| Technique | What it is | Use for | Cost / caveats |
| --- | --- | --- | --- |
| Drei `<Text>` (troika) | SDF text, crisp at any scale, wraps/aligns; `.woff`/`.ttf` | Supporting lines, labels, kinetic marquees | Cheap; pass `characters`; SDF can look soft at extreme scale |
| Drei `<Text3D>` | Extruded `TextGeometry` from typeface JSON | One hero word/logo with real depth and bevels | Geometry + compile on mount; `curveSegments ≤ 10`, `bevelSegments ≤ 3`; never remount per render |
| Shader mask text | Glyph mask texture warped per pixel | Liquid/kinetic distortion, RGB fringe, pointer repel | Cheap per pixel; 2× mask; license font for texture use |

**Elevates vs cliché.** Type is the signature moment for type-led brands, events, music and studios.
Extruded metal type with art-directed strip reflections and slow pointer tilt elevates. Cliché:
default rounded sans extruded in rainbow chrome auto-spinning; SDF text floating over random
particles with no layout; glyphs warping until illegible. One hero word; everything else is DOM type.

**Text3D skeleton.**

```tsx
<Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.18}>
  <group ref={tiltRef} rotation={[0.05, -0.18, 0]}>
    <Center>
      <Text3D font="/fonts/display-bold.json" size={0.96} height={0.34}
        curveSegments={10} bevelEnabled bevelThickness={0.035} bevelSize={0.022} bevelSegments={3} letterSpacing={-0.035}>
        AURA
        <meshPhysicalMaterial color="#e9e2d4" metalness={1} roughness={0.17} clearcoat={1} envMapIntensity={1.1} />
      </Text3D>
    </Center>
  </group>
</Float>
```

- Pointer tilt in `useFrame`: `rot.x = damp(rot.x, −pointer.y·0.20, 4, dt)`,
  `rot.y = damp(rot.y, pointer.x·0.42, 4, dt)`; add `sin(t·0.35)·0.015` z-roll.
- Light with an `Environment` of 3–4 `Lightformer` strip/warm/cool/bounce emitters, `frames={1}`,
  `resolution={128–256}`. Don't download a multi-MB HDRI for one word.
- Scroll: rotate the title group 15–25° and drift 0.3–0.8 world units; don't spin 360° unless the word
  stays legible throughout.

**Troika `<Text>` skeleton.**

```tsx
<Text font="/fonts/Display-SemiBold.woff" fontSize={0.74} letterSpacing={-0.045} lineHeight={0.92}
  anchorX="left" anchorY="top" maxWidth={6.2} color="#f2ede2" characters="FORMFOLWSEING">
  {'FORM\nFOLLOWS\nFEELING'}
</Text>
```

Use SDF text for multi-line titles, stats, 3D labels and credits; it moves/scales/fades with the same
progress curve as media planes. Don't use it for tiny body copy — DOM text is sharper and accessible.

**Shader mask text (pointer repel + fringe).**

```glsl
float radius = smoothstep(0.36, 0.0, length(p - m)) * uHover;
float n1 = fbm3(vUv * aspect * 2.1 + vec2(uTime * 0.10, 0.0));
float n2 = fbm3(vUv * aspect * 4.3 - vec2(0.0, uTime * 0.08) + 5.2);
vec2 warp = vec2(n1 - 0.5, n2 - 0.5) * mix(0.007, 0.032, uHover);
warp += dir * radius * 0.060 + vec2(-dir.y, dir.x) * radius * 0.022;
float mC = texture2D(uMask, vUv + warp).r;
float mR = texture2D(uMask, vUv + warp + vec2(0.006, 0.0) * (0.35 + radius * 1.6)).r;
float mB = texture2D(uMask, vUv + warp - vec2(0.006, 0.0) * (0.35 + radius * 1.6)).r;
vec3 col = mix(uInk, uAccent, smoothstep(0.05, 0.95, vUv.x + (n1 - 0.5) * 0.25));
gl_FragColor = vec4(max(col, 0.0) + vec3(mR - mB, 0.0, mB - mR) * 0.28, smoothstep(0.30, 0.72, mC));
#include <colorspace_fragment>
```

Mask: single-channel white-on-black or alpha PNG at 2× display size, power-of-two ≤ 2048 px,
`NoColorSpace`, `generateMipmaps=false`, Linear, ClampToEdge. Keep the DOM `<h1>` real; if the mask
carries the visible wordmark, add an equivalent DOM heading and a poster fallback.

**Fallback.** Reduced motion: static pose, no warp/repel/tilt. Mobile: Text3D `curveSegments 6`, SDF,
or mask. No-WebGL: big DOM headline + static render. Never make critical copy WebGL-only (SEO/a11y).

**Pitfalls.** Font licence for geometry/masks; Text3D remount per render; huge `characters`; late
glyph atlas (Suspense + poster/DOM); mipmapped mask blurring edges; colour tokens not linear; 3D text
as the only `<h1>`.

## 3. Media planes and DOM overlays

Most "3D scenes" are framed images floating at depths with a camera move and a 3D title — cheaper
and more art-directable than a full environment, and campaign assets lead.

- Portrait planes (e.g. 1.28×1.64 world units) with a thin backing frame (z = −0.012) read as printed
  objects. Use `meshBasicMaterial map={texture} toneMapped={false}` for exact asset colours; PBR only
  if media should feel physical. Tag colour textures sRGB; pre-crop or cover in shader.
- Place planes in 3 depth layers (near, mid, far); drive each with its own progress window and drift
  in x/y/z plus small rotation (0.05–0.35 rad), so they enter sequentially and end overlapped
  elegantly, never piled up.
- `<fog attach="fog" args={[bg, near, far]} />` separates layers and hides pop-in at the far plane;
  keep background colour identical to the DOM section background so Canvas feels borderless.
- DOM overlay container `pointer-events:none`; interactive links/buttons get `pointer-events:auto`.
  Visually hidden heading when 3D title is the visible hero; otherwise a visible distinct headline.
  Scrim where type crosses bright media.

## 4. DOM sync: Drei View vs ScrollControls vs single Canvas + DOM

| Approach | How it works | Choose when | Constraints |
| --- | --- | --- | --- |
| **Drei `<View>` + `<View.Port>`** | DOM boxes tracked; one fixed Canvas renders each view via `gl.scissor`; each View owns camera/lights/object | 3D sprinkled into cards/sections of a normal scrolling page | Sequential view passes per frame; N ≤ 6–8; one camera per view; no heavy env map per View |
| **Drei `<ScrollControls>` + `<Scroll html>`** | Canvas creates the scroll container; `<Scroll>` children move in 3D, DOM in `<Scroll html>` uses same offset | Full-page immersive launch/story owned by Canvas | Don't mix with ScrollTrigger on same scroll container; awkward for multi-route sites |
| **Single fixed Canvas + DOM overlay** | Canvas `fixed; inset:0; pointer-events:none; z-index` behind/above DOM; scroll progress drives scene; DOM scrolls normally | One persistent atmosphere/hero scene across a page | Scene must stay composed behind every section it passes under |

**View skeleton.** Canvas sits above opaque card backgrounds; text/links/focus rings remain real DOM.

```tsx
<main ref={root} className="relative ...">
  <article className="relative overflow-hidden rounded-2xl bg-[#0c1114] p-4">
    <div className="relative h-[42vh] w-full overflow-hidden rounded-xl bg-[#070a0c]">
      <View className="absolute inset-0">
        <PerspectiveCamera makeDefault position={[0, 0, 3.9]} fov={32} />
        <ambientLight intensity={0.5} /><directionalLight position={[3, 4, 5]} intensity={3.2} color="#ffe0c2" />
        <Artifact />
      </View>
    </div>
    <h2>Soft Machine</h2><a href="/work/soft-machine">View case</a>
  </article>
  <Canvas eventSource={root} style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 10 }} aria-hidden="true">
    <View.Port />
  </Canvas>
</main>
```

- `eventSource={root}` connects R3F pointer events to the page root so overlays don't break them.
- `frames={1}` stops per-frame bounding-rect measurement only for regions that never move/resize while
  mounted; scrolling cards need default re-tracking. Views are transparent; never give them a CSS
  background. Mobile/reduced motion: replace View content with poster `<img>` (same art).

Recipe: `assets/recipes/dom-sync-view.tsx`.

## 5. Product stage / turntable

**Concept.** A real GLB product on a dark satin disc, lit by a baked Lightformer studio, rotated by
scroll (≈ 200° yaw over 300vh pinned) with pointer tilt; specs, name and CTA are DOM. Recipe:
`assets/recipes/product-turntable.tsx`.

**Asset pipeline.**
1. Clean GLB: join static meshes by material, remove hidden geometry, decimate to silhouette
   (40k–150k tris typical hero). Optimise with glTF-Transform: Meshopt/Draco geometry + KTX2/Basis
   textures (1K typical, 2K only hero close-up). Target ≤ 2 MB GLB (≤ 1 MB ideal).
2. Self-host decoders: `/public/draco/` and `/public/basis/`; no third-party CDN; check CSP/caching.
   `KTX2Loader.detectSupport(gl)` must run before loading; KTX2 uses workers (cap 2 on low-end).
3. `gltfjsx` can generate a typed component for named nodes; for quick starts use `<primitive object={gltf.scene} />`.

```tsx
const ktx2 = new KTX2Loader().setTranscoderPath('/basis/')
const gltf = useGLTF('/models/vessel.glb', '/draco/', true, (loader) => {
  loader.setKTX2Loader(ktx2.detectSupport(gl))
})
// useGLTF(path, useDraco, useMeshOpt = true, extendLoader); preload with useGLTF.preload(url, '/draco/', true)
```

- Wrap `<Center>` around the model so unknown export origins don't shift framing. Error boundary +
  poster for missing GLB/WASM. Show `useProgress()` loading bar in DOM with polite announcement.
- Material tweaks once after load (`useEffect`): anisotropy 4–8, envMapIntensity, sRGB colour maps.
  Never traverse/mutate materials per frame.
- Scroll rotation: `useGSAP` ScrollTrigger on the section writes `p`; `useFrame` computes
  `yaw = base + p·π·1.1 + pointer.x·0.22`, `pitch = 0.08 − pointer.y·0.12`, damped with
  `THREE.MathUtils.damp(rot, target, 3.4, dt)`; camera z `5.0 − 0.55p`. Remove pointer terms on
  touch/reduced motion. No idle auto-spin: the user controls rotation.

**Cost.** Medium–high: triangles + PBR + env; KTX2 workers/WASM. Low power: DPR 1, lower-fidelity or
stills, fewer workers, no tilt. **Reduced motion/No-WebGL:** 2–4 high-quality still angles with CSS
transitions or a 24-frame canvas sequence; never a blank stage. **A11y:** specs, price, CTA in DOM;
canvas `aria-hidden`; any info revealed by rotation exists as text. **Pitfalls:** unoptimised 30 MB
GLB; 404 decoder paths; KTX2 before `detectSupport`; wrong texture colour space; ScrollTrigger measured
before layout settles; cache/loader retained after route leave; DOM controls under fixed canvas.

## 6. Scroll noise displacement: terrain, waves, ribbons

**Concept.** A ridged-fbm surface displaced in the vertex shader (terrain, tidal ground, sand, audio
surface, ribbon field). Scroll raises amplitude, slides the field forward and lifts the camera —
"walking into" a dark landscape. Implement from this spec.

- Geometry: plane 12×7 units, 160×96 segments desktop / 96×56 low power, rotated `[-π/2, 0, 0]`
  (local `z` becomes world up; `uv.y` runs away from camera). `frustumCulled={false}` if displaced
  beyond bounds.
- Height: `q = vec2(uv.x·4.6, uv.y·2.8 − 1.25·scroll)`; `w1 = fbm3(q + drift)`;
  `w2 = fbm3(2.15q + drift2)`; `ridge = 1 − |2w2 − 1|`;
  `h = ((w1−0.5)·0.95 + (ridge−0.52)·0.42 + 0.075·sin(q.x·1.15 + q.y·1.6 + 1.6t))·uAmp·(0.78 + 0.42p)`.
- Normals from UV finite differences: `hx = terrain(uv + (e,0)) − h`, `hy = terrain(uv + (0,e)) − h`,
  `n = normalize(vec3(−hx/(W·e), −hy/(H·e), 1.0))`, `vNormalV = normalize(normalMatrix·n)`.
  Re-evaluating terrain 3× per vertex is fine at this vertex count; reduce octaves, not segments.
- Fragment: `diff = clamp(dot(n, normalize(vec3(0.25,0.82,0.48))), 0, 1)`; ramp
  `uDeep→uBody→uCrest`; contour `1 − smoothstep(0.0, 0.055, abs(fract(vH·2.0 + 0.5) − 0.5))` mixed
  with `uLine` at 0.16–0.38; far-edge fade `mix(col, uDeep, smoothstep(0.70, 1.0, uv.y))`; dither
  after `colorspace_fragment`.
- Uniforms: `uTime`, `uScroll`, `uAmp`, `uPlane` (vec2 W,H), `uPointer`, `uDeep`, `uBody`, `uCrest`,
  `uLine`.

```glsl
float terrain(vec2 uv) {
  float t = uTime * 0.24;
  vec2 q = vec2(uv.x * 4.6, uv.y * 2.8 - uScroll * 1.25);
  float w1 = fbm3(q + vec2(t * 0.35, -t * 0.22));
  float w2 = fbm3(q * 2.15 + vec2(-t * 0.25, t * 0.32) + 4.7);
  float ridge = 1.0 - abs(2.0 * w2 - 1.0);
  return (w1 - 0.5) * 0.95 + (ridge - 0.52) * 0.42 + sin(q.x * 1.15 + q.y * 1.6 + t * 1.6) * 0.075;
}
```

- Integration: sticky Canvas in a 260vh section; rAF-throttled scroll listener → ref; damp scroll in
  `useFrame`; camera `y 2.65→3.1`, `z 5.35→4.45`, `camera.lookAt(...)`; DOM heading/footer overlay
  `pointer-events:none` so `state.pointer` updates. Low power: fewer segments, DPR 1. Reduced motion:
  render at `p = 0`, `frameloop="never"` after one frame or poster.
- Ribbon variant: plane 12×0.2, 512×1 segments; displace height (`z`) and lateral sway (`x`), fade
  alpha at ends; 2–4 ribbons with different phase/speed, subtle. Same wave function, fewer verts.
- Pitfalls: too few segments (jagged silhouette) or too many (vertex cost); wrong plane orientation;
  wrong normal scale (flat/blown lighting); rebuilding geometry per frame; overlay intercepting
  pointer; `uv.y` fade direction; missing `dt` clamp.

## 7. Common pitfalls across scroll scenes

- **Two owners, one property.** ScrollTrigger + `useFrame` + GSAP all animating camera/scene → pick
  one owner per transform; everything else derives from `p`.
- **React state on scroll.** `setState(self.progress)` re-renders DOM + canvas tree. Write refs /
  uniforms; toggle only low-frequency states (mounted, active chapter).
- **Pinning too much.** One pinned arc per page (≤ 4 screens). If the story fits in 200vh, use 200vh.
- **Fragile triggers.** `invalidateOnRefresh`; refresh once after fonts/images; use `gsap.matchMedia()`
  for desktop-only pins and mobile stacked layouts.
- **Mobile URL-bar jumps.** Use `100svh`/`100dvh` for pinned wrappers; don't refresh triggers on every
  browser-chrome resize; test scroll up/down on iOS Safari and Android Chrome.
- **Accessibility.** DOM order tells the story even if the scene fails; headings/links in DOM; focus
  never trapped; native scrolling preserved; reduced motion static; touch targets ≥ 44 px; no info
  visible only while pinned.
- **Poster honesty.** Every scroll scene has a composed fallback layout from the brief — not a dark
  rectangle with a spinner.
