# Report Templates and Scoring Math

## Contents

- 1. Quick critique output (short form)
- 2. Deep audit output
- 3. Finding format and priority
- 4. Weighted score worked example
- 5. Redesign brief output
- 6. Fix handoff (edits belong to awwwards-fix)
- 7. Presentation rules

The full fill-in template lives in `assets/templates/audit-report.md`. Use it for deep audits.
Quick critiques use the compact shape below; redesign briefs use the brief template here or
the `redesign_brief_template` in the rubric. Write deliverables in the user's language.

## 1. Quick critique output (short form)

```markdown
# Quick critique — [Site / page]
**Profile:** showcase | product | e-commerce · **Evidence:** [screenshots viewed + viewport]
**Confidence:** quick (screenshots only; runtime/code not verified)
**Verdict:** X.X / 10 — [Band] · **Caps fired:** [which + effect, or none]
**One-sentence read:** [what it is + what holds it back]
**Frontier gap:** [what a 9+ site in this category has that this site doesn't · 3 live refs + date viewed]

## Scorecard (0–4 → weighted)
| Dimension | Score | Evidence (`[seen]`/`[inferred]`) | Why not higher |
| --- | ---: | --- | --- |
| Art direction & identity | … | … | … |
| Typography | … | … | … |
| Color & surface | … | … | … |
| Layout & composition | … | … | … |
| Motion & choreography | … | provisional | … |
| Scroll & storytelling | … | provisional | … |
| WebGL / media craft | … | … | … |
| Interaction & UX originality | … | … | … |
| Usability & accessibility | … | provisional | … |
| Performance | n/v or provisional | [what was visible] | not measured |
| Responsive & mobile | … | … | … |
| Content & copy | … | … | … |
| Conversion & clarity | … | … | … |
| **Weighted total** | **X.X / 10** | | |

## Keep (protect)
- [Strength with evidence]

## Top findings (3–5, ranked)
1. **[P1 · Dimension]** [Finding with evidence] → [fix direction] (S/M/L)
2. …

## Signature gap
[The one or two moves that would most change the verdict.]

## Plan
- **This week:** [quick wins] → [expected outcome]
- **Signature bet:** [biggest-leverage move] → [outcome]
- **Verify in deep audit:** [unverified items]

## Limits
Screenshots only; performance/a11y/interaction provisional; no code inspected.
```

## 2. Deep audit output

Use `assets/templates/audit-report.md` (verdict + caps + Frontier gap line, scorecard with
evidence, 3 live references compared, strengths/keep, generic/AI-era delators marked
owned/borrowed, signature gap, ranked findings with evidence/fix/effort, scanner summary,
Now/Next/Later plan, redesign direction if needed, limits). Fill every field; do not include
empty boilerplate sections. Motion/Scroll/WebGL scores cite video/frame-sequence evidence or
are labeled provisional. Scoring and caps: `references/frontier-calibration.md`.

## 3. Finding format and priority

Each finding has these fields:

| Field | Content |
| --- | --- |
| `severity` | **P0** blocks verdict (critical a11y/usability blocker, broken primary flow, placeholder content on core pages) · **P1** large gap or AA/CWV failure on core pages · **P2** notable craft/consistency gap · **P3** polish/low-confidence lead |
| `dimension` | Rubric dimension key/label |
| `title` | One-line defect, specific |
| `evidence` | Location: `file:line`, selector, screenshot region, metric, test result + label (`[seen]`/`[tested]`/`[measured]`/`[code]`) |
| `why it matters` | User/brand/conversion/accessibility consequence |
| `fix` | Specific direction (not "improve contrast"), ideally ≤1 day / ≤1 week scope |
| `effort` | S / M / L |
| `impact` | 1–5 |
| `confidence` | 1–3 (3 = verified, 2 = likely, 1 = lead) |
| `verification` | How to check the fix worked |

**Priority score** = `impact × confidence / effortWeight` (S=1, M=2, L=3); sort descending,
tie-break by severity. Buckets: **quick wins** (high impact / S), **signature bets** (high
impact / M–L; the 1–2 moves that change the verdict), **polish** (low impact / S; batch),
**deprioritize** (low impact / M–L; explicitly list as not worth it).

## 4. Weighted score worked example

Profile: Showcase. Scores: art direction 3, typography 3, color 3, layout 2, motion 3, scroll
2, WebGL 3, interaction 2, a11y 2, performance 2, responsive 3, content 2, conversion n/v
(weight 0).

