# Scroll Architecture and Setup

## Contents

- 1. Choose the scroll owner
- 2. Canonical Lenis + GSAP integration
  - Vanilla
  - React / Next.js provider (mount once in the root layout)
  - ScrollSmoother alternative (only if chosen instead of Lenis)
- 3. `useGSAP`: scope, dependencies, `contextSafe`
- 4. `gsap.matchMedia()` for desktop, mobile and reduced motion
- 5. Pinning rules
- 6. Refresh triggers and measurement
- 7. Anchors, hash navigation, scroll restoration
- 8. Mobile and nested scrollers
- 9. CSS scroll-driven setup (progressive enhancement)
- 10. Architecture checklist

Smooth scroll and scroll-linked motion share one requirement: **one clock, one owner, one cleanup
path**. Get this layer right and every pattern in `03`–`05` behaves; get it wrong and pins drift,
anchors stutter, and route changes leak triggers. Reference implementation:
`assets/recipes/smooth-scroll-provider.tsx`.

---

## 1. Choose the scroll owner

| Situation | Owner | Notes |
| --- | --- | --- |
| No scroll effects yet, simple reveals | Native scroll (CSS + IO / Motion `useInView`) | No library. Lowest cost. |
| Inertial wheel smoothing, marketing/portfolio site | **Lenis 1.3 + GSAP ticker** | Recommended default when GSAP is present or scrub is needed. |
| GSAP site that wants `data-speed` / `data-lag` parallax helpers | **ScrollSmoother** | Wrapper/content DOM requirement; never alongside Lenis. |
| Static/simple progressive enhancement | CSS `animation-timeline: scroll()/view()` | Progressive enhancement only; no pin/scrub. |

Decide once, write it down in the motion score, and never mount two smooth layers on the same
document. `window.scrollY` stays the source of truth with Lenis and ScrollSmoother (both drive
real native scroll), so `position: sticky`, keyboard scrolling, anchors, and ScrollTrigger all
keep working.

---

## 2. Canonical Lenis + GSAP integration

### Vanilla

```ts
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
  autoRaf: false,          // we drive raf from GSAP's ticker
  lerp: 0.1, smoothWheel: true, syncTouch: false,   // native touch scrolling is better
  anchors: { offset: 0 },  // or true
  respectReducedMotion: true, // default; leave it on
});
const update = (time: number) => lenis.raf(time * 1000); // ticker: seconds → Lenis: ms
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(update);
gsap.ticker.lagSmoothing(0);
document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

// teardown (route unmount / HMR)
lenis.off("scroll", ScrollTrigger.update);
gsap.ticker.remove(update);
gsap.ticker.lagSmoothing(500, 33);
lenis.destroy();
```

Do **not** create a `scrollerProxy`. Lenis moves the real scroll position, so ScrollTrigger needs
only the ticker line and the `scroll` event. Never pass `autoRaf: true` while also calling `raf()`
from the ticker — the scroll runs at 2× speed.

### React / Next.js provider (mount once in the root layout)

```tsx
// components/smooth-scroll-provider.tsx
"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    lenis?.on("scroll", ScrollTrigger.update);
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    return () => {
      lenis?.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={{
      autoRaf: false, lerp: 0.1, smoothWheel: true, syncTouch: false,
      anchors: { offset: 0 }, respectReducedMotion: true,
      autoResize: true, allowNestedScroll: false,
    }}>
      {children}
    </ReactLenis>
  );
}
```

- Import `lenis/dist/lenis.css` once in the layout/globals; keep `scroll-behavior: auto`.
- The effect is idempotent under **StrictMode**: the cleanup removes the exact ticker callback,
  detaches the scroll listener, and restores lag smoothing before the second mount re-adds them.
  Never construct `new Lenis()` at module scope in a React app — it escapes cleanup.
