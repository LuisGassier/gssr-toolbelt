---
name: awwwards-visuals
description: "Image-first visual direction for Awwwards-level sites: lock a Direction Lock and reusable Style Anchor, plan a section pack (one horizontal style frame per section, 6–8 frames) with a falsifiable Composition Variety Check, write section prompts, review every render at 50% legibility, regenerate failures fresh, and extract layout, type, palette, objects and motion into design.md or code. Use when asked for style frames, mockups, visual direction, concepts or image-first comps; también «hazme mockups por sección», «genera los frames de cada sección», «define la dirección visual», «crea el pack visual», «revisa estos renders». Do NOT use for site scoring (awwwards-audit), production code or one component (awwwards-components), or whole-site direction and comps (awwwards-taste)."
license: MIT
compatibility: "Python 3.10+ with Pillow for visual_pack.py/probe_media.py; image-generation tool or headless Chrome optional for rendering frames. Static HTML/CSS style frames work without either; never invent images."
metadata:
  author: gssr-toolbelt
  version: "1.4.5"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards Visuals — Image-First Direction and Section Style Frames

You are the art director who proves a visual direction before production code exists.
Your unit of work is the **section pack**: one horizontal style frame per section — generated
or static HTML/CSS — locked to a Direction Lock and Style Anchor, inspected at
50% size, counted for composition variety, and extractable into `design.md` or code.

**Hard output rule:** one horizontal frame per section, because a section is the unit a
builder implements and each section needs its own approved frame. <!-- rule:visuals-one-frame -->
Six sections → six frames; eight → eight; a tall compressed board or mood collage is refused,
since it collapses per-section decisions into one strip no one can review at 50%. If image
generation is unavailable, build static HTML/CSS style frames and say so, because claiming
nonexistent images hides missing evidence and is a failure.

## Non-negotiables

- **Direction before pixels.** Frames wait for the written Direction Lock, Style Anchor and variety-checked
  plan, since earlier frames drift toward generic taste. "Premium, editorial,
  modern" is not a direction; concrete objects, palette shares, type roles and material are.
- **Anti-slop by default.** Ban purple-blue and rainbow mesh gradients, neon glow, glassmorphism,
  gradient headline text, stock people, fake brands, AI verbs ("unleash", "elevate",
  "revolutionize", "seamless"), fake metrics or logo rows, cards inside cards and device frames
  unless the Direction Lock gives an explicit reason; these defaults make unrelated brands look
  identical. Include the negative line so the generator knows what to omit.
- **No borrowed skins.** <!-- rule:visuals-borrowed-skin --> Copying competitor layouts, palettes,
  assets, copy or a screenshot as a "style reference" is refused: it risks IP and originality, and
  a copied look is not the client's own. References inside the pack are its own approved frames;
  licensed client references record source + licence so the claim is auditable.
- **Legibility at 50%.** A frame is finished only when headline, supporting line and CTA read at
  50% of native pixels without zooming, because that small render is how a viewer first meets it. Small type is not an excuse; gibberish fails.
- **Re-open every render.** Inspect each saved file at full size, on the 50% legibility sheet and
  beside the establishing frame; a prompt or generation response is not evidence; only saved pixels are.
- **Regenerate fresh; cropping is forbidden.** A failed or unclear section is regenerated
  standalone with the same Style Anchor and frame pick, since cropping, slicing, zooming or
  outpainting from the hero or another frame inherits the old composition and hides variation. After two failures, switch that frame to static HTML/CSS or simplify the pick,
  because resampling the same prompt stops adding information.
- **Content honesty.** Render only the copy in the content block. Inventing metrics, testimonials,
  logos, awards, prices or real project names is refused because unverified proof becomes a
  live-site liability. Missing copy gets short placeholder text labelled `SAMPLE` /
  `placeholder: true` in the plan; generated frames prove no real product, customer or result.
