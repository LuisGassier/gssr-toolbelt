# Adding more ms-prompts

What the flow guarantees: **every prompt is counted, nothing existing is removed, recipes are an addition.**

```
docs/library-prompts/ms-prompt-*.md  (raw corpus, outside the skill)
      │  python3 scripts/corpus.py sync        automatic, idempotent
      ▼
docs/recipe-pilot/corpus.json   one row per prompt: words, libraries, media counts (never URLs), drivers,
      │                         flags, a heuristic guess of tier/family/carrier/driver, status, fit verdict
      │  /ingest-prompts  (Claude reads each backlog prompt, distils it)
      ▼
<id>.recipe.json  (only the ones someone has distilled)  ──►  library card / INDEX row (when you want the deal to offer it)
```

## When you drop new prompt files in

Put raw `ms-prompt-*.md` files in `docs/library-prompts/` (not inside `skills/`): the skill ships distilled cards and recipes, not 300–800-line raw prompts.

1. `python3 scripts/corpus.py sync`. It lists what is **new / changed / missing**, the **backlog** (no recipe yet, best first) and the
   carrier x driver pairs that appear in the corpus but in no recipe. A prompt you add is counted from this moment, recipe or not.
2. In Claude Code, type **`/ingest-prompts`** (`.claude/commands/ingest-prompts.md`). It takes the top of the backlog, reads each prompt in full,
   drafts and distils the recipe, validates it, and records the verdict. You review; nothing is committed for you.
3. `python3 scripts/corpus.py check` before committing: a recipe that links out (a URL), or points at a prompt that does not exist, is an
   error. A prompt that was added but not synced is only a warning.

## What is automatic and what is not

| Step | Who |
| --- | --- |
| list, hash, count words, headings, libraries, media counts, flags | script |
| guess tier / family / carrier / driver | script, a heuristic (the report prints its hit rate against the recipes that exist) |
| keep curated fields (fit verdict, read depth, notes) across syncs; flag a prompt that changed; keep the row of a deleted file | script |
| rank the backlog (new carrier x driver pairs first, schema-breaking and composed prompts next, static last) | script |
| distil the recipe, judge whether the schema fits | Claude, from the whole prompt |
| decide to change the schema | you |

## Rules

- **Additive.** `sync` never edits a prompt, a recipe or a card. A deleted prompt file keeps its manifest row, marked `missing`.
- **No links in recipes.** The manifest stores metadata only, so it is safe to ship even if the raw prompts stay local.
- **Verdicts carry the schema they were judged against** (`fit_schema`). A `BREAKS` against an older schema is re-checked, not treated as news.
- **The guess is not the truth.** Today it matches the distilled recipes on tier 6/8, family 7/8, carrier 5/8, driver 8/8; it returns
  `unknown` for carriers it does not model (layered cutouts, stacked cutouts, sprite arcs) rather than invent one.
- Whether recipes make the **generated sites better** is not measured yet. The flow organises and structures the corpus; proving the benefit
  needs a blind comparison of the same brief built with and without a recipe (see `README.md`, "Next").
