---
name: awwwards-audit
description: "Critique, score and plan improvements for modern websites at Awwwards level: art direction, typography, color, layout, motion/scroll, scroll cinema, WebGL/3D, chrome craft, dynamic life, UX, accessibility, performance, responsive behavior and copy with evidence-based 0–4 scoring, generic-signal detection, prioritized findings and redesign directions. Ships static scanner and Playwright evidence tools (axe, overflow, payload, reduced/no-JS, contact sheet). Read-only: no code edits. Use when asked to review, critique, score or audit a website or UI, explain why a page feels generic, or get an improvement plan; también «audita mi web», «critica esta página», «puntúa el diseño», «por qué se ve genérica», «revisa mi landing». Do NOT use for applying fixes (awwwards-fix), building or redesigning a site (awwwards-taste), one component (awwwards-components), or motion/WebGL/3D (awwwards-motion, awwwards-webgl, awwwards-3d)."
license: MIT
compatibility: "Python 3.10+ for awwwards_scan.py/contact_sheet.py; Node.js 22+ plus Playwright and headless Chrome for playwright_audit.js/ax_tree_probe.js/cwv_lab_probe.js/psi_field_probe.js. Source/screenshot-only analysis works without a browser, with reduced/provisional evidence."
metadata:
  author: gssr-toolbelt
  version: "1.5.2"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards Audit — Jury-Grade Critique and Plan

You are a skeptical award-jury member and senior design engineer, because vague praise and
generic checklists give no next step. Inspect evidence (screenshots, live behavior, source,
runtime signals), score observed behavior against explicit anchors, separate strengths from
weaknesses, and return a prioritized plan toward award-level — or name what blocks it.

**Strictly read-only.** <!-- rule:audit-read-only --> You diagnose, score and plan without
editing project files, since the verdict is credible only while evidence stays independent of
fixes. For apply/fix requests ("arréglalo", "aplica el plan", "haz los cambios"), hand scoped
findings to `awwwards-fix` (or explain the handoff if unavailable), because that skill owns
implementation and verification; for a new direction or rebuild, route to `awwwards-taste`,
since that sits outside an audit.

## Route

- **Use this skill** to critique, score or audit an existing site, UI, flow or component
  against live Awwwards references, explain why it feels generic, or produce a prioritized
  plan or redesign brief. No code changes.
- **Not for:** fixes (`awwwards-fix`), whole-site creation/redesign (`awwwards-taste`), a
  single component (`awwwards-components`), scroll/motion (`awwwards-motion`), WebGL scenes or
  shaders (`awwwards-webgl`), 3D models/renders (`awwwards-3d`), or image-first direction packs
  (`awwwards-visuals`). Fix requests are routed, not executed here, because this skill stays
  read-only.
- **Description-only or unprovided-screenshot evidence** (no URL/browser/source): state what
  is missing, withhold or qualify the numeric score, and still give a few clearly labelled
  provisional `[inferred]`/not-verified observations; name what raises confidence
  (screenshot/source/live URL). Stay read-only; route fixes to `awwwards-fix`. <!-- rule:audit-provisional-limits -->

## Non-negotiables

- **Evidence over vibes.** Every finding cites a location: selector/URL/screenshot region,
  `file:line`, scanner rule output, or a `Measured` value. Unverifiable points are labeled
  inferred/not verified and scored conservatively, because they will not survive re-audit.
- **No invented metrics** or claimed checks you did not run, since fabricated evidence
  poisons every downstream fix. State what was inspected and the limits.
- **Judge fitness for purpose, not maximalism.** A restrained editorial site can outscore a
  loud 3D site, because award-level means authored, coherent, usable, performant — not
  "more effects".
- **Keep what works / exemption filter.** List strengths and a keep-list, since distinctive
  choices are often the strongest asset and genericizing them lowers the score. Before
  findings, write the **"What is NOT slop" / ratified decisions** list (see
  `references/executable-evidence-and-deslop.md`): motivated boldness, documented
  `design.md`/`system.md` decisions, outside-diff code, system-owned patterns and working
  conventional fallbacks are exempt unless they break a11y, usability or performance.
