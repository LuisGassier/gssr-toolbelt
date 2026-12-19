# Component Craft: Generating React Bits / 21st.dev / Awwwards-Grade Components

## Contents

- 1. What "premium component" actually means
- 2. Technique ladder: lightest tool that achieves the idea
- 3. Generation workflow
- 4. API design rules (React / TypeScript)
- 5. Code idioms by effect type
- 6. Accessibility baseline (every generated component)
- 7. Originality and ethics
- 8. Self-critique rubric (quick score before delivery)
- 9. Deliverable format

This skill does not ship a fixed component library. It is a **generation system**: given a
purpose, a brand direction, and a stack, it produces original, production-ready components —
the kind of thing you would expect to find as a standout entry on React Bits, 21st.dev,
Magic UI, or inside an Awwwards-winning page — and it can generate them for React/Tailwind/
Motion projects or as stack-agnostic specs with a vanilla recipe.

## 1. What "premium component" actually means

The best modern components share an anatomy beyond visuals:

1. **One clear idea.** A split-text reveal, a magnetic button, a spotlight card, a kinetic
   marquee — each does one thing with conviction. They are not "a card with 12 effects".
2. **A felt quality.** Micro-behaviour sells it: follow-through, velocity-aware easing,
   pointer smoothing, a subtle grain/border light, a tactile press state, a well-timed hover.
3. **Composition awareness.** It looks right inside a real layout (hero, section, grid),
   responds fluidly to its container, and doesn't depend on a specific viewport size.
4. **Opinionated defaults, small API.** Sensible defaults mean the component looks excellent
   with `<Component />`; 2–5 props adjust what matters; variants have real visual/behavioral
   difference. It composes via `children`, render props, or slots.
5. **Self-contained and copy-pasteable.** No proprietary runtime, no hidden global CSS, no
   remote asset that breaks, no dependency bloat. A developer can read it, move it, own it.
6. **Craft in the states.** Hover, focus-visible, active, disabled, loading, error, empty,
   reduced-motion, touch, and dark/light are designed, not forgotten.
7. **Accessible by construction.** Semantic DOM first, labels, keyboard path, ARIA only where
   native semantics cannot express the state. The effect enhances a working interface.
8. **Performance sane.** Uses CSS when CSS suffices; rAF/Motion/GSAP/Canvas/WebGL chosen by
   actual need; cleanup complete; no re-render storms or layout thrash.
9. **Themeable through tokens.** Colors, fonts, radii, easings come from CSS variables or
   Tailwind theme tokens; no hardcoded brand palette baked in.
10. **Documented like a product.** Usage snippet, props table, states, accessibility and
    reduced-motion notes, and (when non-React matters) a portable spec.

## 2. Technique ladder: lightest tool that achieves the idea

Before reaching for WebGL, climb the ladder. State the choice and why in the spec.

| Tier | Technique | Great for | Cost / caveats |
| --- | --- | --- | --- |
| 1 | **CSS only** (transitions, keyframes, scroll-driven timelines, `clip-path`, masks, `@property`, container queries) | Hover/focus polish, marquees, gradient borders, text shimmer, simple reveals, accordions via `grid-template-rows` | Zero JS runtime; best SSR; watch browser support and reduced-motion; complex scrub/timeline orchestration is harder |
| 2 | **Motion (`motion/react`)** | State/layout animations, `AnimatePresence`, in-view reveals, springs, `useScroll`/`useTransform`, drag, shared layout | React-specific, small bundle; keep to transforms/opacity; `'use client'`; respect reduced motion |
| 3 | **GSAP (`gsap/ScrollTrigger`, SplitText, Flip, Observer)** | Complex timelines, pinned scroll stories, split-line reveals, Flip layout transitions, scroll-linked sequences | Larger, imperative; needs `useGSAP`/cleanup, SSR client boundary, `matchMedia`; free core/plugins per current license |
| 4 | **Canvas 2D / SVG SMIL or JS** | Particle fields, generative drawings, image sequences, custom cursors, data-driven graphics | Custom rAF loop & DPR handling; cleanup; a11y fallback; no DOM text inside canvas |
| 5 | **WebGL (OGL / three.js / R3F + drei)** | Shader backgrounds, image distortion, 3D scenes, fluid, GPU particles, kinetic 3D type | High cost: bundle, GPU/battery, context loss, mobile fallback, a11y poster, lazy mount; only when the idea demands it (see `awwwards-webgl`) |

Rules: a hover effect is never a reason to add Three.js. A CSS keyframe marquee beats a JS
loop unless you need velocity-reactive drag. If using WebGL, the component must ship a
static/DOM fallback.

