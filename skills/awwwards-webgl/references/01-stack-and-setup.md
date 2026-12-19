# Stack, Versions and Setup

## Contents

- 1. Verified version matrix (December 2026)
- 2. Pin set and install
- 3. WebGL vs WebGPU decision
- 4. Choose the smallest stack that carries the idea
- 5. Next.js App Router host pattern
- 6. R3F v9 basics you actually use
- 7. Drei helper map (import only what you use)
- 8. ShaderMaterial authoring: Drei `shaderMaterial` vs plain
- 9. Colour pipeline rules
- 10. OGL / vanilla: when and what changes
- 11. Setup checklist

Pin a boring stack, then spend the budget on art direction. Everything below was verified against
npm, official docs and published packages in **December 2026**. If the project already has a working
stack, adapt rather than upgrade mid-build.

## 1. Verified version matrix (December 2026)

| Package | Version | Use / peers to respect |
| --- | --- | --- |
| `three` | **0.187.0** (r187, Oct 30 2026) | WebGLRenderer + addons; r188 is drafted but not latest |
| `@types/three` | **0.187.0** | Match `three` exactly |
| `@react-three/fiber` | **9.8.2** stable · `10.0.0-beta.1` beta | v9 peers: `react >=19 <19.4`, `react-dom >=19 <19.4`, `three >=0.156` |
| `react` / `react-dom` | **19.3.1** | Inside R3F v9 and v10-beta peer windows |
| `next` | **16.5.3** | App Router; `next/dynamic` `ssr:false` only in Client Components |
| `@react-three/drei` | **10.7.9** | Peers: `react ^19`, `@react-three/fiber ^9.0.0`, `three >=0.159` |
| `@react-three/postprocessing` | **3.2.2** | Peers: `react ^19`, `@react-three/fiber >=9.7.0`, `postprocessing ^6.36.0`, `three >=0.156` |
| `postprocessing` | **6.39.6** | Peer: `three >=0.168.0 <0.188.0` — **pin three 0.187.x** |
| `ogl` | **1.0.11** | Zero-dependency WebGL2 alternative; no colour management built in |
| `three-stdlib` | **2.36.1** | Loaders/addons re-exported for Drei; `KTX2Loader` source |
| `gsap` + `@gsap/react` | **3.15.1** + **2.1.2** | ScrollTrigger included; free for commercial use since 3.13 |
| `@gltf-transform/core` / `gltfjsx` | **4.5.1** / **6.5.3** | Asset optimisation and optional typed scene generation |

Three's release cadence is rolling, roughly every 4–10 weeks (5 releases in 2026 through October).
Do not chase `latest` inside a live build; upgrade deliberately and read the migration guide in
10-release steps.

## 2. Pin set and install

```bash
npm i three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9 \
  @react-three/postprocessing@3.2.2 postprocessing@6.39.6 \
  gsap@3.15.1 @gsap/react@2.1.2
npm i -D @types/three@0.187.0 typescript
# Only if you need the GSAP driver:
# npm i gsap@3.15.1 @gsap/react@2.1.2
```

Rules for the pin:

- **`three@0.187.x` + `postprocessing@6.39.6`**: `postprocessing` excludes `three@0.188`, so a casual
  `npm i three@latest` after r188 ships breaks peer resolution until `postprocessing` updates.
- **R3F 9.8.2 requires React `<19.4`**: React 19.4+ needs a newer R3F peer window. Don't upgrade React
  independently.
- **R3F 10 beta is not the default choice yet.** It switches the default `<Canvas>` to
  `WebGPURenderer`; GLSL `ShaderMaterial`, `onBeforeCompile`, Drei's shader materials and
  `postprocessing` do not work on that Canvas unless you import from `@react-three/fiber/legacy`.
- If a three-ecosystem addon fails to transpile in Next.js, add `transpilePackages: ['three']` in
  `next.config`. Keep this as a fallback, not cargo cult.

