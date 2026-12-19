# Transitions and Preloader

## Contents

- 1. Preloader choreography
- 2. Curtain / overlay page transitions (Next.js App Router)
- 3. Shared-element transitions with React 19.3 `<ViewTransition>`
- 4. Motion `AnimatePresence` exits and focus management
- 5. Route-change scroll, focus and announcement
- 6. Next.js App Router notes
- 7. Interruption and exit timing
- 8. Common mistakes → fixes

A preloader and a page transition are the same craft: make waiting feel designed, keep the user in
control, hand off with overlap, and never leave focus or scroll where it shouldn't be. Both are
**one signature beat** — if the site already has hero choreography, keep the route transition to a
quiet 150–200 ms fade.

Starter recipes: `assets/recipes/page-transition-curtain.tsx`,
`assets/recipes/shared-element-view-transition.tsx`, `assets/recipes/css/view-transitions.css`,
plus `tokens.ts` (`DUR`, `EASE`, `STAGGER`) and `css/patterns.css` (`r17`, `r18`).

---

## 1. Preloader choreography

**Purpose:** orient + emotion — cover a real first-load wait with a branded beat and overlap the
hero entrance into the curtain lift.

**When to use it:**

- First-load assets genuinely take > 0.4 s, or the brand moment is worth a short deliberate beat.
- **Never** on repeat navigation (sessionStorage flag), **never** as a fake timer, and **never**
  over LCP text: if the `<h1>` or hero image is the LCP element, prefer animating only the media
  and leave the text painted or render the overlay only after hydration with the hero painted
  underneath.

**Choreography (GSAP timeline, `assets/recipes/tokens.ts`):**

| t (s) | Beat | Tween |
| --- | --- | --- |
| 0.00 | Progress bar + counter | bar `scaleX 0 → 0.85`, 1.0 s, `power3.inOut`; counter 0→100, 1.0 s, same |
| 0.80 | Bar completes | `scaleX → 1`, 0.2 s, `power3.out` |
| 0.95 | Counter leaves | `yPercent → −100`, `autoAlpha → 0`, 0.3 s, `power3.in` |
| 1.00 | Curtain lifts | overlay `yPercent 0 → −100`, 0.85 s, `expo.inOut` |
| 1.25 | Hero lines enter (overlap 0.6 s) | `yPercent 115 → 0`, `autoAlpha 0 → 1`, 0.9 s, `expo.out`, stagger 0.07 |
| 1.85 | Release | `onDone()`, overlay unmounted, `clearProps`, focus untouched |

```tsx
const tl = gsap.timeline({ delay, onComplete: finish }); // delay floor ≈ 0.45 s to avoid a 1-frame flash
tl.fromTo(heroLines.current, { yPercent: 115, autoAlpha: 0 },
    { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.25)
  .fromTo(bar.current, { scaleX: 0 }, { scaleX: 0.85, duration: 1.0, ease: "power3.inOut" }, 0)
  .to(state, { count: 100, duration: 1.0, ease: "power3.inOut",
      onUpdate: () => { counter.current!.textContent = String(Math.round(state.count)); } }, 0)
  .to(bar.current, { scaleX: 1, duration: 0.2, ease: "power2.out" }, 0.8)
  .to(counter.current, { yPercent: -100, autoAlpha: 0, duration: 0.3, ease: "power3.in" }, 0.95)
  .to(overlay.current, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 1.0);
// gate `play()` on Promise.all([waitFor, fontsReady, minDuration]) with a 4 s safety timeout
```

**Rules:**

- **Cap the wait.** Gate on real work (`Promise.all([waitFor, document.fonts.ready, min 450 ms])`)
  with a hard safety timeout (4 s) so a stalled asset can never strand the overlay. Target ≤ ~1.5 s
  total from first paint to interactive hero.
- **Overlap, don't sequence.** Start the hero at ~0.25 s into the curtain lift — the overlap is
  the whole trick. Hard “and then” sequences feel like slides.
- **Scroll lock only while the overlay exists:** `overflow: hidden` (or `lenis.stop()`) applied
  in an effect and restored with the previous value in cleanup; release when the lift begins, not
  after.
- **Skip path:** add a visible “Skip intro” button (focusable, calls `finish` immediately). Note
  that an `inert` overlay blocks it — if you offer Skip, don't set `inert` on the overlay; keep
  the decorative parts `aria-hidden` instead.
- **A11y:** overlay `role="status" aria-live="polite" aria-label="Loading"`; counter/bar
  `aria-hidden="true"`; once hidden set `inert` (or unmount) so it can't be focused/read; a
  visually hidden live region announces completion. Focus is never trapped.
- **Reduced motion:** no counter, no curtain, no timeline — set overlay `display: none`, call
  `onDone()` in the same effect, hero static. Base DOM must already be readable.
