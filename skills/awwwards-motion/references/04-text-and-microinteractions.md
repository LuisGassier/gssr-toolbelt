# Text Motion and Micro-Interactions

## Contents

- 1. Split-line reveal (GSAP SplitText 3.13+)
- 2. Masked word rise (Motion, no SplitText)
- 3. Scroll word highlight (statement)
- 4. Scramble / decode on view
- 5. Kinetic marquee and CSS infinite marquee
- 6. Counter / odometer on view
- 7. Magnetic button
- 8. Labelled cursor follower
- 9. Hover media preview list
- 10. Tilt + spotlight card
- 11. Accordion done right (`grid-template-rows: 0fr → 1fr`)
- 12. Drawer / modal with AnimatePresence + focus trap
- 13. Copy feedback micro-interaction
- 14. Micro-interaction pitfalls and fixes

Text motion and pointer micro-interactions are the site's handshake: crisp, intentional, never in
the way of reading or clicking. Rules for every pattern here:

- **Never split or scrub body copy.** Animate headings, short labels, counters, and at most one
  statement paragraph. Forms, nav labels, legal text and paragraphs stay static.
- **Keep the accessible name intact.** Split text gets `aria-label` on the host + `aria-hidden`
  on generated nodes; scramble/counter visuals are `aria-hidden` with a real text sibling.
- **Pointer effects are fine-pointer only** (`(hover: hover) and (pointer: fine)`), disabled
  under reduced motion, and never re-render React per pointer move — write MotionValues, CSS
  variables, or DOM styles inside one rAF.
- **Every effect has an authored ending and cleanup** (spring back to rest, tween `.kill()`,
  listener removed, timeout cleared).
- **Reduced motion keeps state feedback** (color, outline, ≤ 180 ms opacity) and drops large
  transforms, springs and followers.

Starter recipes: `assets/recipes/split-lines-reveal.tsx`, `text-scramble.tsx`,
`magnetic-button-cursor.tsx`; styles `assets/recipes/css/patterns.css` (`r09`–`r13`, `r19`–`r25`);
tokens `assets/recipes/tokens.ts`.

---

## 1. Split-line reveal (GSAP SplitText 3.13+)

**Purpose:** narrative entrance — headline lines rise out of masks as the section enters view.
**Best for:** section titles, pull quotes, statement lines (≤ ~3 lines / 20 words). **Avoid:**
long paragraphs, headings with inline links/emphasis you must keep semantic, the page `<h1>`
when it is the LCP element, `text-wrap: balance` on split headings. **Recipe:**
`assets/recipes/split-lines-reveal.tsx` (`r09`).

```tsx
mm.add("(prefers-reduced-motion: no-preference)", () => {
  const split = SplitText.create(heading.current, {
    type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 115, rotate: 1.2, duration: 0.95, ease: "expo.out",
        stagger: 0.08, // 3 lines finish ~0.35s after start
        scrollTrigger: { trigger: heading.current, start: "top 82%", once: true },
      });
    },
  });
  return () => split.revert(); // kills autoSplit listeners, restores DOM
});
```

Return the animation from `onSplit` so SplitText reverts the previous tween and preserves timing
across re-splits (font load, resize); create the animation **only** inside `onSplit`. Register
`SplitText` once at module scope. `mask: "lines"` wraps each line in an overflow-clip mask;
`yPercent: 115` (not 100) clears descenders. Keep default `aria: "auto"` (aria-label on heading,
aria-hidden on lines/masks); for headings with `<a>`, `<em>`, `<sup>`, set `aria: "none"` plus a
visually hidden duplicate with real markup. **Reduced:** never construct SplitText — heading
stays unsplit, fully visible. **Perf:** split only `type: "lines"`; don't nest inside pins
without refresh priorities; trigger sits outside any pin.

## 2. Masked word rise (Motion, no SplitText)

**Purpose:** same masked-rise feel for short display headings without a layout-measuring library.
**Best for:** ≤ ~12-word headings where words wrap naturally. **Avoid:** headings relying on
inline emphasis/links; descenders unless the mask padding trick is used.

