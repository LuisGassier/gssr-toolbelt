# Persistent System and Computed Tokens (v1.2)

## Contents

- 1. Three layers, one source of truth
- 2. Contrast is computed, never claimed
- 3. Workflow
- 4. Token manifest schema (flat, DTCG-inspired — not full DTCG)
- 5. Using `scripts/tokens_preview.py`
- 6. CSS consumption check (`--css`)
- 7. Ratified decisions, page overrides and audits
- 8. Components consume tokens
- 9. Pitfalls
- 10. Files in this kit

`design.md` locks the world before code; this guide adds the layer that keeps that world alive
across sessions: a persisted `system.md` with a decision ledger and page overrides, plus a
machine `tokens.json` that compiles to `tokens.css`, a zero-JS `preview.html` and a
`tokens-report.json` where every contrast claim is **computed**. Distilled from the 2026
research review of `interface-design` (decision memory, "what is NOT slop" exemptions),
`ui-ux-pro-max-skill` (MASTER + page precedence, token export, computed preview) and
`jakubkrehel/skills` (measured-not-estimated discipline), rewritten for this suite.

Paths in this reference are relative to the skill root (`skills/awwwards-taste/`).

## 1. Three layers, one source of truth

| Layer | Artifact | Job | Edit rule |
| --- | --- | --- | --- |
| **World contract** | `design.md` (`assets/templates/design-md.md`) | World, chrome table, act/scroll map, copy, a11y, budgets — written before production code | Revise deliberately when the direction changes; then propagate |
| **Persistent system** | `system.md` (`assets/templates/system.md`) — or `design-system/<slug>/MASTER.md` + `pages/<page>.md` | Ratified decisions, patterns/components, exemptions, computed token summary, page deviations | Update only via explicit decisions; never silently overwrite; deviations live only in `pages/<page>.md` |
| **Computed tokens** | `tokens.json` → `tokens.css`, `preview.html`, `tokens-report.json` | Single machine manifest; generated artifacts are derived output | Edit `tokens.json` only, then regenerate; never hand-edit generated files |

- `design.md` is the pitch and blueprint; `system.md` is the memory. A choice that was not
  written into the ledger or exemptions does not exist for a later session or an audit.
