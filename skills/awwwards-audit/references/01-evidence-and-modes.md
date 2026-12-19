# Evidence, Modes, and Operating Discipline

## Contents

- 1. Evidence labels (use them in reports)
- 2. Evidence collection checklist
  - Visual (always)
  - Runtime (deep audits with browser tools)
  - Source (deep audits with code)
- 3. Mode A — Quick critique (screenshots only, ~15 min)
- 4. Mode B — Deep audit (code + runtime + screenshots)
- 5. Mode C — Redesign brief (when no direction or score is low)
- 6. Mode D — Fix handoff (not run inline)
- 7. Common evidence failures

An audit is only as good as its evidence. This file defines what to capture, how to label
claims, and how the four modes (quick, deep, redesign brief, fix handoff) differ.

## 1. Evidence labels (use them in reports)

| Label | Meaning | Example |
| --- | --- | --- |
| `[seen]` | Observed in screenshot/recording | "Hero centered; no focal point above fold (hero.png)" |
| `[tested]` | Observed in runtime/interaction | "Keyboard Tab order skips the nav toggle; focus invisible (tested)" |
| `[measured]` | Numeric measurement | "LCP 3.8s mobile p75 (PSI); initial JS 480 kB gzip (build output)" |
| `[code]` | Source location | "`app/page.tsx:42` hides hero content with `opacity:0` until GSAP runs" |
| `[inferred]` | Reasonable deduction needing verification | "Hover states likely absent on touch (inferred from CSS)" |

Rules:

- Never promote `[inferred]` to `[seen]`/`[tested]`/`[measured]`.
- A dimension score without evidence is invalid; a 4 needs a concrete example; a 0 needs proof.
- For a screenshot-only audit, performance/a11y/interaction are provisional: score what is
  visible and mark the rest "not verified".
- Never claim "Lighthouse X" or "CWV green" unless you ran it or have a report; say "not
  measured".

## 2. Evidence collection checklist

### Visual (always)

- Desktop first viewport 1440×900 and full-page (or section captures) after content loads.
- Mobile 390×844 first viewport + full scroll; at least one other breakpoint (768/1024) for
  responsive checks if possible.
- Interaction states: hover, focus-visible, active/pressed, menu open, modal open, form
  error, loading, empty, success (capture what exists; note absent states).
- Scroll states: after the hero, mid-story, pinned sections, footer. Note whether reveals
  completed, content stuck, or layout shifted.
- Reduced-motion emulation pass if tooling supports it.
- Dark/light variants if present. 404 page and inner template when available.

### Runtime (deep audits with browser tools)

- Detected libraries/frameworks from network + globals (GSAP/ScrollTrigger, Lenis, Motion/
  Framer, three/R3F/OGL, Swiper/Embla, Lottie/Rive, etc.).
- Console errors/warnings; failed requests; hydration errors.
- Fonts loaded + computed font-family roles; CSS features used.
- Canvas count/size; video autoplay attributes; total transfer size/largest resources.
- Scroll behavior: native smooth-scroll library? pinned sections release? anchor links?
- Keyboard pass: tab order, focus visibility/obscured, overlays trap/restore, skip link.
- Optional lab: Lighthouse mobile ×3 (median), bundle breakdown, long tasks/INP traces.

### Source (deep audits with code)

- Run `scripts/awwwards_scan.py <path> --md scan.md --json scan.json` (see
  `references/05-static-scanner.md`), then triage.
- Read the key files: layout/root, tokens/CSS theme, hero/page sections, nav, forms,
  motion/scroll setup, WebGL/canvas host, image/font config, package.json.
- Check: semantic structure, heading order, labels, focus styles, reduced-motion branches,
  cleanup (`useGSAP`/ctx, observers, listeners, rAF, Lenis destroy), image `sizes`/priority,
  font loading, token usage vs hardcoded values, dead/placeholder content, dependency weight.
- Verify every scanner lead in context; dismiss false positives in the report.

## 3. Mode A — Quick critique (screenshots only, ~15 min)

**Inputs:** desktop fold + full page, mobile fold + full page, optional scroll/interaction
capture, site type/audience/goal.

1. **First impression (0–2 min):** write 3 adjectives, the one-sentence concept you perceive,
   where your eye lands first, and the primary action you can find.
2. **Structure (2–5 min):** mark sections, hierarchy, type scale, spacing rhythm, palette,
   repeated card patterns; note generic tells from
   `references/02-award-signals-and-generic-delators.md`.
3. **Craft (5–9 min):** annotate typography, imagery/media treatment, composition variety,
   visible states (mark unseen states `[inferred]`), mobile composition.
