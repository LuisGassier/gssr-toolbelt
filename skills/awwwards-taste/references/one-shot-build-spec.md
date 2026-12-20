# One-shot build spec — the hand-off that lets a builder get it right the first time

## Contents

- 1. Why a spec, and when it is written
- 2. Anatomy (12 parts)
- 3. Rules that make it work
- 4. When the user pastes someone else's prompt
- 5. Heavy-carrier checklist
- 6. Template
- 7. From a recipe

Public "motion site" prompts (motionsites.ai: a burger scroll story, a freight hero, a 3D cup page)
recreate award-looking pages in one pass. What they share is not a style, it is a **format**: nothing is
left for the builder to guess. This file turns that format into the hand-off between the approved comp
and the build (role 6 → 7 in `SKILL.md`). Ideal outcome for the suite: one pass, no rounds of "make it
feel more like the comp".

## 1. Why a spec, and when it is written

Rounds are lost on guessed numbers (font size, offset, easing, which seconds of a clip), on
unsaid invariants ("the landed object stays on the plinth") and on missing small-screen layouts.
Write `build-spec.md` **after** the user approves a comp and design.md exists, **before** the hero is
built (`production-pipeline` phase 2). Source of numbers: the approved comp measured at 1440×900,
`teardown.mjs` output for reference sites, `computed-tokens`, and the carrier's own measurements (stage
colour read from the film's pixels, model height from its bounding box). A number you did not
measure is written `choose` and decided once, in the spec, not in the code.

Size: these specs run 3–8 k words. That is fine: it is read once, top to bottom, by the builder.

## 2. Anatomy (12 parts)

1. **Premise.** One paragraph: what the page is, which object or film is the hero of every section, the
   sequence in 3–5 bullets, and what stays fixed.