- **Perf:** transform/opacity only; two layers max; no `backdrop-filter` on the lifting overlay;
  `will-change: transform` only while it moves.
- **Cleanup:** kill the timeline and clear the safety timeout on unmount (StrictMode remount
  re-runs the effect); never create the timeline outside the GSAP context.

---

## 2. Curtain / overlay page transitions (Next.js App Router)

**Purpose:** continuity + emotion — mask the route change with branded panels, push once the
viewport is opaque, reveal the new page underneath. No exit animation on the old page.

**When to use it:** portfolios and studio sites where routes share a header and a full-screen
branded beat fits. **Avoid** when back/forward dominates or when the transition needs a real data
fetch to finish (the curtain then honestly waits — never fake a fixed timeout).

**Choreography (`page-transition-curtain.tsx`):**

| Phase | Trigger | Panels | Timing |
| --- | --- | --- | --- |
| Cover | Click on `CurtainLink` (primary button, no modifiers, different path, not busy) | `yPercent 100 → 0` | 0.55 s `expo.inOut`, stagger 0.05 s × 4 (0.70 s total) |
| Navigate | Cover complete | — | `sessionStorage.setItem(flag,"1")` → `router.push(href)` while opaque |
| Reveal | `pathname` changes with flag set | `yPercent 0 → −100` | 0.65 s `expo.inOut`, stagger 0.045 s (0.79 s total) |
| Release | Reveal complete | — | overlay `pointer-events: none`, scroll unlock, focus `<main id="main" tabIndex={-1}>` (`preventScroll`), panels parked at `yPercent: 100` |

**Implementation sketch:**

```tsx
// Mount <RouteCurtain /> once in app/layout.tsx; give <main id="main" tabIndex={-1}> there.
// CurtainLink: real <a href>; ignore meta/ctrl/shift/alt/middle clicks; skip when href === pathname or busy.
if (reduce) { router.push(href); return; }                   // no curtain, no lock, no delay
document.documentElement.style.overflow = "hidden";
gsap.killTweensOf(panels);
gsap.set(overlay, { pointerEvents: "auto" });
gsap.timeline({ defaults: { ease: "expo.inOut" },
    onComplete: () => { sessionStorage.setItem(KEY, "1"); router.push(href); } })
  .set(panels, { yPercent: 100 })
  .to(panels, { yPercent: 0, duration: 0.55, stagger: 0.05 });

useEffect(() => { // in RouteCurtain, keyed on pathname
  if (sessionStorage.getItem(KEY) !== "1") return;
  sessionStorage.removeItem(KEY);
  const tl = gsap.timeline({ defaults: { ease: "expo.inOut" }, onComplete: () => {
    gsap.set(overlay, { pointerEvents: "none" });
    document.documentElement.style.overflow = "";
    document.getElementById("main")?.focus({ preventScroll: true });
    gsap.set(panels, { yPercent: 100 });
  } });
  tl.set(panels, { yPercent: 0 }).to(panels, { yPercent: -100, duration: 0.65, stagger: 0.045 });
  return () => { tl.kill(); document.documentElement.style.overflow = ""; };
}, [pathname]);
```

**Guards & failure paths:**

- Guard modified clicks (cmd/ctrl/shift/alt/middle) so new-tab still works; keep the real `<a href>`.
- Keep a `busy` ref so double clicks don't double-push; unlock it when the overlay hides or the
  route changes — never leave it true forever after a failed navigation.
- If `router.push` rejects, clear the sessionStorage flag, `pointerEvents`, and overflow in a
  catch so the overlay never strands the page.
- **bfcache:** add a `pageshow` listener; when `event.persisted` is true, clear the flag and reset
  overflow/`pointerEvents` (user may have backed out mid-cover).
- **Back/forward:** not intercepted — native instant navigation is correct. Just ensure the
  overlay isn't mid-state (reset on `popstate`/pathname change cleanup).
- **Reduced motion:** `useReducedMotion()` → `router.push(href)` directly; no overlay, no lock, no
  delay; CSS also sets any residual transitions to 0.
- **A11y:** overlay `aria-hidden="true"`, never focus-trapped, `pointer-events: auto` only while
  moving so clicks don't land on a dying page. Move focus to `<main>` after reveal; new page title
  is announced by Next metadata. Keyboard Enter on a link gets the same choreography as pointer.
- **Perf:** four fixed full-height panels, transform only; `will-change: transform`;
  `pointer-events: none` at rest.

---

## 3. Shared-element transitions with React 19.3 `<ViewTransition>`

**Purpose:** continuity — the clicked thumbnail becomes the detail hero (position + size morph)
while the rest of the page swaps. This is React's declarative wrapper over the browser View
Transitions API; **never call `document.startViewTransition()` yourself** alongside it.

