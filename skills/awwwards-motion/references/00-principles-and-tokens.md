# Motion Principles and Tokens

## Contents

- 1. Purpose gate (every animation must pass)
- 2. Choreography principles
- 3. Motion tokens
- 4. Choosing scrubbed vs timed
- 5. Reduced motion is a design mode (not deletion)
- 6. Performance and feel
- 7. Motion reviewing questions

Motion on award-level sites is direction, not decoration. It tells the visitor where things
came from, what is the same thing, what changed, where they are in a story, and how the site
*feels* (calm, precise, playful, cinematic). Before choosing GSAP, Motion, or CSS, decide what
each beat is supposed to communicate.

## 1. Purpose gate (every animation must pass)

For each animated element or sequence, answer:

1. **Job**: is it orienting (where am I / what changed), narrative (advance the story),
   causal feedback (I did → this happened), continuity (this became that), spatial
   (depth/scale/position), or emotion (brand feeling)? "It looks cool" alone is not enough —
   tie it to a beat/job, then be honest about cost.
2. **Focal point**: what is the ONE thing moving in this view? Supporting motion must be
   quieter (amplitude, duration, contrast).
3. **Trigger**: load, in-view, scroll progress, pointer, click/keyboard, state change, route
   change — and is it scrubbed (tied to scroll) or played (timed once)?
4. **Substitution**: what happens under `prefers-reduced-motion`, on touch, and on low-power
   devices?
5. **Exit**: how does motion clean up (off-screen pause, unmount cleanup, interruptible)?

If motion fails 1, 3, or 4, fix it before tuning easing. Delete animation that only exists
because a section looked empty — fill it with composition or content instead.

## 2. Choreography principles

- **One signature beat per view; one signature scroll moment per page.** A hero entrance, a
  pinned chapter, or a page transition can carry the drama. Everything else supports.
- **Cause and effect**: elements that relate should move as a family (same direction, slight
  stagger) so users infer structure. Unrelated things must not move together.
- **Anticipation → action → settle**: meaningful transitions can start slightly before/after
  (stagger, overlap, follow-through). Avoid everything entering at once with identical timing.
- **Interruptible and reversible**: user click/scroll/wheel always wins. Pin screens, menus,
  and overlays must respond immediately; no unskippable intro animations.
- **Continuity over replacement**: morph/shared element > crossfade if it helps users track
  "same thing, new context" (layoutId, Flip, View Transitions).
- **Pacing**: vary tempo across the page. Fast micro-interactions (120–250ms) make UI feel
  crisp; reveals (500–900ms) feel editorial; cinematic sequences (1–2.5s+ scrubbed over
  distance) belong to hero/story moments. Do not run every reveal at 1.2s.
- **Distance & amplitude modest**: 8–32px for UI motion, 100% lines for masked text reveals,
  scale 0.96–1.04 for hovers. Big travel is reserved for scroll/3D scenes.
- **Restraint**: if every section splits text, tilts cards, and fades up, the user goes numb.
  Let some sections simply exist.

## 3. Motion tokens

Define once in CSS variables and/or a TS object. Components consume tokens; never scatter
magic numbers.

```css
:root {
  /* Durations */
  --dur-instant: 90ms;     /* state toggle, color/hover */
  --dur-micro: 160ms;      /* button press, icon swap */
  --dur-ui: 240ms;         /* dropdown, tooltip, small layout */
  --dur-panel: 420ms;      /* drawer, modal, accordion */
  --dur-reveal: 700ms;     /* section/line/image reveals */
  --dur-cinematic: 1100ms; /* hero entrance, page curtain, big media */

  /* Easings */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* general exits + reveals */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);  /* dramatic editorial settle */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* morphs, shared elements */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* playful press/pop only */
  --ease-linear: linear;                            /* scroll scrubs, marquees */

  /* Stagger and distance */
  --stagger-tight: 40ms;   /* word/icon groups */
  --stagger-line: 80ms;    /* headline lines, list rows */
  --stagger-block: 110ms;  /* cards, media layers */
  --travel-ui: 12px;
  --travel-reveal: 28px;

  /* Springs (Motion JS tokens) */
  --spring-snappy: { stiffness: 300, damping: 30, mass: 0.8 };
  --spring-soft:   { stiffness: 120, damping: 20, mass: 1 };
}
```

TS mirror for Motion/GSAP:

