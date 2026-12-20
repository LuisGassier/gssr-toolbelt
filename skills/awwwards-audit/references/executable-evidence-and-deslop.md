# Executable Evidence, Exemptions and Diff-Scoped Deslop (v1.3)

## Contents

- 1. Bundled scripts (audit path)
  - What the browser script measures
- 2. Evidence discipline (from viewport-audit practice)
- 3. "What is NOT slop" — exemption filter (owned decisions)
- 4. Fix handoff boundaries (edits belong to awwwards-fix)
- 5. Reviewing a change or variant
- 6. Audit checklist additions (v1.3)

Reference skills beat prose with **runnable evidence and explicit statuses**. This file covers
how to run the bundled audit scripts, record what was actually verified, treat documented
decisions as owned, and hand off fixes without turning them into a redesign.

## 1. Bundled scripts (audit path)

| Script | Job | Typical call |
| --- | --- | --- |
| `scripts/awwwards_scan.py` | Dependency-free static heuristic scan (source only; includes WebGL `webglcontextlost` lead, skips `raw/`) | `python3 scripts/awwwards_scan.py <project> --profile showcase --json scan.json --md scan.md` |
| `scripts/playwright_audit.js` | Live browser audit: desktop/mobile screenshots, scroll frames, axe states, overflow matrix, payload bytes, reduced/no-JS/blocked-WebGL, optional mobile-viewport states, reports JSON+MD | `node scripts/playwright_audit.js --url http://127.0.0.1:4173 --out qa/ --slug client --axe /path/axe.min.js --breakpoints 1024,768,860 [--mobile-states]` |
| `scripts/contact_sheet.py` | Labeled contact sheet + 50%-legibility sheet from screenshots | `python3 scripts/contact_sheet.py --dir qa/ --pattern "*.png" --out qa/contact.jpg --cols 4` |

Dependencies/limits: scanner is stdlib Python; Playwright script needs Node 18+, `playwright`
with Chrome channel (or `--channel chrome`), optional `axe-core/axe.min.js`; contact sheet needs
Pillow. If a dependency/browser is unavailable, run what you can and label the rest **not
verified** — never fabricate results.

### What the browser script measures

- desktop 1440×900 hero, N scroll-fraction frames, footer; mobile 390×844 hero + frames;
- axe (WCAG 2.0/2.1/2.2 A/AA + best-practice) at top, selected scroll fractions, footer, mobile
  top/footer, reduced-motion hero when `--axe` is supplied;
- horizontal overflow at each declared breakpoint `bp` AND `bp−1px`, plus 360/390/430/560/768/
  860/861/1024/1280/1440/1920 (fresh page per width);
- unique transferred bytes (`transferSize || encodedBodySize`) initial vs after scroll pass,
  by initiator, top files, scripts list, frame-image counts, scroll height;
- console errors / pageerrors / failed requests per mode;
- reduced-motion (`reducedMotion: reduce`), JS-off context, blocked Three.js (`**/three*.js`
  abort) fallback state (desktop viewport by default; add `--mobile-states` to also capture
  all three states at 390×844 as `state-*-mobile-hero.png` and record them in JSON
  `mobileStates` + Markdown).

The script does **not** know product-specific interactions (menu, tabs, forms, dials). Those
remain manual checks listed in `audit-report.md` / handoff — the fix handoff carries the status
placeholders **`Fixed / Left for you / Fixed, not verified`** (or `Fixed` / `Left for you` /
`Fixed, not verified` individually), and `awwwards-fix` assigns them after actually running the
check. Audit itself never edits code.

## 2. Evidence discipline (from viewport-audit practice)

- **Seen at a width, not predicted.** For responsive/layout findings, open a fresh page per
  width: each declared breakpoint `bp` and `bp−1px`, plus 320/360/390/768/1024/1440/1920 and
  landscape phone 844×390 (optional 40px grid for high-stakes pages). Freeze time/random inputs
  or compare equivalent scroll states.
- **Tiers:** `Measured` (lab/axe/payload/Playwright), `Derived` (computed from source, e.g.
  contrast math, token usage), `Inferred` (judgment without rendering). Keep labels explicit.
- **Certain vs lead without a browser:** only call a finding certain if it is unambiguous from
  source/math (e.g. text width exceeds its container by >30%, broken ARIA relationship, missing
  label, 404 asset, literal placeholder, misspelled token). Mark the rest as **leads to check**.
- **Statuses after fixes (used by `awwwards-fix`, re-verified by audit):** `Fixed`
  (re-rendered/re-tested with evidence), `Left for you` (needs human/asset/decision),
  `Fixed, not verified` (could not run the check). No third status disguised as verified.
- **Before/after evidence:** when fixing, capture the same viewport/state before and after;
  optionally outline fixed element in green and remaining issue in red in a copy (don't alter
  the real UI), and record `(viewport, state, selector, evidence file)`.
