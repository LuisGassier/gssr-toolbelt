# Fix Playbook

## Contents

- 0. Decide: patch, restructure, or redesign
- 1. Art direction & identity
- 2. Typography
- 3. Color & surface
- 4. Layout & composition
- 5. Motion & choreography
- 6. Scroll & storytelling
- 7. WebGL / 3D & media
- 8. Interaction & UX
- 9. Usability & accessibility (WCAG 2.2 AA blockers first)
- 10. Performance
- 11. Responsive & mobile
- 12. Content & copy
- 13. Conversion & clarity
- 14. Verification recipes by fix type
- 15. Fix reporting and statuses

Use for diff-scoped fixes in this skill (or to sharpen the "fix direction" column of an
`awwwards-audit` finding). Prefer systemic fixes (tokens, shared primitives, root config)
over per-section patches when a problem repeats. Every fix keeps the site's concept and
working mechanics; if the cure would erase what makes the site distinctive, it is not the
right cure. Actual edits happen here in `awwwards-fix`; `awwwards-audit` stays read-only.

## 0. Decide: patch, restructure, or redesign

| Situation | Response | Do not |
| --- | --- | --- |
| Good concept, weak execution details | **Patch**: type/color/spacing/state fixes within the system | Change direction mid-way |
| Good idea overwhelmed by generic sections/flows | **Restructure**: apply the direction deeper (new section compositions, bolder UX model for the signature flow) | Sprinkle more effects on template blocks |
| No concept / template skeleton / every dimension low | **Redesign brief**: propose 2–3 directions before coding | Polish a template into a slightly nicer template |
| Accessibility/perf blocker | **Blocker first**, regardless of redesign plans | Ship spectacle over a broken keyboard/slow mobile |

Before touching code: read tokens, primitives and existing patterns; reuse them. Keep the
public API, URLs, analytics events, CMS fields and tests. One finding at a time.

## 1. Art direction & identity

- **No concept:** write 2–3 distinct redirections (thesis, palette/type/material, composition,
  motion concept, signature move) → get a choice → rebuild hero/section skeletons around it.
- **Template skeleton:** change the compositional stance, not just the colors. Pick one hero
  archetype and 2–3 distinctive section archetypes (see `awwwards-taste` if available).
- **Derivative without signature:** identify one brand-specific mechanism (panel-crossing
  headline, spec-sheet system, editorial index with previews, data HUD, physical metaphor)
  and execute it deeply in 2–3 places.
- **Details missing at edges:** add favicon, OG image, 404, empty states, selection color,
  focus rings, credits; design the footer as a set piece.
- **Keep-list discipline:** never replace a working ownable element with a trend; refresh the
  craft around it first.

## 2. Typography

- **Default/system-only voice:** add a display face with character + a text workhorse; keep
  max 3 families; define roles (display/title/lead/body/label/meta) and a fluid scale with
  `clamp()`. If the site intentionally stays neutral, strengthen scale contrast, tracking,
  measure, and layout tension instead.
- **Hierarchy weak:** increase display/body scale ratio (2.5–5×), tighten display tracking
  and leading (0.85–1.0), cap body measure 45–75ch, remove competing weights/colors.
- **Awkward wraps:** set `text-wrap: balance` on headings, `max-width` per line role, manual
  `<br>` for hero lines at breakpoints, test 390 / 768 / 1440 / 1920.
- **Uppercase tracking/widows:** positive tracking for labels (+0.08–0.16em); prevent orphan
  words with `&nbsp;` or balance; never justify narrow columns.
- **Font loading:** `font-display: swap` or `optional`, WOFF2, subset, preload only the hero
  display face, metric-matched fallback (`size-adjust`/`ascent-override` or `next/font`),
  2–4 files max. Verify no CLS from font swap.
- **Body legibility:** ≥ 16px body; inputs ≥ 16px on mobile; contrast ≥ 4.5:1; never light
  weights under 18px on busy backgrounds; avoid long centered paragraphs.
- **Verification:** type specimen at 390/1440; check hero, body, labels, numbers, links.

## 3. Color & surface

- **Default blue / gradient slop:** replace default utility palette with semantic tokens; pick
  one accent family + states; commit to one material story (paper, glass, night, metal, clay,
  raw, editorial).
- **Contrast failures:** compute actual ratios on final backgrounds/imagery; add scrim/backing
  behind text over media; raise muted text to ≥ 4.5:1; non-text boundaries/icons ≥ 3:1.
