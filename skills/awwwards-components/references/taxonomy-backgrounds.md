# Backgrounds, Shaders & Generative Atmosphere Taxonomy (Family D — 34 patterns)

## Contents

- Ground rules
- 3A. Gradient, light & marker fields (cheap, brand-safe)
- 3B. Particles, sky & 3D objects
- 3C. Grids, cells, contours & glyph fields
- 3D. Fluids, lines, refraction & texture (GPU-heavy craft)
- Choosing the technique (build vs hand off)
- Readability & compositing rules (non-negotiable)
- When it elevates vs. when it's cliché
- Designer-knob conventions and defaults (per instance)
- Pre-ship checklist (backgrounds)

A background has one job: make the foreground feel inevitable. It earns its GPU cost only
when it carries the brand's material (paper, night glow, chrome, ink, silk, grid) — never
because "a shader would be cool". In the corpus, backgrounds + shaders are the largest visual
family (React Bits: 67 backgrounds, 59 of them raw WebGL2; 21st.dev: 606 backgrounds + 748
shaders). That volume is also why they are the easiest thing to make generic.

## Ground rules

- **Tier ladder for atmosphere:** CSS gradients/patterns (cheapest, 95% of needs) →
  CSS + SVG (grids, lines, masks, turbulence) → Canvas 2D (particles, glyphs, bursts) →
  OGL / three.js / raw WebGL2 (only for continuous fields, refraction, fluid, distortion).
- **Cost tiers:** `low` = paint/compositor only (CSS), no rAF. `med` = one Canvas 2D or small
  DOM rAF loop, DPR ≤ 2, pause offscreen. `high` = WebGL context + shader, carve out GPU/battery
  budget, lazy mount, static fallback, reduced-motion still.
- **Every background ships a still.** CSS gradient / static noise / poster image / first
  shader frame (rendered once) is the fallback for no-WebGL, reduced motion, low-power,
  error, SSR and before hydration. Text over any background sits on a DOM layer with a scrim
  or gradient mask — never baked into the canvas.
- **Backgrounds are `aria-hidden` + `pointer-events: none`** unless the pattern is an
  intentional interactive toy (then interactive content has a DOM equivalent and keyboard path).
- **Controls follow the same vocabulary across libraries:** `colorStops`/`colors`,
  `speed`, `amplitude`, `scale`, `intensity`, `glow`, `opacity`, `grain`/`noise`,
  `layers`, `direction`, `shape`, `interactive`/`mouseInteraction`, `paused`, `intro`,
  `lightMode`/`theme`, `dpr`, `className`, `style`, `children` (for foreground content).
  Eight to fourteen knobs is the sweet spot; defaults must look finished.

---

## 3A. Gradient, light & marker fields (cheap, brand-safe)

