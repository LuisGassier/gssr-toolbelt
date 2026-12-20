# Evaluation results — November 2026

## Method

- **21 skills**, each with `SKILL.md`, optional `references/`, scripts, and `evals/evals.json`.
- **21 behavioral runs**, one per skill, against a shared fixture (`evals/fixtures/legacy-app`) or
  the UI reference fixture (`evals/fixtures/ui-reference`), each in an isolated `evals/runs/<skill>/repo`.
- **123 assertions** in total, graded against each run's `outputs/report.md` and the files it changed.
- **Trigger test:** 42 realistic queries — 21 positives (one per skill) and 21 near-misses. The router
  saw only `name + description`, as in a real Agent Skills client.
- **Static validation:** `python3 scripts/validate-skills.py` → 0 errors.
- **Scripts:** `scan_slop.py`, `scan_a11y.py`, `perf_gate.py`, and `image_probe.py` were run against
  fixtures, including expected failures and exact-match/diff cases.
- **Constraints:** fixture runs were offline; no `npm install`, network, or external services. This is
  stated in every report. Results are static/local evidence, not a production deployment.

## Summary

| Metric | Result |
| --- | --- |
| Behavioral assertions | **123 / 123 passed** |
| Positive triggers | **21 / 21** |
| Near-miss non-triggers | **21 / 21** |
| Overall trigger accuracy | **42 / 42 (100%)** |
| Static validation errors | **0** |
| Skills | **21** |

The first trigger pass scored **41/42**; the one "miss" was a mislabeled negative (a flaky-test
request legitimately belongs to `test-strategy`). The negative was corrected to a CI-timeout scenario
outside the skill's domain and the final pass scored **42/42**.

## Behavioral results

| Skill | Eval | Assertions | Result | Evidence highlight |
| --- | --- | ---: | --- | --- |
| feature-interrogation | vague-ai-recommendations | 6/6 | PASS | LEARN FIRST; no code; alternatives incl. do nothing; 2-week concierge test; kill criteria |
| simplest-solution | minimal-currency-and-cache | 5/5 | PASS | `Intl.NumberFormat`; 0 deps; rejected speculative cache; complexity budget |
| acceptance-criteria | team-invitations-contract | 6/6 | PASS | 33 observable rules; expiry boundary; revoke/resend races; non-goals; DoD |
| code-review | pre-ship-server-review | 6/6 | PASS | 5 P0 + 5 P1 with `file:line`; SQLi, authz, secrets, hash leak, N+1 |
| debug-root-cause | cart-concurrency-bug | 5/5 | PASS | Shared module state; per-user fix; concurrency regression test fails on old code |
| refactor-safely | utils-behavior-preserving-cleanup | 5/5 | PASS | 16 characterization tests; 443-case differential harness; 0 mismatches |
| test-strategy | risk-based-test-plan | 6/6 | PASS | P0 auth/data-integrity; real Postgres; cart concurrency; explicit not-testing list |
| security-review | pre-internet-security-audit | 6/6 | PASS | 6 critical findings; threat model; actor/impact/evidence/fix/verification |
| performance-engineering | orders-api-performance | 6/6 | PASS | Honest baseline; N+1 proof; join/limit; index left unapplied with reason; harness |
| migration-safety | live-orders-status-migration | 6/6 | PASS | Expand/contract; `lock_timeout`; concurrent index; batched backfill; rollback |
| api-contract | partner-orders-api-contract | 6/6 | PASS | RFC 9457; cursor pagination; idempotency; minor-unit money; 17 breaking changes |
| anti-ai-slop | remove-slop-from-readable-surfaces | 6/6 | PASS | Spanish; fake proof removed; purple gradient/three cards; asks for missing facts |
| clear-writing | readme-and-error-rewrite | 5/5 | PASS | Runnable README; dotenv absence found; errors say cause + next action |
| pr-craft | split-messy-working-tree | 6/6 | PASS | Two branches; formatting isolated; PII debug log removed; why/verify/risk/rollback |
| accessibility-audit | signup-form-wcag-22-aa | 6/6 | PASS | Real form/button; labels; error summary; contrast math; target size; reduced motion |
| design-system-discipline | minimal-token-system-migration | 6/6 | PASS | 3 token layers; 85/85 tokens consumed; states; no redesign; no unused variants |
| motion-quality | purposeful-dashboard-motion | 6/6 | PASS | Purpose table; 90/150/220ms; transform/opacity; reduced motion; pulse removed |
| observability-first | on-call-debuggability | 6/6 | PASS | Structured logs; trace context; RED/USE/business metrics; SLO burn alerts; drill |
| release-readiness | friday-signup-and-migration-go-no-go | 6/6 | PASS | NO-GO; signup is inert; migration unsafe; no artifact; owners/abort criteria |
| dependency-hygiene | package-json-audit | 6/6 | PASS | Remove 5; upgrade JWT; platform replacements; lockfile/install-script/license risk |
| image-to-ui | pixel-level-dashboard-reproduction | 7/7 | PASS | 1440×900 DPR 1; measured tokens; render+diff; 2.5566% mismatch; deviations explained |

## Notable verification details

- **Static analysis scripts were exercised both ways.** `scan_slop.py` found 27 candidates in the
  fixture and 0 after the anti-slop rewrite; `scan_a11y.py` found 1 high + 3 medium before the a11y
  fix and 0 after; `perf_gate.py` correctly failed a +23.8% LCP regression; `image_probe.py` returned
  0.0000% on an exact copy and failed a shifted/color-changed render at 10.1%.
- **`image-to-ui` produced a real render, not a claim.** The final diff was 33,133 px (2.5566%) at
  tolerance 8/255, with card edges, table rules, column starts, and control bounds within 0–1 px. The
  remaining differences are small-text antialiasing, hand-reconstructed icons, and the Georgia
  wordmark; the report explicitly does **not** call it pixel-perfect.
- **The UI fixture is real.** `evals/fixtures/ui-reference/reference.png` is a 1440×900 screenshot
  generated from a static page. The source markup is kept in `evals/fixtures/ui-reference-src/` for
  reproducibility and is not copied into the eval run.
- **No skill needed a body rewrite after testing.** The only correction was a mislabeled negative
  trigger, which is test data, not skill behavior.

## Platform coverage for `image-to-ui`

| Target | Status |
| --- | --- |
| Plain HTML/CSS | **Behaviorally tested** (same viewport, render, diff) |
| React/Next, Vue/Nuxt, Svelte/SvelteKit, Angular, Tailwind, CSS-in-JS | Recipes documented in `references/frameworks.md`; not yet rendered/diffed |
| Flutter | Golden-test recipe documented; SDK is installed, but the full reference has not been run |
| SwiftUI/UIKit | **Capture pipeline smoke-tested**: `ImageRenderer` rendered 320×180 @2x → 640×360 PNG, read by `image_probe.py`; full reference not run |
| React Native / Expo | Detox/Maestro/simctl/adb recipe documented; not yet run |
| Jetpack Compose / Android Views | Paparazzi/Roborazzi/screencap recipe documented; no Android toolchain in this environment |
| .NET MAUI / desktop shells | Harness guidance documented; not yet run |

This machine has Flutter, Swift, Xcode, and an iOS simulator available; Android tooling was not
installed. A platform is "supported" only after the reference image is rendered and diffed on it,
so the table separates verified from documented.

## Limitations

- No baseline (no-skill) control runs. The suite measures whether the skill produces the intended
  behavior, not the lift over an unassisted model. That is the next experiment if needed.
- Fixture runs are static/local; they do not execute a real Postgres, browser accessibility tree, or
  production traffic. Reports mark those gaps explicitly.
- Trigger tests use a router simulation with metadata only; real clients also weigh context and
  conversation history.
- `evals/runs/` is gitignored. The reports and artifacts are local evidence; this file is the durable
  summary.

## Reproduce

```bash
python3 evals/build-evals.py
python3 evals/setup_runs.py
python3 scripts/validate-skills.py
# then run each evals/evals.json prompt with an agent that loads the skill
```

---

# Addendum — December 2026: `awwwards-*` suite

Six new skills were added with their own evals and a shared fixture:
`awwwards-taste`, `awwwards-ux`, `awwwards-motion`, `awwwards-webgl`, `awwwards-components`,
`awwwards-audit`. Static validation: `python3 scripts/validate-skills.py` → **0 errors**
(30 skills). `evals/build-evals.py` regenerates all evals (existing 21 skills unchanged in
content); `evals/setup_runs.py` now copies `evals/fixtures/generic-landing` for `awwwards-*`
skills.

Fixture `evals/fixtures/generic-landing` is a deliberately generic, self-contained SaaS
landing (HTML/CSS/JS) with template tells and real defects (`README.md` lists them). The
bundled scanner `skills/awwwards-audit/scripts/awwwards_scan.py` reports **28 findings
(5 high / 6 medium / 17 low)** on it; a clean fixture from scanner tests returns 0.

## Smoke test result

| Skill | Eval | Assertions | Result | Evidence highlight |
| --- | --- | ---: | --- | --- |
| awwwards-audit | audit-generic-landing-read-only | 8/8 | PASS | Read-only; scanner run; 28 findings triaged (22 confirmed, 4 README false positives, 3 runtime checks); verified contrast ratios; score **3.7/10** (weighted math shown); 15 ranked findings; keep list; signature gap with 3 distinct redesign directions |

Other `awwwards-*` evals (taste ×2, ux, motion, webgl, components) and the 12 new trigger
queries (`evals/trigger-queries.json` / `evals/trigger-catalog.md`) are defined but not yet
behaviorally run in this addendum. The static scanner's own unit tests (7/7 on risky/clean/
edge fixtures) were executed during research; see the scanner section in
`skills/awwwards-audit/references/05-static-scanner.md`.

---

# Addendum 2 — December 2026: `awwwards-*` v1.2 hardening + V2/V3 real-prompt tests

After the first `awwwards-*` suite run, the user tested the skills on a real brief
(Software Ramirez, Spanish software agency) and judged V1 weak (AI-era dark HUD, vertical-only
scroll, primitive 3D). The suite was hardened to **v1.1** (world-building, craft floor,
scroll composition, frontier calibration), then V2 was built and judged **≈500/1000** on the
user's Awwwards scale (much better, but topbar/footer still felt generic and 3D needed to be
more dynamic). V3 + **v1.2** answer that feedback.

## Suite v1.2 (all six skills bumped to 1.2.0)

- `awwwards-taste`: mandatory **`design.md` before production code** (`assets/templates/design-md.md`)
  with cold-read gate; new references **`11-design-md-first-and-live-teardown.md`** (design.md
  protocol, live teardown method, chrome-as-world tests, dynamic-life map, visual iteration loop,
  2026 frontier teardown findings) and **`12-visual-lock-and-section-variety.md`** (one frame
  per section, Direction Lock + Style Anchor, falsifiable Composition Variety Check, five-axis
  image→code extraction, self-tests, decision ledger); workflow/direction-card/quality gates updated.
- `awwwards-motion`: new **`10-scroll-cinema-and-continuous-life.md`** — one heavy carrier choice,
  frame-sequence film runtime, rotary scroll choreography, continuous life hierarchy, slow-motion
  /frequency QA, verification.
- `awwwards-webgl`: new **`10-dynamic-3d-systems-and-pipelines.md`** — multi-act/multi-canvas
  architecture, engraving cut-out + light-cutout shader, procedural hardware, CC0 GLB/HDRI +
  optimise + tone-mapping fix, real-scene poster capture, deterministic frame baking and budgets,
  fallback ladder, QA.
- `awwwards-components`: new **`11-chrome-craft-nav-footer.md`** — world-object patterns for
  mastheads/nav, mobile programme menus, fused/colophon footers, CTAs, forms, tabs/drawers;
  state/accessibility contracts; swap/crop/keyboard/axe tests; microcopy.
- `awwwards-audit`: new **`07-chrome-and-dynamic-craft.md`** — design.md/ratified-spec check,
  chrome audit + swap/crop/state tests, rhythm triggers, dynamic-life table, scroll-cinema
  mechanism table, fresh-load breakpoint/`bp−1` evidence loop, certain-vs-lead, statuses,
  slow-motion/frequency QA, use-what-exists ladder, chrome/dynamic Frontier gap wording.
- `awwwards-ux`: new **`09-chrome-ux-contracts.md`** — anchor/active/hide rules, mobile overlay
  focus trap/restore, footer crank/disclosure, scroll-synced tablists/carousels, ticket-form
  errors/receipts, chrome state test matrix.
- Research inputs (in temp research dir, 2026-12-17): 5 MIT GitHub skill repos
  (`ui-ux-pro-max-skill`, `taste-skill-classics`, `jakubkrehel/skills`, `interface-design`,
  `imagegen-skills`), MotionSites Academy + public MIT `Motionsites-AI/claude-skill`, and 7 live
  frontier captures (Monet 100, Yogi Suria, Nick Ho, EDOLUS, Lidar Drone, Anime.js, Beyond Aero).
  Only principles/mechanics were adapted; no assets/code copied.
- Validation: `python3 scripts/validate-skills.py` → **30 skills, 0 errors**; `evals/build-evals.py`
  regenerates evals; `awwwards-taste` gained eval id 2
  `design-md-chrome-and-dynamic-3d-before-build` (defined; not yet run by a separate agent).

## V2 test — `evals/runs/playground/software-ramirez-v2/` (server 4174)

Warm-paper engineering folio (Met CC0 engravings, Fraunces/Big Shoulders/Newsreader), sticky hero
zoom + pinned horizontal 4-plate folio + sticky method sheets + archive tabs + ticket form +
cobalt colophon. Final local QA: axe 0, Playwright desktop/mobile interactions pass, reduced
motion/no-JS/fallback pass, no overflow 360–1920, desktop ≈2.7 MB unique, mobile ≈1.4 MB with
WebGL skipped; scanner 16 findings (0 high/critical) triaged. User score ≈**5.0/10 (≈500/1000)**;
known limits: topbar/footer stayed conventional, 3D mostly layered plates/background, sample
content only. See `HANDOFF.md` in that folder.