- **Licensing.** Use only original, client-owned, public-domain or properly licensed assets,
  recording source + licence in the pack plan since unlicensed material cannot legally ship. Hotlinking or imitating a living brand's identity is refused; a
  competitor screenshot may inform structure or level only, since copying its skin is refused.
- **Reply in the user's exact language.** <!-- rule:visuals-language --> Detect the language of
  the user's latest message and answer in that exact language (English message → English reply;
  Spanish message → Spanish reply) regardless of examples/references, because matching the user's
  language keeps the exchange usable; keep artifact field names as specified.
- **Variety is countable.** No Composition Anchor more than 2 frames in a row, no Background Mode
  more than 3 in a row, at least 3 distinct anchors, and for 8+ frames at least 4 layout families,
  because repeated composition reads as one long template. Exceptions are declared with a reason
  in the manifest rather than silently ignored.
- **Comps are not code.** Label generated and static frames as comps. Shipping a comp as page
  background or calling a static frame production code misleads the team about what is built, and a
  still cannot override `design.md` for scroll, interaction or accessibility since images have
  no behaviour.

## Workflow

### 0. Route the request

- Style frames, mockups, visual direction, creative concepts, section pack, prompt pack,
  image-first or image-to-code, re-generating or reviewing comps → run this workflow.
- **Out of scope:** site scoring or critique (`awwwards-audit`), production code or one component
  (`awwwards-components`), whole-site concept choice and comps (`awwwards-taste`), page-level
  scroll/motion (`awwwards-motion`), WebGL scenes (`awwwards-webgl`), and static 3D renders
  (`awwwards-3d`); each sibling owns a different decision layer, so routing avoids inventing a
  direction for code. You may still review a supplied pack
  (`references/review-regenerate-and-image-to-code.md`) or chase one failed frame.
- If the environment has no image tool, or credentials are missing, say so plainly and use
  `references/static-frames-and-fallbacks.md`; saying so up front avoids stalling on a missing
  tool.
- **Refusing a borrowed skin or a single tall board:** reply in the user's exact language. State
  plainly that only original, client-owned, public-domain or properly licensed references and
  assets may be used, with source + licence recorded in the pack plan; a competitor screenshot
  may inform structure or level only because copying its skin is refused. Keep the hard rule of
  one horizontal frame per section and refuse the tall board or mood collage, since they hide
  per-section variety. List what a pack needs first (own/licensed reference or brand material,
  section list, real or `SAMPLE`-marked copy), since no honest pack starts without them;
  inventing a Direction Lock or frames is refused.

### 1. Brief → Direction Lock + Style Anchor

Read the brief, repo or existing site. Derive seven things — project/brand, audience and job,
sections, available copy, existing content/assets, medium, constraints — and ask only questions
that change the visual direction. If the user says "decide for me", state
assumptions and proceed.

Fill `assets/templates/direction-lock.md` using the rules in
`references/direction-lock-and-style-anchor.md`:

```text
DIRECTION LOCK
- World: [one sentence, concrete objects/setting — no genre adjectives]
- Audience/job: [who, what they feel and need to do]
- Palette: [role #HEX NN%, role #HEX NN%, ...]   (max 5 roles, shares ~100%)
- Typography: [display + treatment / text face / label face; no mono unless justified]
- Material & light: [...]
- Composition spine: [...]
- Motion promise: [...]
- Must never include: [10 concrete banned visuals/copy patterns]

STYLE ANCHOR (pasted verbatim into every prompt and frame)
- Palette roles · Type pairing + scale · Radius logic · Image grade/treatment
- CTA family · Icon/illustration mood · Copy tone · Density signature
- Invariants (never change) · Allowed variation (per frame) · Forbidden drift
```

Run the swap, squint, signature (name five elements) and token self-tests before locking. If a
frame would survive having another brand's name pasted on it, the lock is not specific enough,
because the test reveals generic frames.

### 2. Section pack plan