| ID | Pattern | Visual idea | Technique | Cost | Fallback | Elevates / cliché | Key controls |
|---|---|---|---|---|---|---|---|
| D1 | Aurora mesh | Soft layered colour bands drifting slowly at top of a section | CSS blurred radial blobs (`med` only if animated filters) or raw WebGL2 fragment shader for smooth noise | low (CSS) / med (animated) / high (shader) | Static multi-stop CSS gradient; CSS blobs are already the fallback | Elevates dark product/editorial heroes when palette is 2–3 brand hues + noise. Cliché when it's purple→blue on every AI landing page, or repeats in every section | `colorStops[3–5]`, `amplitude`, `blend`, `speed`, `height`, `glow`, `layers`, `direction`, `opacity`, `mouseInteraction`, `paused`, `dpr` |
| D30 | Mesh gradient (static) | Layered radial gradients forming a calm, expensive colour field | CSS (`background: radial-gradient(...) ×3–4` or conic) | low | Solid token colour | Elevates when derived from brand material (warm paper, cold steel) with tasteful off-centre composition; cliché when it's the default "AI purple blob" or when it fights a D1 on the same page | `colors[]`, blob positions/sizes (CSS vars), `grain` overlay, contrast scrim |
| D31 | Noise-textured surface | Film grain/paper tooth overlay that makes flat fills feel printed | CSS inline SVG `feTurbulence` data-URI or generated noise PNG tiled; optional blend | low | Base flat fill (noise optional) | Elevates editorial/print/luxury surfaces and hides gradient banding; cliché when noise opacity is visible as "dirty screen" or applied to tiny text | opacity (0.03–0.09), frequency, blend mode, tile size; keep `pointer-events:none` |
| D32 | Light pillar / corner rays | A volumetric shaft of light igniting from one corner/edge with haze | CSS conic/linear gradients + blur for simple shafts; raw WebGL2 shader for volumetric rays | low (CSS) / high (shader) | Static diagonal gradient | Elevates launch heroes and "reveal" moments; cliché as generic god-rays behind every title or combined with aurora + particles | `origin` (edge/corner), `intensity`, `spread`, `blend`, `color`, `haze`, `speed`, `paused` |
| D3 | Beams / light rays | Volumetric streaks or line beams sweeping along paths, optionally pointer-aware | SVG lines + CSS animation (cheap), Canvas, or raw WebGL2/OGL for volumetric rays | low–med (SVG/CSS) / high (shader) | Static SVG ray paths at low opacity | Elevates 404, announcement, hero backdrop with a single direction; cliché when animated beams decorate dashboards or every section divider | `beamWidth`, `beamNumber`, `length`, `colorFrom/colorTo`, `speed`, `tilt`, `rotation`, `intensity`, `pointerFollow` |
| D26 | Gradient blinds / fluted glass | Vertical gradient slats or ribbed glass refracting light behind content | CSS repeating-linear-gradient + mask (cheap); WebGL for real refraction | low (CSS) | Static striped gradient | Elevates product/architecture heroes (rhythm + material); cliché when stripes cross body copy or fake "glass" without backdrop blur | `slats` count, `angle`, `width`, `softness`, `colors[]`, `refraction` (WebGL only), `speed` |
| D25 | Cursor spotlight background | Dark flat surface with a soft radial light tracking the pointer | CSS vars + one pointer handler (or radial-gradient `--mx/--my`) | low | Static centred radial glow | Elevates bento/feature sections and dark SaaS pages that need interactivity without a shader; cliché when light is huge, neon, or flashes on every pointer move | `size` (radius 300–600px), `intensity`/`opacity`, `color`, fallback centred position; disable on touch |
| D29 | Animated border wrapper | Conic gradient light travelling around the border of any card/container | CSS `@property --angle` + conic-gradient + mask composite | low | Static 1px gradient border or solid hairline | Elevates one focal/popular card or active state; cliché on every card in a grid or thick glowing rainbow borders | `angle` speed (3–8s), `thickness` (1–2px), `colors[]`, `radius`, `glow` (blurred duplicate); reduced motion static gradient |
| D28 | SVG background lines | Flowing SVG paths/bezier beams filling a hero behind text | Inline SVG paths + CSS dash/translate animation or Motion path draw | low | Static SVG lines | Elevates tech/infra heroes where lines suggest flow/connectivity; cliché as random "tech lines" with no relation to the diagram/content | path count, stroke width, opacity, `direction`, draw speed, fade mask near text |

## 3B. Particles, sky & 3D objects