4. **Score (9–12 min):** score all 13 dimensions 0–4 for the profile, marking evidence
   `[seen]` or `[inferred]`; give provisional scores + "verify" note for performance,
   accessibility, interaction where evidence is missing.
5. **Output (12–15 min):** overall + verdict, 3–5 findings in the finding format
   (`references/04-report-templates.md`), quick wins vs signature bets, one big move,
   **Protect list** (what to keep), open questions for deep mode.

Rules: no code changes; no invented runtime metrics; describe visible symptoms and what to
verify instead of claiming code defects.

## 4. Mode B — Deep audit (code + runtime + screenshots)

1. State profile, scope, URLs/repo, available evidence, limits.
2. Run scanner; triage findings (confirmed / false positive / needs runtime check).
3. Capture screenshots per §2; inspect every primary template (home, work/case, about,
   contact, 404, pricing/checkout if applicable) — not only home.
4. Keyboard pass + screen-reader reasoning on the primary flow; zoom 200%/reflow 320px.
5. Runtime: Lighthouse mobile ×3 median if available, PSI field data if available, DevTools
   performance for jank/long tasks; list what was actually run.
6. Performance architecture: LCP element, image/font strategy, initial JS, heavy libs,
   third-party scripts, animation properties, cleanup.
7. Content pass: placeholders, voice, proof, microcopy, alt text, metadata, broken links.
8. Score all dimensions with evidence labels, apply caps/modifiers, compute overall with math
   shown, write the full report + plan (+ redesign brief if asked). Stay read-only.

## 5. Mode C — Redesign brief (when no direction or score is low)

When art direction ≤ 2, the verdict is Generic template, or the user asks for a new direction:

1. Diagnose why the current direction fails in 3–5 evidence-backed bullets; list what to
   **protect** (brand assets, voice lines, working mechanics, conversion paths, accessibility
   wins).
2. Propose **2–3 genuinely distinct redirections** (not three palettes of the same layout):
   each with name, thesis, style family, palette/type/material, composition idea, motion
   concept, signature UX move, risk/cost, and "best if…".
3. Recommend one with reasoning tied to audience/goal; state what changes and what stays.
4. Fill the redesign brief template (context, keep list, diagnosis, one big move,
   workstreams, guardrails, out-of-scope, validation plan).
5. Stop there unless the user asks to implement. If `awwwards-taste` / `awwwards-ux` /
   `awwwards-motion` / `awwwards-webgl` / `awwwards-components` are available, mention they
   can execute the chosen direction; if absent, still deliver the brief self-contained.

## 6. Mode D — Fix handoff (not run inline)

An audit is read-only: never edit project files as part of Mode D. When the user explicitly
asks to fix/apply, stop at a handoff brief for `awwwards-fix` (or explain the handoff when
that skill is unavailable). Never silently redesign.

1. Agree scope first (typically top 3–5 findings or quick wins) and name what is out of
   scope. If the ask is really a redesign, route to `awwwards-taste` with your redesign brief.
2. Read existing tokens/components/patterns so the handoff reuses them. For each in-scope
   finding give evidence (location + label), concrete repair direction, affected
   files/sections, keep-list/exemptions and verification recipe (command/check).
3. State the fixer's constraints: minimal diffs, no drive-by refactors/formatting churn;
   preserve public APIs, URLs, analytics events, CMS fields, tests and accessible fallbacks.
4. If a fix needs a design decision (new font, new palette, new concept), the handoff says the
   fixer must present 2–3 options and pause instead of guessing.
5. Expected verification: scanner on touched paths, type-check/build/tests if available,
   screenshot/runtime check; record commands and results before/after.
6. Output: handoff table (finding → evidence → fix direction → files/sections → verify with),
   expected statuses `Fixed` / `Left for you` / `Fixed, not verified`. Do not claim edits were
   made. `awwwards-fix` writes the fix log and residual risk; a later re-audit re-verifies
   only `Fixed` items with evidence and recomputes affected dimensions honestly.

## 7. Common evidence failures

- Auditing only the home hero and assuming the rest is fine.
- Comparing screenshots at different viewport/load states (animations mid-flight).
- Calling a library effect "premium" because you recognize the library; judge the art
  direction, performance and integration instead.
- Treating every use of dark mode, glass, serif type, or a big headline as cliché — context
  and execution decide.
- Scoring performance from bundle size alone or accessibility from screenshot contrast alone
  when more evidence is available.
- Writing 20 findings of equal weight; the plan must choose 3–5 things that matter.