## 3. WebGL vs WebGPU decision

| | `WebGLRenderer` (GLSL) | `WebGPURenderer` + TSL |
| --- | --- | --- |
| Status (Dec 2026) | Maintained and recommended for pure WebGL2 apps | Works, with automatic WebGL2 backend fallback, but three's manual still calls it experimental for production |
| Shaders | `ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile`, GLSL | Node materials + TSL; no GLSL ShaderMaterial/onBeforeCompile |
| Post-processing | `postprocessing` / `EffectComposer` | `RenderPipeline` (renamed from `PostProcessing` in r183); EffectComposer unsupported |
| Reach | WebGL2 ≈ 97.3% global | Full WebGPU ≈ 86.7% + partial; Safari partial, some Linux/Firefox gaps |
| Ecosystem | Drei shader components, `@react-three/postprocessing`, examples, docs | Moving quickly; TSL renames each release; fewer creative-site references |

**Default: ship WebGL2 + GLSL.** Choose WebGPU only for a deliberate pilot where compute shaders or
very high particle counts are the product and the team accepts beta churn. If a project must hedge,
isolate GLSL strings behind material factories so a future TSL port is contained.

## 4. Choose the smallest stack that carries the idea

| Situation | Stack | Why |
| --- | --- | --- |
| React/Next protagonist scene, DOM overlays, scroll sync, 3D type, product stage | **R3F v9 + drei + three** | Declarative scene graph, Suspense loaders, Drei helpers, easy DOM composition |
| One or two fullscreen shader surfaces, image/video distortion, small gallery, no React scene graph | **OGL** or **vanilla three.js** | Avoids React reconciler + drei/postprocessing weight; full control over rAF/lifecycle |
| Vanilla site with one hero shader | **OGL** or plain WebGL2 | OGL is ~29 kB minzipped full source and tree-shakes smaller |
| Image-only 2D distortion, no 3D | **OGL plane** or CSS/canvas | Don't ship a scene graph for one quad |
| Heavy physics simulation | Skip Rapier unless interaction truly needs collisions | Award sites rarely need a physics engine; it adds load and tuning cost |

Do not mix multiple renderers in one idea. If one hero needs R3F, make other effects small shaders in
the same canvas or CSS, not separate OGL contexts.

## 5. Next.js App Router host pattern

The App Router can prerender Client Components, so treat WebGL like a browser-only enhancement.

1. **Server page stays server**: it renders a Client host component and nothing browser-specific.
2. **Client host** (`'use client'`) owns mode flags, visibility and the dynamic import:
   ```tsx
   'use client'
   import dynamic from 'next/dynamic'
   const Scene = dynamic(() => import('./hero-aurora').then((m) => m.HeroAurora), {
     ssr: false,
     loading: () => null,
   })
   ```
   `ssr:false` is allowed **only inside a Client Component**. Importing a Client Component dynamically
   from a Server Component does not code-split it; put the dynamic import in the client host.
3. **Poster and copy paint first**: real `<img>` poster (AVIF/WebP, `fetchPriority="high"`, explicit
   dimensions) and real `<h1>`/links sit in HTML before JS. LCP must not wait for three.
4. **Lazy mount near viewport**: an `IntersectionObserver` (`rootMargin: '240px 0px'`) flips
   `inView`; mount the dynamic scene only when true. Keep the observer on a wrapper that exists
   during SSR; keep the poster in place underneath.
5. **Pause when invisible**: `frameloop={inView && !document.hidden ? 'always' : 'never'}`.
   Clamp `delta` in `useFrame` (`Math.min(delta, 1/30)`) so resumed tabs don't jump.
6. **Fallback gates**: `prefers-reduced-motion` or Save-Data/2G → poster + optional "Play motion"
   button; low-end hints pass a `lowPower` prop; error boundary and `webglcontextlost` set
   `failed=true` and unmount the canvas, leaving the poster and a Retry button.

