---
name: awwwards-ux
description: "Reinvent interaction design for award-level websites: replace default forms, inputs, selectors, pricing tables, cards, navigation, filters and data displays with bold original interaction models that keep the job-to-be-done and accessibility; write explicit UX contracts for chrome and control behaviour as specs, not component code. Use when a page works but feels conventional at the UX level, when a contact flow, pricing, onboarding, booking, checkout, catalog, navigation, footer or data display needs a braver interaction model; también «replantea este formulario», «rediseña el checkout», «haz más original la reserva», «cambia la experiencia de precios u onboarding», «interacción más original». Do NOT use for scoring (awwwards-audit), full-site art direction (awwwards-taste), or component code and motion (awwwards-components/awwwards-motion)."
license: MIT
compatibility: "No tool dependency: works as a spec-only skill. Optional headless Chrome/Playwright for capturing state strips or running the adversarial checklist; degrade to manual evidence and say what was not verified."
metadata:
  author: gssr-toolbelt
  version: "1.4.5"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards UX — Interaction Model Reinvention

Most redesigns are reskins: the form stays four labeled boxes, pricing stays three cards, the
catalog stays a card grid with a filter sidebar. Award-level UX keeps the **job-to-be-done and
semantics** and dares to replace the **interaction model**. A contact section can become a
one-question-at-a-time dialogue, a visual brief builder, or a link/asset intake board. Cards
and bento can become an editorial index with live previews, a filmstrip, a map, or a stacked
deck. Pricing can become a configurator with a live estimate.

Your job: notice the default pattern, find the bold mechanism that fits the brand and the job,
and specify it so it is **more memorable and no less usable**.

## Route

- **Use this skill** when a page or screen works but its interaction model feels conventional:
  forms, inputs, selectors, pricing, booking/checkout, onboarding, navigation, filters, data
  displays and chrome UX contracts — or to redesign/review one specific flow before building.
- **Out of scope:** site-wide scoring (`awwwards-audit`), whole-site direction and comps
  (`awwwards-taste`), page-level scroll choreography (`awwwards-motion`), WebGL scenes
  (`awwwards-webgl`), static 3D renders (`awwwards-3d`), and purely visual styling of existing
  controls without a flow or spec (`awwwards-components`). Each sibling owns a different layer,
  so routing there keeps a restyle from being dressed up as reinvention; hand the finished
  interaction spec to `awwwards-components` to build.
- **A bounded micro-change to existing code is not this skill.** <!-- rule:ux-micro-change --> One
  button colour, rounding cards, a border radius, a copy typo or renaming a variable changes no
  interaction model, so a full teardown or L2/L3 concept would be wasted work. Reply briefly in
  the user's language that `awwwards-ux` is not needed because the interaction model does not
  change. Name what a real interaction redesign would use (`awwwards-ux`) and
  `awwwards-components` for a component restyle, or the normal build/refactor. Run no teardown,
  concepts, L2/L3 interaction concept or interaction spec. Only make the requested edit directly
  when the user explicitly asked for the change itself; touch nothing else (markup, copy, states,
  script) and report what you checked: label contrast on a colour change, and hover/form/layout
  unaffected. Copy this reply pattern, in the user's language: «**`awwwards-ux` no hace falta aquí** porque el modelo de interacción no cambia. [Cambios hechos y elemento tomado.] Contraste
  de etiqueta [ratio]: [pasa/no pasa]; hover, formulario y layout no se ven afectados. Un real
  interaction redesign (un rediseño real de la interacción) usaría `awwwards-ux`; un restyle de
  componente usaría `awwwards-components`.» Otherwise route and/or ask; if several elements could
  be the target, name which one you took or ask, since guessing the wrong target would edit the
  wrong control.

## Non-negotiables

1. **Same job, bolder mechanism.** The user still accomplishes the task with all required data
   and no traps; boldness drops no needed fields, steps, or legal disclosures because the job,
   not the novelty, is the contract.
2. **Visible affordance + progress.** A first-time visitor can see it is interactive, what to
   do, and where they are before hovering or guessing; custom controls need *more* cues since
   they lack native affordance.
3. **Reversible and recoverable.** Undo, back, edit, and recover without losing work, so that a
   wrong tap stays recoverable rather than becoming a dead end.
4. **Semantic DOM + keyboard + screen reader parity.** Non-standard inputs have a direct-input
   alternative; drag/gestures have single-pointer/keyboard alternatives; focus is visible and
   managed, since a bold control that only a pointer can use excludes users. <!-- rule:ux-gesture-fallbacks -->
