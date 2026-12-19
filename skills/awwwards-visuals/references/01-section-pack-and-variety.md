# Section Pack and Composition Variety

## Contents

- 1. Hard output rule — one horizontal frame per section
- 2. Frame plan fields
- 3. Closed menus (pick one per frame)
  - Composition Anchor (6)
  - Background Mode (5)
  - CTA Variation (5)
  - Scale / density
  - Second-read moment (1–2 per pack)
  - Motion-implied cue (0–2, optional)
- 4. Composition Variety Check (falsifiable)
  - Worked pass (6 frames)
  - Worked fail (reject and re-plan)
- 5. Common failure modes
- 6. Do not import

## 1. Hard output rule — one horizontal frame per section

- A section pack contains **one horizontal frame per section**: hero, every major act, the
  closing action, and the footer when it is a designed object. Never one tall compressed board;
  never a mood collage standing in for a page.
- Count table: request 1 section → 1 frame; 4 → 4; 6 → 6; 8 → 8; 10 → 10. If the user only
  says "the page": landing page → 6 frames, full marketing site → 8, product/portfolio → 6.
  Never stop early. If the tool is slow or rate-limited, generate sequentially in order and
  label each result `Section X of N: <label>`.
- Horizontal only. Hero 16:9 or 21:9; content sections 16:10; closing/footer 16:10 or 16:9.
  Suggested pixel sizes: 1600×1000 (16:10), 1920×1080 (16:9), 2560×1080 (21:9). State the
  exact requested size in the manifest and report the actual output size honestly; never
  promise dimensions the tool does not support.
- Each frame is a finished comp for its own section: readable headline, supporting line,
  action, and the nav/footer fragment that belongs to that section. A wireframe with scribbles
  is not a comp.
- Mobile portraits (390×844) are an optional separate pass when asked or when mobile
  recomposition is the main risk. Do not mix orientations in one pack.

## 2. Frame plan fields

Plan before prompting. The plan is `visual-pack.json`; fill it with
`assets/templates/section-pack-plan.md` and use `assets/templates/visual-pack.example.json` as
the schema reference.

| Field | Values | Purpose |
| --- | --- | --- |
| `id` | `00-hero`, `01-editions`, ... | Stable key for prompt, file, report |
| `label` | "Hero", "Edition drop", "Workshop booking", "Footer" | Label on contact sheet |
| `job` | hook / tension / story / proof / offer / action | What the section must do |
| `anchor` | one Composition Anchor | Variety count |
| `background_mode` | one Background Mode | Variety count |
| `cta` | one CTA treatment | Action hierarchy |
| `scale` | giant / mid / mini | Density rhythm |
| `grid_break` | `true` on at least one frame | Deliberate break |
| `second_read` | one moment from the menu (1–2 per pack) | Memorability |
| `aspect`, `size` | e.g. `16:10`, `1600x1000` | Output contract |
| `status` | planned / rendered / approved / regenerate / cut / fallback-html | Pipeline state |
| `source` | image / static_frame | Which medium rendered it |

## 3. Closed menus (pick one per frame)

### Composition Anchor (6)

1. `left-lead-split` — text left, object/image right. Allowed, but never more than twice in a
   row and never the reflexive hero + next-section pair.
2. `right-lead-editorial` — text right, image/object left.
3. `centered-stage` — symmetrical; type is the poster centerpiece.
4. `full-bleed-canvas` — image or colour field fills the frame; type lives in the space.
5. `oversized-inline-type` — the headline is the main visual, integrated with the object.
6. `off-grid-collage` — overlap, rotated sheet, cut-out or asymmetric bleed that breaks the
   grid.

### Background Mode (5)

1. `paper-solid` — flat field with grain/texture.
2. `tinted-block` — colour-block or panel field with a strong edge.
3. `full-bleed-image` — photography or illustration fills the frame.
4. `dark-tonal-stage` — deep palette ground with a strong light focus.
5. `atmospheric-wash` — duotone or low-chroma tonal wash behind content.

### CTA Variation (5)

1. `filled-plus-text-link` — one filled primary, secondary as a text link.
2. `inline-underline-arrow` — underlined text action with an arrow.
3. `banner-rail` — full-width strip or rail action.
4. `oversized-headline-hint` — the big line acts as CTA with a tiny hint or underlined label.
5. `below-visual-caption` — action sits under the image/object as caption or tab.

Hard cap: at most one filled primary per frame; secondary actions must look secondary.

### Scale / density

- `giant` — one statement: huge type or a full-bleed focal object.
- `mid` — editorial balance, two or three content groups.
- `mini` — quiet small element on generous space, or a dense small-type block.

### Second-read moment (1–2 per pack)