```tsx
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.04 } } };
const word: Variants = {
  hidden: { y: "115%", rotate: 2 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};
<h2 aria-label={text} initial={reduce ? false : "hidden"} whileInView={reduce ? undefined : "show"}
  viewport={{ once: true, amount: 0.5, margin: "0px 0px -12% 0px" }}>
  <span aria-hidden="true">
    {words.map((w, i) => (
      <span key={`${w}-${i}`} className="word"><motion.span className="wordInner" variants={word}>{w}</motion.span>{" "}</span>
    ))}
  </span>
</h2>
```

**Mask CSS:** `.word { display: inline-block; overflow: hidden; vertical-align: top;
padding-bottom: 0.12em; margin-bottom: -0.12em; }` and `.wordInner { display: inline-block }` —
the padding compensates for descenders/italic overhang so `g/p/y` never clip. A 5-word heading
finishes in 0.8 + 4 × 0.035 ≈ 0.94 s. **A11y:** heading carries `aria-label`, visual words
`aria-hidden` (phrase read once, in order). **Reduced:** `initial={false}`, no `whileInView` —
words static. **Perf:** transform only; pooled IntersectionObserver; no measurement.

## 3. Scroll word highlight (statement)

**Purpose:** narrative — a short statement brightens word-by-word as it is read. **Best for:**
one 25–60 word manifesto/thesis paragraph per page. **Avoid:** long body copy, paragraphs with
links/buttons, dim states that fail contrast.

```tsx
function Word({ word, i, n, progress, reduce }: { word: string; i: number; n: number;
  progress: MotionValue<number>; reduce: boolean }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.62, 1]); // AA at BOTH ends
  return <motion.span style={{ opacity: reduce ? 1 : opacity }}>{word} </motion.span>;
}
const { scrollYProgress } = useScroll({ target: pRef, offset: ["start 82%", "end 58%"] });
```

**Choreography:** `p = 0` when the paragraph top reaches 82 % viewport height, `p = 1` when its
bottom reaches 58 %; each word owns `[i/N, (i+1)/N] → opacity [0.62, 1]`, linear, clamped. The
dim state is a **readable** AA state (0.62 opacity near-black on off-white ≈ 4.9:1) — never start
at 0.15 and never scroll-dim body copy. Colour alternative: two brand tokens that both pass
4.5:1. **Reduced:** all words opacity 1 (hooks still called unconditionally). **Perf:** one
progress value + N derived values, opacity only; no state updates per frame; not for 500 spans.

## 4. Scramble / decode on view

**Purpose:** emotion + orientation — a short label or metric “decodes” from noise once on view.
**Best for:** 2–5 short labels/metrics/location names (< ~40 characters). **Avoid:** headlines,
body copy, legal/safety strings, strings needed immediately, accessible names. **Recipe:**
`assets/recipes/text-scramble.tsx` (`r12`).

```tsx
const tween = gsap.to(visual.current, {
  duration: 1.0, ease: "none",
  scrambleText: { text, chars: charset, speed: 0.45, revealDelay: 0.15, tweenLength: false },
  scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
});
<span ref={root} className="r12">
  <span ref={visual} className="r12-visual" aria-hidden="true">{text}</span>
  <span className="sr-only">{text}</span>
</span>
```

`chars: "upperCase"` for words; `"0123456789"` (or a custom set) for metrics so numbers never
show random letters. `tweenLength: false` keeps width stable; add `tabular-nums`; play once,
never scrub. **A11y:** visual span always `aria-hidden`; visually hidden sibling carries final
text; trigger on the wrapper. **Reduced:** skip the tween (final text is the static DOM).
**Cleanup:** `tween.kill()` returned from the matchMedia branch.

## 5. Kinetic marquee and CSS infinite marquee

**Velocity-reactive band (Motion).** **Purpose:** emotion — an oversized type band drifts,
accelerates/reverses with scroll velocity, skews slightly on fast scroll. **Best for:** one
“showreel / services / clients” band between sections. **Avoid:** important information, several
marquees, while a modal is open, reduced motion.

