# Text Effects Taxonomy (Family A — 34 patterns)

## Contents

- Ground rules before choosing a pattern
- 1A. Reveal & mask — "content arrives" (A1, A2, A21, A24, A25, A28, A31, A33)
- 1B. Decode, signal & craft — "text as data" (A3, A8, A16, A17, A26, A27, A30, A32)
- 1C. Numbers, counts & ticking (A7, A34)
- 1D. Kinetic &amp; ambient — "type that performs" (A4, A5, A6, A9, A10, A11, A12, A13, A14, A15, A18, A19, A20, A29)
- 1E. Scroll-linked type (A22, A23)
- Choosing one (quick guide)

Text is the highest-leverage surface in showcase UI: one well-timed headline effect reads as
"art direction", five stacked together read as a template. Pick **one** effect per view,
let the rest of the type be still, and keep the real string in the DOM.

## Ground rules before choosing a pattern

- **Tiers (lightest first):** `CSS` (keyframes/transitions/`@property`/scroll-driven CSS) →
  `Motion` (`motion/react` variants, `useInView`, springs) → `GSAP` (SplitText/ScrollTrigger
  for timelines, pinning, scrub) → `Canvas` (2D/SVG path for particles, physics, drawing) →
  `WebGL` (glyph field/ink/distortion; only if the idea needs GPU).
- **Split only display text.** Char/word splits are for short display lines (≤ ~14 words).
  Never split body paragraphs, form labels, nav links or anything translated at runtime
  without re-splitting on resize/font-load; prefer CSS lines or explicit `lines[]` props.
- **Accessible text stays text.** Each token is a real `<span>` in a real heading/paragraph.
  When an effect scrambles, draws or hides letters temporarily, expose the final string via a
  visually hidden copy / `aria-label` on the wrapper and mark the animated copy
  `aria-hidden="true"` only for the duration of the effect (or always, if the hidden twin is
  selectable). Keep DOM order = reading order.
- **Reduced motion = final state, immediately.** No fade-from-zero, no scramble, no loop.
  Implement with `useReducedMotion()` or `matchMedia('(prefers-reduced-motion: reduce)')`;
  the reduced-motion branch renders the finished composition, not a slower version.
- **No hidden content without JS.** Prefer rendering visible text and adding `data-ready`
  classes after mount/observer; if animating from `opacity: 0`, only arm it in an effect
  after the element exists (see `07-agnostic-specs-and-vanilla.md` §3.1).
- **Layout stability:** mask wrappers use `overflow: clip` + `padding-block` compensation for
  descenders; reserve height for flip/split lines; never animate `font-size`, `width` or
  `letter-spacing` per frame.

---

## 1A. Reveal & mask — "content arrives" (A1, A2, A21, A24, A25, A28, A31, A33)

