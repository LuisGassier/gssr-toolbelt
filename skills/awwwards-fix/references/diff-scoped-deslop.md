# Diff-Scoped Deslop, Exemptions and Repair Discipline (v1.3)

## Contents

- 1. "What is NOT slop" — exemption filter (owned decisions)
- 2. Diff-scoped deslop & repair-never-redesign
- 3. Before/after evidence and honest statuses
- 4. Change-scoped regression review
- 5. Fix checklist additions (v1.3)

Use with `assets/templates/fix-report.md` and `references/fix-playbook.md`. The rules here
govern *how* a fix pass edits existing code: diff-scoped, repair-never-redesign, evidence-led.
Actual edits belong to `awwwards-fix`; read-only diagnosis and scoring remain in
`awwwards-audit`.

## 1. "What is NOT slop" — exemption filter (owned decisions)

Before editing, list what is **not** slop:

1. **Motivated boldness** — a deliberate, world-derived move (e.g. ticket-stub CTA, rotary
   scroll wheel, vivid accent) that passes swap/crop/content tests.
2. **Ratified decisions** — entries in `design.md`/`system.md` decision ledger; treat as owned
   unless they break accessibility, usability, or performance contracts.
3. **Outside the diff** — pre-existing style not introduced by the change; mention as context,
   don't block the change on it.
4. **Linter/system-owned** — values/patterns owned by tokens, framework primitives, or generated
   files; fix the source of truth instead of flagging every instance.
5. **Working conventional fallback** — native form/tab/footer index preserved for a11y/no-JS.

Tie-breaker: **if it is clearly documented and intentional, treat it as a decision** — don't
genericize someone's owned chrome because a default template would do it differently. If a
decision conflicts with a hard contract (contrast, focus, keyboard, mobile overflow, CWV),
record the conflict and fix the contract violation, not the world.

## 2. Diff-scoped deslop & repair-never-redesign

Use in a fix pass or focused polish pass — not as an excuse for a redesign.

1. **Squint / rendered first:** open the real page at desktop + mobile; note the focal point,
   hierarchy, rhythm, colour roles. Flat hierarchy / no focal point / every section identical
   can't be fixed by renaming classes.
2. **Scan the diff only:** list candidate tells with exact before strings, and arrows to the
   replacement in the same world, e.g.:
   - `eyebrow <p>CAP. 02</p>` → act heading as playbill/section rule with real content;
   - `border-radius: 999px; backdrop-filter: blur(...)` on content cards → world surface +
     solid contrast-safe backplate;
   - `transition: all .3s` → named transform/opacity properties with tokens;
   - `onClick` on a bare `<div>` → semantic `<button>` with states (slop **and** a bug).
3. **Exempt** the §1 list; if unsure, classify as decision, not slop.
4. **Repair, never redesign:** keep the direction, content job, and owned chrome. Banned fake
   remedies: adding more effects/glow/gradients to hide weak hierarchy, replacing a distinctive
   choice with a stock skeleton, "cleaning" a signature word/typography, genericizing copy,
   deleting working accessible fallbacks.
5. **Output table:** `Tell (evidence) | Replacement (in-world) | Status (Fixed / Left for you /
   Fixed, not verified) | Verification`. Note `design.md`/`system.md` updates if a decision
   changed.

If the cure would erase what makes the site distinctive, it is not the right cure. If the
requested scope is really "redesign everything", stop and route to `awwwards-taste`.

## 3. Before/after evidence and honest statuses

- **Baseline first:** capture the same viewport/state before editing (screenshots 1440×900,
  390×844, affected breakpoint/state; scanner output; build/tests). Record commands.
- **Tiers:** `Measured` (lab/axe/payload/Playwright), `Derived` (computed from source, e.g.
  contrast math, token usage), `Inferred` (judgment without rendering). Keep labels explicit
  and never promote `Inferred` to `Measured`.
- **Certain vs lead without a browser:** only treat a finding as certain from source/math when
  it is unambiguous (e.g. broken ARIA relationship, missing label, 404 asset, literal
  placeholder, misspelled token); mark the rest as leads.
- **Statuses after fixes:** `Fixed` (re-rendered/re-tested with evidence), `Left for you`
  (needs human/asset/decision), `Fixed, not verified` (could not run the check). No fourth
  status disguised as verified.
- **Before/after evidence:** capture the same viewport/state before and after; optionally
  outline the fixed element in green and any remaining issue in red in a copy (never alter the
  real UI), and record `(viewport, state, selector, evidence file)`.
- **Validate → revise → revalidate:** if a check fails, revise and re-run the same check;
  after two failed revise cycles revert that item or mark it honestly.
- **Broken vs awkward:** "not a finding" when it is an intentional, documented, accessible
  choice, a trivial stylistic preference, or a predicted failure without evidence. Don't turn
  taste into P0s.

## 4. Change-scoped regression review

- **Review the diff you made:** inspect the `-` side for removed signals (aria labels,
  focus-visible, reduced-motion branches, logical CSS props, `text-wrap`, `tabular-nums`,
  token references → literals); allow equivalent replacements only with evidence.
- **Expand blast radius one hop** for shared components/tokens (max 5 consumers, state
  omissions). Classify findings `Introduced / Regression / Pre-existing`; hold the change to
  its stated scope rather than demanding unrelated redesign.
- **Preserve contracts:** public APIs, URLs, analytics events, CMS fields and tests stay;
  accessibility fixes keep functionality (drag plus buttons, animation plus reduced variant).
- **Use what exists:** prefer native → accessible primitive → hand-rolled with full contract.
  Don't rip out a working component for a library swap.
- **Stress/adversarial checks:** use `awwwards-ux/references/10-state-workbench-and-stress.md`
  for cue-gated break tests, state workbench URL hooks and `Scenario / Observed / Owner` tables
  when that skill is installed. "Everything survived" is a valid report; a predicted failure is
  a lead, not a finding.
- **Variant review (one axis):** when comparing fixes, vary one axis at a time, name the axis,
  disclose judged width, list `Right when / Costs`, no favourite until reasons are written;
  judge on the same viewport and content.

## 5. Fix checklist additions (v1.3)

- [ ] "What is NOT slop" / ratified decisions written before editing; legitimate owned choices
      exempted, not genericized.
- [ ] Diff-scoped tell → replacement table for deslop items; every change maps to an in-scope
      finding; no drive-by refactors or formatting churn.
- [ ] Repair-never-redesign: world, content job, owned chrome and working fallbacks preserved.
- [ ] Before/after evidence for every `Fixed` item at the same viewport/state; scanner/tests/
      build re-run on touched paths; validate → revise → revalidate loop run.
- [ ] Statuses `Fixed` / `Left for you` / `Fixed, not verified` assigned from real checks;
      residual risk stated; out-of-scope items listed.
- [ ] Re-audit recomputes only affected dimensions with an honest score delta.
