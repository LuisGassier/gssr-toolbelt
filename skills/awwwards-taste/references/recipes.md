# Recipes — the page's structured plan (step 4, by default for a landing or an experience)

## Contents

- 1. What a recipe is and why it is the default
- 2. The procedure at step 4
- 3. Choosing the nearest recipe
- 4. Filling it: keep the mechanism, change the skin
- 5. Where each part is used afterwards
- 6. Redesigns
- 7. Limits, waiver, older projects

## 1. What a recipe is and why it is the default

A recipe is one JSON file that holds the whole structure of a page before anything is drawn: its **genes** (family, carrier, driver,
stage colour, finale), its **acts**, the **state** that moves everything (one variable, plus any secondary ones), the **media** it
needs, every **number** classed as measurable / placed on a feature / design choice, and its **acceptance** list. The library
(`references/library/recipes/`) holds worked examples distilled from award-style builds; each is a plan, never a page to copy.

It is the default because the usual failure is not a missing effect: it is a page whose structure was improvised. Without the plan, the
carrier is chosen late, the media are discovered missing during the build, phones are an afterthought and "done" has no test. The gate
asks for the recipe on every `landing` and `experience` project, before the comps. For an `app`, `flow` or `component` it asks for
nothing (those surfaces have their own references).

## 2. The procedure at step 4

Run from the project root, after the direction is chosen:

```bash
python3 <taste>/scripts/recipes.py list                                   # the library: id, tier, family/carrier/driver, premise
python3 <taste>/scripts/recipes.py new --id <name> --from <nearest-id>    # writes .awwwards/recipe.json with the brand fields set to TODO
#   fill every TODO and rewrite what `_adapt` lists; then:
python3 <taste>/scripts/recipes.py check .awwwards/recipe.json --strict
python3 scripts/gate.py recipe --file .awwwards/recipe.json               # registers it and prints the producibility table
```

1. **Read the table with the user.** Each row is one medium: what carries it, what the user must have, whether it is achievable here
   (`ASK THE USER` unless it is built in code), and the rung to take if not. Hand the user each `brief_inferred` as the media brief
   (write it for this subject, never the source's). A medium they cannot make takes the lower rung or the direction changes; never
   build against media nobody has.
2. **Declare each medium** with the `gate.py asset` line the table prints (the medium's `id` is the asset name). The `build` gate refuses
   a recipe medium that is not declared.
3. **When the media exist**, run `awwwards-visuals/scripts/probe_media.py` on them, replace the `numbers.measurable` entries with the
   measured values, and register the recipe again (a changed file is caught).
4. Only then the comps. The comp may restyle everything except the mechanism the recipe fixes; if it needs a different mechanism, edit
   the recipe on purpose and register it again.

## 3. Choosing the nearest recipe

- If the deal named a recipe on a card (`gate.py deal` prints `recipe: <id>`), start there. Otherwise match on the **carrier and driver**
  the chosen direction needs, not on the product: a bottle can use the cup's pinned model, a dish the burger's film.
- No close match: `recipes.py new --id <name>` starts from the template (a static page, one looping medium) and you add acts, state and
  media. A recipe written from scratch is as valid as a derived one; it only has to pass `check --strict`.
- **Ask the user once how far from the recipe to go:** *clone* (same mechanism and numbers, new brand and copy), *reskin* (same
  mechanism, new subject, stage colour, type voice and easing family), or *recombine* (carriers or drivers from two recipes). Default
  to reskin. Never ship the source's brand, copy, media or palette.
- Pages with no state (a looping video, a nav, an entrance stagger: `tier: static`) still get a recipe, a short one. Their value is the
  polish recipes (stagger tables, glass and cut-corner buttons, design-unit sizing) rather than a mechanism.

## 4. Filling it: keep the mechanism, change the skin

- **Keep:** `acts[].family, carrier, driver, state`, the shape of `time_map` / `items`, the `signature` modules you really reuse
  (re-measure their parameters). **Change:** premise, subject, stage colour, tokens, type, chrome, copy, easing family, media briefs.
- **Numbers, not adjectives.** Every size, window, duration and easing is a number. A number you did not measure is a design choice:
  write it once in `numbers.design` and do not change it in code. Measured values go in `numbers.measurable` after `probe_media`.
- **State first.** Name the one variable that moves everything (`s`, an index, a position) and how each input changes it. Scroll up must
  be the exact reverse; if the page has a secondary state (spin, switches, a flip), list it under `state.secondary`.
- **Media are part of the plan.** One entry per medium with its format, what to measure, and a brief written for this subject. Prefer
  media that can be made here; for realistic organic models (food, characters, products) prefer a Blender-built GLB with baked PBR
  textures when Blender is installed, over code-built primitives, which read as toys. No paid tool is required.
- **Phones are a separate layout** (`frame.phones`), with its own units and poses where the carrier needs them.
- **Fallbacks are part of the recipe:** `reduced_motion` says what stays and what stops; the poster or still is a medium like any other.
- **Acceptance is falsifiable:** `acceptance: present` means you wrote observable checks into the spec (viewport → visible result);
  `qa_hook` names a way to drive the page deterministically (`?rec=1`, `?still`) when the page has motion to capture.
- `_notes` and `_adapt` (keys starting with `_`) are free text for people; the checker ignores them.

## 5. Where each part is used afterwards

| Recipe part | Used for |
| --- | --- |
| `genes`, `acts`, `state` | the structure of the build; the carrier module (`awwwards-motion`, `awwwards-webgl`) |
| `media` | the producibility table now; the media brief; `probe_media` once the files exist |
| `frame`, `tokens`, `type`, `chrome`, `intro`, `ambient` | `design.md` and the comps |
| `time_map`, `items`, `ui_beats`, `signature` | the timeline tables of the build spec (`one-shot-build-spec`); the motion score |
| `reduced_motion`, `acceptance`, `qa_hook` | the quality gates, the audit and the blind jury |

To turn a recipe into the build spec, follow the mapping in `one-shot-build-spec.md` §7.

## 6. Redesigns

A redesign still gets a recipe: it describes the **new** page. Start from the teardown of the existing site (`url-led-briefs`,
`teardown.mjs`): what it measured fills `numbers.measurable` and `type`/`tokens` where the user keeps them; what the user keeps (content,
information architecture, real photos) goes in `quirks` and, for photos, in `media` as `still`. The mechanism comes from the deal, not from
the old page. With a reused `design.md` the tokens and type come from it unchanged.

## 7. Limits, waiver, older projects

- The user may waive the recipe: `gate.py recipe --skip "<reason>" --quote "<their words>"`. Only they can; the gate refuses a waiver
  without their words. Say once what is lost (no producibility table, no build-time media check).
- Projects started before this step existed have no `recipe_required` flag in their state and are never blocked by it.
- A recipe is a plan, not proof: it passes `check` without a single medium existing. The `build` gate and the audit are what prove it.
- Schema and allowed values: `references/library/recipes/SCHEMA.md` (v2.2) and `schema.json`. The library has fourteen worked
  examples: eight from the original research batch plus `skytear`, `kindred`, `brewnight`, `norva`, `chainmind` and `pokepal` (field, video-seek,
  plates-with-entrance-clips, code-built 3D and flow gaps). If a good direction fits none of them, write the recipe from the template.
- Field acts declare `field.source` (`pointer-history`, `image-luminance`, `stroke-paint` or `pointer-delta`); dashboard acts may list
  `controls`; any act may list a `fallbacks` ladder when the source has one.
