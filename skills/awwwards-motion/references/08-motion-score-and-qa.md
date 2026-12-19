# Motion Score, Tuning and QA

## Contents

- 1. How to write the motion score
  - Example (compact rows)
- 2. How to read the score (implementation order)
- 3. Tuning cheat-sheet
  - Durations
  - Stagger and overlap
  - Scrubs, springs, travel
- 4. Choreography principles in practice
- 5. Test matrix
- 6. Sign-off checklist
- 7. Common review critiques → fixes
- 8. Motion handoff format

The motion score is the contract between direction and implementation: one row per animated beat,
decided before code, and the checklist you verify before sign-off. Template:
`assets/templates/motion-score.md`. Tokens: `assets/recipes/tokens.ts` and
`references/00-principles-and-tokens.md`.

---

## 1. How to write the motion score

Fill the template **before** writing animation code. Keep it compact for small tasks (a hero + two
micro-interactions) and complete for full pages.

1. **Header first.** One-line motion concept, the single signature beat, the stack chosen (from
   `references/01-stack-and-selection.md`), whether smooth scroll is in play, and the global
   reduced-motion strategy.
2. **Read the page as beats.** List sections in DOM order; name the job of each (orient,
   narrative, causal, continuity, spatial, emotion). Mark calm sections explicitly — “no motion”
   is a valid row. Identify the signature scroll moments; how many follows the boldness level.
3. **One row per beat.** Fill every column; a row with no named purpose gets deleted.
4. **Commit to numbers from tokens.** Durations, easings, stagger, travel come from
   `tokens.ts`; if a value is new, add it to the token set instead of scattering magic values.
5. **Write the reduced-motion substitute per row.** “Disabled” is not enough — say what the user
   sees instead (static final state, instant crossfade, poster image, native scroller).
6. **Note cleanup/perf per row.** Which properties, whether a pin exists, what must be killed, and
   any preload/refresh requirement (fonts, images, ResizeObserver).
7. **Mobile plan and QA script** at the bottom: which pins/scrubs disappear below 768 px, what
   replaces them, and the QA scenarios to run.

### Example (compact rows)

| # | Beat / element | Purpose | Trigger & range | Moves | From → to | Timing / scrub | Easing | Focal | Reduced substitute | Cleanup / perf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Hero H1 lines | Narrative hook | Load, after fonts/first paint | Mask reveal `yPercent` | 115 → 0 | 0.9 s, stagger 0.075 | `expo.out` | H1 | Static, unsplit | SplitText `autoSplit`, `revert()`; no layout anim |
| 2 | Hero media | Continuity | Load +0.1 s | `clip-path`, `scale` | inset 10/6 → 0; 1.22 → 1 | 1.2 s | `expo.out` / `power3.out` | supporting | Full-bleed static | `fetchPriority="high"`, preload image |
| 3 | Chapter story | Narrative | Scroll pin `top top`, end `+=160%` | Pin + panel fades, rail `scaleY`, counter | step 0 → 1 | scrub 0.8 | `none` | chapter visual | Static stacked panels, final counter | `invalidateOnRefresh`, kill on unmount; desktop ≥ 768 px |
| 4 | CTA magnetic | Causal | Pointer move (fine pointer) | Spring `x/y` | ±28 px clamp × 0.35 | spring 420/32/0.6 | spring | CTA | Off; native button | MotionValues only; reset on leave/cancel/blur |
| 5 | Route change | Continuity | Navigation | Curtain panels `yPercent` | 100 → 0 → −100 | 0.55 s + 0.65 s, stagger 0.05/0.045 | `expo.inOut` | whole viewport | Instant `router.push` | Focus `<main>` after reveal; restore scroll lock |

**Bad rows:** “Scroll animation on cards — fade up 1 s” (no purpose, no range, no reduced
substitute); “Parallax on every image, 300 px” (no focal restraint, vestibular risk); “Page
loader 3 s” (no link to real loading, blocks LCP).

---

## 2. How to read the score (implementation order)

1. **Tokens first:** create/confirm `tokens.ts` + CSS variables from the global tokens line.
2. **Stack & scroll architecture:** mount provider, landmarks, `useGSAP` scopes,
   `gsap.matchMedia()` branches matching the mobile/reduced plan (`references/02-scroll-architecture.md`).
