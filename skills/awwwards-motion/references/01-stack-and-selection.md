# Stack, Versions and Selection

## Contents

- 1. Verified versions (December 2026)
  - GSAP 3.15.1 (all plugins free)
  - Lenis 1.3.31
  - Motion 15.0.3 (`motion/react`)
  - CSS scroll-driven animations
  - View Transitions (browser + React 19.3 + Next 16.5)
  - Scroll snap, observers, container queries
- 2. Decision matrix — job → tool
- 3. Detect the existing stack first
- 4. Pitfalls that bite immediately
- 5. Stack selection checklist
- 6. Starter recipe map (`assets/recipes/`)

Pick **one scroll engine** and **one animation vocabulary** before writing any motion. Everything
below was verified against npm, official docs and published packages on **2026-12-17**; treat the
versions as a pin set, not a suggestion to chase `latest` mid-build.

Starter recipes: `assets/recipes/tokens.ts`, `assets/recipes/smooth-scroll-provider.tsx`,
`assets/recipes/css/patterns.css`, `assets/recipes/css/view-transitions.css` (+ the pattern recipes
listed in section 6).

---

## 1. Verified versions (December 2026)

| Package | Latest | Licence / notes |
| --- | --- | --- |
| `gsap` | **3.15.1** (3.15.0 Apr 2026; 3.15.1 Nov 2026) | Standard "No Charge" GSAP License — free incl. plugins + commercial use since 3.13 |
| `@gsap/react` | **2.1.2** | Peers `gsap ^3.12.5`, `react >=17`; provides `useGSAP` |
| `lenis` | **1.3.31** (2026-12-16) | MIT; `latest` is 1.3.x. `2.0.0-dev.*` prereleases exist — never ship dev builds |
| `motion` | **15.0.3** (15.0.0 2026-12-04) | MIT; `framer-motion` is the legacy package name at the same version — import from `motion/react` |
| `react` / `react-dom` | **19.3.1** | `<ViewTransition>`, Fragment refs, `addTransitionType`, `<Activity>` stable in 19.3 |
| `next` | **16.5.3** | App Router; view transitions work with **no config** |

Install only what the direction needs:

```bash
npm i gsap@3.15.1 @gsap/react@2.1.2 lenis@1.3.31        # scroll choreography + smooth scroll
npm i motion@15.0.3                                      # React UI/state/layout motion
# import "lenis/dist/lenis.css" once in the root layout / globals
```

### GSAP 3.15.1 (all plugins free)

- **Licence:** since **3.13** (Apr 2025) GSAP is 100% free including former Club plugins, for
  commercial use. The license only forbids building competing visual-builder tools with it,
  reverse-engineering it, or stripping notices; generating GSAP code with AI tools is allowed.
  Install from npm (`gsap`); the old private `npm.greensock.com` registry is retired.
- **Plugins shipped in `gsap`:** ScrollTrigger, ScrollSmoother, ScrollTo, SplitText, ScrambleText,
  Text, Flip, Observer, Draggable, Inertia, DrawSVG, MorphSVG, MotionPath, CustomEase,
  CustomBounce, CustomWiggle, ExpoScaleEase, SlowMo, GSDevTools, Physics2D, Pixi, Easel. Import
  and register per plugin (`gsap/ScrollTrigger`, `gsap/SplitText`, `gsap/ScrambleTextPlugin`) —
  never a barrel of everything.
- **SplitText 3.13+ API:** `SplitText.create(target, { type: "lines" | "words" | "chars", mask:
  "lines" | "words" | "chars", linesClass, autoSplit: true, onSplit(self) { return tween },
  deepSlice, propIndex, ignore, prepareText })`. The animation returned from `onSplit` is reverted
  and time-synced on re-split (font load/resize). Default `aria: "auto"` puts `aria-label` on the
  split element and `aria-hidden` on generated nodes. `revert()` restores DOM and kills
  listeners. Removed in 3.13: `position: "absolute"`, `lineThreshold`. `text-wrap: balance`
  interferes with splitting.
- **3.15 addition:** tween-level `easeReverse` for adaptive reverse easing (`yoyoEase` is
  deprecated and mapped to it).