Off-grid bleed · oversized numeral or punctuation · material switch (foil sheet, dark stock) ·
narrow vertical side-rail note · macro crop carrying brand colour · rule or stitch crossing the
grid. It must aid scan order or brand recall; decoration alone does not qualify.

### Motion-implied cue (0–2, optional)

Pinned stage · scrub reveal · parallax drift · staggered entrance · hard cut · hover crop.
These are hints recorded for the later `design.md`; they do not define scroll mechanics.

## 4. Composition Variety Check (falsifiable)

Run on the plan before generating, and on the set after rendering. Every line is a count, not
a feeling. A deliberate exception is declared in the manifest `exceptions` array with the rule
key, the frames involved and a reason.

| # | Rule | Threshold | Exception key |
| --- | --- | --- | --- |
| 1 | One section, one frame | 1:1; no collage, no tall board | none |
| 2 | Same Composition Anchor in a row | ≤ 2 | `anchor_consecutive_max` |
| 3 | Same Background Mode in a row | ≤ 3 | `background_consecutive_max` |
| 4 | Distinct Composition Anchors | ≥ 3 (sets of 3+ frames) | `min_distinct_anchors` |
| 5 | Layout families (anchor + background mode) | ≥ 4 across 8+ frames | `min_layout_families` |
| 6 | Full-bleed or oversized quiet frame | ≥ 1 unless brief is explicitly minimalist | `full_bleed_or_oversized` |
| 7 | Mini or dense-small frame | ≥ 1 unless brief is explicitly minimalist | `mini_frame` |
| 8 | Intentional grid break | ≥ 1 (`grid_break: true` or an `off-grid-collage` frame) | `grid_break` |
| 9 | Filled primary per frame | ≤ 1; secondary placement varies | none |
| 10 | CTA treatments across the pack | ≥ 2 distinct when 4+ frames | `cta_variety` |
| 11 | Hero reflex check | hero is not a split followed immediately by another split | none — change the plan |

`scripts/visual_pack.py` evaluates rules 2–8 and 10 from manifest fields when they are
present. Rules 1, 9 and 11 are checked by the reviewer from the frames themselves. If the check
fails, change the composition in the plan and in the prompt — never just the copy.

Manifest switch: `"minimalist": true` (top level) skips rules 6 and 7 only; every other rule
still applies.

### Worked pass (6 frames)

| # | id | anchor | background_mode | cta | scale | grid_break |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | hero | oversized-inline-type | paper-solid | filled-plus-text-link | giant | false |
| 01 | editions | off-grid-collage | full-bleed-image | inline-underline-arrow | mid | true |
| 02 | process | right-lead-editorial | paper-solid | inline-underline-arrow | mid | false |
| 03 | workshop | centered-stage | dark-tonal-stage | banner-rail | giant | false |
| 04 | proof | left-lead-split | tinted-block | below-visual-caption | mini | false |
| 05 | footer | oversized-inline-type | dark-tonal-stage | filled-plus-text-link | mid | false |

Counts: longest anchor run = 1 (≤ 2); longest background run = 2 (≤ 3); distinct anchors = 5;
layout families = 6; full-bleed or oversized = yes; mini = yes; grid break = yes; distinct CTA
treatments = 4. **PASS.**

### Worked fail (reject and re-plan)

| Frames | anchor | background_mode | scale | cta |
| --- | --- | --- | --- | --- |
| 00–05 | left-lead-split ×6 | paper-solid ×5, full-bleed-image ×1 at 03 | giant ×2, mid ×4 | filled pill ×6 |

Violations: anchor run 6 > 2; background run 5 > 3; distinct anchors 1 < 3; layout families 2
< 4; no mini frame; CTA treatments 1 < 2; hero reflex split. Re-plan anchors, background
modes, scale and CTA treatments for 01, 02, 04 and 05 — do not try to rescue it with new
headlines.

## 5. Common failure modes

| Failure | Why it happens | Fix |
| --- | --- | --- |
| One tall image instead of N frames | Prompt asks for "a landing page mockup" | State the count and "Section X of N, one horizontal frame" in every prompt |
| Every frame is a two-column split | `left-lead-split` is the model's default | Pick anchors from the menu explicitly; reserve left-lead for one frame |
| Dark hero, light everything else | Background modes chosen ad hoc | Plan background modes before generating; dark only on the stage act |
| Same pill CTA on every frame | CTA not in the plan | Assign CTA treatment per frame; one filled primary per frame |
| Filler sections just to hit a count | Counting from a template | Cut sections with no job; adjust count and re-run the tally |
| Frames pass alone, fail together | No post-render variety check | Re-run the count on the saved manifest and regenerate the offending frames |

## 6. Do not import

- AIDA or any mandatory section order, "hero + three cards + testimonial + pricing" skeletons.
- One-image all-in-one mockup boards as the default deliverable; count-table padding.
- Confidence scores, relevance rankings or corpus lookups with no measured basis.
