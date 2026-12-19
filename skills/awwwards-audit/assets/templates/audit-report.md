# Audit Report Template

Use for `awwwards-audit` outputs. Write in the user's language. Keep evidence concrete; never
invent measurements or claim a check you did not perform. Scale sections to mode: a quick
critique keeps Verdict + Scorecard + Top findings + Plan; a deep audit fills everything.

```markdown
# Awwwards Audit — [Site / page / flow]
**Mode:** quick critique | deep audit | redesign brief · **Profile:** showcase/agency |
product/SaaS | e-commerce/conversion
**Scope & evidence:** [URL / screenshots at 1440×900 and 390×844 / repo paths / scanner output /
runtime measurements] · **Date:** [YYYY-MM-DD]
**Limits:** [what could not be inspected — logged-in states, real devices, metrics; mark
inferred vs verified]

## Verdict
**Score:** X.X / 10 · **Band:** [Awwwards contender | Shortlist-ready with gaps | Strong but
derivative | AI-era template with craft | Generic template | Broken or unfinished] · **Caps
fired:** [which cap + effect, or none]
**One-sentence read:** [The honest jury sentence: what this site is and what holds it back.]
**Frontier gap:** [What a 9+ site in this category has that this site doesn't; 3 live Awwwards
references compared side by side (URL + date viewed); answer "is this Awwwards level?" plainly.]
**Generic / AI-era tells (owned vs borrowed):** [Exact traits with evidence; mark owned ones.]
**Motion/WebGL evidence:** [video/frame-sequence captured + what it showed, or provisional]
**What it already does well (keep):**
- [Strength 1 with evidence]
- [Strength 2 with evidence]

## Scorecard
| Dimension | Weight | Score 0–4 | Evidence (observed) | Why not higher |
| --- | ---: | ---: | --- | --- |
| Art direction & identity | … | … | … | … |
| Typography | … | … | … | … |
| Color & surface | … | … | … | … |
| Layout & composition | … | … | … | … |
| Motion & choreography | … | … | … | … |
| Scroll & storytelling | … | … | … | … |
| WebGL / 3D / media craft | … | … | … | … |
| UX & interaction originality | … | … | … | … |
| Usability & accessibility | … | … | … | … |
| Performance | … | … | … | … |
| Responsive & mobile | … | … | … | … |
| Content & copy | … | … | … | … |
| Clarity & conversion | … | … | … | … |
| **Weighted total** | 100% | **X.X / 10** | | |

Scoring shorthand: 0 absent/broken · 1 default/template · 2 competent but conventional ·
3 authored, few gaps · 4 exceptional, jury-level. Anchors in `references/00-rubric.md`.
Unverified dimensions: score conservatively and say "not verifiable from available evidence".

## What makes it feel generic (if anything)
- [Signal + evidence + why it reads as template/AI-generated: e.g. purple-blue gradient hero,
  Inter display, equal 3-card row, generic copy, hover-only effects, default pricing cards.]
- [...]
## What is missing to feel award-level (signature gap)
- [The one or two moves that would change the jury's mind: concept, focal moment, typography,
  motion narrative, bold UX model, WebGL scene, etc. Tie to the direction card if available.]

## Findings (ranked)
| # | Sev | Dimension | Finding (evidence: selector / file:line / screenshot / measurement) | Why it matters | Fix direction | Effort |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P0 | … | … | … | … | S/M/L |
| 2 | P1 | … | … | … | … | … |
| … |

Severity: **P0** blocks quality/a11y/perf or breaks a core flow; **P1** materially weakens the
experience or genericizes it; **P2** polish/opportunity. Order by impact × effort, not by
dimension order.

## Static scan summary (deep audits with code)
- Command: `python3 scripts/awwwards_scan.py <path>` · Summary: [N findings by severity]
- Top verified findings: [ref + evidence] · False positives dismissed: [list + why]

## Action plan
### Now (signature + blockers) — highest impact, smallest scope
1. [Action] → expected outcome: [measurable/observable] · touches: [files/sections]
2. [...]
### Next (craft layer)
1. [...] → outcome [...]
### Later (nice-to-have / experiments)
1. [...]

## Redesign direction (when score < ~6 or art direction ≤ 2)
If the current direction cannot be rescued with craft fixes, offer 2–3 genuinely distinct
redirections (name, thesis, palette/type/material, motion concept, signature UX move, risk)
and a recommendation; include the **keep list** (brand assets, content, flows that work).

## Fix handoff (only if fixes were requested separately)
Audit is read-only; hand off edits to `awwwards-fix`. List the in-scope findings, affected
files/sections, keep-list/exemptions and verification recipe here; the fixer's before/after
evidence, residual risk and statuses (`Fixed / Left for you / Fixed, not verified`) go in its
fix report (`awwwards-fix/assets/templates/fix-report.md`).
| # | Finding (sev) | Evidence | Fix direction | Files/sections | Verify with |
| --- | --- | --- | --- | --- | --- |
| … | … | … | … | … | [command/check + viewport/state] |

## Re-audit
- Re-run scanner (if applicable) and re-check changed screens at 1440×900 and 390×844.
- New score: X.X / 10 (was X.X) · Delta explanation: [...]

## Assumptions & caveats
- [e.g. performance judged from bundle heuristics only; no field data; motion checked in code,
  not on a physical device.]
```