Masked line/word rise is the default because it is legible at every instant: the text is
already in place, only the mask moves.

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Key implementation idea | A11y & reduced motion |
|---|---|---|---|---|---|---|
| A1 | Split reveal | Lines/words/chars stagger up through a mask (rise, fade, flip, blur, wave) | Hero/section titles, short quotes, step intros. Avoid on long copy, dense tables, or alongside A3/A4 | CSS or Motion; GSAP for complex timelines | Each line: `overflow: clip` wrapper, inner span starts `translateY(105%)`; stagger via `--i` delay or Motion variants (`staggerChildren: 0.045`). Prefer explicit `lines[]` or CSS `display: block` words | Text intact in DOM; static transform `none` on reduced motion; `aria-label` only if tokens get jumbled |
| A2 | Blur-in reveal | Words resolve from blur + small offset to crisp focus, in sequence | Editorial headlines, AI/product hero copy, quieter than A1. Avoid tiny labels and body text (blur reads as lag) | Motion or CSS | Per-word spans, `filter: blur(10px) → 0` + `translateY(12px) → 0`; single `whileInView` per word via stagger; cap blur ≤ 12px for legibility | On reduced motion render unblurred immediately; never blur interactive text; check contrast mid-animation |
| A21 | Masked heading reveal | Heading is revealed by an image/colour clip mask that sweeps or wipes away | Art-directed heroes, big statements over media. Avoid for UI headings that must be read in <1s or when mask asset is decorative filler | CSS (`clip-path`/mask) or Motion | `clip-path: inset(0 100% 0 0)` → `inset(0)`, or text `background-clip: text` over an animated media layer. Use a `--reveal` custom property animated via keyframes | Keep final text in DOM (mask is visual); reduced motion = no clip; ensure text contrast against the revealed media |
| A24 | Echo / ghost trail | Offset ghost copies trail behind text and collapse into the final word | Launch title, short 1–3 word statements. Avoid any paragraph or fast-scrolling context | CSS or Motion | 2–3 `aria-hidden` duplicate layers with increasing `x/y`, opacity decaying, animated to `translate(0)`; base text always on top | Duplicates `aria-hidden`; reduced motion hides clones; keep blur/opacity low for GPU cost |
| A25 | Fold / flap reveal | Characters fold in 3D (rotateX) or flip-board column by column | Numeric/title moments, departures-board mood. Avoid body copy and rapid re-triggers | CSS 3D or Canvas for true split-flap | Per-char wrapper `perspective`, inner rotateX(±90°) with `transform-origin` bottom/top; CSS or Motion stagger; true split-flap needs 2 halves + canvas/DOM clip | Static text on reduced motion; don't loop offscreen; ensure chars aren't `aria-hidden` individually unless wrapper has label |
| A28 | Marker highlight sweep | Colour bar wipes behind a phrase as it enters view | Key phrase within a longer heading, quote pull-lines. Avoid multiple highlights per heading or brand-critical CTA text | CSS | Inline `<mark>`-like span with `background: linear-gradient(var(--accent), var(--accent)) 0 85% / 0% 0.35em no-repeat`, animate `background-size` to `100%` on in-view class | Underlying text stays high contrast; reduced motion shows full highlight; use `box-decoration-break: clone` for wrapped lines |
| A31 | Staggered hover lift | Letters/words lift or wave away from the pointer on hover | Short nav wordmarks, 1–2 word logos, playful headings. Avoid touch-first pages and anything keyboard-critical | CSS (+ tiny pointer JS) or Motion | Per-letter spans; on pointer move add delay by index or distance; transform `translateY(-0.18em) rotate(-2deg)`; reset on leave | Hover-only must be additive — never the only cue; keyboard focus shows static state; reduced motion = no lift |
| A33 | Gradient stroke outline | Animated conic/linear gradient traces the outline of display type | Hero statement on dark surfaces, event/festival titles. Avoid thin serif strokes and small type (breaks up) | CSS (`@property` + background-clip) | `-webkit-text-stroke` cannot animate gradient; instead use SVG `<text>` with gradient stroke + `stroke-dasharray`, or duplicate text layer with `background-clip: text` and animated gradient. Keep fallback solid ink | Ensure fill/contrast AA; stop gradient on reduced motion and offscreen; SVG text needs `role="img"` + accessible label |

## 1B. Decode, signal & craft — "text as data" (A3, A8, A16, A17, A26, A27, A30, A32)