```tsx
const x = useMotionValue(0); const offset = useRef(0); const copyWidth = useRef(0);
const { scrollY } = useScroll(); const velocity = useVelocity(scrollY);
const skewX = useTransform(velocity, [-4000, 0, 4000], [-4, 0, 4], { clamp: true });
const inView = useInView(section, { margin: "15% 0px" });
// ResizeObserver on one copy → copyWidth.current = el.getBoundingClientRect().width
useAnimationFrame((_, delta) => {
  if (reduce || !inView || copyWidth.current <= 0) return;
  const v = velocity.get();
  const speed = 70 + Math.min(Math.abs(v) * 0.05, 380);  // px/s: idle 70, max ~450
  const dir = v < -40 ? 1 : -1;                           // scrolling up reverses the band
  offset.current += dir * speed * Math.min(delta, 50) / 1000;
  offset.current = ((offset.current % copyWidth.current) - copyWidth.current) % copyWidth.current;
  x.set(offset.current);
});
```

**Choreography:** idle 70 px/s; boost `min(|v| × 0.05, 380)` px/s; reverse when `v < −40`;
`skewX` clamped ±4°; two copies of the group; offset wrapped to `[−copyWidth, 0)` for a seamless
loop (gaps inside each group, not on the track). Pause off-screen (`useInView`) and under
reduced motion (static wrapped list, duplicate hidden, no rAF). **Perf:** one frame callback
writing one transform; ResizeObserver for width, never per frame; text only; duplicate group
`aria-hidden`; no focusable links in moving text (WCAG 2.2.2).

**Zero-JS marquee (CSS).** Two identical groups in a `width: max-content` flex track;
`translateX(0) → translateX(-50%)` over `var(--marquee-duration, 40s)` linear infinite
(≈ 90–110 px/s for 10 items — never an 8 s loop); gaps inside groups; `:hover` and
`:focus-within` pause `animation-play-state`. **Reduced:** `animation: none`, track wraps and
centers, duplicate hidden. **A11y:** first group is the real list, duplicate `aria-hidden`.

## 6. Counter / odometer on view

**Purpose:** orient + emotion — a proof metric counts to its final value once when seen. **Best
for:** 3–4 metrics in a results band, ≤ ~1.8 s. **Avoid:** prices, cart quantities, live data,
misleading intermediate percentages.

```tsx
const inView = useInView(ref, { once: true, amount: 0.6 });
const mv = useMotionValue(reduce ? value : from);
useMotionValueEvent(mv, "change", (v) => { if (textRef.current) textRef.current.textContent = format(v); });
useEffect(() => {
  if (!inView) return;
  if (reduce) { mv.set(value); return; }
  const controls = animate(mv, value, { duration: 1.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] });
  return () => controls.stop();
}, [inView, reduce, value]);
<span role="img" aria-label={finalText}>
  <span ref={textRef} aria-hidden="true" className="tabular-nums">{format(initial)}</span>
</span>
```

**Choreography:** `once: true, amount: 0.6`; `animate` 1.6 s, delay 0.08 s, expo-out (most
distance covered in the first ~0.6 s). Format every frame with `Intl.NumberFormat(locale, {
minimumFractionDigits: decimals, maximumFractionDigits: decimals })` — pass `locale` explicitly
to avoid SSR hydration mismatch; use `tabular-nums`. **A11y:** wrapper `role="img"` + final
`aria-label`; digits `aria-hidden`; no `aria-live` (would announce every intermediate number).
**Reduced:** final value immediately. **Odometer variant:** one column per digit in a `1ch` ×
`1em` overflow-hidden cell, translate a vertical 0–9 strip per column with spring `180/26`,
stagger 0.03 s left→right; same aria wrapper.

## 7. Magnetic button

**Purpose:** causal feedback + emotion — a primary CTA leans subtly toward the pointer. **Best
for:** one primary CTA per view on fine pointers. **Avoid:** every button, form controls, text
links, nav, touch-first UIs. **Recipe:** `assets/recipes/magnetic-button-cursor.tsx` (`r19`).