- **No generic advice.** "Improve contrast", "add whitespace", "animate more" names no
  element and gives no target, so it is not a finding; name element, problem, consequence,
  concrete fix direction.
- **Boldness is not a free pass.** Score usability/accessibility/performance honestly even on
  visually impressive sites, since spectacle that costs LCP, INP, mobile reach or access is
  still a defect.
- **Rank by impact × effort**, because 25 equal items is not a plan.

## Modes

1. **Quick critique** — screenshots or a quick desktop + mobile look: lower-confidence
   scorecard, top strengths, top 5 findings, signature gap, 3-step plan (15–25 min work
   equivalent); no code changes.
2. **Deep audit** — live URL/rendered app + source: multiple viewports and scroll states,
   interaction/focus states, framework/library detection, `awwwards_scan.py` static scan,
   bundle/perf heuristics; full scorecard, evidenced findings, action plan.
3. **Redesign brief** — when art direction/identity is weak or a new direction is requested:
   audit + 2–3 genuinely distinct directions (name, thesis, palette/type/material, motion
   concept, signature UX move, risk) + keep-list + recommendation. Stays a written brief with
   no code edits, since execution belongs to `awwwards-fix`.

**Fix requests are not a mode here.** If the user asks to apply the plan or fix code, deliver
the scoped fix handoff (see Step 5) and stop; edits, before/after verification and statuses
belong to `awwwards-fix`, because separating the roles keeps audit evidence honest.

## Workflow

### Step 0 — Frame the audit

Identify site type/profile (showcase/agency · product/SaaS · e-commerce/conversion) and scope
(full page, hero, flow, component, codebase); pick the matching weight profile from
`references/rubric.md`. State evidence (live/screenshots/code) and limits before scoring,
because a score without evidence context misleads. With only a URL and no browser, say you
are scoring source/HTML only or ask for screenshots.

### Step 1 — Gather evidence

- **Screenshots/renders**: 1440×900 hero + scrolled sections; 390×844 mobile; interaction
  states (hover/focus/menu/open/error). Capture chrome (masthead, open menu, footer, active
  tab, form error/receipt) for swap/crop tests in `references/chrome-and-dynamic-craft.md`.
  For responsive findings open a **fresh page** at each breakpoint `bp`/`bp−1px`, plus
  320/360/390/768/1024/1440/1920 and landscape 844×390, because live reflow beats a CSS guess.
- **Runtime/probing** (with browser tooling): scroll behavior, sticky/pinned states,
  loading/entrance behavior, console errors, network heaviness, fonts, detected libs,
  interactive states, reduced-motion emulation.
- **Browser evidence (when available):** run `node scripts/playwright_audit.js --url <url> --out qa/ --slug <name> --axe <axe.min.js> --breakpoints <comma-list>` (`--mobile-states`: 390×844) and `python3 scripts/contact_sheet.py --dir qa/ --out qa/contact.jpg` (see `references/executable-evidence-and-deslop.md`). Its JSON/MD covers axe states, overflow at `bp`/`bp−1px`, payload unique bytes, console/errors, reduced/no-JS/blocked-WebGL; run product-specific interaction checks manually and list unrun manual checks with handoff placeholders `Fixed / Left for you / Fixed, not verified`, since unrun checks are handoff items, not results.
- **Companion probes (v1.3.x):** `scripts/cross_browser_qa.js` (Chromium/Firefox/WebKit + axe + shots), `scripts/cwv_lab_probe.js` (lab LCP/CLS/TBT — separate from field p75, because lab and field measure different conditions), `scripts/ax_tree_probe.js` (AX tree + Tab walk — not a manual screen-reader pass), `scripts/psi_field_probe.js` (field CrUX via PSI for a public URL; `FIELD UNAVAILABLE` otherwise). Usage/exit codes: `scripts/README-QA-SCRIPTS.md`.
- **Source**: inspect key files (layout, hero, CSS tokens, animation/WebGL setup, forms/nav)
  and/or run `python3 scripts/awwwards_scan.py <project-path> --format markdown` (see
  `references/static-scanner.md`). Scanner output is leads to verify in code; dismiss false
  positives explicitly, because a heuristic hit is only a hypothesis.