5. **Mobile + reduced motion parity.** Every hover/drag idea has a touch path; every motion idea
   has a reduced-motion substitution; essential flows work without JS, because the metaphor
   cannot be limited to a desktop with motion enabled.
6. **Brand fit and risk awareness.** Match boldness to the brand/context and keep a conventional
   path reachable for high-stakes steps, since trust-critical actions benefit from predictability.
7. **Real content and real copy.** Use specific labels, hints, errors, and success states — no
   lorem ipsum, no fake proof, because generic copy hides broken flows and invented proof
   misleads users.

## Workflow

### 1. Teardown (it comes first)

Inspect the real page/screens/code at desktop and mobile, since judging a flow only from code or
a desktop screenshot hides mobile friction. Map each flow with `assets/templates/ux-teardown.md`:
step → user job → current default pattern → friction → evidence. Inventory the data the system
needs and the content that has to survive; list what already works and should be kept, so a
redesign does not discard solved problems. Score conventionality 0–4 per surface and pick the
1–2 surfaces with highest leverage (usually the signature flow plus the most template-like
section), because spreading effort thin dilutes the boldest moment.

If the request arrives with a direction card or beat sheet, obey its tokens and exclusions; if it
conflicts with usability, name the conflict and adjust the spec, since usability constraints
outrank palette or motion preferences.

### 2. Choose the ambition level

- **L1 · Restyle** — same control, authored layout/states. Fine for utilitarian or trust-critical
  steps inside a bold page, because the job already works and familiarity reduces risk.
- **L2 · Interaction-model change** — different mechanism, same job, full fallback. The default
  target for signature flows because it changes how the task feels without changing what it asks.
- **L3 · New metaphor / ritual** — a novel world (spatial canvas, physical metaphor,
  conversational agent, generative toy). At most one per page/site, only where brand and audience
  support it, since a second invented world competes for attention.

**Boldness budget:** the number of L2+ moments follows the boldness level (`awwwards-taste`: sober
one, expressive two or three, extreme as many as the journey carries). Keep navigation targets,
payment, confirmation, auth, and error recovery conventional so the bold moments feel intentional,
not exhausting. One polished signature interaction beats five half-working gimmicks.

### 3. Diverge: three concepts per target flow

Use a **different tactic** for each concept (see `references/reinvention-framework.md`): exchange
the control, the flow, the container, the metaphor, the medium, the choreography,
compress/anticipate, add character, ritualize. Describe each concept by its **mechanic**, not
adjectives — "one-question-at-a-time brief that builds a live summary document", not "a minimal
modern form" — because adjectives cannot be evaluated or built. Evaluate fit, job coverage,
discoverability, build cost, a11y risk, mobile behavior, and conversion risk; recommend one.

Aim at *original for this brand*, not novelty for its own sake, since novelty without brand fit
reads as a template too. Pull tactics from the domain atlases below and adapt them; avoid pasting
a pattern that contradicts the direction.

**Anti-gimmick gate (before spec):** load `references/anti-gimmick-ux.md` and run its
gimmick-vs-reinvention test on every surviving concept. Strip the styling — is a different
mechanism left, or just a techy skin over the default form? Is the metaphor derived from the
brand's real world, not developer aesthetics? Does the content demand it? If it is a costume
("scope console" = form with chips, chat wrapper over a 4-field form, fake command palette, HUD
labels with no data), discard it or rewrite the mechanism, because a costume collapses the first
time a user tries a real task. If the honest conventional form is better, ship it and put the
boldness into the visual/scroll world.

### 4. Spec before building

Fill `assets/templates/interaction-spec.md`: job, default → concept, anatomy, every state (idle,
hover, focus, active/drag, selected, disabled, loading, error, success, empty), inputs + keyboard
map + ARIA pattern + direct-input fallback, validation and error recovery, final microcopy
strings, motion tokens, mobile recomposition, reduced-motion/no-JS behavior, analytics (when
real), and acceptance criteria. Writing the spec first keeps a non-standard control testable and
prevents ambiguity from hiding in the build; no spec means no build for non-standard controls.

### 4b. Chrome UX contracts (for nav, menu, footer, tabs, carousels, forms)

When `design.md` / `awwwards-components` reimagines chrome as world objects, load
`references/chrome-ux-contracts.md` and write the concrete contract before build: anchor landing
offsets, hide-on-scroll exceptions, mobile overlay focus trap/return, footer crank/disclosure,
scroll-synced tab↔progress wiring, hidden-panel semantics, form error/receipt scroll/focus
behaviour. If a bold chrome idea cannot meet these contracts, simplify the mechanism rather than
dropping the usability rule, because an inaccessible world object breaks the whole page shell.

