# Recipe pilot — can a build prompt be reduced to a schema?

> **Status (later the same day):** the schema was then tried on all 22 prompts in the folder and v1 failed on 9 of them
> (`fit-test.md`). The corrected schema is `schema-v2.md`; `matcha-latte.recipe.yaml` is the first recipe written in it.
> The three recipes below are still v1. Where this file and `fit-test.md` disagree, `fit-test.md` is newer.

Date: 2026-12-19. Scope: three prompts distilled by hand (Ember & Bun, Kicklab, Vasari), then a
structural check on two more that were not used to design the schema (Brewnight, Gym Flythrough).
Files: `ember-bun.recipe.yaml`, `kicklab.recipe.yaml`, `vasari.recipe.yaml`. Recipes keep structure
and numbers; they contain no URLs, no copy and no brand (the raw prompts stay local).

**What this is not:** nothing was built from a recipe yet, so it says nothing about output quality.
The sample is five prompts from one author's pipeline.

## The schema (v1)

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
3. **Signatures are mostly one-offs.** 17 named modules; only 2 appear in two recipes
   (`mask-slide-text`, `sprite-crop`). Across the five prompts the repeats are `film-scrub`
   (Ember, Gym), `fly-to-cart` (Kicklab, Brewnight), `sprite-crop` (+ Gym's athlete sheet) and the
   design-frame unit (four of five). So the reusable layer is **carrier + driver + state kind +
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

## Next steps, in value order

1. ~~`probe_media`~~ **done**: `skills/awwwards-visuals/scripts/probe_media.py` (`tests/test_probe_media.mjs`). Measures stage colour,
   alpha box, sheet crop boxes, clip fps/hold/subject box and the drift between chained clips. It found one real bug while being
   built: ffmpeg's default yuv→rgb path reads near-black 3 levels low against Chrome, so it now uses the exact conversion.
2. ~~Fit the remaining prompts~~ **done, and it failed**: 9 of 22 need structural changes (`fit-test.md`, `schema-v2.md`).
   Next: migrate the three v1 recipes to v2, write v2 recipes for Stride, Saltline, Frostgate and Bakery (the four that broke
   v1 in different ways), then test on the prompts added after this (the blind test only holds for the four that were new).
3. **Carrier + driver catalogue** with tested code (film-scrub already exists); signatures as examples.
4. **Compiler**: recipe → the 12-part build spec (`one-shot-build-spec.md`), then a round-trip check
   (regenerated numbers vs the original prompt's) to prove nothing important was lost in distillation.
5. **Dice over genes** with mutation (change one or two genes of a known-good recipe, randomise skin axes).
6. **Format:** YAML is for review. Before any script reads recipes, move to a stdlib-parsable format
   (JSON) because the repo's Python is dependency-free; no PyYAML here.