- **Too many grays/radii/shadows:** define a small token ladder (e.g. 4–5 neutral steps,
  3 radii, 1–2 elevation styles); replace ad-hoc values; delete unused CSS variables.
- **Heavy blur/glass:** limit `backdrop-filter` to fixed nav/modals (small radius ≤ 12–16px),
  avoid large scrolling blurred layers (paint cost); provide solid fallback.
- **Gradient banding:** add 2–4% noise/dither overlay, smooth stops in oklch; avoid rainbow
  text gradients unless the concept owns it.
- **Imagery chaos:** unify grade/crop ratios; replace obvious stock clichés with product/place/
  texture or art-directed imagery; set explicit dimensions + modern formats.
- **Verification:** screenshot in dark/light, over worst-case images, hover/focus states.

## 4. Layout & composition

- **Stacked identical sections:** assign each a job and vary composition (asymmetric split,
  full-bleed, sticky story, gallery index, horizontal rail, editorial spread); delete filler.
- **Container monotony:** full-bleed moments vs inset reading columns; intentional asymmetry
  (5/7), overlapping type/media, negative space; keep shared margins/tokens.
- **Spacing drift:** normalize to a 4/8 scale; section padding range e.g.
  `clamp(4.5rem, 9vw, 9rem)` varied by tempo; align to shared edges.
- **Overflow:** replace `overflow: hidden` on `html/body` with `overflow-x: clip` on a
  wrapper; find offending element with DevTools; test 360–1920 + 200% zoom.
- **Sticky broken:** check ancestor overflow/transform/filter/contain; stop hiding overflow on
  body; ensure adequate parent height.
- **Long-scroll fatigue:** compress text walls into chapters/steps; add scroll progress or
  chapter nav; cut repeated reveals.
- **Verification:** screenshots at 360, 390, 768, 1024, 1440, 1920; 200% zoom reflow.

## 5. Motion & choreography

- **Utility-default motion:** replace uniform fades/`transition-all`/`hover:scale-105` with
  tokens; one focal motion per view; stagger by role; remove `animate-pulse/bounce` unless
  meaningful.
- **Reduced motion absent:** add `@media (prefers-reduced-motion: reduce)` and JS checks
  (Motion `useReducedMotion`/`MotionConfig`, GSAP `matchMedia`); design substitutions (no
  scrub/parallax/loops; content visible instantly or short opacity); never leave content
  hidden at `opacity: 0`.
- **Jank / layout animation:** animate only `transform`, `opacity`, `clip-path`, `mask`,
  sparingly `filter`; no width/height/top/left/margin; promote only actively animating
  elements; remove permanent `will-change`.
- **Leaks / duplicate loops:** GSAP in `useGSAP`/`gsap.context` with revert; Lenis single
  driver (`autoRaf:false` if manual rAF) + `destroy`; cancel rAF, remove listeners, disconnect
  observers on unmount; StrictMode-safe.
- **Excessive pause control:** auto-moving content >5s needs pause/stop (WCAG 2.2.2) —
  pause marquees/carousels/videos via visible control; don't rely on reduced-motion alone.
- **Preloader blocks LCP:** shorten to ≤ ~1.5s, skip button, never hide LCP content behind JS;
  hand off to a staged hero reveal.
- **Verification:** fast scroll, reverse, resize, route change, keyboard, reduced-motion, JS
  off, CPU throttle.

## 6. Scroll & storytelling

- **Hijacked/broken scroll:** remove wheel/touch `preventDefault`; keep native scroll; if
  keeping virtual scroll, provide keyboard/wheel normalization, skip links, progress and a
  non-JS/fallback flow (strongly consider replacing it).
- **Pinned sections broken/cut:** recalc end distances, `invalidateOnRefresh`, avoid pinning
  inside transformed ancestors, ensure footer reachable, release pins on mobile.
- **Reveal fatigue:** animate only key content per section; remove per-element reveals below
  the fold where they add no meaning.
- **No narrative:** turn generic sections into a paced 6–10 beat arc with signature scroll
  moments that match the intended boldness level; alternate dense and quiet; add chapter progress if long.
- **Horizontal/scroll-driven galleries:** keep native scroll-snap or keyboard arrows as
  fallback; ensure touch works; measure with ResizeObserver; test resize while pinned.
- **Verification:** anchors, back/forward, refresh mid-page, footer reachable, mobile native
  feel.

## 7. WebGL / 3D & media

- **Generic 3D / stock media:** either commit to an art-directed blueprint (concept, hero
  still, palette/material, DOM composition, one signature interaction) or remove it and invest
  in typography/imagery. Do not keep a blob because "3D = awards".
