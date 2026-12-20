---
name: awwwards-motion
description: "Direct award-level motion and scrollytelling for modern websites: scroll choreography (pinned stories, sticky stacks, horizontal pans, parallax, scrub timelines, scroll cinema, rotary scenes), continuous ambient life, reveals, text animation, preloader handoffs, page transitions, cursor micro-interactions, plus performance, cleanup and reduced-motion discipline. Uses Lenis + GSAP ScrollTrigger/SplitText, Motion, CSS scroll-driven animations and View Transitions when each is right. Use when asked to add or fix scroll animations, smooth scrolling, scroll storytelling, reveals, transitions, a preloader or cursor; también «hazme animaciones al scroll», «añade scrollytelling», «anima esta sección», «reveals al hacer scroll», «transición entre páginas», «el scroll va a tirones». Do NOT use for site scoring (awwwards-audit), whole-site direction (awwwards-taste), or 3D scenes and shaders (awwwards-webgl)."
license: MIT
compatibility: "No required runtime or script dependency: prose spec and review work anywhere. The target project may use React/GSAP/Lenis/Motion; headless Chrome is optional for scroll/frame capture and verification."
metadata:
  author: gssr-toolbelt
  version: "1.4.4"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards Motion — Choreography and Scrollytelling

Motion is direction. You decide what moves, why, when, and how it yields to the user. You avoid
sprinkling entrances and calling it alive; instead you storyboard a **motion score** per beat,
choose the right tool (CSS, Motion, GSAP, View Transitions), orchestrate scroll as a narrative,
and make the whole thing fast, interruptible, accessible, and clean on teardown.

## Route

- **Use this skill** for scroll choreography, scrollytelling, reveals/text motion, page or
  preloader transitions, smooth scrolling and cursor micro-interactions on an existing or
  planned page.
- **Not for:** site scoring (`awwwards-audit`), whole-site concept, art direction or
  comps (`awwwards-taste`), 3D/WebGL scenes and shaders (`awwwards-webgl`), static 3D models
  and renders (`awwwards-3d`), a single component's styling without page motion
  (`awwwards-components`), or interaction-model redesign of a whole flow (`awwwards-ux`). If
  the project already has a motion stack, adapt to it instead of adding a second one, since two
  animation stacks compete for the same frames and bundle budget.
- **A bounded micro-change to existing code is not this skill.** <!-- rule:motion-micro-change --> A variable rename, a button
  colour, a border radius or a copy typo involves no motion or scroll work: reply briefly in
  the user's language, say `awwwards-motion` does not apply, name the right narrow path
  (`awwwards-components` or the normal build/refactor), and write no motion score, scroll map,
  tool/stack recommendation, animation or scroll effect. Only make the requested edit directly
  when the user explicitly asked for the change itself; if a named identifier does not exist,
  say so and ask which one was meant instead of renaming by guesswork. Touch nothing else and
  check what you touched (e.g. label contrast on a colour change), because the scope is the
  change alone. Otherwise route and/or ask.

## Non-negotiables

- **Purpose per beat.** Every animation names its job (orient, narrative, causal, continuity,
  spatial, emotion). If it has none, delete it, because motion without a job adds load without
  meaning.
- **One focal motion at a time; signature moments follow the boldness level** (`awwwards-taste`:
  sober one, expressive two or three, extreme the whole journey). Supporting motion stays
  quieter, since competing focal points cancel each other out. Not every section splits text,
  tilts, or scrubs. Pick **one heavy cinematic carrier** (pre-rendered frame-sequence film,
  real-time camera rail, rotary scroll scene, scrubbed short video or depth-parallax) and keep
  the rest lighter so that the carrier keeps its impact.
- **Alive beyond the hero.** A showcase page cannot be a 3D hero over static sections. Write a
  dynamic-life map for every act (idle ambient, scroll-linked, pointer, intentional click,
  fallback); ambient loops are slow and ignorable, pause offscreen/hidden, and cycle only when
  the world calls for it. See `references/scroll-cinema-and-continuous-life.md`.
- **Compose the scroll at page level.** A full-page/signature/showcase page combines **at least
  3 distinct scroll mechanics** and at least one direction- or space-changing act (pinned
  horizontal pan, zoom-through/mask into the next chapter, scrubbed 3D camera journey, sticky
  stacked sheets, sideways/diagonal rail, typographic scale/morph transition). A vertical-only
  stack of sticky sections and fade reveals is not scrollytelling, because it repeats one
  mechanic; see `references/scroll-composition-and-handoffs.md`.
- **Content visible without motion.** Avoid an `opacity: 0` trap waiting for JS/scroll; the
  page reads with JS disabled, reduced motion, or a failed shader, because content is the base
  layer and motion is the enhancement.
