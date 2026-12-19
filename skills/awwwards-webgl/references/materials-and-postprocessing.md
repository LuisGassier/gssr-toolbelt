# Materials and Post-Processing

## Contents

- 1. Glass and transmission
- 2. Iridescence and thin-film accents
- 3. Environment + Lightformer (procedural studio)
- 4. Instancing
- 5. EffectComposer setup and verified defaults
- 6. Effect-by-effect: taste, cost, values
- 7. Mobile tiers and adaptive DPR
- 8. Checklist

Materials and post effects are where "premium" is won or lost. One art-directed glass object with
explicit strip lights looks expensive; five glass torus knots with default HDRI and heavy bloom look
like a demo. Pick **one material story** (glass, chrome, satin ceramic, silk, ink, paper, halftone)
and **one lens story** (Bloom strength, grain, CA, vignette) and apply them consistently.

Asset recipes: `assets/recipes/glass-orb.tsx` (transmission + studio) and
`assets/recipes/post-effects.tsx` (composer stack + adaptive DPR).

---

## 1. Glass and transmission

**Drei `<MeshTransmissionMaterial>`** (10.7.9) is an enhanced physical material that renders the scene
into an extra buffer and refracts it with chromatic aberration, roughness blur and optional
backside handling. It supports `transmission`, `thickness`, `roughness`, `ior`, `chromaticAberration`,
`anisotropicBlur`, `distortion`, `distortionScale`, `temporalDistortion`, `samples` (default 6),
`resolution` (buffer size; default fullscreen), `backside` (extra pass), `transmissionSampler`, and
`buffer` (share a texture between materials).

**When it elevates vs cliché.** Elevates when the glass has something worth refracting: bold arcs,
colour fields, typography or product parts behind it that bend into a recognisable, brand-owned
image. Cliché: a clear glass torus knot in an empty dark scene; default studio reflections; rainbow
dispersion everywhere; multiple glass objects. Glass is a supporting or single hero material — never
the whole set.

**Scene composition for glass.**
- Place 2–4 high-contrast props behind the object at z = −1.5 to −2.5: saturated arcs/rings, a cream
  disc, a fine vertical rule, or a real typographic/photo texture. These create visible refraction.
- Put the object on a dark ink background (`#070A0C`–`#0B1114`), with a warm key light strip and a
  cool rim strip for highlights; add one warm bounce from the brand accent.
- Keep DOF and bloom away unless the still frame needs them; the refraction is already rich.

```tsx
<mesh>
  <sphereGeometry args={[1.08, lowPower ? 48 : 96, lowPower ? 48 : 96]} />
  {lowPower ? (
    <meshPhysicalMaterial color="#0d3036" roughness={0.07} metalness={0.15} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.8} />
  ) : (
    <MeshTransmissionMaterial
      samples={6} resolution={512} transmission={1} thickness={1.15} roughness={0.06} ior={1.46}
      chromaticAberration={0.045} anisotropicBlur={0.08} distortion={0.22} distortionScale={0.35}
      temporalDistortion={0.04} envMapIntensity={1.15} backside={false}
    />
  )}
</mesh>
```

**Cost levers (in order):**
1. `samples` 6 → 3, `resolution` 512 → 256 (refraction buffer pixels; noticeable only on fine
   dispersion).
2. `backside={false}` (default) — true doubles refraction cost for thicker-volume realism.
3. `transmissionSampler` — uses three's shared transmission buffer, faster than Drei's local pass,
   but transmissive materials can no longer "see" other transparent/transmissive objects. Good for a
   single orb.
4. Pass a shared `buffer` texture (e.g. from one offscreen render) if you must have two transmissive
   meshes; still a rare case.
5. Low-power branch: physical material without transmission (or static poster). On phones, one extra
   full-scene pass plus refraction samples is rarely worth it.