- **Broken vs awkward:** "not a finding" when it is an intentional, documented, accessible
  choice, a trivial stylistic preference, or a predicted failure without evidence. Don't turn
  taste into P0s.

## 3. "What is NOT slop" — exemption filter (owned decisions)

Before writing findings or handing off deslop fixes, list what is **not** slop:

1. **Motivated boldness** — a deliberate, world-derived move (e.g. ticket-stub CTA, rotary
   scroll wheel, vivid accent) that passes swap/crop/content tests.
2. **Ratified decisions** — entries in `design.md`/`system.md` decision ledger; treat as owned
   unless they break accessibility, usability, or performance contracts.
3. **Outside the diff** — in change-scoped review, pre-existing style not introduced by the
   change; mention as context, don't block the change on it.
4. **Linter/system-owned** — values/patterns owned by tokens, framework primitives, or generated
   files; fix the source of truth instead of flagging every instance.
5. **Working conventional fallback** — native form/tab/footer index preserved for a11y/no-JS.

Tie-breaker: **if it is clearly documented and intentional, treat it as a decision** — don't
genericise someone's owned chrome because a default template would do it differently. If a
decision conflicts with a hard contract (contrast, focus, keyboard, mobile overflow, CWV), record
the conflict and fix the contract violation, not the world.

## 4. Fix handoff boundaries (edits belong to awwwards-fix)

Audit is read-only. Diff-scoped deslop and repair-never-redesign are executed by
`awwwards-fix`, not here; detailed tell → in-world replacement rules live in the sibling
skill (`awwwards-fix/references/diff-scoped-deslop.md`) when installed. In the audit report:

1. **Scope the handoff:** list in-scope findings with exact before strings/locations
   (`file:line`, selector, screenshot), the in-world replacement direction, affected
   files/sections and the keep-list/exemptions.
2. **Exempt** the §3 list; if unsure, classify as a decision, not slop.
3. **State the boundary:** fixes must be diff-scoped and repair-never-redesign — keep the
   direction, content job and owned chrome. Banned fake remedies: adding more
   effects/glow/gradients to hide weak hierarchy, replacing a distinctive choice with a stock
   skeleton, "cleaning" a signature word/typography, genericizing copy, deleting working
   accessible fallbacks.
4. **Verification recipe:** give the check the fixer must run (scanner on touched paths,
   before/after screenshots at 390/1440, keyboard/axe, reduced motion, tests/build) and the
   expected statuses `Fixed` / `Left for you` / `Fixed, not verified`. Audit never assigns
   `Fixed` from a prediction; a later re-audit verifies with before/after evidence.

## 5. Reviewing a change or variant

- **Change-scoped regression review:** inspect the `-` side of the diff for removed signals
  (aria labels, focus-visible, reduced-motion branches, logical CSS props, `text-wrap`,
  `tabular-nums`, token references → literals); allow equivalent replacements only with
  evidence. Expand blast radius one hop for shared components/tokens (max 5 consumers, state
  omissions). Classify findings `Introduced / Regression / Pre-existing`; hold the change to its
  stated scope rather than demanding unrelated redesign.
- **Variant review (one axis):** when comparing directions, vary one axis at a time, name the
  axis, disclose judged width, list `Right when / Costs`, no favourite until reasons are written;
  judge on the same viewport and content. Use `awwwards-visuals` for section frames.
- **Stress/adversarial checks:** use `awwwards-ux/references/state-workbench-and-stress.md`
  for cue-gated break tests, state workbench URL hooks and `Scenario / Observed / Owner` tables.
  "Everything survived" is a valid report; a predicted failure is a lead, not a finding.
- **Use what exists:** prefer native → accessible primitive → hand-rolled with full contract.
  Reinvented controls lacking semantics, token literals bypassing the system, and one-off
  duplicated patterns are findings; don't demand a library swap for working code.

## 6. Audit checklist additions (v1.3)

- [ ] `awwwards_scan.py` run (if code available) and findings triaged; browser audit or
      screenshot evidence captured with script if tooling permits.
- [ ] Fresh-load widths include each breakpoint `bp` and `bp−1px` + standard mobile/desktop.
- [ ] Evidence tiers (`Measured`/`Derived`/`Inferred`) and certain-vs-lead labels used.
- [ ] "What is NOT slop" / ratified decisions list written before scoring or fixing; legitimate
      owned choices exempted.
- [ ] Fix handoff (when fixes are requested): scoped findings, in-world replacement direction,
      keep-list/exemptions, verification recipe and expected statuses Fixed / Left for you /
      Fixed, not verified; no edits made by audit and no redesign disguised as polish.
- [ ] Motion QA includes 0.1× frame review, frequency gate, content visible on reduced/no-JS.
