# Script tests

Versioned, dependency-free Node tests (Node 22+) for the `awwwards-taste` scripts and the
eval decision-answer harness. They run outside `skills/`, so they do not affect the skills
lint, and they write only to temporary directories that are removed on exit.

Run everything:

```bash
bash tests/run_tests.sh
```

The runner executes every `tests/test_*.mjs` in order, prints `PASS`, `FAIL` or `SKIP` per
file, and exits non-zero if any file fails. `NODE=/path/to/node` overrides the binary.
Nothing listens on a fixed port: `decide.mjs` uses an ephemeral port and exits on its own
(`--timeout` / after the answer), `teardown.mjs` serves its fixture on an ephemeral port
and kills its own headless Chrome profile.

## Files

- `test_decide_guard.mjs` — mechanism guard of `skills/awwwards-taste/scripts/decide.mjs`.
  Spawns `decide.mjs --kind direction --payload <tmp.json>` for:
  - every colour/material token the guard claims (Spanish + English, accents and case):
    expects exit 2, the "mechanism names a look" error and its `HINT`;
  - accepted mechanisms (ambiguous words `red`, `verde`, `negro`, `naranja`, the phrase
    "la red de tostadores… café verde", normal action mechanisms, word-boundary cases):
    expects a later pre-listen check (`type` missing) to fail with exit 2 and no look error,
    proving the mechanism guard ran and did not fire;
  - one fully valid payload with ambiguous mechanisms: expects it to reach server start,
    print its local decision URL, and exit 3 ("still waiting") on a short `--timeout`.
- `test_answer_decision.mjs` — integration test for `evals/answer_decision.mjs` against a
  real `decide.mjs` (`--no-open --timeout 20 --out <tmp>`): answers via `--from-log` and
  `--url`, checks the printed `ANSWER {json}`, the saved `decision-<kind>.json` (choice,
  steer, payload hash, options) and exit 0, plus usage/non-local-URL rejections.
- `test_decision_eval_flow.mjs` — end-to-end tests for `evals/run_decision_eval.mjs`
  (eval-harness / human-proxy only) against a real `decide.mjs`:
  - answered path (eval 4/9): spawns `decide.mjs --kind direction --no-open --timeout 20`
    with a valid 3-option payload (palette/type), appends its stdout to a temp
    `.awwwards/decide.log`, runs `run_decision_eval.mjs --log <log> --choice a --timeout 15`;
    asserts exit 0, the `ANSWER {"choice":"a","steer":""}` line, saved
    `decision-direction.json` (by page, kind, choice, steer, payload hash, 3 options, no
    `own`) and `decide.mjs` exit 0;
  - runner usage errors (exit 2 with `HINT`) and a missing-log timeout (exit 1 with `HINT`);
  - eval 14 unanswered path: `decide.mjs --timeout 0.5` with no answer prints its decision
    URL, exits 3 with `STILL WAITING`, prints no `ANSWER` and creates no decision file.
- `test_teardown_bot_wall.mjs` — runs `teardown.mjs` on `evals/fixtures/bot-wall` into a
  temp `--out`: `teardown.md` has the `BLOCKED` / bot-wall warning and "do not turn this
  into a card"; no `strip.png` or strip run is produced.
- `test_teardown_draw_gate.mjs` — runs `teardown.mjs` on `evals/fixtures/draw-gate` twice:
  first pass warns it measured an entry gate (`DRAW A ZERO`, `GATE NOT OPENED`); second
  pass with `--do '[{"wait":1200},{"circle":[720,450,220],"ms":1400},{"wait":2000}]'` opens
  it and records `Atelier Nube` in `teardown.json`/`teardown.md`.
- `test_teardown_quiz_explore.mjs` — runs `teardown.mjs --explore 12` on
  `evals/fixtures/quiz-flow`: states arrive in order (start → q1 → q2 → form), frames are
  written, and `teardown.json`/`teardown.md` record the form field as seen but **not
  filled** and `Send` as **never pressed** (and never pressed Delete).
- `test_scanner_policy.mjs` — runs `skills/awwwards-audit/scripts/awwwards_scan.py` on
  `evals/fixtures/generic-landing` (28 findings baseline, still flags z-index 9999) and on
  temporary synthetic projects: pure static/2D-canvas pages have no
  `webgl-no-context-loss-handler`, WebGL/R3F without `webglcontextlost`/`onContextLost` emits
  it (medium/low with fix hint), handled projects do not; nested spans/pseudo-elements inside
  a 44px button are not `touch-target-too-small` while standalone 20px targets are;
  `placeholder-copy` ignores `raw/` but still flags `src/`; coherent z-index stacks (32
  declarations max 500) are not flagged while max ≥1000 and >40-declaration sprawl are.
- `test_playwright_mobile_states.mjs` — with Playwright + Chrome available (skips otherwise),
  serves a static fixture on an ephemeral port and runs `playwright_audit.js` twice: with
  `--mobile-states`, checks `mobileStates` in `audit-report.json` has reduced/no-JS/blocked-
  WebGL captures at 390×844 (`state-*-mobile-hero.png`), desktop states remain unchanged and
  the Markdown report records them; without the flag, no mobile state screenshots or report
  fields appear.
- `test_gate_oneshot_guard.mjs` — runs `gate.py init` in isolated temp projects: guided init
  works without `--user-asked`; `--mode oneshot` without `--user-asked` (or with a blank
  quote) exits 2 with a `HINT:` saying guided is the default and creates no
  `.awwwards/state.json`; `--mode oneshot --user-asked "hazlo directo sin preguntar"` exits 0
  and records `oneshot_quote`; `gate.py brief --field surface --value read` is accepted.