Full reference implementation: `assets/recipes/canvas-host.tsx` (copy next to
`assets/recipes/hero-aurora.tsx`). It contains a `useMediaQuery` + `useSyncExternalStore` pattern
(server snapshot `false`, no hydration mismatch), IntersectionObserver, visibility pause, reduced
motion and Save-Data opt-in, an error boundary around the dynamic scene, and context-loss handling.

Server page sketch:

```tsx
// Server Component page (App Router) — no 'use client' here
import { HeroSection } from '@/components/hero/canvas-host'
export default function Page() {
  return <main><HeroSection /></main>
}
```

```tsx
// Client scene module — default export not required; a named export works with .then()
export function HeroAurora({ active = true, lowPower = false, onReady, onContextLost }: HeroAuroraProps) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}>
      <AuroraScene onReady={onReady} onContextLost={onContextLost} />
    </Canvas>
  )
}
```

## 6. R3F v9 basics you actually use

| API | What to know |
| --- | --- |
| `<Canvas>` | Defaults (v9.8.2): `gl` = `{ powerPreference:'high-performance', antialias:true, alpha:true }`; `dpr [1,2]`; `frameloop 'always'`; camera fov 75, near 0.1, far 1000, position `[0,0,5]`; sized by `ResizeObserver`; `fallback` renders when GL is unavailable. Pass `gl`, `dpr`, `frameloop` explicitly. |
| `useFrame((state, delta) => …)` | Per-frame mutation loop. `state.pointer` is normalised −1..1; `state.camera`, `state.gl`, `state.size`, `state.viewport`. Positive priority (`useFrame(fn, 1)`) takes over rendering (used for manual FBO passes). |
| `useThree(selector)` | Read renderer/scene/camera/size inside Canvas. Subscribe narrowly; never call outside Canvas. |
| `extend({ Material })` | Registers a class as JSX (`<myMaterial />`). v9 also supports `const M = extend(Material)` factory form. |
| `useLoader`, Drei `useTexture` / `useGLTF` | Cached + Suspense-based. Wrap async consumers in Suspense or let Canvas's internal Suspense block resolve them. |
| Event handlers | `onPointerMove`, `onPointerOver`, `onClick` receive `e.uv`, `e.point`, `e.object`. Write to refs; never `setState` on pointer move. |
| `invalidate()` | Only needed with `frameloop="demand"` after manual mutations. |

Non-negotiables: no `setState` inside `useFrame` or fast pointer/scroll handlers; mutate refs and
uniforms. Use `delta`, not fixed steps. Reuse scratch vectors/colors outside `useFrame`. Keep heavy
objects mounted and toggle `visible` instead of remounting (avoids shader compile/geometry spikes).

## 7. Drei helper map (import only what you use)

| Helper | Use it for | Cost / caveat |
| --- | --- | --- |
| `useTexture`, `useGLTF`, `useVideoTexture`, `useKTX2`, `useProgress`, `Preload` | Suspense asset loading, progress bar, preloading | `useGLTF(url, dracoPath?, useMeshOpt?, extendLoader?)`; KTX2 via `extendLoader(loader => loader.setKTX2Loader(ktx2.detectSupport(gl)))` |
| `shaderMaterial` | Typed ShaderMaterial class with uniforms as props/getters/setters | `extend` + optional `key={Material.key}` for HMR |
| `Text` / `Text3D` | SDF text via troika / extruded typeface-JSON geometry | `Text` for wrap/crisp/cheap; `Text3D` for one hero word, low curve/bevel segments |
| `Environment` + `Lightformer` | Procedural studio reflections without downloading HDRI | `frames={1}`, `resolution={128–256}`; Lightformers are rectangular/circular emitters |
| `Float` | Subtle idle bob/rotation | Keep ranges small; don't fight a scroll rotation with it |
| `MeshTransmissionMaterial` | Glass/refraction with chromatic aberration, roughness blur, distortion | Extra scene render pass; cap `samples`, `resolution`; see `06-materials-and-postprocessing.md` |
| `Image` | Shader image plane with CSS cover semantics, radius/zoom/grayscale | For simple hover distortion a custom plane gives more control (`assets/recipes/hover-distortion.tsx`) |
| `View` + `View.Port` | Multiple inline 3D windows in one fixed Canvas via scissor | One context, many viewports; keep N ≤ 6–8 |
| `ScrollControls`, `Scroll`, `Scroll html`, `useScroll` | Canvas-owned scroll experience with DOM sync | Gives `offset`, `delta`, `range`, `curve`, `visible`; don't combine with ScrollTrigger on the same element |
| `PerformanceMonitor` | DPR/quality adaptation from FPS averages | `onChange({factor})`, `onFallback`, `flipflops`; wrap Canvas children |
| `useFBO` | Managed `WebGLRenderTarget` (auto-disposes) | Defaults HalfFloat, Linear filters; used for ping-pong effects |
| `Html` | DOM projected into 3D | Fine for labels; avoid large content, can lag with heavy CSS transforms |

