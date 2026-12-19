# Direction Lock and Style Anchor

## Contents

- 1. Direction Lock — the world, in eight lines
  - Skeleton (copy, then fill)
  - Worked example (fictional brand, calibration only)
- 2. Style Anchor — the constant every frame shares
  - Skeleton (paste into every prompt)
- 3. Invariants vs allowed variation vs forbidden drift
- 4. Reference chaining and seeds
- 5. Relationship to design.md and code
- 6. Do not import from external style packs

A style-frame pack fails when every frame invents its own website. This file defines the two
blocks that make a pack reproducible and the boundary between them. Fill them once, before any
frame is generated or coded, using `assets/templates/direction-lock.md`.

## 1. Direction Lock — the world, in eight lines

The Direction Lock fixes what every frame is a view of. It is not a mood board and not a genre
label: "premium", "editorial" and "brutalist" are adjectives, not worlds.

| Field | Rule | Fails if |
| --- | --- | --- |
| World | One sentence naming concrete objects and setting; no genre nouns | It could describe ten unrelated brands |
| Audience/job | Who lands here; what they must feel and do within 3 seconds | It starts with "everyone" |
| Palette | Named roles with hex codes and target share % summing to ~100; max 5 families | No hex values, no shares, or a rainbow |
| Typography | Display role + treatment, text role, label role; weights and case logic | Three display moods, or mono as costume |
| Material & light | What surfaces are made of and how light sits (paper grain, brass, stage light, ink) | "Clean, modern, premium" |
| Composition spine | One structural rule the layouts keep (e.g. asymmetric 62/38 with a visible stitch rule) | No answer to "where does the eye go first?" |
| Motion promise | One phrase for how this world would move if it were alive | "Smooth animations" |
| Must never include | 10 concrete banned visuals/copy patterns specific to this brief | Two items, or generic "no slop" |

### Skeleton (copy, then fill)

```text
DIRECTION LOCK
- World: [one sentence, concrete objects/setting — no genre adjectives]
- Audience/job: [who, what they must feel and do]
- Palette: [paper #EFE6D6 54%, ink #1A1714 24%, oxblood #8C2F24 11%, thread #1F4E5F 7%, brass #C49A4A 4%]
- Typography: [display face + weight/treatment / text face / label face; no mono unless justified]
- Material & light: [uncoated paper, embossed grain, brass, low raking light]
- Composition spine: [asymmetric 62/38, wide outer margin, one hairline rule]
- Motion promise: [one phrase]
- Must never include: [10 concrete banned visuals/copy patterns]
```

### Worked example (fictional brand, calibration only)

```text
DIRECTION LOCK — Kestrel Bindery, small-batch bookbinding studio
- World: A bindery workbench at 9am — linen thread, bone folder, marbled endpapers and brass type on uncoated stock.
- Audience/job: Designers and collectors booking seasonal editions and workshops; they must feel the weight of hand work and find the next drop at a glance.
- Palette: paper #EFE6D6 54%, ink #1A1714 24%, oxblood #8C2F24 11%, thread-blue #1F4E5F 7%, brass #C49A4A 4%.
- Typography: condensed wood-type capitals for display, transitional serif for reading text, letterspaced small caps for labels; no mono.
- Material & light: uncoated paper with fibre grain, blind embossing, low raking brass light; flat print, no gloss.
- Composition spine: asymmetric 62/38 split with a wide outer margin and one visible stitch rule crossing the grid.
- Motion promise: pages settle under weight and thread pulls taut.
- Must never include: glass panels, neon, purple-blue gradients, glossy 3D blobs, pill buttons, stock hands, "Elevate", "Crafted for modern makers", fake edition counters, autoplaying carousels, browser chrome, five-star badges.
```

**Swap test:** if a frame would still make sense with another brand's name pasted over it, the
Direction Lock is not specific enough. Tighten the world or the weird constraint before
generating anything.

## 2. Style Anchor — the constant every frame shares

The Direction Lock describes the world. The Style Anchor is the visual constant pasted
verbatim into every prompt and implemented with the same tokens in every static frame. Emit it
once, then re-use it — never paraphrase it per frame.