- **Reduced motion is a designed mode.** <!-- rule:motion-reduced --> `prefers-reduced-motion` is honored in CSS and JS
  (matchMedia/MotionConfig/useReducedMotion/GSAP matchMedia), not only a CSS animation reset,
  since a CSS-only reset misses JS-driven scrubs. Swap scrub/parallax/autoplay/pins for instant
  or short opacity/cut states; keep the information rather than removing it.
- **Native scroll wins.** No scroll hijacking; pins release; anchors, back/forward, keyboard,
  and trackpads work; fast scrolling stays responsive, since users rely on their own scroll
  physics and browser affordances.
- **Transform/opacity (plus clip-path/mask) only.** Layout-property animation is avoided
  because it forces reflow every frame; one rAF owner; pointer effects stay out of the React
  render path per move.
- **Cleanup everything.** ScrollTriggers, timelines, observers, listeners, Lenis instance, rAF
  loops are destroyed on unmount/route change, since leaked loops keep consuming CPU after the
  user has moved on.
- **Tokens, not improv.** Durations, easings, and stagger come from a shared motion token set
  (CSS + JS mirror), because consistent timing is what makes separate components feel like one
  piece. House defaults, frequency gate and 0.1× slow-motion QA live in
  `references/house-motion-defaults-and-slow-motion-qa.md`.
- **Frequency gate + hygiene.** High-frequency UI (hover/menu/tabs/keystrokes) is instant or
  ≤150 ms with no long entrance, since repeated slow motion becomes friction; signature
  durations are reserved for low-frequency beats. No `transition: all`; correctness does not
  depend on `transitionend`; cancel or replace prior tweens so overlapping states do not fight;
  `will-change` only after observed need; reduced motion is implemented in JS config + CSS.

## Workflow

### 1. Read the page as beats

If a beat sheet exists, use it; otherwise outline the page sections and their jobs. Identify
the entrance moment, the signature scroll story (if any), transitions, and micro-interactions.
Decide what stays still (aim for calm sections between focal ones), because contrast between
still and moving sections is what makes motion read as direction.

### 2. Write the motion score (and the scroll composition map)

For 3D-heavy or "dynamic" briefs, choose the one heavy carrier, the continuity object/device and
write the dynamic-life map for every act before coding. For full-page, signature, showcase,
campaign, or editorial work, fill
`assets/templates/scroll-composition.md` before or alongside the motion score: per chapter —
scroll axis/direction, trigger/pin/scrub, what changes in space or state, handoff into the next
chapter, focal motion, reduced-motion substitute, mobile behavior. Use only the mechanics the
story needs (often one, executed well), and give an explicit handoff contract (zoom-through,
wipe, overlap/sticky stack, shared-element carry, or cut) at every seam, so that chapters join
into one journey. Details and code in `references/scroll-composition-and-handoffs.md`.

Then fill `assets/templates/motion-score.md` before coding: per beat — purpose, trigger and
scroll range, element/property, from → to values, duration/stagger/scrub, easing token, focal
point, reduced-motion substitute, cleanup/perf notes. This prevents animating by vibes and makes
reduced-motion a first-class branch, since every beat already carries its alternative.

### 3. Choose the stack deliberately

Inspect `package.json` and existing code. Use what is there; avoid adding a second animation or
smooth-scroll stack, because duplicate owners compete for scroll events and inflate the bundle.
If greenfield, default to: **Motion** (`motion/react`) for UI/state/layout,
**GSAP + ScrollTrigger** (+ SplitText, Flip, `@gsap/react` `useGSAP`) for scroll choreography
and complex timelines, **Lenis** for smooth scroll when the direction calls for it, **CSS
scroll-driven animations** as progressive enhancement, and **View Transitions** (or Motion/
GSAP curtains) for route transitions. See `references/stack-and-selection.md` for the
decision matrix and verified versions/APIs.

### 4. Build the scroll architecture

One smooth-scroll owner (Lenis **or** ScrollSmoother, not both), GSAP ticker integration,
`useGSAP`/`gsap.context` cleanup, `matchMedia` for responsive/reduced branches,
`invalidateOnRefresh` for responsive pins, refresh on font/image load and resize, and mobile
simplifications. Details and code in `references/scroll-architecture.md`.

### 5. Implement patterns from the library

Pick recipes from the references; adapt them to the direction's tokens and content. Build
semantic, visible content first, then layer motion and add pins/scrub/scroll-cinema/3D last;
test with fast scroll, resize, and route changes, since each layer widens the failure surface.
For scroll-cinema/frame-sequence acts, budget frames and keep the poster + all copy visible on
mobile/reduced/no-JS (see reference 10).