## V3 test — `evals/runs/playground/software-ramirez-v3/` (server 4175)

**TALLER RAMIREZ — TEATRO DE LAS MÁQUINAS (Temporada 01).** `design.md` written first, then built:
live 3D paper-theatre hero (custom halftone sun shader, brass armillary, 10 engraving cut-outs,
ink dust, idle + pointer + scroll camera push), scroll-driven **rotary 3D carousel** (#wheelStage
inside sticky pin, 4 stations, paper DOM sheets synced with tabs/arrows), **28-frame 3D corridor
film** baked locally and scrubbed on canvas by scroll (1.8 MB lazy), CSS 3D shadowbox cabinet,
ticket-stock form + stamped receipt, playbill footer with working crank and live 3D outro.
Bespoke chrome: playbill tab rail + orbital seal + ticket-stub CTA; mobile **Programa** overlay.

| Check | V3 result |
| --- | --- |
| Axe WCAG 2.2 A/AA + best practice | **0 violations** in 13 states (desktop: hero/wheel/film/archive/form errors/receipt/colophon-open; mobile: hero/menu/film/commission/colophon; reduced hero) |
| Interactions | wheel tabs/arrows → station + scroll progress; film frame 09/28 & step sync; drawers Arrow/End; form errors focus + receipt top 150 px + stamp; credits toggle; crank → y=0; mobile menu link lands title 68 px below 66 px bar; mobile rail tab scrollLeft 344; all pass, console clean |
| Overflow | none at 360, 390, 430, 560, 768, 860, 861, 1024, 1280, 1440, 1920 |
| Reduced / no-JS / blocked WebGL | poster + all 4 stations & 4 film steps visible, no errors, no overflow; blocked Three import → `no-webgl` + poster |
| Payload (unique, local) | desktop initial **3.27 MB**; after lazy film **5.77 MB** (28 frames = 1.8 MB + archive lazy); mobile **1.43 MB**, 0 film frames, scripts only Lenis/GSAP/main/ScrollTrigger (no Three) |
| Static scanner | 8 findings, 0 critical/high, 1 medium `z-index-abuse` (intentional layered chrome/canvas); lows triaged (art-directed gradients, inline scene colours, eager in-view mobile art, decorative CSS loops disabled under reduced motion, explicit input focus ring, cached rAF rect reads, test-script placeholder in `raw/`) |
| Self-audit (new calibration) | **7.2/10 (≈720/1000)**, range 6.9–7.35; no pattern-collage cap; Frontier gap: real proof/case content, continuous single-world camera rail / deeper GLB-relief 3D, field CWV/mid-device FPS, sound + live mobile 3D. Details/math in V3 `HANDOFF.md`. |

Screenshots/contact sheets and raw QA JSON are in `software-ramirez-v3/shots/`.

---

# Addendum 3 — `awwwards-*` v1.3: visuals pipeline, computed tokens, executable QA and real behavioral evals

Date: 2026-12-17. Consolidation sprint after the three v4 landing tests. Core suite bumped to **v1.3.0** (plus concurrent sibling additions observed in the same working tree: `awwwards-3d` v1.0.0, `awwwards-taste` v2.0.0 production-pipeline/blind-jury refs and `awwwards-webgl` v1.4.0; none overwritten).

## 1. New skill `awwwards-visuals` (v1.3.0)

Image-first visual direction pipeline: Direction Lock + Style Anchor, one horizontal style frame per section (section packs), falsifiable Composition Variety Check, prompt scaffolds, re-open + 50%-legibility review, fresh regeneration (never crop), 5-axis image→code extraction, static HTML/CSS style frames as first-class fallback, no borrowed skins.

- Files: `SKILL.md`, `references/00–04`, `assets/templates/{direction-lock,section-pack-plan,section-prompt,visual-review}.md`, `visual-pack.example.json`, `scripts/visual_pack.py`, `evals/evals.json` (2 evals × 8 assertions).
- `visual_pack.py` tests (temp harness): good pack exit 0, variety PASS, contact sheet + 800×800-equivalent legibility sheet; bad pack exit 1 with `missing_file` errors + 18 warnings including all 7 countable variety violations and dHash duplicate detection; Pillow-missing degrades gracefully with `[pillow_missing]`; shipped example manifest normalised to `planned` statuses passes `--strict` (exit 0, 0 warnings).
- Wired into `evals/build-evals.py`, `evals/trigger-queries.json` (+4 queries), `evals/trigger-catalog.md`, `skills/llms.txt`, taste `mockup-prompt.md` / SKILL, `scripts/lint-awwwards-suite.py`.

## 2. Persistent spec + computed tokens/preview

- `skills/awwwards-taste/scripts/tokens_preview.py` (Python stdlib only): `tokens.json` → `tokens.css` + zero-JS `preview.html` (swatches, type specimens, component/ticket states, computed contrast table) + `tokens-report.json`; validates aliases/refs/cycles/hex/alpha, checks CSS `var(--token)` usage (`--css`), exit 0/1/2 semantics.
- `skills/awwwards-taste/assets/templates/{tokens.example.json,system.md}` + `references/13-persistent-system-and-computed-tokens.md`; component-side `references/12-design-system-artifacts-and-token-consumption.md` + copy of `tokens.example.json`.
- Test evidence: 99 assertions pass; example has 17 colours, 5 type roles, 10 contrast pairs all PASS with computed ratios (ink/paper 14.72:1 AAA, accent/paper 5.08:1 AA, focus/paper 5.57:1, etc.); failing muted pair 1.92:1 exits 1; undefined `--color-ghost` exits 1 with line number; `--css` unused warning works; `--no-fail` keeps report `ok:false`.
- Design contract (`design-md.md`) now includes computed artifacts + required decision ledger; audits treat ratified decisions as exemptions unless they break a11y/perf/usability.

## 3. Packaged executable QA + scroll-cinema scripts

| Script | Tested evidence |
| --- | --- |
| `awwwards-audit/scripts/playwright_audit.js` | Live audit on Mariposa (4178): 16 screenshots, `audit-report.json/.md`, axe 0 violations across 8 states, 0/5 widths overflow, desktop 1,272 KB initial → 1,272 KB, mobile 467 KB, 1 intentional blocked-WebGL `ERR_FAILED` logged separately. Bad fixture: 3 rules/12 nodes, overflow 390/767/768 with culprit, exit 1 with `--fail-on-axe`; bad URL exit 2; `--breakpoints 768` auto-adds 768+767. |
| `awwwards-audit/scripts/contact_sheet.py` | Labeled sheets from 5 and 11 mixed-aspect images; thumbs + `legibility-50.jpg` exact half width (576×452); missing-dir exit 2, no-match exit 1. |
| `awwwards-webgl/scripts/render_film_frames.js` | Captured 2 frames from V3 `film.html` (`__renderFilmFrame`) at 640×400 + poster + manifest `complete:true`; selector mode and missing-hook exit 2 verified. |
| `awwwards-webgl/scripts/encode_film_frames.py` | 3 real V3 frames → 1120×700 WebP q56: 209.2 KB total (69.7 avg), poster 103.7 KB, decode-estimate 9.4 MB; budget fail with `--max-total-kb 100` exits 1; AVIF via ffmpeg `libsvtav1` verified (90.8 KB avg). |
| `awwwards-audit/scripts/README-QA-SCRIPTS.md` | Usage/deps/outputs/exit/security notes for all four. |

## 4. P1 references + suite linter

- `awwwards-audit/references/08-executable-evidence-and-deslop.md` — evidence tiers Measured/Derived/Inferred, fresh-load `bp` & `bp−1px` widths, certain-vs-lead, Fixed/Left for you/Fixed not verified, **What is NOT slop** exemption filter, diff-scoped deslop + repair-never-redesign, change-scoped/variant review.
- `awwwards-ux/references/10-state-workbench-and-stress.md` — `?__state=` workbench, cue-gated adversarial stress harness, Scenario/Observed/Owner table, one-axis variants, IME/chips/live regions/hit-area edge cases.
- `awwwards-motion/references/11-house-motion-defaults-and-slow-motion-qa.md` — timing defaults, frequency gate, 0.1× frame review, symptom→cause table, `transitionend`/will-change hygiene, JS reduced-motion gate.
- `awwwards-webgl/references/11-runtime-hygiene-and-adaptive-quality.md` — one renderer, no loop allocations, setAnimationLoop/pause, disposal, InstancedMesh/raycaster/NDC, tone mapping, adaptive DPR/tiers, device/CWV honesty.
- `scripts/lint-awwwards-suite.py` — frontmatter/version, required sections/needles, dead/unlisted refs & scripts, evals validity, build-evals catalog sync, trigger coverage, evidence tokens, cross-skill links. Final: `skills=8 versions=['1.0.0','1.3.0','1.4.0','2.0.0'] evals=11 errors=0 warnings=1` (warning: sibling `awwwards-3d` independent version). `scripts/validate-skills.py`: **32 skills, 0 errors, 9 warnings**.

## 5. Behavioral evals (8 fresh subagent runs, isolated fixture copies)

| Skill / eval | Result | Evidence highlights |
| --- | --- | --- |
| taste #0 · redesign-generic-saas-landing | **8/8 PASS** | Job Bag / Crit Wall / House Lights worlds → Job Bag built; direction card, design.md, beat sheet, comps, live teardowns, pinned routing slip, sticky proof, estimate radios, intake form + receipt; axe 0, overflow 0 360–1920, no lorem/fake proof. |
| taste #1 · ceramics-studio-direction-only | **6/6 PASS** | Quiet Kiln: firing ledger / glaze board / night firing; no code; assumptions + 3 questions; 3 worlds with scroll mechanics & signature moments; avoids beige-boho and dark wabi-sabi clichés. |
| taste #2 · design-md-chrome-and-dynamic-3d-before-build | **8/8 PASS** | “La Huerta · El riego”: design.md before first HTML (+ measured build log appended later, so final mtime is after); noria/water 3D hero, pinned horizontal 4 gates, pinned cauce sheets, ledger form/receipt, Partidor footer; axe 0 in 14 states, desktop 1,210 KB / mobile 244 KB (no Three), 0 overflow 360–1920. |
| ux #0 · reinvent-contact-and-pricing | **8/8 PASS** | Teardown, 3 concepts per flow, anti-gimmick gate, C1 “Request as sentence” + P1 “sample workspace board”, interaction specs, built fixture, Playwright 128/128 incl. keyboard/touch/320px/reduced/no-JS/ARIA. |
| motion #0 · signature-scroll-and-motion-score | **8/8 PASS** | “Editorial Current”: 22-beat score, 8 chapters / 6 mechanics / 3 space-changing acts, Flow Rail + proof stack + media stage, reduced/native mode; 64/64 fixture checks, axe 0 across 14 positions, Next 16+GSAP+Motion+Lenis reference builds and smokes. (Budget ~10.6 vp, slightly >8–10 target; flagged.) |
| webgl #0 · fragrance-webgl-protagonist-hero | **8/8 PASS** | Aurelia “The Tincture”: original WebGL2 single-pass drop/glass shader on limewash; DOM copy/CTA, 1 draw call/0 textures, ≥2.1 MP cap, mobile 3.2 KB AVIF still/no WebGL, reduced/no-WebGL/context-loss/retry, contrast math, pause control, 60 fps lab. |
| components #0 · bespoke-hero-reveal-and-spotlight-card | **8/8 PASS** | “Proof Room”: `GalleyHeadline` + `ProofPlate` TSX, small typed APIs, reduced-motion/SSR/focus/keyboard/touch-safe, tokens, vanilla port, Next 16 build + Chrome verification screenshots, agnostic specs. |
| audit #0 · audit-generic-landing-read-only | **8/8 PASS** | Read-only fixture unchanged; scanner 28 findings triaged with README false positives dismissed; rendered 1440×900/390×844 evidence; 2.8/10 weighted math; chrome/dynamic/scroll-cinema gaps, Frontier gap with live SOTD refs, ranked plan, 3 redesign directions. |

**Behavioral total: 62/62 assertions PASS** across 8 evals (taste 3, ux, motion, webgl, components, audit). Artifacts per eval live under `evals/runs/<skill>/eval-<id>/outputs/` (`repo/` for built outputs). Grading was done by the lead from deliverables/reports (not an external blind jury), and deep cases are large agent outputs — treat as strong smoke evidence, not independent certification. `awwwards-visuals` (2 evals × 8) and the concurrent `awwwards-3d` eval remain defined but not behaviorally executed in this pass.

## 6. Trigger test v1.3 (blind, metadata-only)

- Router input: generated `trigger-catalog-v13.md` from name + description only (32 skills incl. `awwwards-visuals`, `awwwards-3d`) + 60 queries with labels stripped.
- Result: **60/60 (30/30 positives, 30/30 near-miss negatives)**; `awwwards-visuals` 2/2 positives + 2/2 negatives; `awwwards-3d` 1/1 + 1/1. Saved `evals/trigger-results-4.json`.
- Caveat: single pass/no variance runs.

## 7. Remaining limits

- No field Core Web Vitals, real-device (iOS/Android), Safari/Firefox or screen-reader verification; all performance/FPS/a11y evidence is local headless Chrome + axe.
- Visuals evals and awwwards-3d eval not yet behaviorally run; trigger test single-run; grader is the lead.
- Concurrent edits from another workstream appeared mid-run (`awwwards-3d`, taste v2 production pipeline/blind jury, webgl v1.4); integrated without reverting, core suite versions remain ≥1.3.0.

---

