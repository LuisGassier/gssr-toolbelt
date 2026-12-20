# Starting from a URL: "I want it like this"

## Contents

- 1. Ask what "like this" means (one message, with options)
- 2. Take it apart
- 3. The adaptation map
- 4. Directions: how close to stay
- 5. With an existing design.md
- 6. Their own current site
- 7. Feeding the library
- 8. What goes wrong

A person who arrives with a link is giving the strongest brief there is: a pinned reference. The job
is to understand *how it works*, decide with them *what to take*, and rebuild that in **their**
world, with their brand, content and assets. Not to clone a page.

## 1. Ask what "like this" means (one message, with options)

| Question | Options |
| --- | --- |
| What do you want from it? | the **mechanism** (what it does as you use it) · the **structure** (layout, navigation, pacing) · the **feel** (type, colour, material, light) · the **motion and interaction** (easing, cursor, hover) · **all of it, as close as is fair** |
| Whose site is it? | **mine** (a migration or redesign of my own site: fidelity is fine, with my own assets) · **someone else's** (I transplant the mechanism and the feel; I do not copy its code, copy, images, brand or exact layout) |
| What changes? | their brand, content, audience and goal: the usual brief (`asking-and-intake` §2), plus anything that must stay, **and the surface** (`landing` · `experience` · `app` · `flow` · `component`) |

Say the limit once, plainly: you will learn how it is made and make it theirs; you will not copy
another site's text, images, marks or source. If it is their own site, the limit does not apply to
their own assets.

Record the link: `gate.py brief --field reference --value https://… --from user`.

**Ask first, fetch later.** Ask all of the above (whose site, what to take, surface and the other
missing brief fields) in **one message** and end the turn. Do not fetch the URL, read its source
or run `teardown.mjs` until the user answers — announce that teardown is the next step after
their reply, do not start it. Test: if a tool call touches the reference before the reply, the
order is wrong.

## 2. Take it apart

```bash
node scripts/teardown.mjs --url https://… --out .awwwards/refs/<host>
```

It measures a real browser session: type as used, colours by weight, CSS variables, radii, shadows,
spacing, fonts, layout, scroll kind, hover diffs (computed style *and* a pixel diff, with before/after
crops), a 10-stop keyboard pass, cursor (native, following, or possibly drawn in the canvas), motion
durations and easings, libraries *with the evidence for each*, canvases, media, network weight,
LCP/CLS, no-JS, reduced motion (judged by pixels, not by a render loop), 390px, accessibility basics,
plus the scroll as `strip.png`.

**Getting past what stands in front of the site.** Entry gates, age checks and loaders are the usual
reason a teardown measures the wrong screen. `--click-text "I'M READY TO PARTY"` waits (up to
`--click-timeout`, 25 s) for the button to exist and presses it; `--wait-for ".app"` waits until a
selector is visible and `--wait-for "!.loader"` until it is gone; `--remove ".popup,#chat"` deletes
pop-ups before measuring and before the strip; `--settle 8000` waits longer after load. **Gates that need a gesture.** Some sites open with an interaction ("pop the top", hold to enter, drag a
handle). `--do` replays one: `--do '[{"wait":6000},{"move":[718,450]},{"wait":500},{"click":[718,450]},{"wait":4000}]'`
(`click`/`hover` take `[x,y]` or a selector; also `drag`, `hold`, `move`, `key`, `scroll`, `wait`, strokes with the
button held, `{"circle":[cx,cy,r]}` for "draw a zero" or `{"path":[[x,y],…]}`, and text, `{"type":"Luis","into":"input"}` then
`{"key":"Enter"}`; a JSON file works too). If the first screen is a gate the tool warns that every figure describes the gate:
open `hero-*.png`, re-run with the gesture, and look at the new hero before writing anything about the site. Two things learned on a real site: **wait first**, because a gate that animates in ignores early
clicks (the same click at 4 s did nothing and at 8 s worked), and the tool warns when `--do` changed less than
2% of the screen. Ask the person what the gesture is, or read the cursor hint and the listeners in
`teardown.json` (`mousedown`, `wheel`, `keydown`) to guess. Then, on a virtual-scroll site, the landing starts
after the gate: `--deep` samples it.

**A security check or bot wall is not a gate.** When the first screen is a captcha or "your request cannot be processed",
the teardown says so, skips the strip and writes BLOCKED at the top of `teardown.md`. Report it to the person, do not
write a card from it, and do not try to read, solve or work around the check: ask for their own screenshots or another
way in.

**Flows and apps: `--explore 12`.** Quizzes, configurators, onboarding and apps have no scroll to record. `--explore`
presses the most likely next control, keeps a frame of every state that changes (`explore/NN-*.png`) and tabulates them in
`teardown.md`. It only clicks: it never types, never submits a form, never leaves the site, and it skips delete, pay and
log-out controls. List the states **from those frames, in order**, not from the page's source: **never open `index.html`,
the fixture source or the page's HTML/JS to list, fill or predict states** — even when the file sits in the repo and is
readable. The source says what the code could do; the frames say what a visitor meets, and the two answers (and their
order) can differ. Say what it did not do (form fields seen but not filled, buttons it never pressed) and what you
therefore did not see; a change visible in the last captured frame (for example a title change) may be reported as
observed, but anything beyond it is unseen — do not infer the post-submit screen from source. The order it presses in is a
heuristic, so another branch may exist. To go further on a form the person owns, offer `--do` with `type`; do not submit
anything yourself.

Open
`hero-*.png` first: if it shows a loader or a gate, re-run with these. The card lists pop-ups it saw
("Overlays over the page") so you know what to remove.

**`--deep`** (about a minute more) samples the scroll step by step and says what it looks like, with its
evidence and a confidence (pinned stages, scrub, frame sequence, scrubbed video, transform-driven motion,
virtual scroll, a canvas on screen), counts the files fetched *while scrolling*, reads ScrollTrigger
instances when GSAP is global, makes a cursor catalogue (crops with the pointer over each kind of
target, follower lag), and captures the footer, the open mobile menu and a 390px strip.

**What it cannot do.** The scroll classification is a guess: look at the strip. A bundled GSAP is
invisible from outside, so its ScrollTriggers are not listed. Library detection by bundle uses strict
tokens, so a minified or unusual build can be missed (the card says where each library was seen).
What a canvas or WebGL scene draws, and what a gesture feels like, are judged by eye.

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
   and metaphor in their audience's world (`world-building`).

Recommend one with a reason, state the four axes for each (`art-axes`), and end your turn. If they pick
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
