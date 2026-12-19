# House Motion Defaults, Frequency Gate and 0.1× Slow-Motion QA (v1.3)

The difference between motion that feels expensive and motion that feels decorative is rarely
more animation — it is consistent defaults, the *right* frequency, and reviewing motion slowly
enough to see the pop. These defaults are house starting points, not laws; document deviations
in the motion score.

## 1. House defaults (choose once, mirror in tokens)

| Situation | Default | Notes |
| --- | --- | --- |
| Pointer/press feedback | 90–160 ms; press scale `0.96` (exclude `:disabled`) | Spring only for physical drag/throw; state press instant/`transform` |
| Hover / small state | 140–200 ms `ease-out` | Interactive state uses `transition`, not `@keyframes` |
| Enter UI / modal / menu | 200–260 ms; complex panel 320–450 ms | Exit faster: ~60–70% of enter, often 120–180 ms |
| Stagger | ~100 ms semantic chunks (lines/paragraphs/cards) | Routine controls (hover/menu links) get no long stagger; ≤40 ms word micro-stagger if used |
| Scale entrances | 0.96–0.97 small elements, 0.98–0.99 large surfaces | Never scale from 0; origin from trigger/pointer where relevant |
| Scroll scrub | Linear progress; damping `k=0.08–0.14`; frame index `0.12–0.2` | No easing on scrubbed property; ease only auxiliary reveals |
| Reduced motion | Cuts/instant; no pin/scrub/parallax/loop | Keep state meaning; content always visible |
| Springs | `bounce: 0` (critically damped) unless physical play is the point | Respect `prefers-reduced-motion` in JS config |
| Opacity | Don't fade below ~0.2 for legibility; avoid text at opacity 0 waiting for JS | Prefer mask/clip for typographic reveals |
| `will-change` | Only after observing a real jump/stutter; remove when idle | Motion tokens drive durations/eases |

**Rule of one:** one focal motion at a time; one heavy cinematic carrier per page, which at the
`extreme` level runs through the whole visit (see scroll-composition-and-handoffs.md and
scroll-cinema-and-continuous-life.md). Supporting reveals are quieter and restricted to semantic transitions — not every card,
heading and image entering with the same y+opacity tween.

**House transition hygiene:**
- Never `transition: all`. List transform/opacity/clip-path/filter/background explicitly.
- Never rely on `transitionend` for state, cleanup, or correctness; CSS is visual only.
  Cancel/replace prior tweens on rapid re-trigger (don't stack).
- Do not animate layout properties; use FLIP only when a layout change genuinely needs it,
  measure in one batch, and keep reduced/no-JS coherent.
- Theme/route changes suppress shared-element transitions to avoid cross-fade flashes.
- `prefers-reduced-motion` must be checked in JS config too (`MotionConfig reducedMotion="user"`,
  `useReducedMotion`, `gsap.matchMedia`), not CSS only.
- GSAP failure notes: avoid mixing CSS `position: sticky` pins with ScrollTrigger `pin: true` on
  the same box; use function-based `end` + `invalidateOnRefresh`; clean up `matchMedia`
  contexts; if pins are removed for reduced motion, make sure horizontal tracks fall back to
  native `overflow-x: auto` + snap.

## 2. Frequency gate

Ask how often the user triggers the motion:

- **High-frequency** (hover states, menu open/close, tab switches, keystrokes, list scanning):
  instant or ≤150 ms; no entrance animation on links/rows/toasts; prefer opacity/colour/transform
  continuity; no bounce, no blur.
- **Medium** (modal, drawer, accordion, step change): 180–320 ms; origin from trigger; exit
  shorter; keyboard Esc instant/reverse.
- **Low-frequency / signature** (hero load, act transition, scroll cinema, ceremonial submit,
  footer crank): 500–1200 ms or scroll-linked; reserved for 1–2 beats; still skippable/reduced.

If the same entrance plays on every section, or high-frequency controls carry cinematic
durations, the motion score/implementation fails the gate even if the easing is pretty.

## 3. 0.1× slow-motion / frame-step review

Normal-speed screenshots hide pop, wrong origins, mismatch, and jank. Record or sample the key
transitions and step through them:

1. **Capture:** Playwright video or a frame sequence at 10–20 fps through the transition (or
   Chrome DevTools Animations panel at 10% speed); include entry, midpoint, exit, interruption
   (re-trigger mid-way), reduced-motion and no-JS. For scroll scrubs, capture contiguous frames
   and reverse scroll across the seam.
2. **At 0.1× / frame steps look for:** elements jumping before easing starts; scale origin not at
   trigger; text clipped by mask before/after; layout shifts/CLS; opacity dips; scroll jank or
   blank canvas frames; wrong stagger order; content flash when JS initialises; focus ring
   hidden by sticky chrome; reverse scroll stuck; spinner/frame sequence overshoot.
3. **Symptom → likely cause:**
   - pop on open → keyframe/initial value applied after mount, or `from` captured late; set
     initial state in CSS/pre-paint.
   - jump before easing → unanimated property (height/top) or conflicting CSS transition/JS
     tween; consolidate on transform/opacity.
   - origin wrong → transform-origin at viewport center; derive from trigger/pointer.
   - blur/flicker → animating filter/backdrop or canvas clearing before first frame; use static
     poster, DPR cap, render initial frame before revealing.
   - lag only on scroll → layout read/write thrash or per-frame allocations; cache metrics,
     use one rAF owner, avoid React state per frame.
   - reverse scroll broken → progress never written on upward scroll or a one-way tween;
     recompute from scroll each update, kill/reset correctly.
4. **Fix and re-check at normal + 0.1×.** Add the symptom/cause + fix to the handoff/QA notes.

## 4. QA checklist additions

- [ ] Motion score + tokens used; high-frequency interactions pass the frequency gate.
- [ ] Key transitions recorded/stepped at 0.1×; interruptions, reverse scroll and mid-pin resize
      checked; no content flash or blank frames.
- [ ] No `transition: all`; `transitionend` never gates correctness; prior tweens cancelled;
      `will-change` only where measured.
- [ ] Reduced-motion gate implemented in JS + CSS (not only CSS) and preserves content/state.
- [ ] Scroll-cinema frames budgeted and lazy; poster visible before decode; mobile/reduced skip
      heavy frames or Three.js (see `awwwards-webgl/references/dynamic-3d-systems-and-pipelines.md`).
- [ ] Video/sequence of the pass reviewed (not just section stills); slow-mo fixes logged.
