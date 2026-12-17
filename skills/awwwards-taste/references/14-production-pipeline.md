# Production pipeline — gated, not self-declared

Quality comes from stopping at the right places. `scripts/gate.py` keeps the state on disk and
refuses to open a phase whose evidence is missing. Run it from the project root.

## Two modes

| Mode | Who picks the comp | Use when |
| --- | --- | --- |
| `guided` | The user | Default. One stop, the cheapest place to change direction. |
| `oneshot` | A blind jury | The user asked for no stops ("hazlo de una", "one shot", unattended run). |

Both end with the hero in front of the jury. In `oneshot`, tell the user in the final message
which comp won, what the others were, and that they never saw them.

## Phase 0 — Producibility (before any comp)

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

Declare each carrier: `gate.py asset --name … --kind … --file … --license … --source …`
(`type`, `shader` and `geometry` need no file). For 3D and materials use `awwwards-3d`.

## Phase 1 — Comps (no production code yet)

Make 3 first-viewport comps (2 minimum) as 1440×900 captures, each a **different world**:
different material, composition and light, not three palettes. Comps may be rough in code and
must be finished in appearance: real copy, real assets, final lighting. A wireframe cannot be
judged.

```bash
node <awwwards-3d>/scripts/shoot.mjs --dir comps --page a.html --out .awwwards/comps/a.png --wait-ready
python3 scripts/gate.py comp --id a --file .awwwards/comps/a.png --world "Talavera sign wall"
```

Open every capture and fix what you would not defend before showing it. Expect 3–6 passes per
comp; a first render is a draft.

- `guided`: show the images, say what each one costs, recommend one, **end your turn**. Record
  the answer with `gate.py approve --comp a --by user --quote "…"`. Never write the quote for
  them or take silence as approval.
- `oneshot`: `gate.py jury-pack --round comps`, run the jury (ref 15), `jury-record`.

Without `awwwards-3d` installed, capture with any headless browser; only the PNGs matter.

`gate.py check build` must print `OPEN` before production code.

## Phase 2 — Hero first, to the comp

Build only the first viewport. Capture it at 1440×900 and 390×844 and compare side by side
with the approved comp: composition, type scale, colour, material, light, the moment of
action. Models reliably believe their build matches when it does not; look at both images,
list the differences, fix, repeat. Motion comes after the still matches.

Then run the jury on the hero (ref 15). `gate.py check ship` stays blocked while the build
ranks below every reference. After three rounds, stop and report what the jury keeps naming;
do not argue with the verdict.

## Phase 3 — The rest of the page

Build the storyboard of ref 16: the hero's cast re-forms through every chapter. Content that
people must read holds still while they read it; between those rests, the world moves.

For each section, capture it and ask: would this look like the same studio made it as the
hero? Flat cards on a flat ground after a rich hero is the usual failure.

## Phase 4 — Verify and ship

Record the whole scroll of your build and of the references as filmstrips (ref 16), and run the
`journey` jury round; `check ship` needs it as well as the hero round (`init --static` only for
pages nobody is meant to travel through). Then Gates 1–9 in ref 06, the craft floor in ref 09, 390px, keyboard,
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

The script checks that evidence exists, has not changed and was judged. It cannot judge the
image, and it cannot detect a quote or a verdict that was made up. Inventing either is lying to
the user.
