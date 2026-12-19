# Production pipeline — gated, not self-declared

## Contents

- Two modes
- Phase 0 — Producibility (before any comp)
- Phase 1 — Comps (no production code yet)
- Phase 2 — Hero first, to the comp
- Phase 3 — The rest of the page
- Phase 4 — Verify and ship
- What a strong first viewport does
- Limits of the gates

Quality comes from stopping at the right places. `scripts/gate.py` keeps the state on disk and
refuses to open a phase whose evidence is missing. Run it from the project root; `gate.py next`
prints the first unmet requirement so you do not have to read the state to know what is left.

The brief also records the **surface** (`landing`, `experience`, `app`, `flow`, `component`; `surfaces`),
whether an existing **design.md** is reused or replaced (`asking-and-intake` §3; with *reuse* the world work is
skipped), and the four **art axes** (`art-axes`), which `direction --from-page` records from the
card the user picked.

## Two modes

| Mode | Who picks the comp | Use when |
| --- | --- | --- |
| `guided` | The user | Default. Stops for missing information, for the direction and for the comp. |
| `oneshot` | A blind jury | The user asked for no stops ("hazlo de una", "one shot", unattended run). |

Neither mode is a licence to skip the gates or invent facts: a request to ask no questions, skip
the gates or make up the business, prices, proof or material is refused (`asking-and-intake` §2).

Start with `gate.py init --mode guided|oneshot`, then the brief: every field with its source
(SKILL.md step 1), including the boldness level. In `guided`, `check comps` stays blocked while
anything but the audience is assumed, and until the user has picked a direction (step 2b).
Above `sober` it also needs three recorded studies of awarded sites (step 1b), in both modes.

Both end with the hero (and, above `sober`, the journey) in front of the jury. In `oneshot`, tell the user in the final message
which comp won, what the others were, and that they never saw them.

## Phase 0 — Producibility (before any comp)

A brief states audience, job, real scene, tension, constraints and refusals; it never hands
out props as the idea. If the brief you receive lists props (paper, stamps, handwriting, tape,
cassettes, ledger lines), rebuild the product's mechanism, data and audience work first and
let the material change the interface structure — a prop list is mood, not a design (`craft-floor`,
idea-survival test).