| ID | Pattern | Visual idea | Technique | Cost | Fallback | Elevates / cliché | Key controls |
|---|---|---|---|---|---|---|---|
| D2 | Particles / starfield | Drifting 3D particle field with glow, parallax, pointer attraction/repulsion | Canvas 2D for ≤ ~1–2k dots; WebGL/OGL for 10k+ glowing points | med (Canvas) / high (WebGL) | Static starfield image or CSS radial dots; reduced motion freezes drift | Elevates space/ambient/product hero when density is restrained and palette matches material; cliché as default "confetti dots" on every dark page, or reacting violently to cursor | `count` (cap by width), `size`, `speed`, `color(s)`, `twinkle`, `drift`, `link` lines (use sparingly), `interaction`/`repel`, `dpr`, `paused` |
| D20 | Weather ambience | Snow, rain, meteor streaks or petals falling in depth layers | Canvas 2D (best) or WebGL for many flakes | med | Static gradient + a few CSS flecks; reduced motion none | Elevates seasonal/campaign/event pages with commitment to the theme; cliché on product pages (distracting over text, heavy on mobile) | `variant` (`snow` / `rain` / `meteors` / `petals`), `density`, `speed`, `wind`, `size`, `depthLayers`, `color`, `paused` |
| D18 | Interactive globe | Dotted/point globe with arcs, pins or labels rotating | three.js/R3F + cobe, or OGL/raw WebGL points-on-sphere | high | Static SVG globe illustration or 2D dotted map | Elevates "global network / customers / infra" stories with real locations; cliché as a decorative spinning globe with no data meaning | `points` density, `color`, `autoRotate`, `speed`, `markers[]`, `arcs[]`, `interactive` drag, `scale`, `paused`, `dpr` |
| D19 | 3D shape fields | Cubes, shards, spheres or tori drifting in 3D space with depth fog | three.js/R3F or raw WebGL instancing | high | CSS gradient + a few SVG shapes | Elevates creative/3D-tool/product launches; cliché when generic floating cubes have no relation to the product and tank mobile FPS | `shape` (`cube` / `shard` / `sphere`), `count`, `spread`, `speed`, `rotation`, `color`, `fog`, `lights`, `dpr` |
| D27 | Confetti / burst | Physics confetti, fireworks or particle explosion on success/celebration | Canvas 2D overlay or tiny canvas-confetti-style original implementation | med (short-lived) | Static success illustration / none | Elevates milestone, pricing "deal", onboarding success moments; cliché on every page load or as constant celebration | `particleCount`, `spread`, `origin`, `colors[]`, `gravity`, `decay`, `scalar`, `disableForReducedMotion` |
| D10 | Orb / glowing ring | Swirling emissive ring/sphere that breathes, trails an orbiting light and reaches toward cursor | Raw WebGL2 fragment shader (cheapest for glow) | high | CSS radial-gradient orb with blur + animation paused/static | Elevates AI/voice/agent products (brand mascot energy) when singular and well art-directed; cliché as unlabeled "AI blob" placeholder | `colors[]`, `size`, `speed`, `glow`, `intensity`, `hoverStrength`, `paused`, `dpr`, `shape` (ring/orb) |
| D15 | Hyperspeed / warp tunnel | Light-streak highway or tunnel that accelerates into warp on press/hover | Raw WebGL2/OGL shader with perspective streaks | high | Static radial streak image / CSS gradient | Elevates launch/event/retro-tech pages with one moment of speed; cliché on corporate SaaS and as an unclear CTA trigger | `speed`, `boost`/`boostStrength`, `streakWidth`, `colors[]`, `distortion`, `fov`, `planeCount`, `paused` |

## 3C. Grids, cells, contours & glyph fields

| ID | Pattern | Visual idea | Technique | Cost | Fallback | Elevates / cliché | Key controls |
|---|---|---|---|---|---|---|---|
| D4 | Animated grid / dot pattern | Grid cells or dots drift, pulse or light up under the cursor; some cells highlighted | SVG pattern or CSS `background-image` grid + CSS vars; Canvas for mask reveal | low | Static 1px grid or dot tile | Elevates technical/structured brands (pairs with bento); cliché when combined with glowing purple or when the grid is pure filler | `cellSize`, `dotSize`/`strokeWidth`, `color`, `mask` (radial fade), `highlight` cells, `pointerFollow`, `speed` |
| D5 | Retro grid | Perspective synthwave floor scrolling toward a horizon | CSS 3D `rotateX` plane + animated background-position (cheap) | low | Static perspective grid | Elevates gaming/event/retro pages when deliberate with type/palette; cliché if neon magenta/cyan default without brand reason | `horizon`, `planeColor`, `lineColor`, `speed`, `fade` (mask), `glow`, `perspective` |
| D6 | Ripple / wire grid | Crisp grid bends and glows as waves pass through it | Raw WebGL2 shader (or Canvas) | high | Static SVG grid | Elevates "signal/infra/data" hero with motion tied to product story; cliché as generic tech background behind unrelated copy | `waveAmplitude`, `waveSpeed`, `rippleCount`, `lineColor`, `glow`, `mouseInteraction`, `paused` |
| D17 | Topography contours | Glowing contour-line landscape that rises under cursor and pulses on click | Raw WebGL2 shader for true 3D contours; SVG static fallback | high | Static SVG topographic lines | Elevates terrain/hardware/sound brands with a strong material concept; cliché as random animated lines lacking composition | `contourDensity`, `elevation`, `lineColor`, `glow`, `hoverStrength`, `clickPulse`, `speed`, `paused` |
| D21 | Voronoi / cells | Animated cellular/Voronoi pattern with pointer-lit edges | WebGL shader or Canvas 2D | high | Static SVG voronoi cells | Elevates bio/glass/network themes; cliché when busy behind text or used because "generative" | `scale` (cell count), `edgeWidth`, `speed`, `color`, `lightMode`, `hoverGlow`, `dpr` |
| D22 | ASCII / glyph field | Field of letters/symbols flickering, scrambling and swirling, pointer-aware | Canvas 2D (grid of glyphs) or WebGL glyph atlas | med (Canvas) / high (WebGL) | Static typographic pattern / plain gradient | Elevates developer tools, music/rave/cyber, AI "raw model" storytelling; cliché when unreadable text competes with the headline or is overused | `font`/`charset`, `cellSize`, `color`, `color2`, `density`, `speed`, `interaction`, `clickRipple`, `variant` (matrix/ripple/glitch) |
| D16 | Scanner / radar / CRT | Sweeping radar beam with phosphor persistence, interference lines, CRT finish | Canvas 2D (cheapest) or WebGL for scanlines/curvature | med (Canvas) | Static radar/circle graphic | Elevates security/observability/retro-computing pages with specific data; cliché as purely decorative "hacker" screen | `sweepSpeed`, `gridColor`, `blipColor`, `scanlines`, `noise`, `curvature`, `pointerLens`, `paused` |