```tsx
const fine = useFinePointer();               // matchMedia("(hover: hover) and (pointer: fine)")
const enabled = fine && !(useReducedMotion() ?? false);
const mx = useMotionValue(0), my = useMotionValue(0);
const x = useSpring(mx, { stiffness: 420, damping: 32, mass: 0.6 });
const y = useSpring(my, { stiffness: 420, damping: 32, mass: 0.6 });
const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
  if (!enabled || !ref.current) return;
  const r = ref.current.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  mx.set(Math.max(-28, Math.min(28, dx)) * 0.35);   // radius 28px, strength 0.35
  my.set(Math.max(-28, Math.min(28, dy)) * 0.35);
};
const release = () => { mx.set(0); my.set(0); };   // onPointerLeave, onPointerCancel, onBlur
<motion.button ref={ref} style={enabled ? { x, y } : undefined} onPointerMove={onPointerMove}
  onPointerLeave={release} onPointerCancel={release} onBlur={release}
  whileTap={enabled ? { scale: 0.97 } : undefined} transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }} />
```

**Choreography:** clamp raw offset to a 28 px radius, multiply by 0.35 (peak pull < 10 px),
spring 420/32/0.6 settles in ~0.25 s, no visible bounce. **A11y:** real `<button>`; focus ring
unaffected; transform resets on blur; magnetic pull off under reduced motion/coarse pointer.
**Perf:** zero React state on move — MotionValues write transforms directly.

## 8. Labelled cursor follower

Use only inside a showcase zone that always shows the follower; never hide the OS cursor globally.

```tsx
// enabled = fine && !reduce; x/y are MotionValues set from window pointermove ({ passive: true })
const sx = useSpring(x, { stiffness: 420, damping: 32, mass: 0.6 });
const sy = useSpring(y, { stiffness: 420, damping: 32, mass: 0.6 });
const onMove = (e: PointerEvent) => {
  x.set(e.clientX); y.set(e.clientY);
  const zone = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-cursor]") : null;
  const label = zone?.dataset.cursor ?? "";
  const visible = Boolean(zone);
  setCursor((p) => (p.label === label && p.visible === visible ? p : { label, visible })); // re-render only on zone/label change
};
// <motion.div aria-hidden="true" style={{ x: sx, y: sy }}
//   animate={{ opacity: cursor.visible ? 1 : 0, scale: cursor.visible ? 1 : 0.6 }}
//   transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }} />
```

**Choreography:** follower `position: fixed; left: 0; top: 0; translate: -50% -50%` (78 px
circle, `pointer-events: none`, `aria-hidden="true"`, `z-index: 60`), springs track the pointer
(~0.25 s settle), label swaps on `[data-cursor="View"]` zones; opacity 0→1 + scale 0.6→1 over
0.18 s. Hide on `pointerleave` of `documentElement` and window `blur`. **CSS:**
`.showcase { cursor: none }` and `.showcase a, .showcase button { cursor: none }` only on the
zone and only while the follower is actually rendered. **A11y:** follower is decorative; labels
duplicate visible text or `aria-label`s; reduced/coarse → follower not rendered, native cursor
returns. **Perf:** one passive `pointermove` listener, no state per move, cleanup removes it.

## 9. Hover media preview list

**Purpose:** orient + emotion — hovering rows in a project index floats the matching image near
the cursor for rapid scanning. **Best for:** 3–8 work/service rows on fine pointers. **Avoid:**
20+ heavy rows, touch-first audiences, info visible only on hover.

```tsx
// active: number | null — set on pointerenter/focus of each row (2–3 updates/sec max)
const [active, setActive] = useState<number | null>(null);
const rectRef = useRef<DOMRect | null>(null);          // cached on pointerenter; invalidated on leave
const x = useMotionValue(0), y = useMotionValue(0);
const sx = useSpring(x, { stiffness: 320, damping: 30, mass: 0.7 }); // follower spring
// row: <a onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
// preview: <motion.div style={{ x: sx, y: sy }} animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.94 : 1 }}
//   transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}> stacked images (one per row)
// active image: opacity 0→1 (0.35s), scale 1.06→1 (0.45s ease-out); previous fades 0.25s.
```

**Choreography:** preview (e.g. 280×350, fixed size — never resize per row) springs to the
pointer; fade/scale-in 0.25 s; image cross-fade 0.35 s with 0.45 s scale settle; row text shifts
8 px (CSS transform 0.3 s). **A11y:** rows are real `<a href>` with visible `:focus-visible`;
preview `aria-hidden`, `pointer-events: none`; keyboard focus also drives `active` (or rely on
inline thumbnail). Show a static inline thumbnail on coarse pointers and reduced motion
(`@media (hover: none), (prefers-reduced-motion: reduce)`), and never dim sibling rows below
4.5:1 contrast. **Perf:** lazy-load preview images; `pointerleave` clears active and cached rect;
cache the container rect on enter instead of reading it every move.

