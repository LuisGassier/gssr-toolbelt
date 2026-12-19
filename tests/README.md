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
- `lib.mjs` — shared spawn/temp-dir/assert helpers.

## Skip policy

The teardown tests need headless Chrome (same discovery as `teardown.mjs`, or
`CHROME_PATH`). If none is found they print `SKIP: Chrome not found …` and exit 0; the
runner reports them as `SKIP`, not `PASS`, and still exits 0 as long as nothing fails.