| Part | What to fix | Example (Kestrel) |
| --- | --- | --- |
| Palette roles | Hex per role; accent share ≤ 15% | paper `#EFE6D6` · ink `#1A1714` · oxblood `#8C2F24` · thread `#1F4E5F` · brass `#C49A4A` |
| Type pairing + scale | Display, text, label + relative ratio and line-break logic | Condensed wood-type display ~8–12vw; serif text 18–22px; small-caps labels 12–13px |
| Radius logic | One rule for the whole world | 0px everywhere; printed right angles, arched motif only on tickets |
| Image grade/treatment | Grade, grain, crop style, lighting | Ink/oxblood duotone on paper, visible fibre, raking light, flat crops |
| CTA family | How actions look in this world | Ink-block label with stitched edge + underline text link; one filled per frame |
| Icon/illustration mood | Line weight, engraving, cut-paper, none | Single-weight engravings, 1.5px lines, no filled icon sets |
| Copy tone | Three adjectives + what it never sounds like | Plain, tactile, specific; never "elevate", "unleash" or "journey" |
| Density signature | Airy vs packed baseline | Generous margins; never more than three text groups per frame |

### Skeleton (paste into every prompt)

```text
STYLE ANCHOR — [project] (re-use verbatim in every frame prompt)
- Palette roles: [role #HEX, role #HEX, ...]
- Type pairing + scale: [...]
- Radius logic: [...]
- Image grade/treatment: [...]
- CTA family: [...]
- Icon/illustration mood: [...]
- Copy tone: [...]
- Density signature: [...]
- Invariants (never change): [...]
- Allowed variation (per frame): [...]
- Forbidden drift (never appear): [...]
```

## 3. Invariants vs allowed variation vs forbidden drift

| Category | What belongs here | Rule |
| --- | --- | --- |
| Invariants | Palette tokens + accent share, type roles + scale logic, material/light, key object silhouettes, signature graphic device(s), CTA family, radius | Identical in every frame. If an invariant is wrong, fix the Direction Lock and regenerate all affected frames |
| Allowed variation | Composition anchor, background mode, CTA treatment inside the family, density/scale, crop, which objects or engravings appear, accent emphasis, which second-read moment appears | Chosen per frame in the pack plan; must not leave the world |
| Forbidden drift | New hues or gradients, glassmorphism, neon, extra typefaces, rounded blobs, stock photos, generic 3D chrome, HUD framing, competitor marks, device or browser frames | Regenerate the frame; never "fix" drift by patching elements in code or compositing |

A section-level mood shift (dark act, full-bleed image act) is allowed only when it reuses the
same palette roles. No per-section theme swap, no second accent colour.

## 4. Reference chaining and seeds

The Style Anchor is necessary but not sufficient: text alone drifts across frames. Every call
is also anchored by the pack's own approved establishing frame.

1. Generate the hero — or the first frame that establishes the visual language — and approve
   it before generating the rest.
2. Pass that approved image as the style reference on every later frame call when the tool
   accepts reference images. Keep the text identical to the Style Anchor.
3. Pass the same seed for every frame if the tool supports seeds.
4. Record seed, tool/model name and reference file in `direction_lock.lineage` in the
   manifest. If the tool supports neither references nor seeds, say so in `lineage`; the
   verbatim Style Anchor plus the per-frame pick carries consistency, verified by eye at 50%.

Reference images come from inside this pack. Never use another brand's website screenshots or
third-party art as style references. Licensed client mood references, if supplied, are listed
in the pack plan with source and licence.

## 5. Relationship to design.md and code

- `visual-pack.json` plus Direction Lock plus Style Anchor are the visual inputs to
  `design.md`; they do not replace it.
- Style Anchor tokens become candidates for the real token table. The visuals pass never ships
  generated frames as page images.
- Ratified choices go into the `Decision | Rationale | Date` ledger; later feedback or audits
  treat them as owned decisions unless they break accessibility, usability or performance.

## 6. Do not import from external style packs

- Keyword → style/palette/font lookup tables ("fintech → navy and Inter", "minimalist → white
  and Inter"). The Direction Lock is derived from the brief's world, not from a corpus.
- Fixed font pairings or "theme paradigm" menus; naming type roles is enough.
- AIDA or mandatory hero → proof → pricing section orders. Sections come from the page's own
  jobs.
- "Brand personality → style" mappings, 19-dial mobile calibration, or confidence scores with
  no measured basis. Six dials is the ceiling (see `references/02-prompting-and-consistency.md`).