## 10. Tilt + spotlight card

**Purpose:** spatial + causal feedback — one featured card tilts ≤ 7° toward the pointer and a
soft light tracks the cursor across it. **Best for:** one featured case-study/pricing card or a
small 2–4 column grid. **Avoid:** forms/text inputs inside the tilted plane, dozens of cards,
touch-only contexts, reduced-motion users.

```tsx
const rxTarget = useMotionValue(0), ryTarget = useMotionValue(0);
const rotX = useSpring(rxTarget, { stiffness: 420, damping: 32, mass: 0.6 }); // settle ~0.2s
const rotY = useSpring(ryTarget, { stiffness: 420, damping: 32, mass: 0.6 });
const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
  const el = ref.current; if (!el) return;
  const r = el.getBoundingClientRect();
  const px = e.clientX - r.left, py = e.clientY - r.top;
  el.style.setProperty("--mx", `${px}px`); el.style.setProperty("--my", `${py}px`);
  if (!tiltEnabled) return;
  ryTarget.set(((px / r.width) - 0.5) * 2 * 7);   // max ±7°
  rxTarget.set(-((py / r.height) - 0.5) * 2 * 7);
};
// reset on pointerleave/pointercancel: targets → 0, remove --mx/--my
// <motion.div style={tiltEnabled ? { rotateX: rotX, rotateY: rotY, transformPerspective: 1000 } : undefined}>
```

**Spotlight CSS:** `.spotlight { position: absolute; inset: 0; pointer-events: none;
border-radius: inherit; opacity: 0; transition: opacity .25s; background: radial-gradient(260px
circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,.18), transparent 65%); }` shown on
`:hover` and `:focus-within`. **A11y:** keep the interactive `<a>` **inside** the card, not the
tilted card itself, so the focus ring isn't transformed; no `overflow: hidden` clipping the ring.
**Reduced / coarse:** flat card; spotlight static/centered; no tilt. **Perf:** MotionValues + CSS
vars only; no blur/backdrop-filter inside the card; raw targets separate from spring outputs.

## 11. Accordion done right (`grid-template-rows: 0fr → 1fr`)

**Purpose:** causal feedback — open/close FAQ or spec panels smoothly without measuring heights.

```css
.r24-panel { display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms linear; }
.r24-item.is-open .r24-panel { grid-template-rows: 1fr; opacity: 1;
  transition-duration: 320ms, 200ms; transition-delay: 0s, 60ms; }
.r24-panelInner { min-height: 0; overflow: hidden; }          /* required for 0fr to collapse */
.r24-icon { transition: rotate 180ms var(--ease-out); }
.r24-item.is-open .r24-icon { rotate: 45deg; }
@media (prefers-reduced-motion: reduce) { .r24-panel, .r24-icon { transition-duration: 0.01ms !important; } }
```

```tsx
<h3><button id={btnId} aria-expanded={open} aria-controls={panelId} onClick={onToggle}>…</button></h3>
<div id={panelId} role="region" aria-labelledby={btnId} inert={!open} className="r24-panel">
  <div className="r24-panelInner"><div className="r24-content">{item.answer}</div></div>
</div>
```

**Choreography:** open 320 ms ease-out (opacity delayed 60 ms), close 240 ms (snappier), icon
rotates 45° in 180 ms; single-open by default, clicking the open header closes it. Never omit
`min-height: 0` on the grid child. **A11y:** real `<button>` inside a heading with
`aria-expanded` + `aria-controls`; `inert={!open}` keeps collapsed links out of tab order and
interaction. `inert` + `overflow: hidden` does not guarantee strict AT hiding in every reader —
if strict hiding matters, also toggle `hidden` after `transitionend` on close, or use native
`<details>`/`<dialog>`. **Reduced:** transitions snap; state unchanged. **Perf:** grid-row
transition is layout work inside one panel — fine for one open panel; avoid very tall panels.

## 12. Drawer / modal with AnimatePresence + focus trap

