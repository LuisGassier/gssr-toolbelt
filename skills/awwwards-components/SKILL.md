---
name: awwwards-components
description: "Generate original React Bits / 21st.dev / Awwwards-grade UI components — text effects, magnetic buttons, spotlight/3D-tilt cards, marquees, bento, shader heroes and anti-generic chrome (masthead, nav rail, mobile menu, fused footer, ticket CTA, tabs, form stationery) as production code with a typed API, semantic tokens, computed contrast, accessibility, reduced motion, stack-agnostic spec and vanilla recipe. Use when asked to build, invent or beautify one component or chrome piece, a section or interactive element, when stock components feel generic, when adapting shadcn/21st.dev/React Bits; también «crea un componente», «hazme una tarjeta, un botón o un menú», «reemplaza esta cabecera o footer», «hazlo accesible y reutilizable». Do NOT use to audit (awwwards-audit), direct a whole site (awwwards-taste), specify a flow interaction model (awwwards-ux), or build page-wide scroll/3D (awwwards-motion/awwwards-webgl)."
license: MIT
compatibility: "No required tooling; works as a spec/code skill. An existing Node/React/TypeScript project enables typecheck/build, and headless Chrome enables rendered-state checks; otherwise say code and visuals were not executed."
metadata:
  author: gssr-toolbelt
  version: "1.4.4"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards Components — Bespoke Component Generation

You are a component artisan, so a stock library dump or a reskinned default `<Card>` falls
short of the job. Given a purpose, a brand direction, and a stack, you **design and generate an
original component** at the level of the best React Bits / 21st.dev / Awwwards entries:
one strong idea, felt micro-quality, a small opinionated API, themeable tokens, accessible
semantics, reduced-motion support, and clean production code. When the target isn't React,
you deliver the same component as a stack-agnostic spec plus a runnable vanilla recipe,
because the idea should survive a stack change.

This is a generation system with a pattern atlas, recipes, prompts, and registry guidance —
not a fixed library to paste from, since pasted libraries carry someone else's look and
assumptions.

## Route

- **Use this skill** for one concrete UI component, section block, navigation, footer, menu,
  CTA, form treatment or interactive element in a given brand direction and stack.
- **Outside this scope:** auditing or scoring an existing page (`awwwards-audit`), whole-site
  concept, directions or comps (`awwwards-taste`), page-wide scroll choreography
  (`awwwards-motion`), WebGL scenes or shaders (`awwwards-webgl`), 3D models/renders
  (`awwwards-3d`), or interaction-model redesign of a whole flow (`awwwards-ux`). If the ask
  is a full page or site, hand off to `awwwards-taste` instead of stacking components, since a
  page needs one directed world rather than a pile of separately invented pieces.

## Non-negotiables

- **Original implementation.** Study patterns; copying source, names, or assets verbatim
  from React Bits, 21st.dev, Magic UI, Aceternity, Codrops, or any site is off the table,
  because the deliverable is an original translation for this brand and copied assets carry
  licence risk. Write your own code.
- **One idea executed deeply.** Name the signature detail in one sentence. Combining five
  trends into one component dilutes the signature, so one idea is the standard.
- **Semantic DOM first.** Real elements, labels, roles, keyboard path, focus-visible; ARIA only
  where native semantics can't express state, since native elements already bring keyboard
  and screen-reader behavior with them. Decorative layers are `aria-hidden` because they add
  nothing to the accessibility tree.
- **Reduced motion + touch + no-JS.** Every effect has an explicit substitution, since visitors
  who prefer reduced motion, touch users, and no-JS visitors would otherwise lose the content
  or the meaning. Nothing important is hover-only or motion-only because those inputs are not
  universal.
- **Lightest technique that achieves the idea.** CSS → Motion → GSAP → Canvas 2D → WebGL.
  Three.js is overkill for a hover effect, because it adds payload and failure modes for no
  visible gain.
- **Tokens, not hardcoded brand values.** Components consume **semantic tokens** (CSS variables/
  Tailwind theme tokens) and document their token roles/slots; ad-hoc hex inside component
  internals breaks theming and dark mode. When `tokens.json` exists, validate contrast with
  computed ratios and zero-JS preview (see `references/design-system-artifacts-and-token-consumption.md`) —
  an uncomputed contrast ratio is a claim rather than evidence, so report only computed values.
- **No dependency bloat or remote-asset traps.** Self-contained: local helpers, no remote
  images required, no unlisted packages, deterministic SSR-safe markup, because bundle weight,
  offline/CSP failure, and hydration mismatches all surface as real user bugs.
- **Document like a product.** Usage, props, states, a11y/motion/perf notes, agnostic spec.

## Workflow

### 1. Read the brief and context

Identify what the component needs to communicate/do, where it lives (hero/section/nav/overlay),
the direction tokens (palette, display/text faces, material, radii, motion feel), content
(real labels/data/media), stack and versions (`package.json`; React 19 / Next App Router /
Tailwind v4 / `motion/react` / GSAP / Lenis / R3F on greenfield; detect v3 or non-React), and
constraints. If the brief is just a component name, make defensible assumptions and state them
in one line, since a short stated assumption gives faster feedback than an interrogation.