Before any visual choice, write each direction's **mechanism sentence**: what the interface
does differently for the user, with no material, colour, font or prop named (e.g. "flow is
redistributed live as a gate moves and every parcel shows its state"; "a weekly clock where
shows snap to air time and conflicts rebalance"). If the sentence only describes how it looks,
it is style, not an idea; a skeuomorphic, glass, HUD or editorial direction passes only when
its metaphor generates the navigation, controls, data display, motion and states.

For each candidate world, write what carries every important image:

| Image | Carried by | Obtained how | Achievable here? |
| --- | --- | --- | --- |

Carriers: real photograph · real product screenshot · CC0 model/texture/HDRI · model built in
code · typography · shader · illustration that exists.

Drop or change a world when its focal image depends on something you cannot obtain or execute:
photoreal ice, water, smoke, hair, skin, creatures, or a photograph nobody has. Tell the user
when the world they asked for is in this category, say what it would cost, and offer the
nearest one you can execute well. Their call.

Proof must be real. A client's work is shown with screenshots or photos of that work. A logo on
a white tile is not proof. If there are none, ask for them; meanwhile mark the slot `SAMPLE`.

After the producibility table, run `gate.py deal` (`asking-and-intake` §4): the library assigns the direction to build
and two challengers, and the directions are written after it.

Declare each carrier: `gate.py asset --name … --kind … --file … --license … --source …`
(`type`, `shader` and `geometry` need no file). For 3D and materials use `awwwards-3d`.

## Phase 1 — Comps (no production code yet)

Make 3 first-viewport comps (2 minimum) as 1440×900 captures, each a **different world**:
different material, composition, light, **interface structure and focal carrier** — not three
palettes and not one map/illustration/copy deck re-skinned three ways. Each comp gets its own
focal asset and its own copy angle. Give every comp the same number of passes: a favourite
polished five times against two drafts is not a choice. Comps may be rough in code and must
be finished in appearance: real copy, real assets, final lighting. A wireframe cannot be
judged.

```bash
node <awwwards-3d>/scripts/shoot.mjs --dir comps --page a.html --out .awwwards/comps/a.png --wait-ready
python3 scripts/gate.py comp --id a --file .awwwards/comps/a.png \
  --world "Talavera sign wall" --form "full-bleed tile wall as menu" --focal "painted phrase made of tiles"
```

`--world` names the world, `--form` what the interface structurally *is* (e.g. "live hydraulic
cross-section", not "paper card"), and `--focal` what carries the focal image. The gate rejects
near-duplicate world/form/focal across comps; if the three could be swapped by changing
background and chrome, make a different world instead.

Open every capture and fix what you would not defend before showing it. Expect 3–6 passes per
comp; a first render is a draft.

- `guided`: show the images on the decision page (`node scripts/decide.mjs --kind comp --payload …`),
  say what each one costs, recommend one, **end your turn**, then `gate.py approve --from-page`
  (or, with no browser, `approve --comp a --by user --quote "…"`). Never write the quote for them
  or take silence as approval. Give every comp the same first pass; only the shortlisted comps
  get more (`asking-and-intake` §5).
- `oneshot`: `gate.py jury-pack --round comps`, run the jury (`blind-jury`), `jury-record`.

Without `awwwards-3d` installed, capture with any headless browser; only the PNGs matter.

`gate.py check build` must print `OPEN` before production code.

## Phase 2 — Hero first, to the comp

Build only the first viewport. Capture it at 1440×900 and 390×844 and compare side by side
with the approved comp: composition, type scale, colour, material, light, the moment of
action. Models reliably believe their build matches when it does not; look at both images,
list the differences, fix, repeat. Motion comes after the still matches.

Then run the jury on the hero (`blind-jury`). `gate.py check ship` needs the build in the **top half**
of the ranking (1st or 2nd of 4). For the same code the worst verdict counts, so asking again
changes nothing; editing any source or asset file voids the verdict and needs a new capture and
round. After three rounds, stop and report what the jury keeps naming; a fourth needs the
user's words (`--reopen`).

## Phase 3 — The rest of the page

Build the storyboard of `boldness-and-scrollytelling`: the hero's cast re-forms through every chapter. Content that
people must read holds still while they read it; between those rests, the world moves.

For each section, capture it and ask: would this look like the same studio made it as the
hero? Flat cards on a flat ground after a rich hero is the usual failure.

## Phase 4 — Verify and ship

For an `app` or `flow`, the journey is the sequence of states: record it with
`shoot.mjs --steps` (`surfaces`) and run the `states` round instead of `journey`; the no-JS capture is
not required because a client-rendered app is blank without scripts by design, and `component`
needs only the hero round. Above `sober`, for pages, record the whole scroll of your build and of
the references as filmstrips (`boldness-and-scrollytelling`) and run the `journey` jury round (`init --static` only for pages nobody is meant to
travel through). Look at the page as other visitors get it, and register both captures:

```bash
shoot.mjs --url … --no-js --full --out .awwwards/captures/nojs.png
shoot.mjs --url … --reduced-motion --frames 12 --wheel auto --out .awwwards/captures/reduced --sheet .awwwards/captures/reduced.png
python3 scripts/gate.py evidence --name nojs --file .awwwards/captures/nojs.png
python3 scripts/gate.py evidence --name reduced --file .awwwards/captures/reduced.png
```

A full-page capture cannot show a fixed canvas below the first screen; that is why reduced
motion is recorded as a scroll. Phone layouts are not gated yet: record the 390px strip and
read it yourself. Then Gates 1–9 in `quality-gates`, the craft floor in `craft-floor`, 390px, keyboard,
reduced motion, no-JS. `gate.py check ship` must print `OPEN`; if it does not, say so plainly
in the handoff with the reason. Never report a blocked build as finished.

## What a strong first viewport does

- The headline belongs to the material (painted on it, printed with it, built from it), not
  floating over a darkened render.
- Something is happening: one piece is going into place, and it is the point of the sentence.
- It runs off the frame. A complete object centred with margin is a product photo.
- Light has a direction and a time of day.
- The brand colour survives the render.
- With the text covered, someone would still stop to look.
- Whatever sits under or around the render (bar, buttons, caption) belongs to the same world.
  A plain strip pasted below a rich image reads as a template.

These are properties to meet, not a look to copy. Two sites that share a world are a failure
of world-building.

## Limits of the gates

The script checks that evidence exists, matches the current code and was judged. It cannot
judge the image or see whether an evidence capture is any good, and it cannot detect a quote or a verdict that was made up. Inventing either is lying to
the user.
