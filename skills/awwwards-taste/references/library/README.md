# Reference library

Mechanism cards: what a reference *does*, described precisely enough to transplant the mechanism
into a different world without copying its skin. The library replaces "search the web for today's
winners" as the default input to role 2, so runs start from the same, curated material.

## How the skill uses it

0. **The deal.** `gate.py deal` reads the table in `INDEX.md` (one row per card: the link in the first
   cell, the axes written as `style · realism · layout · motion`) and assigns one card as the direction to
   build plus two challengers that organise the interface differently. It records a seed, a re-roll
   (`--reroll`, with the user's steer) never repeats a dealt card, and the steer tilts the next draw: the deal reads the
   user's words (playful, dark, minimal, handmade, technical, 3D… and "less of" them) against each card's own
   description, so "more playful, less agency" favours game-like cards and disfavours editorial ones. It prints how it
   read the steer, and says so when it recognised nothing; the tilt is a probability, so judge each card yourself, and it needs at least 4 cards. This is
   what keeps every run from converging on the category default, so the more varied the library, the
   better the deal. A reference URL or a reused design.md skips it.
1. Role 2 studies the dealt cards that are live sites (and others to reach the number the gate asks for),
   one from outside the client's trade, and one that fits the chosen `surface`.
2. It records each live site with `shoot.mjs --sheet` (the gate needs the capture's origin) and
   `gate.py study`, writing the mechanism in its own words.
3. If the matrix has a gap for the surface or paradigm in question, it may search the web to
   complement, and proposes a new card to the user afterwards.

Cards describe; they never license copying. Take the mechanism, not the skin, assets or layout.

## Combining cards and adapting to a brand

A page can borrow one mechanism from a dealt card, a section/effect from another card and a
carrier recipe from the library. That is a recombination: read `../reference-recombination.md`
and fill `../../assets/templates/recombination-map.md` before comps. Search this index first, choose
one host world, and check compatibility and fallbacks before writing any direction or code.

Raw `ms-prompt-*.md` source prompts live in `docs/library-prompts/` at the repo root, outside the
distributable skill; the skill ships the distilled cards, recipes and manifest references only.

## Adding a card

1. Run `node scripts/teardown.mjs --url https://… --out .awwwards/refs/<host> --deep`. It measures type,
   colour, hover, keyboard, cursor, motion, libraries, network, no-JS, reduced motion and 390px, samples
   the scroll, records it as `strip.png`, and writes `teardown.md`: a draft of the card with every
   measurable field filled in. If `hero-*.png` shows a loader or an entry gate, re-run with `--click-text`,
   `--wait-for` or `--remove` (`url-led-briefs` §2).
2. Save `teardown.md` as `<kind>-<slug>.md` (`site-`, `own-`, `reg-` for a registry pattern) and fill the
   "(you)" fields by looking at the site: mechanism, journey, what the easing and cursor *mean*, take /
   do not take. Leave `—` where you could not observe; never guess. The checklist at the end of
   `_template.md` is what a complete teardown covers.
3. For an app, a quiz or any flow, first let the teardown walk it: add `--explore 12`. It presses the most likely
   next control, keeps a frame of every state that changes (`explore/`) and lists them in `teardown.md`; it never
   types, never submits a form and never leaves the site. Where it stops (a form, a custom control it cannot see),
   record the rest by hand: `shoot.mjs --url … --steps states.json --sheet states.png` (`click`, `dblclick`,
   `type`, `key`, by selector, label or `[x,y]`; `surfaces`). If the first screen is a gate, `--do` opens it
   (`circle`, `path`, `type`, `hold`); a captcha or bot wall is reported, never solved.
4. Add one row to `INDEX.md` (it is what the deal reads) and mark the matrix cell.

## Rights

Store descriptions, measurements, the URL and the date. Do not commit screenshots of other
people's sites (the repo is distributable); keep them in `.awwwards/refs/` locally. Images of
this repo's own builds are fine.

## Recipes

`recipes/` holds worked **recipes**: the structured plan of a page (genes, acts, state, media, numbers, acceptance), one JSON file each, with
`schema.json`, `SCHEMA.md` and a `_template.recipe.json`. A card describes what a reference does; a recipe is the plan you start your own page
from. A recipe names its card in `source.card`, and `gate.py deal` prints `recipe: <id>` under any dealt card that has one. Step 4 of
the workflow writes the project's own recipe from the nearest one (`../recipes.md`). Add one when a card's mechanism is carrier-heavy
(film, pinned model, layered or sheet-based media) and you can write down its numbers; check it with
`python3 scripts/recipes.py check --library references/library/recipes/<id>.recipe.json`. Recipes keep structure and numbers only: no URLs,
copy or brand of the source.

