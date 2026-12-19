# Visual Lock, Section Variety and Image-First Comps (v1.2)

## Contents

- 1. One frame per section, not one hero mood board
- 2. Direction Lock + Style Anchor (reuse in every prompt)
- 3. Composition Variety Check (falsifiable, not vibes)
- 4. Five-axis extraction from an approved frame
- 5. Self-tests before locking visuals
- 6. Actionable exclusions (what not to copy from external skill packs)

Distilled for this suite from the 2026 review of `imagegen-skills`, `interface-design`,
`jakubkrehel/skills`, `ui-ux-pro-max-skill` and `taste-skill-classics` (all MIT; see
`research-linked-skills.md` in the research notes). Use this when exploring comps with image
generation/static style frames, or when a page has visual quality in one section and generic
layout in the rest.

## 1. One frame per section, not one hero mood board

- A whole-site comp needs **one horizontal frame per section** (hero, each major act, form,
  footer) — or a sequential build if tool limits/credits prevent it. A single hero mood board is
  not a page contract; it produces a strong hero and default rest (the V1/V2 failure pattern).
- Always re-open every render, inspect it at full size, and regenerate failed frames fresh rather
  than cropping hero art or stretching a mood board. A frame is finished only if its text is
  legible at ~50% thumbnail size and the composition reads without the prompt.
- If image generation is unavailable (no credentials, local-only constraint), build **static
  HTML/CSS style frames at 1440×900**, screenshot them, and judge those — or capture the live
  WebGL poster at key states. Label comps as comps; never present comps as final code.

## 2. Direction Lock + Style Anchor (reuse in every prompt)

Fill one block once, then repeat it verbatim in every section prompt/frame:

```text
DIRECTION LOCK
- World: [one sentence, concrete objects/setting — no genre adjectives]
- Audience/job: [who, what they must feel/do]
- Palette: [named hexes + share: e.g. paper #EFE8D8 55%, ink #15110D 22%, cobalt #1E3BFF 13%, vermilion #E4471F 6%, butter #F2D55C 4%]
- Typography: [display face+weight / condensed+weight / body face; no mono unless justified]
- Material & light: [paper grain, brass, ink, stage light, flat riso…]
- Composition spine: [e.g. asymmetric 60/40; type left, 3D right; rules and margin notes]
- Motion promise: [one phrase]
- Must never include: [10 concrete banned visuals/copy patterns]
```

**Style Anchor (invariants vs allowed variation):**

- **Invariants:** palette tokens, type roles, material/light, key object silhouettes, the
  signature graphic device(s).
- **Allowed variation:** density, crop, which engravings/objects appear, accent colour emphasis,
  scale contrast.
- **Forbidden drift:** new gradients/glass, neon, extra fonts, rounded blobs, stock photos,
  overt dark-tech HUD framing, borrowed competitor branding.
- Reuse frame 1 as a reference image and, if the image tool supports seeds, keep it fixed. If a
  section fails consistency, regenerate that frame with the same block — do not "fix" it by
  pasting elements in code.

## 3. Composition Variety Check (falsifiable, not vibes)

Count the planned/captured frames **before** accepting the comp set:

- No anchor/alignment (left split, centered, full-bleed media, etc.) repeats more than **2
  frames in a row**.
- No background mode (paper, dark, photo, solid colour) repeats more than **3 frames in a row**.
- At least **3 distinct anchors** across the set and at least **4 layout families** across 8
  sections.
- At least **1 full-bleed or oversized quiet frame** and at least **1 dense/small "mini" frame**
  unless the direction is explicitly minimalist.
- At least one frame breaks the grid on purpose (scale crop, overlap, bleed, rotated sheet).
- CTA treatment: at most one filled primary per frame; vary secondary placement (below copy,
  footer rail, inside object) rather than repeating a pill in the same corner.

If a count fails, change the composition in the plan/prompt, not just the copy. Document any
deliberate exception in `design.md` (e.g. "two full-bleed dark frames are intentional for the
night-stage act").

## 4. Five-axis extraction from an approved frame

When turning a chosen image/comp into code, extract decisions in this order so implementation
does not drift:

1. **Layout geometry** — measure frame margins, columns, approximate pixel bounds of the
   primary blocks/objects; keep the asymmetry, not "something similar".
2. **Type system** — family roles, weight/width, size scale, leading, tracking, line breaks;
   where the emphasis/italic word falls.
3. **Palette & material** — sample tokens (exact hexes), colour share, border/rule weights,
   offset shadow directions, grain/texture strength.
4. **Object / illustration / 3D spec** — what carries the imagery, depth order, palette roles,
   lighting direction, what must remain crisp; decide CSS/SVG/canvas/WebGL per object.
5. **Interaction & motion plan** — what moves in the frame at idle/scroll/pointer; which static
   image parts become DOM, which stay raster/3D; reduced/mobile substitutions.

**Anti-drift order:** do layout + type with real copy first, then imagery/3D, then motion; never
"approximate" type scale with default clamp values or replace a committed world object with a
generic card. Compare screenshots side by side at 1440×900 before calling the frame done.

## 5. Self-tests before locking visuals

- **Swap test:** replace wordmark/headline with a competitor's — does the page break
  conceptually? If not, the visual isn't owned yet.
- **Squint test:** at 10% zoom/blur, can you name the focal area, the dominant rhythm and the
  accent? If everything is equally loud or uniformly quiet, fix hierarchy.
- **Signature test:** name 5 specific elements a visitor would describe/screenshot (e.g.
  halftone cobalt sun with brass armillary; ticket-stub CTA; rotary station wheel; scroll film;
  riveted playbill + crank). If fewer than 5, the world is not carried through the page.
- **Token test:** are colours/type/spacing actually tokens used in both comp and code? Hardcoded
  purple/glass/rounded defaults signal drift.
- **Decision ledger:** append ratified choices to `design.md` (§12 optional log):
  `Decision | Rationale | Date`. In later audits/fixes, legitimate documented decisions are
  exempt from "deslop" unless they break accessibility, usability or performance. If unsure,
  treat an intentional, documented choice as a decision — don't genericise it.

## 6. Actionable exclusions (what not to copy from external skill packs)

- Don't import corpus mappings of generic styles, fixed font pairings, or "AIDA section orders"
  that override the world.
- Don't ban custom cursors, overlapping elements, gradients, or marquees as absolutes — our
  craft floor already bans them **as costume**; a world-motivated instance can be legitimate.
- Don't copy external wording/licence-less assets; techniques and process abstractions are
  reusable (all five repos are MIT, but cite and rewrite for our structure).
- Don't let image-first comps dictate interaction or scroll; use `design.md` + scroll map for
  behaviour, and never claim generated images are real projects/proof.