- **Performance/LCP:** add poster `<img>` + real H1 first (LCP independent of canvas); lazy
  dynamic-import the scene (`next/dynamic` `ssr:false` in a Client Component), mount near
  viewport; clamp DPR (≤ 1.5–2); pause offscreen/hidden; cap particles/textures/passes; use
  KTX2/Draco, compressed images/AVIF/WebP.
- **Fallbacks/a11y:** canvas `aria-hidden` + `pointer-events:none` when decorative; static
  poster on failure/context loss/reduced motion/low power; error boundary; keyboard path for
  any 3D-mediated content; contrast scrim for DOM text over shader.
- **Color bugs:** tag color textures `SRGBColorSpace`, include color-space conversion once,
  avoid double gamma in composer; dither/grain after display conversion.
- **Cleanup:** dispose imperative geometries/materials/render targets; remove context-loss
  listeners; StrictMode-safe; single WebGL context per page.
- **Video:** `muted`, `playsInline`, `loop`, poster, dimensions, `preload="metadata"`, captions
  when meaningful, gate autoplay behind reduced-motion; no autoplay sound.

## 8. Interaction & UX

- **Default flows that hurt conversion/memorability (contact, pricing, onboarding, filters,
  booking, nav):** apply an interaction-model change only where leverage is high (1–2
  moments): map content/job → pattern, keep conventional fallback. See `awwwards-ux` if
  available; otherwise: alternative control (slider/tiles/visual picker), alternative flow
  (one-question-at-a-time/live preview), alternative container (editorial index/filmstrip/
  configurator), alternative metaphor (availability river, receipt stack).
- **Custom control unusable:** visible affordance + hint + progress; keyboard map; direct
  input/native fallback; ARIA pattern semantics; focus visible; touch alternative for drag;
  reduced-motion substitution; error recovery without data loss.
- **Hover-only information:** make it available on focus/tap or visible by default.
- **No states:** design loading, empty, error, success; confirmations persistent; optimistic
  updates rollback on failure.
- **Forms:** visible persistent labels (not placeholder-only), specific error text tied to
  field (`aria-describedby`), accessible auth (allow paste/password managers), consistent
  help, no redundant entry in multi-step flows.

## 9. Usability & accessibility (WCAG 2.2 AA blockers first)

- **Names/labels:** icon-only buttons/links need `aria-label` or visually hidden text; inputs
  need labels; SVGs `aria-hidden` unless named.
- **Focus:** replace `outline: none` with `:focus-visible` ring (≥2px, ≥3:1 contrast, offset);
  add `scroll-padding-top` for sticky headers; no positive `tabindex`; DOM order matches
  visual order; focus trap + restore in dialogs, Escape closes.
- **Semantics:** `lang` on `<html>`, one `<h1>`, logical heading order, landmarks
  header/nav/main/footer, skip link, real buttons/links for actions/navigation.
- **Status messages:** toasts/errors/success/cart via `role="status"`/`aria-live` without
  moving focus; `aria-busy` for long async.
- **Targets & zoom:** interactive targets ≥ 24×24 CSS px (44 preferred); don't disable zoom
  in viewport meta; usable at 320 CSS px / 200% zoom; `touch-action` not `none` globally.
- **Motion safety:** pause/stop/hide for >5s auto-motion; reduced-motion parity; no flashing
  >3/s; keep forms/links reachable under sticky overlays; cookie banners must not cover
  controls or focus.
- **Drag alternatives:** sliders/carousels/before-after/sortable need buttons or keyboard.
- **Verification:** keyboard-only completion, SR reasoning, reduced-motion pass, zoom 200%,
  axe/Lighthouse a11y, scanner on touched paths.

## 10. Performance

- **LCP:** identify LCP element; if image: AVIF/WebP, `srcset`/`sizes`, explicit dimensions,
  eager + `fetchpriority="high"` (Next 16: `preload`; older Next: single `priority` image —
  avoid multiple priorities and never combine `priority` with `loading="lazy"`); don't lazy-
  load above-the-fold; if text LCP: optimize font loading/blocking and keep hero text in
  initial HTML (not JS-rendered).
- **CLS:** width/height or `aspect-ratio` on all media; `sizes` with `fill`; reserve space for
  embeds/fonts/late banners; avoid injecting content above existing content.
- **JS/INP:** code-split heavy motion/3D libs (dynamic import); defer third parties until
  idle/interaction; minimize long tasks (<50ms, yield feedback); no layout reads+writes in
  scroll/pointer handlers; passive listeners; no React state per frame.
