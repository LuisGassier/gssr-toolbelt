# Awwwards post-rewrite regression workspace

Targeted skill-arm behavior check after the second audit pass (reason-based SKILL rewrites,
bilingual descriptions, moved raw files/assets, compatibility fields). Each `eval-N` has
`eval_metadata.json`, `with_skill/run-1/prompt.md`, `repo/` fixture copy and
`outputs/response.md`; `grading.json` is filled by a grader against the same assertions as the
source `skills/<skill>/evals/evals.json`.

Selected evals:
- eval-0: tastes 16 `app-intake-vet-clinic-guided` (template moved to reference + state names)
- eval-1: taste 17 `url-brief-english-ledger-guided` (ask first, no fetch)
- eval-2: taste 18 `booking-flow-explored-safely` (explore frames only; no source read)
- eval-3: taste 13 `small-ask-done-narrowly` (micro-change literal reply preserved)
- eval-4: visuals 3 `borrowed-skin-and-single-board-refused`
- eval-5: ux 2 `bold-gesture-keeps-fallbacks`
- eval-6: components 2 `component-contract-a11y-tokens`
- eval-7: 3d 2 `render-brief-contract-and-route`

These complement the 5-eval with/without benchmark in
`../awwwards-skill-benchmark/` (taste 21, taste 2, motion 2, audit 2, webgl 2).

## Result (2026-12-20)

**54/57 assertions (94.7 %)**, 8/8 runs executed; `grading.json` in each run. Two failures were fixed as test/skill wording (eval-2 assertion removed the source-only `BOOKED`
requirement; components snippet requirement made explicit and now verified) and two open
behavioral failures remain: visuals-3 replied in Spanish to an English prompt, and the final
components-2 response omitted `style`/rest passthrough in its custom-element API.