### 5. Build: semantic first, then enhance

1. Render the flow with native/semantic elements and real content; it works without JS, so the
   flow survives script failure and assistive tech sees standard semantics.
2. Add the custom interaction layer on top: pointer/touch first, then keyboard, then ARIA states;
   keep native inputs as fallback where a custom control maps to one (slider →
   `<input type="range">` fallback or numeric input; custom select → native select fallback or
   carefully implemented combobox; visual builder → hidden real form fields), since native
   controls already carry keyboard and screen-reader behaviour.
3. Style with the project's tokens so the custom control feels like the same site, not a widget
   dropped in, which keeps the boldness integrated with the brand.
4. Add motion from tokens; honor `prefers-reduced-motion`; block neither input nor scrolling,
   because motion that delays interaction makes every task feel broken.
5. Validate: error summary, inline messages, announced status, persistent success state, so users
   learn what went wrong and what happens next.

### 6. Test script (run before delivery; state what couldn't be tested)

- **Keyboard-only**: complete the flow, no traps, focus stays visible and unobscured, since a
  lost or hidden focus strand is a dead end.
- **Screen reader reasoning**: name, role, value, state, error, and completion are announced via
  the chosen pattern; no unlabeled custom controls, since an unlabeled control is invisible to
  non-visual users.
- **Mobile 390×844**: one-thumb completion; no hover-only info; targets ≥ 24px (prefer 44px); no
  horizontal overflow or scroll traps, because a phone is where most flows are first tried.
- **Reduced motion**: no scrub/autoplay/parallax; content and state changes remain clear, so the
  flow works with motion disabled.
- **Failure path**: network or validation error preserves entered data and offers recovery;
  loading state explains what is happening; success confirms what happens next, since uncertainty
  at failure is what makes users abandon.
- **Five-second first-timer**: can they tell what to do here? If not, add affordance/copy or
  simplify the metaphor, because discoverability is part of the mechanism.

## Quick tactic reference

| Tactic | Default → bolder move |
| --- | --- |
| Exchange the control | Text input → slider/dial/stepper/tiles/swatch/moodboard/visual scale |
| Exchange the flow | Long form → one-question-at-a-time dialogue, progressive reveal, live artifact |
| Exchange the container | Cards/bento → editorial index with previews, filmstrip, map, timeline, ledger, deck |
| Exchange the metaphor | Calendar → availability river; pricing table → configurator; filters → visual shelf |
| Exchange the medium | Typing → tap, drag, upload, select a photo, pick on a map; article → scrubbed story |
| Exchange the choreography | Modal → inline morph; submit-then-wait → live preview; error-on-submit → inline coaching |
| Compress & anticipate | Smart defaults, paste-to-parse, natural-language brief → structured draft, remember choices |
| Add character | Specific voice, tactile feedback, living preview, memorable completion — within brand |
| Ritualize (carefully) | Progress as journey map, collecting/arranging, discovery reveals — only if brand admits games |

## Domain atlases

Load the reference for the surface you are reinventing:

- `references/reinvention-framework.md` — tactics, ambition ladder, fit matrix, workflow,
  anti-patterns of fake boldness.
- `references/forms-and-inputs.md` — contact/lead capture, waitlist, text/email/message inputs,
  validation, file/media upload, onboarding, login/signup.
- `references/selection-and-pickers.md` — dropdowns, radios, multi-select, tags, rating, quantity,
  date/time, ranges, color, sizing, verification codes.
- `references/commerce-and-booking.md` — pricing, plan comparison, cart, checkout, payment,
  booking, reservations, seat/ticket pickers, product configurators.
- `references/navigation-and-discovery.md` — desktop/mobile navigation, footer, search, command
  palette, filters, faceted navigation, catalog browsing, galleries.
- `references/content-and-data-display.md` — cards/bento vs alternatives, tables, dashboards,
  stats, timelines, testimonials, logo walls, FAQ, case studies, hero/editorial scrollytelling,
  settings and preferences.
- `references/feedback-states-and-copy.md` — loading, empty, error, success, progress,
  notifications, consent, plus microcopy patterns for bold interactions.
- `references/accessibility-contracts.md` — ARIA/APG mappings, keyboard maps, fallbacks, reduced
  motion, touch, testing, and when native is the right answer.