```ts
export const motionTokens = {
  duration: { instant: 0.09, micro: 0.16, ui: 0.24, panel: 0.42, reveal: 0.7, cinematic: 1.1 },
  ease: {
    out: [0.22, 1, 0.36, 1],
    outExpo: [0.16, 1, 0.3, 1],
    inOut: [0.65, 0, 0.35, 1],
    spring: [0.34, 1.56, 0.64, 1],
  },
  stagger: { tight: 0.04, line: 0.08, block: 0.11 },
  travel: { ui: 12, reveal: 28 },
} as const;
```

GSAP equivalents: `power3.out` / `expo.out` for out-expo family, `power2.inOut` for morphs,
`none` for scrubbed marquees/parallax. Pick labels once and document the mapping in the
project so CSS, Motion, and GSAP feel like the same hand.

## 4. Choosing scrubbed vs timed

| Use timed (play once/state) | Use scrubbed (tied to scroll progress) |
| --- | --- |
| Entrances, reveals, menu open, hover/press feedback, route transitions, success feedback | Pinned stories, horizontal pans, image sequences, camera moves, progress indicators, scrubbed text highlights |
| Needs easing with clear start/end; trigger by in-view/click | User controls pace; easing is linear to scroll velocity; must tolerate fast scroll and reverse |
| Values over ~150–900ms | Range defined in px/vh; always release at the end; deterministic at any scroll position |

Common error: scrubbing micro-interactions (makes UI feel laggy), or playing a scroll story
on a timer (ignores user intent). If a scrubbed element is not pinned/visible for its whole
range, simplify.

## 5. Reduced motion is a design mode (not deletion)

`prefers-reduced-motion: reduce` means: no large movement, no parallax/zoom, no auto-playing
loops, no scrubbed camera fly-throughs, no long forced animation. It does **not** mean the
page loses hierarchy or information. Plan substitutions per pattern:

| Pattern | Normal | Reduced-motion substitute |
| --- | --- | --- |
| Split-line hero reveal | Lines rise masked, stagger 80ms | Content visible immediately or 150ms opacity |
| Pinned scroll story | 300vh pin, scrub visuals | Natural-flow stacked sections showing final visuals |
| Parallax / image zoom | Scrub transform | Static image, no transform |
| Horizontal gallery | Pinned horizontal pan | Native horizontal scroll-snap or vertical grid |
| Marquee / ticker | Infinite loop | Static row or manual scroll list |
| Image sequence / scroll video | Frame scrub | Poster + normal video controls or still images |
| Shader background | Animated noise/pointer | Static frame/rendered image (or slow opacity only) |
| Preloader | Counter + wipe reveal | Short or no loader; content visible immediately |
| Page transition | Curtain/slide/travel | Instant route change or 150ms fade |
| Numbers counter | 1s count-up | Final value immediately |

Implementation notes: use CSS `@media (prefers-reduced-motion: reduce)` for CSS-only
animations; `useReducedMotion()` from Motion; `gsap.matchMedia()` with a `reduce` branch
(and revert/cleanup); check at runtime so toggling OS setting/pausing is safe. Default to
"no inaccessible motion before hydration" — don't hide content with `opacity: 0` unless the
animation layer reliably reveals it (and CSS/JS failure still shows content).

## 6. Performance and feel

- Animate **transform and opacity** (plus `clip-path`, `mask`, `filter` sparingly).
  Never animate width/height/top/left/margin/padding/box-shadow in loops or scroll.
- Keep one rAF loop per system where possible (GSAP ticker, Motion frame, your own video/
  canvas); avoid driving the same property from both scroll listener and animation frame.
- Pointer-driven effects: update CSS variables / motion values from one rAF-throttled
  listener or Motion values; avoid React `setState` per pointer move.
- Large blurred/backdrop elements and big filter counts cause paint cost; animate a transform
  of a pre-rendered layer instead.
- `will-change` only on elements actively animating, removed after; do not blanket it.
- Pause loops offscreen (`IntersectionObserver`) and when tab hidden; cancel on unmount
  (ScrollTrigger.kill, ctx.revert, timelines.kill, observer.disconnect, lenis.destroy).
- Scrolling must remain native-feeling 60fps on mid-range mobile; test with CPU throttling
  (4×–6×) when tooling is available. If a pin/scrub janks on mobile, reduce it.

## 7. Motion reviewing questions

Before approving any motion, ask:

- What is moving, why, and where am I supposed to look?
- Does it feel fast/crisp (UI) or slow/cinematic (story) on purpose? Does timing match tokens?
- If I scroll fast or click during it, does it break or trap me?
- With reduced motion or JS disabled, is every piece of content still visible and usable?
- Does anything animate on every section with the same intensity? (If yes, cut half.)
- Does the site feel more expensive after the motion — or more noisy?