**Pitfalls.**
- No `Environment` → black glass/metal. Studio `Lightformer`s (next section) are mandatory.
- Full-screen resolution at DPR 2 → 4× pixels for a blur nobody sees; cap at 256–512.
- `temporalDistortion` makes edges/text "boil" if > 0.05; keep ≤ 0.04 or 0.
- The material temporarily removes its own mesh from the render stack for the refraction pass; if
  other objects should not appear in the refraction, parent them under the glass mesh as children.
- Two transmissive materials = two extra scene renders; not a design decision, a performance bug.
- Headline DOM text behind the refracting area becomes unreadable — keep copy in the top/bottom thirds
  or beside the object.

---

## 2. Iridescence and thin-film accents

**What it is.** `MeshPhysicalMaterial` iridescence simulates thin-film interference (soap bubble,
pearl, oil slick, beetle shell, anodised metal edges). In three r187, set `iridescence` (0..1),
`iridescenceIOR` (~1.3), `iridescenceThicknessMinimum` and `iridescenceThicknessMaximum` (nm).
`iridescenceThicknessRange` is deprecated in r187 — use the min/max properties.

**When it elevates vs cliché.** Elevates a single accent: a pearl-white vessel, an iridescent ring
around a dark product, a soft holographic edge on a CTA object. It needs a neutral base colour and
clear highlights to work. Cliché: iridescence 1.0 on every object, neon amounts, combined with glass
+ bloom + rainbow background. Use thickness ranges narrow (e.g. 180–420 nm) for a restrained
pearl/oil shift, wider only for a deliberate soap-bubble object.

```tsx
<meshPhysicalMaterial
  color="#dcd6ca" metalness={0.25} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08}
  iridescence={0.75} iridescenceIOR={1.35}
  iridescenceThicknessMinimum={220} iridescenceThicknessMaximum={460}
  envMapIntensity={1.3}
/>
```

- Pair with `Environment` strip lights, not point lights. Iridescence is driven by reflected
  env/light angles.
- Consistent tone mapping matters: use AgX or Neutral; ACES can shift hues and blow the pastel band.
- Cost is cheap (analytical BRDF, no extra pass) on desktop and mobile. The risk is taste, not frame
  time. Do not stack iridescence on transmission glass as a default look; one material story per
  object.

---

## 3. Environment + Lightformer (procedural studio)

**Why.** PBR materials need an environment map for reflections and ambient light. Downloading 2–4 MB
HDRIs just to light one orb or text is wasteful and hard to art-direct. `Environment` can render a
procedural scene of `Lightformer` emitters into a cube map, once.

```tsx
<Environment resolution={256} frames={1}>
  <Lightformer intensity={3.4} color="#ffd9bd" position={[4, 4, 3]} scale={[5, 5, 1]} rotation={[0, -0.6, 0]} />
  <Lightformer intensity={4.0} color="#bfe6e3" position={[-4.5, 0.5, 1.5]} scale={[0.7, 7, 1]} rotation={[0, Math.PI / 2.4, 0]} />
  <Lightformer intensity={3.0} color="#e06a3b" position={[0, -2.5, -2.5]} scale={[4, 0.6, 1]} rotation={[Math.PI / 2.2, 0, 0]} />
  <Lightformer intensity={2.2} color="#ffffff" position={[0, 3.2, 3.5]} scale={[2.2, 0.4, 1]} />
</Environment>
```

- `frames={1}` bakes once; default re-renders the cube camera only when needed but avoid `Infinity`
  for static emitters. `resolution={128–256}` is enough for rough/metal text and streaks; 256 for
  glass/chrome.
- Compose like a photo studio: **one large warm softbox** for broad highlights, **one narrow cool
  strip** for long specular lines on chrome/glass, **one accent bounce** (ember) from below/behind,
  **one white kicker** for crisp contrast. 3–4 formers is plenty.
- Emitters are rectangular by default (`form="rect"`), can be `circle`/`ring`; rotate/scale to place
  reflections. They do not cast shadows or illuminate with inverse-square falloff thematically — they
  define reflections + image-based ambient.