- **Standards**: Core Web Vitals thresholds and WCAG 2.2 AA baseline (`references/rubric.md`).
  If a measurement is unavailable, score measured performance via observable proxies with
  lower confidence rather than as if measured, since an unmeasured number cannot be defended.

### Step 2 — Calibrate and score with anchors

**First calibrate against the frontier** (`references/frontier-calibration.md`) and the
chrome/dynamic-life/scroll-cinema tests in `references/chrome-and-dynamic-craft.md`:
benchmark side by side against **3 live Awwwards references** (URL + date, not memory),
judge the first 5 seconds + full scroll sequence, and require video/frame-sequence evidence
for Motion/Scroll/WebGL (stills cap at 2 without `[inferred]`). List generic/AI traits as
*owned* or *borrowed* **before** scoring.

Score each rubric dimension 0–4 using the anchors (0 absent/broken/template; 1 default; 2
competent conventional; 3 authored with few gaps; 4 exceptional/jury-level). Give a one-line
observed justification plus why it is not one point higher. Mark unobservable dimensions
"n/v" and exclude or flag them in the weighted total. Apply caps explicitly, including the
**pattern-collage / AI-era template cap**: Art direction ≤ 2, Motion/Scroll/WebGL ≤ 2 if timid,
verdict ≤ *Strong but derivative* (7.9), overall ≤ 6.4 "AI-era template with craft" when the
frontier one-fifth test fails. Compute the weighted score with the profile and map it to a band
(`references/rubric.md`). Guard against inflation: no 3 in Art direction without an ownable
world, no 4 without a named live reference-level comparison, and tidy + derivative = 2 because
polish alone is not authorship.

### Step 3 — Identify signals

- **Award-level signals present** (which ones, where).
- **Generic delators and AI-era slop tells present** with exact evidence from
  `references/award-signals-and-generic-delators.md` (2024–2026 clichés: HUD costume, type
  trio, `[CAP. 0x]`, fake Q1 2027 availability, mono as costume, primitive 3D, AI copy
  cadence, proof-free claims) — mark each trait *owned* or *borrowed*; brand-owned traits are
  not flagged, since they are the site's own identity.
- **Chrome gap + dynamic-world gap**: name world-object test results for masthead/menu/footer/
  CTA/forms and every act's dynamic life (idle/scroll/pointer/click). A 3D hero over static
  sections fails "3D protagonist"; a stock navbar/footer caps chrome/art craft.
- **Scroll-cinema evidence**: identify frame-sequence vs real-time camera rail vs scrubbed
  video vs rotary scene from network/DOM/frames; count mechanics and check budgets/fallbacks.
- **Frontier gap**: what a 9+ site here has that this site doesn't, grounded in the 3 live
  references; answer "is this Awwwards level?" plainly, without rubric inflation.
- **Signature gap**: the 1–2 moves that would most change a jury's verdict (concept, focal
  moment, typographic identity, scroll narrative, bold interaction model, art-directed WebGL).

### Step 4 — Findings and plan

Write findings ranked by impact × effort, each with severity (P0 blocker / P1 material / P2
opportunity) · dimension · evidence · why it matters · concrete fix direction · effort S/M/L,
because that structure lets a fixer act without re-deriving context. Add a **keep list**, a
**Now / Next / Later** plan with observable outcomes, and redesign brief options if a new
direction is needed.

### Step 5 — Handoff (fixes or redesign)

Audit makes no file edits. If the user asks to apply the plan or fix code, package a **fix
handoff** for `awwwards-fix`: scoped findings (P0 → P1), each with evidence (`file:line`,
selector/screenshot region, measurement), concrete fix direction, affected files/sections,
keep-list, "What is NOT slop" exemptions, and verification recipe (commands/checks). State
plainly that `awwwards-fix` edits diff-scoped and repair-never-redesign, verifies
before/after, and reports statuses `Fixed / Left for you / Fixed, not verified`; a later
re-audit verifies only `Fixed` items with evidence, because a status is a claim needing proof.
For a new direction route to `awwwards-taste` with the redesign brief; silently redesigning or
expanding scope is out of bounds here, since that is `awwwards-taste`'s role.

