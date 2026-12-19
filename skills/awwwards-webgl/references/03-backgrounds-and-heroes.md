# Backgrounds and Heroes: Atmosphere, Flow, Particles, Fluid and Orbs

## Contents

- 1. Shader hero background — mesh gradient / aurora
- 2. Silk / liquid metal flow
- 3. Pointer glow / light source (focus layer)
- 4. Grid / dot field
- 5. GPU particle field
- 6. Fake fluid / ink bloom (single pass)
- 7. Raymarched orb / glass orb (and dot-globe variant)

Hero surfaces succeed when they read as a **material or atmosphere tied to the brand** — ink, silk,
heat haze, dust, glass — not as "a shader". Each pattern below gives the concept, when it is earned
versus cliché, the minimal math, a short code sketch, cost tier, fallbacks and pitfalls. Keep motion
slow (0.05–0.4 rad/s ambient), the palette tiny (3–4 colours), and finish with display-space grain
plus 1-LSB dither so gradients never band.

Cost tiers assume DPR ≤ 1.5 on a mid desktop GPU / mid phone. Full implementations: `assets/recipes/hero-aurora.tsx`,
`assets/recipes/gpu-particles.tsx`, `assets/recipes/glass-orb.tsx`.

## 1. Shader hero background — mesh gradient / aurora

**Concept.** A full-bleed colour field with one focal light structure: an aurora ribbon, a folded mesh
gradient, or a soft heat bloom. It should look like a poster still at t = 8 s. DOM typography is
composed into negative space, not dropped on top.

**Elevates vs cliché.** Elevates mood/colour brands (music, agencies, events, AI tools) when the
palette is specific (e.g. ink + petrol + burnt ember + cream) and the motion is slow. Cliché when it
is the default purple/cyan/pink blob, every hue fights every other hue, it pulses, or the pointer is a
hard circular spotlight. Reject it if the brand has no relationship to colour/atmosphere.

**Math / uniforms.**
- Ribbon centre: `c(x,t) = c0 + A·sin(kx − ωt) + B·(fbm(q) − 0.5)`.
- Ribbon: `ribbon = smoothstep(0.30, 0.0, |y − c|)`; halo: `smoothstep(0.62, 0.0, |y − c|)`.
- Curtain rays: `rays = smoothstep(0.30, 0.86, fbm(vec2(x·4.2 + fold, y·0.7 + t)))`.
- Energy: `ribbon · (0.38 + 0.72·rays)`; ramp through 4 linear colours; add pointer Gaussian
  `exp(−dot(p−m, p−m)·9) · uPointerGlow`; vignette.
- Uniforms: `uResolution`, `uTime`, `uPointer`, `uPointerGlow`, `uBg`, `uDeep`, `uEmber`, `uCream`
  (colours as `THREE.Color`, linear).

```glsl
float fold = fbm(vec2(p.x * 1.6 + t * 0.4, p.y * 0.9 - t * 0.7) + 2.7);
float centre = 0.12 + 0.16 * sin(p.x * 2.3 - t * 2.0) + 0.26 * (fold - 0.5);
float ribbon = smoothstep(0.30, 0.0, abs(p.y - centre));
float rays = smoothstep(0.30, 0.86, fbm(vec2(p.x * 4.2 + fold * 1.8, p.y * 0.7 + t * 1.3) + 11.0));
float energy = ribbon * (0.38 + 0.72 * rays);
vec3 col = mix(uBg, uDeep, 0.35 * smoothstep(0.62, 0.0, abs(p.y - centre)));
col = mix(col, uEmber, pow(energy, 1.9) * 0.90);
col = mix(col, uCream, pow(energy * rays, 4.2) * 0.62);
// pointer glow + vignette, then colorspace_fragment, then grain + dither
```

**Cost.** Low–medium: one draw call, ~5–7 fbm evaluations, no textures. DPR 1–1.5.