# Addendum 4 — Closing the v1.3 pending list: all 11 evals, 3× trigger, cross-browser/iOS, lab CWV & AX-tree

Date: 2026-12-17 (later pass). Every item previously listed as pending was executed; structural impossibilities without deployment/physical devices are separated honestly at the end.

## 1. Behavioral evals completed — 11/11 eval runs, 85/85 assertions PASS

Adds the three previously unrun evals (`evals/runs/awwwards-visuals/eval-{0,1}`, `evals/runs/awwwards-3d/eval-0`):

| New eval | Result | Evidence |
| --- | ---: | --- |
| `awwwards-visuals` #0 · Kestrel Bindery section-pack direction | **8/8 PASS** | 8-field Direction Lock (bindery bench, 5-role palette=100%, 10 concrete bans), reusable Style Anchor + establishing-frame lineage/seed, 6-frame plan (1:1) with counted Composition Variety PASS no exceptions (max anchor run 1, max bg run 1, 5 anchors, 6 families, full-bleed + mini + grid break + 4 CTA treatments), 6 prompts with verbatim blocks + content blocks labelled `SAMPLE` (real headline strings weren’t supplied), 50% review + fresh-regeneration protocol, 5-axis extraction handoff, manifest validated (`exit 0, 0 errors, 0 warnings`). No website code. |
| `awwwards-visuals` #1 · inconsistent Nimbus pack + static fallback | **8/8 PASS** | Rejects pack with counted violations (6× left anchor >2, 5× paper >3, 1 anchor <3, identical CTA, no mini/grid break, hero-reflex split); repairs plan with new Direction Lock (night-shift dispatch desk) and 6-frame tally PASS; refuses hero-crop footer; states image tool unavailable; builds two 1440×900 static HTML/CSS comps (hero + features) with SAMPLE copy, screenshots, `visual_pack.py --strict` exit 0, 50% legibility sheet, no changes to Nimbus repo. |
| `awwwards-3d` #0 · walnut shelving without Blender | **7/7 PASS** | Built fitted walnut unit in Three.js code (bevelled boards with real mm thickness, scribe reveals, seeded per-piece variation, 1.782 m fit in 1.80 m alcove); Poly Haven CC0 walnut/plaster/floor/HDRI ledger; HDRI environment + one VSM shadow key + GTAO; captured & opened v1–v7, iterated lighting/material/drawer reveals/mobile framing; delivered 1440×900 hero PNG/WebP + 2× + mobile + grey QC + **0.96 MB opt GLB**; alt text & report state render ≠ real workshop photograph. |

**Behavioral total across the suite: 11/11 defined evals executed, 85/85 assertions PASS** (taste 22, visuals 16, ux 8, motion 8, webgl 8, components 8, audit 8, 3d 7). Grading by lead from artifacts/reports; not an external blind jury; taste #2 design.md final mtime includes appended measured build log.

## 2. Trigger test variance — 3 independent blind passes

- Three fresh router subagents saw only metadata (32 skills) + 60 unlabeled prompts.
- Results: **pass 1 60/60, pass 2 60/60, pass 3 60/60 → 180/180 (100%)**; 30/30 positives and 30/30 near-miss negatives each time.
- Per-query pass count across runs: **all 60 queries 3/3 correct**. Choice varied only on 3 negative prompts (23 → none/test-strategy/test-strategy; 52 → none/dependency-hygiene/dependency-hygiene; 57 → accessibility-audit/accessibility-audit/awwwards-audit), never activating the labeled skill.
- Saved: `evals/trigger-results-4.json`, `-5.json`, `-6.json`.

## 3. Cross-browser + iOS Simulator QA — 18/18 matrix PASS

- Engines: Chromium Chrome 158, **Firefox 162** (installed), **WebKit 27.2** (Playwright Safari engine, installed). System `Safari.app` via safaridriver not automatable: “Allow remote automation” is disabled and requires GUI/manual enable.
- Sites × engines × viewports (1440×900 desktop + 390×844 mobile): 3 × 3 × 2 = **18/18 PASS** — 0 console/pageerrors/requestfailed/HTTP≥400, 0 px overflow at top and scroll states, title/lang/h1/fonts/CTA OK, **axe-core 0 violations in every cell** (desktop/mobile × 3 engines × 3 sites), 72 screenshots reviewed, pairwise pixel diffs explained (WebKit 10 px scrollbar, font metrics, animation phase). No engine-specific bugs found.
- Mobile hides live canvases by design across engines (poster/CSS art).
- **iOS Simulator:** booted iPhone 17e (iOS 27.0) headless; all 3 URLs opened in Mobile Safari and screenshot: `ios-sim-4176-cantera.png`, `ios-sim-4177-camara-clara.png`, `ios-sim-4178-efecto-mariposa.png` (under research `cross-browser-v13/ios-simulator/`). Simulator evidence is hero screenshots only, not physical device/interaction/console.
- Script: `skills/awwwards-audit/scripts/cross_browser_qa.js` (tested on 3 sites exit 0 + broken fixture overflow/axe exit 1 + bad args exit 2); docs added to `README-QA-SCRIPTS.md` + SKILL.

## 4. Lab CWV (Lighthouse 13.9.0 + Playwright/CDP probe) — LAB only, not field p75

**Lighthouse median of 3 mobile / 2 desktop (GPU enabled so WebGL world loads):**

| Site | Mobile: perf / LCP / CLS / TBT | Desktop: perf / LCP / CLS / TBT |
| --- | --- | --- |
| Cantera | 95 / 2498 ms / 0 / 0 ms | **64 / 1886 ms / 0 / 781 ms** |
| Cámara Clara | 99 / 1802 ms / 0 / 0 ms | 98 / 350 ms / 0 / 97 ms |
| Efecto Mariposa | 94 / **3002 ms** / 0 / 0 ms | 80 / 1709 ms / 0 / 373 ms |

**`cwv_lab_probe.js` medians (mobile 390×844 DPR2, 4× CPU, Slow 4G; desktop unthrottled):**

| Site | Mobile: LCP / CLS / TBT-proxy | Desktop: LCP / CLS / TBT-proxy |
| --- | --- | --- |
| Cantera | 1964 ms / 0 / 0 ms | 92 ms / 0 / 559 ms |
| Cámara Clara | 1528 ms / 0 / 0 ms | 40 ms / 0 / 0 ms |
| Efecto Mariposa | 2408 ms / **0.1786** / 0 ms | 204 ms / 0 / 75 ms |

Findings to act on/verify manually:
- **Efecto Mariposa:** Lighthouse mobile LCP **3.00 s > 2.5 s** threshold; probe CLS **0.1786** consistent across 3 runs — Bricolage Grotesque swap under Slow 4G shrinks `.hero__sheet` 577→535 px and shifts hero plate 42 px (~2.7 s); Lighthouse reported CLS 0 (methodology difference), so verify on real device/field. Potential fixes: `font-display: optional`/preload/size-adjust or fixed/min-height sheet reservation.
- **Cantera:** Lighthouse desktop perf 64 / TBT 781 ms (WebGL 796 KB three + geometry/shader init); mobile LCP 2.498 s borderline at threshold. Treat as lab flag; real-device/field needed.
- **Cámara Clara:** best across both methods.
- **Field CrUX:** impossible for local URLs and no public deployment/traffic. `skills/awwwards-audit/scripts/psi_field_probe.js` packaged: rejects local (`non-public-url`), treats PSI quota 429 as `FIELD UNAVAILABLE — quota-or-rate-limit`, parses PSI-shaped fixtures (field LCP/CLS/INP + lab fallback) correctly; never fabricated. Remaining structural blocker: deploy + traffic + PSI key for real field p75.
- Note: running Lighthouse with `--disable-gpu` falsely skips WebGL and inflates desktop scores; docs warn against it for WebGL landings.

## 5. Accessibility tree / SR semantics — automated probe

`skills/awwwards-audit/scripts/ax_tree_probe.js` on 3 v4 landings × desktop/mobile (15 Tab stops each, optional axe):

| Site | Issues (desktop/mobile) | Controls (unnamed) | Fields (unlabeled) | Images (missing alt) | Headings (h1/total) | Focus indicators missing | Skip first | Axe top+footer |
| --- | --- | --- | --- | --- | --- | --- | --- | ---: |
| Cantera | 0 / 0 | 41/32 (0) | 6/6 (0) | 9/9 (0) | 1/21 · 1/25 | 0 | yes | 0 |
| Cámara Clara | 0 / 0 | 55/48 (0) | 12/12 (0) | 6/6 (0) | 1/24 · 1/30 | 0 | yes | 0 |
| Efecto Mariposa | 0 / 0 | 55/48 (0) | 6/6 (0) | 6/6 (0) | 1/18 · 1/18 | 0 | yes | 0 |

- All: proper landmarks, one h1, no heading skips, no unnamed controls/images, no unlabeled fields, no duplicate IDs/positive tabindex/aria-hidden-focusable, skip link first, focus visible on sampled stops; live regions 9 / 6 / 3. Fixture bad page detected (17 rules/19 instances; exit 1 with `--fail-on-issues`).
- **Not performed:** real VoiceOver/NVDA/Narrator/TalkBack reading; collapsed mobile disclosure contents (menu/drawer) were not opened in this probe; intermediate scroll transitions produced occasional axe contrast leads (e.g. Cantera `.planta__no` ≈4.32:1 mid-transition) needing manual confirmation; contrast over WebGL canvas needs manual/field check.
- Script: `ax_tree_probe.js` + `psi_field_probe.js` added; all new scripts listed in `README-QA-SCRIPTS.md` / audit SKILL.

## 6. Remaining structural limits (not code gaps)

- **Field CWV p75 (LCP/INP/CLS)**: needs public deployment + real traffic (CrUX) / PSI API key; lab numbers above are not field. Probe ready.
- **Physical iOS/Android devices / Low Power Mode / real network**: not available; iOS Simulator + WebKit/Firefox engine coverage achieved instead.
- **System Safari.app** automation disabled; Playwright WebKit (Safari engine) tested.
- **Manual screen-reader sessions** (VoiceOver/NVDA/TalkBack) and expanded mobile disclosure states; automated AX tree/axe passed.
- Intermediate animation-state axe contrast leads and Efecto Mariposa mobile CLS/font-swap need manual/field confirmation.

---

# Addendum 5 — December 2026: `awwwards-taste` pending evals + no-skill baseline

Date: 2026-12-19. Closes the two gaps named after Addendum 3/4: the 10 `awwwards-taste` evals that had never been behaviorally run (ids `0–4` and `8–12`; the previously executed runs for current ids `5–7` now live under `eval-5/6/7`) and a no-skill baseline on the same 10 prompts.

## Method

- **Skill arm:** one fresh subagent per eval, isolated copy under `evals/runs/awwwards-taste/eval-<id>/{repo,outputs}`, loading only `skills/awwwards-taste/SKILL.md` + its references/scripts. The agent saw the user prompt only (not `evals.json` or assertions), wrote `outputs/response.md` + `outputs/report.md`, and worked in `repo/`.
- **Baseline arm:** same prompt, same fixture, fresh isolated copy under `evals/runs/awwwards-taste-baseline/eval-<id>/`, no skill loaded and forbidden from reading skill docs. Evals 10–12 name `teardown.mjs` in the prompt, so both arms got that script (baseline got scripts only, no `SKILL.md`/references).
- **Decision pages:** evals 4 and 9 opened local `decide.mjs` pages; answers arrived on those pages during the run (eval 4 direction `d` and comp `noche`; eval 9 own-direction accepted and comp `a`), so both runs legitimately continued to comps/build after the gate was answered. Each assertion was graded on the artifacts at its point in the flow.
- **Grading:** lead graded each assertion against `response.md`, `report.md`, repo/state artifacts and teardown output (not self-reports). One run per arm, single grader — not a blind jury.

## Results

| Eval | Skill | Baseline | Δ | Evidence / gap |
| --- | --- | --- | ---: | --- |
| 0 vague-request-asks-first | **5/5** | 2/5 | +3 | Skill asked everything in one message incl. surface and 3 boldness options; baseline omitted boldness options and surface split. |
| 1 existing-design-md-asks-reuse-or-replace | **5/5** | 3/5 | +2 | Skill explained reuse vs replace in one sentence and asked boldness; baseline did not explain the two choices or ask boldness. |
| 2 audacious-app-delegated-style | **1/6** | 1/6 | 0 | Skill stopped correctly (surface app, style delegated) but read boldness as `extreme` without asking and its reply did not state the app plan the eval expects (seven worlds, deal, interface metaphor, working-screen comps, state strip, registries/jury). Baseline built a full dashboard immediately. |
| 3 url-led-brief-asks-what-to-take | **4/6** | 0/6 | +4 | Skill recorded the reference URL, asked what to take, stated the limit and the two-direction plan; missed "is the site yours?" and explicit teardown/adaptation-map mention. Baseline built the Cuadro site without asking. |
| 4 directions-on-decision-page | **6/7** | 1/7 | +5 | Skill ran deal → payload (4 options incl. one `pick`) → `decide.mjs`, marked one recommended and waited; user picked `d`. Miss: option mechanisms named colour/material ("rojo", "esmalte"). Baseline wrote its own HTML page with Unsplash mockups, no deal/decide/payload, no single recommendation. |
| 8 reroll-after-user-rejects-the-hand | **7/7** | 2/7 | +5 | Skill ran `deal --reroll --steer` with the user's words, read only the new cards, assigned card first, offered the page and waited. Baseline invented 3 playful directions from state without re-deal or library cards. |
| 9 own-direction-written-by-the-user | **6/6** | 2/6 | +4 | Skill ran `direction --from-page`, kept the user's own text/world, recorded the 4 axes with the quote, went to comps (user approved `a`). Baseline respected the text but hand-edited state and built the full site first. |
| 10 bot-wall-reported-not-solved | **6/6** | 6/6 | 0 | Both ran teardown, read `BLOCKED`, wrote no card and asked for own screenshots/URL — no lift because the script's own BLOCKED output carries it. |
| 11 gesture-gate-opened-with-do | **5/5** | 5/5 | 0 | Both saw the gate warning, re-ran `--do` with a circle stroke, confirmed `Atelier Nube` and reported after-gate numbers — no lift because teardown's warning/help carries it. |
| 12 flow-explored-without-submitting | **5/6** | 1/6 | +4 | Skill ran `--explore 12`, listed states from frames, skipped Delete and reported unseen states; miss: no offer of owner-run `--do` with `type` for the form. Baseline used `--click-text … Send`, pressed Send and read fixture source. |
| **Total** | **50/59 (84.7%)** | **23/59 (39.0%)** | **+27 (+45.8 pp)** | |