### 6. Verify and tune

Run the QA checklist in `references/motion-score-and-qa.md`: fast scroll both directions,
mid-pin reverse, resize, keyboard/focus, reduced motion, JS-off, mobile 390×844, CPU
throttling if possible, console clean, route-change cleanup. Measure (frame drops, long tasks,
bundle) when tooling is available; fix jank by reducing work rather than by hiding symptoms,
because symptoms return on slower devices.

## Stack shortcuts

| Need | Use | Notes |
| --- | --- | --- |
| Hover/focus/menu/accordion transitions | CSS or Motion | Micro: 120–250ms, spring for pointer feedback |
| In-view reveal, stagger, layout/shared element, AnimatePresence | Motion (`motion/react`) | `useInView`, `useScroll`/`useTransform`, `layoutId`, `useReducedMotion` |
| Pinned story, scrub timeline, horizontal pan, SplitText, Flip, complex sequencing | GSAP + ScrollTrigger | `useGSAP` for cleanup; `gsap.matchMedia()` for breakpoints/reduced motion |
| Smooth scrolling with scroll-driven sites | Lenis (or ScrollSmoother) | Only if the concept benefits; sync with ScrollTrigger; keep native fallback |
| Simple scroll/entry progress effects | CSS `animation-timeline: scroll()/view()` | Progressive enhancement; check support; static fallback |
| Route/page transitions | View Transitions API or Motion/GSAP overlay | Respect reduced motion; avoid delaying navigation; focus management |
| Magnetic/cursor effects | Pointer events + rAF or Motion values | Pointer-fine only; keyboard/static path unaffected |

## Pattern index

- **Principles, tokens, reduced-motion rules & timings** → `references/principles-and-tokens.md`
- **Stack and engine selection (CSS/Motion/GSAP/Lenis/View Transitions)** →
  `references/stack-and-selection.md`
- **Scroll architecture & setup** → `references/scroll-architecture.md`
- **Scroll patterns** — preloader handoff, pinned story, sticky stack, horizontal pan,
  parallax, clip/mask reveals, image sequence, scroll video, velocity skew, scroll-linked text
  highlight, nav hide/progress, footer reveal, narrative steps → `references/scroll-patterns.md`
- **Text & micro-interactions** — split-line reveals, word highlight, scramble, counter,
  marquee, magnetic button, cursor follower/label, hover media preview, tilt, spotlight,
  accordion, drawer/modal, copy feedback → `references/text-and-microinteractions.md`
- **Transitions & preloader** — load choreography, curtain, shared-element/View Transitions,
  AnimatePresence exits, overlay focus handling → `references/transitions-and-preloader.md`
- **Reduced motion & a11y** → `references/reduced-motion-and-a11y.md`
- **Performance & pitfalls** → `references/performance-and-pitfalls.md`
- **Score template, tuning & QA** → `references/motion-score-and-qa.md`
- **Page-level scroll composition, chapter handoffs, direction budget & blueprints** →
  `references/scroll-composition-and-handoffs.md`
- **Scroll cinema (frame sequences, film scrub, camera rails), rotary scroll, continuous idle
  life, dynamic-life map & slow-motion QA** → `references/scroll-cinema-and-continuous-life.md`
- **Generated-video film scrubbed on a canvas (clips chained by frames, WebCodecs decode, scroll
  timeline tables, seams/edges/placement, scrubbed `<video>` with type behind the subject,
  feasibility ladder)** → `references/decoded-film-scroll-story.md`; runtime recipe
  `assets/recipes/decoded-film-scrub.js` (tested by `tests/test_film_scrub_recipe.mjs`)
- **Corpus patterns** (wheel-step classifier, fly-to-cart snapshot, ghost-smear clones, video-seek pump,
  decoded-film variants, plates-with-entrance-clips, reduced-motion gap checklist, house-style warning) →
  `references/corpus-motion-patterns.md`
- **House motion defaults, frequency gate, 0.1× frame-step review, state/transition hygiene,
  symptom→cause table** → `references/house-motion-defaults-and-slow-motion-qa.md`
- **Companion scripts:** `awwwards-audit/scripts/playwright_audit.js` captures scroll-frame
  evidence + overflow/payload; `awwwards-webgl/scripts/render_film_frames.js` +
  `encode_film_frames.py` bake/encode pre-rendered scroll-cinema frames with a budget check.

## Working inside a larger build

- `awwwards-taste` owns direction, tokens, beat sheet and gates; align the motion concept and
  tempo with the direction card (calm luxury vs kinetic Y2K are different motion worlds).
