# Performance and Pitfalls

## Contents

- 1. Budgets (set these in the motion score)
- 2. Compositor properties and paint cost
- 3. Layout thrash, listeners and measurement
- 4. Single rAF ownership
- 5. Frame budgets, INP and long tasks
- 6. Cleanup matrix
- 7. StrictMode double-mount and SSR/hydration
- 8. Media and sequence budgets
- 9. Mobile pin risks
- 10. Measuring
- 11. Pitfalls → fixes

Performance is a design constraint set before tuning, not a cleanup pass. An award-level site
that drops frames on a mid-range phone is a broken site. Budget the expensive parts (pins,
canvas sequences, video, WebGL, blur) before building, build the static composition first, and
make every failure mode look intentional.

---

## 1. Budgets (set these in the motion score)

| Area | Target | Notes |
| --- | --- | --- |
| JS shipped to a landing route | ≤ 200 KB gzip total | Motion runtime (GSAP + ScrollTrigger, or Motion `m` + `LazyMotion`) ≤ ~60 KB gzip |
| Import discipline | Per-plugin imports; register only what's used | `gsap/ScrollTrigger`, `gsap/SplitText`; Motion `m` + `LazyMotion` for size-critical routes; never all of GSAP from a barrel |
| Scroll / pointer handlers | ≤ 2 ms main-thread per frame | No layout reads in `onUpdate`; no React state per scroll or pointer move |
| Animation properties | `transform`, `opacity` (+ `clip-path`/`mask`, `filter` sparingly) | Never `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow` in scrubs or loops |
| Hero media (LCP) | ≤ 250 KB AVIF/WebP, `fetchPriority="high"`, explicit dimensions | Never `opacity: 0` on the LCP element; fonts preloaded |
| Image sequence | 24–60 frames, ≤ ~1.5 MB desktop, canvas ≤ 1600 px wide, DPR ≤ 1.5 | Desktop + no-preference only; decoded memory is the limit (see §8) |
| Scroll video | 6–12 s, 720p, H.264 ~1–2 Mbps (≤ ~5 MB), muted + `playsInline` + poster | One per page; dense keyframes for seeking |
| Core Web Vitals | LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms at p75 | INP 200–500 ms = needs improvement, > 500 ms = poor |
| Main thread | No long task > 50 ms during entrance or scroll | `content-visibility: auto` + `contain-intrinsic-size` for heavy below-fold sections |
| Memory | Release images, object URLs, observers, tickers, contexts on route change | ≤ ~3 simultaneous pinned/scrubbed scenes in view |

---

## 2. Compositor properties and paint cost

- **Compositor-friendly:** `transform` and `opacity` — the only properties safe to animate per
  frame on large nodes.
- **GPU-accelerated but not guaranteed compositor-only:** `clip-path`, `mask`, `filter`,
  `backdrop-filter`. Fine for one hero element; expensive on many grid cards or full-screen
  layers. Profile with paint flashing; when scrubbed animation drops frames, remove
  `filter`/`backdrop-filter` first, then reduce animated layers, then simplify the effect.
- **Never animate:** `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`,
  `border-radius`, font-size (layout/paint on every frame). Accordion `grid-template-rows 0fr→1fr`
  is the deliberate exception for one isolated panel at a time.
- **Blur is the usual suspect:** animating `backdrop-filter` or a large `filter: blur()` kills
  frame rate. Animate a transform of a pre-rendered/blurred layer instead; don't put
  `backdrop-filter` on a header that is translating.
- **`will-change` discipline:** only on the 1–3 nodes actively moving (`transform`), remove when
  idle, never blanket `* { will-change: transform }`. Each layer costs GPU memory; excessive
  promotion hurts more than it helps. For scroll animation, engines often promote automatically —
  add `will-change` only after profiling shows it helps.

---

## 3. Layout thrash, listeners and measurement

- **Read once, write once.** Never call `getBoundingClientRect()`, `scrollWidth`, `offsetWidth`,
  or `getComputedStyle()` on every scroll/pointer event without caching. Read at setup or inside
  a `ResizeObserver` callback; write transforms in the frame.
- **Batch reads before writes** (or use FLIP: First → Last → Invert → Play) when layout must
  change; never alternate read/write in a loop.
- **Passive listeners:** `window.addEventListener("pointermove", fn, { passive: true })` and the
  same for `scroll`, `touchstart`, `touchmove`, `wheel`. Scroll handlers should read `scrollY`
  once per rAF (or use ScrollTrigger/Motion values).
