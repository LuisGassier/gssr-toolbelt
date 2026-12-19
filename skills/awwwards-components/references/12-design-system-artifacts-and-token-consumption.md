# Design System Artifacts and Token Consumption — Component Side (v1.2)

## Contents

- 1. What each component owes the system
- 2. Consuming tokens with CSS variables
- 3. Small API → token roles
- 4. States table (every component fills the relevant rows)
- 5. Computed contrast and preview expectations
- 6. Document the component in `system.md`
- 7. Token manifest quick reference (self-contained)
- 8. Validation checklist (component delivery)
- 9. Pitfalls

A bespoke component is only *in the system* when it consumes the project's semantic tokens,
declares its states, and is recorded in the persistent design system (`system.md`). This is
the component-side companion to the `awwwards-taste` persistent-system + computed-tokens
workflow; it is self-contained when that skill is unavailable. Paths are relative to this
skill root (`skills/awwwards-components/`); the suite sibling is `../awwwards-taste/` and the
token example is copied at `assets/templates/tokens.example.json`.

## 1. What each component owes the system

1. **Semantic token consumption** — colors, type roles, spacing, radii and motion come from
   `tokens.css` variables (or the same tokens mapped into Tailwind/theme variables). No ad-hoc
   hex/rgb/hsl/oklch and no invented durations/easings when a token exists.
2. **A small typed API mapped to token roles** — `variant`/`size`/`state` props select token
   roles; they never carry raw colors or magic sizes.
3. **Complete states** — idle, hover (hover-capable media only), focus-visible, active,
   selected/current where relevant, disabled, loading, error/success where relevant, plus a
   designed reduced-motion substitution and touch/keyboard paths.
4. **A record** — a full component spec (`assets/templates/component-spec.md`), a row in
   `system.md` once reused 2+ times or ratified as a system object, and a ledger entry for any
   deliberate, unusual choice later audits must not strip.

## 2. Consuming tokens with CSS variables

`tokens.css` is generated from `tokens.json`; import it once (or inline the variables in the
theme layer). Component CSS references variables only.

| Token group | CSS variable pattern | Component use |
| --- | --- | --- |
| `color` | `--color-<name>` (`--color-ink`, `--color-accent-ink`) | surfaces, text, borders, accents, status, focus ring |
| `typography` | `--type-<role>-<field>` (`family`, `size`, `weight`, `line-height`, `letter-spacing`, `text-transform`) | headings, body, labels, captions — use a role, not loose font sizes |
| `spacing` | `--space-<name>` (`--space-xs`, `--space-md`) | padding, gaps; use the scale, not arbitrary px |
| `radii` | `--radius-<name>` (`--radius-none`, `--radius-md`, `--radius-pill`) | one radius system; component variants follow the world's shape language |
| `motion` | `--motion-<name>` (`--motion-duration-fast`, `--motion-ease-out`) | transitions and press feedback |

```css
.station-tab {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: var(--color-surface);
  color: var(--color-ink);
  font-family: var(--type-label-family);
  font-size: var(--type-label-size);
  font-weight: var(--type-label-weight);
  letter-spacing: var(--type-label-letter-spacing);
  text-transform: var(--type-label-text-transform);
}
.station-tab[aria-selected="true"] {
  background: var(--color-paper);
  border-bottom-color: var(--color-paper);
  color: var(--color-ink);
}
.station-tab:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.station-tab:disabled { border-style: dashed; color: var(--color-ink-soft); cursor: not-allowed; }
@media (hover: hover) and (pointer: fine) {
  .station-tab:not(:disabled):hover { background: var(--color-paper); }
}
@media (prefers-reduced-motion: no-preference) {
  .station-tab {
    transition:
      background-color var(--motion-duration-fast) var(--motion-ease-out),
      border-color var(--motion-duration-fast) var(--motion-ease-out);
  }
}
```

Rules:
- **No literals:** `#hex`, `rgb()`, `hsl()`, named brand colors, `13px`, `transition: all`,
  one-off `180ms`/`ease` are tells that the component left the system. Derived values built
  from tokens (e.g. `color-mix(in oklch, var(--color-ink) 14%, transparent)`) are acceptable
  when the base is a token.