- **React (`@gsap/react` 2.1.2):** `useGSAP(() => {...}, { scope: rootRef, dependencies,
  revertOnUpdate })` is a drop-in for `useEffect`/`useLayoutEffect` wrapping `gsap.context()`.
  Animations, ScrollTriggers, Draggables and SplitText created **synchronously** in the callback
  are reverted on unmount. Anything created later (click handlers, timeouts, post-fetch) must be
  wrapped in `contextSafe(fn)` (second callback arg or returned). `scope` scopes selector text.
  Without `revertOnUpdate: true`, dependency changes re-run without reverting first. SSR-safe
  (layout effect on client, effect on server); requires `"use client"` in Next App Router.
  Register once at module scope: `gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)`.
- **ScrollTrigger essentials:** `scrub: true | number` (catch-up seconds), `pin`, `start`/`end`
  (strings, functions, `"+=160%"`), `invalidateOnRefresh`, `anticipatePin`, `once`,
  `toggleActions`, `self.progress`, `self.direction`, `self.getVelocity()` (px/s), `onToggle`,
  `onUpdate`, `ScrollTrigger.batch()`, `ScrollTrigger.refresh()`,
  `ScrollTrigger.config({ ignoreMobileResize: true })`, global events via
  `ScrollTrigger.addEventListener("scrollEnd", fn)`. Never animate the pinned element itself —
  animate descendants. Nested pinning is not supported (`pinnedContainer` is not for nested
  pins); `pinReparent` is expensive; avoid both.
- **ScrollSmoother** (alternative to Lenis, never together): built on ScrollTrigger, uses native
  scroll, needs `#smooth-wrapper > #smooth-content`,
  `ScrollSmoother.create({ smooth, effects, smoothTouch, normalizeScroll })`. `effects: true`
  enables `data-speed` / `data-lag`. `smoothTouch` does not smooth touch by default; `position:
  fixed` elements must sit outside the wrapper (content is transformed).

### Lenis 1.3.31

- **Core API:** `new Lenis(options)` — `autoRaf` defaults **false**, so either pass `autoRaf: true`
  **or** call `lenis.raf(timeMs)` every frame (never both). Methods: `raf(timeMs)`, `destroy()`,
  `scrollTo(target, { offset, lerp, duration, easing, immediate, lock, force, onComplete })`,
  `stop()` / `start()` (pause/resume scrolling), `lock()` / `unlock()` (block gestures, keep
  `scrollTo`/keyboard/scrollbar), `reset()` (sync to current native scroll before a router
  scrolls), `resize()`, `on("scroll" | "virtual-scroll", cb)`, `off(...)`. Properties: `scroll`,
  `targetScroll`, `actualScroll`, `velocity`, `direction`, `progress`, `isScrolling`, `isStopped`,
  `isLocked`, `limit`.
- **Option defaults:** `autoRaf: false`, `autoResize: true`, `autoToggle: false`, `lerp: 0.1`,
  `duration: 1.2` (ignored when `lerp` is set), `smoothWheel: true`, `syncTouch: false`,
  `syncTouchLerp: 0.075`, `gestureOrientation: "vertical"`, `overscroll: true`, `anchors: false`,
  `allowNestedScroll: false`, `naiveDimensions: false`, `respectReducedMotion: true`,
  `stopInertiaOnNavigate: false`.
- **`respectReducedMotion` defaults true:** under reduced motion Lenis forces `lerp = 1` (1:1
  tracking, duration/easing ignored), programmatic scrolls are instant, the loop keeps running so
  scroll-synced visuals stay correct, and the preference is picked up **live**. Leave it true.
- **Limits:** no CSS scroll-snap support (use the separate `lenis/snap` package or stay native);
  Safari smooth scroll capped at 60 fps (30 fps in Low Power Mode); iframe wheel events are not
  forwarded; nested scrollers need `data-lenis-prevent` or `allowNestedScroll`; `syncTouch` can be
  unstable on iOS < 16 — keep it `false`.
- **CSS:** `import "lenis/dist/lenis.css"` (html/body height auto, `.lenis-stopped` overflow
  clip, `overscroll-behavior: contain` for `[data-lenis-prevent]`, `autoToggle` discrete rule).
  Set `scroll-behavior: auto` in CSS — native smooth scrolling fights Lenis + ScrollTrigger.