**Verified platform facts (Dec 2026):**

- React **19.3** made `<ViewTransition>` stable (with `addTransitionType`, `<Activity>`, Fragment
  refs). Kinds: `enter`, `exit`, `update`, `share`.
- **Next.js 16.5 App Router works with zero configuration.** `<Link>`, `router.push()`,
  `router.replace()` are transitions and trigger `<ViewTransition>`.
- **Back/Forward, `router.back()`, `router.forward()` and history swipe do not animate** — React
  skips them to preserve scroll and form restoration. Don't promise animated browser back.
- Browser support: same-document Chrome/Edge 111+, Safari 18+, Firefox 144+; cross-document
  Chrome/Edge 126+, Safari 18.2+, Firefox 162+ (shipped 2026-12-08/09).
- React does **not** disable animations for reduced motion — CSS must.

**Contract (`shared-element-view-transition.tsx`):**

```tsx
// Both grid thumbnail and detail hero render the SAME stable name and share="morph".
<ViewTransition name={`photo-${photo.id}`} share="morph" default="none">
  <div className="r18-thumb"><img src={photo.src} alt={photo.title} width={photo.width} height={photo.height} /></div>
</ViewTransition>
// Detail page: same name on the hero, fetchPriority="high" on the image.
<Link href={`/photos/${photo.id}`} aria-label={`View ${photo.title}`}>…</Link>
<Link href="/photos" transitionTypes={["nav-back"]}>← All photographs</Link>
```

```css
::view-transition-group(.morph) {
  animation-duration: 400ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}
::view-transition-image-pair(.morph) { animation-name: vt-morph-blur; }
@keyframes vt-morph-blur { 0%, 100% { filter: blur(0); } 30% { filter: blur(3px); } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*), ::view-transition-new(*), ::view-transition-group(*) {
    animation-duration: 0s !important; animation-delay: 0s !important;
  }
}
```

**Choreography:** shared morph 0.40 s (`cubic-bezier(0.22, 1, 0.36, 1)`) with a 3 px blur peak at
30 % on the image pair to hide pixel interpolation. `default="none"` disables the browser
crossfade for unrelated transitions so only the morph runs. Optional directional route motion:
`enter={{ "nav-forward": "nav-forward", default: "none" }}` / `exit` on `<ViewTransition>` plus
`<Link transitionTypes={["nav-forward"]}>`; CSS slides 56 px, exit 160 ms ease-in, enter 420 ms
ease-out delayed 120 ms (`css/view-transitions.css`). Keep the header anchored with
`::view-transition-group(site-header) { animation: none; z-index: 100 }`.

**Rules and pitfalls:**

- `enter`/`exit` fire only if `<ViewTransition>` is the **first thing rendered** in its subtree.
- `share` can be deeply nested if the same `name` exists in both the removed and inserted trees in
  the same transition.
- **Names must be globally unique at any moment** (two mounted nodes with the same
  `view-transition-name` skips the transition or morphs the wrong node). Use stable IDs, never
  array indexes. Elements outside the viewport don't form pairs.
- The destination must render in the **same commit** as the navigation (prefetch/route cache).
  If the detail page suspends into a fallback first, no pair forms — animate the fallback
  enter/exit instead.
- A transition snapshots the page: old snapshots are non-interactive; named participants are
  skipped by hit-testing while transitioning. Don't name rapidly clicked controls; keep named
  elements to 1–2 per navigation.
- `::view-transition { pointer-events: none }` lets clicks pass through to the live page.
- **A11y:** `<Link>` stays a real anchor (keyboard, middle-click, cmd-click, new tab). Focus and
  scroll follow normal navigation (Next handles scroll); keep a focusable `<main>` / heading
  target and a skip link. CSS zeroes durations under reduced motion.
- **No View Transitions fallback:** Motion `layoutId={`photo-${id}`}` with both states in
  `<AnimatePresence>` (portal for modals), or plain instant navigation. Multi-page apps: opt in
  both documents with `@view-transition { navigation: auto; }` + matching `view-transition-name`
  (Chrome/Edge 126+, Safari 18.2+, Firefox 162+); same-origin only, render-blocking key content
  adds latency.

---

## 4. Motion `AnimatePresence` exits and focus management

For in-page overlays, menus, toasts and dialogs, AnimatePresence is the exit engine:

- Direct children need stable unique keys; the conditional must live **inside** `<AnimatePresence>`
  (`{open && …}` inside, not wrapping the conditional).
- Modes: default `sync` (enter/exit overlap, good for crossfades), `wait` (one child at a time —
  exit finishes before enter), `popLayout` (exiting element pops out of layout flow; children
  need `forwardRef`, parent non-static positioned). Use `initial={false}` so first mount doesn't
  animate.