## 3D. Fluids, lines, refraction & texture (GPU-heavy craft)

| ID | Pattern | Visual idea | Technique | Cost | Fallback | Elevates / cliché | Key controls |
|---|---|---|---|---|---|---|---|
| D7 | Silk / line waves | Fine flowing lines or satin folds with glossy highlights | Raw WebGL2 shader / OGL; Canvas for sparse lines | high | Static SVG/CSS gradient folds | Elevates premium/finance/beauty brands where material = silk/water; cliché as generic "wave lines" behind every SaaS hero | `color`, `colors[]`, `speed`, `amplitude`, `bandCount`/`density`, `thickness`, `glow`, `waveAmplitude`, `mouseInteraction` |
| D8 | Liquid chrome / molten metal | Reflective liquid ribbons, caustic filaments or chrome pool swirling | Raw WebGL2/OGL fragment shader with fake environment/normal noise | high | Static chrome/metallic gradient image | Elevates fashion/music/launch/3D-tool brands with a bold material position; cliché when paired with default glossy glass cards or low-contrast white text | `colors[]`, `speed`, `scale`, `distortion`, `flow`, `light`, `chromatic`, `mouseInteraction`, `paused` |
| D9 | Iridescence / prism | Thin-film spectral colours on a warped plane or rotating prism | Raw WebGL2 shader | high | Static iridescent CSS conic gradient with blur | Elevates beauty/AR/creative tools; cliché as rainbow gradient on generic cards — keep it as full-bleed atmosphere or one hero object | `color`, `colors[]`, `speed`, `amplitude`, `saturation`, `rotation`, `shape`, `layers` |
| D11 | Paper-shader presets | Named shader presets (smoke, flow field, caustics, mesh drift, halftone, gem smoke…) | WebGL library/paper-shader style fragment groups | high | Static frame / CSS gradient per preset | Elevates when a preset matches the brand metaphor exactly (smoke for fragrance, caustics for water); cliché as stock "shader of the week" unrelated to content | `preset`, `colors[]`, `scale`, `speed`, `intensity`, `grain`, `mask`, `paused` |
| D12 | Metaballs / goo | Merging organic blobs with soft liquid edges | WebGL shader (smooth-min spheres) or CSS `filter: blur + contrast` (simple) | med (CSS trick) / high (shader) | Static blob SVG | Elevates playful/AI/liquid brands; cliché as endless lava-lamp background behind serious copy | `blobCount`, `colors[]`, `speed`, `viscosity`/`blend`, `scale`, `glow`, `mouseInteraction` |
| D23 | Fluid / plasma wave | Plasma ribbons, swirling liquid or cursor-stirred fluid with velocity colour | WebGL simulation/advection shader | high | Static layered gradient | Elevates event/creative-tech hero as the main moment; cliché if it runs behind long readable sections or auto-loops without pause | `colors[]`, `speed`, `intensity`, `distortion`, `swirl`, `viscosity`, `glow`, `mouseInteraction`, `paused` |
| D24 | Image ripple / distortion | Hover or scroll deforms an image via shader displacement | WebGL image plane (OGL/R3F/raw), texture from local image | high (per instance) | Plain `<img>` with CSS `scale` on hover | Elevates portfolio/case-study/product media cards with tactile distortion; cliché when every thumbnail wobbles or images require CORS tainting | `intensity`, `radius`, `speed`, `mode` (ripple/halftone/pixel), `image`, `alt`, `dpr`, `paused` |
| D34 | Fluid glass overlay | Refractive glass pane/lens hovering above content | WebGL only for real refraction; CSS `backdrop-filter` is the cheap approximation | high (true) / low (CSS) | CSS frosted overlay | Elevates Apple-adjacent hardware/hero moments where glass is a brand material; cliché as glassmorphism on every card with no scene behind it | `refraction`, `blur`, `thickness`, `tint`, `shape` (lens/pane), `pointerFollow`, fallback opacity |
| D14 | Noise / grain | Animated film grain or static paper grain layer | CSS inline SVG turbulence / tiled PNG; Canvas for animated grain | low | Static grain tile | Elevates almost any dark or photographic surface at 3–8% opacity; cliché when strong enough to look like compression artifacts or over flat white | `opacity`, `animated`, `blend`, `density`/frequency, `tile`; pause when reduced motion |
| D13 | Dither / halftone | Ordered dithering, CMYK dots, pixelated gradients | Canvas 2D (cheap image/dot grid) or WebGL post-process | med (Canvas) / high (shader) | Nearest static halftone PNG or plain gradient | Elevates retro/print/creative-tool brands and low-bandwidth aesthetics; cliché as generic pixel noise behind text | `pattern` (bayer/halftone/cmyk), `scale`/pixelSize, `colorA/colorB`, `contrast`, `speed`, `image` source |
| D33 | Image dithering reveal | Image is revealed through a growing dither/halftone/noise mask on scroll or load | WebGL shader with mask progress uniform; Canvas fallback | high (or Canvas med) | Plain image shown directly | Elevates editorial/portfolio image entrances with a print/digital tension; cliché when every image on the page does it or when it delays the LCP image | `image`, `alt`, `progress` (scroll/hover), `pixelSize`, `pattern`, `softness`, `dpr` |