- For product stages, keep a low `directionalLight` for a crisp key and rely on env for reflection.
  For matte materials, add `ambientLight` 0.1–0.3 only.
- Do not duplicate heavy `<Environment>` inside each Drei `<View>`; per-view baked cube maps multiply
  load time and VRAM. Share cheap lights for inline views, or one low-res environment on the single
  hero scene.

**Flat backgrounds.** `Environment` does not set the background unless `background` is true. Keep
`<color attach="background" args={['#070a0c']} />`, matching the DOM section background exactly, and
use fog in the same colour to blend far planes.

---

## 4. Instancing

**When.** Repeating geometry (dots, pebbles, blades, cards, rings) above ~15–20 copies. Each normal
mesh is a draw call and material setup; `InstancedMesh` draws hundreds–thousands in one call.

```tsx
function Dots({ count = 1200 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)

  // Build matrices once (pure data), upload once after mount. No allocation per frame.
  const transforms = useMemo(() => {
    const dummy = new THREE.Object3D()
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2                 // Fibonacci sphere
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = i * 2.399963229728653
      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r)
      dummy.scale.setScalar(0.025 + (i % 7) * 0.004)
      dummy.updateMatrix()
      return dummy.matrix.clone()
    })
  }, [count])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    transforms.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [transforms])

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.15
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color="#d7b98a" roughness={0.45} metalness={0.2} />
    </instancedMesh>
  )
}
```

- For animated per-instance motion above a few hundred instances, use a custom `ShaderMaterial` with
  an instanced attribute (`InstancedBufferAttribute`) and compute offsets in the vertex shader;
  updating thousands of matrices per frame on the CPU is slower and allocates GC pressure.
- Set `instanceMatrix.setUsage(THREE.DynamicDrawUsage)` only if matrices change every frame; static
  instances upload once, `needsUpdate = true`.
- `frustumCulled={false}` if the base geometry bounds don't cover instance positions (or compute
  bounding sphere manually).
- Instanced colour (`setColorAt` + `instanceColor.needsUpdate = true`) is cheaper than multiple
  materials. `InstancedMesh` requires the same geometry and material for all instances.
- Drei `<Instances>` / `<Merged>` are convenient wrappers; use raw `instancedMesh` when you want
  explicit control of counts and updates, or custom shader instancing for GPU-driven motion.

---

## 5. EffectComposer setup and verified defaults

Stack: `@react-three/postprocessing@3.2.2` + `postprocessing@6.39.6` (three 0.187.x only — peer
`<0.188`). React 19, R3F ≥ 9.7.

```tsx
import { EffectComposer, Bloom, DepthOfField, ChromaticAberration, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'

<EffectComposer multisampling={lowPower ? 0 : 4} frameBufferType={THREE.HalfFloatType} enableNormalPass={false}>
  <Bloom mipmapBlur intensity={lowPower ? 0.65 : 0.9} luminanceThreshold={1.0} luminanceSmoothing={0.2} radius={0.72} />
  {!lowPower && <DepthOfField target={[0, 0, 0]} bokehScale={2.2} resolutionScale={0.5} />}
  {!lowPower && <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.55} />}
  <ToneMapping mode={ToneMappingMode.AGX} />
  <Noise opacity={0.035} blendFunction={BlendFunction.SOFT_LIGHT} />
  <Vignette offset={0.28} darkness={0.72} />
</EffectComposer>
```

**Verified `EffectComposer` defaults / behaviour (3.2.2):**