## 3. Generation workflow

1. **Read the context.** Purpose of the component, where it lives, the direction card tokens
   (palette, type, material, radii, motion feel), stack + versions (`package.json`), whether a
   sibling framework is in play, content (real labels/data/media), and any constraints. If the
   user only names a component ("hazme un bento de features"), make reasonable assumptions and
   state them in one line — ask only when the answer changes the concept.
2. **Pick the archetype and tactic.** Use the taxonomy files (`references/01-taxonomy-text.md`
   through `references/05-taxonomy-scroll-and-webgl.md`): what family is this? Which
   reinvention/behaviour makes it memorable (and `awwwards-ux` if available)? Name the
   signature detail in one sentence before coding.
3. **Choose the technique** from the ladder. Note the reduced-motion and touch substitution up
   front.
4. **Design the contract.** Props table, defaults, variants, composition, state ownership
   (internal vs controlled), refs, `className`, tokens consumed. Favor data props
   (`items={{ id, label, media }}`) + slots over giant configuration objects.
5. **Semantic DOM first.** Build the working, accessible structure with real content and
   states in normal flow. Then layer visuals, then motion, then canvas/WebGL.
6. **Implement with taste.** Micro-states, timing tokens, responsive fluid sizing, theme
   tokens, keyboard, focus, reduced motion, cleanup. Keep the file readable: small local
   helpers over premature abstraction; comments explain non-obvious math/why.
7. **Verify and self-critique.** Compile/type-check when the environment allows; render at
   390px and 1440px if possible; inspect contrast, focus, states, overflow, reduced motion,
   SSR/hydration, console. Run the QA checklist in `assets/templates/component-spec.md`.
8. **Document.** Deliver code + usage + props + states + a11y/motion/perf notes. Include the
   **stack-agnostic spec** (and vanilla recipe when non-React is plausible or requested) + a
   reusable generation prompt if useful.

## 4. API design rules (React / TypeScript)

- **Semantic polymorphism**: render native elements by default (`button`, `a`, `ul`, `input`);
  accept `asChild`/`as` only when needed for composition. Never make a clickable `div` when a
  `button`/`a` works.
- **Props**: `variant?: 'primary' | 'ghost'` (only real variants), `size?: 'sm' | 'md' | 'lg'`
  (when relevant), `className?: string`, `children?: ReactNode`, data props typed `readonly`.
  Avoid boolean explosions (`isBold isLarge hasBorder hasGlow`), avoid `style`-only theming.
- **State**: uncontrolled by default with optional `value`/`defaultValue`/`onChange` when the
  component owns meaningful state; don't build a form library inside a card.
- **Refs**: React 19 supports `ref` as a prop for function components; use `forwardRef` only
  if targeting React 18. Expose the inner DOM node.
- **`'use client'`**: add only when hooks/browser APIs require it (Next App Router); keep
  purely presentational parts server-compatible where possible.
- **Styling**: Tailwind v4 + `@theme` tokens is the default for React recipes. Use a tiny
  `cn()` (`clsx` + `tailwind-merge`) only if the project already has those packages;
  otherwise a local `joinClassNames` or template strings. If the project uses Tailwind v3,
  adapt config/tokens. If not Tailwind, emit CSS Modules / plain CSS using the same variables.
- **No implicit globals**: scope keyframes/names, no `document.body` mutation unless it's a
  modal/drawer utility with cleanup.
- **SSR/hydration**: deterministic initial markup; random values generated in `useMemo`/effect
  or seeded, never during SSR render; guard `window`/`matchMedia`/`ResizeObserver`; avoid
  layout mismatch from browser-only measurements.
- **TypeScript strict**: no `any`, exported prop types, discriminated unions for variants
  that alter structure; JSDoc on non-obvious props.

## 5. Code idioms by effect type

- **Text effects**: keep real text in the DOM (split into spans/words/lines only after
  layout-safe logic), `aria-label`/visually hidden copy when the split breaks readability;
  mask each line with `overflow: hidden` and animate inner `translateY`; no char-splitting on
  body paragraphs; reduced motion shows the final text.
- **Pointer effects** (magnetic, spotlight, tilt, cursor): one `pointermove` listener on the
  element or window (not per child); write CSS custom properties (`--mx`, `--my`) or motion
  values in `requestAnimationFrame`; disable on `(hover: none)` / touch; reset on
  `pointerleave`/`blur`; never block click or keyboard focus; pointer effects are additive.
- **Scroll effects**: transforms driven by Motion values or GSAP scrub; avoid scroll listeners
  in React state; content visible without scroll JS when possible; avoid `overflow: hidden`
  on `html/body`; pinning only when needed and always released. Clean up `ScrollTrigger`/rAF/
  observers.
