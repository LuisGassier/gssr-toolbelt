# State Workbench, Adversarial Stress and One-Axis Variants (v1.3)

Powerful custom interactions fail on the states designers didn't render: wrong data, long
labels, drag cancellation, keyboard-only, slow/failed requests, touch. This file adds three
lightweight, repeatable testing rituals that sit alongside `awwwards-ux` specs — they produce
evidence, not opinions.

## 1. State workbench for custom controls

For any custom form/picker/carousel/tabs/dial/drawer with non-trivial states, build a small
**state workbench** (a dev-only route/page or `?__state=` switcher) before shipping:

- **States come from the spec/code, not imagination.** List every state in the interaction spec
  (`idle, hover, focus-visible, active/pressed/drag, selected, disabled, loading, error,
  success, empty, partial, read-only, reduced-motion`). Workbench renders the real component
  untouched (same component code, not a simplified copy) in each state via URL hook, e.g.
  `/workbench?state=error-empty` or `?__state=step-2`.
- **Product-shaped fixtures.** Use realistic Spanish/English labels, long names, long emails,
  multi-line notes, unusual numbers, unicode/emoji, 0/1/max items — not "foo/bar".
- **No cross-product explosion.** One control/flow at a time; don't build N×M combinations.
  Use URL `__state` + fixed product-shaped fixtures; keep chrome design-system-neutral so the
  state, not the workbench shell, is judged.
- **Keyboard matrix per state:** Tab order, Enter/Space activation, Escape cancel/close, arrow
  keys, Home/End, typeahead where relevant, focus return, focus not obscured by sticky chrome.
- **Visual check:** screenshot each state at 1440×900 and 390×844; verify disabled vs read-only
  affordance, error near the error field, loading doesn't shift layout, success persists.
- **Never gate correctness on `transitionend`:** state must be applied immediately and CSS
  transition is only visual. Cancellation must restore prior state.

Minimum workbench coverage for common controls: text input with validation (empty/invalid/
valid/disabled), multi-select/chips, select/combobox, date/range, drag/reorder (drag cancel/
keyboard alternative), tabs/carousel (first/middle/last, keyboard, hidden panel semantics),
menu/overlay (open/close/Escape/outside), async submit (idle/loading/error/success/timeout).

## 2. Adversarial stress / break harness

Goal: try to break the UI/flow on purpose, look once, and report only what actually breaks.

1. **Set up a scratch route** (or isolated story/branch) where the real component renders
   untouched with **cue-gated axes** — e.g. URL params or a small control strip for
   `dataMode=empty|long|error`, locale/length, viewport, input method. Don't duplicate the
   component to support the tests.
2. **Axes that matter:** content extremes (0 / 1 / huge / long unbroken strings / non-Latin /
   emoji), permission/role states, network (slow, error, offline, retry, duplicate submit),
   device (390px touch, keyboard-only, 200% zoom text-only), reduced motion, and for showcases:
   no-JS, blocked WebGL, Save-Data.
3. **Look once per scenario, mark real breaks:** overflow, clipped labels, inaccessible actions,
   focus lost, unrecoverable error, conflicting copy, wrong selected state, scroll trap, layout
   shift, performance stall. Don't fix in the same look; record.
4. **Report table:** `Scenario / Observed / Severity / Owner / Status`. Every scenario gets a
   row; "survived" is valid. Include what was **not tested** (browser/device/SR) and predicted
   failure must be labelled lead, never a finding without repro.
5. **Fix loop:** fix P0/P1, re-run the same scenario with before/after screenshots; keep the
   workbench out of production or behind a dev flag; leave an overflow/keyboard regression check
   only if it can run reliably in CI.

Stress axes examples for showcase landings (see `awwwards-audit/references/08-executable-evidence-and-deslop.md`):
scroll reversal mid-pin, fast fling through film, resize while pinned, anchor click from each
nav item, reduced-motion toggle, no-JS, WebGL blocked, Save-Data, 200% zoom, focus on every
control; for forms: duplicate submit, network failure, validation error then edit, stale receipt.

## 3. One-axis variants (direction comparison without mud)

When comparing interaction/visual options (e.g. ticket form vs conversational brief; playbill
tabs vs rail), vary **one axis at a time**:

- **State the axis:** e.g. "Axis: chrome navigation metaphor (tabs vs rail vs dial)".
- **Same content, same viewport, same fixture**; produce N variants with clear direction names
  (not "A/B").
- **`Right when / Costs` per variant** before picking a favourite; include implementation/
  accessibility/conversion risk.
- **Judge at disclosed widths** (1440×900 and 390×844); note where a variant only works on one.
- **Pick and record the decision** in `design.md`/`system.md` ledger (Decision | Rationale |
  Date). Other variants become documented rejected options, not hidden debt.

## 4. UI/a11y edge-case checklist (quick)

- IME-safe Enter: ignore submit during composition; don't submit on `compositionend`.
- Inputs font-size ≥16px on mobile; labels persist; errors tie via `aria-describedby` +
  `aria-invalid`; first invalid gets focus; input is kept; never block paste.
- Arrays of chips/tags wrap before shrinking labels; long tokens (`overflow-wrap: anywhere`,
  `min-inline-size: 0`; no `break-all` on prose); `+n` controls operable.
- Live regions: `role=status` with full phrase, `aria-atomic=true`; focus moved to receipt/status
  only after user submit, not on page load.
- Hit areas: ≥24×24 CSS px web minimum, prefer ≥44–48px for primary chrome/touch; hover styles
  only in `@media (hover:hover) and (pointer:fine)`; focus-visible ring token everywhere.
- Toasts/status: ≥5s or persistent, pause on hover/focus, dismissible; destructive actions not
  styled as success green; disabled controls explained.
- `prefers-reduced-motion` checked in JS (MotionConfig/useReducedMotion) not only CSS; animations
  never required for state or correctness.
