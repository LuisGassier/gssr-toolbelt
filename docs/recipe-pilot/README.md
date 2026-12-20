# Recipe pilot — can a build prompt be reduced to a schema?

> **Moved:** the recipes, schema and validator now live in the skill: `skills/awwwards-taste/references/library/recipes/` (data, `SCHEMA.md`,
> `schema.json`), `skills/awwwards-taste/scripts/recipes.py` and `skills/awwwards-taste/references/recipes.md`, and the recipe step is a
> default gate for landings and experiences (`gate.py recipe`). This folder keeps the research notes (this file, `fit-test.md`), the corpus
> manifest (`corpus.json`) and the ingest guide (`INGEST.md`); the file names below refer to the moved recipes.
>
> **Status (2026-12-20):** schema v2.2 (`skills/awwwards-taste/references/library/recipes/SCHEMA.md`, `schema.json`) with **14**
> library recipes: the original eight plus `skytear` (field + shader), `kindred` (Canvas2D luminance field), `brewnight`
> (plates-with-entrance-clips), `norva` (video-seek), `chainmind` (code-built pinned model) and `pokepal` (flow assembly).
> All 36 prompts are typed in `corpus.json` and evaluated in `all-prompts-comparison.md` (30 FITS, 6 `+PARAM`, 0 BREAKS under v2.1;
> the six additive fields are now in v2.2). Each recipe names its library card, all cards are in `library/INDEX.md`, and `gate.py deal`
> prints the recipe id under a dealt card. Where this file and `all-prompts-comparison.md` disagree, the comparison is newer.

Date: 2026-12-19. Scope: three prompts distilled by hand (Ember & Bun, Kicklab, Vasari), then a
structural check on two more that were not used to design the schema (Brewnight, Gym Flythrough).
Files: `ember-bun.recipe.json`, `kicklab.recipe.json`, `vasari.recipe.json` (then YAML; since converted to JSON). Recipes keep structure
and numbers; they contain no URLs, no copy and no brand (the raw prompts stay local).

**What this is not:** nothing was built from a recipe yet, so it says nothing about output quality.
The sample is five prompts from one author's pipeline.

## The schema (v1, historical: the current one is `schema-v2.md`)