3. **Build static first:** semantic HTML, visible content, real links/buttons, focus styles.
   Confirm the page passes the reduced-motion and no-JS states before motion exists.
4. **Top to bottom:** implement rows in DOM order; each row maps to a recipe/section in
   `references/03-scroll-patterns.md` through `references/05-transitions-and-preloader.md`.
   Adapt colors, typography, copy; keep values from the score.
5. **Micro-interactions last:** pointer-fine only; confirm reduced/coarse branches.
6. **Route/overlay transitions:** wire once at layout level; verify focus and scroll behavior.
7. **Verify against the score:** every row present, every reduced substitute implemented, cleanup
   in place. Update the score if implementation deviates.

Token mapping table (keep consistent across stacks):

| Role | GSAP | CSS cubic-bezier | Motion |
| --- | --- | --- | --- |
| Standard exit/entrance | `power3.out` | `cubic-bezier(0.22, 1, 0.36, 1)` | `[0.22, 1, 0.36, 1]` |
| Dramatic reveal | `expo.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | `[0.16, 1, 0.3, 1]` |
| Soft exit / in | `power2.in` / `power3.in` | `cubic-bezier(0.4, 0, 1, 1)` | `[0.4, 0, 1, 1]` |
| Symmetric move / curtain | `expo.inOut` / `power3.inOut` | `cubic-bezier(0.65, 0, 0.35, 1)` | `[0.65, 0, 0.35, 1]` |
| Scrubbed | `ease: "none"` | `linear` | scroll mapping |
| Playful press (CSS only) | — | `cubic-bezier(0.34, 1.56, 0.64, 1)` | spring `420 / 32 / 0.6` |
| Soft follower / tall cards | — | — | spring `320 / 30 / 0.7` |
| Gentle background | — | — | spring `120 / 22 / 1` |

---

## 3. Tuning cheat-sheet

### Durations

| Token | Seconds / ms | Use |
| --- | --- | --- |
| `micro` | 0.12–0.20 s (160 ms) | Press, hover, icon rotate, focus ring, copy feedback |
| `fast` | 0.24–0.36 s (320 ms) | Accordion, tooltip, popover, drawer exit, nav thresholds |
| `base` | 0.50–0.70 s | Headline line, media reveal, scroll-triggered entrance |
| `slow` | 0.80–1.20 s | Curtain panel, hero media, large image reveal |
| `hero` | 1.0–1.4 s max | Whole hero entrance — first readable CTA ≤ 1.6 s |
| `scrub` | scroll distance | Expressed in viewports: sweeps 0.25–0.35 of a pin, 0.08–0.12 breathing room at end |

Rule: **exits ≈ 60–70 % of enter duration with an ease-in** (modal in spring ~0.35 s → out
0.18 s `easeIn`; accordion in 320 ms → out 240 ms). Overshoot (`back.out`, spring with visible
bounce) only on small interactive elements ≤ 6 % scale — never on text, curtains, or large
surfaces.

### Stagger and overlap

| Unit | Stagger | Notes |
| --- | --- | --- |
| Words | 0.025–0.035 s | 5-word heading ≈ 0.8 + 4 × 0.035 ≈ 0.94 s |
| Headline lines | 0.07–0.08 s | 3 lines ≈ 0.35 s spread |
| Cards / rows | 0.05–0.08 s | Media-heavy cards slightly tighter |
| Curtain panels | 0.04–0.055 s | 4 panels ⇒ +0.15–0.17 s total |
| Overlap | — | Start the next beat before the previous ends: hero 0.25 s into curtain lift (0.5–0.7 s overlap); scrolly media in 0.45 s while exit 0.30 s; preloader lifts 0.2 s before counter is gone |

Total sequence length = duration + stagger × (n − 1). Keep above-the-fold sequences ≤ ~1.6 s.

### Scrubs, springs, travel

- **Scrub:** `0.35–0.5` for dense frame/video sequences (canvas 0.35, video 0.4), `0.8–1.0` for
  panel/timeline scrubs, `true` only when direct lock is desired. `ease: "none"` inside scrubbed
  timelines; micro-eases only on short sub-tweens.
- **Velocity skew:** normalise `getVelocity() / 2500`, clamp ±1; skew `v × −5°`;
  `scaleY 1 + |v| × 0.035`; `scaleX 1 − |v| × 0.015`; `quickTo` duration 0.45 s `power3`; reset on
  global `"scrollEnd"`.
- **Springs:** pointer `stiffness 420, damping 32, mass 0.6` (settle ~0.2–0.25 s, no wobble);
  follower `320/30/0.7`; drawer/modal `360/34/0.8`; nav header `320/34/0.9`; progress
  `180/30/restDelta 0.001`; gentle background `120/22/1`. Never put `useSpring` on every layer.
- **Travel:** 8–16 px UI, 24–40 px reveals, `100 %` line height for masked text (use `yPercent:
  115` so descenders clear), scale 0.96–1.04 hovers, magnetic pull ≤ 28–32 px × 0.35, tilt ≤ 7°,
  spotlight radius ~260 px, parallax layers ≤ ~50–85 px each.
- **Scroll budget:** hero ≤ 1.2 viewports; pin scrub `+=160%` (1.6); video `+=180%`; canvas
  sequence `+=220%`; horizontal distance = track − viewport; total page scroll before footer
  ≤ ~8–10 viewports; every extra 100 vh of scrub must add a new idea.
- **Nav thresholds:** hide after > 24 px accumulated downward travel, show after > 12 px upward,
  ignore jitter < 6 px, always show at `scrollY ≤ 140`, reveal on focus.

---

## 4. Choreography principles in practice

1. **One focal motion per view.** Decide the one thing moving (headline or media); supporting
   motion is lower amplitude, slower or subtler.
2. **Stagger by unit, not element count.** Lines, words, cards, panels each have their own
   rhythm; total sequence stays ≤ ~1.6 s above the fold.
3. **Overlap handoffs.** Anticipation → action → settle; beats overlap instead of queueing
   sequentially.
4. **Anticipation and follow-through.** Real progress/counter, preloaded first frame, breathing
   room at the end of a pin; follow-through with a 1–2 % settle or short spring release — not a
   bounce past rest.
5. **Continuity beats novelty.** Shared elements (thumbnail → hero, masked heading, persistent
   header) and a small shared easing family make the whole page feel like one hand.
6. **Scroll budget.** Each pinned scene adds a new idea; no pinned scenes stacked back to back
   without a calm section between.
7. **Direction and spatial logic.** Hide/reveal nav with asymmetric thresholds; curtains travel
   the direction of the reveal; horizontal content moves sideways only where an explicit cue
   ("Scroll down to move sideways") makes the metaphor clear.
8. **Text is not decoration.** Body copy static and readable at rest; only headlines, labels,
   and one statement paragraph animate.
9. **Pointer motion stays local.** Magnetic ≤ 28 px, tilt ≤ 7°, follower settles ≤ 0.25 s;
   nothing chases the pointer across the viewport.
10. **Every effect has an authored ending.** Return to rest on `scrollEnd`/`pointerleave`,
    last card never scales, loop wraps exactly one copy width, everything cleans up on unmount.

---

## 5. Test matrix

| Scenario | How to run it | Pass criteria |
| --- | --- | --- |
| Fast scroll down/up | Fling to bottom and back with wheel/trackpad; repeat on mobile | Pins release, scrubs catch up or jump sanely, no stuck transforms, nav settles, no scroll lock |
| Reverse mid-pin | Scroll to ~50 % of each pin, reverse direction quickly | Timeline reverses smoothly; panels/rails return; no flicker or gap |
| Resize while pinned | Resize 1440 → 1024 → 768 → 390 while in a pin; rotate phone | `matchMedia` reverts/applies branches; pin spacing recalculates; no overlap with adjacent sections; horizontal gallery distance recomputes |
| Widths + zoom | 320, 768, 1024, 1440, 1920 px; 200 % zoom | No horizontal overflow; text not clipped; pins leave no gap/overlap; footer not cut off |
| Anchors & deep link | Click in-page links; load `/#section` directly; press browser Back | Correct landing, header offset respected, focus target works, Back restores scroll without overlay/lock |
| Route change | Navigate via links, wait for curtain, navigate rapidly twice, Back/Forward, history swipe | Old triggers killed, overlay not stranded, focus on `<main>`, scroll top/restored correctly, no console errors |
| Keyboard only | Tab through page; open/close accordion, modal, drawer; skip link; focus inside hiding header | Visible focus never obscured; skip link works; focus trap cycles and returns; Escape closes; reduced path has no delay |
| Reduced motion | OS setting on; reload; also toggle live mid-page; test GSAP, Motion, Lenis, CSS, View Transitions | No pins/scrubs/parallax/loops/split DOM/curtain/morphs; content complete; state feedback remains; toggling live leaves nothing stuck |
| JS off / blocked | Disable JS or block the motion chunk; reload | All content readable, links work, nothing left `opacity: 0` or under an overlay |
| Mobile 390×844 + touch | Real device or emulation; test 360×640 and landscape | No pins below 768 px; native horizontal gallery scrolls with snap; no hover dependency; no blocked touch scroll; `svh` sections fit |
| Throttling | DevTools CPU 4× slowdown + Slow 4G; iOS Low Power Mode | No long tasks > 50 ms in hero/scroll pass; no frame collapse; canvas/video posters show where seeking fails |
| Screen reader spot check | VoiceOver (Safari/iOS) or NVDA | Headings read once, counters announce final value, marquee duplicate silent, decorative canvases labelled, modal content contained |
| Console & cleanup | Navigate away and back 5×; inspect console/memory | No warnings/errors, no duplicate listeners/timers, detached nodes not accumulating |