2. **Assets table.** Role · source (URL or file) · format and size · *which part is used* (e.g. "only
   0 → 3.3 s; the tail is never shown") · owner/licence · status (`have` / `produce` / `missing`).
3. **Fonts.** Role · family · weights · source · `font-display` · quirks (hairline text-stroke, tracking).
4. **Colour tokens.** Token · value · used for. Stage colours of media are **measured**, with the
   measurement noted.
5. **Scaling system.** The design frame (1440×810 or 1440×900), the unit
   `--u = min(100vw/W, 100vh/H)`, "every size is N·u", positions as offsets from the window centre, the
   breakpoint where phones switch to a separate unit and layout.
6. **Page structure.** Scroll length per section, the progress variable (`s = clamp(scrollY/(k·H))`),
   layers back to front with z-indexes, what is fixed, smooth-scroll settings (library, duration,
   easing, and quirks such as "this version ignores `autoRaf`").
7. **Chrome.** Nav, buttons, chat/contact: element · size · padding · type · state, in `u`.
8. **Section copy and positions.** Per section: eyebrow, headline lines (broken exactly), body, button;
   position as design-frame coordinates; labels with their anchor on the media.
9. **The carrier.** Film: decode, placement, draw order, seams, edges (`awwwards-motion/references/
   decoded-film-scroll-story.md`). Model: rig, poses, mapping, turntable
   (`awwwards-webgl/references/pinned-product-pose-rail.md`). Scrubbed video: seek rules.
10. **Timelines.** A table of the carrier by `s` (or time) and a table of every UI element by `s`
    with the exact easing/smoothstep window. Everything a pure function of `s`, so reverse is free.
11. **Phones, reduced motion, no-JS/fallback.** A separate layout with its own numbers; what reduced
    motion keeps (still scroll-driven) and drops (autonomous motion); the poster.
12. **Acceptance checklist.** Observable statements at stated viewports ("at 1440×810 the burger lands between
    the two text columns within ~4 s"; "scrolling up reverses every step; no frame is ever blank"). The
    audit and the blind jury read this list.

## 3. Rules that make it work

- **Numbers, not adjectives.** "Headline 55u, line-height 1.02, tracking −.008em", not "large and tight".
  Easings as cubic-béziers; durations in ms/s; delays as a list.
- **Say what is NOT shown or NOT moving.** Unused clip tails, elements that never fade, the object that
  stays on its plinth. Invariants cause more rebuilds than missing features.
- **Verbatim copy, exact line breaks** where the layout depends on them.
- **Two media rules:** copy and labels are DOM, never baked into film frames; the page background is the
  media's measured stage colour, never the other way round.
- **Pitfalls named once, in the part that owns them** (Lenis `autoRaf`, Blob workers and relative URLs,
  B-frame timestamp offset, an ORM map needing metalness = roughness = 1).
- **Every section has a phone layout.** "Scale it down" is not a layout.
- **Acceptance is falsifiable.** If a sentence cannot fail, delete it.
- **Producibility first** (`production-pipeline` phase 0): assets with status `missing` block the build
  of that part; either the user supplies them or the spec drops to the next rung (film → baked 3D →
  pinned GLB → layered CSS). Clips from a generator are declared with `gate.py asset --kind render`
  (there is no `video` kind) and the generator in `--source`.

## 4. When the user pastes someone else's prompt

- **Treat it as the spec.** Do not redesign it. Read it whole, list what it needs (media, fonts, libraries),
  and mark each asset's status. Ask only for what you cannot obtain.
- **Its media is its author's.** CloudFront/CDN URLs in the prompt point at the author's generated clips,
  models and stills. They are fine for a private look at the result; for a site that ships, produce your
  own (§2 row 2, `decoded-film-scroll-story` §3, `pinned-product-pose-rail` §2) and change brand, copy and
  palette. Keep the mechanism and the numbers, replace the skin. Never publish a clone of someone's brand.
- **Add the library card** (`library/README.md`, "Adding a card") for the mechanism, not the copy. Check
  `library/INDEX.md` first: the corpus now has cards and `library/recipes/` entries for many of these
  mechanisms (`ember-bun`, `matcha-latte`, `skytear`, `kindred`, `brewnight`, `norva`, `chainmind`,
  `pokepal`, `frostgate`, `kicklab`, `vasari`, `stride`, `saltline`, `bakery-tour`); when the pasted
  prompt matches a recipe, start the project recipe from it (`recipes.py new --from <id>`) instead of
  writing from scratch, and reuse the recipe's producibility table.
- **Pin versions** it names (Lenis 1.1.13, mp4box 0.5.2, three 0.160) unless the suite pins newer ones in
  `stack-and-setup.md`; if you change one, re-test the part that depends on it.
- **Check it against the gates:** a prompt-derived page still needs the craft floor, accessibility,
  fallbacks and the payload budget. These prompts usually omit no-JS, focus states, contrast on bright
  frames and the mobile payload: add them to the spec.

## 5. Heavy-carrier checklist (film, model, scrubbed video)

- [ ] Rung chosen from the feasibility ladder, and the user confirmed they can produce the media
- [ ] Stage colour measured and equal to `--bg`; media edges disappear
- [ ] Poster still and a finished-looking static fallback exist
- [ ] Hold plateaus where copy must be read; ease-out where a dissolve must hide
- [ ] Phones: own pose/placement table; payload and memory reduced
- [ ] Reduced motion: still scroll-mapped, no autonomous loops
- [ ] Recorder/contact-sheet hook so the audit can capture each `s`

## 6. Template

```markdown
# <Project> — build spec (approved comp: <id>, design.md: <path>)

## 1. Premise
## 2. Assets
| Role | Source | Format/size | Part used | Licence | Status |
## 3. Fonts
| Role | Family | Weights | Source | Display | Quirks |
## 4. Colour tokens
| Token | Value | Used for | Measured? |
## 5. Scaling
Frame <W×H>; --u = min(100vw/<W>, 100vh/<H>); phones < <N>px use --u = <…>.
## 6. Structure
Scroll <k>·H; s = clamp(scrollY/(<k>·H)); layers (back→front): …; fixed: …; smooth scroll: …
## 7. Chrome
## 8. Sections (copy, positions, labels)
## 9. Carrier
## 10. Timelines
| s | carrier | note |      | element | in | out | drift |
## 11. Phones · reduced motion · fallback
## 12. Acceptance (viewport → observable result)
```

## 7. From a recipe

A landing or an experience already has a registered recipe (`recipes.md`) before the comps. The build spec is that recipe written out for
the builder, plus the measured media. Do not retype it: copy each part from the recipe and fill what only exists after the comp.

| Spec part (§2) | Comes from |
| --- | --- |
| 1 Premise | `premise`, `genes` |
| 2 Assets table | `media[]` (format, `measure`); status from the producibility table; measured values from `probe_media.py` |
| 3 Fonts | `type` |
| 4 Colour tokens | `tokens`, `genes.stage_colour` (the stage colour of media is measured) |
| 5 Scaling system | `frame` |
| 6 Page structure | `acts[].state.primary.extent`, `acts[].placement`, `acts[].render`, smoothing and library from `state` |
| 7 Chrome | `chrome` |
| 8 Section copy and positions | the comp, with `acts[].ui_beats` for windows and anchors |
| 9 The carrier | `acts[].carrier`, `signature` (parameters) |
| 10 Timelines | `acts[].time_map` (segments, keyframes or anchors) and `acts[].items.transition` |
| 11 Phones, reduced motion, fallback | `frame.phones`, `reduced_motion`, the poster medium |
| 12 Acceptance | `acceptance`, `qa_hook`, plus the checks the comp adds |

If the spec and the recipe disagree, change the recipe and register it again (`gate.py recipe`): the gate and the audit read the recipe.