---

## Choosing the technique (build vs hand off)

| Need | Use | Hand off when |
|---|---|---|
| Brand-coloured atmosphere, subtle depth, section separation | **CSS gradient / SVG pattern / noise tile** (D30, D31, D4, D28, D25, D29) | Never — these are component-level and cheap |
| Interactive light, pointer-follow, grid glow | **CSS vars + one pointer listener** (D25, D4) | If it becomes a full WebGL scene or needs full-screen post-processing → `awwwards-webgl` |
| Dots, snow, confetti, glyph grids, radar, halftone | **Canvas 2D** (D2 small, D20, D22, D16, D27, D13) | > ~2k particles or custom blends → WebGL |
| Continuous organic fields, fluid, chrome, iridescence, refraction, 3D objects, distortion | **WebGL (OGL/three/R3F or raw WebGL2)** (D1 shader, D3 shader, D6, D8, D9, D10, D11, D12, D15, D17, D21, D23, D24, D34, D18, D19, D33) | Complex scenes, 3D models, scroll-driven choreography, post-processing, multiple scenes → `awwwards-webgl` (follow its fallback discipline); scroll-driven scrubbing → `awwwards-motion` for timeline, `awwwards-webgl` for renderer |
| Hero background composition + headline layout | Component recipe with CSS fallback + optional shader slot | If it's the page's signature moment and spans multiple sections → hand to `awwwards-webgl` + `awwwards-motion`; keep text/layout in `awwwards-components` |

**WebGL component minimum bar (all rows marked high):** dynamic import / lazy mount with
`ssr: false`; poster or CSS fallback behind; `aria-hidden` canvas + DOM content; DPR clamped
`min(devicePixelRatio, 2)` (often 1.5); pause on IntersectionObserver out-of-view, `visibilitychange`,
and `paused` prop; `ResizeObserver` for canvas size; context-lost handler that reveals fallback;
reduced-motion renders one static frame (or fallback); shader compile errors caught and fallback
shown; no per-frame React state; uniform updates only; cleanup `deleteProgram`/buffers/textures,
cancel rAF, disconnect observers; no pointer capture, no scroll hijacking.