- `ReactLenis` calls `destroy()` when the provider unmounts and handles `autoResize`.
- `useLenis()` returns the instance anywhere below the provider (or globally with `root`):
  `lenis.scrollTo("#contact", { offset: -80 })`, `lenis.stop()`/`start()` for preloaders,
  `lenis.lock()`/`unlock()` for overlays, `lenis.resize()` after dynamic content height changes,
  `lenis.reset()` before a router scrolls programmatically.

### ScrollSmoother alternative (only if chosen instead of Lenis)

```tsx
// #smooth-wrapper wraps #smooth-content in layout; position:fixed UI lives OUTSIDE the wrapper.
useGSAP(() => {
  const smoother = ScrollSmoother.create({
    wrapper: "#smooth-wrapper",
    content: "#smooth-content",
    smooth: 1,
    effects: true,        // enables data-speed="0.8" / data-lag="0.2" / data-speed="clamp(0.5)"
    smoothTouch: 0,       // no touch smoothing by default
  });
  return () => smoother.kill();
}, { scope: wrapperRef });
```

---

## 3. `useGSAP`: scope, dependencies, `contextSafe`

Register plugins once at module scope and wrap each section's setup in `useGSAP` with `scope` so
selector strings are scoped to the section root.

```tsx
"use client";
const root = useRef<HTMLElement>(null);
useGSAP((_, contextSafe) => {
  // sync-created animations, ScrollTriggers, SplitText are reverted on unmount
  const split = SplitText.create("[data-title]", {
    type: "lines", mask: "lines", autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, {
      yPercent: 115, stagger: 0.08,
      scrollTrigger: { trigger: "[data-title]", start: "top 82%", once: true },
    }),
  });
  const onClick = contextSafe?.(() => gsap.to("[data-panel]", { y: 0, duration: 0.4 }));
  root.current?.addEventListener("click", onClick!);
  return () => root.current?.removeEventListener("click", onClick!);
}, { scope: root });
```

Imports are the standard `gsap`, `gsap/ScrollTrigger`, `gsap/SplitText`, `@gsap/react` set
registered once at module scope.

- `contextSafe` is required for animations/triggers created **after** the hook runs (handlers,
  async fetches, timers) so they are reverted on unmount.
- Passing `dependencies` re-runs the hook; add `revertOnUpdate: true` if the previous run's
  animations should be torn down first (default `false` reverts only on unmount).
- Vanilla/non-React: `const ctx = gsap.context(() => {...}, scopeEl); … ctx.revert();`.

---

## 4. `gsap.matchMedia()` for desktop, mobile and reduced motion

Never branch scroll behavior in render (`window.innerWidth`) — branch inside `matchMedia`, which
re-evaluates live on resize and preference change and reverts the previous branch before running
the new one.

```tsx
useGSAP(() => {
  const mm = gsap.matchMedia();
  // Reduced motion: no pins, no scrubs, no SplitText. DOM stays static.
  mm.add("(prefers-reduced-motion: reduce)", () => root.current?.classList.remove("is-enhanced"));
  // Desktop + motion allowed: pinned scrub story.
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
    root.current?.classList.add("is-enhanced");
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root.current, start: "top top", end: "+=160%", pin: true,
        scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true, // recompute on refresh
      },
    });
    tl.to("[data-panel]", { autoAlpha: 1, yPercent: 0 }).to("[data-rail]", { scaleY: 1 }, 0);
    return () => root.current?.classList.remove("is-enhanced"); // runs when branch reverts
  });
  return () => mm.revert();
}, { scope: root });
```

- Conditions can combine any media queries: `(min-width: 768px)`, `(max-width: 767px)`,
  `(prefers-reduced-motion: no-preference)`, `(pointer: fine)`, `(hover: hover)`.
- Keep branches mutually exclusive in effect; multiple matching branches stack.
- `mm.revert()` inside the hook cleanup kills all timelines/triggers created in branches.
- CSS should mirror the same conditions (`.r05-gallery` pinned layout only under
  `@media (min-width: 768px) and (prefers-reduced-motion: no-preference)`) so the no-JS/reduced
  state matches what GSAP sees.