- **Exits faster than enters:** exit duration ≈ 60–70 % of enter with an ease-in (e.g. enter
  spring 360/34/0.8 ≈ 0.35 s, exit 0.18 s `easeIn`, y 12). Overlap by default; avoid long exit
  tails that delay the next state.
- **Focus:** capture the trigger element before mounting; focus the new panel once mounted; trap
  `Tab`/`Escape` on `document`; restore focus to the trigger on cleanup. In Motion 15 exiting
  children are automatically `inert`, so never move focus to a node that is exiting — wait for
  `onExitComplete` or focus the next target immediately.
- **Scroll lock:** restore the exact previous `documentElement.style.overflow` (or call
  `lenis.start()`), including if the component unmounts mid-exit.

---

## 5. Route-change scroll, focus and announcement

- **Scroll:** Next App Router scrolls to top on push and restores on back/forward — leave it
  alone. With a curtain/preloader, only lock while covered and release at reveal; with Lenis call
  `lenis.resize()` and `ScrollTrigger.refresh()` after the new route commits (`requestAnimationFrame`).
  Don't set `history.scrollRestoration = "manual"` unless the preloader requires it.
- **Focus:** after any intercepted navigation, move focus to `<main id="main" tabIndex={-1}>`
  with `{ preventScroll: true }` (the curtain component does this on reveal) so keyboard and
  screen-reader users start in the new content. Visible `:focus-visible` styles for
  `[tabindex="-1"]` should not show a huge outline on mouse navigation — style
  `:focus-visible` only.
- **Announcement:** Next updates the document title and its route announcer handles screen-reader
  route announcements; for custom curtain/transition flows make sure `<title>`/metadata updates on
  the destination and a live region isn't left holding "Loading". Keep loading status text
  outside the overlay so it isn't removed mid-announcement.
- **Reduced motion:** every transition must have a direct route-change path with no overlay, no
  lock and no delay — test with reduced motion on and navigate by keyboard.

---

## 6. Next.js App Router notes

- Add `"use client"` to the provider, curtain, `CurtainLink`, and any component using
  `usePathname`, `useRouter`, `useReducedMotion` or GSAP.
- Mount `<SmoothScrollProvider>` and `<RouteCurtain>` once in `app/layout.tsx` (inside `<body>`);
  the curtain must persist across routes to catch the pathname change.
- `template.tsx` remounts on every navigation — useful for short per-page entrance animations, not
  for persistent overlays.
- Prefetch matters: `<Link>` prefetches in-view links by default; shared-element morphs need the
  destination ready in the same commit.
- Keep `<main id="main" tabIndex={-1}>` in the layout or each page so focus targets always exist.
- Avoid wrapping the whole page in a named `<ViewTransition>` expecting children to morph — name
  the specific elements.

---

## 7. Interruption and exit timing

- Clicking a second link during cover/reveal: ignore while `busy`, or kill the running timeline,
  reset panels and start over — never let two timelines fight over the same panels.
- Opening a drawer and closing it mid-enter: AnimatePresence interrupts from the current value;
  exit should still be the shorter 0.18 s. Test rapid open/close/open.
- Preloader interrupted by route change or back button: safety timeout + cleanup must always
  release overflow and call `onDone` at most once (`done` flag).
- `onExitComplete` is the right place to clear timers, release scroll lock, or complete deferred
  unmount work; don't rely on a `setTimeout` matched to spring duration.

---

## 8. Common mistakes → fixes

| Mistake | Fix |
| --- | --- |
| Preloader waits for `window.load` with no cap | Gate on promises + 4 s safety timeout + min 450 ms floor |
| Hero reveal starts after curtain finishes | Overlap: start hero ~0.25 s into the lift |
| LCP heading hidden behind overlay / `opacity: 0` | Keep LCP text painted or animate media only; overlay after hydration |
| Skip button blocked by `inert` overlay | Leave overlay focusable if Skip exists; `aria-hidden` decorative parts only |
| Scroll left locked after transition | Restore previous overflow in cleanup, on `pageshow`, and on error paths |
| `sessionStorage` flag stranded after failed push | Clear flag/pointerEvents/scroll in catch; clear on `pageshow` persisted |
| Focus stays on the old link after route change | Focus `<main tabIndex={-1}>` after reveal with `preventScroll` |
| Two elements share a `view-transition-name` | Stable unique IDs per item; one instance mounted at a time |
| View Transition doesn't morph on detail pages | Destination suspends first → prefetch/cache so it commits in the same transition; animate fallback instead |
| Expecting animation on browser Back/Forward | React skips them; test that instant back still feels clean |
| Reduced motion still plays curtain/morph | Explicit reduced branch + `::view-transition-*` CSS durations 0s |