**Fallback.** Mobile/low power: DPR 1 and 3–4 octaves. Reduced motion: poster image generated from
the same palette (or CSS multi-radial-gradient + grain overlay); offer a "Play motion" opt-in.
No WebGL: poster with real `<h1>`/CTA above a contrast scrim. Canvas `aria-hidden`,
`pointer-events:none` when the pointer is tracked on `window`.

**Pitfalls.** Forgetting `colorspace_fragment` (washed/dark palette); dithering before sRGB; grain
amplitude > 0.05; pointer listener causing layout reads; `uResolution` stale after resize/DPR change;
type contrast failing on the brightest frame (test the busiest frame with a scrim or reposition type).

Reference: `assets/recipes/hero-aurora.tsx`.

## 2. Silk / liquid metal flow

**Concept.** Full-bleed anisotropic folds with moving sheen: ink-to-petrol silk with mint highlights
for fashion/textile, or high-contrast chrome/mercury with sharp specular bands for music/tech tools.
Unlike the aurora (a ribbon in negative space), this fills the frame with cloth-like bands.

**Elevates vs cliché.** Elevates fashion, beauty, audio and tool brands when sheen is restrained and
the palette is metallic or fabric-specific. Cliché as a generic "liquid gradient" background with
saturated rainbow stops — it looks like every template. If you go liquid metal, commit to sharp,
small highlight bands and a mostly dark/chrome palette; don't mix pastel noise.

**Math / uniforms.**
- Anisotropic coordinates: `q = vec2(p.x * 1.05 + p.y * 0.55, p.y * 2.35 - p.x * 0.40)`.
- Two-stage warp: `w1 = fbm4(q·1.25 + drift)`, `w2 = fbm4(q·2.1 + 1.9·w1 + drift2)`.
- Sheen bands: `bands = 0.5 + 0.5·sin((q.y + 1.15·w1 + 0.42·w2)·6.5 − 1.2t)`.
- `sheen = pow(smoothstep(0.52, 1.0, bands), 3.0)`; crease darkening = low-band mask.
- Colours: `uInk`, `uMid`, `uLight`, `uAccent`; `uSpeed`; optional pointer bloom (`uPointer`,
  `uHover`). Silk = broad soft sheen (power 3); liquid metal = narrow bands (power 8–12) + high
  `uLight` contrast and dark ink body.

```glsl
float w1 = fbm4(q * 1.25 + vec2(t * 0.22, -t * 0.16));
float w2 = fbm4(q * 2.10 + vec2(w1 * 1.9 - t * 0.11, w1 * 1.15 + t * 0.17) + 4.0);
float bands = 0.5 + 0.5 * sin((q.y + w1 * 1.15 + w2 * 0.42) * 6.5 - t * 1.2);
float sheen = pow(smoothstep(0.52, 1.0, bands), 3.0);
vec3 col = mix(uInk, uMid, smoothstep(0.18, 0.82, w2 * 0.85 + w1 * 0.25));
col = mix(col, uLight, sheen * 0.58);
```

**Cost.** Medium: 2×4-octave + 2×3-octave fbm typically; no textures.

**Fallback.** Low power: DPR 1, 3 octaves, or pre-render an 6–8 s seamless loop as WebM/MP4/AVIF
sequence. Reduced motion: static poster (the folds are the artwork). Avoid behind long body copy;
use a strong scrim or dedicated panel.

**Pitfalls.** Colour stops at 50% linear interpolation can go muddy — design the palette in linear
space and check the mid-mix; band aliasing (keep dither + smoothstep); oscillating `uSpeed` sign;
sampling noise at high frequency so the cloth sparkles. If using a metallic look, add a narrow warm
key and cool rim tone rather than a full rainbow.

## 3. Pointer glow / light source (focus layer)

**Concept.** A soft light attached to the pointer (or a slow drifting virtual light) that makes an
existing material feel lit: hero gradients, silk, glass backs, terrain, typography masks. It is a
layer, not a standalone scene — its job is focus and feedback.

