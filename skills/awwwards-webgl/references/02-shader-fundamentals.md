# Shader Fundamentals for Creative Developers

## Contents

- 1. The pipeline in one screen
- 2. Uniforms, varyings, attributes
- 3. Coordinates, UVs and aspect correction
- 4. Smoothstep, remap and masks
- 5. Hash, value noise and fbm
- 6. Domain warping
- 7. Pointer smoothing, time and delta
- 8. Precision: use `highp`
- 9. Colour pipeline, grain and dither placement
- 10. Minimal fullscreen shader skeleton (plain GLSL)
- 11. Minimal R3F `shaderMaterial` + `extend` skeleton
- 12. Shader debugging checklist

A shader is a small program run per vertex or per pixel. You need coordinate discipline, a handful of
reusable formulas and a colour pipeline you never second-guess — not graphics theory. This is the
shared vocabulary for every other reference.

## 1. The pipeline in one screen

1. **Vertex shader** runs per vertex: receives attributes (`position`, `normal`, `uv`, custom buffers)
   and uniforms, writes `gl_Position` plus interpolated `varying`s for the fragment stage.
2. **Rasteriser** turns triangles into fragments and interpolates varyings across each triangle.
3. **Fragment shader** runs per pixel: receives varyings/uniforms, reads textures, writes
   `gl_FragColor` (or your own `out vec4` in GLSL3). Colour-space conversion/tone mapping are yours to include (§9).
4. **Blending/output** writes into the framebuffer; alpha blending is controlled by the material.

Fullscreen shader quads ignore camera matrices: emit `gl_Position = vec4(position.xy, 0.0, 1.0)` and
pass `uv` through. Use `frustumCulled={false}`, `depthTest={false}`, `depthWrite={false}`. Mesh
shaders use `projectionMatrix * modelViewMatrix * vec4(position, 1.0)`.

## 2. Uniforms, varyings, attributes

| Kind | Declared in | Set from | Changes | Notes |
| --- | --- | --- | --- | --- |
| `uniform` | Vertex or fragment | JS: `material.uniforms.uName.value` | Per draw / per frame | Uniform names must match exactly; create once and mutate `.value`. |
| `attribute` | Vertex only | `BufferGeometry` attributes | Per vertex | Built-ins in `ShaderMaterial`: `position`, `normal`, `uv`. Custom: `<bufferAttribute attach="attributes-aSeed" args={[data, 2]} />` → `attribute vec2 aSeed;` |
| `varying` | Vertex writes, fragment reads | Interpolated by GPU | Per fragment | Same name and type in both stages. Use for `vUv`, height, view-space normals, masks. |
| `const` / `#define` | Shader | — | Compile time | Changing defines recompiles the shader; don't drive animation with them. |

**Uniform conventions that prevent bugs**

- Prefix every user uniform with `u` (`uTime`, `uResolution`, `uPointer`, `uColorA`). Built-ins have
  their own names; never redeclare `projectionMatrix`, `modelViewMatrix`, `cameraPosition`, etc.
- `THREE.Color` uniforms are already linear (hex parsed through colour management). `new
  THREE.Vector3(r,g,b)` or GLSL `vec3(0.9, 0.45, 0.25)` literals are treated as linear values too.
- Preallocate JS-side values. Use `.set()`, `.copy()`, `.lerp()` on existing vectors/colours in
  `useFrame`; do not allocate new `Vector2`/`Color` objects every frame.
- `uResolution` should be drawing-buffer pixels (`size.width * gl.getPixelRatio()`), not CSS pixels,
  because `gl_FragCoord.xy` lives in buffer pixels. Only the aspect ratio matters for most patterns.
- Pointer coordinates for shaders are aspect-independent: store `uv` in 0..1 with y up
  (`clientY / innerHeight` inverted: `1 - y`). Convert to aspect-corrected space inside the shader.

## 3. Coordinates, UVs and aspect correction

Raw `uv` is 0..1 across the mesh, regardless of screen shape. Distances in raw UV stretch on wide
screens. Always recentre and aspect-correct before circular or radial logic:

```glsl
float aspect = uResolution.x / uResolution.y;
vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);   // x ∈ [-aspect/2, aspect/2], y ∈ [-0.5, 0.5]
vec2 m = (uPointer - 0.5) * vec2(aspect, 1.0);
```