---

## 6. Sign-off checklist

**Choreography**
- [ ] Every row in the motion score implemented; each motion has a named purpose; one focal
      motion at a time; signature moments match the boldness level.
- [ ] Tokens used consistently; easing families feel related across CSS/Motion/GSAP; exits
      faster than enters; no overshoot on text/curtains.
- [ ] Stagger totals and hero timing verified against the score (first readable CTA ≤ ~1.6 s);
      overlaps present; calm sections exist between signature beats.

**Function**
- [ ] JS slow or blocked: content readable before hydration and without JS.
- [ ] Reduced motion per component: no pin/scrub/autoplay/parallax/split DOM; content equal or
      better; live toggle safe.
- [ ] Keyboard-only: skip link, visible `:focus-visible`, focus lands on `<main>` after route
      transitions, focus returns after modal/drawer close, Escape closes, trap cycles.
- [ ] Screen reader spot check: headings once, counters final value, marquee duplicate hidden,
      exiting overlays inert.
- [ ] Refresh mid-pin, deep link `#hash`, resize active pin, back/forward and rapid double
      navigation — no overlay/scroll lock left behind, console clean.

**Performance & robustness**
- [ ] No layout reads in scroll/pointer handlers; no React state updates per pointer/scroll frame.
- [ ] 4× CPU slowdown: no long tasks > 50 ms during hero/scroll; INP ≤ 200 ms on hover list, nav,
      accordion, modal.