## 8. ShaderMaterial authoring: Drei `shaderMaterial` vs plain

Use **Drei `shaderMaterial` + `extend`** when uniforms are authored in JSX or updated per frame and you
want typed props. Use **plain `new THREE.ShaderMaterial(...)` in `useMemo`** (or module scope) when a
shader is dynamically generated or lives outside JSX. Both compile GLSL the same way.

```tsx
'use client'
import { useRef } from 'react'
import { Canvas, extend, useFrame, type ThreeElement } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime; uniform vec3 uInk;
  varying vec2 vUv;
  void main() {
    vec3 col = mix(uInk, vec3(0.9, 0.45, 0.25), smoothstep(0.2, 0.9, vUv.x + 0.1 * sin(uTime + vUv.y * 8.0)));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`
const WashMaterial = shaderMaterial(
  { uTime: 0, uInk: new THREE.Color('#0e3a45') }, // THREE.Color converts hex sRGB → linear working space
  VERT, FRAG,
)
declare module '@react-three/fiber' {
  interface ThreeElements { washMaterial: ThreeElement<typeof WashMaterial> }
}
extend({ WashMaterial })

export function Wash() {
  const mat = useRef<THREE.ShaderMaterial>(null!)
  useFrame((_, delta) => { mat.current.uniforms.uTime.value += Math.min(delta, 1 / 30) })
  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <washMaterial ref={mat} key={WashMaterial.key} toneMapped={false} depthTest={false} depthWrite={false} />
    </mesh>
  )
}

export function WashStage() {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}>
      <Wash />
    </Canvas>
  )
}
```

Plain `ShaderMaterial` inside a scene (no `extend`): create once with `useMemo`, attach with
`material={mat}`, mutate uniforms in `useFrame`, dispose only if you created it outside JSX ownership.

```tsx
const mat = useMemo(() => new THREE.ShaderMaterial({
  vertexShader: VERT, fragmentShader: FRAG, toneMapped: false,
  uniforms: { uTime: { value: 0 }, uInk: { value: new THREE.Color('#0e3a45') } },
}), [])
useFrame((_, delta) => { mat.uniforms.uTime.value += Math.min(delta, 1 / 30) })
return <mesh frustumCulled={false} material={mat}><planeGeometry args={[2, 2]} /></mesh>
```

Rules:
- Create the uniforms object once (`useMemo`, module scope, or the class definition). Mutate `.value`
  in `useFrame`/pointer handlers; never replace shader strings or uniforms objects per frame.
- JSX-attached materials/geometries auto-dispose on unmount. For imperative materials/render targets,
  dispose in an effect cleanup.
- Set `toneMapped={false}` when the shader handles its own LDR palette; omit or set true if you use
  `<tonemapping_fragment>`.
- Keep the shader clip-space quad independent of camera (`gl_Position = vec4(position.xy, 0.0, 1.0)`)
  with `frustumCulled={false}`.

## 9. Colour pipeline rules

Working space is **linear-sRGB**; rendering, mixing and lighting happen there.

1. `new THREE.Color('#hex')` converts sRGB hex to linear automatically. CSS tokens and Three colours
   match once the shader outputs through the colour pipeline.
2. Tag colour textures `texture.colorSpace = THREE.SRGBColorSpace` (Drei v9 does not auto-tag for
   custom shaders). Masks, normals, roughness and LUTs stay `THREE.NoColorSpace`.
3. A custom `ShaderMaterial` must convert at the end: `#include <colorspace_fragment>` after
   `gl_FragColor = vec4(col, 1.0);`. It expands to `gl_FragColor = linearToOutputTexel(gl_FragColor);`
   and becomes a no-op when rendering to a linear render target.