- For full-viewport planes `p` is centred; radius 0.5 is half the viewport height.
- For a mesh with its own aspect (`width / height`), use `vec2(uPlaneAspect, 1.0)` instead of
  `vec2(aspect, 1.0)`.
- `gl_FragCoord.xy` is bottom-left origin in buffer pixels — use it for grain/dither, not for layout.
- `uv.y = 0` is the bottom of a three plane and `vUv` from `planeGeometry`; if you rotate a plane flat
  (terrain), remember local `z` becomes world `y` and `uv.y = 1` is the far edge.
- For CSS `object-fit: cover` on an image/video plane, sample
  `uv * scale + (1.0 - scale) * 0.5` where `scale = viewAspect > contentAspect ? vec2(1.0, contentAspect/viewAspect) : vec2(viewAspect/contentAspect, 1.0)`.
  Do this in the fragment shader on the warped UV so distortion happens in view space.

## 4. Smoothstep, remap and masks

`smoothstep(e0, e1, x)` returns 0 below `e0`, 1 above `e1`, with an eased cubic between. `e0 < e1` is
required; **reversed edges** (`smoothstep(0.3, 0.0, r)`) are the idiomatic soft radial bump: 1 at
`r = 0`, 0 at `r ≥ 0.3`.

```glsl
float remap(float x, float a, float b, float c, float d) {
  return c + (clamp((x - a) / (b - a), 0.0, 1.0)) * (d - c);
}
float bump(float r, float radius) { return smoothstep(radius, 0.0, r); }
float ring(float r, float radius, float width) {
  return 1.0 - smoothstep(0.0, width, abs(r - radius));
}
float gauss(vec2 p, vec2 c, float k) { vec2 d = p - c; return exp(-dot(d, d) * k); }
```

- Use `smoothstep` for soft anti-aliased masks, `step` for hard cuts. Compose masks by multiplying
  (intersection), `max` (union) or `1.0 − m` (invert); comment what each mask means.
- Avoid pixel-level `if` branches for style choices; multiply masks. Whole-path branches are fine
  (e.g. skip hover distortion when hover is 0).
- `discard` disables early-z on tiled GPUs; use it for sparse transparent shapes, not full-screen
  masking where alpha blending or colour multiplication works.

## 5. Hash, value noise and fbm

You need deterministic, cheap randomness without textures. This value-noise family is enough for
hero backgrounds, flow fields, grain and distortion.

```glsl
float hash21(vec2 p) {
  p = fract(p * vec2(127.13, 311.71));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);  // quintic: smooth derivatives, no grid creases
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);           // rotate each octave to hide axis alignment
  for (int i = 0; i < 5; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(3.1, 7.7);              // 2.03 avoids exact doubling; offset decorrelates
    amp *= 0.5;
  }
  return sum;                                          // roughly 0..1
}
```

- **Octaves are your quality knob.** 3 for mobile/secondary layers, 4–5 for hero detail; > 5 rarely
  reads better and costs linearly.
- **Value vs simplex noise:** value noise is cheap and short; simplex/gradient has fewer axis
  artefacts but more ALU. Value + rotation is enough for backgrounds; try both on hero shots.
- **Animate low-frequency coordinates, not high-frequency UV.** Don't sample `vnoise(uv * 20.0 + t)`;
  add `uTime·speed` to a low octave or domain warp so detail drifts without sparkle.
- **Curl-style flow:** 2D divergence-free `curl(N) = (∂N/∂y, −∂N/∂x)`. Cheapest visual version:
  `vec2(sin(p.y·k + t), −sin(p.x·k − t))`; true curl uses finite differences of a potential. Trig flow
  in a vertex shader is cheap; integrated particle motion belongs in a GPGPU pass.
- **Ridged noise** for terrain/veins/water: `ridge = 1.0 − abs(2.0·n − 1.0)` plus a low-octave swell.
  Contours from height: `1.0 − smoothstep(0.0, 0.055, abs(fract(vH·2.0 + 0.5) − 0.5))`.
- **3D noise** (`hash31`/trilinear) is in `glsl-noise` or Lygia; budget 2–3× the cost.

## 6. Domain warping

Domain warping samples noise at coordinates displaced by other noise. It turns bland fbm into silk,
smoke, liquid, marble and aurora.

```glsl
vec2 warp(vec2 p, float t) {
  vec2 w = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
  return w - 0.5;                              // signed displacement, roughly -0.5..0.5
}
vec2 q = p * 2.2;
vec2 w = warp(q, uTime * 0.1);
float body = fbm(q + w * 1.6 + vec2(0.0, 0.12 * uTime));
float detail = fbm(q * 2.4 + w * 2.2);
```

