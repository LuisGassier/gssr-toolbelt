# Interaction Spec Template

Write this before building a bold interaction, and include a compact version in the handoff
for every non-standard control. If a section cannot be filled honestly, the interaction is not
ready to build.

```markdown
# Interaction Spec — [Concept name]
**Flow / section:** [e.g. Contact / pricing / onboarding step 2]
**Job-to-be-done:** [What the user is actually trying to accomplish, in their words.]
**Success looks like:** [Observable user outcome + signal we can track.]
**Default pattern being replaced:** [e.g. 4-field contact form | 3-card pricing table |
filter sidebar] · **Ambition level:** [L1 restyle | L2 interaction model | L3 new metaphor]

## Concept
- **One-sentence mechanic:** [e.g. "A four-step conversation that turns the brief into a
  structured document as you answer."]
- **Why it beats the default here:** [Brand fit, clarity, time saved, memorability — concrete.]
- **Trade-offs / risks:** [Discovery, mobile friction, build cost, conversion risk.]
- **When NOT to use this:** [...]

## Anatomy & states
| Part | Content / behavior | Notes |
| --- | --- | --- |
| Entry / affordance | [How the user knows it is interactive before hovering] | Visible cue, label, cursor |
| Core control(s) | [What the user manipulates: slider, tiles, canvas, keys…] | One primary mechanism |
| Progress / context | [Step count, range, remaining effort, running summary] | Always visible where needed |
| Feedback | [Live preview, validation, selection state, micro-animation] | Immediate + non-color cue |
| Completion | [Success state, what happens next, confirmation copy] | Persistent, not just a toast |

List every state explicitly: **idle, hover, focus-visible, active/dragging, selected,
disabled, loading/submitting, error, success, empty**. Mark which are omitted and why.

## Inputs & alternatives (no single-modality traps)
- **Pointer/touch primary:** [drag / tap / scroll / hover; touch target sizes; drag threshold]
- **Keyboard path:** [Tab order, Arrow keys, Enter/Space, Escape, Home/End; shortcuts]
- **Direct input fallback:** [numeric/text/select alternative for slider/dial/canvas/gesture]
- **Screen reader semantics:** [Role/pattern: native input, radiogroup, listbox, combobox,
  slider, dialog, disclosure; accessible name; value text; `aria-live` announcements]
- **Reduced motion / low power:** [What changes — no scrub/autoplay; instant transitions]
- **No-JS / failed script:** [What still works: native form, static list, link fallback]
- **Mobile recomposition:** [What replaces hover/drag on small screens; sticky CTA]

## Validation & errors
- When validation runs (on blur, on step complete, live with debounce) and why.
- Error copy pattern: cause + recovery. Never color-only. Focus/announce error summary.
- How user recovers without losing entered data; autosave/draft behavior if long.

## Microcopy (final strings)
- Label / hint / placeholder (placeholder is not the label): [...]
- Primary action: [...] · Secondary / skip: [...]
- Progress: [...]
- Error examples: [...]
- Success: [...]
- Empty / zero state: [...]

## Motion
- Entry / feedback / transition choreography and tokens (duration, easing, stagger).
- What moves on keyboard use vs pointer; reduced-motion substitution.

## Accessibility contract (must pass)
- [ ] Visible label / accessible name; purpose clear without placeholder.
- [ ] Fully operable by keyboard; focus visible, never obscured; no keyboard traps.
- [ ] Correct semantics or APG pattern (`combobox`, `listbox`, `slider`, `radiogroup`,
      `dialog`, `switch`, `disclosure`); states exposed (`aria-expanded`, `aria-selected`,
      `aria-valuenow`, `aria-invalid`, `aria-describedby`).
- [ ] Drag/gesture actions have single-pointer or keyboard/input alternative (WCAG 2.5.7).
- [ ] Touch targets ≥ 24×24 CSS px minimum; ≥ 44×44 preferred with spacing.
- [ ] Color contrast AA; state not conveyed by color alone.
- [ ] Errors announced and described; status messages use `aria-live="polite"`.
- [ ] `prefers-reduced-motion` respected; content visible with JS disabled.
- [ ] Zoom 200% / reflow at 320px usable.

## Acceptance criteria
- [ ] [Given …, when …, then observable result]
- [ ] [Keyboard-only run-through completes the job]
- [ ] [Screen-reader run-through announces label, value, state, errors, completion]
- [ ] [Mobile run-through completes with one thumb; no hover dependency]
- [ ] [Reduced-motion run-through completes; no information lost]
- [ ] [Failure path: network error / validation error keeps data and offers recovery]

## Analytics (when real)
- Events: [start, step complete, fallback used, error, success] with useful properties.

## Build notes
- Components / primitives to reuse; tokens; recommended library or vanilla approach;
  performance constraints (avoid re-render per pointer move, rAF throttling).
```

## Choosing the ambition level

- **L1 · Restyle**: same control, better type/layout/states. Use when flow is high-stakes and
  conventions are the feature.
- **L2 · Interaction-model change** (default target for award-level UX): different mechanism,
  same job and clear affordance. Example: inputs → interactive tiles/slider/dial/conversation;
  cards → filmstrip/index/map; table → narrative ledger.
- **L3 · New metaphor / ritual**: a distinctive experience (spatial canvas, physical metaphor,
  multi-step ritual). Requires strongest affordances, fallbacks, and testing; at most one per
  page, usually brand/campaign/editorial contexts.
