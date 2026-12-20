# Skill Benchmark: awwwards-skill-suite

**Model**: opencode subagent default (DeepSeek V4.1 Flash) for evals 1-4; eval-0 pair via Claude CLI (sonnet)
**Date**: 2026-12-20T19:58:51Z
**Evals**: 0, 1, 2, 3, 4 (1 runs each per configuration)

## Summary

| Metric | With Skill | Without Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 97% ± 6% | 63% ± 35% | +0.34 |
| Time | 523.0s ± 400.3s | 854.6s ± 271.1s | -331.5s |
| Tokens | 0 ± 0 | 0 ± 0 | +0 |

## Notes

- 5 evals x 2 arms, 1 run per eval; with_skill 36/37 (97.1%), without_skill 24/37 (63.0%), delta +12 assertions (+0.34 pass rate).
- Per eval (skill vs baseline): taste 21 recombination 8/8 vs 3/8; taste 2 app intake 6/6 vs 1/6; motion 2 plan 6/7 vs 6/7 (no lift; both miss offscreen/allocation detail); audit 2 screenshot-only 8/8 vs 8/8 (no lift; baseline honest but omitted the awwwards-fix route); webgl 2 blueprint 8/8 vs 6/8.
- Eval-0 pair ran in clean fixture copies via Claude CLI --disable-slash-commands --strict-mcp-config (sonnet); eval-0 baseline had no skill files available; an earlier baseline-0 run that had explored the skill library was discarded. Evals 1-4 used isolated subagent runs (baseline told not to read skills).
- Time values are wall-clock mtime deltas including subagent queue/orchestration, not pure execution time; tokens are 0 because runners did not report token usage. Do not read time as skill cost.
- Grading: agent grader on 6 runs (eval 1 with_skill, eval 2 both, eval 3 both, eval 4 with_skill) and lead grading on 4 remaining runs; not a blind comparator.