- `references/anti-gimmick-ux.md` — costume vs. reinvention test, world-derived interaction,
  content-first rule, frontier UX bar, and when to ship the calmer honest interaction.
- `references/chrome-ux-contracts.md` — masthead active/anchor/hide rules, mobile programme
  overlay focus trap, footer playbill crank/disclosure, scroll-synced tablists/carousels,
  ticket-form errors/receipts, and the chrome state test matrix.
- `references/corpus-flow-patterns.md` — one-stage assembly/ordering flow (guards, corrective
  toasts, undo, painted overlay, receipt/checkout), live-scene dashboard controls and instrument
  a11y gaps from the prompt corpus.
- `references/state-workbench-and-stress.md` — state workbench (`?__state=` dev route), cue-gated
  adversarial stress harness, `Scenario / Observed / Owner` reporting, one-axis variant
  discipline (`Right when / Costs`), and UI/a11y edge cases (IME, chips, live regions, hit areas,
  toasts, reduced-motion JS gate).

## Working inside a larger build

- If `awwwards-taste` is available, it owns the direction card, type/color tokens, beat sheet, and
  final quality gates; you own the interaction model for the flows assigned to you.
- If `awwwards-components` is available, hand it the interaction spec to generate the bespoke
  component; if `awwwards-motion` or `awwwards-webgl` is available, involve it when the
  interaction depends on choreography or 3D.
- If siblings are unavailable, handle the interaction build yourself with the guidance here and
  state which integration steps remain, so the handoff stays honest about gaps.

## On failure

| Failure | Action |
| --- | --- |
| Flow/job or required data is unclear | Ask in one message for the missing facts; inventing fields, prices, legal steps or proof is refused because it breaks the job contract. |
| A bold concept breaks usability, keyboard or AT access | Ship the calmer L1/default interaction that preserves the job; record what was rejected and why, since a documented trade-off guides the next pass. |
| A custom widget cannot be made accessible in scope | Provide a native/direct-input fallback reachable by keyboard and touch, and document the limit, because partial access still beats an inaccessible widget. |
| No browser to verify states | State which states were verified by reasoning only and include the state workbench test steps, so the gap is visible. |
| The request is only a visual restyle | Say the interaction model does not need reinvention; hand back to `awwwards-components`/build rather than forcing an L2/L3 concept, because a restyle changes appearance, not the mechanism. |

## Deliverables

- **Teardown** (for redesigns/audits) and **3 concepts** for at least one target flow when
  exploring, with a recommendation.
- **Interaction spec** per chosen concept: anatomy, states, inputs, keyboard/SR semantics, errors,
  microcopy, motion, mobile, reduced motion, acceptance criteria.
- **Implementation** (when building): semantic-first code, tokens, states, fallbacks, cleanup.
- **Handoff**: what changed vs default, how to test it, known trade-offs, and the conventional
  fallback path if one exists.

## Quality gate

- [ ] Job and required data preserved; no dark pattern, forced action, or hidden essential step.
- [ ] Visible affordance, hint, and progress; not hover-only; label names the value.
- [ ] Three concepts considered for the signature flow (or explicit reason not to).
- [ ] L2+ moments match the boldness level; critical steps stay predictable.
- [ ] Keyboard, screen reader semantics, direct-input fallback, error recovery verified; for
      custom controls a state workbench covers idle/hover/focus/active/selected/disabled/
      loading/error/success/empty/partial states with product-shaped fixtures, and an adversarial
      stress pass records `Scenario / Observed / Owner` + what was not tested.
- [ ] One-axis variants (when comparing directions) state the axis, same content/viewport,
      `Right when / Costs`, disclosed widths, and the chosen decision is recorded in the ledger.
- [ ] Mobile, reduced motion, and no-JS paths designed; targets and contrast pass.
- [ ] Microcopy specific (labels, hints, errors with recovery, success, empty states).
- [ ] Anti-gimmick gate passed (`references/anti-gimmick-ux.md`): strip test and content test
      pass; interaction comes from the brand's real world, not a terminal/HUD/console costume;
      frontier UX bar met (≥ 9/12, no zero) — otherwise the calmer honest interaction shipped.
- [ ] Chrome UX contracts met (if chrome is reimagined): anchors land below masthead, mobile
      overlay traps/restores focus, tabs/arrows/scroll stay in sync with ARIA tablist on divs,
      form errors focus first invalid and receipt scrolls inside viewport, footer crank and
      disclosures work by keyboard/touch; verified in the state test matrix.
- [ ] The result feels like this brand's interaction, not a renamed library toy.
