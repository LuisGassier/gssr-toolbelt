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