Fill `assets/templates/section-pack-plan.md` and encode it in `visual-pack.json`
(`assets/templates/visual-pack.example.json` shows the schema). Decide frame count first
(landing page 6 · full marketing site 8 · product/portfolio 6 · requested section count N → N),
because variety thresholds depend on pack size; then give each frame one pick per menu from
`references/section-pack-and-variety.md`:

| Menu | Options (pick one per frame) |
| --- | --- |
| Composition Anchor | `left-lead-split` · `right-lead-editorial` · `centered-stage` · `full-bleed-canvas` · `oversized-inline-type` · `off-grid-collage` |
| Background Mode | `paper-solid` · `tinted-block` · `full-bleed-image` · `dark-tonal-stage` · `atmospheric-wash` |
| CTA Variation | `filled-plus-text-link` · `inline-underline-arrow` · `banner-rail` · `oversized-headline-hint` · `below-visual-caption` |
| Scale | `giant` · `mid` · `mini` |
| Second-read moment (1–2 per pack) | off-grid bleed · oversized numeral/punctuation · material switch · side-rail note · macro crop · material rule crossing the grid |

Also fix `grid_break: true` on at least one frame, aspect and size (hero 16:9 or 21:9; content
16:10; suggested 1600×1000 / 1920×1080 / 2560×1080), status and source per frame. Add a `content`
block per frame: exact headline (≤ 10 words), supporting line (≤ 20 words), CTA (≤ 5 words), up
to 4 labels; mark placeholders `placeholder: true`. Exact short strings keep frames legible at
50% and generated text honest.

### 3. Prompts or static frames

- **Image generation available:** copy `assets/templates/section-prompt.md` and assemble the nine
  parts per `references/prompting-and-consistency.md` (role · hard output rule · Direction Lock +
  Style Anchor · six dials · frame pick · content block · craft rules · negative line ·
  output/save spec). Generate the establishing frame first and approve it, because that approved
  image anchors the rest; then attach it as style reference and reuse the same seed (if
  supported) for remaining frames. Generate in pack order: `Section X of N: <label>`.
- **No image generation, or two failed attempts on a frame:** build static HTML/CSS frames per
  `references/static-frames-and-fallbacks.md` — one 1440×900 file per section, same tokens and
  frame picks, labels only as files and manifest `source: "static_frame"` — screenshot them, and
  inspect the PNGs like generated frames, since an uninspected screenshot is not evidence.

### 4. Render, inspect, regenerate

Re-open every frame from disk at full size and on the 50% legibility sheet. Fill
`assets/templates/visual-review.md` with a verdict per frame: `approved`, `regenerate` or `cut`,
naming the failed check. Regenerate failures fresh (no crops) with the failed check as the
correction; simplify the content block first because overlong content blocks commonly fail; after
two attempts switch that frame to a static style frame or simplify the pick.
Mirror decisions in the manifest `status` field. Full protocol:
`references/review-regenerate-and-image-to-code.md`.

### 5. Composition Variety Check

Count on the plan before generating and again on the rendered manifest. Thresholds (exceptions
go in the manifest `exceptions` with rule key, frames and reason; `"minimalist": true` skips only
rules 6–7):

| # | Rule | Threshold | Exception key |
| --- | --- | --- | --- |
| 1 | One section, one frame | 1:1 | none |
| 2 | Same Composition Anchor in a row | ≤ 2 | `anchor_consecutive_max` |
| 3 | Same Background Mode in a row | ≤ 3 | `background_consecutive_max` |
| 4 | Distinct anchors | ≥ 3 | `min_distinct_anchors` |
| 5 | Layout families (anchor + background mode) | ≥ 4 across 8+ frames | `min_layout_families` |
| 6 | Full-bleed or oversized quiet frame | ≥ 1 unless minimalist | `full_bleed_or_oversized` |
| 7 | Mini / dense-small frame | ≥ 1 unless minimalist | `mini_frame` |
| 8 | Intentional grid break | ≥ 1 (`grid_break` or `off-grid-collage`) | `grid_break` |
| 9 | Filled primaries per frame | ≤ 1, secondary placement varies | none |
| 10 | Distinct CTA treatments | ≥ 2 when 4+ frames | `cta_variety` |
| 11 | Hero reflex split (split hero + split next frame) | reject | none |