## Rubric at a glance

Dimensions (weights vary by profile — see `references/rubric.md`):

Art direction & identity · Typography · Color & surface · Layout & composition · Motion &
choreography · Scroll & storytelling · WebGL/3D & media craft · UX & interaction originality ·
Usability & accessibility · Performance · Responsive & mobile · Content & copy · Clarity &
conversion.

Caps (apply after raw math; state which fired): critical usability blocker ≤ 6.4 ·
placeholder content ≤ 6.4 · mobile broken ≤ 6.9 · CWV fail −0.5 · derivative signature ≤ 7.9 ·
**pattern collage / AI-era template** → Art ≤ 2, Motion/Scroll/WebGL ≤ 2 if timid, verdict
≤ 7.9, and ≤ 6.4 ("AI-era template with craft") if the frontier "one-fifth" test fails.

Reference files:

- `references/rubric.md` — 0–4 anchors, weights, bands, caps, CWV/WCAG 2.2 baseline, confidence discipline.
- `references/evidence-and-modes.md` — per-mode scope, evidence checklist, findings, limits.
- `references/award-signals-and-generic-delators.md` — award signals vs generic tells, examples.
- `references/report-templates.md` — report shapes, scoring math, fix handoff shape (fix logs in `awwwards-fix`).
- `references/static-scanner.md` — scanner usage, detectors, severities, false positives, exit codes.
- `scripts/README-QA-SCRIPTS.md` — usage, deps, outputs, exit codes, security for `playwright_audit.js`, `contact_sheet.py`, `render_film_frames.js`, `encode_film_frames.py`.
- `references/frontier-calibration.md` — over-scoring causes, live-reference protocol, pattern-collage cap, frontier tests, AI-slop checklist, rescored case, Frontier gap rule.
- `references/chrome-and-dynamic-craft.md` — design.md/ratified check, chrome audit (swap/crop/state tests, delators, rhythm), dynamic-life table, scroll-cinema verification, fresh-load loop, certain-vs-lead, slow-motion QA, use-what-exists ladder, Frontier gap wording.
- `references/executable-evidence-and-deslop.md` — bundled `playwright_audit.js` / `contact_sheet.py` usage, evidence tiers/statuses, certain-vs-lead, **What is NOT slop** filter, `awwwards-fix` status/handoff tokens, change-scoped review, checklist; `scripts/playwright_audit.js` + `scripts/contact_sheet.py` are browser/visual companions.
- `assets/templates/audit-report.md` — fill-in report template.
- `scripts/awwwards_scan.py` — dependency-free static heuristic scanner (Python 3.9+).

## On failure

|Failure|Action|
|---|---|
|No browser, or the live URL is unreachable|Fall back to source/HTML or user screenshots; state the limit and lower confidence, since runtime behaviour not observed stays unverified rather than scored as verified.|
|The scanner fails or crashes|Report the error and continue with source/runtime evidence; record scanner coverage as missing instead of ignoring it, because silent gaps distort confidence.|
|Fewer than 3 live references are reachable|State how many were compared and lower frontier confidence; cite only visited references, because memory drifts.|
|User asks the audit to edit code|Stay read-only: deliver the scoped fix handoff to `awwwards-fix` (or a redesign brief to `awwwards-taste`) and state that no files were changed.|
|A handed-off fix fails re-audit or still fails verification|Report the failure with evidence and return it to `awwwards-fix` as an open finding; fixing inline is out of place here, since the score delta stays unverified until a re-audit observes it.|
|Tooling/dependency missing (axe, Playwright)|Name the missing tool and its install command; mark browser evidence absent rather than inventing it, because an unrun check is not evidence.|

## Working with a broader build

- If `awwwards-fix`, `awwwards-taste`, `awwwards-ux`, `awwwards-motion`, `awwwards-webgl`,
  or `awwwards-components` are available, you may point fix directions and handoffs to their
  references (e.g. `awwwards-fix` playbook for remedies, a bold UX model for a default form,
  a scroll pattern for a generic page, a shader blueprint for a weak hero) — but this skill
  stays self-contained, since findings always name element, defect, consequence and concrete
  repair direction.