- `test_gate_doctor_leaks.mjs` — runs `gate.py doctor` and `gate.py leaks` in temp projects:
  doctor reports `OK` on a freshly initialised guided project, exit 1 with `FAIL` + `HINT`
  when state is missing (and creates nothing), catches missing asset / changed comp files
  and a recorded `design.md` that disappeared, exits 0 with warnings for pending phases, and
  leaves every file byte-identical (no `commands.log` written); leaks exits 0 on clean HTML
  with `placeholder="Email"` and markers only in `.awwwards/`, `docs/`, `tests/` or
  `node_modules/`, exits 1 listing `file:line` for `SAMPLE`, `lorem ipsum`, `TODO` and
  `data-brief` markers (plain text and `--json`).
- `test_film_scrub_recipe.mjs` — real-Chrome test of
  `skills/awwwards-motion/assets/recipes/decoded-film-scrub.js`. Builds a 75-frame single-keyframe
  H.264 clip with ffmpeg (red channel = frame index, B-frames on), serves it with the recipe and
  mp4box.js (downloaded from unpkg), decodes it through the WebCodecs worker and checks frame
  count, fps, backward-order draws, sub-frame blending, clamping, edge feather and the repaint
  callback. SKIPs without ffmpeg, Chrome, network for mp4box, or WebCodecs/H.264 in that Chrome.
- `test_probe_media.mjs` — `skills/awwwards-visuals/scripts/probe_media.py` against media with known
  truth built on the fly (ffmpeg clips with a moving subject, a cutout, a 4×3 sheet, a sheet whose
  objects are joined by a faint shadow, an opaque plate): meta, stage colour, subject box, hold time,
  seam drift between chained clips, alpha box, crop boxes within 2 px, the joined-by-shadow warning,
  and exit code 2 on bad input. SKIPs without ffmpeg or Pillow.
- `test_recipe_schema.mjs` — `scripts/recipes.py check --library` against `references/library/recipes/schema.json`: the template and
  every library recipe validate, and 12 deliberately broken copies (bad family, carrier, driver, tier, media kind, stage mode, acceptance;
  timeline without `time_map`; `time_map.kind` without its block; missing `qa_hook`; state without `secondary`; empty `acts`) plus an
  id/file-name mismatch each fail with the right message. Keys starting with `_` are ignored; unreadable JSON exits 1.
- `test_recipes_cli.mjs` — `recipes.py`: `list` (template hidden), `show`, `new --from` (brand fields, source measurements and notes are
  blanked, the mechanism is kept, an `_adapt` note is written, no overwrite), `check --strict` (rejects TODO, accepts a filled recipe), the
  template as a static page, `table` (one row per medium, code-built models achievable here, clips "ASK THE USER") and the card → recipe
  lookup the deal uses.
- `test_gate_recipe.mjs` — the recipe step as a default gate: a landing is blocked until a recipe is registered; an unfilled recipe is
  refused; registering prints the producibility table; editing it afterwards is caught; every recipe medium must be a declared asset before
  `build`; a waiver needs the user's words; `app`, `flow` and `component` projects and states from before this step are never blocked.
- `test_corpus.mjs` — `scripts/corpus.py`: every prompt gets a manifest row (signals, a heuristic guess, status; media counted without storing
  URLs), a second sync changes nothing, curated verdicts and notes survive a sync, a changed prompt is flagged stale, a deleted file keeps its
  row, recipes link by `source.prompt`, verdicts are seeded from `fit-test.md`, `draft` writes mechanical facts only (no URLs, TODO elsewhere, no
  overwrite), and `check` fails on a recipe with a URL or one that points at nothing (an unsynced prompt is only a warning). Also runs `check`
  on the real corpus.
- `test_trigger_catalog.mjs` — `evals/trigger_test.py catalog`: fails when
  `evals/trigger-catalog.md` drifts from the current `skills/*/SKILL.md` frontmatter and
  regenerates a byte-identical catalog from a temp file.
- `test_benchmark_metrics.mjs` — `evals/benchmark_metrics.py`: aggregates
  `grading.json` + `timing.json` + `run.json` into `benchmark.json`/`benchmark.md`,
  computing per-config mean/stddev for pass rate, time and tokens plus the with-vs-without
  delta, and failing cleanly when no `grading.json` exists.
- `test_skill_hygiene.mjs` — static checks for all 9 `awwwards-*`: `compatibility`
  declared (20–500 chars), description ≤1024 with Spanish trigger text, no loose
  `DESIGN.md`/`PRODUCT.md`/`.impeccable` at skill root, no raw `ms-prompt-*` corpus inside the
  skill, body imperative-order count ≤8 with explanatory reasons ≥ orders (heuristic, not a
  proof), and body ≤500 lines.
- `test_trigger_eval_sets.mjs` — `evals/trigger-eval-sets/*.json`: 20 queries per awwwards
  skill (10/10), `{query, should_trigger}` schema for skill-creator `run_loop.py`, sync with
  `trigger-queries.json`, and Spanish positive + negative trigger coverage.
- `lib.mjs` — shared spawn/temp-dir/assert helpers.

## Skip policy

The teardown tests need headless Chrome (same discovery as `teardown.mjs`, or
`CHROME_PATH`). If none is found they print `SKIP: Chrome not found …` and exit 0; the
runner reports them as `SKIP`, not `PASS`, and still exits 0 as long as nothing fails.
`test_playwright_mobile_states.mjs` also needs a Playwright installation discoverable via
`PLAYWRIGHT_NODE_PATH`, `NODE_PATH`, `node_modules` or common sibling/global locations, and
skips with a `SKIP:` line if Playwright or Chrome is unavailable. `test_scanner_policy.mjs`
uses `python3` (override with `PYTHON`).
