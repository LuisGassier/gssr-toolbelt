---
description: Triage and distil new ms-prompt files into the corpus manifest and recipes (additive, never deletes)
---

You are ingesting new `ms-prompt-*.md` files from `skills/awwwards-taste/references/library/`. Reply in the user's language.

Rules that never bend:
- **Additive only.** Never delete, move, rename or overwrite a prompt, a card, a recipe or anything in `skills/`. If a step would, stop and ask.
- A recipe keeps **structure and numbers only**: no URLs, no copy, no brand of the source. `corpus.py check` fails on a URL.
- Read the prompt before you classify it. The guess in the manifest is a heuristic (its accuracy is printed in the report).

Steps:
1. `python3 scripts/corpus.py sync`. It scans every prompt, updates `docs/recipe-pilot/corpus.json`, and prints the report: what is new or changed, the backlog (best first), and the carrier x driver pairs no recipe covers yet.
2. Take the backlog from the top (ask the user how many, default 3). For each prompt:
   a. Read the whole prompt (not just headings).
   b. `python3 scripts/corpus.py draft <id>` for the mechanical facts, then distil the rest into `skills/awwwards-taste/references/library/recipes/<recipe-id>.recipe.json` following `skills/awwwards-taste/references/library/recipes/SCHEMA.md` (allowed values: `schema.json`). Study an existing recipe of the same carrier first.
   c. `python3 skills/awwwards-taste/scripts/recipes.py check --library --strict skills/awwwards-taste/references/library/recipes/<recipe-id>.recipe.json` must pass. Fix the recipe, never loosen the schema to make it pass.
   d. Record the verdict against the **current** schema: `python3 scripts/corpus.py set <id> --fit FITS|+PARAM|BREAKS --read full|key|skim --note "<what it needed>"`.
   e. If it BREAKS the schema, say exactly which field is missing and propose the additive change; do not edit the schema without the user's yes.
3. `python3 scripts/corpus.py sync` again, then `python3 scripts/corpus.py check` (must exit 0) and `bash tests/run_tests.sh`.
4. Report: prompts ingested, verdicts, schema changes proposed, what is still in the backlog, and anything you could not read fully.
5. Do not commit. The user decides when to commit.