---

## 5. Pinning rules

- **Animate descendants, never the pinned element.** `pin: true` transforms/fixes the trigger
  section; tween children inside it (`[data-panel]`, `[data-track]`).
- **Function-based measurements + `invalidateOnRefresh: true`:** `end: () =>
  \`+=\${track.scrollWidth - viewport.clientWidth}\`` recomputes when ScrollTrigger refreshes.
- **`anticipatePin: 1`** reduces the one-frame jump on enter; add `pinSpacing: true` (default)
  and let ScrollTrigger insert its spacer. Do not set `height: 100vh` on the section in CSS when
  pinned unless using the layout pattern in the recipes (the spacer supplies the scroll range).
- **Do not pin inside a transformed/filtered ancestor** (`transform`, `perspective`, `filter` on
  a parent breaks `position: fixed`); avoid `pinReparent` unless unavoidable (expensive).
- **Never nest pins** (`pinnedContainer` is not for nested pinning) and never put
  `position: sticky` + `pin` on the same element.
- **Scrubbed timelines:** `scrub: 0.6–1.0` (catch-up seconds) feels smoother than `scrub: true`
  (direct lock, jitters on stepped wheel input); `ease: "none"` on scrubbed segments; tiny
  eases only on short sub-tweens, never one eased full-range scrub.
- **Mobile:** `ScrollTrigger.config({ ignoreMobileResize: true })` once at app start so URL-bar
  show/hide resizes don't trigger refreshes mid-pin. Use `100svh` for full-height stages.
- **`body`/root overflow:** never leave `overflow: hidden` on `<html>` after a pin/overlay; restore
  with a cleanup. `overflow-x: clip` on a wrapper is safer than `hidden` (doesn't create a scroll
  container that breaks sticky).

---

## 6. Refresh triggers and measurement

Stale measurements are the #1 pin bug. Refresh when layout actually changes:

| Cause | Handling |
| --- | --- |
| Web fonts load | `document.fonts.ready.then(() => ScrollTrigger.refresh())` |
| Images / media above or inside pins load | call `ScrollTrigger.refresh()` after decode/load, or trust `invalidateOnRefresh` + re-refresh; set explicit `width`/`height`/`aspect-ratio` |
| Window resize | ScrollTrigger refreshes automatically; function-based `end` values recompute |
| Dynamic content changes (accordion open, filters, route content) | `ScrollTrigger.refresh()` after the DOM update (rAF or after transition) |
| Horizontal track width changes | `ResizeObserver` on the track/viewport → `ScrollTrigger.refresh()`; disconnect on unmount |
| Mobile URL bar resize | `ScrollTrigger.config({ ignoreMobileResize: true })` |
| Canvas/video stage resize | `ResizeObserver` → resize backing store, redraw current frame |
| SPA route change | re-run section setup via `useGSAP`; refresh in `requestAnimationFrame` after the new DOM commits |

```tsx
// Per-route refresh island (Client Component) for Next App Router
"use client";
export function RouteScrollSync() {
  const pathname = usePathname();           // next/navigation
  const lenis = useLenis();                 // lenis/react
  useEffect(() => {
    const raf = requestAnimationFrame(() => { ScrollTrigger.refresh(); lenis?.resize(); });
    return () => cancelAnimationFrame(raf);
  }, [pathname, lenis]);
  return null;
}
```

---

## 7. Anchors, hash navigation, scroll restoration

- **In-page anchors:** enable Lenis `anchors: { offset: 0 }` (or `onClick` →
  `lenis.scrollTo(hash, { offset: -headerHeight })`). Add `scroll-margin-top` to targets for
  native fallback when Lenis is skipped. Keep `scroll-behavior: auto`.