| Prop / behaviour | Default | What to do |
| --- | --- | --- |
| `multisampling` | `4` (MSAA on composer targets) | Canvas `gl.antialias:false`; use 4 desktop, 0 mobile; if 0, add `<SMAA />` only if jaggies are visible |
| `frameBufferType` | `HalfFloatType` | Keep HDR; do not downgrade to UnsignedByte unless memory-bound |
| `renderPriority` | `1` | One composer per Canvas; it takes over rendering |
| `enableNormalPass` | off | Leave off unless SSAO/SSR-style effect requires normals (costs a full scene pass) |
| `mergeMode` | `'auto'` | Adjacent compatible effects merge into shared `EffectPass` (fewer fullscreen passes); keep effects grouped |
| `autoClear` / `toneMapping` | composer disables renderer autoClear and forces NoToneMapping while mounted, restores on last unmount | Do not manually set renderer.toneMapping after composer; use `ToneMapping` effect |
| Output colour space | follows renderer `outputColorSpace` (sRGB) | Scene shaders output **linear**; composer encodes at the end |

postprocessing's `EffectPass` merges compatible consecutive effects into one shader/pass (fewer
fullscreen draws than traditional one-pass-per-effect chains), uses a single fullscreen triangle and
supports HDR buffers. Incompatible neighbours (convolution/main-UV constraints) stay separate.

---

## 6. Effect-by-effect: taste, cost, values