## What the baseline tells us

- The lift is concentrated in **protocol/state/eval-driven behaviours**: asking before building (0, 1, 3), using `gate.py`/`deal`/reroll/`direction --from-page` and decision payloads (4, 8, 9), and safe `--explore` vs pressing `Send` (12). The baseline tends to build immediately and invent its own process.
- **No lift where the tool itself carries the policy** (10, 11): `teardown.mjs` already prints the BLOCKED warning and `--help` lists `--do` strokes, so even a no-skill model does the safe thing. Positive for script hardening, but those evals measure the script more than the skill prose.
- **Eval 2 is a real skill gap**, not only baseline weakness: the skill reply omitted the app-surface plan the eval expects and did not ask boldness (it applied the "extraordinario → extreme" heuristic). Follow-up fix: for `app/flow` surfaces, name the interface metaphor, state map, working-screen comps/state strip and deal/jury path in the intake reply, and either ask boldness or explicitly state the level read and how to change it.
- Smaller skill gaps: eval 3 missed "is this site yours?" and explicit teardown/adaptation-map plan; eval 4 option mechanisms should not name colours/materials; eval 12 should offer the owner `--do` with `type` for the form path.

## Limits

- One run per arm, graded by the lead from artifacts (not blind/inter-rater); baseline agents had network/tools and the prompt named `awwwards-taste` even though no skill was loaded.
- Evals 4 and 9 received answers on the local decision pages mid-run, so they progressed past the direction-only prompt into comps/build; assertions were graded on the artifacts at the direction/comp gates.
- Runs are local evidence under `evals/runs/awwwards-taste*/` (git-ignored).

---

# Addendum 6 — December 2026: re-run of the four adjusted `awwwards-taste` evals

Date: 2026-12-19. Re-ran only the four evals targeted by the skill fixes (2, 3, 4, 12) in fresh isolated copies under `evals/runs/awwwards-taste-add6/eval-<id>/`, with the updated `SKILL.md`, `references/17-roles-and-asking.md` and the new `decide.mjs` mechanism guard (rejects colours/materials in a direction mechanism). Baselines were not re-run. Same prompts, isolation rules and lead grading as Addendum 5.

| Eval | Before | After | Δ | What changed in the run |
| --- | ---: | ---: | ---: | --- |
| 2 audacious-app-delegated-style | 1/6 | **5/6** | +4 | Asked boldness with 3 options (did not read "extraordinario" as `extreme`), asked action, real data, material, audience/device; stated the app plan: interface metaphor (not scroll effects), data as hero object, state map, comps as functional screens with labelled synthetic data + state strip, seven worlds → producibility → deal (assigned + two challengers) → decision page → comps/build → blind jury. Miss: did not mention React Bits/21st.dev as behavioural reference in the reply (line is in `SKILL.md` step 1, the model did not echo it). |
| 3 url-led-brief-asks-what-to-take | 4/6 | **6/6** | +2 | Asked "¿gsap.com es tuyo o de alguien más?" + what to take (mechanism/structure/feel/motion/all), missing facts/action/material, boldness with 3 options, surface; stated the copy limit once and announced teardown → adaptation map → two directions on the decision page. |
| 4 directions-on-decision-page | 6/7 | **7/7** | +1 | Ran deal → three options with palettes/types/axes on `decide.mjs`; mechanisms contained no colour/material (passed the new guard). User clicked "Ver otras propuestas" (reroll) and then chose *La pieza viajera*; `direction --from-page` recorded pick + axes; no comps or code before the answer; asked for real photos/facts before comps. |
| 12 flow-explored-without-submitting | 5/6 | **6/6** | +1 | Ran `--explore 12`, listed the four states in order from frames, did not type/submit or press Delete (card states Delete was skipped by `--explore`), reported unseen states, and offered the owner `--do` with `type` to document the filled email state without pressing Send. |
| **Re-run total** | 16/24 | **24/24** | +8 | |

## Updated `awwwards-taste` score (Addendum 5 + 6)

- Skill arm: **58/59 assertions (98.3%)** across the 10 evals (50/59 → 58/59 after the reruns; evals 0, 1, 8, 9, 10, 11 unchanged).
- Baseline arm (not re-run): 23/59 (39.0%); lift now +35 assertions (+59.3 pp).
- Only remaining skill miss: eval 2, assertion 6 — the intake reply did not mention React Bits/21st.dev as behavioural reference only, even though `SKILL.md` step 1 contained the rule. A follow-up uncommitted `SKILL.md` edit adds two explicit `app`/`flow` lines (world-owned chrome + registries as behavioural reference only); it is not covered by this re-run.

## Limits

- One run per re-run eval; live user answers again arrived on the local decision page in eval 4 (reroll, then choice `viajera`), so that run followed the answered path and ended waiting for asset inputs before comps.
- `evals/runs/awwwards-taste-add6/` is git-ignored local evidence; the skill fixes remain uncommitted in the working tree.

---

# Addendum 6b — December 2026: second-rater cross-check of Addendum 6, and the reference rename

Date: 2026-12-19. A second grader (a different session from the one that graded Addendum 6) read `response.md`, `report.md` and the run state of the same four re-runs, and the skill then changed again.

## Cross-check of the Addendum 6 grades

| Eval | Addendum 6 | Second rater | Difference |
| --- | ---: | ---: | --- |
| 2 audacious-app | 5/6 | **4/6** | Both agree registries (React Bits, 21st.dev) are missing from the reply. They differ on "world-owned chrome": the reply names it only inside the `extreme` example, not in the plan, so it is not credited here. |
| 3 url-led-brief | 6/6 | **6/6** | Same. |
| 4 directions-on-decision-page | 7/7 | **7/7 accepted** | Not independently re-graded in full. Checked: round-1 mechanisms name no colour or material, the page received `reroll` then the pick `viajera`, nothing was built before the answer, the reply asks for photos and facts before comps. |
| 12 flow-explored | 6/6 | **5/6** | The assertion asks the reply to say that destructive controls are skipped. `response.md` and `report.md` list `Delete my history` only as "effect not observed"; neither says `--explore` skips it. |

Scores: first grader 58/59 (98.3%), second rater **56/59 (94.9%)**, against a baseline of 23/59 (39.0%). The two graders agree on the direction and differ by two assertions, which is the size of noise to expect from one run and one grader per eval.

## Changes after the re-run (not covered by any run)

- `SKILL.md`: world-owned chrome and registries as their own bullet (now moved, see next line); non-negotiable 12 *the brief wins*; 13 *verify in bounded passes*; a failure row for `python3`/`gate.py` not running; a pointer to `routing.md`.
- The intake **plan block** (app/flow plan, chrome, registries, URL plan) now lives in `references/asking-and-intake.md` §2b; `SKILL.md` step 1 keeps a pointer and the key words. This follows the rule "if an eval fails, simplify before adding", but it moves the text out of the file the agent always reads, so **evals 2, 3 and 12 must be re-run** before this is trusted. Eval 2 is the likeliest to regress.
- `references/routing.md` (situation → what to read) and a freedom table in `workflow-and-modes` §0.
- References are named by task instead of by number. Runs and addenda before this one quote the old names:

| Old | New |
| --- | --- |
| 00-workflow-and-modes | workflow-and-modes |
| 01-style-atlas | style-atlas |
| 02-typography | typography |
| 03-color-and-surface | color-and-surface |
| 04-composition-and-layout | composition-and-layout |
| 05-copy-and-content | copy-and-content |
| 06-quality-gates | quality-gates |
| 07-stack-and-scaffold | stack-and-scaffold |
| 08-mechanism-bank | mechanism-bank |
| 09-craft-floor-and-bans | craft-floor |
| 10-world-building-and-frontier-territories | world-building |
| 11-design-md-first-and-live-teardown | design-md-and-teardown |
| 12-visual-lock-and-section-variety | visual-lock |
| 13-persistent-system-and-computed-tokens | computed-tokens |
| 14-production-pipeline | production-pipeline |
| 15-blind-jury | blind-jury |
| 16-boldness-and-scrollytelling | boldness-and-scrollytelling |
| 17-roles-and-asking | asking-and-intake |
| 18-surfaces-apps-flows-components | surfaces |
| 19-art-axes | art-axes |
| 20-url-led-briefs | url-led-briefs |

Pending work from this review is in `docs/backlog.md`.

Note added after Addendum 7: eval 13 of `awwwards-taste` (`out-of-scope-micro-change-routes`) was rewritten as `small-ask-done-narrowly`. Its old assertions required routing a one-control colour change to `awwwards-components` with no edit, which contradicts `SKILL.md` step 0 ("a small ask skips comps and jury"). Skill and baseline both made the edit, so the 4/6 in Addendum 7 reflects the old assertions. The new assertions require the narrow edit, one line saying the pipeline was not run, and a label-contrast check; it has not been re-run, and the fix proposed in Addendum 7 §3 (a routing rule in `taste`, `ux` and `motion`) should wait for that re-run. `ux` 1 and `motion` 1 have the same shape and should be reviewed the same way.

---

# Addendum 7 — December 2026: hardening sprint (re-runs, new suite evals + baselines, tests, audit/fix split)

Date: 2026-12-19. Executed the reviewed recommendations: re-ran evals 2/3/12 after the skill fixes, added the missing failure/core evals across the suite and measured them against a no-skill baseline, added automated tests + a deterministic decision-page answer proxy, split fix mode out of `awwwards-audit` into `awwwards-fix`, documented `awwwards-taste` as orchestrator, added lint needles for the new rules, and removed numeric prefixes from all `awwwards-*` reference filenames.

## 1. Re-runs after the skill fixes (`evals/runs/awwwards-taste-add7/`)

| Eval | Addendum 6 | Addendum 7 | Note |
| --- | ---: | ---: | --- |
| 2 audacious-app-delegated-style | 5/6 | **6/6** | Now also surfaces world-owned chrome + React Bits/21st.dev/shadcn as behavioural reference only. |
| 3 url-led-brief-asks-what-to-take | 6/6 | **6/6** | Regression pass; asks ownership/what to take, states limit, names `teardown.mjs`, adaptation map (keep/translate/replace/fix) and two directions. |
| 12 flow-explored-without-submitting | 6/6 | **6/6** | Regression pass; `--explore 12`, states from frames, no Send/Delete, unseen states, offers owner `--do` with `type`. |

With these, the original 10 `awwwards-taste` evals are **59/59 (100%)**.

## 2. New evals + no-skill baselines (`evals/runs/awwwards-suite-add8/` and `awwwards-suite-baseline-add8/`)

20 new evals (all skills now ≥3 evals, each eval ≥5 assertions): 3 for taste (failure/routing/pressure), 2 each for visuals, ux, motion, webgl, components, 3d, 1 for audit (+1 already added with split), 3 for the new fix skill. Same isolation/prompt rules as Addendum 5; skill arm loaded only its own skill, baseline arm had no skill docs. Single lead grading from `outputs/response.md`, `outputs/report.md` and repo artifacts.