**Elevates vs cliché.** Elevates when it is warm, wide and low-intensity (like a lamp behind paper),
following with visible but calm lag. Cliché: a hard 80 px circle spotlight on a black page; glow
covering DOM text; three different glows competing (cursor ring + hero glow + button glow).

**Math / uniforms.**
- Aspect-correct pointer `m`, distance `d = length(p − m)`, `glow = exp(−d·d·k)` with `k = 6–14`.
- Add a warm tint in linear space: `col += (uCream · 0.55 + uEmber · 0.45) · glow · 0.16 · uGlow`.
- For a large soft lamp use `k = 2–4`; for a highlight `k = 10–20`. Add a second, slower pointer
  (`lerp` at k≈2.5) for parallax depth if the page has multiple layers.
- Uniforms: `uPointer` (smoothed 0..1), `uGlow` (0..1 smoothed hover presence), `uLightColor`.
- JS: `k = 1 − exp(−5.5·dt)` for pointer, glow target 1 on move / 0 on leave; clamp delta.

```glsl
vec2 mp = (uPointer - 0.5) * vec2(aspect, 1.0);
float glow = exp(-dot(p - mp, p - mp) * 9.0);
col += uLightColor * glow * 0.18 * uGlow;
```

**Cost.** Low — 1 `exp`, two uniforms added to an existing shader.

**Fallback.** Disable on coarse pointers; keep `uGlow = 0` under reduced motion and let the static
light (from the poster/gradient) carry the composition. Make sure the glow never sits under body text
at > 10% brightness; text zones need scrim or `max` contrast checks.

**Pitfalls.** Raw pointer (no smoothing) feels twitchy; smoothing too slow (damping below ~2/s) feels
laggy; forgetting to fade on pointer leave; using screen pixels instead of aspect space (oval glow on
wide screens); double-applying gamma when adding a "light" colour as an sRGB hex in linear math.

## 4. Grid / dot field

**Concept.** A procedural dot matrix or line grid that subtly warps, brightens or ripples around the
pointer/scroll — a quiet technical/architectural backdrop for finance, infra, data and design-tool
brands. Can also form a low-res halftone portrait from a texture.

**Elevates vs cliché.** Elevates when the grid is tied to a metaphor (network, structure, score,
ledger) and stays low-contrast behind type. Cliché as a neon cyber grid horizon, or a moving dot-wave
that makes text unreadable. Use fewer, larger dots with a slow wave, not thousands of tiny noisy ones.

**Math / uniforms.**
- Tile space `g = p * uDensity` (density in cells per height); cell-local `f = fract(g) - 0.5`.
- Dot distance `d = length(f)`; radius modulated by field: `r = mix(0.10, 0.34, field)`.
- `dotMask = smoothstep(r, r - 0.06, d)` (soft edge by ~0.06 cell; for crisp anti-aliased edges use
  `fwidth(d)` in WebGL2).
- Field from pointer + slow wave: `field = 0.5 + 0.5·sin(g.x·0.35 + g.y·0.22 − uTime·0.5)`; add
  `exp(−length(p−m)²·8)·uHover` and a wave ripple `cos(length(p−m)·24 − uTime·3)` if desired.
- Also add a line-grid variant: thin bright lines where `abs(fract(g.x) − 0.5) < width` etc.
- Colours: `uBg`, `uDot`; dot alpha multiplied by vignette and grid falloff for edges.

```glsl
vec2 g = p * uDensity;
vec2 cell = fract(g) - 0.5;
float wave = 0.5 + 0.5 * sin(g.x * 0.35 + g.y * 0.22 - uTime * 0.5);
float prox = exp(-dot(p - m, p - m) * 8.0) * uHover;
float r = mix(0.10, 0.34, clamp(wave * 0.7 + prox, 0.0, 1.0));
float dotMask = smoothstep(r, r - 0.06, length(cell));
vec3 col = mix(uBg, uDot, dotMask * 0.85);
```

**Cost.** Low: ~10 ALU ops per pixel, no textures. Texture-based halftone adds one texture sample.