- **ResizeObserver / IntersectionObserver** instead of resize/scroll polling. Disconnect both on
  unmount. Remember Motion pools its own IO for `useInView`/`whileInView`.
- **Layout reads in callbacks:** `onUpdate(self)` on ScrollTrigger and `useMotionValueEvent`
  should do math on `self.progress` / the value only. If you need a measurement, compute it in
  setup with `invalidateOnRefresh: true` + function-based values.

---

## 4. Single rAF ownership

- **One frame clock per system.** With Lenis + GSAP, GSAP's ticker is the only rAF: Lenis is
  driven by `gsap.ticker.add(t => lenis.raf(t * 1000))` and never with `autoRaf: true`. Motion's
  hybrid engine batches its own frames; don't also drive the same properties from a manual rAF.
- **Canvas / video / shader loops:** one `requestAnimationFrame` (or GSAP ticker / Motion
  `useAnimationFrame`) per effect, not one per element. Cancel and clear arrays on unmount.
- **Never run a rAF loop for an element that isn't visible.** Pause loops off-screen with
  IntersectionObserver/`useInView` and when the tab is hidden:

```ts
let raf = 0;
let visible = true;
const tick = (t: number) => { /* ... */ raf = requestAnimationFrame(tick); };
const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
const stop = () => { cancelAnimationFrame(raf); raf = 0; };
const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
io.observe(el);
document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()), { passive: true });
start();
// cleanup: io.disconnect(); stop(); removeEventListener("visibilitychange", …)
```

- **Pause, don't reset:** loops that resume (kinetic marquee) keep their offset so there is no
  jump; clamp long frame deltas (`Math.min(delta, 50)` ms) after tab switches.

---

## 5. Frame budgets, INP and long tasks

- **INP ≤ 200 ms at p75.** Every interaction — hover preview, nav toggle, accordion, drawer,
  filter click — must respond with feedback in the next frame. Don't wait for a spring/tween to
  finish before applying state; don't run scroll handlers or layout reads in click handlers.
- **No long tasks > 50 ms** during entrance or scroll. Common causes: synchronous layout reads
  in `onUpdate`, giant DOM splits (SplitText on whole pages), loading/decoding all image
  sequence frames at once, creating hundreds of tweens in one tick, rendering large lists on
  scroll.
- **Avoid React state updates per frame.** Use MotionValues, direct `style` writes, CSS custom
  properties on a ref, or `useMotionValueEvent` writing textContent. State belongs to discrete
  changes (active step, open/closed, hidden nav).
- **Above-the-fold sequence budget:** first readable CTA ≤ ~1.6 s; overlap beats (don't chain
  0.6 s + 0.6 s + 0.6 s); keep hero total animation count small.
- **Third-party weight:** analytics/chat widgets compete with the main thread during scroll —
  load after interaction/idle; audit long tasks from them too.

---

## 6. Cleanup matrix

Every effect that creates something must destroy it on unmount / route change. Leaks in SPAs
show up as doubled scroll handlers, pinned spacers left in the DOM, and growing memory after
navigating back and forth five times.

| Resource | Cleanup |
| --- | --- |
| GSAP timelines / tweens | `tl.kill()` in `useGSAP` cleanup or `ctx.revert()`; `gsap.killTweensOf(el)` |
| ScrollTrigger | `st.kill()` / created inside `useGSAP` or `mm` branch and reverted automatically; `ScrollTrigger.getAll().forEach(t => t.kill())` only for app-level teardown |
| `gsap.matchMedia()` | `mm.revert()` (also kills branch timelines/triggers and runs branch cleanups) |
| SplitText | `split.revert()` — restores DOM, removes `autoSplit` listeners |
| `contextSafe` animations | Animations created in handlers/async must be wrapped in `contextSafe` or they survive unmount |
| Lenis | `lenis.destroy()` (ReactLenis does it) + remove `lenis.on("scroll", …)`, ticker callback, restore `lagSmoothing(500, 33)` |
| Motion | Hooks clean up observers/springs automatically; call `controls.stop()` on `animate()` results; exit animations are handled by `AnimatePresence` |
| Observers | `ro.disconnect()`, `io.disconnect()` |
| rAF | `cancelAnimationFrame(id)`; cancel GSAP ticker listeners (`gsap.ticker.remove(fn)`) |
| Listeners | Remove exact function references; match `{ passive: true }` is optional on removal |
| Timeouts / intervals | `clearTimeout` / `clearInterval` in cleanup (copy feedback, preloader safety, focus timers) |
| Media & memory | `img.src = ""` on sequence frames, `URL.revokeObjectURL`, `video.pause()` + remove source, close WebGL context/lose context if unmounting a canvas permanently |
| Scroll lock / DOM state | Restore previous `documentElement.style.overflow`, remove `is-enhanced`/`lenis-stopped` classes, restore `pointerEvents`, reset `inert` |

