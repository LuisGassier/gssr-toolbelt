# system.md — [Project / World] Persistent Design System (v0.1)

> Copy into the project as `system.md` (or `design-system/<slug>/system.md`) once a direction is
> locked and tokens exist. This is the **persistent, cross-session memory** of the build: what
> was decided, why, which tokens are ratified, and where pages may deviate. `design.md` is the
> world contract; `system.md` records what has been ratified since. Read it before any build,
> component or audit pass. Never overwrite it silently — update it only through explicit
> decisions (§7).

| Field | Value |
| --- | --- |
| **Project** | [name · what it is · language] |
| **World** | [one-line world sentence, same as `design.md` §1] |
| **Version / date** | [v0.1 · YYYY-MM-DD] — bump on every ratified change |
| **Source contract** | `design.md` (direction, chrome table, act/scroll map, copy, budgets) |
| **Token manifest** | `tokens.json` — the machine source for every token, alias and contrast pair |
| **Generated artifacts** | `tokens.css` · `preview.html` · `tokens-report.json` — generated, **never hand-edited** |
| **Consumers** | pages, components, motion and 3D layers in this project |
| **Precedence** | accessibility / usability / performance floor → `pages/<page>.md` deviation (that page only) → this file → `design.md` → existing code |

If this file and `design.md` contradict each other, stop: fix `design.md` first or record the
change as a pending decision. Nothing in this file can waive accessibility, usability or
performance floors.

## 1. Direction

- **One-line thesis:** [what the site is and the single feeling/idea it sells, ≤ 20 words]
- **World & continuity object:** [place/object that persists across chapters — from `design.md` §1]
- **Signature artifacts (5 named elements):** [e.g. hanging act tabs · ticket-stub CTA · rotary
  station card · ledger-stamp form · riveted playbill footer]
- **Material / depth strategy (pick one):** [borders-only | subtle shadows | layered shadows |
  surface-color shifts | glow/rim light] — [where it applies, where it never does]
- **Type stance:** [display role + body role + the one label/mono voice if the world earns it]
- **Explicit refusals (default → alternative):**
  - Rejecting [generic default] → [world-native replacement]
  - Rejecting [generic default] → [world-native replacement]
  - Rejecting [generic default] → [world-native replacement]

## 2. Tokens & computed verification

**Manifest:** `tokens.json` → regenerate with the taste skill's stdlib compiler (adjust the
script path if the skill is installed elsewhere; keep the output folder next to `tokens.json`):

```bash
python3 skills/awwwards-taste/scripts/tokens_preview.py \
  --tokens tokens.json --out <tokens-out> \
  --css <path/to/consuming.css>
```

**Last verification run** (fill only from `tokens-report.json` / `preview.html`; re-run after
every token edit):

| Check | Result | Evidence |
| --- | --- | --- |
| Tool run (UTC) | [PASS / FAILED] | `tokens-report.json` → `generatedAt` [YYYY-MM-DDTHH:MM:SSZ] |
| Validation errors / warnings | [0 / 0] | `errors`, `warnings` in the report |
| Contrast pairs | [N passed · N failed · N errors] | computed table below |
| CSS consumption (`--css`) | [N defined · N undefined used · N unused] | `cssUsage` in the report |
| Preview inspected | [Yes — path/date] | `preview.html` opened with scripts disabled |

**Prefixes:** colors → `--color-*` · typography → `--type-<role>-<field>` · spacing →
`--space-*` · radii → `--radius-*` · motion → `--motion-*`. Direct aliases compile to
`var(--…)`; interpolated values compile to their resolved literal.

**Computed contrast** — copy rows from the report, never from memory. Add a `contrast_pairs`
entry to `tokens.json` for every foreground/background combination a component actually renders
(hover, disabled, inverse bands, form errors included):

| Pair | fg on bg | Required | Computed ratio | Result | WCAG tier |
| --- | --- | --- | --- | --- | --- |
| [Body text on paper] | `color.ink` on `color.paper` | 4.5:1 | [14.72:1] | [PASS / FAIL] | [AAA / AA / Below AA] |
| [Ticket label on accent] | `color.accent-ink` on `color.accent` | 4.5:1 | [5.66:1] | [PASS / FAIL] | [AA] |
| [Focus ring on paper] | `color.focus` on `color.paper` | 3:1 (UI) | [5.57:1] | [PASS / FAIL] | [AA] |

> Rule: no contrast claim in a deck, handoff or PR unless it matches a computed row here (or an
> audit measurement of the rendered result). Translucent colors, gradients and text over media
> are not covered by the manifest check — verify those on the rendered page.

**Component consumption rules:**

- Consume semantic variables only — `var(--color-*)`, `var(--type-<role>-<field>)`,
  `var(--space-*)`, `var(--radius-*)`, `var(--motion-*)`. No ad-hoc hex/rgb/hsl values in
  components, no one-off durations or easings when a motion token exists.
- Browser surfaces are themed from tokens too: `::selection`, `caret-color`, scrollbar colors,
  focus ring (`outline: 2px solid var(--color-focus)` with `:focus-visible` and offset).
- Motion transitions live behind `@media (prefers-reduced-motion: no-preference)`; the
  reduced-motion branch is designed, not "everything off".
- Changing a token means: edit `tokens.json` → regenerate → inspect `preview.html` → fix any
  error/contrast failure until the CLI exits 0 → re-run `--css` → update this section + ledger.
- Never edit `tokens.css`, `preview.html` or `tokens-report.json` by hand; regenerate them.

## 3. Patterns & components

Add a row when a pattern is reused **2+ times** or ratified as a system object. Keep the full
anatomy/API/states record in the component spec (`assets/templates/component-spec.md`) and link
it here.

