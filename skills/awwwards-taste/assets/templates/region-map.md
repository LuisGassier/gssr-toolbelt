# Region map — before assets

> Fill this after the comp is approved and **before** obtaining assets or declaring carriers
> with `gate.py asset` (`references/production-pipeline.md`, «Region map before assets»).
> It separates what varies on its own from what is painted into one fixed image, video or scene.

## Inputs

- **Screens / acts:** [list every approved screen, act, article template or state this build covers]
- **Approved comp(s):** [paths, e.g. `.awwwards/comps/a.png`; note which comp won]
- **Surface / boldness:** [e.g. `landing` · `expressive`]
- **Existing design.md:** [path, or none yet]

## Regions

One row per region of the page that carries content, motion or structure. `Varies independently?`
is `yes` when the region can change without touching the rest of its image/frame. Pick one `Kind`:

- `content-swap` — same frame, different real text, data, image or price;
- `moving` — its own state, animation, time, scroll or interaction;
- `structural` — layout or order changes with content, filters or viewport;
- `painted-fixed` — baked into an image, video or 3D render as one piece; changing it needs a
  new asset.

| Region | Screen / act | Varies independently? | Kind | Owner | Asset source / licence | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| e.g. Hero headline | act 00 | yes | content-swap | copy | real copy (user) | fits two lines at 390px |
| e.g. Hero plate | act 00 | no | painted-fixed | stage | render or photo; source + licence | text stays in live DOM above it |
| e.g. Index rows | archive | yes | structural | code | data from real essays | filters change the order |
| e.g. Progress rail | all acts | yes | moving | code | — | current act and reading progress |
| … | | | | | | |

## Rules

- A `painted-fixed` region never contains text a person must read, a CTA, prices, dates,
  navigation or proof: those are separate live regions layered above it.
- Every `content-swap`, `moving` and `structural` region needs its own carrier: a declared
  asset (`photo`, `screenshot`, `render`, `model`, `texture`, `hdri`, `illustration`) with
  source and licence, or a code carrier (`type`, `shader`, `geometry` — no file, no licence).
- If a region varies on its own but was painted into the comp, split it out now or change the
  concept before building (`references/production-pipeline.md` phase 0).
- Register the carriers with
  `gate.py asset --name … --kind … --file … --license … --source …`. Keep this map beside
  `build-spec.md` or in the working notes; it is not a gate state file.