---

## 7. StrictMode double-mount and SSR/hydration

- **StrictMode (dev):** React mounts → runs effect → cleans up → runs effect again. Effects must
  be idempotent: add/remove ticker listener with the same reference, kill timelines in cleanup,
  revert `matchMedia`, clear timeouts. `useGSAP` handles this automatically for sync-created
  animations.
- **Never create global singletons at module scope** in React code (`new Lenis()`, ScrollTriggers,
  observers). Module-scope `gsap.registerPlugin(...)` is fine and required once.
- **OffscreenCanvas:** `canvas.transferControlToOffscreen()` can only be called once per canvas
  element; StrictMode's remount of the same node throws. Use a keyed canvas, main-thread drawing
  in dev, or guard with a ref flag and re-create the node.
- **SplitText + StrictMode:** the double mount splits, reverts, re-splits — ensure `revert()` runs
  in cleanup or text nodes duplicate.
- **SSR / hydration:**
  - `"use client"` on any component with hooks, GSAP, Motion, `usePathname`, `useReducedMotion`.
  - Never read `window`, `matchMedia`, `navigator` or `document` during render; initial server
    markup must match the first client render. `useReducedMotion()` handles this after mount;
    custom hooks should start with a safe default and update in an effect.
  - **Do not render server HTML with `opacity: 0`** waiting for hydration — it delays LCP and
    hides content if JS fails. Animate via `from`/`fromTo` inside effects/hooks, or apply a
    hiding class only when JS is running and motion is allowed.
  - Portals/modals render only after mount (`mounted` state) so `document` exists.
  - `next/dynamic` with `ssr: false` only inside Client Components; lazy-load heavy canvas/WebGL
    scenes when near the viewport and keep a sized poster placeholder to avoid CLS.
  - Locale/number formatting for SSR: pass explicit `locale` to `Intl.NumberFormat` so server
    and client agree.

---

## 8. Media and sequence budgets

- **Decoded frame memory** = `width × height × 4 bytes` per frame. A 1600×900 frame is ~5.8 MB
  decoded; 60 frames ≈ 350 MB if all decoded and retained simultaneously. Cap canvas backing
  store (~1600 px wide, DPR ≤ 1.5), encode AVIF/WebP per frame at target display size, lazy-load
  the sequence only for eligible desktop + motion-allowed users, preload with concurrency ~6 and
  `img.decode()` (or `createImageBitmap` in a Worker for heavy sequences), release frames
  (`img.src = ""`) on cleanup.
- **Never download all frames for mobile or reduced-motion users** — render a single poster
  `<img>` and the same copy. Use `(min-width: 768px) and (prefers-reduced-motion: no-preference)`
  plus an optional capability check.
- **Video:** 6–12 s, 720p, H.264 ~1–2 Mbps ≤ ~5 MB (+ optional WebM), dense keyframes for
  scrub-friendly seeking, `preload="auto"` only for a hero scrub clip, no `autoPlay`, unlock on
  iOS with a muted `play().then(pause)` once, and a poster that carries the message where seeking
  is throttled (iOS Low Power Mode).
- **Images:** explicit `width`/`height` or `aspect-ratio` everywhere (CLS 0), `loading="lazy"` and
  `decoding="async"` below the fold, `fetchPriority="high"` only on the LCP image, modern formats.
- **Fonts:** preload the 1–2 above-the-fold faces; trigger reveal/refresh on
  `document.fonts.ready` so SplitText measures final line breaks.
- **Fit videos/canvases into the motion score:** if a poster + CSS reveal communicates the same
  idea, don't ship the sequence or video at all.

---

## 9. Mobile pin risks

- Pins/scrubs/horizontal hijacks only at `min-width: 768px` and `no-preference`; below that use
  natural flow and native horizontal snap scrollers.