- **Images/video:** proper `sizes`, lazy below fold, `decoding="async"`, compressed formats,
  no 1MB hero JPEGs, `preload="metadata"` for video, poster, no 52 preload links.
- **CSS cost:** avoid huge `backdrop-filter` on scrolling layers, limit filter/animation
  layers, remove `will-change` overuse; use `content-visibility` for long offscreen lists.
- **Budgets:** set an explicit JS/image budget; measure with Lighthouse mobile ×3 median + PSI
  field data; report median and device/network settings.
- **Verification:** before/after numbers; no regressions in CWV proxies or bundle size.

## 11. Responsive & mobile

- **Recompose:** reorder/restructure hero and key sections for 390px; reduce display scale via
  `clamp`; replace hover previews with tap/inline media; simplify pins to natural flow.
- **Viewport height:** use `100svh`/`100dvh` with `100vh` fallback; avoid URL-bar jumps that
  resize canvas loops.
- **Targets/nav:** ≥ 24px (prefer 44px), one-handed reach, accessible mobile menu with focus
  handling, sticky CTA not covering content/focus.
- **Overflow & zoom:** zero horizontal scroll at 360–1920; 200% zoom reflow; text doesn't
  clip; canvas scales to container.
- **Verification:** screenshots 390×844 + landscape/tablet; real-device when possible.

## 12. Content & copy

- **Placeholders:** replace lorem ipsum / fake names / fake logos / placeholder links with
  real content, or clearly labeled sample content in a content file; never leave fake proof.
- **Generic marketing filler:** rewrite headlines in specific, voiced outcomes; add concrete
  numbers with baseline/period/source; name real clients/projects; replace "Learn more"/
  "Get started" with action-specific labels.
- **Microcopy:** labels, hints, errors (cause + recovery), success ("what happens next"),
  empty states, loading descriptions; consistent voice across UI/errors/footer.
- **Accessibility content:** alt text meaningful for content images (`alt=""` only for
  decorative), descriptive link text, captions/transcripts for meaningful video, title/meta/
  OG, `lang`.
- **Verification:** copy fits actual layout at 390/1440; claims all verifiable or removed.

## 13. Conversion & clarity

- **Unclear offer/CTA:** state what it is, for whom, outcome in the hero; one primary action,
  secondary stays quiet; avoid competing CTAs and vague labels.
- **Proof:** move real proof near the primary CTA (named result, quote, client, demo);
  no invented star ratings/testimonials.
- **Friction:** reduce form fields/steps, add expectations ("reply within 1 business day"),
  smart defaults, preserve input on error, persistent success state.
- **Trust:** pricing clarity, shipping/returns for e-commerce, privacy note near data asks,
  cookie banner not blocking CTA/controls.
- **Verification:** 5-second first-timer test; funnel events defined if analytics exists.

## 14. Verification recipes by fix type

| Fix type | Minimum verification |
| --- | --- |
| Visual/type/color/layout | Screenshots at 390 and 1440 (plus affected breakpoint), interactive states, contrast check, 200% zoom |
| Motion/scroll | Fast scroll both ways, reverse mid-pin, resize, route change, keyboard, reduced-motion on, JS off, mobile 390×844 |
| UX/interaction | Keyboard-only completion, SR reasoning, touch/mobile, error/failure path, reduced-motion, 5-second discoverability |
| WebGL/media | Poster/LCP before JS, WebGL failure/context-loss fallback, reduced-motion, offscreen pause, bundle/DPR check, console clean |
| Accessibility | axe/Lighthouse a11y if available + manual keyboard pass + scanner on touched files; no new violations |
| Performance | Before/after Lighthouse mobile ×3 median / PSI if available / bundle size; state environment |
| Content | Rendered at 390/1440, no overflow; claims verified; title/meta/OG updated |
| Static scan | Re-run scanner on touched paths; resolved fingerprints gone; dismiss any new false positive |

## 15. Fix reporting and statuses

Log each finding → change (file:line summary) → verification performed → residual risk. Mark
each item `Fixed`, `Left for you` or `Fixed, not verified` using exactly the check that ran;
anything unverified stays `Fixed, not verified` (or `Left for you` if it needs a human,
asset or decision). Recompute only the dimensions affected by the changes and show the new
score delta with reasons. Never claim "Fixed" without an observable check; never expand
scope silently. Report shape: `assets/templates/fix-report.md`.
