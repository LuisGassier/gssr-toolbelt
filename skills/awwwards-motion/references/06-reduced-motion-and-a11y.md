# Reduced Motion and Accessibility

## Contents

- 1. Substitution matrix per pattern
- 2. Implementation per stack
  - CSS
  - Motion (`motion/react`)
  - GSAP
  - Live change events
- 3. Content visibility and no-JS
- 4. WCAG 2.2 criteria that motion work touches
- 5. Keyboard and focus with sticky, pins and overlays
- 6. Scroll-jacking cautions
- 7. Screen reader semantics for motion patterns
- 8. Testing checklist
- 9. Opt-in animation pattern

Reduced motion is a **designed mode**, not a global off switch, and accessibility is part of the
same choreography: if the motion only works when nothing moves, it was never a designed
experience. Every pattern in this skill has an authored normal state, a reduced-motion
substitution, a no-JS state and (where relevant) a failed-media state.

Rule at the top of every motion score: **content exists in the base DOM, visible and usable;
motion is layered on top and its absence never removes information.**

---

## 1. Substitution matrix per pattern

| Pattern (reference / recipe) | Normal | Reduced-motion substitute | Mobile / touch |
| --- | --- | --- | --- |
| Preloader (`05`, recipe 01) | Counter + curtain lift + hero overlap | Overlay hidden immediately, `onDone()` in same effect, hero static | Same; skip on repeat visits |
| Hero entrance (`05`) | Masked lines + media clip + UI stagger | No SplitText, no clip, no stagger; everything painted | Media-only or lighter stagger |
| Pinned story scrub (`03` §2, `pinned-scrub.tsx`) | Pin 160–250 %, panel swaps | Static stacked panels, all text visible, counters final | No pin below 768 px |
| Sticky stack (`03` §3, `sticky-stacked-cards.tsx`) | Cards recede scale 0.92 / opacity 0.72 | MotionValues ignored; stack collapses to a plain list | Depth optional |
| Horizontal gallery (`03` §4, `horizontal-gallery.tsx`) | Pin + translate track | Native horizontal scroller (`scroll-snap-type: x proximity`) or vertical grid | Native scroller |
| Parallax layers (`03` §5, `parallax-layers.tsx`) | ±48–84 px layers, media 1.06→1 | `y = 0`, `scale = 1` (layers static) | Static |
| Clip reveal media (`03` §6, `clip-reveal-media.tsx`) | clip-path inset + scale 1.16→1 | Full-frame clip, scale 1 from first paint | Usually static-off on mobile if heavy |
| Image sequence canvas (`03` §7) | Pin 220 %, 24–60 frames | Single poster `<img>` + copy; no preload, no pin | Poster only |
| Scroll-driven video (`03` §8) | Pin 180 %, `currentTime` scrub | Paused poster + copy; no video decode/pin | Poster only |
| Velocity skew (`03` §9) | `quickTo` skew ±5°, scale | No ScrollTrigger, no transform | Disabled |
| Word highlight (`04` §3) | opacity 0.62→1 per word on scroll | All words opacity 1, no scroll link | Works if statement is short |
| Split-line reveal (`04` §1, `split-lines-reveal.tsx`) | SplitText masked line rise | DOM never split; heading untouched | Same reduced path optional |
| Masked word rise (`04` §2) | Words rise stagger 35 ms | `initial={false}`, static words | Static |
| Scramble (`04` §4, `text-scramble.tsx`) | ScrambleText decode | Final text shown statically | Static |
| Kinetic marquee (`04` §5) | Velocity-driven band | Static wrapped band, duplicate hidden, no rAF | Static |
| CSS infinite marquee (`04` §5) | CSS loop 40 s | `animation: none`, wrapped centered list | Static |
| Counter (`04` §6) | 1.6 s count-up on view | Final value immediately | Count-up allowed unless reduced |
| Magnetic button / cursor follower (`04` §7–8, `magnetic-button-cursor.tsx`) | Spring pull 28 px / follower | Magnetic off, follower not rendered, native cursor | Never on coarse pointer |
| Hover preview list (`04` §9) | Floating image preview | No preview; static inline thumb, focus underline | Inline thumbs |
| Tilt + spotlight (`04` §10) | ±7° tilt + tracking light | Flat card; spotlight static/centered | Flat card |
| Accordion (`04` §11) | `grid-template-rows 0fr→1fr` 320/240 ms | Transition duration 0.01 ms; state unchanged | Same |
| Modal / drawer (`04` §12) | Spring enter, 0.18 s exit | Duration 0 opacity snap; focus trap unchanged | Same |
| Marquee/nav hide (`03` §11) | Header translates on scroll down | Header always visible; progress bar may stay | Always visible |
| Footer reveal (`03` §12) | Sticky footer uncover | Natural scroll (sticky behaviour is spatial; optional accent removed) | Static footer |
| Scrollytelling (`03` §13) | Sticky visual + crossfade/scale | Instant crossfade `duration: 0`; or inline images per step | Sticky 38svh or inline |
| Page transition curtain (`05` §2, `page-transition-curtain.tsx`) | Cover 0.55 s, reveal 0.65 s | `router.push(href)` directly; no overlay/lock/delay | Same |
| Shared-element View Transition (`05` §3) | Morph 0.40 s + blur | CSS sets all `::view-transition-*` durations/delays to 0 s | Same |
| CSS scroll-driven (`03`, `01` §1) | `animation-timeline` reveal/progress | Base CSS = final state; reveals only inside `no-preference` | Supported browsers |
| Shader / WebGL background (`07`) | Animated scene | Static rendered frame / poster | Poster + low-power branch |