| Key | Meaning |
| --- | --- |
| `genes` | the dice faces: `subject`, `family` (timeline \| set), `carrier`, `driver`, `stage_colour`, `finale` |
| `frame` | design frame and unit, and what changes on phones |
| `state` | the one variable that moves everything: `variable`, `kind` (continuous \| discrete \| continuous-snapping), `extent`, `inputs`, `smoothing` |
| `time_map` + `ui_beats` | timeline family: state → carrier position, and UI windows by state |
| `items` + `transition` | set family: the per-item record and the choreography of one switch |
| `media` | each asset kind, format, stage, **`measure`** (numbers a probe can compute) and an **inferred** generation brief |
| `tokens`, `type`, `chrome`, `intro`, `ambient` | the skin and the furniture |
| `signature` | named modules with parameters (the page's one-off moves) |
| `motion_rules`, `reduced_motion`, `acceptance`, `lessons`, `quirks` | invariants, fallbacks, what went wrong in production |
| `numbers` | every magic number classed as `measurable`, `chosen_on_feature` or `design` |

## Findings

1. **Two families, not one.** Ember & Bun is a *timeline* (state is a place in time: `time_map`,
   `ui_beats`). Kicklab and Vasari are *sets* (state is an index: `items`, `transition`). They share
   `frame`, `state`, `media`, `tokens` and the rest, and differ only in those two blocks. Any prompt
   dice must draw the family first.
2. **Carrier and driver are independent.** The three recipes use three different carriers and three
   different drivers and no pair repeats (decoded film × scroll; stacked cutouts × wheel-step; 3D
   sprite arc × drag-spring). That is the matrix to fill and the reason a dice over genes can make
   combinations nobody wrote (e.g. stacked cutouts × scroll).
3. **Signatures are mostly one-offs.** Over the eight v2.1 recipes: 51 signature entries, 47 distinct; only `film-scrub` (3: Ember,
   Bakery, Saltline), `sprite-crop` (2) and `mask-slide-text` (2) repeat. Across the 28 prompts, search shows `fly-to-cart` in 3 and the
   design-frame unit in 16. So the reusable layer is **carrier + driver + state kind +
   craft floor**; signature moves are what makes each page different and should be kept as worked
   examples (trigger, parameters, cost), not pre-built code. Caveat: the module names are mine; a
   coarser split (seam-dissolve + top-stretch + edge-feather = one "film compositing") changes the counts.
4. **Magic numbers fall in three classes.** `measurable` (stage rgb, 12 alpha bboxes, 24 crop boxes,
   subject centre and base in a frame, plinth anchor): these are the numbers hardest to get right by
   hand and exactly what a `probe_media` script can compute once the media exist.
   `chosen_on_feature` (label anchors on a film frame, tag positions): need a look at the media.
   `design` (type sizes, timings, easings, arc constants): free choices, the place to vary.
   Hypothesis to test: Kicklab's 15 theme colours per shoe could be derived from each cutout's palette.
5. **What the prompts do not carry.** Over all 22: `acceptance` in 10 (the first three had 1 of 3: too small a sample),
   generation prompts for the media in 0 (only descriptions of what the art looks like), a no-JS page in 0.
   These are the places the skill has to add value, not copy.
6. **House style is visible.** An expo-out-like cubic-bezier is in 14 of the 18 prompts that use any (the exact `.22,1,.36,1` in 4),
   a design-frame unit in 11 of 22, and 138 of 140 CDN references are one account. Mechanisms
   transfer; the skin axes (stage colour, type voice, easing family) should be randomised against it.
7. **Production lessons worth keeping** (they are what a generator-based pipeline teaches):
   generated lettering fails and needs a redo pass (Vasari re-drew three spines on separate sheets);
   models fade effects at clip tails (Ember never plays after 3.3 s); chained clips drift a few pixels
   (dissolve, do not trust); one sheet for N objects means one request per size (Kicklab, Vasari).

## Held-out check (Brewnight, Gym Flythrough)

Read by headings and targeted search, not line by line, so "fits" means structurally.

| Prompt | Family · carrier · driver | Fit | Amendment needed |
| --- | --- | --- | --- |
| Brewnight | set · plates + entrance clips · autoplay + wheel-step + swipe | fits | media kind `clip-on-entry` (played by time on each switch, first frame = previous still); driver `autoplay`; reuses `fly-to-cart` |
| Gym Flythrough | timeline · decoded film · scroll | fits | `time_map` has two stages (scroll → reel time T → film time, with holds); UI beats are anchored in **film space** (perspective-skewed), so `ui_beats.anchor` must allow `film` not only `screen`; near-identical decode runtime to Ember (JPEG blobs, neighbour-frame blend, directional prefetch; 1280×720 q .86 vs 1600×900 q .9) |

Schema v1.1 = v1 + `media.kind: clip-on-entry`, `driver: autoplay`, `ui_beats.anchor: film`,
`time_map.stages`. No structural break.

**Predicted failures, not yet tested:** the bakery tour (a navigable scene: WebGL shader over a photo,
walk clips, hotspots, WASD) probably needs a third family (`scene`) and a `driver: walk`. Kumo and
Stride (a pinned GLB) need `carrier: pinned-model`. These are the real held-out test.

## Coverage so far (12 acts in 8 recipes) and the pairs nobody has written

| carrier / driver | scroll | wheel-step | drag-spring | walk | autoplay | hover |
| --- | --- | --- | --- | --- | --- | --- |
| decoded-film | ember-bun, saltline | – | – | – | – | – |
| layered-cutouts | frostgate | – | – | – | – | – |
| pinned-model | matcha-latte, stride (inside) | – | matcha-latte, stride (hero) | – | stride (hero) | matcha-latte |
| stacked-cutouts | – | kicklab | – | – | – | – |
| sprite-arc-3d | – | – | vasari | – | – | – |
| shader-composite | – | bakery-tour | bakery-tour | bakery-tour | – | bakery-tour |
| dom-panels | saltline (gallery, process) | – | – | – | – | stride (shop) |

Empty cells are the dice's mutation candidates, untested hypotheses and not recommendations: *stacked-cutouts × scroll* (a Kicklab whose
shoes change as you scroll), *sprite-arc-3d × scroll*, *decoded-film × drag-spring* (scrub a film by dragging), *pinned-model × wheel-step*
(a Stride hero without the page). Each is only worth trying if its carrier module exists as tested code: today only `film-scrub` does.

## Where the skill uses them

**Update:** step 4 is now wired and is a default gate for landings and experiences (`references/recipes.md`, `gate.py recipe`,
`scripts/recipes.py`); the deal names a card's recipe. The table below keeps the original proposal and marks what is done.

Two formats for two readers: the **JSON recipe** is for scripts (`gate.py`, `probe_media`, `recipes.py`, a future compiler); the
**library card** (markdown, one per mechanism) is what the model reads. The model never loads all recipes: each is ~2-3 k tokens, and
reading eight to "get inspired" would anchor it on copying. A recipe is opened only after a direction that has one is chosen.

