# Examples — historical snapshots (not goldens)

These folders are real-use snapshots kept for reference and calibration. They are **not**
maintained as goldens and are not part of the eval suite; unless a folder is explicitly
updated and re-verified, treat its output as historical evidence, not as a pattern to copy.

| Folder | What it is | Status |
| --- | --- | --- |
| `awwwards-gassier-iglu/` | Demo landing for the skills («Bloque por bloque», three.js igloo/protagonist world). | Reference snapshot. `design.md` records ratified deviations: mobile downloads Three.js in low quality (no bloom, DPR ≤ 1.25), no prior comps/motion score, no GSAP. Not a golden. |
| `awwwards-kweichow-moutai/` | Demo landing at `extreme` boldness (porcelain service, three.js bottle). | Snapshot with **known open tells / craft debt**: hero and journey tells in `design.md` §10.2–§10.3 stay open (accepted debt, not fixed); no axe run (contrast calculated by hand, §8/§10.6); no `webglcontextlost` listener once the scene starts; mobile downloads Three.js in low quality (DPR ≤ 1.3, no shadows — §11). `gate.py check ship` was `OPEN` with those open tells. |
| `gassier-bocetos/` | Two hero comps (A Talavera tiles, B movable-type print shop) using `awwwards-taste` + `awwwards-3d`. | Reference comps only: 1440×900 static, no motion or mobile version, no jury. |
| `gassier-mosaico/` | Prototype of the journey rules (`boldness-and-scrollytelling`): 198 tiles form every chapter. | Experiment, not a finished site and not juried. Open pending items in its README: portrait tunnel hollow in the centre, form covers the visitor's piece, no posters for reduced-motion/no-WebGL, murals are illustrations rather than real project screens. |
| `gassier-talavera/` | Landing «Cada pieza en su lugar» (Talavera tile wall in three.js). | Snapshot with **round-3 craft debt** in `design.md`: baseboard still reads as a separate band, grout cuts small letters, letter veins and mortar grooves look generated, tiles repeat two motifs, buttons are generic. Reviewers were never fully blind. Not a golden. |
| `oneshot-altura-nueve/` | One-shot demo landing for an invented coffee roaster (custom WebGL2, no three.js). | Demo snapshot (brand, prices and WhatsApp number are sample data). Chosen comp A via blind jury; no post-build handoff debt audit here — treat as reference, not golden. |
| `tasteful-ui-ux/` | Static landing page (Kairos) under `landing-page/`. | Reference HTML/CSS/JS snapshot only; no README, design doc or jury evidence. Not a golden. |

**Real-run debt note.** These examples are the real-use artifacts reviewed in Addendum 9;
their debts above (open jury tells, hand-calculated contrast instead of axe, missing context
loss handling, missing fallback posters, ratified mobile Three.js exceptions) are recorded,
not silently resolved. Close them in the folder's own `design.md`/README before promoting any
folder to a maintained golden.