Keep **state feedback**: focus rings, hover color, active press, error/success text, ≤ 180 ms
opacity/colour transitions are not vestibular triggers and should remain.

---

## 2. Implementation per stack

### CSS

```css
/* 1. Base CSS is the final, visible state — never hidden waiting for an animation. */
.reveal { opacity: 1; translate: 0 0; }

/* 2. Reveals/loops only when motion is welcome AND supported. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
  }
}

/* 3. Reduced-mode overrides for authored transitions (accordion, icon rotate, etc.). */
@media (prefers-reduced-motion: reduce) {
  .r24-panel, .r24-icon { transition-duration: 0.01ms !important; }
  .r22-track { animation: none; }
  ::view-transition-old(*), ::view-transition-new(*), ::view-transition-group(*) {
    animation-duration: 0s !important; animation-delay: 0s !important;
  }
}
```

`prefers-reduced-motion` values: `no-preference | reduce` (`reduce` is the only value you must
branch on; `(prefers-reduced-motion)` alone is equivalent). It is a **live** preference — media
query listeners must update without reload.

### Motion (`motion/react`)

- Wrap the app (or a subtree) in `<MotionConfig reducedMotion="user">`: Motion automatically
  disables **transform and layout** animations while keeping opacity/background-color
  transitions — a good baseline for UI components.
- For manual swaps (disable parallax/scrub/autoplay video/follower, change values), use
  `useReducedMotion()`. It is reactive to OS changes and hydration-safe (reads after mount).
- Never call hooks conditionally: compute `useScroll`/`useTransform`/`useSpring` unconditionally,
  then pick static values in `style`:

```tsx
const reduce = useReducedMotion() ?? false;
const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
const y = useTransform(scrollYProgress, [0, 1], [48, -48]);
<motion.div style={{ y: reduce ? 0 : y }} />
<motion.h2 initial={reduce ? false : "hidden"} whileInView={reduce ? undefined : "show"} />
```

- With `useSpring` wrapping `useScroll`, `skipInitialAnimation: true` avoids a mount-time jump
  when the user flips the setting or the page restores mid-scroll.
- `<AnimatePresence>` exits: use `duration: 0` opacity swap under reduced motion.

### GSAP

Use `gsap.matchMedia()` with mutually exclusive branches and revert everything:

```tsx
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: reduce)", () => {
  root.current?.classList.remove("is-enhanced");   // CSS returns to static, readable flow
  gsap.set(overlay.current, { display: "none" });  // preloader example
  onDoneRef.current?.();
});
mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
  // SplitText, ScrollTrigger pins/scrubs, timelines — created only here
  return () => { /* revert classes */ };
});
return () => mm.revert();
```

- Never create SplitText, pins, or scrubs in the reduced branch; when the OS setting flips live,
  GSAP reverts the matching branch and runs the other.
- For one-off GSAP transitions created in handlers, read
  `window.matchMedia("(prefers-reduced-motion: reduce)").matches` at call time and pass
  `duration: 0` (or skip the tween) — never rely on a helper that doesn't exist.
- Lenis: keep `respectReducedMotion: true` (default). Under reduced motion Lenis forces
  `lerp = 1`, makes programmatic `scrollTo` instant, keeps the loop running so scroll-synced
  visuals stay correct, and reacts live. Do not set it `false`.

### Live change events

`useReducedMotion()` (Motion), `gsap.matchMedia()`, CSS `@media` and Lenis all react to live
changes. Custom DOM code must add a listener:

```ts
const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
const onChange = () => { /* cancel rAF/timeline, reset transforms, set static state */ };
mq.addEventListener("change", onChange);
return () => mq.removeEventListener("change", onChange);
```

When switching into reduce mid-animation: kill timelines/rAF, clear transforms/`will-change`,
stop autoplaying media, set final CSS values. When switching out: re-init through the normal
setup path.

---

## 3. Content visibility and no-JS

- **No `opacity: 0` trap in server HTML / CSS base.** Content must read with JS disabled, with
  the motion chunk blocked, and under reduced motion.