- [ ] Images sized and lazy below fold; LCP element not delayed by preloader/opacity; fonts
      preloaded; refresh after fonts/images.
- [ ] Canvas/video/sequence disabled on mobile and reduced motion; memory stable after
      navigating away and back 5×.
- [ ] CSS scroll-driven animations inside `@supports` with base-final CSS; View Transitions
      reduced-motion CSS present; cross-browser check on Chrome, Safari, Firefox.

**Visual quality**
- [ ] Typography: no clipped descenders in masks; no `text-wrap: balance` on split headings;
      split lines measured after fonts load.
- [ ] Layout: pin spacing leaves no gaps/overlaps at 320/768/1024/1440/1920 px and 200 % zoom;
      no horizontal overflow on mobile.
- [ ] Motion feels family-consistent: same easing/duration families, no two sections fighting for
      attention, page feels faster for the motion, not noisier.

---

## 7. Common review critiques → fixes

| Critique | Likely cause | Fix |
| --- | --- | --- |
| “Every section fades up — it feels noisy” | Same entrance applied everywhere; no focal hierarchy | Keep motion on the signature beats; leave other sections static; lower amplitude/duration on supporting elements |
| “The hero takes forever” | Sequential beats, long stagger, curtain waited on before hero | Overlap handoffs; cut hero sequence to ≤ ~1.6 s to CTA; stagger 0.07–0.08 s on lines; drop chars |
| “Scroll feels laggy / sticky” | Layout reads or state updates in scroll handlers; too many layers; `backdrop-filter`/`filter` animating | Move work to setup/`onUpdate` math only; remove filters; reduce animated nodes; use `quickTo`; raise `scrub` slightly |
| “Pins jump or leave big gaps” | Stale measurements after fonts/images; hard-coded end values; pin on wrong element | `invalidateOnRefresh: true` + function-based `end`; refresh on fonts/images; pin the section, translate the track |
| “It's broken on mobile” | Desktop pin/smooth-scroll leaking into small screens or touch | `matchMedia` desktop-only branch; native snap scroller fallback; `syncTouch: false`; test 390×844 and landscape |
| “Reduced motion removes everything” | Global animation kill instead of per-pattern substitution | Use the substitution matrix in `references/06-reduced-motion-and-a11y.md`; keep state feedback and content; static final states |
| “Text jitters / wraps oddly while animating” | Width changes during scramble/counter; splitting before fonts load; `text-wrap: balance` | `tabular-nums`, `tweenLength: false`, fixed min-width; `document.fonts.ready` + `autoSplit`/`onSplit`; remove `text-wrap: balance` on split headings |
| “Scramble/counter sounds like gibberish in VoiceOver” | Animating the accessible element | `aria-hidden` on visual layer + hidden final text sibling; counter wrapper `role="img"` with final `aria-label`; no `aria-live` per frame |
| “Cursor/magnetic effects feel gimmicky or stick” | Applied globally, large pull, hover-only, missing reset | Scope to one CTA/showcase zone; clamp radius ≤ 28 px × 0.35; reset on leave/cancel/blur; pointer-fine only; off under reduced motion |
| “Modal flickers / focus escapes / scroll stays locked” | Conditional outside `AnimatePresence`, trap on panel only, missing cleanup | `AnimatePresence` inside portal; listener on `document`; restore overflow + focus in cleanup; test rapid open/close |
| “Back button shows the curtain or wrong scroll” | Intercepting back/forward or leaving session flag/overlay mid-state | Let Back/Forward stay native; clear flag on `pageshow` persisted and error paths; never lock permanently |
| “View Transition doesn't morph” | Name mismatch/duplicate, destination suspends first, expecting animation on Back | Same stable `name` + `share="morph"` on both, prefetch/cache destination, unique names; accept instant Back/Forward |
| “Page loads with invisible text for a beat / bad LCP” | Server HTML hidden with `opacity: 0`; preloader over hero text; JS-gated content | Base CSS final; animate `from` inside effects; preloader after hydration or media-only animation; keep LCP painted |
| “Animations double-run in dev” | Effects without cleanup / module-scope singletons under StrictMode | Return cleanups (`kill`, `revert`, remove listeners/timeouts); create Lenis/observers inside effects |
| “Marquee is unreadable / can't be stopped” | Too fast, important text moving, no pause, long loop | 40 s+ or 90–110 px/s, decorative only, pause on hover/focus-within, static under reduced motion |
| “Scroll snap fights the smooth scroll / pins” | Root `scroll-snap-type` with Lenis/pins | Remove root snap; use native horizontal scroller for galleries; Lenis 1.x doesn't support snap |

---

## 8. Motion handoff format

Deliver motion as a small package another developer or agent can implement and verify without
you:

```markdown
## Motion handoff — [Project / page]
- Direction + motion concept (one line, from awwwards-taste):
- Stack & versions: [e.g. gsap 3.15.1, @gsap/react 2.1.2, lenis 1.3.31, motion 15.0.3, next 16.5.3]
- Scroll owner: [Lenis / ScrollSmoother / native] · Tokens file: [path]
- Motion score: [inline table or path]
- Recipe mapping: row # → reference section / assets/recipes file used
- Responsive branches: breakpoints, what is removed below 768 px, touch behavior
- Reduced-motion plan: per-pattern substitutions + how toggled/verified
- Failure paths: JS off, unsupported CSS scroll-driven, reduced motion, iOS Low Power Mode,
  destination suspends in View Transition
- Performance notes: animated properties, will-change list, refresh triggers, media budgets
- QA report: what was verified (fast scroll, reverse, resize, route change, keyboard, reduced
  motion, JS off, mobile 390×844, CPU throttle), what could not be tested, known trade-offs
- Open items / follow-ups:
```

Keep the handoff honest: list anything not measured on a real device or not tested on a target
browser rather than implying it passed.