- `pages/<page>.md` holds **only deviations** from `system.md` and opens with a precedence
  header ("check this file first; only deviations are here; everything else refers to
  `system.md`"). Never fork the master per page; promote a deviation repeated on 2+ pages.
- Precedence when instructions collide: accessibility/usability/performance floor → page
  override (that page only) → `system.md` → `design.md` → existing code. If `system.md` would
  change the world, revise `design.md` first.

## 2. Contrast is computed, never claimed

- **Rule:** no ratio, "AA/AAA compliant" or "high contrast" statement goes into a spec, preview,
  handoff or review unless it came from a computed check — `scripts/tokens_preview.py` for token
  pairs, or a rendered-page audit for composites. No contrast pairs declared ⇒ the preview says
  "no contrast computed" and makes no claim.
- **Formula:** WCAG 2.x relative luminance on resolved opaque sRGB hex values. Defaults:
  normal text AA **4.5:1** (AAA 7.0:1); `large: true` (≥24px regular or ≥18.66px bold) AA
  **3.0:1** (AAA 4.5:1). Non-text UI boundaries (focus ring, control edge) use an explicit
  `min` such as `3.0`.
- **`pass` vs `level`:** `required` is `min`, else 4.5 or 3.0 (large). `pass` compares the
  unrounded ratio to `required`; `level` is the WCAG text tier for the declared size
  (`AAA`/`AA`/`Fail`), independent of a custom `min`. So `min: 6.0` with ratio 5.5 reports
  `pass: false, level: "AA"`, and a 5.57:1 focus ring with `min: 3.0` reports
  `pass: true, level: "AA"`.
- **Limits:** only opaque colors are evaluated. `#RGB`/`#RGBA`/`#RRGGBB`/`#RRGGBBAA` tokens are
  valid in the palette and CSS, but a contrast pair using an alpha color is an error (flatten
  it or use an opaque token). Gradients, opacity, blend modes, backdrop blur and text over
  images/media are **not** evaluated by the manifest tool — verify those on the rendered page.

## 3. Workflow

1. Lock the direction and write `design.md`; run its cold-read test (`references/11-design-md-first-and-live-teardown.md`).
2. Write `tokens.json` from the world. `assets/templates/tokens.example.json` shows the schema
   and a realistic passing manifest; it is a format example, not a palette to copy blindly.
   Include colors (+aliases), typography roles, spacing, radii, motion, and a `contrast_pairs`
   entry for **every** foreground/background pair components actually render — including hover,
   inverse bands, disabled text and focus-ring-on-field boundaries.
3. Run `scripts/tokens_preview.py --tokens tokens.json --out <dir>` and fix errors/contrast
   failures until it exits 0. Open `preview.html` with JavaScript disabled: swatches, type
   roles, component specimens, contrast table, selection/focus styles. Re-run after edits.
4. Consume `tokens.css` once; write component CSS against `var(--color-*)`, `var(--type-*)`,
   `var(--space-*)`, `var(--radius-*)`, `var(--motion-*)` — never ad-hoc hex (§8).
5. Create `system.md` from `assets/templates/system.md`. Fill Direction, copy the computed
   contrast rows from `tokens-report.json` (never retype ratios from memory), list patterns,
   record the first decisions. Add `pages/<page>.md` only when a page deviates.
6. Build. Whenever consuming CSS changes, run the CLI again with `--css <file>` (§6).
7. Ratify deliberate, unusual choices in the ledger and "What is NOT slop" list while the
   reasoning is fresh; do not rely on a later session guessing intent.
8. **On change:** edit `tokens.json` → regenerate → inspect `preview.html` → `--css` check →
   update `system.md` summary + ledger → bump version/date. Direction shift: edit `design.md`
   first, then mark superseded decisions (never delete history).
9. **On audit:** read `design.md` → `system.md` → `pages/<page>.md` before writing findings;
   treat ratified decisions as owned, not generic slop (§7) — except accessibility, usability
   and performance failures, which are always findings.

## 4. Token manifest schema (flat, DTCG-inspired — not full DTCG)

```json
{
  "$schema": "awwwards-tokens/v1",
  "version": "1.0.0",
  "name": "Project — System", "world": "…world sentence…", "updated": "2026-12-17",
  "color": {
    "paper": "#F3EBDD",
    "paper-2": "#E9DFCC",
    "surface": "{color.paper-2}",
    "ink": { "$value": "#1E1915", "$description": "body ink" },
    "danger": "#9B2C1F",
    "error": { "$ref": "color.danger" },
    "highlight": "#E0B23C",
    "dark": "#1B1714"
  },
  "typography": {
    "body": {
      "family": "\"Source Serif 4\", Georgia, serif", "size": "1.0625rem",
      "weight": 400, "lineHeight": 1.55, "letterSpacing": "0",
      "role": "Programme notes.", "sample": "Every ticket is set on warm stock."
    }
  },
  "spacing": { "md": "1rem" },
  "radii": { "md": "6px" },
  "motion": { "duration-fast": "120ms", "ease-out": "cubic-bezier(0.22, 1, 0.36, 1)" },
  "contrast_pairs": [
    { "fg": "color.ink", "bg": "color.paper", "label": "Body ink on paper" },
    { "fg": "color.highlight", "bg": "color.dark", "large": true }
  ]
}
```

| Rule | Behaviour |
| --- | --- |
| Top level | Metadata `$schema`, `version`, `name`, `world`, `description`, `notes`, `updated`; sections `color` (required, non-empty), `typography`, `spacing`, `radii`, `motion`, `contrast_pairs` (all optional; missing ones warn). Unknown key = error |
| Names | Lower kebab-case (`2xs`, `paper-2`, `duration-fast`). Duplicate JSON keys are flagged (last value kept so artifacts can still be generated) |
| Colors | Hex only: `#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`; expanded uppercase. Malformed hex = error |
| References | String alias `"{color.paper-2}"` or object `{"$ref": "color.paper-2"}`; embedded `{spacing.md}` inside CSS strings is interpolated; `$value` wraps a scalar (optional `$description`/`$type`). Missing refs and cycles = error; color aliases must target `color.*` |
| Typography roles | Required `family`, `size`; optional `weight` (1–1000 or keyword), `lineHeight` (number or CSS length), `letterSpacing` (0 or CSS length string), `textTransform` (`none`/`uppercase`/`lowercase`/`capitalize`/`full-width`/`full-size-kana`); metadata `role`, `usage`, `note`, `sample`. Unknown fields = error. Role aliases `{"$ref": "typography.body"}` or `"{typography.body}"` allowed |
| `contrast_pairs` | Keys `fg`, `bg`, `label?`, `min?`, `large?`. `fg`/`bg` accept `color.ink`, `ink`, `{color.ink}`, `--color-ink`. `min` > 0 and ≤ 21; `large` boolean (default false). Unknown keys / missing fields / non-object entries = error on that entry |
| CSS safety | Scalars containing `; { } <`, newlines or control characters are rejected before they reach CSS or inline `<style>` |

**Compiled CSS variable names** (`tokens.css` has a generated header; no contrast data lives in it):

| Section | Variable pattern | Example |
| --- | --- | --- |
| `color` | `--color-<name>` | `--color-ink-soft` |
| `typography` | `--type-<role>-<field>` (`lineHeight` → `line-height`, `letterSpacing` → `letter-spacing`, `textTransform` → `text-transform`) | `--type-body-line-height` |
| `spacing` | `--space-<name>` | `--space-md` |
| `radii` | `--radius-<name>` | `--radius-md` |
| `motion` | `--motion-<name>` | `--motion-duration-fast` |

Direct aliases compile to `var(--…)` (`--color-surface: var(--color-paper-2);`); interpolated
values compile to their resolved literal (`calc({spacing.md} * 2)` → `calc(1rem * 2)`).

## 5. Using `scripts/tokens_preview.py`

Python 3.9+, stdlib only. Run from the skill directory or prefix with the installed path:

```bash
python3 scripts/tokens_preview.py \
  --tokens assets/templates/tokens.example.json \
  --out /tmp/tokens-preview \
  --css path/to/consuming.css
```

| Option | Meaning |
| --- | --- |
| `--tokens PATH` | Required manifest (`tokens.json`) |
| `--out DIR` | Required output directory (created); writes `tokens.css`, `preview.html`, `tokens-report.json` |
| `--css PATH` | Optional: scan a consuming CSS file for `var(--token)` usage (§6) |
| `--no-fail` | Keep exit code 0 after writing artifacts even when errors/failures exist (report still `ok: false`, preview still shows failures) |

**Outputs.**
- `tokens.css` — `:root` variables for every valid token, grouped by section, generated header.
- `preview.html` — zero-JS standalone page with inline tokens, swatches (resolved hex + aliases),
  typography specimens using declared role values, component specimens (buttons with
  hover/focus-visible/active/disabled, CSS-only radio tabs, input help/error states, surface
  card, ticket with stub), a computed contrast table with PASS/FAIL + AAA/AA badges, selection
  and focus-visible styles, and (when `--css` ran) usage results. No CDN, no external requests,
  no web fonts fetched — a declared family renders only if installed locally.
- `tokens-report.json` — `generatedAt` (UTC ISO), `name`, `world`, `tokensFile`, `counts`
  (`color`, `colorAliases`, `typographyRoles`, `spacing`, `radii`, `motion`, `contrastPairs`,
  `cssVariables`), `contrasts[]` (`label`, `fg`, `bg`, `fgHex`, `bgHex`, `ratio`, `required`,
  `large`, `pass`, `level`, optional `error`), `contrastSummary` (`total`, `passed`, `failed`,
  `errors`), `cssUsage`, `errors`, `warnings`, `ok`.

**Exit codes:** `0` valid and all computed pairs pass (and no undefined CSS vars); `1`
validation errors, contrast failures or undefined CSS vars (`--no-fail` forces 0); `2` CLI, IO
or JSON parse error (no artifacts). Errors fail the run; warnings do not. Contrast failures are
listed in both `contrasts` (with `pass: false`) and `errors`; pair evaluation problems appear
as an error entry with `ratio: null` and `pass: false` — never a made-up number.

**Preview palette mapping:** conventional token names get exact role assignments — field:
`paper`/`field`/`bg`/`background`/`surface-light`/`cream`/`canvas` (else lightest); ink:
`ink`/`text`/`fg`/`foreground` (else darkest); surface: `surface`/`paper-2`/`panel`/`card`/
`sheet`; muted: `ink-soft`/`muted`; line: `line`/`rule`/`border`; accent: `accent`/`brand`/
`primary`/`signal`/`highlight` (else most chromatic); on-accent: `accent-ink`/`on-accent` (else
computed highest-contrast token); `accent-deep`/`accent-hover`; `danger`/`error`; `focus`/
`focus-ring` (else best-contrast pick). Spacing/radii/motion preview roles use declared tokens
(`xs`/`sm`/`md`/`lg`/`xl`, `none`/`sm`/`md`/`lg`/`pill`, `duration-fast`/`duration-base`/
`ease-out`) or preview-only fallback scaffolding. Preview chrome is not your brand system; the
specimens are state demonstrations, not production accessibility contracts.

## 6. CSS consumption check (`--css`)

- **Definitions:** generated token variables + custom properties declared locally in the checked
  file (e.g. `--gap: 8px`) + any pasted `:root` copy of `tokens.css`. Comments are stripped
  before scanning; line numbers are preserved for usages.
- **`used`:** every `var(--x)` including `var(--x, fallback)`, unique. **`undefinedUsed`:** used
  names not defined anywhere ⇒ error + exit 1 (with `undefinedUsedDetail` line numbers).
  **`unusedDefined`:** generated token variables not referenced in that file ⇒ warning only.
  **`locallyDefined`:** extra local custom properties beyond generated tokens.
- Run it against the main consuming stylesheet. Unused tokens may simply be consumed in another
  file — treat warnings as a review prompt, not an order to delete tokens. Do not hide missing
  tokens behind literal fallbacks (`var(--color-ink, #111)`); fix the token or regenerate.
- Re-run after renaming/removing tokens; never patch `tokens.css` to mask a rename.

## 7. Ratified decisions, page overrides and audits

- `system.md` records the ledger: `Decision | Rationale | Date | Ratified`. Write concrete
  decisions ("Ticket CTA is a 0px-radius notched stub with offset ink shadow"), why they serve
  the world or avoid the category rut, an ISO date, and ratification (`Yes — [who/review]`,
  `Pending`, `No`). Only `Ratified = Yes` entries earn audit exemption. Superseded rows stay,
  marked superseded.
- **Audits and deslop passes:** read `design.md`, `system.md`, `pages/<page>.md` before writing
  findings. Choices that trace to a ratified decision, a "What is NOT slop" exemption, or a
  valid page override are **owned, not accidental slop** — do not tell the author to
  genericise them. Exemptions **never** cover accessibility, usability or performance failures
  (contrast, focus visibility, keyboard/AT access, target size, overflow, layout shift, budget
  breach): fix those and amend the record. Tie-breaker: if unsure whether something is a tell
  or a decision, treat it as a decision and ask. Record exemptions while the reasoning is fresh;
  retroactively ratifying every random choice ("ledger laundering") hollows out the audit.
- If the ledger quotes a contrast ratio that has no matching computed row in
  `tokens-report.json` and no measured evidence in the audit, verify it with the tool or the
  rendered page instead of repeating the claim.

## 8. Components consume tokens

```css
.ticket-cta {
  min-height: 44px;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-none);
  background: var(--color-accent);
  color: var(--color-accent-ink);
  font-family: var(--type-label-family);
  font-size: var(--type-label-size);
  font-weight: var(--type-label-weight);
  letter-spacing: var(--type-label-letter-spacing);
  text-transform: var(--type-label-text-transform);
}
@media (prefers-reduced-motion: no-preference) {
  .ticket-cta { transition: background-color var(--motion-duration-fast) var(--motion-ease-out); }
}
```

- No ad-hoc hex/rgb/hsl/oklch values in component CSS; theme switches override semantic tokens,
  not components. Use component-level tokens only for repeated component-specific roles.
- Theme browser surfaces from tokens: `::selection`, `caret-color`, scrollbars, focus ring
  (`:focus-visible` with the focus token and offset), hover styles inside
  `@media (hover: hover)`.
- Motion uses `--motion-*` tokens; reduced-motion substitution is designed, not omitted. Keep
  `transition` behind `prefers-reduced-motion: no-preference` or override it in `reduce`.
- Full component-side rules, API→token mapping, states table and checklist:
  `../awwwards-components/references/12-design-system-artifacts-and-token-consumption.md`
  (suite path `skills/awwwards-components/references/12-design-system-artifacts-and-token-consumption.md`).

## 9. Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| **Token soup** | Dozens of near-duplicate colors/sizes/radii; no component uses most of them | Start from real component roles; one accent family, one radius system; prune with `--css`; a token nobody consumes is a liability |
| **Duplicate aliases** | `surface` and `paper-2` used interchangeably; alias chains nobody can read | Base + one semantic alias; alias via `{color.x}` / `$ref`, never copied hex; do not invent a second name for the same role |
| **DTCG mismatch** | Expecting nested DTCG groups, themes, `$extensions` or composite typography types | This is a flat DTCG-inspired schema; `$value`/`$type`/`$description` work on scalar token objects, `$ref` is our extension. Do not claim DTCG compliance; adapt at the boundary when importing from design tools |
| **Generated drift** | Someone edits `tokens.css`, `preview.html` or `tokens-report.json`; system.md quotes stale ratios | Edit `tokens.json` + regenerate; re-copy report rows; `--css` catches renamed variables still referenced by components |
| **Claimed contrast** | "AA contrast" in docs with no computed row; alpha/gradient composites assumed safe | Add `contrast_pairs`, run the tool, verify composites on the rendered page; never report an uncomputed ratio |
| **Silent overwrite / forks** | A regeneration wipes `system.md`; each page has its own master copy | No-clobber writes; deviations only in `pages/<page>.md`; promote repeated deviations |
| **Loophole exemptions** | Unratified or vague choices ("bold design") used to deflect findings | Exemption must trace to a ratified ledger row with rationale/date; a11y/usability/performance never exempt |
| **`--no-fail` in acceptance** | CI passes while preview shows FAIL | Use only for exploration; a handoff/acceptance run must exit 0 |
| **Fallback literals** | `var(--color-ink, #111)` hides a missing or renamed token | Fix the token name or regenerate; never hide undefined vars behind literal fallbacks |
| **Preview ≠ design** | Heuristic preview palette/fonts mistaken for the brand system | Preview chrome is a diagnostic; declared font families render only when installed locally |

## 10. Files in this kit

- `scripts/tokens_preview.py` — stdlib compiler, validator, contrast calculator, preview generator.
- `assets/templates/tokens.example.json` — runnable example manifest (10/10 computed pairs pass).
- `assets/templates/system.md` — persistent system template (Direction, Tokens, Patterns, ledger, overrides, exemptions, update protocol).
- `assets/templates/design-md.md` — world/build contract written before code.
- `references/11-design-md-first-and-live-teardown.md` — design.md protocol and live teardown.
- `references/12-visual-lock-and-section-variety.md` — Style Anchor, composition variety, decision ledger.
- `../awwwards-components/references/12-design-system-artifacts-and-token-consumption.md` — component consumption guide.