- **CSS-only hiding is a last resort:** if a JS reveal truly needs an initial hidden state, add
  the hiding rule together with a `js`/`has-motion` class applied only when animations will run
  (`@media (prefers-reduced-motion: no-preference)` + `html.js`), and set a fail-safe that removes
  the class after the loader times out or on error.
- **GSAP/Motion `from` animations:** with GSAP `from`/`fromTo` under `matchMedia`, the DOM stays
  visible until the animation runs — the safe default. Beware FOUC CSS (`opacity: 0` on the
  header before JS) — avoid it entirely.
- **Images/media:** real `<img>` with `alt`, explicit dimensions; posters for canvas/video; text
  content never lives only in a canvas or video.
- **`<noscript>`:** only a tiny fallback style if needed to unhide anything; ideally nothing is
  hidden in the first place.
- **SSR/hydration:** don't branch on `matchMedia` during render. Render the accessible final
  state on the server; let effects/hook values reduce from there.

---

## 4. WCAG 2.2 criteria that motion work touches

| Criterion | What it requires | Motion checklist |
| --- | --- | --- |
| **2.2.2 Pause, Stop, Hide** (A) | Any moving/blinking/auto-updating content starting automatically, lasting > 5 s, and parallel with other content can be paused, stopped or hidden | Infinite marquees: pause on hover/focus and provide a stop (reduced motion removes them; no essential info inside); no autoplaying video loops without pause; progress indicators are not the only way to know position |
| **2.3.3 Animation from Interactions** (AAA — treat as baseline) | Motion animation triggered by interaction can be disabled unless essential | Disable parallax, tilt, magnetic, velocity skew, scrub, page curtains, View Transition movement under reduced motion; keep essential state feedback |
| **2.5.4 Motion Actuator** (A) | Functionality operable by device motion/user motion can also be operated by conventional controls, and motion can be disabled | No tilt/device-orientation-only controls; pointer parallax never required for function |
| **2.4.7 Focus Visible** (AA) | Keyboard focus indicator is visible | Never clip the focus ring on tilted cards/overflow-hidden cards; keep `:focus-visible` outline ≥ 2 px with offset on all interactive elements; don't remove outlines in reset CSS |
| **2.4.11 Focus Not Obscured (Minimum)** (AA) | Focused component is not entirely hidden by author-created content (sticky headers/footers, banners, overlays) | Use `scroll-padding-top`/`scroll-margin-top`; reveal a hiding header on `focusin`/`focus-within` (the recipe does `onFocusCapture → setHidden(false)`); don't leave sticky footer/banner over the focused item; modals trap focus inside themselves |

Also relevant: **1.4.3 Contrast** for dimmed states (word highlight 0.62 default, card 0.72
opacity, dimmed sibling rows) — verify ≥ 4.5:1 for normal text, ≥ 3:1 for large text; **1.3.1
Info and Relationships** (real headings, lists, buttons); **4.1.2 Name, Role, Value** (accordion
`aria-expanded`/`aria-controls`, dialog `aria-modal`/`aria-labelledby`).

---

## 5. Keyboard and focus with sticky, pins and overlays

- **Skip links:** first focusable element; visible on focus; must bypass pinned sections and
  horizontal galleries quickly (instant jump or native scroll, not a smoothed 2-second glide);
  move focus to the target (`tabIndex={-1}`).
- **Pinned/scrubbed sections:** never trap focus and never leave a focusable element inside an
  `autoAlpha: 0` / `visibility: hidden` panel at a scroll state where it is tabbable. Either keep
  links in the static header/rail of the section, apply `inert` to inactive panels driven by the
  scrub index, or render interactive content outside the scrubbed panels. A "skip section" link
  is the safety net.
- **Horizontal gallery:** cards past the visible area are still tabbable — acceptable for 4–8
  items, or mark off-range cards `inert` based on active index; the native fallback is
  keyboard-scrollable by design.
- **Sticky header that hides:** reveal on any `focusin` inside it and never set `aria-hidden`.
  Ensure the header does not cover focused content (`scroll-padding-top` equal to header height).
- **Modal/drawer:** real `role="dialog" aria-modal="true" aria-labelledby`; focus moves into the
  panel on open; `Tab`/`Shift+Tab` cycle inside (listener on `document`); `Escape` closes; focus
  returns to the trigger on close; background scroll locked and restored; exiting nodes are
  `inert`; consider `inert` on the app root or native `<dialog>` for strict background hiding.
- **Accordion:** real `<button>` inside a heading, `aria-expanded`, `aria-controls`, region
  `aria-labelledby`; collapsed panels `inert`; icon `aria-hidden`.
- **Canvas/sequence/video:** decorative → wrapper `role="img"` + `aria-label`, canvas/video
  `aria-hidden`; informative → visible description/transcript; never the sole path to content.