These are louder and read as "tech / terminal / editorial craft". Use on one element per page.

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Key implementation idea | A11y & reduced motion |
|---|---|---|---|---|---|---|
| A3 | Scramble / decrypt | Glyphs cycle through a noise alphabet left-to-right, then lock to real characters | Section labels, mono eyebrows, product names, hero subheads. Avoid long strings and legal/price text | Canvas-free JS/rAF or Motion | For each frame `revealCount = floor(progress * length)`, render `i < revealCount ? char : noise[(seed + i + frame) % set.length]`; deterministic seed avoids hydration drift. Chunk updates to ~30–60ms | Hidden final-text twin + `aria-hidden` animated span; stop rAF on unmount/offscreen; reduced motion prints final text; preserve spaces/punctuation |
| A8 | Typewriter | Characters type on with a blinking caret; optional delete/loop | Terminal/hero subcopy, chat/agent interfaces, short labels. Avoid looping forever next to reading content; never for key marketing copy | CSS (`steps()`) for static strings; JS/rAF for loops | Static string: width animation with `steps(n, end)` + `border-inline-end` caret. Loops: rAF timer revealing slices; keep caret as pseudo-element, pause when offscreen | Live region is NOT appropriate for decorative typing; put full copy in `aria-label`/sr-only; reduced motion = full text, caret hidden; stop it when reduced |
| A16 | True focus | One word sharp and neighbours blurred, cycling focus word by word | Manifesto lines, feature statements (5–9 words). Avoid questions or CTAs | CSS or Motion | Render words in one line with `filter` driven by `data-active` index; cycle with `setInterval`/rAF paused offscreen; transition filter/opacity 240–400ms | Final text still in DOM; pause on hover/focus-in and reduced motion (show all sharp or all visible); don't use `aria-live` |
| A17 | Glitch / RGB-split | Chromatic offset, slice jitter or scanline tear on hover or at intervals | Retro/cyber/creative-tech headlines, error states. Avoid luxury, fintech trust, medical, and anywhere it repeats rapidly | CSS or Canvas for slice glitch | CSS: two `aria-hidden` copies in cyan/magenta (`mix-blend-mode: screen`) shifted ±2–6px on hover/interval; slice glitch needs `clip-path: inset()` keyframes or canvas strips. Keep ≤ 6px shift | No flashing > 3 times/sec (seizure safety); stop in reduced motion; base single-colour text remains readable if clones are removed |
| A26 | Particle / ASCII text | Glyph or particle field forms the text, reacts to pointer | Landing hero statements, event titles, interactive backgrounds behind nav. Avoid where text must be selected/copied or on low-end mobile | Canvas 2D (sampled from offscreen text) or WebGL | Draw text to offscreen canvas → sample alpha at grid step → particles target those points; idle drift + pointer repulsion; re-sample on resize/fonts ready | Provide real sr-only heading; canvas `aria-hidden`; pause offscreen; DPR ≤ 2; reduced motion = static typeset heading (HTML) instead of canvas; mobile particle cap |
| A27 | Tech / data-stream | Monospace labels, coordinates, scanning line, terminal/telemetry styling | Dev-tool/product pages, section eyebrows, code-forward heroes. Avoid lifestyle/food/luxury unless deliberately "lab" | CSS/JS | Compose from real data strings (`[ 04 / 12 ]`, `SYS.OK`, coords); `font-variant-numeric: tabular-nums`; optional scanning line via gradient animation. Not a font gimmick — use one mono face from tokens | Decorative telemetry `aria-hidden`; don't fake essential info; reduced motion removes scan/ticker, keeps static text |
| A30 | Handwriting draw | SVG stroke path draws a signature/underline/annotation as it enters | Personal signatures, editorial annotations, craft brands. Avoid corporate SaaS and long handwritten paragraphs | SVG + CSS or Motion/GSAP | Inline SVG `<path>` with `pathLength="1"`, animate `stroke-dashoffset: 1 → 0`; an underline loop or annotation arrow is easier than a whole word. Reveal after fonts/layout settle | Decorative path `aria-hidden`; provide the real text separately; reduced motion shows the drawn path (final state), no dash animation |
| A32 | Focus lens text | A lens/magnifier clarifies or enlarges text under the pointer | Editorial reading interfaces, feature-name strips, "decipher the fine print" moments. Avoid mobile-only pages and short CTAs | CSS (`clip-path`/scale) + pointer JS, or SVG | Duplicate layer scaled ~1.25–1.6 inside a circular `clip-path` that follows pointer; or scale the single char under pointer. Base text always fully legible without lens | Pure enhancement: never hide the base text; skip on coarse pointers and reduced motion; ensure the lens doesn't block selection or links |

## 1C. Numbers, counts & ticking (A7, A34)

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Key implementation idea | A11y & reduced motion |
|---|---|---|---|---|---|---|
| A7 | Count-up / number ticker | Value animates from 0/start to target with formatting and decimal support | Stats bands, dashboards, KPI cards. Avoid tiny inline numbers or values that change meaning while counting; avoid when the number is the only proof of a claim and JS fails | CSS (`@property` + `counter()` where supported) or Motion/rAF | rAF loop with easeOutExpo/`cubic-bezier(.22,1,.36,1)`; render via `Intl.NumberFormat` with prefix/suffix/decimals; trigger once in view. For simple integer counters, `@property --n` + `counter-reset` works CSS-only | Put final value in accessible text (`aria-label` or sr-only), hide animated digits; reduced motion renders final value; `font-variant-numeric: tabular-nums`; reserve width to avoid jitter |
| A34 | Rolling digit / odometer | Each digit column rolls vertically with spring to its new value | Pricing totals, live metrics, scorecards, clocks. Avoid for decimals that change rapidly or screen-reader-critical values | CSS/Framer Motion layout or rAF translate | Render per-digit columns 0–9 (`aria-hidden`), translateY `-digit * 1em` with spring/transition; pad with zeros; handle sign/decimal/prefix as static cells. Keep column height fixed with overflow clip | Real formatted number in sr-only/aria-live on settle; no animation on reduced motion; avoid announcing every tick (announce final value only) |