**Fallback.** Mobile: same shader at DPR 1, density scaled to viewport height (not fixed pixels) so
dots don't become sub-pixel. Reduced motion: static dot field poster or render one frame. Keep grid
contrast low so DOM type passes WCAG AA without a scrim.

**Pitfalls.** Fixed pixel density makes dots tiny on mobile; `fract`-based crisp dots alias without
derivative AA; the wave riding through text; using dot fields for data when real charts/labels are
needed; forgetting `colorspace_fragment` on `uDot` (hex looks wrong).

## 5. GPU particle field

**Concept.** One `THREE.Points` draw call of 8k–16k soft additive motes moving through a trig
curl-style flow: dust in a sunbeam, embers, pollen or a starfield. Pointer leans the cloud; colours
cross-fade cream → teal or ember → rust.

**Elevates vs cliché.** Elevates product/story heroes as an atmospheric depth layer with real
parallax. Cliché when particles form a generic rotating sphere/helix, fill the whole screen like
static noise, or have no palette/material tie to the brand. Give them a job: depth behind type, a
flow that suggests wind/heat/current, or an interactive reveal.

**Math / uniforms.**
- Per-particle base `position` on a hollow cloud/shell + `aSeed` (`x` phase, `y` weight 0.35..1).
- Flow: `F = vec3(sin(p.y·1.15 + t + s), sin(p.z·1.35 − 0.8t + 1.7s), sin(p.x·1.25 + 1.1t + 0.6s))`;
  `p += F · (0.22 + 0.50·uFlow) · (0.5 + weight)`.
- Slow orbit `ang = uTime·0.05·(0.4 + weight)` around Y; pointer lean adds `uPointerX·0.28·weight`.
- Size: `gl_PointSize = clamp(uSize·(0.35+0.65w)·uDpr / max(0.65, −mv.z), 1.0, 30.0·uDpr)`.
- Fragment: `core = smoothstep(0.5, 0.06, length(gl_PointCoord−0.5))`;
  `alpha = core² · twinkle(0.35..1) · weight`; additive blending, `depthWrite=false`.
- Uniforms: `uTime`, `uDpr`, `uSize`, `uFlow`, `uPointerX/Y`, `uColorA/B`; attributes `position`,
  `aSeed`.

```glsl
float s = aSeed.x * 6.2831853;
vec3 flow = vec3(sin(p.y * 1.15 + t + s), sin(p.z * 1.35 - t * 0.8 + s * 1.7), sin(p.x * 1.25 + t * 1.1 + s * 0.6));
p += flow * (0.22 + 0.50 * uFlow) * (0.5 + aSeed.y);
gl_PointSize = clamp(uSize * (0.35 + 0.65 * aSeed.y) * uDpr / max(0.65, -(modelViewMatrix * vec4(p, 1.0)).z), 1.0, 30.0 * uDpr);
```

**Cost.** Low GPU: one draw call, simple trig per vertex, small additive sprites. Fill rate is the
limit; 14k points comfortable desktop, 4.5k lowPower. True integrated curl-noise advection done on
the GPU (FBO ping-pong with position/velocity textures) gives trails/forces but costs two passes and
float targets.

**Fallback.** Low power: fewer points (≤ 4.5k), DPR 1, smaller size; reduce `uFlow` to 0.5. Reduced
motion: one still frame (fixed `uTime`) or static poster; pointer lean disabled. No WebGL: CSS
grain/gradient poster. Hide from screen readers.

**Pitfalls.** No size cap → a particle passing near plane becomes a giant quad; `frustumCulled` true
by default on displaced geometry (set false); allocating position arrays in render; additive blending
plus high alpha overdraw muddies dark backgrounds (keep alpha low, core small); additive blending with
tone mapping on (keep consistent — `toneMapped={false}`, `colorspace_fragment` once); forgetting DPR
in point size.

Reference: `assets/recipes/gpu-particles.tsx`.

## 6. Fake fluid / ink bloom (single pass)