---

## 6. Scroll-jacking cautions

- **Native scroll wins.** Never intercept wheel/touch to drive custom scrolling; Lenis is
  optional inertial smoothing over native scroll, with keyboard and scrollbar intact.
- **Pins release.** Every pin ends; total pinned distance budget ≤ ~8–10 viewports; anchors,
  deep links, back/forward and fast scroll all land in the right place.
- **No mandatory snap** on long pages or pinned ScrollTrigger sections; Lenis 1.x has no CSS snap
  support — prefer native scroll or `lenis/snap` for actual slide decks only.
- **No horizontal hijack on touch.** Below 768 px the gallery is a normal native scroller.
- **User input always interrupts** intro/scroll stories: click, key, wheel or touch stops
  timelines and jumps to a sane state; no unskippable intros.
- **Focus scrolling** must work: focused elements are scrolled into view without being covered
  by sticky headers/footers.

---

## 7. Screen reader semantics for motion patterns

| Pattern | Accessible markup |
| --- | --- |
| SplitText lines | Default `aria: "auto"` (aria-label + aria-hidden lines); complex inline markup → `aria: "none"` + visually hidden real text |
| Masked word rise | Heading `aria-label`, visual words wrapper `aria-hidden` |
| Scramble | Visual `aria-hidden`, visually hidden final text sibling |
| Counter | Wrapper `role="img" aria-label="84 percent"`, digits `aria-hidden`, no `aria-live` |
| Marquee | First group real list, duplicate `aria-hidden`, section `aria-label` |
| Preloader | `role="status" aria-live="polite" aria-label="Loading"`, decorative counter `aria-hidden`, hidden "Page ready" status |
| Modal/drawer | `aria-modal`, `aria-labelledby`, Escape, focus trap/return, inert on exit |
| Word highlight | Real text nodes in order, no aria-hidden; dim state AA contrast |
| Canvas/video | Wrapper `role="img"` + label; copy outside; poster alt in reduced mode |

---

## 8. Testing checklist

- [ ] OS reduced motion ON: reload every page — no pins, scrubs, parallax, split DOM, autoplay
      loops, videos, curtains, morphs, followers, magnetic pull; all content visible and readable;
      state feedback still present; focus rings visible.
- [ ] Flip reduced motion live mid-page: animations stop/reset, no stuck transforms, no stranded
      overlays or scroll locks; flip back restores normally.
- [ ] JS disabled / blocked chunk: headline, body, images, links, forms all readable; no
      `opacity: 0` content; page is not permanently covered by a preloader.
- [ ] Keyboard only: skip link first and works; every interactive element reachable; focus never
      hidden behind sticky header/footer or clipped by overflow; header reveals on focus; modal
      traps and returns focus; Escape closes; route transitions land focus on `<main>`.
- [ ] Screen reader spot check (VoiceOver / NVDA): headings read once, counters announce final
      value only, marquee duplicate silent, exiting overlays inert, loading status announced.
- [ ] 200 % browser zoom and 400 % zoom: pinned sections don't clip content; horizontal gallery
      falls back; footer not cut off.
- [ ] `prefers-reduced-motion` + `prefers-contrast: more` (if styled): dim states still pass
      contrast.
- [ ] Touch device: no hover-only information, no custom cursor, no magnetic/tilt, native
      scroll and snap.

---

## 9. Opt-in animation pattern

Respect the OS default always; offer a visible toggle only when the audience expects it (e.g.
award-style showcase pages). Persist the choice and apply it as an attribute consulted by every
stack — not as a replacement for OS detection.

```tsx
// motion-pref.ts: "system" (default) | "full" | "reduced"
type Pref = "system" | "full" | "reduced";
const KEY = "motion-pref";

export function applyMotionPref(pref: Pref) {
  const reduce = pref === "reduced" ||
    (pref === "system" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  document.documentElement.dataset.motion = reduce ? "reduced" : "full";
}
// Run before paint (inline script in <head> or layout) to avoid a flash:
// const p = localStorage.getItem("motion-pref") ?? "system"; document.documentElement.dataset.motion = ...
```

```css
/* Components key reduced behavior off the OS query OR the opt-in attribute. */
@media (prefers-reduced-motion: reduce) { /* reduced rules */ }
[data-motion="reduced"] .r22-track { animation: none; }
```

- In JS, read the resolved state with a small `useMotionPreference()` hook that combines
  `useReducedMotion()` and the attribute (and listens for `storage`/custom events).
- GSAP: add the attribute as an additional `matchMedia` condition or wrap in your hook.
- Inline pre-paint script sets `data-motion` before first paint; if JS never runs the default
  CSS (base = final) already reads correctly.
- Keep the toggle labeled (“Reduce motion: On/Off”) and keyboard-operable; never re-enable
  autoplaying loops the user turned off without their action.