## Readability & compositing rules (non-negotiable)

1. **Two layers, never one:** background canvas/shader sits in its own absolutely-positioned
   layer (`inset: 0; z-index: 0; pointer-events: none`); content lives in normal flow above
   (`relative z-10`). Text is never painted by the shader unless it is a decorative title
   duplicate with an accessible DOM twin.
2. **Scrim budget:** if headline contrast over the moving field is borderline at any frame,
   add a directional scrim (`linear-gradient(to top, var(--bg) 10%, transparent 65%)` or a
   radial darkening behind text) or a subtle text-shadow; check contrast against the
   brightest frame, not the average.
3. **Height & placement:** full-bleed atmosphere belongs in heroes/CTA bands/between-section
   interstitials, not behind long-form reading. Constrain with `max-height` / section height
   and fade into the page field at edges (`mask-image` top/bottom).
4. **Palette discipline:** derive `colors[]` defaults from direction tokens; cap the animated
   palette at 2–3 hues plus background. Avoid letting a shader introduce a rogue neon.
5. **One atmosphere per view:** do not stack aurora + particles + grain + spotlight + beams;
   pick one primary background and at most one texture overlay (grain @ 3–6%).

## When it elevates vs. when it's cliché

- **Elevates:** the pattern is named in the brand direction (e.g., "bloom on black", "silk
  ledger", "blueprint grid", "risograph grain"); it is slow, low-contrast, and recedes behind
  copy; it appears once at a structural moment (hero, transition, success); its controls in
  the demo are tuned (not library defaults); it degrades gracefully to a designed still.
- **Cliché:** default neon mesh gradient + particle field + glass cards + purple CTA; 3D
  floating cubes with no product tie; shader running on every section; scroll-hijacking
  warp; glow strong enough to hurt text contrast; "AI orb" with no label; animated noise
  making text shimmer; shader added before content and hierarchy exist.
- **Signature-detail question:** can you name the *one* atmospheric idea in a sentence
  ("a single slow aurora band at the top of a black hero")? If it's a list, cut until it is.

## Designer-knob conventions and defaults (per instance)

| Knob group | Props | Default posture |
|---|---|---|
| Colour | `colors` / `colorStops`, `color`, `lightMode` | 2–3 tokens from brand; never raw library rainbow |
| Motion | `speed`, `amplitude`, `scale`, `rotation`, `direction` | Slow enough to feel ambient (period 8–20s), never strobing |
| Interaction | `mouseInteraction` / `interactive`, `followStrength` | Subtle (light shifts, gentle parallax); off on touch |
| Composition | `layers`, `density`, `blur`, `glow`, `opacity`, `mask` | Low contrast; mask fades edges into page |
| Safety | `paused`, `dpr`, `reducedMotionFallback`, `poster` | Pause offscreen; dpr ≤ 2; reduced-motion still |

## Pre-ship checklist (backgrounds)

- [ ] Still fallback (CSS/poster/first frame) visible with no JS, no WebGL, reduced motion.
- [ ] Canvas/shader layer `aria-hidden`, `pointer-events:none`, content in DOM above; contrast
      checked on brightest frame.
- [ ] rAF loop pauses offscreen + hidden tab + when `paused`; single loop; no React state per frame;
      observers/rAF/listeners/GL resources cleaned on unmount; StrictMode-safe.
- [ ] Canvas sized via ResizeObserver × clamped DPR; no blurry resize; no layout shift (fixed
      `aspect-ratio`/`min-height`/absolute layer).
- [ ] Palette/controls come from tokens; no default purple; one atmosphere per section.
- [ ] Mobile: reduced density/shader cost, no horizontal overflow, scroll stays smooth; touch
      fallback for pointer interaction.
- [ ] If WebGL: dynamic import, error boundary / context-lost fallback, compiled shader failure
      path; if the idea spans sections or needs a timeline, hand off to `awwwards-webgl` /
      `awwwards-motion` instead of duplicating their systems here.