- **React adapter:** `import { ReactLenis, useLenis, type LenisRef } from "lenis/react"`.
  `<ReactLenis root ref={lenisRef} options={{ autoRaf: false, ... }}>`; `useLenis()` returns the
  instance anywhere below (or globally with `root`).
- **Canonical GSAP sync (no `scrollerProxy`):**

```ts
const lenis = new Lenis({ autoRaf: false });          // or autoRaf:true WITHOUT the ticker line
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));    // GSAP ticker passes seconds; Lenis wants ms
gsap.ticker.lagSmoothing(0);
```

Lenis scrolls the real window, so ScrollTrigger works unmodified; only ticker wiring + the scroll
event are required. **Never stack Lenis with ScrollSmoother** — they are alternative smooth layers
over the same native scroll and fight for position and cleanup.

### Motion 15.0.3 (`motion/react`)

- **Engine:** hybrid — runs natively on Web Animations API and `ScrollTimeline` where available,
  falls back to JS for springs, interruptible keyframes and gestures. **15.0:** `motion` component
  lazy-loads layout/drag on demand; SVG values written as CSS styles where supported;
  `AnimatePresence` marks exiting children **`inert`** (cannot be focused, clicked or read by AT
  while exiting); `pathSpacing` default changed to `1 - pathLength`. `framer-motion@15.0.3` still
  publishes in lockstep, but import from `motion/react`.
- **APIs:** `motion.*`, `m` + `LazyMotion` (`domAnimation`, `domDrag`, `domLayout`, `domMax`),
  `AnimatePresence` (`mode: "sync" | "wait" | "popLayout"`, `custom`, `onExitComplete`,
  `initial={false}`), `LayoutGroup`, `MotionConfig` (`reducedMotion="user"`), `useScroll`,
  `useTransform`, `useSpring`, `useVelocity`, `useInView`, `useAnimate`, `useAnimationFrame`,
  `useMotionValue`, `useMotionValueEvent`, `useReducedMotion`, `animate`.
- **`useScroll({ container, target, axis, offset, trackContentSize })`:** default offset
  `["start start", "end end"]`; named edges (`start|center|end`), numbers 0–1, px/%/vh/vw.
  Returns `scrollX`, `scrollY`, `scrollXProgress`, `scrollYProgress` plus v15 `scrollXLength` /
  `scrollYLength`. `trackContentSize` (default false) measures each frame — leave off.
- **`useTransform(value, input, output, { clamp = true, ease })`:** also accepts a function
  `useTransform(() => a.get() + b.get())` and `{ prop: [inA, inB], ... }` output maps. Call hooks
  unconditionally; choose static values in `style` for reduced motion.
- **`useSpring`:** tracks numbers/strings or another MotionValue; pass
  `skipInitialAnimation: true` when wrapping `useScroll`.
- **`useInView(ref, { root, margin, amount, once, initial })`:** pooled IntersectionObserver.
  Declarative equivalent: `whileInView` + `viewport={{ once, amount, margin }}`.
- **`AnimatePresence`:** direct children need stable unique keys; exit only works when the
  conditional lives inside `<AnimatePresence>`; `popLayout` needs `forwardRef` children and a
  non-static positioned parent.