| Component / pattern | World object / one idea | API, variants, slots | Consumes tokens | States + a11y / motion contract | Recorded |
| --- | --- | --- | --- | --- | --- |
| [Masthead rail] | [hanging act tabs on a rule] | [`variant`: `rail`] | `--color-*`, `--type-label-*`, `--space-*`, `--radius-*` | `aria-current`, keyboard tabs, 44px targets, reduced-motion substitution | [spec path] |
| [Ticket CTA] | [notched ticket stub with offset ink shadow] | [primary action link/button; no icon-only variant] | `--color-accent`, `--color-accent-ink`, `--motion-duration-fast` | hover/active/focus-visible/disabled, press feedback, real `<a>`/`<button>` | [spec path] |

Every component row must name: one idea, consumed tokens, variants/slots (small typed API), and
its complete states (idle, hover only under hover-capable media, focus-visible, active,
disabled, loading/error/success where relevant, reduced motion).

## 4. Decisions ledger

Every deliberate, non-default choice that later sessions must preserve goes here. Date is ISO
(`YYYY-MM-DD`); `Ratified` is `Yes — [who / review]`, `Pending` or `No`.

| Decision | Rationale | Date | Ratified |
| --- | --- | --- | --- |
| [e.g. "All 3D hardware stays engraved paper cut-outs + brass rings; no glass/metal blobs"] | [serves the world; avoids category rut] | [YYYY-MM-DD] | [Yes — direction review] |
| [e.g. "Ticket CTA uses 0px radius with notch cut-outs instead of the pill"] | [chrome as world object; passes swap/crop tests] | [YYYY-MM-DD] | [Yes — direction review] |
| [e.g. "Muted ink on paper is held at ≥7:1 (AAA target)"] | [small serif body copy; reading comfort] | [YYYY-MM-DD] | [Yes — computed in tokens-report] |

Superseded decisions stay in the table for history, marked `Superseded YYYY-MM-DD` in the
Rationale column — do not delete rows.

## 5. Pages overrides

Only deviations live in page override files. Never fork or copy this master file per page.

| Page / route | Override file | Deviations (summary) | Last verified |
| --- | --- | --- | --- |
| [Home `/`] | [none — inherits system.md] | — | [YYYY-MM-DD] |
| [Programme `/programme`] | `pages/programme.md` | [e.g. "Act list uses display role at 4.5rem on dark band"] | [YYYY-MM-DD] |

When a page needs deviations, create `pages/<page>.md` starting with this precedence header:

```markdown
# pages/<page>.md — deviations from system.md

> **LOGIC:** When building or auditing `<page>`, check this file first. Only deviations from
> `system.md` are documented here. For all other rules, refer to `system.md` (and `design.md`).
> Accessibility, usability and performance floors cannot be overridden here.

| Field | Inherited from system.md | Deviation on this page | Why |
| --- | --- | --- | --- |
| [token / role / pattern] | [system value] | [page value] | [reason tied to page job] |
```

Rules: list only the delta (token overrides, swapped pattern, extra state) and its reason; if
the same deviation appears on two or more pages, promote it into `system.md` and record it in
the ledger instead of duplicating it; remove an override once promoted.

## 6. What is NOT slop (exemptions — do not genericise)

- [World-motivated bold choice that looks unusual but is ratified, e.g. "0px radius on ticket CTA
  with notch cut-outs"]
- [Intentional deviation with a documented reason, e.g. "dense 0.08em uppercase label tracking on
  ticket stubs only"]
- [e.g. "Oversized display pull quote breaking the grid — ratified 2026-12-17"]
- [Anything already marked `Ratified = Yes` in §4 or required by a page override]

Audit / deslop rules: anything listed here, ratified in §4, or required by §5 is **owned, not
accidental slop** — do not strip or normalize it. Exemptions never cover accessibility,
usability or performance failures (contrast, focus, keyboard/AT access, hit areas, layout
shift, budgets); fix those and note the amendment. If unsure whether something is a tell or a
decision, treat it as a decision and ask or record it. Anything not listed here and not
ratified is fair game for an audit finding.

## 7. Update protocol

1. **Read before work, in order:** `design.md` → `system.md` → `pages/<page>.md` (if it exists)
   → `tokens.json` → the files you are about to edit. Never build a page from this file alone.
2. **No silent overwrite.** Never regenerate, re-template or clobber `system.md` or
   `pages/*.md`. Skip existing files when generating; merge changes by hand via explicit
   decisions in §4.
3. **Explicit decisions only.** Every change to Direction, Tokens, Patterns, exemptions or
   overrides needs a ledger row with rationale, date and ratification status. Pending decisions
   do not get audit exemption until marked `Yes`.
4. **Direction change:** edit `design.md` first, then update §1–§2 here, mark affected decisions
   superseded, and re-verify tokens/preview.
5. **Token change flow:** edit `tokens.json` → run `tokens_preview.py` (with `--css`) → inspect
   `preview.html` → resolve errors/contrast failures until exit code 0 → copy the report summary
   into §2 → update consuming components → add the ledger row.
6. **New pattern:** prove reuse (2+ occurrences or ratified world object) → add a row in §3,
   link the component spec, name token roles + states, add decision if it changes behaviour.
7. **Audit / fix pass:** respect ratified decisions and exemptions; never strip protected choices
   while fixing. If a finding conflicts with a protected decision, either fix while preserving
   the decision or propose an amendment in §4 and update this file.
8. **Version & handoff:** bump the version/date, list pending warnings/decisions, unchecked
   contrast pairs and remaining specialist passes in the handoff.