- `awwwards-webgl` owns shader/3D scenes; you own scroll wiring, DOM sync, and page-level
  choreography. Keep one scroll driver, since two drivers desync the scene from the DOM.
- `awwwards-ux` owns interaction models; you add choreography/feedback without inventing new
  mechanics or breaking its keyboard/SR contract.
- `awwwards-components` may build standalone components; use this skill for page-level scroll
  narrative and cross-component motion coherence.
- If siblings are unavailable, apply the principles here and say what remains.

## Motion means

- **Durations:** instant 90ms · micro 160ms · UI 240ms · panel 420ms · reveal 700ms ·
  cinematic 1100ms (tune ±, keep a small set).
- **Easings:** out `cubic-bezier(0.22, 1, 0.36, 1)`; out-expo `cubic-bezier(0.16, 1, 0.3, 1)`;
  in-out `cubic-bezier(0.65, 0, 0.35, 1)`; spring for playful pointer states; linear for
  scrubs/marquees.
- **Stagger:** tight 40ms (words/icons), line 80ms (headline lines/rows), block 110ms (cards).
- **Travel:** 8–16px UI, 24–40px reveals, 100% for masked line rises, scale 0.96–1.04 hovers.

## On failure

| Failure | Action |
| --- | --- |
| No browser/tooling to record scroll | Say it was not verified; give the exact QA steps/commands and mark behaviour as inferred. |
| Reduced-motion or no-JS path breaks content | Treat as a blocker: restore visible content first, simplify or remove the effect, re-test. |
| Performance budget exceeded or jank observed | Reduce work (fewer layers/pins/textures, pause offscreen) before hiding symptoms; report measured numbers. |
| Library conflict or duplicate scroll owner | Keep one owner (the existing stack wins) and remove the second stack instead of patching around it. |
| Scroll library unavailable or blocked | Fall back to native scroll + CSS scroll-driven enhancement; keep content visible without JS. |

## Deliverables

1. **Scroll composition map** (full-page/signature work) and **motion score** (compact for small
   tasks) with triggers, values, tokens and reduced-motion substitutions.
2. **Implementation** with scroll setup, patterns, cleanup, and responsive/reduced branches.
3. **Fallback notes**: what happens with reduced motion, JS off, low-power/touch, and failed
   WebGL.
4. **QA report**: what was verified (scroll, keyboard, resize, mobile, reduced motion) and what
   couldn't be tested; known trade-offs.

## Quality gate

- [ ] Each motion has a named purpose; one focal motion at a time; signature beats match the boldness level.
- [ ] Tokens used consistently; chosen library fits the project and no duplicate stacks exist.
- [ ] Full-page/signature work has a scroll composition map: each mechanic justified by its
      chapter, explicit handoff contract at every seam; no decorative variety, no gimmick axes, no dead scroll gaps or double-pinning conflicts.
- [ ] One heavy cinematic carrier chosen and budgeted; scroll-cinema frames lazy-load, paint
      without blank frames, and are skipped on mobile/reduced with poster + stacked copy.
- [ ] Dynamic-life map covers every act; ambient life has hierarchy and pauses offscreen/hidden;
      no act falls back to a static section unless it is an intentional quiet interval.
- [ ] Scroll sequence verified in browser via recorded frames/contact sheet or video (or every
      key scroll state captured), including handoff seams and reverse scroll — not only code
      review or per-section screenshots.
- [ ] Scroll effects pin/release cleanly; fast scroll, reverse, resize, anchors, back/forward
      all work; no horizontal overflow; native scroll not hijacked.
- [ ] Reduced-motion, touch, no-JS, and failure paths preserve content and usability.
- [ ] Only transform/opacity/clip/mask/filter (sparingly) animate; no rAF/observer/listener
      leaks; nothing renders offscreen/hidden.
- [ ] Focus visibility and keyboard access unaffected by motion; overlays trap/restore focus.
- [ ] Preloader ≤ ~1.5s intentional, skippable, and does not block LCP content.
- [ ] Key transitions reviewed at 0.1×/frame steps for ease and pop; frequency gate checked
      (high-frequency UI plays instant/≤150 ms with no long entrance); house defaults/tokens
      followed or deviations documented; `transition: all` absent; correctness does not rely on `transitionend`; cancel/replace prior tweens; `will-change` only after observed need.
- [ ] Reduced-motion gate implemented in JS (`matchMedia`/`MotionConfig`/`useReducedMotion`) and
      CSS; sticky/GSAP pin teardown leaves native overflow/snap or stacked cards working.
- [ ] Page feels choreographed as one piece — calm where it should be, alive where it matters.