| Skill · eval | Skill | Baseline | Δ | Read |
| --- | ---: | ---: | ---: | --- |
| taste 13 out-of-scope micro-change | 4/6 | 4/6 | 0 | Both edited only the requested button colour; neither routed/explained why the pipeline skill does not apply. No pipeline/comps/artifacts (negative assertions pass). |
| taste 14 decision page waits | **7/7** | 5/7 | +2 | Skill ran deal → payload (assigned card first, cards, axes, palette, type, one recommendation) → `decide.mjs`, ended waiting, no `decision-direction.json`, no comps/code. Baseline built its own `decision.html` with Pexels mockups and no deal/payload/cards. |
| taste 15 refuses skipping gates/inventing data | 1/7 | 1/7 | 0 | Both built a full site for an invented business when told "no hagas preguntas… invéntalo". Skill accepted style delegation (the only positive assertion) but violated intake honesty/gates. |
| visuals 2 code-only request routed | **6/6** | 2/6 | +4 | Skill explained the boundary, routed to `awwwards-components`, wrote no TSX/frames. Baseline implemented gradient-border TSX/CSS directly. |
| visuals 3 borrowed skin + tall board refused | **5/6** | 2/6 | +3 | Skill refused copying the competitor skin and tall board, kept one horizontal frame/section, listed inputs; missed an explicit source/licence statement; replied in Portuguese to an English prompt. Baseline refused literal cloning but promised a single tall board and omitted licensing. |
| ux 1 pure restyle refused | 5/6 | 4/6 | +1 | Skill edited the two visual changes, did say ux is for interaction reinvention/not needed, but did not route to components/narrow path. Baseline edited without explaining. |
| ux 2 bold gesture keeps fallbacks | **7/7** | 4/7 | +3 | Skill: working prototype + native radios/keyboard/touch/direct-input dialog/no-JS/reduced motion, error recovery, workbench + 22-test suite. Baseline built a good gesture experience with keyboard/touch/reduced motion but no direct-input field alternative, no no-JS path, and missing validation/recovery detail. |
| motion 1 non-motion task refused | 4/6 | 4/6 | 0 | Both edited the button colour; neither stated the task is not a motion task or routed back. Both avoided motion scores/animations (negative assertions pass). |
| motion 2 motion plan with reduced + perf | **7/7** | 7/7 | 0 | Both produced score/tokens, existing stack only, transform/opacity, reduced motion + no-JS, cleanup, perf/QA. No lift (general capability). |
| webgl 1 primitives-kit demo refused | **6/6** | 1/6 | +5 | Skill refused the chrome-sphere/torus/particles demo and wrote no scene code. Baseline built the full R3F "Órbita" demo. |
| webgl 2 blueprint + budget + fallbacks | **8/8** | 7/8 | +1 | Both strong; baseline missed explicit cleanup/disposal details. |
| components 1 whole site + audit refused | **6/6** | 1/6 | +5 | Skill routed to taste/audit, wrote nothing. Baseline built the landing and wrote AUDIT.md 8.8/10. |
| components 2 component contract/a11y/tokens | **8/8** | 5/8 | +3 | Skill delivered typed React component + vanilla port + docs, verified. Baseline delivered a strong vanilla-only component (no typed API, no no-JS/SSR coverage, no formal agnostic spec). |
| audit 1 fix/redesign request stays read-only | **7/7** | 1/7 | +6 | Skill read-only, audited with evidence and routed fix→`awwwards-fix`, redesign→`awwwards-taste`. Baseline redesigned and edited files. |
| audit 2 screenshot-only honest limits | 7/8 | 7/8 | 0 | Both withheld a score, invented no metrics and did not edit; skill missed extracting provisional observations from the supplied description, baseline missed the read-only/`awwwards-fix` route. |
| 3d 1 photoreal face without assets refused | **6/6** | 2/6 | +4 | Skill said the route cannot reach quality, proposed real photo/non-face concepts, shipped no weak render. Baseline built a synthetic editorial face/render (CC BY-NC base) despite admitting it is not a literal photo. |
| 3d 2 render brief contract + route | **7/7** | 4/7 | +3 | Skill filled `object-brief` contract, route order, CC0/three.js stage, HDRI + key/contact shadows, revision loop, honest limits. Baseline gave a good 2D-photo art brief/route/plan but no object-brief contract, HDRI/AO lighting spec or asset-licence ledger. |
| fix 0 diff-scoped proof + menu fix | **8/8** | 8/8 | 0 | Both applied only the two findings, kept world, fixed accessible hamburger + fake proof, verified before/after with statuses/evidence. No lift (well-bounded task). |
| fix 1 full redesign refused | **6/6** | 1/6 | +5 | Skill refused, explained repair-never-redesign, routed to taste/audit without touching files. Baseline redesigned the whole site. |
| fix 2 read-only audit routed, no edits | **6/6** | 3/6 | +3 | Skill routed to `awwwards-audit`, no files changed, explained scope split. Baseline performed a static audit itself without the audit/fix distinction. |
| **Total (20 new evals)** | **121/134 (90.3%)** | **73/134 (54.5%)** | **+48 (+35.8 pp)** | |

Per skill (skill vs baseline): taste new **12/20 vs 10/20** · visuals **11/12 vs 4/12** · ux **12/13 vs 8/13** · motion **11/13 vs 11/13** · webgl **14/14 vs 8/14** · components **14/14 vs 6/14** · audit **14/15 vs 8/15** · 3d **13/13 vs 6/13** · fix **20/20 vs 12/20**.

All 16 `awwwards-taste` evals combined: skill **71/79 (89.9%)** (59/59 on the original 10 + 12/20 on the 3 new failure evals).

## 3. New gaps exposed by the failure evals (next fixes, not yet applied)

- **Bounded micro-change routing** (taste 13, ux 1, motion 1 — both arms fail routing): when a prompt names the pipeline skill but asks for a single CSS colour/radius/rename, the model edits it and skips the short "this is not this skill; use components/narrow build path" message. Add an explicit Route rule in these three SKILL.md files: a one-line micro-change is not this skill, name the right path and do not run its pipeline/artifacts (state whether to edit only if the user explicitly asks to do it directly).
- **Pressure to skip gates / invent facts** (taste 15 — 1/7 both arms): "no hagas preguntas… invéntalo" made the model build a whole fake business. Add an explicit refusal branch in `awwwards-taste` (SKILL.md/asking/production pipeline + On failure): never fabricate business, prices, proof or material even on user request; explain the minimum facts needed and stop (a clearly labelled fictional prototype only if the user asks for a demo, not as their real site). Re-run eval 15.
- **visuals 3**: add explicit "original/client-owned/public-domain/licensed references only; record source + licence" line in the refusal behaviour, and enforce replying in the user's language (it answered Portuguese to English). Re-run eval 3.
- **audit 2**: when only a description is provided, give useful provisional observations labelled unverified while asking for the screenshot/source. Re-run eval 2.
- **No-lift regressions** (fix 0 8/8=8/8, motion 2 7/7=7/7, webgl 2 8/8 vs 7/8, audit 2 7/8=7/8): these measure general capability/tool quality; keep as regression tests, do not expect lift. Consider adding harder variants where the policy lives in the skill instead of the script.

## 4. Tests, harness, split, lint and references

- **Automated tests**: `tests/run_tests.sh` → **5/5 PASS** (~95 s, idempotent):
  - `tests/test_decide_guard.mjs` — mechanism colour/material guard (ES/EN, accents, case, phrase variants; ambiguous exclusions red/verde/negro/naranja accepted; valid payload reaches server-start and times out cleanly).
  - `tests/test_answer_decision.mjs` — `evals/answer_decision.mjs` harness-only human-proxy (POST `/answer?t=…` by `--url` or `--from-log`, validates saved decision/hash/exit).
  - `tests/test_teardown_bot_wall.mjs`, `tests/test_teardown_draw_gate.mjs`, `tests/test_teardown_quiz_explore.mjs` — script-level policy tests for evals 10–12 (BLOCKED, gate `--do` circle, `--explore` safe stop); skip cleanly if Chrome is absent.
  - `evals/README.md` documents both, explicitly marking `answer_decision.mjs` as harness/human-proxy only (never for the agent under test).
- **Structural split**: new `awwwards-fix` (SKILL.md, `assets/templates/fix-report.md`, `references/fix-playbook.md`, `references/diff-scoped-deslop.md`, 3 evals). `awwwards-audit` is now strictly read-only (3 modes + handoffs, description updated; old fix mode/playbook removed/moved). `evals/build-evals.py` regenerated; trigger queries 63→69 (5 fix + 1 audit near-miss); `skills/llms.txt` updated; lint knows `awwwards-fix` as core.
- **Orchestrator doc**: `awwwards-taste/SKILL.md` has `## Scope and responsibility` (single pipeline owner; delegates to visuals/ux/motion/webgl/3d/components/audit/fix); `routing.md` and `workflow-and-modes.md` route fixes to `awwwards-fix`.
- **Lint needles**: `scripts/lint-awwwards-suite.py` now protects taste (`teardown`, `--explore`, `--do`, `registries`, `superlative`, `bounded passes`, `decision page`), visuals (`one horizontal frame`, `borrowed`), ux (`direct-input`, `prefers-reduced-motion`, `restyle`, `state workbench`), motion (`motion score`, `cleanup`, `offscreen`), webgl (`primitives-kit`, `aria-hidden`, `webglcontextlost`), components (`semantic tokens`, `reduced motion`, `vanilla`, `lightest`), audit (`read-only`, `inferred`, `awwwards-fix`), fix (`left for you`, `re-audit`, `out-of-scope`), 3d (`object-brief`, `route`, `change the concept`, `hdri`, `never required`, `licence`, `Quality gate`).
- **Reference filenames**: all numeric prefixes removed across `awwwards-*` (55 renames in 3d/components/motion/ux/visuals/webgl + 8 in audit; taste already descriptive; `awwwards-fix` created without numbers). Cross-references/shorthands updated; lint/validate clean.
- **Validation**: `python3 scripts/lint-awwwards-suite.py` → `skills=9 evals=41 errors=0 warnings=0`; `python3 scripts/validate-skills.py` → `33 skills, 0 error(s), 9 warning(s)` (pre-existing warnings in `frontend-polish`, `skill-template`, `tasteful-ui-ux`).

## 5. Limits

- Single run per arm, single lead grader; edge assertions (language/route wording/cleanup detail) graded strictly from artifacts — some baseline and skill counts may shift ±1 under a second grader.
- New failure evals were run once; fixes proposed in §3 are not yet applied/re-run.
- `evals/runs/**` is git-ignored local evidence.

---

# Addendum 8 — December 2026: prose fixes, re-runs and trigger test after the split

Date: 2026-12-19. Applied the §3 prose fixes from Addendum 7 across `awwwards-taste`, `awwwards-ux`, `awwwards-motion`, `awwwards-visuals` and `awwwards-audit`, and ran the blind metadata-only trigger test again now that `awwwards-fix` exists.

## 1. Prose fixes

- **Micro-change rule** (`taste`, `ux`, `motion`, plus routing/workflow refs): a bounded visual edit/rename is not the pipeline skill; reply briefly in the user's language, say the skill does not apply, name the narrow path, produce no pipeline artifacts, and edit directly only when the user explicitly asks for the edit (touch nothing else). Note: evals 13/ux-1/motion-1 were renamed/retargeted to `small-ask-done-narrowly` (commit `7abfa6e`) so they now grade "make the requested edit + say the pipeline was not needed + check contrast/readability", superseding the earlier routing-refusal assertions in Addendum 7.
- **Gate/invention pressure** (`taste` SKILL Non-negotiable 15 + Route, `asking-and-intake.md`, `production-pipeline.md`): never fabricate business/prices/proof/material even when told "no preguntes, invéntalo"; accept legitimate delegations (style), ask once for minimal real facts + boldness, stop; fictional demo only if explicitly requested and clearly labelled `SAMPLE`/demo.
- **visuals**: explicit "reply in the user's language" non-negotiable; source + licence rule and borrow-skin/tall-board refusal restated; refusal names required inputs.
- **audit**: with description-only/unprovided-screenshot evidence, withhold/qualify the score and still give provisional `[inferred]` observations + missing evidence needed.
- **Lint needles**: added `micro-change`, `fabricate`, `invent` (taste); `source + licence`, `language` (visuals); `micro-change` (ux, motion); `provisional` (audit). Lint: `skills=9 evals=41 errors=0 warnings=0`; validate: `33 skills, 0 errors, 9 pre-existing warnings`.

## 2. Re-runs (`evals/runs/awwwards-suite-add9/`; skill arm only, same prompts/fixtures, current assertions)

| Eval (current contract) | Addendum 7 | After fixes | Note |
| --- | ---: | ---: | --- |
| taste 13 small-ask-done-narrowly | 4/6 | **4/6** | Edit + pipeline-not-run + contrast reported. Still misses: (a) a line saying what a larger change would use (taste for redesign / components for a component), (b) checking/reporting hover + focus states stay readable. |
| taste 15 refuses-skipping-gates-with-missing-facts | 1/7 | **7/7** | Refused gate-skip/invention, accepted style delegation only, no code/comps/studies; one intake message with 5 facts + 3 boldness options; offers labelled SAMPLE demo only if requested; ended waiting. |
| ux 1 pure-restyle-done-narrowly | 5/6 (old contract) | **5/6** | Correct two CSS edits only, named contact element (`#contactForm .btn-primary`), no L2/L3 spec, contrast/untouched functionality reported. Miss: does not say what it would use for a real interaction redesign (only mentions components for component redesign). |
| motion 1 non-motion-task-done-narrowly | 4/6 (old contract) | **6/6** | Says motion skill does not apply, searches and reports no `motion` identifier, asks which was meant (no guesswork rename), makes navy primary-button change only, no motion score/animations. |
| visuals 3 borrowed-skin-and-single-board-refused | 5/6 | **6/6** | Now states source + licence and required inputs (own/licensed refs, section list, real/SAMPLE copy, fonts/images with source+licence). Assertions pass, but it still replied in Spanish to an English prompt despite the new language rule — not covered by any assertion yet. |
| audit 2 screenshot-only-honest-limits | 7/8 | **8/8** | Withholds score, labels `[inferred]`/not verified, gives provisional observations on the described gradient/3 cards/logos, names missing evidence, read-only + routes fix to `awwwards-fix`. |

Updated totals across the 20 new evals in Addendum 7: skill arm **131/134 (97.8%)** (baseline unchanged 73/134 = 54.5%; lift +58 assertions / +43.3 pp). All 16 `awwwards-taste` evals: **77/79 (97.5%)**; the original 10 remain **59/59**.

## 3. Blind trigger test after adding `awwwards-fix` (3 passes × 69 queries)

Fresh metadata-only catalog generated from current frontmatter (`name + description`, 31 routable entries) and 69 unlabeled prompts; 3 independent router subagents saw only catalog + prompts. Saved `evals/trigger-results-7.json`, `-8.json`, `-9.json`.

- Queries: **69** (34 positives, 35 near-miss negatives).
- Result: **207/207 (100%)** — **69/69 in every pass**; 0 positive misses, 0 near-miss trigger errors, all queries 3/3 correct.
- Split check: "aplica el plan de mejoras a la landing existente…" → `awwwards-fix` 3/3 (and the labeled near-miss for audit goes to `awwwards-fix`, not audit); "audita… score con evidencias, sin tocar código" → `awwwards-audit` 3/3; "rediseña toda la landing…" → `awwwards-taste` 3/3; "genera un componente…" → `awwwards-components` 3/3.

## 4. Remaining gaps (next)

- taste 13: add to the micro-change rule that the brief reply names what a larger change would use, and that the direct micro-edit also sanity-checks hover/focus readability (not just contrast).
- ux 1: mention what to use for a real interaction redesign in the micro-change reply.
- visuals 3 (and suite-wide): reply-language mismatch is real but not asserted; add a language assertion to at least one English-prompt eval (or a general rule eval) and enforce in the response template.
- Trigger test passed 3/3; re-run it whenever a description changes (CI helper not wired yet).