| Skill step | What a recipe does there | What is read | Status |
| --- | --- | --- | --- |
| 2. study + deal | the card (INDEX row) is dealt as today; a card that has a recipe names it (`recipe: <id>`). Later the deal can draw genes (carrier x driver) | INDEX rows only (one line each) | **done** for cards that have a recipe: `gate.py deal` prints `recipe: <id>`; the genes dice is not built |
| 4. make it producible | each `media[]` entry becomes a row of the producibility table (image, carried by, obtained how, achievable?); `brief_inferred` is the media brief to hand the user; a medium the user cannot produce drops the option or moves it down the feasibility ladder | the chosen recipe's `media` and `genes` | **done**: `gate.py recipe` registers it and prints the table; the `build` gate requires each medium declared |
| 5. comps | `tokens`, `type`, `frame` and `ui_beats` seed the comp; the comp must change the skin (stage colour, type voice, easing family), not the mechanism | the chosen recipe | documented in `recipes.md` §4; not enforced |
| after comp, before the hero | **compile the recipe to the 12-part build spec** (`one-shot-build-spec.md`); `probe_media` replaces every `measurable` number with a measured one | recipe + probe output | the mapping is written (`one-shot-build-spec.md` §7); no compiler script |
| 7. build and critic | `acceptance` and `qa_hook` become the checks the audit and the blind jury run; the carrier's tested code (`film-scrub`) is used as is | recipe, audit | partly (film-scrub) |

**When the skill should decide to use one** (all three must hold, otherwise it builds without a recipe):
1. the brief has one hero object or scene and the surface is `landing` or `experience`, with boldness above `sober`;
2. the dealt card has a recipe, or the user pasted a ready-made prompt (then distil it to a recipe first, validate it with
   `recipes.py check`, and only then build: distilling forces the measuring and the feasibility questions that a straight copy skips);
3. the user confirms they can produce the media the recipe needs. If not, take the next rung of the ladder (baked 3D, pinned model built
   in code, layered CSS); never build against media nobody has.

**Distance from the recipe** is a user choice and the skill should ask it once: *clone* (same mechanism and numbers, new brand and copy),
*reskin* (same mechanism, new subject, stage colour, type and easing), *recombine* (genes from two recipes). A recipe is never copied as a
page: its brand, copy and media always change.

**Static recipes** (`tier: static`: looping video, nav, entrance stagger) do not go through the deal at all. They teach polish (stagger tables,
glass and cut-corner buttons, design-unit sizing) and belong to `awwwards-components` and the craft floor.

## Next steps, in value order

1. ~~`probe_media`~~ **done**: `skills/awwwards-visuals/scripts/probe_media.py` (`tests/test_probe_media.mjs`). Measures stage colour,
   alpha box, sheet crop boxes, clip fps/hold/subject box and the drift between chained clips. It found one real bug while being
   built: ffmpeg's default yuv→rgb path reads near-black 3 levels low against Chrome, so it now uses the exact conversion.
2. ~~Fit the remaining prompts~~ **done, and it failed**: 9 of 22 need structural changes (`fit-test.md`, `schema-v2.md`).
   Then **done too**: the three v1 recipes migrated, and v2.1 recipes written for Stride, Saltline, Frostgate and Bakery. A first blind check of
   v2 on six prompts added later gave 0 structural breaks and four additive fields (v2.1).
3. ~~Machine format and validator~~ **done**: recipes are JSON (`*.recipe.json`; comments kept as `_notes`), the allowed values live in
   `schema.json`, and `scripts/recipes.py check` (stdlib) validates them; `tests/test_recipe_schema.mjs` proves it fails on 12 kinds of broken recipe.
4. **Next:** (a) ~~decide where the skill reads them~~ done; (b) the compiler recipe → 12-part build spec, with a round-trip check against the original prompt's numbers;
   (c) extend `probe_media` to match a clip's first and last frame against a still (Bakery's clips must start and end on the node photos);
   (d) capture reference frames for the prompts (still missing) and add the `media pack` section to the library cards;
   (e) the dice over genes, only once at least two carriers beyond `film-scrub` exist as tested code.
3. **Carrier + driver catalogue** with tested code (film-scrub already exists); signatures as examples.
4. **Compiler**: recipe → the 12-part build spec (`one-shot-build-spec.md`), then a round-trip check
   (regenerated numbers vs the original prompt's) to prove nothing important was lost in distillation.
5. **Dice over genes** with mutation (change one or two genes of a known-good recipe, randomise skin axes).
6. ~~Format~~ done: JSON, because the repo's Python is dependency-free and has no YAML parser.
