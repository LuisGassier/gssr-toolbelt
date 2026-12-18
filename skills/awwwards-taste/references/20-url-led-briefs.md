# Starting from a URL: "I want it like this"

A person who arrives with a link is giving the strongest brief there is: a pinned reference. The job
is to understand *how it works*, decide with them *what to take*, and rebuild that in **their**
world, with their brand, content and assets. Not to clone a page.

## 1. Ask what "like this" means (one message, with options)

| Question | Options |
| --- | --- |
| What do you want from it? | the **mechanism** (what it does as you use it) · the **structure** (layout, navigation, pacing) · the **feel** (type, colour, material, light) · the **motion and interaction** (easing, cursor, hover) · **all of it, as close as is fair** |
| Whose site is it? | **mine** (a migration or redesign of my own site: fidelity is fine, with my own assets) · **someone else's** (I transplant the mechanism and the feel; I do not copy its code, copy, images, brand or exact layout) |
| What changes? | their brand, content, audience and goal: the usual brief (ref 17 §2), plus anything that must stay |

Say the limit once, plainly: you will learn how it is made and make it theirs; you will not copy
another site's text, images, marks or source. If it is their own site, the limit does not apply to
their own assets.

Record the link: `gate.py brief --field reference --value https://… --from user`.

## 2. Take it apart

```bash
node scripts/teardown.mjs --url https://… --out .awwwards/refs/<host>
```

It measures a real browser session: type as used, colours by weight, CSS variables, radii, shadows,
spacing, fonts, layout, scroll kind, hover diffs with before/after crops, cursor (native or
following), motion durations and easings, libraries, canvases, media, network weight, LCP/CLS,
no-JS, reduced motion, 390px, accessibility basics, plus the scroll as `strip.png`.

Read **`teardown.md`** (a draft library card) first; open `hero-*.png`, `strip.png` and the hover
crops that matter; go to `teardown.json` only for a number you need. Then fill by hand what only a
person can judge: the mechanism sentence (no style words), the journey, what the easing and the
cursor *mean*, take / do not take. Never leave a "—" you could have observed.

`gate.py study --strip .awwwards/refs/<host>/strip.png --mechanism "…"` records it. With a reference,
that one study is enough (otherwise three), and the gate insists the reference itself is studied.

## 3. The adaptation map

Fill `assets/templates/adaptation-map.md`: one row per layer, with what was **measured**, what you
**keep, translate or replace**, and what it becomes in their world.

- **Keep** what is mechanism or feel that is not anyone's property: the interaction idea, pacing,
  hierarchy ratios, rhythm, contrast level, easing curves and durations, how states change.
- **Translate** what carries identity: the type *roles* (display/text/accent) and scale ratio with
  their own faces; the colour *logic* (one field, one accent, how many neutrals) with their palette;
  the material and light in their world's material.
- **Replace** everything that is content: copy, images, logos, illustrations, product shots, names.
  Tokens are derived for their brand; never paste the reference's palette or font stack.
- **Fix, do not inherit** what the teardown flags: failing contrast, missing alt text, a render loop
  under reduced motion, a 3.6 s LCP, a heavy bundle.

## 4. Directions: how close to stay

The choice is not which world but how far to go from the reference. Offer two cards on the decision
page, each naming the reference in `from`:

1. **Close adaptation**: same mechanism and structure, their brand, content and assets.
2. **Same mechanism, new world**: keep the mechanism and the feel, re-ground the material, structure
   and metaphor in their audience's world (ref 10).

Recommend one with a reason, state the four axes for each (ref 19), and end your turn. If they pick
"none", ask what is missing; do not average. Then continue as usual: comps, design.md, hero, jury.

The jury compares against **other** live sites at the same ambition; the reference you studied cannot
be one of them (the gate refuses it).

## 5. With an existing design.md

If they chose to **reuse** it, the reference contributes mechanism and structure only: the tokens,
chrome and voice stay the system's. If they chose to **replace**, the reference is one input to the
new world, not the world.

## 6. Their own current site

To document what a redesign must keep, run the same teardown on their current site (or a local build
with `--dir`). Its measured type, colour, hover and performance numbers become the keep/fix list.

## 7. Feeding the library

A teardown you want to keep becomes a card: fill the human fields of `teardown.md`, save it as
`references/library/site-<slug>.md`, add a row to `INDEX.md`. Commit the text only; screenshots of
other people's sites stay in `.awwwards/refs/` on your machine.

## 8. What goes wrong

- **Cloning**: the build looks like the reference in layout, assets and copy. Re-derive the idea in
  their world; if a stranger would say "that is that site", it failed.
- **Wrong job**: the reference sells something else; its mechanism may not carry this business.
  Say so and offer the closest mechanism that does.
- **Too heavy**: a reference built for a studio's own showcase may break a small business's budget.
  Keep the feel, cut the cost, state the budget in design.md.
- **Believing the picture**: a teardown measures; it does not judge. The mechanism sentence is yours.