| Effect | Use it when | Taste / values | Cost | Avoid |
| --- | --- | --- | --- | --- |
| **Bloom** | One emissive object/edge should feel hot (HDR core, rim light, neon sign) | `luminanceThreshold 0.9–1.1`, `smoothing 0.2`, `intensity 0.5–1.0`, `mipmapBlur`, `radius 0.6–0.8`; only HDR colours > 1 should bloom (`new THREE.Color(5.5,1.5,0.45)` with `toneMapped={false}`) | Low–medium (mipmap blur) | Whole white UI bloom; threshold 0; intensity > 2; bloom as substitute for lighting |
| **DepthOfField** | Product/object hero with clear foreground vs background; editorial isolation | `target={[0,0,0]}` or focusDistance; `bokehScale 1.5–2.5`, `resolutionScale 0.5` (default), keep subject sharp | High (half-res default) | Mobile; full-res DoF; blurring the product; bokehScale > 4 |
| **ChromaticAberration** | Subtle lens realism at frame edges | `offset` ≈ `Vector2(0.0005–0.0009)`, `radialModulation`, `modulationOffset 0.5–0.6` | Low | Permanent heavy RGB split; combining with parent filter hue-rotate; > 0.002 on text-heavy screens |
| **Noise / grain** | Unify canvas with DOM/photography, avoid "too clean" post look | `opacity 0.02–0.05`, `BlendFunction.SOFT_LIGHT`; or do grain in-shader after display conversion | Low | Opacity > 0.08 (dirty); grain before tone mapping if you wanted display-space texture |
| **Vignette** | Focus the centre, hide edge aliasing | `offset 0.25–0.4`, `darkness 0.6–0.85`; match the CSS gradient scrims | Very low | Heavy black corners over dark backgrounds where it looks like a bug |
| **ToneMapping** | HDR composer content | `ToneMappingMode.AGX` (creamier highlights, design-friendly) or `NEUTRAL`; `ACES_FILMIC` for cinema contrast | Low | Tone mapping twice (renderer toneMapping forced off by composer; don't re-enable) |
| **SMAA / FXAA** | Only if multisampling = 0 and geometry edges shimmer | Prefer SMAA; FXAA softer | Low–medium | Stacking both, or using them while multisampling is already 4 |
| **SSAO / SSR / Glitch / LensFlare** | Very rare in marketing sites; only if the concept calls for them | — | High | Default inclusion "because postprocessing has it" |

**Order.** Scene-referred effects first: Bloom → DepthOfField → ChromaticAberration → ToneMapping →
(display-space) Noise → Vignette. Group adjacent effects so postprocessing can merge them. `ToneMapping`
before grain/vignette is intentional in the reference recipe; if you use `Noise` as pre-tonemap film
noise, keep opacity even lower.

**CA offset must be memoized** (`useMemo(() => new THREE.Vector2(0.0007, 0.0005), [])`) — passing a
new array/vector every render can recreate the effect.

---

## 7. Mobile tiers and adaptive DPR

| Tier | Composer stack | Canvas | Notes |
| --- | --- | --- | --- |
| **High** (desktop, dGPU/modern iGPU) | MSAA 4; Bloom + DoF (half-res) + CA + ToneMapping + Noise + Vignette | antialias false, DPR `[1, 1.5]` via PerformanceMonitor | Start DPR 1.25, adapt 1.0–1.5; flipflops 3 → fallback DPR 1 |
| **Medium** (laptop iGPU, high-end phone) | MSAA 2 or 0 + SMAA; Bloom + ToneMapping + Noise/Vignette | DPR 1–1.25 | Drop DoF first, then CA, then lower bloom resolution |
| **Low** (low-power hint, Save-Data, coarse + low cores) | No composer or Bloom + ToneMapping + Vignette at MSAA 0 | DPR 1; poster if Save-Data/reduced motion | Cheaper glass physical-material branch, fewer particles, no shadow maps |

`PerformanceMonitor` pattern (Drei): `factor` 0..1, start at 0.5; on change compute
`Math.round((1.0 + factor * 0.5) * 20) / 20` and update DPR only when it differs by > 0.06 (avoids
reconfigure thrash); `onFallback={() => setDpr(1)}`; `flipflops={3}`. Pass `dpr={dpr}` to Canvas.
When `lowPower` is fixed at mount, skip the monitor and set DPR 1.

**Costs that surprise people.** DoF/Bloom at full resolution on a 3× phone; MSAA 4 on HalfFloat; a
second composer for a HUD; `enableNormalPass` enabled "just in case"; `ChromaticAberration` mounted
conditionally and causing full pass rebuilds mid-scroll (decide tiers at mount, don't toggle per
hover). `autoClear` is disabled by the composer — if you add custom three passes outside it while
mounted, manage clearing yourself; when using manual multi-pass FBO rendering outside a composer
(see 04), don't mix it with an EffectComposer in the same Canvas.

**Alternatives to a full composer:**
- Bake grain/vignette/CA into the hero shader (display space) — free if the shader already runs; no
  extra pass.
- CSS grain overlay (`background-image` noise PNG/WebP tiled, `mix-blend-mode`) over the whole page
  unifies DOM + WebGL without GPU passes; keep opacity 2–5%.
- CSS radial-gradient vignette overlay on hero sections.
- For bloom only, a cheap fake: additive blurred sprite/plane behind the emissive object, no composer.
- For product pages, use a better art-directed material/lighting instead of post to create richness.

---

## 8. Checklist

- [ ] One material story per scene; one transmissive object max (desktop), physical fallback on mobile.
- [ ] Environment studio baked once (`frames={1}`, `resolution ≤ 256`) with 3–4 intentional emitters.
- [ ] Iridescence uses r187 `iridescenceThicknessMinimum/Maximum`, small range, neutral base.
- [ ] Instances > ~20 copies use `InstancedMesh` or shader instancing; animated instances compute in
      vertex shader, not CPU matrix churn.
- [ ] Composer: Canvas `gl.antialias:false`; one composer; NormalPass off; DoF desktop only and
      half-res; CA offset memoized; bloom threshold ~1; HDR only on intended emitters.
- [ ] Scene shaders output linear when composer is used; no double gamma; composer tone mapping forced
      off — use ToneMapping effect.
- [ ] Mobile tier is decided at mount (not toggled per frame); DPR adaptation via PerformanceMonitor;
      fallback stack renders poster or lighter effects.
- [ ] Cleanup: composer/effects disposed by R3F unmount; imperative render targets/materials disposed
      in effect cleanup; route changes do not leave duplicate composers.
- [ ] Text contrast verified over the busiest frame with bloom/grain/glass active.

Recipes: `assets/recipes/glass-orb.tsx`, `assets/recipes/post-effects.tsx`.