- **Deep link on load (`/#work`):** the browser jumps before Lenis initialises; after mount call
  `lenis.scrollTo(window.location.hash, { immediate: true })` (or leave the browser position and
  call `lenis.resize()`), then refresh ScrollTriggers so pinned sections start in sync.
- **Skip links:** never smooth them into a slow ride — leave them native (no anchors option) or
  `lenis.scrollTo(target, { immediate: true })` and move focus to the target (`tabIndex={-1}` +
  `focus({ preventScroll: true })`).
- **History:** leave `history.scrollRestoration` at `auto` so back/forward restores positions
  (including through Lenis). Only `"manual"` when a preloader holds the top — restore the saved
  position after the overlay lifts.
- **Next.js App Router:** `router.push` scrolls to top; back/forward restores automatically. If
  content mounts asynchronously, refresh once in the next frame (island above). Never call
  `lenis.scrollTo(0)` on back navigation.
- **Curtain/overlay transitions:** lock with `lenis.stop()` (or `overflow: hidden`) while covered
  and **always** unlock in cleanup — including interrupted navigation and `pageshow` restore.

---

## 8. Mobile and nested scrollers

- Pins/scrubs/horizontal hijacks only at `(min-width: 768px)` + `no-preference`; below that use
  native vertical flow and native horizontal scroll-snap scrollers (`x proximity`).
- Keep `syncTouch: false`; smooth touch scrolling fights iOS Safari and accessibility.
- Use `svh`/`dvh` (`min-height: 100svh`) for full-viewport stages so browser chrome resizing
  doesn't jump pins; refresh after true orientation changes (`ignoreMobileResize: true` ignores
  URL-bar-only resizes).
- Nested scrollers (modal/drawer bodies, code blocks, carousels, maps) need
  `data-lenis-prevent` (or `allowNestedScroll: true` as a blunt tool) plus
  `overscroll-behavior: contain`.

---

## 9. CSS scroll-driven setup (progressive enhancement)

```css
/* Base CSS = final, visible state. No JS, no listeners. */
.progress { transform-origin: 0 50%; scale: 1 1; }
@supports (animation-timeline: scroll()) {
  .progress { scale: 0 1; animation: progress linear both; animation-timeline: scroll(root block); animation-range: 0% 100%; }
  @keyframes progress { to { scale: 1 1; } }
}
/* Reveals only when motion is welcome and supported; base stays visible. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
    @keyframes rise { from { opacity: 0; translate: 0 40px; } to { opacity: 1; translate: 0 0; } }
  }
}
```

Detect from JS only if you must choose a fallback: `CSS.supports("animation-timeline: view()")`.
Never load a JS fallback for the same element when native is supported.

---

## 10. Architecture checklist

- [ ] One smooth-scroll owner (Lenis **or** ScrollSmoother **or** native); no `scrollerProxy`.
- [ ] Ticker wiring exact (`lenis.raf(time * 1000)` in `gsap.ticker.add`,
      `lenis.on("scroll", ScrollTrigger.update)`, `lagSmoothing(0)`) with matching cleanup.
- [ ] `lenis.css` imported; `scroll-behavior: auto`; `syncTouch: false`; `respectReducedMotion: true`.
- [ ] Section setup in `useGSAP` with `scope`; `matchMedia` for breakpoint + reduced branches;
      dynamic animations wrapped in `contextSafe`.
- [ ] `invalidateOnRefresh: true` + function-based measurements on responsive pins; refresh after
      fonts/images/route; `ResizeObserver` for horizontal tracks/canvas.
- [ ] `ScrollTrigger.config({ ignoreMobileResize: true })` set once; anchors, skip links, deep
      links, and back/forward land correctly with focus visible.
- [ ] Route change reverts old triggers, refreshes in rAF, calls `lenis.resize()`.
- [ ] `overflow`/scroll lock restored in every exit path; console clean in StrictMode.