**Concept.** Pointer velocity drags a wake through a dye field; ink blooms, marbles and settles when
the pointer rests. Built for CTA bands, manifestos and transition veils where the *feeling* of fluid
is the point — without a stable-fluids solver. If splat interaction is the product (a fluid toy),
budget a real FBO solver instead.

**Elevates vs cliché.** Elevates experimental culture, beauty, publishers and finance-as-ink when
palette is one saturated accent on a deep field (petrol/ember on ink, indigo on bone). Cliché as
rainbow dye on black, permanent max-energy swirling, or capturing scroll/touch so the page becomes
unusable on mobile. Real fluid becomes cliché when it is a full-screen screensaver not connected to
content.

**Math / uniforms.**
- Pointer velocity `v` in aspect space; `dir = normalize(v)`, `speed = clamp(|v|, 0, 2.2)`.
- Stretched wake: `tail = exp(−(across²·46 + along²·(1.8 if along>0 else 7.0)))`,
  `wake = tail·smoothstep(0.02, 0.9, speed)`; resting pool = `exp(−|d|²·20)·uHover`.
- Warp: `q = p·2.15`; `w = vec2(fbm3(q·0.85 + drift), fbm3(q·0.85 + offset))`; dye coordinates
  `q2 = q + (w − 0.5)·1.45 + dir·wake·0.62 − v·pool·0.12`.
- Dye `= fbm4(q2·1.22 + …)`; striation `= fbm3(vec2(q2.x·3.1 + dye·1.9, q2.y·0.62 − t))`; body and
  crest map through `uDeep`, `uMid`, `uFoam`, `uGlow`.
- JS: pointer target + velocity (uv/s clamped ±2), decay target velocity to zero after 80 ms rest;
  damp position at ~7/s and velocity at ~8/s; clamp dt.
- Uniforms: `uResolution`, `uTime`, `uPointer`, `uPointerVel`, `uHover`, `uDeep`, `uMid`, `uFoam`,
  `uGlow`.

```glsl
vec2 q = p * 2.15;
vec2 w = vec2(fbm3(q * 0.85 + vec2(t, -t * 0.6) + 3.1), fbm3(q * 0.85 + vec2(5.2 - t * 0.5, 1.3 + t) + 8.4));
vec2 q2 = q + (w - 0.5) * 1.45 + dir * wake * 0.62 - vel * pool * 0.12;
float dye = fbm4(q2 * 1.22 + vec2(-t * 0.7, t * 0.35) + wake * 0.55);
float striation = fbm3(vec2(q2.x * 3.1 + dye * 1.9, q2.y * 0.62 - t * 0.8));
vec3 col = mix(uDeep, uMid, smoothstep(0.24, 0.86, dye * 0.72 + striation * 0.34));
col = mix(col, uFoam, pow(smoothstep(0.55, 0.95, striation + dye * 0.22 + wake * 0.16), 2.3) * 0.46 + wake * 0.20);
```

**Cost.** Fake: medium–high (~14 noise samples/px, one pass). Real stable fluids: high — 20+
full-screen passes/frame (splat, curl/vorticity, divergence, 20–40 Jacobi iterations, gradient
subtract, advect velocity & dye, display) on half-float targets. If real fluid is required: 256–512 px
velocity sim, 512–1024 px dye, 2–6 Jacobi iterations mobile, 20–40 desktop, no CPU readbacks, mount
only in view, `EXT_color_buffer_float`/half-float support check.

**Fallback.** Mobile/low power: render the fake effect at DPR 1 or pre-render an 8 s looping muted
video (often cheaper than fbm on a phone). Touch: no hover wake; either autoplay a gentle ambient
drift or show poster. Reduced motion: poster/static ink artwork with CSS grain; never auto-animate a
full-bleed fluid. Save-Data: poster.

**Pitfalls.** Mixing pixel deltas with UV units (wake explodes on retina); velocity never decaying;
touch handlers blocking scroll; full viewport FBOs at DPR 2 for real fluid; forgetting `dt` clamp
after tab resume (solver explodes); text over fluid without scrim; 2D fbm loops with too many octaves
in the fragment shader on mobile.