- One warp stage makes clouds/smoke; **two stages** make silk/liquid; anisotropic stretch
  (`vec2(p.x, p.y·2.4)`) before noise reads as cloth or brushed metal.
- Scale displacement to frequency: `w·1.5` is dramatic, `w·0.15` subtle; too much warp + high octaves
  turns to aliasing mush. Use a 3-octave noise for the warp and 4–5 octaves for the body.

## 7. Pointer smoothing, time and delta

**Smooth pointer** (frame-rate independent exponential damping):

```ts
// In useFrame(_, delta) or an rAF loop; k = responsiveness: 3 slow, 6–8 UI, 12–20 tight
const dt = Math.min(delta, 1 / 30)
const k = 1 - Math.exp(-7 * dt)
pointer.current.lerp(pointerTarget.current, k)   // THREE.Vector2.lerp mutates, no allocation
uniforms.uPointer.value.copy(pointer.current)
```

- Store raw pointer in a **target ref** from `pointermove` (passive listener), never directly in the
  uniform. Damp in `useFrame` with `THREE.Vector2.lerp`.
- Raw pointer speed for wakes/trails: `dx = (x − lastX) / max(8, now − lastT) * 1000`, clamp to
  ±2 UV/s, decay to zero after ~80 ms of rest; smooth it separately from position.
- Normalise pointer to 0..1 (or −1..1 for camera parallax) in one place and document the convention.
- **Time:** accumulate `uTime += Math.min(delta, 1/30)`; raw `clock.elapsedTime` jumps when a tab
  wakes. Ambient motion uses 0.05–0.4 rad/s, purposeful motion 0.5–1.5; avoid > 3 for full-bleed
  fields unless urgency is the concept.
- **Scroll velocity:** `(scrollY − lastY) / innerHeight / dt`, clamp ±1.5, zero after ~90 ms idle;
  use as an accent (stretch, fringe), not as main scroll progress.

## 8. Precision: use `highp`

WebGL2 fragment shaders guarantee IEEE float32 for `highp float`; `mediump` may be float16 with a
10-bit significand. Float16 visibly quantises time, UV noise and accumulated phase (tearing, crawling
banding, sparkle). **Write `precision highp float;` at the top of fragment shaders and do not
downgrade noise/UV/time math to mediump.** Reduce cost with fewer octaves, lower DPR, or smaller
canvas area instead. Use `lowp`/`mediump` only for simple 0..1 colour blends. When passing render
targets between shaders on iOS, declare `highp sampler2D` for float textures.

Mobile: avoid non-constant loop bounds, huge unrolled loops, integer division tricks and dynamic
array indexing; `fwidth` edge AA is fine in WebGL2 but costs on fill-rate-bound layers.

## 9. Colour pipeline, grain and dither placement

For any shader that outputs final colour directly (no composer):

```glsl
// 1) Compute in linear space: uColor = THREE.Color (already linear); textures tagged SRGBColorSpace.
vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.9, field));
col = clamp(col, 0.0, 1.0);

// 2) Encode once to renderer output (sRGB by default). No manual pow(1/2.2).
gl_FragColor = vec4(col, 1.0);
#include <colorspace_fragment>

// 3) Display-space finishing: subtle film grain + 1-LSB dither, then clamp.
float grain = vnoise(gl_FragCoord.xy * 0.85 + vec2(fract(uTime * 0.71) * 211.0, fract(uTime * 0.43) * 97.0)) - 0.5;
float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
gl_FragColor.rgb += grain * 0.035 + (ign - 0.5) / 255.0;
gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 1.0);
```

- `#include <colorspace_fragment>` expands to `gl_FragColor = linearToOutputTexel(gl_FragColor);`.
  It is valid only with `ShaderMaterial` under `WebGLRenderer` (not `RawShaderMaterial`, not WebGPU).
- With `EffectComposer`, stop after step 1 (linear output). The composer's `ToneMapping`/output pass
  encodes. `colorspace_fragment` becomes identity when rendering into a composer target, so the same
  shader can be reused — verify visually.
- For stylised non-physical palettes you can choose to author in display space and skip
  `colorspace_fragment`; then every colour literal must be sRGB and you must not mix linear colours
  into the same shader. Most sites should stay in the linear pipeline above.
