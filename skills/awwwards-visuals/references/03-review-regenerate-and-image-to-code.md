# Review, Regenerate and Image-to-Code

## Contents

- 1. Re-open rule
- 2. Legibility gate at 50%
- 3. Per-frame review
- 4. Regeneration protocol — fresh, never cropped
- 5. Five-axis extraction — from approved frame to code
  - Axis 1 — Layout geometry
  - Axis 2 — Type system
  - Axis 3 — Palette and material
  - Axis 4 — Object / illustration / 3D spec
  - Axis 5 — Interaction and motion plan
  - Anti-drift order
  - Ambiguity resolution order
  - Fidelity diff after implementation
- 6. Handoff to design.md
- 7. Do not import

## 1. Re-open rule

Every render is re-opened from disk before it counts. A generation response, a prompt or a
"looks done" assumption is not evidence. Inspect each frame:

1. **Full size** — scroll if needed; check text accuracy, artifacts, crop and extra elements.
2. **At 50%** — on the legibility sheet (`legibility-50.jpg` from `scripts/visual_pack.py`) or
   in a viewer zoomed to 50%; check hierarchy and readability.
3. **Next to the approved establishing frame** — check palette, type and material continuity.

## 2. Legibility gate at 50%

A frame is finished only if, at 50% scale:

- the headline can be read without guessing;
- the supporting line is readable;
- the primary action label is readable;
- the focal object and the eye path are obvious without reading the prompt.

Fine print may fall below legibility at 50%; that is acceptable. If the headline, supporting
line or CTA fails, the frame fails. Do not excuse it as "small type is the style" — and text
that is gibberish at full size fails regardless of size.

## 3. Per-frame review

Record results in `assets/templates/visual-review.md`. Every check is yes/no with a reason.

| Check | Pass condition |
| --- | --- |
| Opens | File loads, correct aspect, no corruption (`scripts/visual_pack.py` verifies) |
| Text accurate | Every content-block string present and spelled correctly; no extra words |
| Legible at 50% | Headline, supporting line and CTA readable on the legibility sheet |
| Composition matches plan | Anchor, background mode, CTA treatment and scale are what the plan assigned |
| World intact | Style Anchor invariants hold; no forbidden drift |
| Anti-slop | No banned item from the negative line crept in |
| Content honest | No invented metrics, logos or testimonials; placeholders labelled |
| Extractable | Type roles, spacing and colours can be extracted (§5) without guessing |

Verdict per frame: `approved`, `regenerate` or `cut`, with a one-line reason naming the failed
check. Mirror the verdict in the manifest `status` field and regenerate the report.

## 4. Regeneration protocol — fresh, never cropped

- **Never fix a section by cropping, slicing, zooming into or outpainting part of a larger
  board, the hero, or another frame.** A crop loses the margins, type scale and spacing that
  made the original work and is too low-resolution for extraction. A cropped section is a new,
  unintended design, not the planned frame.