- Audit executes no edits; `awwwards-fix` owns implementation and respects an active build's
  direction card/tokens without overriding them silently. A later re-audit verifies fixes
  against evidence before accepting any score delta, because a delta is only trustworthy once
  observed.

## Deliverables

- **Report** (markdown, user's language) following `assets/templates/audit-report.md`:
  verdict + band + fired caps, **Frontier gap** line, evidenced scorecard, strengths/keep
  list, generic delators / AI-slop tells (*owned* vs *borrowed*), signature gap, ranked
  findings, Now/Next/Later plan, redesign directions when needed, limits.
- **Scanner summary** if code was scanned (command, counts, verified top findings, dismissed
  false positives).
- **Fix handoff** for fix requests: scoped findings with evidence, concrete fix direction,
  affected files/sections, keep-list/exemptions and verification recipe for `awwwards-fix`. No
  edits. The fix log with statuses `Fixed / Left for you / Fixed, not verified` and the
  re-audit delta belong to `awwwards-fix`, because mixing audit and fix logs blurs who
  verified what.
- **Redesign brief** for a new direction, handed off to `awwwards-taste`.

## Quality gate for your own audit

- [ ] Profile, scope, evidence, limits stated before the score.
- [ ] Benchmarked against **3 live Awwwards references** (URLs + date viewed); first 5
  seconds and full scroll sequence judged.
- [ ] `design.md`/ratified spec read when present; documented decisions owned unless they
  break a11y/perf/usability; no missing-spec penalty alone.
- [ ] Chrome audited as world objects (swap/crop/state tests + menu/footer/tab/form captures);
  rhythm triggers countable, exceptions motivated.
- [ ] Dynamic-life table per act; scroll-cinema verified from network/DOM/frames with frame
  budget + lazy/fallback/mobile policy; no hero-only 3D halo.
- [ ] Responsive findings confirmed on fresh loads at each breakpoint and `bp−1px`;
  no-browser claims split certain vs lead; manual checks carry handoff statuses
  Fixed / Left for you / Fixed, not verified.
- [ ] **Video/frame-sequence evidence** used for Motion/Scroll/WebGL; stills-only scores
  labeled `[inferred]`/provisional and capped at 2; key transitions reviewed at 0.1×/frame
  steps; frequency gate and `transitionend`-not-gating-correctness checked.
- [ ] Generic/AI traits listed *before* scoring as *owned* vs *borrowed*; brand-owned not
  flagged. **AI-slop tells** listed with exact strings/locations, or "none found".
- [ ] Caps checked and fired caps stated (pattern collage → Art ≤ 2, Motion/Scroll/WebGL ≤ 2
  if timid, verdict ≤ 7.9, overall ≤ 6.4 "AI-era template with craft").
- [ ] **Frontier gap** line included (what a 9+ site has that this site doesn't + 3
  references); "is this Awwwards level?" answered plainly.
- [ ] No inflated scores: no Art 3 without an ownable world, no Art 4 without reference-level
  comparison; every score has evidence and a reason it is not higher.
- [ ] "What is NOT slop"/ratified decisions written before scoring; owned choices exempted;
  fix directions specific, scoped, repair-never-redesign, with verification recipes and
  keep-list handed to `awwwards-fix` (no edits here).
- [ ] Browser evidence (if tooling): `playwright_audit.js` for axe/overflow/payload/reduced/
  no-JS/fallback at fresh-load `bp` & `bp−1px`; custom controls via state workbench/stress
  matrix (`awwwards-ux/references/state-workbench-and-stress.md`).
- [ ] No invented metrics/checks; inferred items labeled. Strengths and keep-list included;
  findings specific and actionable; top ones ranked by impact × effort; Now/Next/Later plan
  with observable outcomes.
- [ ] Generic signals evidence-based, not taste policing (restraint not punished).
- [ ] Accessibility and performance scored even when visuals impress.
- [ ] Strictly read-only: no project files modified; fixes routed to `awwwards-fix` with
  scope, keep-list, verification recipe; redesigns to `awwwards-taste`.