- `toneMapped={false}` on the material when doing your own LDR grade. If you include
  `#include <tonemapping_fragment>` before `colorspace_fragment`, leave `toneMapped` at default and
  configure `renderer.toneMapping` (AgX or Neutral for creative work; ACES for filmic contrast).
- Textures: colour maps `texture.colorSpace = THREE.SRGBColorSpace`; data/masks `NoColorSpace`,
  `generateMipmaps = false`, Linear filters, ClampToEdge.
- Grain at 0.02–0.05 amplitude (display space) reads as texture; > 0.08 reads as dirt. Dither only needs
  1 LSB; increase to 1.5–2 LSB only for very dark gradients.

## 10. Minimal fullscreen shader skeleton (plain GLSL)

```glsl
// VERT — clip-space quad, camera-independent (planeGeometry 2×2, frustumCulled=false)
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}

// FRAG
precision highp float;
uniform vec2  uResolution;   // buffer pixels
uniform float uTime;
uniform vec2  uPointer;      // 0..1, y up
varying vec2 vUv;
float hash21(vec2 p){ p = fract(p * vec2(127.13,311.71)); p += dot(p,p+34.23); return fract(p.x*p.y); }
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  float r = length(p);
  vec3 col = mix(vec3(0.03,0.05,0.06), vec3(0.85,0.42,0.24), smoothstep(0.75, 0.15, r));
  col *= 0.92 + 0.08 * sin(uTime * 0.4);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.03;
}
```

## 11. Minimal R3F `shaderMaterial` + `extend` skeleton

```tsx
'use client'
import { useRef } from 'react'
import { Canvas, extend, useFrame, type ThreeElement } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'

const SkyMaterial = shaderMaterial(
  { uTime: 0, uAspect: 1, uInk: new THREE.Color('#070b0d'), uEmber: new THREE.Color('#de6a3c') },
  /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  /* glsl */`
    precision highp float;
    uniform float uTime; uniform vec3 uInk; uniform vec3 uEmber; varying vec2 vUv;
    void main(){
      float band = smoothstep(0.55, 0.2, abs(vUv.y - 0.55 - 0.08 * sin(vUv.x * 5.0 + uTime * 0.3)));
      vec3 col = mix(uInk, uEmber, band);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }`,
)
declare module '@react-three/fiber' {
  interface ThreeElements { skyMaterial: ThreeElement<typeof SkyMaterial> }
}
extend({ SkyMaterial })

function Sky() {
  const mat = useRef<THREE.ShaderMaterial>(null!)
  useFrame((_, delta) => { mat.current.uniforms.uTime.value += Math.min(delta, 1 / 30) })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <skyMaterial ref={mat} key={SkyMaterial.key} toneMapped={false} depthTest={false} depthWrite={false} />
    </mesh>
  )
}

export function SkyStage({ active = true }: { active?: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }} camera={{ position: [0, 0, 1] }}>
      <Sky />
    </Canvas>
  )
}
```

## 12. Shader debugging checklist

- **Black screen**: `frustumCulled={false}` and `depthTest={false}` on clip-space quads; transparent
  output with zero alpha; camera near/far; draw order against opaque scene objects.
- **Compile error**: read the first three.js console error line (it names stage + line). Usual causes:
  missing `precision highp float;`, redeclaring built-ins, undeclared uniform, `1` vs `1.0` mismatch,
  `mix` with ints, duplicate function names, too many samplers.
- **Desktop OK, mobile wrong**: `mediump`/float16 (use `highp`), non-constant loop bounds, too many
  samplers, `texture2D` inside loops, giant uniform arrays.
- **UV upside down**: plane UV origin vs canvas/texture flipY; flip `y` in the sampling coordinate
  only, not in layout math.
- **Colours washed out**: double colour-space conversion (`colorspace_fragment` + manual gamma or
  composer). Too dark: missing `colorspace_fragment` or untagged sRGB texture feeding linear math.
- **Banding**: no dither after display conversion; too few octaves; 8-bit render target (use HalfFloat).
- **Crawl / sparkle**: noise sampled at high frequency with time added; use low-frequency animation
  and quintic/simplex noise, wrap large time phases.
- **Isolate**: flat colour → UV gradient → noise → warp → masks → grain. Output a mask
  (`gl_FragColor = vec4(vec3(mask), 1.0)`) under `#define DEBUG_MASK` to inspect fields; freeze
  `uTime` to compare idle vs interactive; remove debug defines before shipping.