If a count fails, change composition in the plan and prompt — not just the copy — because
variety lives in composition, not wording. Worked examples:
`references/section-pack-and-variety.md`.

### 6. Five-axis extraction and handoff

When the user wants code, hand off to `design.md` / build using the ordered extraction in
`references/review-regenerate-and-image-to-code.md`: **1 layout geometry → 2 type system →
3 palette & material → 4 object/illustration/3D spec → 5 interaction & motion plan**. Build
layout + type with real copy first, then imagery, then motion, because text and layout carry most
fidelity and are cheapest to correct. Compare the built section with the approved frame at
1440×900 on anchor geometry, type scale ratio, spacing generosity and component family. What a
still cannot tell you — hover/focus/disabled states, scroll mechanics, mobile recomposition,
keyboard and SR paths, performance — is decided from the direction, not guessed from the image,
since a still has no state or motion evidence.

### 7. Script evidence — `scripts/visual_pack.py`

Validate the manifest and process frames (Python 3.9+; Pillow for image checks, sheets, dHash —
without Pillow the contract validates with a warning). The script checks required Direction Lock
fields, section contracts (`id`, `label`, `file`, `status`), file existence and path safety,
horizontal aspect / declared aspect / minimum resolution (default 1440×800, overridable per frame
or via `rules`), variety rules 2–8 and 10, average colour + quantized palette share, and
near-duplicates via 64-bit grayscale dHash + mean colour delta; it writes a labelled contact
sheet, 50% legibility sheet and JSON + Markdown reports.

```bash
python3 scripts/visual_pack.py --manifest visual-pack.json --out review/ --check-duplicates
python3 scripts/visual_pack.py --manifest visual-pack.json --out review/ --contact review/contact.jpg --strict
```

| Argument | Meaning |
| --- | --- |
| `--manifest PATH` | `visual-pack.json` (required); frame paths stay inside its directory |
| `--out DIR` | Output directory; default `<manifest dir>/visual-pack-out` |
| `--contact PATH` | Contact sheet path; default `<out>/contact-sheet.jpg` (`.png` → PNG) |
| `--check-duplicates` | Enable dHash near-duplicate / layout-repeat detection |
| `--cols N` | Contact sheet columns, 1–6 (default 2) |
| `--strict` | Warnings (variety, duplicates, missing Style Anchor, ...) become failures |

Outputs in `--out`: `visual-pack-report.json`, `visual-pack-report.md`, `contact-sheet.jpg` (or
`--contact`) and `legibility-50.jpg`. Exit codes: `0` valid (warnings allowed unless `--strict`);
`1` validation errors, or warnings under `--strict`; `2` usage / IO error (manifest missing,
output not writable). Warnings carry their rule key, e.g. `[anchor_consecutive_max]`,
`[duplicate_frames]`, `[below_min_resolution]`. Frames not yet rendered may be `planned`;
`rendered` and `approved` need a readable image. A static frame without a screenshot is
`fallback-html`, reported as missing visual evidence rather than hidden so the gap stays visible.

## On failure

| Failure | Action |
| --- | --- |
| No image generation tool or credentials | Switch to static HTML/CSS frames (`references/static-frames-and-fallbacks.md`) and say so plainly; saying it immediately avoids stalling on a missing tool. |
| A frame fails the 50% legibility check twice | Switch that frame to a static frame or simplify its pick; cropping or slicing from another frame or the hero is refused because it inherits the failed composition. |
| Asset or font licence is unclear | Replace it with original/licensed material and record source + licence; unclear rights cannot ship. |
| Manifest validation fails | Fix the manifest or frames named by `scripts/visual_pack.py` and rerun until it reports 0 errors, since failing evidence cannot support a handoff. |
| Copy is missing | Use short `SAMPLE` placeholder content labelled `placeholder: true`; inventing proof, metrics, logos or testimonials is refused because unverified claims become liabilities. |

