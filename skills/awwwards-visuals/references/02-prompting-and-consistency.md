# Prompting and Consistency

## Contents

- 1. Prompt anatomy (nine parts)
- 2. Dials (six maximum, 1–10)
- 3. Style Anchor and reference chaining in practice
- 4. Content honesty inside prompts
- 5. Negative line and banned/allowed table
- 6. Consistency failure modes and repairs
- 7. Sequential generation protocol
- 8. Do not import

## 1. Prompt anatomy (nine parts)

Assemble every section prompt from these parts, in this order. Parts 1–4 are identical for every
frame; part 5 changes per frame; parts 6–9 restate the contract. Copy-paste scaffold:
`assets/templates/section-prompt.md`.

| # | Part | Content | Changes per frame? |
| --- | --- | --- | --- |
| 1 | Role | Art director producing an implementation-ready comp, not mood art | no |
| 2 | Hard output rule | "Section X of N", one horizontal frame, aspect + size, no board/collage/device | index and frame spec only |
| 3 | Direction Lock + Style Anchor | Pasted verbatim from `assets/templates/direction-lock.md` | no |
| 4 | Dials | Six numeric knobs with values justified by the brief | no |
| 5 | Frame pick | Anchor, background mode, CTA treatment, scale, grid break, second-read moment | yes |
| 6 | Content block | Exact strings to render (headline, subline, CTA, nav labels) and what stays empty | yes |
| 7 | Craft rules | One focal point, type hierarchy, spacing, contrast, no extra elements | no |
| 8 | Negative line | Banned items paragraph (see §5) | no |
| 9 | Output + save spec | Aspect, pixel size, file id/path, label, next step | yes |

## 2. Dials (six maximum, 1–10)

| Dial | 1 means | 10 means | Useful default |
| --- | --- | --- | --- |
| Design variance | rigid, symmetrical | asymmetric, off-grid | 8 |
| Visual density | one element per view | packed editorial | 4 |
| Art direction | functional wireframe | fully authored world | 8 |
| Image priority | type-only frame | imagery carries the frame | 8 |
| Spacing generosity | compressed | gallery-scale negative space | 7 |
| Layout variation | same structure everywhere | every frame distinct | 8 |

The brief overrides defaults: if the client asks for a dense catalogue or a deliberately quiet
minimal site, change the dial and say why in the pack plan. Do not add a seventh dial.

## 3. Style Anchor and reference chaining in practice

```text
STYLE ANCHOR (identical in every prompt — do not paraphrase)
[Paste the filled block from direction-lock.md]

CONTINUITY
Frame 00-hero (attached as the style reference) defines palette, type, material and light.
Keep those invariants. Change only the composition anchor, background mode, CTA treatment and
copy listed under FRAME PICK.
Seed: [seed value if the tool supports it; otherwise write "tool has no seed support"]
```

- Generate the establishing frame (usually the hero) first. Inspect and approve it before
  running the rest of the pack.
- Attach the approved establishing frame as the style reference on every later call.
- Pass the same seed on every call when the tool supports seeds.
- If references or seeds are unsupported, record that in `direction_lock.lineage` and rely on
  the verbatim block, then verify continuity by eye at 50%.
- Result filenames and the contact sheet are produced from manifest paths; keep `file` values
  relative to the manifest directory.

## 4. Content honesty inside prompts

- Render only the words in the content block; quote every string exactly.
- If the user supplied no copy, write short placeholder lines in the Direction Lock voice and
  mark them `"placeholder": true` in the plan. The pack is a comp, not final copy.
- Never place invented metrics, testimonials, customer logos, award badges, dates, prices or
  real project names in a prompt. Neutral stand-ins ("Edition 01", "Studio A") are allowed only
  when the plan labels them as sample.
- Keep content blocks short: headline (≤ 10 words), one supporting line (≤ 20 words), one CTA
  label (≤ 5 words), up to 4 short nav/footer labels. Text quantity is the main cause of
  illegible frames.
- If the brief's real copy is long, quote a shortened display fragment in the comp and note
  the full copy belongs in the build; do not let the model invent the rest.

## 5. Negative line and banned/allowed table

End every prompt with the negative line, adding the pack's own "must never include" items:

