# Kweichow Moutai (demo) — a table that turns

- **id:** `own-moutai-mesa` · **kind:** own · **path:** `examples/awwwards-kweichow-moutai` · **built:** 2026-12 (one-shot, extreme) · unofficial demo
- **surface:** experience · **axes:** cinematic-lit porcelain · realism 3 · one stage (a laid table) · scroll-linked formation + camera

## Mechanism
The page is a laid table that turns: a giant cobalt-painted plate, a porcelain bottle and 53 cups
(the 53% ABV) are the only cast; scroll rotates the table and each chapter is a different
formation of the same cups around the bottle.

## First viewport
Bottle lying flat on the painted plate seen from above, a ring of cups, headline in a left column
over cobalt, a "turn the table" button that does one full smooth revolution.

## Journey (7 states)
Table → the bottle stands up → seven cups (an aroma chooser changes the note and the pour) → a river
of cups across the plate ("the water that is missing") → toast: cups tilt and empty → empty spiral
that still "smells" of the drink → a tasting pass (form) that generates a downloadable calendar file.

## Layout and navigation
Text always in the left column; scene right. A chapter counter in the masthead reads state and
position. The cursor is a cup.

## Type, colour, material
Bodoni Moda display, Archivo text, Noto Serif SC subset for the characters. Cobalt on porcelain.
Everything in code: plate paint (`paintPlate()`), bottle, 53 cups, river shader; CC0 studio HDRI.

## How it is made
three.js real-time: instanced cups with per-instance position, spin and fill level; contact
shadows; satin ribbon geometry; poster stills for reduced motion, no-JS and no-WebGL.

## Take / do not take
- **Take:** one cast, many formations; a *physical* navigation (turning) instead of a menu; the
  user's choice (aroma) travels to the final artefact.
- **Do not take:** the table, the cups, the cobalt.

## Known weaknesses (blind jury)
All cups share one rim/highlight so the crowd reads as one instanced asset; the bottle's label is
blurred in every frame; the "water" is a flat ribbon, not liquid; empty cups reuse the full cups'
mesh and shading; the blue-gradient backdrop is the default premium-render stage; display serif
collides with the plate rim in early frames. Lesson: *variation per instance* and *label
legibility* decide whether a cast looks made or instanced.