- Regenerate **fresh as a standalone frame** with:
  - the same Direction Lock and Style Anchor verbatim;
  - the same reference frame and seed;
  - the same frame pick (anchor, background mode, CTA, scale);
  - the failed check as the explicit correction ("headline must fit on two lines and read at
    50% scale").
- Simplify before retrying blindly: cut the content block to headline + one short line + one
  CTA; drop secondary nav labels if they crowd the frame.
- After **two failed attempts**, change strategy instead of looping the same prompt: switch
  that frame to a static HTML/CSS style frame
  (`references/04-static-frames-and-fallbacks.md`), or simplify the frame pick (for example
  `centered-stage` with fewer elements).
- A regenerated frame must still pass the Composition Variety Check in its position; a repair
  that creates a repeated anchor or background run is not done.
- If a frame is intentionally dropped (weak job, redundant), mark it `cut` and update counts.

## 5. Five-axis extraction — from approved frame to code

When the user wants code or a build handoff, inspect each approved frame in this order. The
extraction feeds `design.md`; it does not replace it.

### Axis 1 — Layout geometry
Measure margins (px and % of 1440), column bounds, the anchor split ratio, vertical rhythm of
blocks, where the focal object sits and how far it bleeds. Record numbers, not adjectives:
"split layout" is not geometry.

### Axis 2 — Type system
Display family class (condensed serif, grotesk, wood-type, ...), weight, size as % of viewport
width and px at 1440, case, tracking, line-height, maximum measure, exact line breaks and the
emphasised or italic word. Text face, label face and sizes. If the generated face does not
exist, name the closest open-licensed family and record the substitution.

### Axis 3 — Palette and material
Sample exact hexes for field, ink, accent(s), panels, borders and shadows; record approximate
area share, rule weights (px), radius (or 0), texture/grain strength, shadow direction and
offset, image grade. These become token candidates; contrast is verified during build.

### Axis 4 — Object / illustration / 3D spec
What carries the imagery (engraving, photograph, CSS-reconstructible shape, material), its
depth order relative to type, palette roles, lighting direction, which parts must stay crisp,
and the intended medium per object: CSS/SVG, raster asset, canvas/WebGL, or video. Prefer
CSS/SVG for simple shapes. Never plan to ship the comp image as a page background.

### Axis 5 — Interaction and motion plan
Only what the frame implies: hover/active affordances, which object could answer the pointer,
what would move on scroll and what must stay fixed for legibility, plus reduced-motion and
mobile substitutions. Scroll mechanics and keyboard behaviour are decided in `design.md` from
the direction, not guessed from a still.

### Anti-drift order

1. Build **layout geometry + type** with the real copy first.
2. Then **imagery / objects / 3D**.
3. Then **motion**.

Never approximate the type scale with default sizes, never replace a committed object with a
generic card, never compress spacing to make things fit. "Close enough" layouts are drift.

### Ambiguity resolution order

1. Preserve the visible design language (world, palette, type roles, material).
2. Preserve layout and spacing logic (anchor, margins, rhythm).
3. Preserve the component family (CTA shape, nav fragment, cards if any).
4. Preserve mood and polish (grade, grain, shadows).
5. If still unclear, generate or request one extra detail frame.
6. Else regenerate the whole section fresh.
7. Only then choose the most faithful implementation-friendly version, and record what
   changed.

### Fidelity diff after implementation

Render the built section at 1440×900 (and 390×844 when responsive) and compare side by side
with the approved frame on four items:

1. anchor geometry and margins;
2. type scale ratio (display px vs text px vs viewport);
3. spacing generosity (section padding, gaps, line-height);
4. component family (CTA, labels, nav/footer treatment).

List every deviation and whether it was deliberate. A section that "feels close" but changed
anchor has drifted.

## 6. Handoff to design.md

| Extraction | Target in `design.md` |
| --- | --- |
| Axis 3 tokens, Axis 2 type system, radius and rule values | §3 Visual system |
| CTA family, nav/footer fragments visible in frames | §4 Chrome system — then designed as real world objects |
| Frame job, composition anchor, motion-implied cue | §5 Page acts and scroll composition — mechanics still to be designed |
| Axis 4 object spec | §6 3D / media system, when used |
| Content-block strings | §7 Content and voice — real copy or marked sample |
| Approvals, regenerations, cuts, deliberate deviations | §12 Ratified decisions log |

What a frame cannot tell you: hover, focus and disabled states; scroll and interaction
behaviour; responsive recomposition below desktop; keyboard and screen-reader paths;
performance cost. Decide these from the direction and the pack plan — never claim a still
proves them. A generated image is never evidence of a real product, customer or result.

## 7. Do not import

- "Verify internally" as a QA standard — externalise checks in the review sheet, manifest
  statuses and script report.
- Pixel-OCR exactness as the goal; the goal is faithful spacing, type and hierarchy logic.
- Blanket bans on overlap, gradients or motion; judge every frame against the Direction Lock
  and the allowed list.