```text
NEGATIVE: no device frames, no browser chrome, no screenshots or logos from the real world, no
collage or multi-section board, no extra text beyond the CONTENT block, no purple-blue or
rainbow mesh gradients, no neon glow, no glassmorphism panels, no floating 3D blobs, no
stock-photo people, no lorem ipsum, no fake dashboards, counters or testimonials, no cards
inside cards, no spurious icons.
```

| Banned by default | Allowed when the Direction Lock gives a reason |
| --- | --- |
| Purple→blue gradients, pink→orange AI gradients, rainbow mesh blobs | Low-chroma, palette-matched tonal gradients |
| Glowing edges, neon halos, gradient headline text as the "premium" shortcut | Single-hue atmospheric grade behind imagery; soft vignette |
| Unmotivated glassmorphism cards | Noise-textured gradient or editorial colour wash |
| Stock people, handshake photos, tiny meaningless thumbnails | Art-directed object/place photography with a stated crop and grade |
| Fake brands (Acme, Nexus, Flowbit, Quantumly, NovaCore) and AI verbs ("unleash", "elevate", "revolutionize", "next-gen", "seamless", "powerful solution", "transformative platform") | Specific product nouns and verbs taken from the brief |
| Fake proof: "99% satisfaction", "$10 saved", "×10", "trusted by thousands", invented logo rows, fake dashboards, runtime badges, "00 orchestration layer" labels | One honest proof element if the brief supplies real evidence; otherwise omit the proof section |
| Cards inside cards, identical three-card feature rows, the same pill button everywhere | Repeated modules only when their job repeats, with varied anchor/scale from the menu |
| Lorem ipsum and unlabeled placeholder copy | `SAMPLE`-labelled placeholder strings listed in the plan |
| Browser chrome, device bezels, watermarks, captions explaining the image | Nothing — frames are flat screenshots of the page |

Bans are defaults, not absolutes. A gradient, a kinetic strip or a glass surface is valid when
the Direction Lock calls for it and the prompt says why. It is slop when it arrived by default.

## 6. Consistency failure modes and repairs

| Failure | Symptom | Prevention | Repair |
| --- | --- | --- | --- |
| Anchor drift | Frame 3 looks like another website | Hero reference + verbatim Style Anchor | Regenerate the frame fresh with the same block |
| Palette drift | A new blue or green appears | Palette roles + shares in prompt; negative line | Regenerate; never recolour in code |
| Type drift | Third typeface or mono sneaks in | Type roles named; "no extra fonts" in negative line | Regenerate with explicit type roles |
| Copy drift | Invented headline, misspelled or gibberish words | Quote exact strings; keep strings short | Regenerate with fewer, shorter strings |
| Crammed frame | Too many cards, pills or paragraphs | Density signature + "at most three text groups" | Regenerate with fewer elements |
| Mood board collapse | One image with several screens | Hard output rule + "Section X of N" | Generate frames one call at a time |
| Device mockup | Phone or laptop bezel around the design | Negative line: "flat screenshot, no device" | Regenerate |
| Generic default | Two-column split, purple accent, glass card | Dial values + negative line + Variety Check | Rewrite frame pick and regenerate |
| Size dishonesty | Claimed 16:10 but tool returned square | Record actual size in manifest; request supported sizes | Regenerate at a supported horizontal size or declare the actual aspect |

## 7. Sequential generation protocol

1. Fill Direction Lock + Style Anchor; write `section-pack-plan.md` and `visual-pack.json`.
2. Run the variety check on the plan (`python3 scripts/visual_pack.py --manifest ...`). Fix
   fails before spending generations.
3. Generate the establishing frame first; re-open and approve it.
4. For each remaining frame in order: assemble prompt from the template, attach the
   establishing frame as reference, generate, save to the manifest path, label
   `Section X of N: <label>`.
5. Re-open every saved file at full size and on the 50% legibility sheet. Set status
   `approved` or `regenerate`.
6. Regenerate failed frames fresh per `references/03-review-regenerate-and-image-to-code.md`.
7. Re-run the variety check and duplicate detection when all frames are saved:
   `python3 scripts/visual_pack.py --manifest visual-pack.json --out review/ --check-duplicates`.

## 8. Do not import

- Keyword → style mappings, fixed font pairings, "art direction 8 because premium" without a
  brief reason.
- Eight "theme modes", nineteen mobile dials, or duplicate dial lists repeated across files.
- Long adjective chains ("premium, art-directed, readable, structured") in prompts; every
  sentence must change what gets drawn.