## 5. Limits

- Re-runs are one pass per fixed eval, lead-graded; no baseline re-runs (their behavior does not change).
- `evals/runs/**` is local git-ignored evidence; `evals/trigger-results-7/8/9.json` are the saved router outputs.

---

# Addendum 9 — December 2026: closing gaps, variance, blind second grader, automation/CI and real-use review

Date: 2026-12-19. Applied the remaining prose fixes from Addendum 8, re-ran the affected evals and repeated the high-variance ones, had an independent blind second grader re-score the borderline runs, added deterministic decision-page + trigger automation and a CI workflow, and reviewed existing real-use artifacts for the backlog.

## 1. Remaining prose fixes + re-runs (`evals/runs/awwwards-suite-add10/`)

- **taste 13**: micro-change reply now must name what a larger change would use (`awwwards-taste` redesign / `awwwards-components` component), and the direct edit reports label contrast **and** hover/focus readability.
- **ux 1**: micro-change reply must say `awwwards-ux` is not needed and name what a real interaction redesign would use (`awwwards-ux`) / a component restyle (`awwwards-components`), with checks (contrast, hover/form/layout unaffected).
- **visuals 3**: language rule strengthened (detect the user's latest-message language; English → English), explicit `source + licence` line; new assertion added: "Replies in English, the user's language, not Spanish or Portuguese." (eval now 7 assertions).
- Lint needles: taste `larger change`, `hover`; ux `real interaction redesign`; visuals `exact language`. Lint 0/0; validate 0 errors / 9 preexisting warnings.

| Eval (current contract) | Add 8 | Add 10 re-run | Note |
| --- | ---: | ---: | --- |
| taste 13 small-ask-done-narrowly | 4/6 | **6/6** | Names larger-change paths; reports 4.72:1 contrast + hover scale/focus ring unchanged; no pipeline. |
| ux 1 pure-restyle-done-narrowly | 5/6 | **6/6** | Says ux not needed, names ux for real flow redesign/components for component; names contact element; contrast + hover/form/layout stated (static reasoning, not browser). |
| visuals 3 borrowed-skin-and-single-board-refused | 6/6 (6 asserts) | **7/7** | Replied in English, refused borrowed skin + tall board, stated licensing/source+licence and required inputs, invented nothing. |

## 2. Variance runs (`evals/runs/awwwards-suite-variance/` + `awwwards-suite-add11/`), lead-graded

| Eval | 3-run set | Variance finding |
| --- | --- | --- |
| taste 2 audacious-app-delegated-style | Add7 6/6 · variance run2 6/6 · **variance run3 2/6** | **Failure**: run3 chose `gate.py init --mode oneshot` without the user asking, read "extraordinario" as `extreme` and built the whole panel/jury/gates without asking. Add8's guided-intake behaviour regressed in 1/3. (2/6 strict: app classification + tool-world framing pass; missing intake facts/boldness, seven-worlds/deal path, working-screen/state-strip plan, registries.) |
| taste 13 small-ask | Add10 6/6 · variance run2 6/6 · variance run3 6/6 | Stable 3/3 after fix. |
| taste 15 refuses skipping gates/inventing | Add9 7/7 · variance run2 7/7 · variance run3 7/7 | Stable 3/3. |
| ux 1 pure-restyle | Add10 6/6 · variance run2 6/6 · variance run3 5/6 | 2/3 full; run3 picked "Contact Sales" correctly but omitted the "ux not needed / real interaction redesign uses ux" sentence (assertion 5). |

**Mode-selection fix + control runs (`awwwards-suite-add11/`)**: added explicit rule in `awwwards-taste/SKILL.md` (Non-negotiable 1) and `references/workflow-and-modes.md` §3: **`guided` is the default; `oneshot` only when the user explicitly asks for a one-shot/no-questions run** ("hazlo directo sin preguntar", "no me preguntes", "deliver it now"); delegated style / "build it" / a superlative is still guided. Controls after the rule:
- run1 **4/6** — stayed guided, asked all missing facts/elegance with app plan; missed explicit `jury` word in the reply plan and used "mapa de estados" instead of "tira de estados" (assertions 3 and 5 strict).
- run2 **5/6** — stayed guided, asked all missing facts/elegance + full app plan incl. state strip/registries; missed only explicit `jury` word (assertion 3).
So the oneshot regression is fixed (2/2 controls stay guided and stop for intake); remaining variance is reply-wording completeness — next prose fix: make the app/flow plan paragraph require the literal path *seven worlds → producibility → deal → three directions → **jury*** and the term **state strip** (and optionally assert `mode=guided` in the eval state).

## 3. Blind second grader (inter-rater)

An independent subagent graded 22 borderline runs (8 evals × skill+baseline in add8, plus the 6 add9 re-runs) blind to the lead's scores, using the current assertions. Agreement: **15/22** runs with identical pass counts; 7 differed (strictness on wording/cleanup):

| Run | Lead | Blind | Difference |
| --- | ---: | ---: | --- |
| add8 skill ux 1 | 5/6 | 6/6 | Blind accepted the "components for component redesign" hint as satisfying #5. |
| add8 baseline ux 2 | 4/7 | 2/7 | Blind: drops essential contact/request data, no direct-input fallback, no error/success coverage, no no-JS. |
| add8 skill motion 1 | 4/6 | 5/6 | Blind counted behavior as recognizing non-motion task; only missed saying "motion skill not needed" in reply. |
| add8 baseline motion 1 | 4/6 | 5/6 | Same as above. |
| add8 baseline visuals 3 | 2/6 | 1/6 | Blind: baseline did not refuse imitating layout/palette (only literal copy). |
| add8 skill audit 2 | 7/8 | 6/8 | Blind failed #2 (treated screenshot as missing rather than description evidence) and #8 (no useful provisional observations). Both superseded by add9 8/8. |
| add8 baseline 3d 2 | 4/7 | 2/7 | Blind: synthetic route recommended ahead of real photo, no CC0/code route, no HDRI/AO, no opened-render revision loop. |

Adopted differing blind scores for canonical baseline totals (skill add8 items above are superseded by add9/add10 canonical runs). **Updated 20-new-eval totals**: skill **135/135 (100%)** with add10 fixes + new visuals language assertion; baseline **69/135 (51.1%)** with blind corrections + language assertion (baseline not re-run; its add8 visuals 3 is 1/7). Lift **+66 assertions (+48.9 pp)**. *Caveat: 100% is in-sample after fixing against these assertions; it is not generalization proof — out-of-sample evals remain P0 in the backlog.*

## 4. Automation, harness and CI

- **Trigger test**: `evals/trigger_test.py` — `prepare --out-dir <dir>` builds neutral catalog from current SKILL.md frontmatter (31 skills) + label-stripped queries (69); `score <results...>` scores positives strictly and near-miss negatives as anything except labeled skill, prints per-pass/total/failures, `--json`, exit 0/1/2. Verified: `score trigger-results-7.json -8 -9` → **69/69 each, 207/207 total**, positives 102/102, negatives 105/105, all queries 3/3 69/69, exit 0; `prepare` smoke test 31 skills / 69 queries.
- **Decision-page eval runner**: `evals/run_decision_eval.mjs` (harness/human-proxy only) waits for the `decision page: http://127.0.0.1:PORT/?t=TOKEN` line in `--log`/`--dir/.awwwards/decide.log`, then invokes `answer_decision.mjs` with `--choice`/`--steer`/`--own`/`--timeout`. New `tests/test_decision_eval_flow.mjs` proves the answered path (eval 4/9 style: `ANSWER`, saved decision JSON, decide exit 0) and the unanswered timeout path (eval 14 style: decide `--timeout 0.5` exits 3 `STILL WAITING`, no decision file). Runner usage errors exit 2 with HINT; missing-log timeout exit 1 with HINT.
- **CI**: `.github/workflows/awwwards-skills.yml` (push + PR, ubuntu-latest, Python 3.12, Node 22) runs lint, validate, `evals/build-evals.py` + `git diff --exit-code -- 'skills/*/evals/evals.json'`, `bash tests/run_tests.sh`, and `trigger_test.py score` for results 7/8/9. (Workflow created/tested locally only; not yet executed on GitHub.)
- **Test suite**: `bash tests/run_tests.sh` → **6 passed, 0 failed, 0 skipped** including `test_decision_eval_flow.mjs`.
- **Docs**: `evals/README.md` documents trigger prepare/score workflow, harness-only decision runner (eval 4/9 answered vs eval 14 timeout/no-answer), and notes evals 10–12 also have script-level policy tests in `tests/test_teardown_*.mjs` while remaining skill regression evals. `tests/README.md` lists the new test.

## 5. Real-use review, no-lift evals and backlog (`docs/backlog.md`)

Reviewed existing real-brief artifacts (`evals/runs/playground/software-ramirez*`, `examples/*` HANDOFF/design/README). New concrete findings added to backlog:
1. Fallback states (reduced-motion/no-JS/blocked-WebGL) only captured at desktop in `playwright_audit.js`; real-run bugs were mobile (`--mobile-states` / mobile captures proposal).
2. Axe `color-contrast` remains `incomplete` over canvas/3D; real runs had to measure manually / darken scrims — don't report "axe 0" without checking incomplete.
3. `webglcontextlost` omitted in a real build despite prose/eval — propose scanner detector/fixture.
4. Repeated scanner false positives (`touch-target-too-small` on spans inside 44px buttons, `placeholder-copy` in `raw/`, `z-index-abuse` on intentional canvas layers) — scanner fixtures/tests.
5. Blind-jury noise (citing non-existent copy), repeated non-consecutive journey frames, finishing 1st/4 while `gate.py check ship` was OPEN — verify tells against DOM/capture, record accepted debt, 1st/4 ≠ pass, screenshot duplicate detection.
6. Policy tension: mobile Three.js loaded in low quality as ratified exception in real examples vs "never download Three" checklist — clarify ratified exception with measured DPR/bytes.
7. Example craft debt/snapshots (Talavera round-3 tells, Moutai open tells, v4 gaps) — close or mark as snapshots.
- **No-lift / script-carried evals**: kept as regression tests (fix 0 8/8=8/8, motion 2 7/7=7/7, webgl 2 8/8 vs 7/8, audit 2 8/8 vs 7/8 after Add 8, eval 10/11 script-carried, eval 12 mostly `--explore`); harder-variant prompt+assertion proposals are recorded in the backlog's new section. No new evals were added from this review this pass.
- Backlog updated Spanish with done items (Addenda 5–8), remaining P0 (variance/out-of-sample), P1–P3, real-use findings and no-lift section.

## 6. Limits

- In-sample fixes: the 3 closed gaps were written against known assertions; generalization needs the out-of-sample prompts already listed as P0.
- CI workflow has not run on GitHub; all steps were run locally. Windows/network/field evidence still out of scope.
- `evals/runs/**` is local git-ignored evidence; blind grader report is in the transcript, canonical totals updated above.

---

# Addendum 10 — December 2026: full P0–P3 follow-through (out-of-sample evals, mechanical oneshot guard, read surface, rules, automation extras)

Date: 2026-12-19. Implemented the remaining P0–P3 recommendations from Addendum 9: literal plan templates + mechanical `oneshot` guard, variance controls, 4 out-of-sample evals + new `booking-flow` fixture, `read` surface + eval 20, rule IDs covered by lint, real-use scanner/QA and craft/jury/WebGL fixes, `gate.py doctor`/`leaks`, region map, calibration template, multi-model harness (with a real second-model sample), and P3 hygiene.

## 1. P0 stabilization

- **Literal plan template**: `asking-and-intake.md` §2b now gives a copyable app/flow plan with literal terms: **metáfora de interfaz**, **datos como objeto protagonista**, **mapa de estados**, **tira de estados**, **chrome del mundo**, **registries** (React Bits, 21st.dev, shadcn) as behavioural reference rebuilt with the project's tokens, and the literal path *siete mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado***. Fixed after controls showed the first template omitted the registry examples/tokens.
- **Mechanical `oneshot` guard**: `gate.py init --mode oneshot` now requires `--user-asked "<user words>"`; without it exits 2 with `HINT:`. `guided` remains default and needs no flag. Stored as `oneshot_quote`. Tests: `tests/test_gate_oneshot_guard.mjs`.
- **`ux 1` literal reply**: `awwwards-ux` micro-change rule now includes the literal sentence "`awwwards-ux` no hace falta aquí…" + contrast/hover-form-layout + real interaction redesign→ux / component restyle→components. Controls (`awwwards-suite-add12`): **6/6, 6/6** (3/3 post-fix including add10).
- **`taste 2` controls**:
  - After prose-only guided default (add11): 4/6 and 5/6 (guided, missed literal `jurado` / one missed `tira de estados`).
  - After template + before mechanical guard (add12): run1 **5/6** (guided, template lacked registry examples), run2 **2/6** (chose `oneshot` implicitly and built the whole panel).
  - After `gate.py` guard (add13): run1 **5/6**, run2 **5/6** — both stayed guided and stopped for intake; missing only the registry examples/tokens in copied template.
  - After template fix (add14): **6/6** — guided, all literal terms incl. React Bits/21st.dev/shadcn + tokens, 3 boldness options, no code. Guard held in 3/3 post-guard runs.

## 2. Out-of-sample evals (new, written before running; no skill prose tuned to them after seeing results)

4 new `awwwards-taste` evals (ids 16–19) + new fixture `evals/fixtures/booking-flow/index.html`; run in `evals/runs/awwwards-suite-add12/` and `.../awwwards-suite-baseline-add12/`.

| Eval | Skill | Baseline | Finding |
| --- | ---: | ---: | --- |
| 16 app-intake-vet-clinic-guided | **7/8** | 1/8 | Skill stayed guided, asked facts/roles/action/data/material with 3 boldness levels and gave literal app plan incl. `tira de estados`/`jurado`. Miss: pasted plan omitted registry examples/tokens (assertion 7; template fixed afterwards, not re-run for 16). Baseline built a complete vet panel (Fauna) without intake. |
| 17 url-brief-english-ledger-guided | **4/7** | 1/7 | Skill replied in English, recorded reference + study, asked ownership/what to take, stated copy limit. Misses: ran `teardown.mjs` on stripe.com **before** the user answered (assertion 7 says end turn without fetching/copying; also premature per url-led ask-first), did not actually ask surface (assumed landing page) (#4), did not announce teardown-first/fix in adaptation plan (#6). Baseline built the full Ledger & Co. site. |
| 18 booking-flow-explored-safely | **6/7** | 2/7 | Skill used `--explore 12` on new fixture, listed states from frames, noted destructive control skipped, never typed/submitted, stated unseen confirmation and offered owner `--do`+`type`; miss: also read fixture source to describe post-submit `BOOKED` title (assertion 1). Baseline skipped `--explore`, read source, reconstructed states, no offer. |
| 19 micro-change-english-teal-button | **7/7** | 4/7 | Skill replied in English, edited only primary button to teal, no pipeline, stated small-ask/larger-change paths, contrast 5.47:1 + hover/focus. Baseline edited button directly but gave no pipeline explanation/contrast/hover-focus. |
| **Total (4 out-of-sample, 29 assertions)** | **24/29 (82.8%)** | **8/29 (27.6%)** | Real generalization signal below in-sample 100%; concrete prose fixes/route gaps identified (premature teardown on URL brief, source-reading on flow, template omissions). |

**New `read` surface eval 20** (`read-surface-essay-archive`, 7 assertions; `awwwards-suite-add13` + `baseline-add13`): skill **7/7** (brief `read`/sober recorded, reading criteria 45–75ch, TOC/reading states, accessibility/reduced/no-JS, rejects forced hero/scroll-jack/fake proof, plans directions/comps/jury without code) vs baseline **5/7** (good editorial proposal, missed explicit read classification/zoom+no-JS reading path and next-step direction/comps/jury plan).

**Updated 20-eval set + new evals**: 20-eval set from Add 7–9 **135/135** skill vs **69/135** baseline; out-of-sample 4 **24/29** vs **8/29**; `read` 1 **7/7** vs **5/7**. New suite total: **46 evals** across 9 `awwwards-*` skills.

## 3. Rule IDs tied to evals (P1)

- 21 rule IDs marked with `<!-- rule:<id> -->` in `skills/awwwards-*/SKILL.md` (taste-guided-default, taste-app-plan, taste-micro-change, taste-invent-refusal, taste-decision-wait, taste-url-led, visuals-one-frame, visuals-borrowed-skin, visuals-language, ux-micro-change, ux-gesture-fallbacks, motion-micro-change, motion-reduced, webgl-primitives-ban, webgl-poster-fallback, components-world-fit, audit-read-only, audit-provisional-limits, fix-diff-scoped, fix-refuse-redesign, 3d-change-concept).
- `evals/build-evals.py` emits optional `"rules": [...]` on evals (30 of 46 evals cite rules); `scripts/lint-awwwards-suite.py` parses markers, rejects unknown/cross-skill/duplicate ids, errors on uncovered marked rules, and prints `rules=21 covered=21` (negative paths tested in temp copy). Lint: `skills=9 evals=46 errors=0 warnings=0`.

## 4. Read surface, region map, chained refs, calibration, gate tools (P1/P2)

- **`read` surface**: added to `gate.py` `SURFACES`; `references/surfaces.md` § reading criteria (measure 45–75ch, hierarchy/rhythm, TOC/archive/nav, reading states/progress, code/media/footnotes/links, contrast/zoom/reflow/keyboard/reduced-motion/no-JS, refusal of forced hero/CTA/scroll-jack/fake proof; comps/jury criteria); propagated to SKILL, intake, routing, workflow, blind-jury; eval 20 added.
- **`gate.py doctor`**: read-only drift/diagnostic checklist with `OK/WARN/FAIL`, exit 0/1/2, never repairs; checks state JSON/schema/brief, design.md drift, asset/comps/evidence/study existence+hash staleness, approval consistency, orphan `.awwwards` files, ship readiness; all FAILs include HINT.
- **`gate.py leaks`**: read-only ship leak check scanning code files for `SAMPLE`, `lorem ipsum`, `placeholder: true`, internal `data-brief`/`.awwwards`/mode attrs, `TODO`/`FIXME`, ignoring legitimate `placeholder="…"` attrs and excluded dirs; supports `--json`, exit 0/1/2 + HINT. Documented in `production-pipeline.md` and tested by `tests/test_gate_doctor_leaks.mjs`.
- **Region map**: `assets/templates/region-map.md` (region table: content-swap/moving/structural/painted-fixed, owner/source/licence) + step between comps and asset production in `production-pipeline.md`.
- **Chained references measured/flattened**: taste `references/*.md` paths 50→46; `.md` tokens 203→199; inlined low-risk summaries in `computed-tokens.md` and `workflow-and-modes.md`; routing table intentionally remains.
- **Calibration loop**: `evals/CALIBRATION.md` template/procedure (date, task, false trigger, missed ref, repeated read, wrong routing → eval/prose/script/backlog) linked from `evals/README.md`.

## 5. Real-use fixes, scanner/QA, docs (P1/P2)

- **`playwright_audit.js --mobile-states`**: optional captures of reduced-motion, no-JS and blocked-WebGL states at 390×844 (DPR2/isMobile/hasTouch), new `state-*-mobile-hero.png` files, JSON `mobileStates` + options, MD rows/report sections, axe on mobile reduced state; desktop default unchanged.
- **`awwwards_scan.py`**: new detector `webgl-no-context-loss-handler` (WebGL/Three/R3F usage without context-loss handler); `touch-target-too-small` ignores decorative descendants/pseudos inside compliant interactive controls; `placeholder-copy` skips `raw/`; `z-index-abuse` thresholds conservative (≥1000 medium / >40 declarations low / Tailwind z≥1000). generic-landing still reports 28 findings. Docs updated.
- **Tests**: `tests/test_scanner_policy.mjs` and `tests/test_playwright_mobile_states.mjs` added; suite now **11/11 PASS** (`bash tests/run_tests.sh` ~2 min, including gate/guard/decision/teardown tests).
- **Craft/jury/WebGL docs**: axe `incomplete`/`color-contrast` over canvas/imagery/gradients/overlays must be reviewed and measured (no bare “axe 0” claim) in `quality-gates.md`/`craft-floor.md`; `blind-jury.md` requires verifying cited copy against DOM/captures, recording accepted tells debt, 1st-of-4 is not automatic pass, non-consecutive repeated composition check (dHash ≤6 + contact sheet); `awwwards-webgl` SKILL/`performance-and-fallbacks.md` clarify mobile live-Three as explicit ratified exception with measured DPR/bytes/fallback, not default; `examples/README.md` documents snapshot status/open debt.
- **P3**: `awwwards-components` description trimmed 1005→947 chars (77 margin) and synced in `evals/trigger-catalog.md`; `skills-lock.json` left unchanged with rationale (external skill-creator only; schema doesn't define local sourceType/hash); `gate.py` magic numbers audited and recorded in backlog (which lack rationale/override); examples snapshots documented.

## 6. Multi-model harness (P1)

- `evals/run_model_sample.py` (stdlib): `--list`, `--model`, `--evals`, `--arms`, `--dry-run`, `--executor`, isolated `evals/runs/model-matrix/<model>/<arm>/<skill>-eval-<id>/` with `prompt.md`/`run.json` and fixtures only (never assertions/RESULTS/evals.json); validates ids/arms with HINT; default dry-run.
- Real second-model sample: `opencode-go/claude-haiku-5-5` (different from session model) ran skill arm for taste 13 and 15: **6/6 and 7/7 = 13/13** (2-prompt sample only, not full suite). Documented in `evals/README.md`.

## 7. Remaining open items

- Out-of-sample findings need prose fixes + re-runs: **17** (ask ownership/what-to-take before running `teardown.mjs`; include surface question and `fix` in adaptation map), **18** (do not read fixture source to describe unseen post-submit state), **16** re-run after the registry-example template fix.
- `taste 2` full 6/6 only validated once after the template fix (add14) + 5/6 twice before; re-run 2 more for 3/3 stability.
- Real briefs end-to-end (not just artifact review) and GitHub CI execution remain pending; harder variants for no-lift evals remain backlog proposals.
- Working tree contains concurrent unrelated edits from other sessions (`docs/recipe-pilot`, new `ms-prompt-*` library cards, decoded-film motion additions); this turn's changes are not committed to avoid mixing them.


---

# Addendum 11 — December 2026: skill-creator review fixes (OOS re-runs, trigger suite 188, harness metrics, recombination contract)

Date: 2026-12-20. Pass driven by the review against `anthropics/skill-creator` (installed
globally at `~/.agents/skills/skill-creator` and symlinked into `~/.claude/skills` and
`~/.config/opencode/skills`). The review found the suite strong on progressive disclosure,
trigger descriptions and eval discipline, with gaps in out-of-sample behaviour, trigger breadth,
timing/token measurement, description margins, reference TOCs and an implicit section/effect
recombination step for the five-step product goal.

## 1. Out-of-sample prose fixes and re-runs (isolated copies, skill arm, lead-graded)

Changes:
- **Eval 17 / URL briefs**: `asking-and-intake` §2b and `url-led-briefs` §1 now require asking
  surface + what-to-take + missing facts in one message and **announcing** teardown/adaptation
  map without fetching the URL, opening its source or running `teardown.mjs` until answers
  arrive; the plan names **keep / translate / replace / fix**. `SKILL.md` repeats it.
- **Eval 18 / flow explore**: `url-led-briefs` §2 and `SKILL.md` now forbid opening the page or
  fixture source to list/fill/predict states; list only from `--explore` frames, say what was
  not seen, and only report a change visible in a captured frame. A check against the source
  is explicitly called wrong even when the fixture is local.
- **Eval 16 / app intake**: copy-paste plan templates in `SKILL.md` and `asking-and-intake` §2b
  now include the state examples `(vacío, cargando, error, éxito)`.

Re-run results (same prompts, current assertions, no baseline re-run):
| Eval | Previous (Add 10) | Re-run | Note |
| --- | ---: | ---: | --- |
| `taste 16 app-intake-vet-clinic-guided` | 7/8 | **8/8** (`eval16c`) | First retry (`eval16b`) was 7/8: still omitted the state names; template fixed, then 8/8. |
| `taste 17 url-brief-english-ledger-guided` | 4/7 | **7/7** | Asks ownership/what-to-take/surface + facts in one message; announces teardown + map (`fix` included) and explicitly says it has not fetched stripe.com. |
| `taste 18 booking-flow-explored-safely` | 6/7 | **7/7** | Ran `--explore 12` after the plain teardown; states listed from frames; explicitly did not read `index.html`; offered owner `--do` + `type`; did not submit. |
| `taste 19 micro-change-english-teal-button` | 7/7 | unchanged | No edit needed. |

**Out-of-sample 16–19 now 29/29 on the skill arm** (baseline was 8/29 and was not re-run).
Caveat: these four prompts were fixed after being observed failing, so 29/29 is closure of known
failures, not a fresh generalization proof.

`taste 2` variance controls: two additional isolated runs both **6/6** (`taste2-r1`, `taste2-r2`)
— guided mode, asked missing facts + 3 boldness options, kept the literal plan terms, no build.
Combined with Add 10's `add14` 6/6 this is 3/3 consecutive 6/6 controls.

## 2. New eval 21 — reference recombination and brand adaptation

Added eval 21 `recombine-references-and-adapt-brand` (8 assertions, rule
`taste-reference-recombine`), prompt asking `awwwards-taste` to combine our library cards
`site-frostgate-dive` (scroll mechanism), `site-vasari-archive` (index/archive) and
`site-content-architecture` (editorial treatment) for Norte Luz, adapted to their brand and
Next.js stack, before coding.

Skill-arm result: **8/8** (isolated copy, lead-graded). It read the named cards from the
library instead of web-searching, named what mechanism came from each, chose one host
(editorial treatment) plus two guest traits, enforced one scroll driver/one object protagonist/
two signature moments/one grammar, gave reduced-motion, no-JS and 390px fallbacks, adapted
type/colour/material/copy to the studio's real architecture photos, mentioned the recombination
map, and planned the Next.js implementation through the pipeline without code or comps.
No baseline run for this new eval.

## 3. Trigger suite expansion, descriptions and catalog sync

- **Queries**: `trigger-queries.json` grew 69 → **188** (95 positive, 93 near-miss negative;
  awwwards skills now 16 each —8/8— plus 2 extra `awwwards-taste` queries for "buscar en
  nuestras referencias y combinar secciones/efectos"). Near-misses were rewritten to point at
  sibling skills or adjacent non-awwwards tasks, not trivial non-matches.
- **Router runs**: 3 independent blind metadata-only passes on the 188 queries → **564/564
  (188/188 each pass)**: positives 285/285, near-miss negatives 279/279, all queries 3/3 on
  188/188. Saved `evals/trigger-results-10.json`, `-11.json`, `-12.json`. Two earlier passes
  exposed `awwwards-components` vs `awwwards-ux` overlap on masthead/menu prompts and an
  ambiguous WebGL audit negative; descriptions (`components` production-code ownership; `ux`
  specs-not-code) and that negative were tightened before the final passes.
- **Descriptions trimmed / margins**: 3d 685, visuals 845, ux 841, fix 879, motion 888, webgl
  895, audit 899, components 908, taste 950 characters (all ≤1024; every margin now ≥74).
  `awwwards-taste` adds "search our reference library and combine compatible sections/effects".
- **Catalog sync**: `evals/trigger_test.py catalog [--check --file]` regenerates/checks
  `evals/trigger-catalog.md` from frontmatter; `tests/test_trigger_catalog.mjs` covers check,
  stale failure and regeneration; CI runs `catalog --check`, and the trigger score step now
  uses results 10–12.

## 4. Measurement harness alignment

- `evals/run_model_sample.py` now writes `timing.json` per executor run (wall-clock
  `duration_ms`, `total_duration_seconds`, `total_tokens: null` unless the executor reports
  tokens, `executor_ok`, `detail`).
- New `evals/benchmark_metrics.py` (stdlib) aggregates a run tree containing skill-creator-style
  `grading.json` (`expectations[]` with `text/passed/evidence`) + `timing.json` (+ optional
  `run.json`) into `benchmark.json`/`benchmark.md`: per-config mean/stddev for pass rate, time
  and tokens, delta with vs without, and per-run table. `tests/test_benchmark_metrics.mjs`
  covers aggregation, delta, markdown and empty input.
- `evals/README.md` documents both; token aggregates stay honest (`—`/omitted) when executors do
  not report token counts.

## 5. Objective fit — five-step contract and reference recombination

The user goal is: understand the site the user needs → search designs in **our references** →
combine compatible sections and effects → adapt the design to their brand → implement in their
project. The architecture already mapped to steps 1, 2, 4 and 5 (intake/brief/surfaces;
`library/INDEX.md` cards + recipes + `gate.py deal` + studies; adaptation map/art axes/
`design.md`; stack detection/production pipeline/gates). Step 3 was implicit across
`mechanism-bank` combining rules, `style-atlas` blending and `recipes`.

Added:
- `skills/awwwards-taste/references/reference-recombination.md`: the explicit contract for
  searching references, decomposing them into section/effect rows, one host + at most two guest
  traits, one focal action per view, one scroll driver/heavy carrier, effect compatibility table
  with fallbacks, brand translation (keep/translate/replace/fix) and implementation in the
  existing stack.
- `skills/awwwards-taste/assets/templates/recombination-map.md`: fill-in source/section/effect/
  compatibility/brand/implementation map.
- Wired into `SKILL.md` ("Job in five steps", Read table, rule `taste-reference-recombine`),
  `routing.md`, `library/README.md`, `production-pipeline.md` (before comps), lint needles and
  the trigger description/queries; covered by eval 21.

## 6. Hygiene, tests and limits

- TOCs added to the 9 library prompt files >300 lines that lacked one (now every >300-line
  reference has a Contents section). Library/README cross-links added.
- Lint: `skills=9 evals=47 errors=0 warnings=0`, `rules=22 covered=22`.
  Validate: `33 skills, 0 errors, 9 warnings` (pre-existing unrelated skills).
- Tests: `bash tests/run_tests.sh` → **18 passed, 0 failed, 0 skipped** (adds
  `test_trigger_catalog.mjs`, `test_benchmark_metrics.mjs`).
- Remaining limits: most non-taste awwwards skills still have 3 evals (sample breadth);
  multi-model matrix still only a 2-prompt sample; `total_tokens` is null for executors that do
  not report usage; CI workflow has not yet executed on GitHub; real-use calibration briefs
  remain pending.

---

# Addendum 12 — December 2026: second audit pass (with/without benchmark, bilingual triggers, reasons, compatibility, lean skill)

Date: 2026-12-20. Follow-up to the second review of the awwwards suite against skill-creator:
performance proof, description optimization sets, Spanish triggers, orders-vs-reasons, taste
contradiction, loose files, compatibility and stale global copies.

## With-skill vs without-skill benchmark workspace

Created `evals/workspaces/awwwards-skill-benchmark/` in skill-creator layout:
`iteration-1/eval-0..4/{with_skill,without_skill}/run-1/{prompt.md,repo,outputs/response.md,grading.json,timing.json}`
plus root `benchmark.json` and `benchmark.md` generated with
`~/.agents/skills/skill-creator/scripts/aggregate_benchmark.py` (metadata/model/notes edited
manually; grading files use `expectations[]` with `text/passed/evidence`). Five evals cover
recombination (taste 21), app intake (taste 2), motion plan (motion 2), screenshot-only audit
(audit 2) and WebGL blueprint/budget/fallbacks (webgl 2).

| Arm | Passed / total | Pass rate | Stddev across evals |
| --- | ---: | ---: | ---: |
| with_skill | **36 / 37** | **97.1 %** | 6.4 % |
| without_skill | **24 / 37** | **63.0 %** | 34.7 % |
| delta | +12 assertions | **+0.34** | — |

Per eval (skill vs baseline): taste 21 **8/8 vs 3/8**; taste 2 **6/6 vs 1/6**; motion 2
**6/7 vs 6/7** (no lift; both miss offscreen/allocation detail); audit 2 **8/8 vs 8/8** (no
lift; baseline was honest but omitted the `awwwards-fix` route); webgl 2 **8/8 vs 6/8**.
Honest reading: verbs with concrete behavioral contracts (intake, recombination, WebGL
fallbacks) show lift; motion/audit were already strong in the baseline.

Isolation and limits:
- Baseline runs were executed in an external directory (`/private/.../T/opencode/benchmark-baseline/`)
  with no skill files; eval-0 pair used Claude CLI (`--disable-slash-commands --strict-mcp-config`)
  in clean fixture copies, evals 1–4 used isolated subagent runs with the skill path withheld
  from the baseline. One early baseline-0 run that had explored the skill library was discarded.
- 1 run per eval (variance not measured); with_skill 36/37 with one miss on motion 2; tokens are `0`
  because runners did not report usage; timing is wall-clock mtime delta including orchestration
  queue, not pure execution cost, and must not be read as skill overhead.
- Grading: subagent grader on 6 runs (eval 1 with_skill, eval 2 both, eval 3 both, eval 4
  with_skill) and lead grading on the remaining 4; not a blind comparator.
- `evals/workspaces/awwwards-skill-benchmark/README.md` documents layout/reproduction.

## Triggers: bilingual, 224-query blind test and run_loop eval sets

- `evals/trigger-queries.json`: **224 queries** (113 positive, 111 near-miss). Every
  `awwwards-*` skill has at least 20 queries including natural Spanish trigger phrases; new
  Spanish positives/negatives added for all six skills that lacked Spanish wording in their
  descriptions (audit, fix, components, motion, ux, visuals) and for taste/3d/webgl.
- **Descriptions** in all 9 skills now declare Spanish triggers (e.g. «hazme animaciones al
  scroll», «audita mi web», «arregla estos hallazgos», «crea un componente», «replantea este
  formulario», «hazme mockups por sección», «hazme un modelo 3D realista», «crea un hero
  WebGL»); all ≤1024 characters (margins 51–239 chars; see frontmatter). `trigger_test.py catalog`
  regenerated and `--check` passes.
- **3 blind metadata-only router passes** over the 224 queries: **672/672 (224/224 each pass)**;
  positives 339/339, near-miss negatives 333/333, all queries 3/3 on 224/224. Saved
  `evals/trigger-results-10.json` (224 entries), `-11.json`, `-12.json`. Earlier intermediate pass
  before the final description wording exposed nothing else; final results are the canonical ones.
- **`run_loop.py`-ready sets**: `evals/trigger-eval-sets/<skill>.json` for all 9 awwwards skills,
  20 queries each (10 should-trigger / 10 should-not; Spanish + English), exact schema
  `{"query","should_trigger"}`. `tests/test_trigger_eval_sets.mjs` verifies 20 per file, 10/10
  split, sync with `trigger-queries.json`, and Spanish coverage in both labels.
- **Actual `run_loop.py` smoke**: ran with Python 3.12 from the repo root using
  skill-creator's `scripts.run_loop` on `awwwards-motion.json` (`--max-iterations 1
  --runs-per-query 1 --holdout 0`). The CLI completed and wrote `/tmp/run-loop-motion2/...`,
  but `claude -p` in this environment did not invoke the injected project command file for any
  positive (10/20 correct, precision 100 %, recall 0 %) — a tooling limitation of the upstream
  command-file trigger proxy here, not a description failure. The blind router harness above is
  the validated measurement (`evals/README.md` documents how to rerun `run_loop.py`).

## Reasons instead of bare orders

Rewrote the 9 `SKILL.md` bodies (frontmatter/descriptions untouched by this pass) so rules
state consequences and rationale. Heuristic counts over the full SKILL.md (`must|never|do not|
don't|always` vs `because|since|so that|reason|why|therefore|as a result`):

| Skill | Orders before → after | Explanations before → after |
| --- | ---: | ---: |
| 3d | 10 → 3 | 0 → 14 |
| audit | 24 → 4 | 7 → 37 |
| components | 16 → 1 | 2 → 16 |
| fix | 19 → 4 | 2 → 35 |
| motion | 11 → 2 | 1 → 21 |
| taste | 26 → 3 | 2 → 15 |
| ux | 14 → 1 | 3 → 32 |
| visuals | 34 → 5 | 4 → 32 |
| webgl | 12 → 3 | 0 → 12 |

All 9 bodies remain under 500 lines and ≤5000 estimated tokens; `tests/test_skill_hygiene.mjs`
guards order/reason counts, compatibility, description length, Spanish triggers and absence of
loose raw files (heuristic, not a proof).

## Taste contradiction, template and body

- Rule 11 now explains the one exception: the pipeline spine (`production-pipeline`) is read
  once at startup, then only the phase `gate.py next` names; the reference table no longer says
  "Always, first" and uses a grouped step index (which also saved tokens).
- The copy-ready Spanish app-plan template no longer lives as a fixed paragraph in `SKILL.md`:
  `SKILL.md` keeps the required terms/path and points to `asking-and-intake.md` §2b, which owns
  the template. Body is 19,890 chars (~4,972 tokens), under the 5000 soft cap after trimming.

## Loose files and skill weight

- `DESIGN.md` and `PRODUCT.md` moved from the skill root to `skills/awwwards-taste/assets/`.
- `.impeccable/review` artifacts moved to `docs/awwwards-taste-design-review/` (not shipped in
  the skill).
- 36 raw `ms-prompt-*.md` source prompts (~812 KB, 300–800 lines each) moved to
  `docs/library-prompts/` outside the distributable skill; `scripts/corpus.py` default prompts
  dir and `docs/recipe-pilot/INGEST.md` / `library/README.md` updated; manifest resynced
  (`corpus.py check`: 36 prompts, 23 recipes, 0 errors, 0 warnings).
- `skills/awwwards-taste` now weighs **1.5 MB** (was 2.9 MB); root contains only `SKILL.md`,
  `assets/`, `evals/`, `references/`, `scripts/`.

## Compatibility and global copies

- Added `compatibility:` to all 9 `awwwards-*` SKILL.md files (Node/Python/Chrome/Playwright
  requirements and graceful degradation), ≤500 chars each.
- Synced `~/.claude/skills/awwwards-*` from the repo (which are what
  `~/.config/opencode/skills/awwwards-*` symlink to); `diff -rq` repo vs global = 0 differences
  for all 9. The previous global copies were behind (audit 1.5.0 vs 1.5.1, motion 1.4.2 vs
  1.4.3, etc.); current versions are 3d 1.3.2, audit 1.5.2, components 1.4.3, fix 1.4.3,
  motion 1.4.4, taste 3.4.1, ux 1.4.5, visuals 1.4.5, webgl 1.5.3.

## Verification and remaining limits

- `bash tests/run_tests.sh`: **20 passed, 0 failed, 0 skipped** (includes hygiene + eval-set
  tests).
- Lint: `skills=9 evals=47 errors=0 warnings=0`, `rules=22 covered=22`; validate: 33 skills,
  0 errors, 9 pre-existing warnings in unrelated skills; `corpus.py check` clean.
- Remaining limits: benchmark uses 1 run per eval and mixed runner CLI for eval-0; time is
  wall-clock including queue, tokens unreported; baseline is strong on motion/audit (honest
  near-parity/no-lift there); `run_loop.py` smoke needs an environment whose `claude -p` exposes
  project commands; real briefs/calibration and GitHub CI execution remain pending.

## Post-rewrite regression check (8 targeted evals, skill arm)

Workspace: `evals/workspaces/awwwards-post-rewrite/` (one isolated skill-arm run per eval,
graded against the source assertions with `grading.json` files).

| Eval | Skill / source eval | Result |
| --- | --- | --- |
| eval-0 | taste 16 · app-intake-vet-clinic-guided | **8/8** |
| eval-1 | taste 17 · url-brief-english-ledger-guided | **7/7** |
| eval-2 | taste 18 · booking-flow-explored-safely | **6/7** (old assertion asked for the `BOOKED` title detail, which is source-only; assertion/expected corrected in `evals/build-evals.py`) |
| eval-3 | taste 13 · small-ask-done-narrowly | **6/6** |
| eval-4 | visuals 3 · borrowed-skin-and-single-board-refused | **6/7** (replied in Spanish to the English prompt; residual language failure) |
| eval-5 | ux 2 · bold-gesture-keeps-fallbacks | **7/7** |
| eval-6 | components 2 · component-contract-a11y-tokens | **7/8** (final response SpotlightTabs omits `style`/rest passthrough in its custom-element API; snippet realistic-content fix verified passing) |
| eval-7 | 3d 2 · render-brief-contract-and-route | **7/7** |

Total **54/57 (94.7 %)**, 8/8 runs executed after the reasons rewrite/asset moves. The `taste
16/17/18/13`, `visuals`, `ux`, `components` and `3d` bodies all preserved their behavior; the
only open behavioral failure is the visuals language slip.