- **Bundle (Motion's documented sizes, Rollup-generated):** `motion` component ~33 kb initial
  (layout/drag on demand); `m` + `LazyMotion` just over 5 kb; `domAnimation` +24 kb; `domMax`
  +38 kb; `useAnimate` mini 3.3 kb / hybrid 23 kb. Measure your own Webpack route.
- **Motion+ ($399 one-time personal licence):** premium examples + `AnimateView`/`AnimateActivity`
  shipped in `motion/react-animate-view` — requires React 19.3+ **and** a Motion+ licence; it is a
  declarative wrapper over React's View Transition integration. Motion One is superseded by the
  unified `motion` package — do not add `motion-one`.
- **SSR:** works in Client Components (`"use client"`); `motion/react-client` exists for RSC
  boundaries; reading `window`/`matchMedia` during render is the hydration risk —
  `useReducedMotion()` handles it internally.

### CSS scroll-driven animations

- **Baseline Newly available in October 2026** after Firefox 159 shipped scroll-driven animations
  on by default: **Chrome/Edge 115+, Safari 26+, Firefox 159+**.
- **API:** `animation-timeline: scroll()` / `scroll(root block)` / `scroll(nearest inline)` /
  `view()` / `view(block)`; `animation-range: entry 10% cover 35%` (keywords `entry`, `contain`,
  `cover`, `exit`; default range for `view()` is `normal`/cover); named timelines
  `scroll-timeline-name` / `scroll-timeline-axis`, `view-timeline-name` / `view-timeline-axis`,
  and `timeline-scope: --name` on an ancestor to share with siblings/cousins. WAAPI equivalents
  `ScrollTimeline` / `ViewTimeline` exist.
- **Rule:** base CSS is the **final visible state**. Put animation declarations inside
  `@supports (animation-timeline: scroll())` / `view()` (and
  `@media (prefers-reduced-motion: no-preference)` for reveals). JS detection:
  `CSS.supports("animation-timeline: view()")`. Treat as progressive enhancement — never pin,
  sequence or implement velocity with it.

### View Transitions (browser + React 19.3 + Next 16.5)

- **Browser support:** same-document `document.startViewTransition()` — Chrome/Edge **111+**,
  Safari **18.0+**, Firefox **144+**. Cross-document (`@view-transition { navigation: auto; }` +
  `view-transition-name`) — Chrome/Edge **126+**, Safari **18.2+**, Firefox **162+** (Dec 2026).
  Transition types / `view-transition-class`: Chrome 125+, Safari 18.2+, Firefox 147+ (secondary
  sources — verify against your analytics before relying on it).
- **React 19.3 `<ViewTransition>`:** stable. Triggered by Transitions (`startTransition`,
  `useTransition`, Next navigations), Suspense reveals and `useDeferredValue`; a plain `setState`
  does **not** animate. Kinds: `enter`, `exit`, `update`, `share`. Props accept
  `"auto" | "none" | "<className>" | { [transitionType]: ..., default: ... }`; `default="none"`
  turns off everything not listed. `enter`/`exit` fire only when `<ViewTransition>` is the **first
  thing rendered** in its subtree. `share` can be deeply nested if the same `name` exists in the
  removed and inserted trees in one transition. Names (`view-transition-name`) must be **globally
  unique at any moment**; put them in shared constants. React calls
  `document.startViewTransition` itself — never call it manually in the same page. React handles
  old-snapshot/focus plumbing but does **not** disable animations for reduced motion: CSS must.
  Classes style pseudo-elements: `::view-transition-group(.morph)`,
  `::view-transition-image-pair(.morph)`, `::view-transition-old(.nav-forward)`.
- **Next.js 16.5 App Router:** works with **no config**. `<Link>`, `router.push()`,
  `router.replace()` are transitions and activate `<ViewTransition>`.
  `<Link transitionTypes={["nav-forward"]}>` + `enter`/`exit` maps power directional slides.
  **Browser Back/Forward, `router.back()`, `router.forward()` and history swipe do not trigger
  animations** (React skips them to preserve scroll/form restoration). A shared-element morph
  needs the destination to render in the same commit (prefetched/cached); if it suspends to a
  fallback first, no pair forms — animate the fallback enter/exit instead.
- **Limits:** transitions are visual only; unique names are mandatory; don't name rapidly clicked
  controls (named participants are skipped by hit-testing while transitioning); can't mix manual
  `startViewTransition` with React's integration.

### Scroll snap, observers, container queries

- **Observers:** IntersectionObserver and ResizeObserver are Baseline everywhere. Use IO for
  play-once toggles (`useInView`, `whileInView`, `data-inview` classes), ResizeObserver for
  measuring canvas/track widths, and ScrollTrigger/Motion scroll values for continuous scrubs —
  never build scrubbing on IO callbacks.
- **CSS scroll snap:** `scroll-snap-type: x|y proximity|mandatory`, `scroll-snap-align`,
  `scroll-padding` for fixed headers. Use `proximity` for general pages and horizontal lists;
  `mandatory` only for discrete slide decks. Lenis 1.x does not support root scroll snap — use
  `lenis/snap` or stay native; never combine root scroll snap with pinned ScrollTrigger sections.
- **Container queries:** `@container` size queries are supported in all current Chrome, Edge,
  Firefox and Safari. Use them for component-level motion decisions (disable tilt/lower 3D depth
  in narrow containers); JS equivalent is `ResizeObserver` on the component root.
- **Perf baseline:** animate `transform` and `opacity`; `clip-path`, `mask` and `filter` are
  GPU-accelerated in modern engines but not guaranteed compositor-only — profile. `will-change`
  only on the 1–3 nodes actively moving. Scroll/touch/wheel listeners need `{ passive: true }`.
  `content-visibility: auto` + `contain-intrinsic-size` for heavy below-fold sections. Core Web
  Vitals targets: INP ≤ 200 ms at p75 (200–500 needs improvement, >500 poor), LCP ≤ 2.5 s,
  CLS ≤ 0.1. Reduced motion must be respected live (media query change listeners).

---

## 2. Decision matrix — job → tool

| Job | First choice | Alternative | Avoid |
| --- | --- | --- | --- |
| Pinned scrubbed chapter, horizontal pan, SplitText, ScrambleText, SVG draw/morph | **GSAP 3.15 + ScrollTrigger** (+ SplitText etc.) | Motion `useScroll` + CSS sticky for simple cases | Two scroll engines on one element |
| Enter/exit, layout/`layoutId`, drag, gestures, small bundle UI motion | **Motion 15** (`motion/react`; `m` + `LazyMotion` when size matters) | CSS transitions for hover/color | GSAP for a single tooltip fade |
| Inertial smoothed wheel scroll | **Lenis 1.3 + GSAP ticker** | Native scroll; ScrollSmoother only if GSAP-native `data-speed`/`data-lag` wanted | Lenis + ScrollSmoother together; `syncTouch` |
| Progress bar / simple reveal, zero JS | **CSS `animation-timeline`** inside `@supports` | GSAP/Motion only when unsupported | Hiding base content in CSS |
| Route / shared-element transitions (Next App Router) | **React 19.3 `<ViewTransition>` + CSS** | Curtain overlay (recipe) for full control | Manual `startViewTransition` alongside React |
| Hover micro-interactions, magnetic, tilt, cursor | **Motion springs/MotionValues** or CSS transitions | GSAP `quickTo` | React state per pointer move |
| Canvas frame sequence / video scrub | **ScrollTrigger + Canvas/video** (desktop, motion-allowed) | Motion `useScroll` + custom draw | Mobile default; relying on iOS Low Power seeking |

---

## 3. Detect the existing stack first

Run these before proposing anything; adapt to what exists instead of adding a parallel system.

```bash
# what is installed (package.json + lockfile)
grep -E '"(gsap|@gsap/react|lenis|motion|framer-motion|motion-one|@studio-freight/lenis)"' package.json
# existing wiring
grep -rnE "registerPlugin|ScrollSmoother|ReactLenis|new Lenis|startViewTransition|ViewTransition|animation-timeline|framer-motion|motion/react" \
  app src components --include="*.ts" --include="*.tsx" --include="*.css" | head -60
```

| Finding | Do |
| --- | --- |
| `framer-motion` already imported across the app | Keep its imports; it is the same 15.x code under the legacy name. Do **not** migrate to `motion/react` mid-task — migrate as a separate, mechanical PR. Never install both. |
| `gsap` already present, no Lenis | Use ScrollTrigger as-is; add Lenis only if the direction genuinely wants inertial wheel scroll. |
| `lenis` or `@studio-freight/lenis` (old name) present | Reuse it; wire the ticker sync per `references/02-scroll-architecture.md`. Don't add ScrollSmoother. |
| `#smooth-wrapper` / `ScrollSmoother` present | Use ScrollSmoother's `effects: true` / `data-speed`; don't add Lenis. |
| CSS-only / no animation library | Prefer CSS scroll-driven + View Transitions + small Motion chunk for UI; add GSAP only for pins/SplitText. |
| `motion-one` installed | Superseded by `motion`; don't add features to it. |
| Tailwind + CSS keyframes only | CSS transitions + `@media (prefers-reduced-motion)` for micro; add one JS library only for scroll choreography. |

---

## 4. Pitfalls that bite immediately

- **Two smooth engines or two rAF clocks:** Lenis + ScrollSmoother, `autoRaf: true` + ticker
  `raf(time * 1000)`, Motion `useAnimationFrame` + GSAP ticker driving the same property — pick
  one owner and clean up the other.
- **Lenis without `lenis.css`** or with `scroll-behavior: smooth` in CSS: stop/lock states leak
  scroll, anchor jumps fight smoothing. Import the CSS and keep `scroll-behavior: auto`.
- **Root `scroll-snap-type` alongside Lenis/pins:** snap fights Lenis (unsupported in 1.x) and
  pinned ScrollTrigger sections.
- **Next App Router:** every component using hooks, `useGSAP`, `motion`, `usePathname` or
  `useReducedMotion` needs `"use client"`. Keep the page shell server-rendered with real copy;
  import client motion islands. `ssr: false` dynamic imports only work inside Client Components.
- **SSR/hydration:** never read `window`, `matchMedia`, or `document` during render; branch in
  effects/hooks. Do not ship server HTML with `opacity: 0` waiting for JS — content must read
  without JS, under reduced motion, or if the chunk fails.
- **`lagSmoothing(0)` only with wired ticker:** calling it without Lenis in the ticker just
  removes GSAP's tab-switch protection; restore defaults (`lagSmoothing(500, 33)`) on cleanup.
- **Reduced motion default off:** don't pass `respectReducedMotion: false` to Lenis or skip
  `useReducedMotion()`/`matchMedia` branches "for now".
- **ScrollTrigger measurements before fonts/images:** refresh after `document.fonts.ready` and
  after above-fold images decode; use `invalidateOnRefresh: true` plus function-based values.

---

## 5. Stack selection checklist

- [ ] Existing stack detected (`package.json`, grep above); no duplicate animation or
      smooth-scroll library added.
- [ ] Direction from the motion score decides the tool: scrubbed scroll story → GSAP +
      ScrollTrigger; app-like UI state → Motion/CSS; route continuity → `<ViewTransition>` or
      curtain.
- [ ] Lenis only if inertial wheel scroll is part of the concept; `autoRaf: false` with GSAP
      ticker, `syncTouch: false`, `respectReducedMotion: true`.
- [ ] Motion imports from `motion/react` (or existing `framer-motion`), client islands only;
      `LazyMotion` considered for size-critical routes.
- [ ] CSS scroll-driven animations are base-final + `@supports` progressive enhancement.
- [ ] View Transitions reduced-motion CSS present; no manual `startViewTransition` beside React.
- [ ] Versions pinned in `package.json`; no `latest` drift mid-project.

---

## 6. Starter recipe map (`assets/recipes/`)

| File | Pattern | Stack |
| --- | --- | --- |
| `tokens.ts` | Duration, easing, spring, stagger tokens | TS constants |
| `smooth-scroll-provider.tsx` | Lenis + GSAP ticker + ScrollTrigger provider | Lenis + GSAP |
| `pinned-scrub.tsx` | Pinned chapter with progress scrub | GSAP ScrollTrigger |
| `sticky-stacked-cards.tsx` | Sticky stacked cards with depth recede | CSS sticky + Motion |
| `horizontal-gallery.tsx` | Pinned horizontal gallery + native fallback | GSAP ScrollTrigger |
| `parallax-layers.tsx` | Clamped parallax layers | Motion `useScroll` |
| `clip-reveal-media.tsx` | Clip-path media reveal + image settle | Motion `useScroll` |
| `split-lines-reveal.tsx` | Masked line reveal on view | GSAP SplitText |
| `text-scramble.tsx` | Decode/scramble label on view | GSAP ScrambleTextPlugin |
| `magnetic-button-cursor.tsx` | Magnetic CTA + labelled cursor follower | Motion springs |
| `page-transition-curtain.tsx` | Curtain route transition | Next + GSAP |
| `shared-element-view-transition.tsx` | Thumbnail → hero morph | React 19.3 + Next 16.5 |
| `css/patterns.css` | Layout + pattern styles (sections `rNN`) | CSS |
| `css/view-transitions.css` | Morph blur, directional slides, reduced motion | CSS |

Pair this file with `references/02-scroll-architecture.md` through
`references/08-motion-score-and-qa.md` for architecture, choreography, reduced-motion and QA.