- **Infinite loops** (marquee, ticker): CSS duplication of content with `translate3d` and
  `prefers-reduced-motion` static fallback; pause on hover optional but not required; keep
  duplicated copies `aria-hidden` so screen readers don't hear twice.
- **Draggable** elements: use Motion drag or pointer events with pointer capture; support
  keyboard arrows/buttons, clamp/bounds, inertia optional; fallback to native scroll for
  galleries on touch.
- **Canvas**: size by `ResizeObserver`, multiply by clamped DPR (≤ 2), pause offscreen and on
  hidden tab, devicePixelRatio changes, cleanup rAF/listeners; a11y content in DOM.
- **WebGL components**: lazy-load / dynamic import with `ssr: false`; static poster behind;
  error boundary; reduced-motion static; see the WebGL skill references.
- **Accordion/disclosure**: use native `<details>`/`<summary>` or a button with
  `aria-expanded` + region; animate `grid-template-rows: 0fr → 1fr` or measured height, not
  `height: auto` keyframes.
- **Dialog/drawer/toast**: portal, focus trap + restore, `Escape`, backdrop click, scroll
  lock with cleanup, `aria-modal`/`role="dialog"`, labelled by title; enter/exit with
  `AnimatePresence` or CSS transitions.

## 6. Accessibility baseline (every generated component)

- Native element first; if custom widget, follow the correct APG pattern and expose name,
  role, value, state. Label every control; placeholder is never the only label.
- Keyboard-operable with visible `:focus-visible`; logical tab order; Escape closes overlays;
  no keyboard traps; skip interactive motion on keyboard-focus (don't hijack focus).
- Contrast AA on real tokens/backgrounds; never color-only state. Touch targets ≥ 24px
  (prefer 44px). Reduced motion and JS-off content availability. Images/media have alt/labels
  or are `aria-hidden` if decorative. Live regions for async feedback.
- Canvas/decorative layers `aria-hidden`, `pointer-events: none` unless interactive overlay
  has an accessible DOM equivalent.

## 7. Originality and ethics

- **Original implementation.** It is fine (and encouraged) to study React Bits, 21st.dev,
  Magic UI, Aceternity, Codrops, and Awwwards sites for *patterns*; do not copy source code
  verbatim, component names, or distinctive proprietary assets. Write your own algorithm,
  naming, and structure; make the idea fit the brand.
- **Registry components**: when pulling an external component via shadcn/21st.dev/React Bits,
  check its license/attribution and adapt it to the project's tokens; don't mix three visual
  languages. Guide in `references/08-registry-guide.md`.
- **Assets**: no unlicensed fonts/images/models; when generating placeholder media, make it
  on-brand and replaceable; avoid remote hotlinks that can break.
- **Honesty**: don't claim a component is "accessible" or "60fps" without checking the
  applicable criteria; state limits.

## 8. Self-critique rubric (quick score before delivery)

Score 0–2 each; aim for ≥ 14/18 and no zeros in accessibility:

| Dimension | 0 | 2 |
| --- | --- | --- |
| Idea | Generic restyle of a default | One distinctive mechanism you could name in a sentence |
| Visual fit | Could be any template | Clearly derived from the direction card tokens |
| Micro-craft | Static/raw states | Hover/focus/active/enter/exit all considered |
| API | Prop explosion or no flexibility | Small typed API, real variants, composition |
| Responsive | Fixed-size desktop only | Fluid container-aware, mobile recomposed |
| Keyboard/SR | Div soup / no labels | Semantic, labeled, keyboard path verified by reasoning |
| Reduced motion | Ignores preference | Explicit, designed substitution |
| Performance | Heavy deps/layout anim/leaks | Lightest tier used, cleanup, no jank paths |
| Docs | Code dump | Usage + props + a11y/motion notes + agnostic spec |

## 9. Deliverable format

1. **Files**: complete code (`ComponentName.tsx`, optional `ComponentName.css` or demo file).
2. **Rationale**: 3–5 lines connecting the component to the brief and naming its signature
   detail + technique choice.
3. **Usage snippet** with realistic content.
4. **Props / variants / states** table (compact).
5. **Accessibility, reduced-motion, performance notes**.
6. **Stack-agnostic spec + vanilla recipe** (structure, behavior/state machine, motion params,
   CSS tokens, JS events/cleanup, acceptance checks) — required when the target stack isn't
   React or when the user asks for portability.
7. **Reusable prompt** (optional, from `assets/templates/component-prompt.md`) when the user
   wants to regenerate variants.