- Theme/browser surfaces are token-driven too: `::selection` (`--color-accent` /
  `--color-accent-ink`), `caret-color`, scrollbar colors, `accent-color` for checkboxes and
  the `:focus-visible` outline (`--color-focus`). Use offsets so the ring stays legible on
  accent fills and inverse bands.
- Theme switches (`data-theme`, `.theme-night`) override semantic token variables, never
  component internals. If a component needs its own token, define it once at the theme layer
  from existing tokens and document it in `system.md`.
- React/Tailwind: either use `var(--color-*)` directly or map the variables once in `@theme`
  / theme config; do not keep a second copy of the hex values in a JS object.

## 3. Small API → token roles

| Prop / variant | Token roles / CSS variables | Notes |
| --- | --- | --- |
| `variant="primary"` | bg `--color-accent`, text `--color-accent-ink`, hover `--color-accent-deep` | one filled primary per view; a pair must exist for every bg/text combo rendered |
| `variant="secondary"` | bg transparent or `--color-field`, text `--color-ink`, border `--color-ink` or `--color-line` | visually secondary: outline/ghost, not a second loud fill |
| `variant="ghost"` / link | text `--color-accent` or `--color-ink`, underline offset | still a 44px target; focus-visible ring |
| `variant="ticket"` / world CTA | `--color-accent`, `--color-accent-ink`, `--radius-none`, `--type-label-*` | only with a world-object reason; not a second button style for every section |
| `size="sm" \| "md" \| "lg"` | spacing scale + min target size | never shrink primary chrome below 44px tall; 24×24 CSS px is the WCAG 2.2 floor for small controls |
| `tone="light" \| "dark"` | light roles (`--color-ink`, `--color-paper`) or dark roles (`--color-on-dark`, `--color-dark`) as alias groups | only declare tones the world actually uses; add their pairs to `contrast_pairs` |
| `state` (internal/ARIA-driven) | disabled = `--color-ink-soft` / dashed `--color-line`; error = `--color-danger`; focus = `--color-focus` | state is expressed by attributes (`disabled`, `aria-invalid`, `aria-selected`), not a free-form `color` prop |
| `className`, `ref`, rest props | no token of their own | layout integration only; no dead props, no `any`, no boolean explosion |

Keep API options to real visual/behavioural differences; everything else is a slot/children.
For non-React stacks the same mapping lives in the agnostic spec + vanilla recipe.

## 4. States table (every component fills the relevant rows)

| State | Visual / behavior | Must consume | Contract |
| --- | --- | --- | --- |
| Idle | default look reads as a world object, not a library default | role tokens | works before JS / without hover |
| Hover | subtle surface/border/ink shift; pointer only | tokens, not brightness filters on the whole control | wrap in `@media (hover: hover) and (pointer: fine)`; never the only affordance |
| Focus-visible | unmistakable ring + offset; separate from hover | `--color-focus` outline, offset | keyboard reachable; visible on every surface/media; focus not obscured by sticky chrome |
| Active / pressed | small transform (`translateY(1px)` or declared press scale) + active color | `--motion-*`, `--color-accent-deep` | not on `:disabled`; reduced-motion path removes travel |
| Selected / current | shape/border/position + color, not color alone | selected surface/ink tokens | `aria-selected` / `aria-current` / `aria-pressed`; roving tabindex or native radios |
| Disabled | still legible; token colors, dashed border or muted surface instead of blanket opacity | muted/line tokens | `disabled` native attribute; explained if non-obvious; never low-contrast invisible text |
| Loading / submitting | busy indicator + stable layout | motion tokens; reduced-motion static state | `aria-busy`, status text; never depends on `transitionend` for correctness |
| Error | border + message + icon/text, not red alone | `--color-danger`, ink tokens | `aria-invalid`, `aria-describedby`, error explains recovery; pair in `contrast_pairs` |
| Success | confirmation text/icon + token colors | success/accent tokens | `role="status"`/live region; demo copy labelled if sample |
| Reduced motion | explicit substitution (instant opacity/position or static state) | `prefers-reduced-motion` media | nothing important is motion-only; loops pause/clean up |
| Touch | ≥44px target for chrome/primary actions (24×24 CSS px minimum) | spacing tokens | spacing between hit areas; no hover-only controls; works at 390px |