4. Tone mapping is separate: either author LDR colours and set `toneMapped={false}`, or include
   `#include <tonemapping_fragment>` before `colorspace_fragment` and let the renderer tone-map.
   Never add the encoding twice or combine it with manual `pow(col, 1.0/2.2)`.
5. With `EffectComposer`, scene shaders output **linear** colour; `ToneMapping` and the composer handle
   display conversion. Do not gamma-encode inside a shader that renders into a composer buffer.
6. Add grain and 1-LSB dither **after** display conversion, immediately before clamp/output. Dithering
   linear values before sRGB encoding leaves dark-gradient banding.

## 10. OGL / vanilla: when and what changes

Reach for OGL when the site is not React-driven and the WebGL work is 1–2 fullscreen surfaces or a
small plane gallery. Install `npm i ogl@1.0.11`; API: `Renderer`, `Triangle`, `Program`, `Mesh`,
`Transform`, `Camera`, `RenderTarget`, `GPGPU`, `Texture`. Manage `requestAnimationFrame`,
`ResizeObserver`, `IntersectionObserver`, `visibilitychange`, and disposal yourself.

- OGL has **no colour-management pipeline**: author raw sRGB display values consistently in uniforms
  and textures, and do not mix that convention with three-authored scenes.
- Cleanup: remove listeners/observers, cancel rAF, release program/geometry, then eagerly lose the
  context (`WEBGL_lose_context`) and zero the canvas size. Wrap creation in an effect and guard
  disposal against StrictMode double-mounts.
- Use OGL's `RenderTarget` + `Program` ping-pong or `GPGPU` for FBO effects. If you need PBR, GLTF,
  Skeleton, Text3D or a large scene graph, use three/R3F instead.

## 11. Setup checklist

- [ ] Exact pins installed; React `<19.4`; `three` 0.187.x with `postprocessing` 6.39.6.
- [ ] `next.config` has `transpilePackages: ['three']` only if needed; dynamic import lives in a
      `'use client'` host with `ssr:false`.
- [ ] Poster + real headline present before JS; Canvas `aria-hidden`, `pointer-events:none` when
      decorative, excluded from LCP.
- [ ] IntersectionObserver lazy mount + `frameloop` pause + visibility pause wired.
- [ ] Renderer params explicit: `gl`, `dpr`, `frameloop`; DPR capped (≤ 1.5, or 2 only with
      `PerformanceMonitor`).
- [ ] Reduced motion, Save-Data/low-power, error boundary, context-loss fallback all lead to the
      poster with all content usable.
- [ ] No dev-only tools (`leva`, `stats.js`, `r3f-perf`) imported in production bundles.
- [ ] Single WebGL context per page unless a persistent layout canvas is genuinely shared.

Primary references: npm registry package metadata, three.js releases/wiki/docs, React Three Fiber docs
and v9/v10 migration guides, Drei docs, react-postprocessing source, Next.js lazy-loading guide,
GSAP docs/pricing, web.dev/MDN WebGL best practices (all checked December 2026).