- Use `svh`/`dvh` for full-height stages; call `ScrollTrigger.config({ ignoreMobileResize: true })`
  so URL-bar resizes don't refresh mid-pin; still refresh on true orientation change.
- Avoid long pins on phones — a 160–250 % pin on desktop should become a static stacked section on
  mobile, not a shorter pin.
- Keep `syncTouch: false`; don't smooth touch scrolling. Nested scrollers inside drawers/modals
  need `data-lenis-prevent` and `overscroll-behavior: contain`.
- Test iOS Low Power Mode with reduced motion: scroll-video seeks may not paint; reduced path
  must show poster + copy.
- Avoid `overflow-x: hidden` on body wrappers that break `position: sticky`; use `overflow-x: clip`
  and fix the actual overflowing element.
- Test at 360×640, 390×844 and landscape; with 4× CPU slowdown and Slow 4G; capture no
  horizontal overflow.

---

## 10. Measuring

- **Chrome DevTools → Performance:** record page load and a full scroll pass with **4× CPU
  slowdown**; look for long tasks (> 50 ms), layout shifts, and forced reflows in the flame chart.
- **Rendering panel:** enable Paint flashing and Layer borders; watch for full-screen repaints
  during scroll (usually `backdrop-filter`, large shadows, or filters). “Scroll event violations”
  highlights non-passive / long scroll handlers.
- **React Profiler:** confirm zero re-renders during scroll and pointer movement; state changes
  should coincide only with threshold crossings.
- **Lighthouse / Web Vitals field data:** LCP, CLS, INP (lab INP is approximate; use real
  interactions: hover rows, open modal, toggle accordion, navigate).
- **Real devices:** a mid-range Android and an iPhone (with Low Power Mode) are non-negotiable
  before sign-off; also check Safari/Firefox desktop for clip-path/view-timeline differences.
- **Memory:** DevTools Memory snapshot before and after navigating away and back 5× — detached
  DOM nodes should not accumulate.

---

## 11. Pitfalls → fixes

| Pitfall | Fix |
| --- | --- |
| Two rAF loops / double speed Lenis | `autoRaf: false` and drive from `gsap.ticker` only; single owner per property |
| Pinned element itself is animated | Animate descendants only; never tween the pinned section |
| Pin jumps on load or font swap | Function-based `end` + `invalidateOnRefresh: true` + refresh after fonts/images |
| Pin breaks inside a wrapper | Remove `transform`/`filter`/`perspective` from ancestors; avoid `pinReparent` |
| Sticky element won't stick | Check ancestor `overflow: hidden`/`transform`; use `overflow-x: clip` |
| `scrollerProxy` added "just in case" | Not needed for Lenis (native scroll); remove it |
| Jank while scrubbing | Drop `filter`/`backdrop-filter`, reduce animated layers, use transforms, raise `scrub` slightly |
| Scroll handler feels laggy / poor INP | Remove layout reads and state updates from handlers; cache rects; `{ passive: true }` |
| `will-change` everywhere | Limit to 1–3 active transform nodes; remove when idle |
| Hero text invisible until JS / slow LCP | Render content visible; animate `from` in effects; never `opacity: 0` on LCP element |
| Content hidden on no-JS or unsupported browser | Base CSS = final state; `@supports` + `no-preference` wrap motion only |
| Preloader waits forever | Promise race + safety timeout; release scroll lock in cleanup |
| Animation survives route change / doubled triggers | `useGSAP` scope + `mm.revert()` + `contextSafe` for handler-created tweens |
| Stale hover-preview position after scroll | Cache container rect on enter, invalidate on leave/scroll |
| ScrollTrigger + CSS `scroll-behavior: smooth` | Set `scroll-behavior: auto`; let Lenis/ScrollTo handle scrolling |
| Velocity effect sticks skewed at the end | Global `ScrollTrigger "scrollEnd"` resets skew/scale to rest |
| Counter/sequence updates React state per frame | Write `textContent`/draw on canvas via refs; no state per frame |
| Offscreen canvas throws in StrictMode | Key the canvas or avoid `transferControlToOffscreen` on a reused node |
| Hidden tab resumes with a huge delta | Clamp delta, pause loops on `visibilitychange` and offscreen |
| Memory grows after route navigation | Cleanup matrix (§6): kill timelines/observers/listeners/timeouts; clear media `src` |
