# Section Pack Plan — [Project]

> Plan before prompting. This plan becomes `visual-pack.json` (schema:
> `assets/templates/visual-pack.example.json`). Validate with
> `python3 scripts/visual_pack.py --manifest visual-pack.json --out review/`.

## 1. Pack summary

- **Frame count rule:** [N sections → N frames; e.g. landing page → 6]
- **Medium:** [image generation | static HTML/CSS | mixed]
- **Minimalist brief?** [no → rules 6–7 apply | yes → `"minimalist": true` skips only rules 6–7]
- **Establishing frame:** [id]
- **Frame sizes:** [hero 21:9 2560×1080 · content 16:10 1600×1000 · closing 16:10]
- **Dials:** variance [8] · density [4] · art direction [8] · image priority [8] · spacing [7] ·
  layout variation [8]

## 2. Frame plan

Fill one row per section. Menus and thresholds: `references/01-section-pack-and-variety.md`.

| # | id | label | job | anchor | background_mode | cta | scale | grid_break | second_read | aspect / size | status | source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 00 | `00-hero` | Hero | hook | oversized-inline-type | paper-solid | filled-plus-text-link | giant | no | — | 21:9 / 2560×1080 | planned | image |
| 01 | `01-...` | | | | | | | | | 16:10 / 1600×1000 | planned | image |
| 02 | `02-...` | | | | | | | | | 16:10 / 1600×1000 | planned | image |
| 03 | `03-...` | | | | | | | | | 16:10 / 1600×1000 | planned | image |
| 04 | `04-...` | | | | | | | | | 16:10 / 1600×1000 | planned | image |
| 05 | `05-...` | | | | | | | | | 16:10 / 1600×1000 | planned | image |

## 3. CONTENT blocks (what the frame is allowed to say)

| id | Headline | Supporting line | CTA | Nav / labels | Placeholder? |
| --- | --- | --- | --- | --- | --- |
| `00-hero` | "[exact headline]" | "[exact line]" | "[label]" | ["Work", "Editions", ...] | no / SAMPLE |

Rules: quote strings exactly; ≤10-word headline, ≤20-word supporting line, ≤5-word CTA, ≤4 nav
labels. No invented metrics, logos, testimonials or dates. If copy is missing, mark the row
`SAMPLE` and keep it short.

## 4. Composition Variety Check tally (plan)

- Longest anchor run: [n] (cap 2) → pass / fail
- Longest background-mode run: [n] (cap 3) → pass / fail
- Distinct anchors: [n] (min 3) → pass / fail
- Layout families (anchor + bg): [n] (min 4 for 8+ frames) → pass / fail
- Full-bleed or oversized quiet frame: [id(s)] (min 1 unless minimalist) → pass / fail
- Mini / dense-small frame: [id(s)] (min 1 unless minimalist) → pass / fail
- Intentional grid break: [id(s)] (min 1) → pass / fail
- CTA treatments: [n] distinct (min 2 for 4+ frames); filled primary ≤1 per frame → pass / fail
- Hero reflex split (hero split + next frame split): [yes/no] → pass / fail

**Exceptions** (each needs rule key, frames and reason; copy into manifest `exceptions`):

| Rule key | Frames | Reason |
| --- | --- | --- |
| [none] | | |

## 5. Render log and regeneration queue

| id | Attempts | Failing check | Action (`regenerate` / `static_frame` / `cut`) | New status |
| --- | --- | --- | --- | --- |
| | | | | |
