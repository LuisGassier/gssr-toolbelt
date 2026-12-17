# Visual Review — [Project / Pack]

> Fill after rendering every frame, using the re-opened files and the 50% legibility sheet
> (`legibility-50.jpg`). Never mark a frame approved from the generation response or the prompt.

## 1. Pack evidence

- **Manifest:** [visual-pack.json]
- **Report:** [review/visual-pack-report.md]
- **Contact sheet:** [review/contact-sheet.jpg]
- **Legibility sheet (50%):** [review/legibility-50.jpg]
- **Reviewer / date:** [name · YYYY-MM-DD]
- **Tool + seed / lineage:** [from `direction_lock.lineage`]

## 2. Per-frame review

Verdict values: `approved` · `regenerate` · `cut`. Every "no" needs a reason.

| id | Opens / aspect ok | Text accurate | Legible at 50% | Matches plan (anchor/bg/CTA/scale) | World + Style Anchor intact | No banned items | Content honest | Extractable | Verdict | Reason / failing check |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `00-hero` | | | | | | | | | | |
| `01-...` | | | | | | | | | | |
| `02-...` | | | | | | | | | | |
| `03-...` | | | | | | | | | | |
| `04-...` | | | | | | | | | | |
| `05-...` | | | | | | | | | | |

## 3. Re-check the Composition Variety Check on the rendered set

- Longest anchor run: [n] (cap 2) → pass / fail
- Longest background-mode run: [n] (cap 3) → pass / fail
- Distinct anchors: [n] (min 3) → pass / fail
- Layout families: [n] (min 4 for 8+ frames) → pass / fail
- Full-bleed or oversized quiet frame: [ids] (min 1 unless minimalist) → pass / fail
- Mini / dense-small frame: [ids] (min 1 unless minimalist) → pass / fail
- Grid break: [ids] (min 1) → pass / fail
- Filled primary ≤1 per frame; secondary placement varies → pass / fail
- Duplicate / near-duplicate frames (report `duplicates.pairs`): [none | list] → pass / fail
- Exceptions declared: [rule, frames, reason]

## 4. Regeneration log (fresh frames only — never crops)

| id | Attempt | Failed check | Correction written into prompt | Result (`approved` / `static_frame` / `cut`) |
| --- | --- | --- | --- | --- |
| | 1 | | | |
| | 2 | | | |

After two failed attempts the frame moves to a static HTML/CSS style frame or a simplified
frame pick. Record that decision here.

## 5. Five-axis extraction (approved frames only; fill when handing off to code)

| Axis | What to record | Value for this frame |
| --- | --- | --- |
| 1 Layout geometry | Margins (px / % of 1440), columns, split ratio, block rhythm, object bounds, bleed | |
| 2 Type system | Display class / weight / px at 1440 / % of width / case / leading / measure / line breaks; text + label faces; closest open-licensed substitutes | |
| 3 Palette & material | Field, ink, accent(s), panel, border hexes + area share; rule weights, radius, grain, shadow offset, image grade | |
| 4 Object / illustration / 3D | Carrier type, depth order vs type, lighting, crisp parts, medium per object (CSS/SVG, raster, canvas/WebGL, video) | |
| 5 Interaction & motion plan | Implied hover/active states, pointer response, scroll-fixed vs scroll-moving, reduced-motion and mobile substitutions | |

**Anti-drift order reminder:** layout + type with real copy → imagery/objects/3D → motion.
**Ambiguity order:** visible design language → layout/spacing → component family → mood/polish
→ extra detail frame → regenerate section → most faithful implementation-friendly version
(record the change).

| Extraction item | Target in `design.md` | Done |
| --- | --- | --- |
| Axis 3 tokens + Axis 2 type + radius/rules | §3 Visual system | |
| CTA family, nav/footer fragments | §4 Chrome system (redesign as world objects) | |
| Frame job, anchor, motion cue | §5 Page acts & scroll composition | |
| Axis 4 object spec | §6 3D / media system (if used) | |
| Content-block strings | §7 Content & voice (real copy or marked sample) | |
| Approvals, regenerations, cuts, deviations | §12 Ratified decisions log | |

## 6. Post-build fidelity diff (if code was built from frames)

| Section | Anchor geometry / margins | Type scale ratio | Spacing generosity | Component family | Deliberate? |
| --- | --- | --- | --- | --- | --- |
| | same / drifted | same / drifted | same / drifted | same / drifted | yes / no |

## 7. Pack verdict and open items

- **Verdict:** [approved for handoff · approved with exceptions · re-plan · re-render]
- **Known limits:** [e.g. static frames only, no image tool; mobile pass not rendered; faces substituted]
- **Open items:** [what must be checked in build — contrast, states, motion, responsiveness, real assets]