## 5. Computed contrast and preview expectations

- **Never claim contrast; compute it.** Add every foreground/background pairing the component
  actually renders — idle, hover, selected, disabled text, error, inverse bands, focus ring on
  its field — to `tokens.json` → `contrast_pairs` (`fg`, `bg`, `label?`, `min?`, `large?`).
  Defaults: 4.5:1 normal, 3.0:1 when `large: true`; explicit `min` for non-text UI (e.g. 3.0
  for a focus ring). `pass` compares the computed ratio to `required`; `level` is the WCAG
  text tier (AAA/AA/Below AA).
- Alpha tokens (`#RRGGBBAA`) are valid in the palette but **cannot be evaluated** in contrast
  pairs (error) — flatten to an opaque token or measure the rendered composite. Gradients,
  blur, blend modes and text over media are outside the manifest check; verify them on the
  rendered page.
- Run the compiler (sibling skill, or prefix with your install path):

```bash
python3 ../awwwards-taste/scripts/tokens_preview.py \
  --tokens assets/templates/tokens.example.json \
  --out /tmp/tokens-preview \
  --css path/to/component-or-app.css
# in this repo: skills/awwwards-taste/scripts/tokens_preview.py
```

- Acceptance: exit 0, `tokens-report.json` `ok: true`, and no failed/errored pairs touching
  this component. Copy ratios into specs/PR notes only from the report. `--no-fail` is for
  exploration, never handoff.
- Open `preview.html` (zero JS, no CDN, no web fonts fetched) and compare your component's
  button, tab, input help/error, card and ticket states against the specimens. The preview
  badges are computed, but the preview is not a full accessibility audit — test keyboard,
  screen reader and rendered states separately.
- Motion: preview specimens consume `--motion-duration-fast` / `--motion-ease-out`; your
  component should use the same family of tokens and keep transitions behind
  `prefers-reduced-motion: no-preference` (or override them in `reduce`).

## 6. Document the component in `system.md`

Add a row to the **Patterns & components** table once the component is reused 2+ times or
ratified as a system object; keep the full spec in `assets/templates/component-spec.md`.

| Component | World object / one idea | API, variants | Consumes tokens | States + a11y / motion contract | Record |
| --- | --- | --- | --- | --- | --- |
| Station tabs | Card-file tabs that lift out of the panel border | `items`, `defaultValue`, `onValueChange` | `--color-surface`, `--color-paper`, `--color-line`, `--color-focus`, `--type-label-*`, `--space-*`, `--radius-sm`, `--motion-duration-fast` | radio/roving-tabindex keyboard map, `aria-selected`, 44px targets, reduced-motion cut | spec path |

- **Ledger** (`Decision | Rationale | Date | Ratified`): record unusual, deliberate choices
  (e.g. "tabs lift with a 2px paper edge instead of an underline" — rationale: world object;
  date ISO; ratified `Yes — review`). Only `Ratified = Yes` rows are exempt from later
  "generic" findings, and never for accessibility/usability/performance failures.
- **"What is NOT slop"** in `system.md`: list the protected world choices in plain words so an
  audit does not erase them. Anything undocumented is fair game for a reviewer.
- **Never silently overwrite** an existing `system.md` or `pages/<page>.md`; append/modify
  through explicit decisions and bump the version/date. Page-specific variants go in
  `pages/<page>.md` as deviations only.

## 7. Token manifest quick reference (self-contained)

The manifest is flat and DTCG-inspired (`$schema: "awwwards-tokens/v1"`); full runnable
example: `assets/templates/tokens.example.json` (identical copy of the taste template).