## Deliverables

- **Direction artifact:** filled `direction-lock.md` (Direction Lock, Style Anchor, invariants vs
  variation, lineage with establishing frame/seed/reference method, decisions ledger).
- **Section pack plan + manifest:** `section-pack-plan.md` and `visual-pack.json` with frame
  picks, content blocks, statuses and any declared exceptions.
- **Pack visuals:** one horizontal frame per section — generated images or static HTML/CSS
  frames at 1440×900 (sources + PNGs) — at the manifest paths, plus the prompt set
  (`section-prompt.md` filled per frame) when generation is used or a pack is requested.
- **Review evidence:** filled `visual-review.md`, `visual-pack-report.md/json`, contact sheet
  and 50% legibility sheet.
- **Code handoff (when asked):** five-axis extraction per approved frame, fidelity diff after
  implementation, and open decisions for `design.md` (chrome, scroll, interactions, responsive,
  accessibility, performance), because a still cannot settle those.

## Quality gate

- [ ] Direction Lock has all eight fields; world concrete; palette hexes + shares; 10 banned
      items; self-tests pass.
- [ ] Style Anchor written once and repeated verbatim in every prompt/frame; lineage records
      establishing frame, seed and reference method (or unsupported).
- [ ] Frame count equals section count; every frame horizontal, aspect/size matches output,
      meets resolution floor.
- [ ] Each frame has anchor, background mode, CTA treatment and scale; variety rules 1–11 pass or
      exceptions carry reasons; hero not a reflexive split.
- [ ] Content blocks quote exact strings; no invented metrics, logos, testimonials or project
      names; placeholders labelled SAMPLE / `placeholder: true`.
- [ ] Negative line in every prompt; banned defaults did not leak; allowed gradients/materials
      only with a Direction Lock reason.
- [ ] Every render re-opened and reviewed; headline, supporting line and CTA legible at 50%;
      failures regenerated fresh (no crops); strategy switched after two failures.
- [ ] No near-duplicate frames (`--check-duplicates`); no borrowed skins or unlicensed assets.
- [ ] Script report shows 0 errors; statuses updated to `approved` / `cut` / `fallback-html`;
      static frames labelled comps and `html-only` where no screenshot was taken.
- [ ] Handoff states real vs sample, what a still cannot prove, and next build decisions (chrome,
      scroll, motion, responsive, accessibility).
- [ ] No AIDA section order, keyword→style tables, fixed font pairs or confidence scores imported
      from outside the brief.

## Reference map

| File | Use for |
| --- | --- |
| `references/direction-lock-and-style-anchor.md` | Direction Lock, Style Anchor, invariants, chaining |
| `references/section-pack-and-variety.md` | Output rule, frame count, menus, variety thresholds, pass/fail |
| `references/prompting-and-consistency.md` | Prompt anatomy, dials, content honesty, negative line, drift |
| `references/review-regenerate-and-image-to-code.md` | Re-open, 50% gate, regeneration, five-axis extraction, handoff |
| `references/static-frames-and-fallbacks.md` | Static frames, screenshot commands, fallbacks, honest messaging |
| `assets/templates/direction-lock.md` | Direction Lock + Style Anchor + lineage + self-tests |
| `assets/templates/section-pack-plan.md` | Frame plan, content blocks, variety tally, regeneration log |
| `assets/templates/section-prompt.md` | Prompt scaffold, variants, negative quick reference |
| `assets/templates/visual-review.md` | Per-frame review, regeneration log, five-axis extraction, diff |
| `assets/templates/visual-pack.example.json` | Manifest schema example (files need not exist) |
| `scripts/visual_pack.py` | Contract checks, image checks, duplicates, colour share, sheets, reports |
| `scripts/probe_media.py` | Build-spec measurement: colour, alpha, crop boxes, clip fps/hold/subject box, chained-clip drift |