## 7. Raymarched orb / glass orb (and dot-globe variant)

**Concept.** A single iconic object: a glass sphere refracting bold props behind it (ember arc, teal
ring, cream disc), or a raymarched SDF orb with fake refraction/iridescence in one fullscreen pass.
A dot-globe variant (Fibonacci-sampled points) fits networks/global brands.

**Elevates vs cliché.** Elevates product launches, luxury tech, fragrance and music tools when the
object is art-directed (palette, props, light strips, composition) and the poster still looks like a
campaign key visual. Cliché: a glass torus knot with default studio HDRI, rainbow reflections and
max bloom; a chrome ball with no props to refract; default sample GLTF.

**Math / uniforms.**
- Glass (Drei `MeshTransmissionMaterial`): extra scene pass; `samples` 6 desktop / 3 low power,
  `resolution` 512 / 256, `thickness ~1.1`, `roughness 0.06`, `ior 1.46`,
  `chromaticAberration 0.04–0.06`, `distortion 0.2–0.35`, `temporalDistortion ≤ 0.04`,
  `backside={false}`. Keep one transmissive object.
- Raymarched sphere: ray `rd`, origin `ro`, centre `c`, radius `R`:
  `t = dot(c−ro, rd)`, `d2 = dot(c−ro,c−ro) − t²`; miss if `d2 > R²`; hit
  `ro + rd·(t − sqrt(R² − d²))`; normal `normalize(hit − c)`; fake refract
  `refract(rd, n, 1.0/1.45)` then sample a procedural background/gradient. One orb in one pass.
- Metaballs: smooth-min `h = clamp(0.5 + 0.5·(b−a)/k, 0, 1)`, `smin = mix(b,a,h) − k·h·(1−h)`;
  raymarch the SDF; keep 2–4 blobs and 48–64 steps max.
- Dot globe: Fibonacci sphere `phi = acos(1 − 2(i+0.5)/N)`, `theta = PI·(1+sqrt(5))·i`; rotate,
  cull back-facing dots with `dot(n, viewDir) > 0`, size by facing; one Points draw call.
- Uniforms (raymarch variant): `uTime`, `uResolution`, `uOrbPos`, `uRadius`, `uIOR`, palette.

```glsl
// Raymarched sphere hit test with fake refraction
float t = dot(orbPos - ro, rd);
float d2 = dot(orbPos - ro, orbPos - ro) - t * t;
if (d2 > orbRadius * orbRadius) { /* background */ }
vec3 hit = ro + rd * (t - sqrt(orbRadius * orbRadius - d2));
vec3 n = normalize(hit - orbPos);
vec3 refr = refract(rd, n, 1.0 / 1.45);
vec3 col = mix(uTint, uGlow, 0.5 + 0.5 * refr.y) + pow(1.0 - max(dot(n, -rd), 0.0), 3.0) * uRim;
```

**Cost.** Glass: high (extra scene render + refraction samples) — one hero object only. Raymarch orb:
medium–high (one pass, but per-pixel SDF steps: 32–64). Dot globe: low–medium (one Points draw call;
2k–8k dots desktop, 1–2k mobile).

**Fallback.** Glass: lowPower branch → dark `meshPhysicalMaterial` with baked env, no transmission
pass; or static poster of the hero frame. Reduced motion: still frame/poster, no idle bob. No WebGL:
poster. Raymarch: halve steps/DPR. Dot globe: 1–2k points or SVG map. Keep DOM headline outside the
orb's refractive centre and never put essential copy behind glass.

**Pitfalls.** No env map → black metal/glass; static Lightformers with `frames` left infinite
(re-bakes cube map each frame); full-screen refraction buffer at DPR 2; multiple transmissive
materials; DOM text over moving glass (contrast); `temporalDistortion` making the object "boil";
forgetting background props for glass (refraction is invisible against flat dark).

Reference: `assets/recipes/glass-orb.tsx`; materials in `06-materials-and-postprocessing.md`.