## 1D. Kinetic &amp; ambient — "type that performs" (A4, A5, A6, A9, A10, A11, A12, A13, A14, A15, A18, A19, A20, A29)

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Key implementation idea | A11y & reduced motion |
|---|---|---|---|---|---|---|
| A4 | Shimmer / shine sweep | A light glare pans across the label/word, repeating or on hover | Buttons, "new" labels, premium wordmarks, loading states. Avoid making the only heading shimmer continuously; rare = premium | CSS | `background: linear-gradient(100deg, transparent 30%, var(--shine) 50%, transparent 70%)`; `background-clip: text; color: transparent`, animate `background-position` 200% → -200%; or overlay pseudo-element masked to text on solid text (safer contrast) | Keep base colour readable between sweeps; pause when reduced motion (static solid text); not an infinite loop when offscreen if JS/scroll-driven |
| A5 | Animated gradient text | Multi-stop gradient drifts through display text | Hero highlight words, launch titles. Avoid using it on every heading — it's the #1 generic-gradient tell when overused | CSS | `background-image: linear-gradient(90deg, var(--a), var(--b), var(--c), var(--a)); background-size: 200% 100%; -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: shift 8s linear infinite`; define `--a/--b/--c` from tokens | Contrast check at all gradient stops; reduced motion = static gradient frame; provide `@supports not (background-clip:text)` solid colour fallback |
| A6 | Aurora / glow heading | Soft blurred colour field glows behind display type | Dark heroes, event/festival titles. Avoid on light surfaces without careful contrast; avoid pairing with D1 aurora background (too much) | CSS | Wrapper with `::before`/pseudo blurred radial blobs (`filter: blur(60px)`, `opacity: .5`) masked by text or placed behind; keep ink foreground ≥ 7:1 effectively via scrim | Foreground contrast measured against brightest glow; no pulsing loops on reduced motion; blur layers are `aria-hidden` and `pointer-events:none` |
| A9 | Shuffle / slot text | Letters shuffle positions or cycle glyphs like a split-flap/slot reel until settling | CTA hover, prize/random labels, playful product names. Avoid long strings and nav items where re-reading is costly | Motion (`layout`), CSS or Canvas | Shuffle: `layoutId`/FLIP on per-char spans, random delays, settle to order. Slot: 3–5 vertical char columns cycling with clip; settle on hover/focus/click | Trigger on click or focus as well as hover; settle within ≤ 900ms; reduced motion swaps text instantly with no layout animation; announce new text if meaningful |
| A10 | Rotating word swap | One slot in a sentence cycles through a list of words (slide, flip, blur, width morph) | Hero value props, pricing persona switchers, feature headlines. Avoid if the rotating word changes sentence grammar/width jarringly | CSS or Motion (`AnimatePresence` / layout) | Fixed-slot container; words absolutely positioned or width-measured; enter/exit variants (`y: 100% → 0`, blur 8px); longest word reserves width (sr-only or grid overlay). Pause on hover/focus optional | Full sentence accessible text updates politely (`aria-live="polite"` only if user-triggered; otherwise static sr-only sentence listing all words); reduced motion shows first word static, no loop; pause offscreen |
| A11 | Circular text | Characters laid around a circle, slowly rotating | Badges, seals, "scroll" rings, avatar/stamp decorations. Avoid for readable sentences > ~6 words, or when rotating text is the only label | SVG (`textPath`) or CSS per-char rotate + JS | SVG `<textPath>` on a circle path + `animateTransform`/CSS rotate the whole SVG; per-char CSS with `transform: rotate(i*step) translateY(-r)` for gradient/typographic effects. Start angle prop | SVG `role="img"` + `<title>`/`aria-label` with the phrase; static on reduced motion; pause when offscreen; keep ≥ 18px type for legibility |
| A12 | Curved / arc loop | Text runs along a Bézier/arc path, often scroll- or drag-driven | Section dividers, "scroll to explore" arcs, sticker-style marquees. Avoid body copy; watch clipping at container edges | CSS/JS (SVG `textPath`) or Canvas | SVG path + `<textPath>`; offset via `startOffset` or `pathLength`, drag updates offset with pointer capture; velocity-based direction flip. Animate only `startOffset`/transform, not re-layout | Drag gets keyboard alternative or is decorative-only; sr-only text; reduced motion static at start offset; avoid hijacking wheel |
| A13 | Variable-font proximity | Per-letter weight/width/softness follows pointer distance | Brand wordmarks, interactive hero titles, nav logos with variable fonts. Avoid if only static font weights are licensed or font lacks axes; mobile fallback needed | JS/rAF updating `font-variation-settings` (CSS transition when coarse) or Canvas | Per-letter spans; on pointer move compute normalized distance per char and map to axis (`wght`, `wdth`, `opsz`), write `el.style.fontVariationSettings` directly (not React state); lerp toward targets in rAF. Cap axis range to loaded font limits | Reduced motion / touch: static display weight; avoid layout shift by reserving width (`font-variation-settings` can reflow — set fixed widths or accept small jitter); pointer-fine only |
| A14 | Text pressure | Variable-font axes respond to pointer position/force ("pressure" from cursor) | Experimental heroes, studio names, 1–3 word posters. Avoid for functionality copy and anything on touch-first | JS/rAF + variable font (or Canvas) | Normalize pointer `(x,y)` in element → `wght`/`wdth`/`slnt` mapping; optional "pressure" falloff around pointer radius; reset on leave; lerp values. Only works with a variable font file declared in tokens | Static bold/regular fallback without variable font; reduced motion = fixed axes; ensure legibility doesn't drop below 400 weight; no reflow-critical layout |
| A15 | Physics falling text | Letters break apart, tumble/pile with gravity, can be dragged/thrown, then snap back | Playful 404s, game/event pages, product "launch" moments. Avoid serious B2B, pricing, checkout, or anywhere users are mid-task | Canvas 2D + matter-js, or GSAP physics/custom verlet | Each char is a rigid body/particle: position, velocity, angular velocity, ground/settle; pointer drag via spring constraint; reset button/keyboard "reset" restores layout. Keep DOM heading as SR/fallback | Real heading in sr-only; interaction has keyboard-accessible reset and non-drag alternative; reduced motion static text; pause physics when offscreen/tab hidden; cap body count ≤ 120 |
| A18 | Stroke / outline text | Outlined display type that fills, draws or hollows | Fashion/editorial statements, huge background words. Avoid thin display faces and small sizes; check stroke rendering at zoom | CSS (`-webkit-text-stroke` + transparent fill) | Base: `color: transparent; -webkit-text-stroke: 1px var(--ink)` with solid-color fill fallback via `@supports`; animated fill via duplicate filled layer clipped by width or mask; draw via SVG for variable stroke | Keep a scrim if placed over media; stroke-only text often fails contrast — pair with solid fill on mobile; reduced motion static; don't use for interactive labels |
| A19 | 3D / depth text | Extruded or layered text with pointer parallax (layers shift at different depths) | Hero titles on dark/photo backgrounds, event posters. Avoid small sizes and long lines | CSS 3D transforms (`translateZ`, `perspective`) or WebGL/Canvas | Stack 8–14 `aria-hidden` text layers offset by 1px with decreasing lightness for extrusion; move wrapper with pointer `rotateX/rotateY` or shift layers via `--mx/--my`; base readable layer on top. WebGL for true extruded geometry | Static readable front layer; reduced motion no parallax; layers `aria-hidden`; cap layers and avoid blur to keep paint cost low |
| A20 | Warp / wave text | Letters ripple/flag-wave continuously or on hover | Playful brand names, water/heat/space themes, loading states. Avoid long copy; continuous motion distracts near reading text | CSS per-char animation or Canvas/WebGL for true warp | Split chars; `animation: wave 1.6s ease-in-out infinite` with `animation-delay: calc(var(--i) * 40ms)` on `translateY`/`rotate`/`skew`; true wave/sine displacement via Canvas/WebGL vertex shader | Reduced motion = static text; pause offscreen/hover; don't animate while user types; keep amplitude small (≤ 0.15em) for legibility |
| A29 | Text morph | One phrase physically morphs into another (letter travel, blur cross, gooey filter) | Model/feature switchers, editorial chapter transitions. Avoid automatic looping in reading areas; avoid between unequal line counts | Motion (`layout`/FLIP + `filter: blur`) or SVG/Canvas | Crossfade with blur 8px + y-shift per word; per-character FLIP when strings share letters (match by index, animate shared chars, fade rest); keep both strings grid-stacked so width/height don't jump. Total ≤ 700ms | Announce final text via polite live region on user action only; reduced motion instant swap; pause when offscreen; keep hover/focus trigger available |