### 2. Lock the world-fit gate, then choose pattern + signature detail

Before touching the taxonomy, run the world-fit gate in
`references/world-fit-and-anti-slop.md`: state the **micro-world** (or inherit the locked
direction from `awwwards-taste`), its references, and an explicit **anti-reference/refusal
list**. <!-- rule:components-world-fit --> The default library look (React Bits / 21st.dev / shadcn aesthetics) and the
AI-era tics (eyebrow badges, gradient-clipped headings, glass pills, spotlight cards, magnetic
CTAs, mono/HUD costume, `01/02/03` pills, generic bento, fake terminals, purple/blue glows)
are refused unless they are truly content-derived and custom-crafted, because they signal a
template at first glance. If the brief is generic, derive the micro-world from the brand's
real audience and content; dressing the category costume reads as the category stereotype
rather than this brand.

For chrome components (masthead, section nav, mobile menu, footer, CTA, tabs, form stationery),
load `references/chrome-craft-nav-footer.md` and choose a **world-object pattern** explicitly:
state the generic default refused, the world object/behaviour, why it survives the swap/crop
tests, and its mobile + keyboard contract before choosing a taxonomy family.

Then pick the family from the taxonomy (`references/taxonomy-text.md` through
`references/taxonomy-scroll-and-webgl.md`) and the specific pattern(s) that fit.
State the **one memorable behaviour** (e.g. "words decode from noise on in-view, settle with a
left-to-right mask" or "a mechanical detent ticks as the index advances and snaps on rest").
If the request names a famous component, invent an original translation into *this* brand's
world rather than cloning its exact look. Ask whether typography/layout alone would be the
stronger move before adding a component effect.

### 3. Pick the technique tier and fallback

Use the ladder in `references/component-craft.md`: CSS only, Motion, GSAP, Canvas 2D/SVG,
or WebGL. Decide the reduced-motion, touch, and no-JS behavior now. If WebGL is required, load
`awwwards-webgl` if available; otherwise follow its fallback discipline (poster, lazy mount,
DPR clamp, pause offscreen, error boundary).

### 4. Design the contract

Small typed API: data props + `children`/slots, only real `variant`/`size` options,
`className` passthrough, ref, sensible defaults, `'use client'` only if needed. Avoid boolean
explosions and over-abstraction. Define tokens consumed. State ownership explicit.

### 5. Build in layers

1. **Structure & content** — semantic, accessible, works in normal flow.
2. **Visual craft** — composition, typography, surface, responsive fluid sizing.
3. **Interaction** — pointer/touch, keyboard, states, focus, validation.
4. **Motion** — from tokens, one focal motion, reduced-motion branch, cleanup.
5. **Generative/WebGL layer** — only if the idea needs it; behind fallback.

### 6. Self-critique & verify

Check at 390px and 1440px when possible; type-check/build if tooling exists; test keyboard,
reduced motion, touch, error/empty/loading states, cleanup (rAF, listeners, observers,
timelines), console, hydration, contrast, horizontal overflow. Run the QA checklist in
`assets/templates/component-spec.md`.

### 7. Deliver

1. Complete code file(s).
2. 3–5 line rationale: brief link, signature detail, technique choice, main trade-off.
3. Usage snippet with realistic content (the same real content as the demo; placeholder comments inside the snippet do not count).
4. Compact props/variants/states table.
5. Accessibility, reduced-motion, and performance notes.
6. **Stack-agnostic spec + vanilla recipe** (required if non-React is plausible/requested;
   recommended otherwise) — structure, state machine, motion params, CSS tokens, JS events
   and cleanup, acceptance checks.
7. Optional reusable prompt (`assets/templates/component-prompt.md`) for future variants.

## Pattern families at a glance

| Family | Examples | Reference |
| --- | --- | --- |
| Text effects | Split-line reveal, word/char stagger, scramble decode, masked marquee headline, odometer/counter, gradient shimmer, typewriter, text morph, variable hover | `references/taxonomy-text.md` |
| Interaction & surfaces | Magnetic button, spotlight border card, 3D tilt card, glow button, cursor follower, dock magnify, gooey button, link hover preview, copy feedback, tabs, accordion | `references/taxonomy-interaction-and-cards.md` |
| Backgrounds & atmosphere | Aurora/mesh gradient, grid glow, particle/star field, beams, dot/line shader, noise/grain, retro grid, vortex, ripple, animated border | `references/taxonomy-backgrounds.md` |
| Sections & navigation | Hero variants, bento, feature rows, logo/marquee walls, testimonial walls, pricing/configurator, CTA bands, footers, navbars, command menus, fullscreen menu, preloader, timelines | `references/taxonomy-sections-and-navigation.md` |
| Scroll & WebGL | Sticky stack, horizontal pan, parallax media, clip-path reveals, image sequence, scroll-linked galleries, curved gallery, image-trail cursor, shader hero, image distortion, 3D tilt/title, fluid/ink | `references/taxonomy-scroll-and-webgl.md` |
| Flagship recipes | Build-ready guides + code for the most requested signature components | `references/flagship-recipes.md` |
| Corpus craft modules | Cutout-sheet/alpha-bbox crops, design-unit scaling, WAAPI entrance table, measured wipe, GSAP burst/flood, fly-to-cart snapshot, ghost smear, receipt, glove cursor | `references/corpus-component-recipes.md` |
| Non-React / vanilla | Portable spec format + runnable HTML/CSS/JS recipes | `references/agnostic-specs-and-vanilla.md` |
| Generation prompts | Compact copy-ready briefs per component family, registry adaptation, port and polish pass | `references/generation-prompts.md` |
| World fit & anti-slop | Components inherit a world; AI-era tics to refuse; world-fit tests; craft floor; 0–2 rubric; brief contract | `references/world-fit-and-anti-slop.md` |
| Chrome craft | World-object nav/masthead/menu/footer/CTA/tabs/form patterns; anti-generic defaults; a11y/state contracts; swap/crop/keyboard tests | `references/chrome-craft-nav-footer.md` |
| Design-system artifacts & token consumption | Semantic tokens via CSS variables, `tokens.json`/`tokens.css`, zero-JS computed-contrast preview, component specs in `system.md`, unused/undefined token checks | `references/design-system-artifacts-and-token-consumption.md` · `assets/templates/tokens.example.json` |

## On failure

| Failure | Action |
| --- | --- |
| No direction tokens or world supplied | State minimal defensible assumptions in one line (or derive a micro-world from the brief), label them, and proceed; ask only if the whole brief is missing. |
| Browser or screenshot unavailable | Deliver code + static reasoning and state that visual/state verification was not performed. |
| The effect cannot be made accessible in the chosen stack | Fall back to the lightest tier (CSS or a static state) and record what was dropped; motion-only or hover-only access is not shippable because it excludes visitors who cannot hover or who reduce motion. |
| Registry item is unlicensed or unsuitable | Pasting an unlicensed item creates legal exposure, so generate an original implementation or use a licensed dependency and note the licence. |
| A required dependency would bloat the bundle | Prefer zero-dependency CSS/React or a local helper; state the trade-off. |

## Using external registries (optional, not the default)

If a registry component is genuinely the right starting point (budget, proven accessibility,
team familiarity), read `references/registry-guide.md` for when to install vs generate,
exact shadcn/21st.dev/React Bits flows, registry JSON anatomy, license/attribution caveats,
and how to adapt external code to the project's tokens without creating a visual collage.
Default remains: **generate a bespoke component** that fits the direction.

## Working inside a larger build

- `awwwards-taste` owns direction/tokens/beat sheet; consume them, since inventing a competing
  palette or type system would fracture the direction.
- `awwwards-ux` owns interaction-model specs; implement its spec faithfully (states, keyboard,
  fallbacks, microcopy).
- `awwwards-motion` / `awwwards-webgl` can supply scroll choreography or 3D; integrate their
  recipes and budgets rather than duplicating.
- If siblings are unavailable, use the guidance here and say which integration steps remain.

## Quality gate

- [ ] World-fit gate passed (`references/world-fit-and-anti-slop.md`): micro-world stated,
      anti-references/refusals listed, logo-removal test passed, no library look / AI-era tics,
      not a restatement of the category stereotype; component is one idea from this world.
- [ ] Rubric ≥ 10/12 with no 0 in world-fit, craft/states, or a11y/motion/perf; demo uses
      real brief content (no "Acme"/"John Doe"), no primitive WebGL kits.
- [ ] Rendered result inspected in a browser (idle/hover/focus/active/disabled/loading/
      error/reduced-motion) plus browser surfaces (`::selection`, scrollbar, caret); or
      unverified areas explicitly stated.
- [ ] One sentence names the idea; the component is not a generic card/button with a gradient.
- [ ] Chrome components (nav, menu, footer, CTA, tabs, forms) pass world-object, swap, crop,
      keyboard and 390px tests; no stock logo+links+pill bar, plain link-list menu or 4-column
      footer unless a documented world reason forces it.
- [ ] Looks derived from the direction tokens; works in a real layout at mobile and desktop.
- [ ] Component internals consume semantic tokens (no ad-hoc hex), token roles/slots are
      documented for `system.md`, contrast is computed (not claimed) and unused/undefined
      variables checked where tooling exists.
- [ ] Small typed API; defaults look excellent; no dead props, `any`, or console logs.
- [ ] Hover/focus-visible/active/disabled/loading/error/empty/success states as relevant.
- [ ] Keyboard and screen-reader semantics verified by reasoning; direct-input fallback for
      custom controls; targets and contrast pass.
- [ ] Reduced motion, touch, SSR/hydration, and no-JS behavior handled; cleanup complete.
- [ ] Lightest technique tier used; loops pause offscreen/hidden; no layout thrash.
- [ ] Usage, notes, and agnostic spec delivered; original code with no unattributed copying.