**Purpose:** causal feedback — panel enters spring-fast, exits faster, focus trapped and restored.

```tsx
{createPortal(
  <AnimatePresence>
    {open && (
      <motion.div className="r25-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.98 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 12, transition: { duration: 0.18, ease: "easeIn" } }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 34, mass: 0.8 }}>
          …<button type="button" onClick={onClose} aria-label="Close dialog">×</button>…
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>, document.body)}
```

**Choreography:** backdrop fade 0.2 s; panel spring `360/34/0.8` (~0.35 s, no bounce), exit
0.18 s ease-in with y 12 (exit ≈ 60 % of enter). Drawer variant slides `x: "100%" → 0` (spring
`300/36`) and exits in 0.22 s. **Focus:** store `document.activeElement` on open, lock scroll
(`overflow: hidden`, restore previous value), focus first focusable or the panel
(`preventScroll: true`), listen for `Tab`/`Escape` on `document`, cycle focus inside, return
focus to the trigger on cleanup. Native `<dialog>` + `showModal()` gives the trap for free.
AnimatePresence 15 marks exiting children `inert`. **Backdrop:** close on `onMouseDown` only when
`e.target === e.currentTarget`. **Reduced:** opacity snap with `duration: 0`; focus logic
unchanged. **Mobile/SSR:** portal only after mount (`mounted` state);
`overscroll-behavior: contain` on the scrolling panel. **Perf:** transform/opacity only; no
backdrop-filter on the panel during spring.

## 13. Copy feedback micro-interaction

**Purpose:** causal feedback — confirm a copy action without layout shift or an alert.

```tsx
const [copied, setCopied] = useState(false);
const timer = useRef<number | null>(null);
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); } catch { return; }
  setCopied(true);
  if (timer.current) window.clearTimeout(timer.current);
  timer.current = window.setTimeout(() => setCopied(false), 1800);
}
useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
<button type="button" onClick={() => copy(value)} className="copy-btn">
  <span aria-hidden="true" className={copied ? "copy-label is-out" : "copy-label"}>Copy</span>
  <span aria-hidden="true" className={copied ? "copy-label is-in" : "copy-label is-out"}>Copied</span>
  <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
</button>
// CSS: .copy-label { grid-area: 1 / 1; transition: opacity 160ms var(--ease-out), translate 160ms var(--ease-out); }
// .is-out { opacity: 0; translate: 0 4px; }  .is-in { opacity: 1; translate: 0 0; }
// @media (prefers-reduced-motion: reduce) { .copy-label { transition-duration: 0.01ms; } }
```

**Choreography:** 160 ms crossfade + 4 px shift on stacked grid labels (zero layout shift),
reset after 1.8 s, timer cleared on unmount/repeat clicks. **A11y:** visible labels
`aria-hidden`; one `aria-live="polite"` concealed status avoids duplicate announcements; button
keeps an accessible name (`aria-label="Copy link"` if visible text swaps). **Reduced:** instant
swap. **Perf:** no animation library needed.

## 14. Micro-interaction pitfalls and fixes

| Pitfall | Fix |
| --- | --- |
| Splitting paragraphs / body copy | Animate headings, labels, one statement only |
| Screen reader hears scrambled or split noise | `aria-label`/hidden sibling; `aria-hidden` on visual layers and generated nodes |
| Counter announces intermediate values | `role="img"` + final `aria-label`; digits `aria-hidden`; no `aria-live` |
| Pointer effect re-renders per move | MotionValues / CSS variables / DOM writes inside one listener |
| Followers/cursors shown on touch | Live gate on `(hover: hover) and (pointer: fine)` |
| Magnetic element sticks after drag/blur | Reset on `pointerleave`, `pointercancel`, `blur` |
| Focus ring clipped or transformed | Interactive element inside the tilt wrapper; no clipping overflow |
| Accordion links tabbable when closed | `aria-expanded`, `aria-controls`, `inert={!open}`, grid collapse |
| Marquee can't be paused | Pause on hover/focus-within; no focusable links in motion; static under reduced |
| Reduced motion removes all feedback | Keep color/outline/≤ 180 ms opacity; drop springs, tilt, travel |
| Missing cleanup | Return `.kill()` / `controls.stop()`; clear timeouts; remove listeners |