## 1E. Scroll-linked type (A22, A23)

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Key implementation idea | A11y & reduced motion |
|---|---|---|---|---|---|---|
| A22 | Scroll-linked word highlight | Words brighten one by one as the block travels through the viewport | Manifestos, about statements, feature narratives under a sticky visual. Avoid long paragraphs (runtime cost, reading friction) and key conversion copy above the fold | Motion `useScroll`/`useTransform` or GSAP ScrollTrigger scrub | Word spans with per-word opacity/colour based on progress range (`useTransform(scrollYProgress, [start_i, end_i], [0.25, 1])`), or CSS `animation-timeline: view()` progressive enhancement; keep base text readable (start opacity ≥ 0.22, not 0) | Final text fully readable when JS off/reduced motion; contrast of "unlit" state must still pass AA if it's readable copy; no scroll hijacking; no React state per frame |
| A23 | Scroll velocity type | Marquee/text skews or speeds up with scroll velocity, settles at rest | Interstitial word strips, kinetic marquees between sections. Avoid where text carries instructions; avoid on touch with momentum jank | Motion `useVelocity`/`useSpring` or GSAP ScrollTrigger `onUpdate` | Base infinite marquee (A4/L12) + scroll velocity → skewX/speed multiplier clamped ±8° / ±2×; spring back to 0 when velocity stops; drive via transform only | Reduced motion: static row or no skew; pause offscreen; don't rely on it for reading; sr-only or duplicated marquee hidden from AT |