```json
{
  "$schema": "awwwards-tokens/v1",
  "color": { "paper": "#F3EBDD", "paper-2": "#E9DFCC", "surface": "{color.paper-2}",
             "ink": "#1E1915", "accent": "#B5351F", "accent-ink": "#FFF7EC",
             "danger": "#9B2C1F", "error": { "$ref": "color.danger" }, "focus": "#25618F" },
  "typography": { "label": { "family": "\"Archivo\", Arial, sans-serif", "size": "0.8125rem",
                             "weight": 700, "lineHeight": 1.2, "letterSpacing": "0.08em",
                             "textTransform": "uppercase", "sample": "Admit one · Row F" } },
  "spacing": { "xs": "0.5rem", "md": "1rem" },
  "radii": { "none": "0px", "sm": "2px", "md": "6px" },
  "motion": { "duration-fast": "120ms", "ease-out": "cubic-bezier(0.22, 1, 0.36, 1)" },
  "contrast_pairs": [
    { "fg": "color.ink", "bg": "color.paper", "label": "Body ink on paper" },
    { "fg": "color.accent-ink", "bg": "color.accent", "label": "Label on accent" },
    { "fg": "color.focus", "bg": "color.paper", "label": "Focus ring on paper", "min": 3.0 }
  ]
}
```

- **Colors:** hex only (`#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`, expanded uppercase); aliases
  as `"{color.name}"` or `{ "$ref": "color.name" }`; `{ "$value": "#…", "$description": "…" }`
  also accepted. Color aliases must target `color.*`; missing refs/cycles/malformed hex are
  errors.
- **Typography role:** required `family`, `size`; optional `weight` (1–1000 or keyword),
  `lineHeight`, `letterSpacing`, `textTransform`; metadata `role`, `usage`, `note`, `sample`.
  Unknown fields are errors.
- **Spacing / radii / motion:** flat name → CSS scalar strings (numbers allowed, warnings when
  a bare non-zero number has no unit); refs such as `{spacing.md}` interpolate.
- **`contrast_pairs`:** `fg`/`bg` accept `color.ink`, `ink`, `{color.ink}` or `--color-ink`;
  optional `label`, `min` (>0, ≤21), `large` (boolean). Unknown keys error.
- **Compiled variables:** `--color-*`, `--type-<role>-<field>`, `--space-*`, `--radius-*`,
  `--motion-*`. `tokens.css` carries a generated header; edit `tokens.json` and regenerate,
  never the generated files. If the taste skill is unavailable, follow the variable contract
  and state in the handoff that token generation/report validation was not run here.

## 8. Validation checklist (component delivery)

- [ ] No ad-hoc color literals, magic type sizes, un-tokenised durations/easings or
      `transition: all`; every value is a token variable or derived from one.
- [ ] Every component-rendered foreground/background pair is in `contrast_pairs`; the computed
      report passes (exit 0) and any ratio quoted in docs matches `tokens-report.json`.
- [ ] `tokens_preview.py --css <file>` reports **0 used-but-undefined variables**; unused
      defined tokens reviewed (consumed elsewhere or pruned), and no `var(--x, #hex)` fallback
      masks a missing token.
- [ ] Focus-visible ring uses the focus token and is legible on every surface, including accent
      fills and inverse bands; `::selection` and caret colors consume tokens.
- [ ] Reduced-motion tokens (`--motion-*`) and an explicit `prefers-reduced-motion` path are
      implemented; hover styles sit behind hover-capable media; no motion-only information.
- [ ] Touch/keyboard targets meet the bar (44px for primary chrome/touch; never below 24×24
      CSS px); no hover-only affordance; works at 390px without horizontal overflow.
- [ ] States inspected in a browser or stated as unverified; disabled text uses token colors
      (not blanket opacity), errors use text + border + semantics, state is never color-only.
- [ ] Component row added to `system.md` (when reused 2+ times or ratified), component spec
      filled, ledger/exemption entry added for deliberate unusual choices; existing
      `system.md`/`pages/*.md` not silently overwritten.
- [ ] `preview.html` regenerated and inspected; generated files untouched by hand.

## 9. Pitfalls

- `var(--color-ink, #111)` hides a missing token and defeats the `--css` undefined check — fix
  the name or regenerate instead.
- A JS/theme object with its own hex palette forks the system; map tokens once or import
  `tokens.css`.
- Disabled via `opacity: .4` usually drops text below contrast; use muted/line tokens.
- Hover-only controls, color-only selected states and `transitionend`-dependent state are
  failures regardless of how good the idle state looks.
- Contrast pairs that omit hover/selected/error states leave the riskiest combinations
  uncomputed; add them to `tokens.json`.
- A component built from tokens but absent from `system.md` will be re-invented next session;
  record the pattern and its states.