`Σ(weight × score) = 13×3 + 9×3 + 5×3 + 10×2 + 11×3 + 10×2 + 8×3 + 10×2 + 8×2 + 6×2 + 4×3 + 6×2`
`= 39+27+15+20+33+20+24+20+16+12+12+12 = 250`; weights sum = 100 (conversion weight 0).
`overall = 10 × 250 / (4 × 100) = 6.25 → 6.3` → **Competent / inconsistent** (assuming no
caps). If mobile is broken (cap 6.9) the result is unchanged; if placeholder content exists,
content score would be ≤ 1 and overall capped at 6.4.

Checklist for caps before finalizing: critical usability blocker? placeholder content? mobile
broken? CWV fail? derivative signature? pattern collage / AI-era template (and frontier
one-fifth test)? Apply each and state the cap in the report.

## 5. Redesign brief output

```markdown
# Redesign / improvement brief — [Project]
**Profile & current score:** … · **Goal of this iteration:** …
**Evidence:** [URLs/repo/date/limits]

## 1. What we protect (do not touch)
- Ownable idea / signature moment: …
- Brand assets, voice lines, photography worth protecting: …
- Working mechanics (nav model, CMS, component contracts, accessibility wins): …

## 2. Diagnosis (3–5 evidence-backed bullets)
- …

## 3. The one big move (concept)
- Concept in one sentence: …
- Why it fits the brand/audience: …
- Reference territory (not to copy): …
- Success looks like (measurable + felt): …

## 4. Directions considered (if offering options)
| # | Name | Thesis | Palette / type / material | Motion + scroll concept | Signature UX move | Risk / cost | Best if… |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | … | … | … | … | … | … | … |
| B | … | … | … | … | … | … | … |
**Recommendation:** [choice + rationale tied to audience/goal]. **Why not the others:** …

## 5. Workstreams & scope
| # | Workstream | Changes | Files/components | Effort | Verify |
| --- | --- | --- | --- | --- | --- |
| 1 | Art direction / concept | … | … | M | before/after screenshots |
| 2 | Typography | … | … | S | specimen 390/1440 |
| 3 | Motion choreography | … | … | M | reduced-motion run, 60fps check |
| 4 | Accessibility (WCAG 2.2 AA) | … | … | S/M | keyboard + axe + scanner |
| 5 | Performance (CWV) | … | … | M | Lighthouse mobile ×3 / PSI |
| 6 | Content & microcopy | … | … | M | copy review |
| 7 | Signature UX/WebGL beat | … | … | L | interaction test + fallback |

## 6. Guardrails & acceptance
- Keep: … · Must not change: …
- Accessibility acceptance: WCAG 2.2 AA on primary flows; reduced-motion variant; keyboard-only pass.
- Performance acceptance: mobile LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (p75 or lab proxy); heavy libs code-split.
- Design acceptance: concept present above the fold; signature moment described and built; all states designed.

## 7. Out of scope / deferred
- …

## 8. Validation plan
- Static scan before/after; screenshots 360/390/768/1024/1440/1920 + reduced-motion ON; keyboard,
  screen-reader smoke, 200% zoom; Lighthouse/PSI mobile ×3 and field data if available.
```

## 6. Fix handoff (edits belong to awwwards-fix)

Audit is read-only; when fixes are requested, end with a handoff block that `awwwards-fix`
can execute. The fix log itself (`Fixed` / `Left for you` / `Fixed, not verified`,
before/after evidence, residual risk and re-audit delta) lives in `awwwards-fix`
(`awwwards-fix/assets/templates/fix-report.md`).

```markdown
## Fix handoff (for awwwards-fix)
| # | Finding (sev) | Evidence (file:line / selector / measurement) | Fix direction | Files/sections | Verify with |
| --- | --- | --- | --- | --- | --- |
| 1 | … | … | … | … | [command/check + viewport/state] |

**Scope guard:** [in-scope findings] · **Out of scope / keep-list:** […]
**Exemptions ("What is NOT slop" / ratified decisions):** […]
**Expected statuses after the fixer's verification:** Fixed / Left for you / Fixed, not verified
**Handoff note:** awwwards-fix makes the edits, keeps the work diff-scoped and
repair-never-redesign, and reports evidence before/after; audit re-verifies later without
editing.
```

## 7. Presentation rules

- Lead with the verdict and the one-sentence read; the client should get the point before the
  table.
- Show the keep-list early — critique is not demolition.
- One finding per row; no vague multi-issue bullets.
- State confidence/limits where evidence is thin; "not verified" is acceptable, invented
  evidence is not.
- For every score, the evidence column must let a reader verify the claim.
- Keep total report readable: deep audit typically 1–3 pages of findings + scorecard; put raw
  scanner JSON/command output in an appendix or separate file.