---

## Choosing one (quick guide)

| Situation | Pick | Why / pair with |
|---|---|---|
| Hero headline, service/SaaS, must convert | **A1 Split reveal** or **A2 Blur-in** (one only) | Legible mid-animation, cheap, works on any brand. Pair with a still page background (D25/D30) — not another text effect |
| Editorial / luxury / fashion hero | **A21 Masked heading**, **A18 Stroke/outline**, **A30 Handwriting draw** (small accent) | Serif/display type does the work; motion is slow (700–1100ms) and sparse; avoid A5/A17 |
| Section eyebrow / mono label | **A3 Scramble**, **A27 Tech stream**, **A8 Typewriter** | One short string; loops off; reduced-motion static |
| Stat band / KPI cards | **A7 Count-up** (once) or **A34 Odometer** on change | Count once on in-view; sr-only final value; tabular numerals |
| Price / plan switcher / persona headline | **A10 Rotating word swap** (or **A29 Morph** for two-word swaps) | Longest word reserves width; pause on hover; reduced motion shows first word |
| Value proposition strip with 3+ alternatives | **A10** with `aria-live` on user action, or static tabs | Don't auto-loop without pause |
| Playful/consumer/event brand | **A15 Physics text**, **A9 Shuffle**, **A20 Wave**, **A19 3D depth** | One playful moment; always provide static fallback & reset |
| Long narrative / about section | **A22 Word highlight** + sticky visual | Base text readable at 22%+ opacity; reduced motion all-sharp |
| Scroll-stopping interstitial | **A23 Velocity marquee** or **A12 Curved loop** | Decorative strip; no essential info |
| Variable font available in tokens | **A13 Proximity** or **A14 Pressure** on 1–3 word display only | Pointer-fine only; static weight fallback |
| Annotations / personal / craft brand | **A30 Handwriting draw**, **A28 Marker highlight** | Small, human gestures; never animate the whole page |

**Anti-patterns:** two or more of {A5 gradient, A3 scramble, A1 split, A4 shimmer} on the same
heading; splitting body copy or H1s over 14 words; loops that never stop and never pause;
`aria-live` on decorative typing; hiding the real heading until scroll; animated gradient text
plus aurora background plus particle field; restarting char splits on every resize without
re-measuring (broken lines); fonts loading after measurement (wait for `document.fonts.ready`
before splitting, or use explicit lines).

**Implementation checklist (text):** real text in DOM and sr-only final text where visual
tokens are scrambled/hidden → split after fonts ready or use CSS lines → animate only
transform/opacity/filter/clip-path → trigger once on in-view via IntersectionObserver (unobserve)
→ pause loops offscreen/hidden tab → reduced-motion = static complete text → cleanup rAF,
observers, timers, GSAP contexts → verify 390px wrap and no horizontal overflow → contrast check
on every visual state.
