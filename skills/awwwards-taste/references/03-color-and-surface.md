# Color, Light, and Surface

## Contents

- 1. Build a color thesis
- 2. Starter palettes (tokens, not laws)
- 3. Contrast and discipline
- 4. Gradients: when they are craft and when they are slop
- 5. Surface language: pick a material story
- 6. Implementation: tokens end-to-end
- 7. Color QA checklist

Color is where generic sites betray themselves first: default blue, purple gradient on white
cards, random neon accents, gray text that fails contrast. Award-level color direction is
**small, intentional, and named**: a disciplined neutral field, one chromatic idea, and
surface treatments that support a concept (paper, glass, metal, night, ink, clay).

## 1. Build a color thesis

Write it in one sentence before choosing hexes:

- "Warm paper stock, ink-black type, and one signal vermilion."
- "Near-black graphite with cold silver type and an electric lime that behaves like a cursor."
- "Sun-bleached sand, terracotta, and dusty cobalt; no pure white anywhere."
- "Monochrome newsprint and a single duotone treatment on all imagery."

A thesis defines: **field** (dominant), **ink** (type), **surface** (cards/panels), **accent**
(one to two), **signal colors** for state, and **imagery treatment**.

## 2. Starter palettes (tokens, not laws)

Use OKLCH for perceptual control; hex is fine if contrast is verified. Example token set:

```css
@theme {
  /* FIELD — dominant background */
  --color-field: oklch(0.97 0.012 85);       /* warm paper */
  --color-surface: oklch(0.93 0.018 85);     /* raised panel */
  --color-field-deep: oklch(0.19 0.015 70);  /* dark section */

  /* INK — text and lines */
  --color-ink: oklch(0.18 0.012 70);
  --color-ink-soft: oklch(0.42 0.015 70);
  --color-line: oklch(0.18 0.012 70 / 0.14);

  /* ACCENT — one chromatic idea */
  --color-accent: oklch(0.62 0.21 32);        /* vermilion */
  --color-accent-ink: oklch(0.98 0.01 85);    /* text on accent */
  --color-accent-soft: oklch(0.92 0.05 32);

  /* STATE — distinct in hue and lightness */
  --color-success: oklch(0.58 0.14 150);
  --color-warning: oklch(0.74 0.15 75);
  --color-danger: oklch(0.56 0.2 25);
  --color-focus: oklch(0.6 0.19 250);
}
```

| Palette archetype | Field | Ink | Accent idea | Surfaces / notes |
| --- | --- | --- | --- | --- |
| Warm editorial paper | Off-white / cream (`#F4EFE6`) | Near-black brown | Vermilion, cobalt, or olive | Thin rules, grain, duotone photos |
| Night studio | Graphite / blue-black, not `#000` | Warm white, 85–92% not pure | Lime, amber, or ice blue | Elevation by lightness, subtle inner borders, glow restraint |
| Monochrome gallery | Pure-ish white or bone | Black | None, or one tiny red dot | Let type and image do everything |
| Duotone | Paper or night | One ink hue | Second hue only in imagery | Consistent image grading |
| Acid / experimental | Saturated field (lime, cobalt, orange) | Black or cream | Black as "accent" | Large flat blocks, hard edges, poster type |
| Earth / organic | Clay, olive, oat, rust | Dark umber | Terracotta or moss | Soft radii, tactile textures, grainy photos |
| Luxury neutral | Ivory / taupe / charcoal | Soft black | Champagne, oxblood, or none | Fine hairlines, generous whitespace, serif |
| Y2K chrome | Silver/grey gradients, icy blue | Deep navy/black | Iridescent pink/cyan | Glossy highlights, pixel/mono accents, used knowingly |

## 3. Contrast and discipline

- WCAG 2.2 AA: **4.5:1** for normal text, **3:1** for large text (≥ 24px regular or ≥ 18.66px
  bold) and essential UI boundaries/icons. Verify against actual backgrounds and over media.
- Use **60 / 30 / 10**: roughly 60% field, 30% ink/surface, 10% accent or less. Accent is a
  scalpel, not paint. If every card has an accent gradient, none is emphasized.
- Prefer warm/cool neutrals that belong to the concept instead of default Tailwind gray. Tint
  neutrals toward the accent hue by 2–5% chroma for cohesion.
- Never pure `#000` on pure `#fff` as the whole identity unless the concept is explicitly
  brutalist print. Even then, add one intentional imperfection (paper tint, ink softness).
- Dark themes: elevation goes lighter, not just shadowed. Body text around 85–92% luminance;
  muted text still ≥ 4.5:1. Avoid gray-on-black "mystery" aesthetics with unreadable copy.
- Disabled states still need to be legible; do not rely on color alone for state — add icon,
  text, underline, or weight change (WCAG 1.4.1).

## 4. Gradients: when they are craft and when they are slop

**Craft**

- Gradient as *light*: a subtle radial wash behind a hero object, vignette to focus media, or
  tonal shift within one hue family (deep blue → mid blue).
- Gradient as *material*: mesh gradients, iridescent chrome, aurora — bound to a metaphor and
  paired with grain/dithering to prevent banding.
- Gradient as *identity*: one signature gradient used only on the focal element or hover state.

**Slop**

- Purple → indigo → pink default hero glow behind a floating dashboard card.
- Rainbow gradient headline text (especially `bg-clip-text` on every heading).
- Gradient glassmorphism cards stacked three-across with identical blur.
- More than two gradient ideas per page; gradients competing with imagery and 3D.

**Banding fix**: add an overlay of 2–4% noise/grain (SVG `feTurbulence` or a tiny tiled PNG) or
apply dithering in the shader. Keep gradients smooth in OKLCH (no muddy midpoints).

```css
.field--night {
  background:
    radial-gradient(60% 50% at 70% 10%, oklch(0.34 0.08 265 / 0.55), transparent 70%),
    radial-gradient(40% 40% at 15% 85%, oklch(0.32 0.1 320 / 0.25), transparent 70%),
    var(--color-night);
}
```

## 5. Surface language: pick a material story

A site feels designed when its surfaces share a logic. Choose one material story and repeat it:

| Material | Cues | Implementation notes |
| --- | --- | --- |
| Paper / print | Off-white field, hairline rules, crop marks, grain, edition numbers | SVG noise at 3–6% opacity; flat shadows or none; real typographic indexes |
| Glass / HUD | Translucent panels, 1px light borders, blur only where depth demands | `backdrop-filter` is expensive: limit to a few elements, provide solid fallback |
| Metal / chrome | Specular highlights, silver gradients, dark reflections, bevels | CSS gradient tricks or shaders; high contrast type nearby; avoid everywhere |
| Night / ambient light | Luminous accents, soft glows, gradient light pools, deep grayscale | Elevation via `color-mix`/opacity surfaces; glows sparingly; test OLED black crush |
| Clay / organic | Soft radii, warm muted palette, pressed shadows, grain | Radius tokens 16–32px; avoid mixing sharp brutal corners elsewhere |
| Brutal / raw | Hard 1–2px borders, raw grid, exposed metadata, system/mono type, flat color | No blur, minimal radius; use intentional offset shadows if any |
| Editorial media | Full-bleed imagery, captions, margins, thin rules, pull quotes | Consistent crop ratios and color grade across all imagery |

Global rules:

- **Radii system**: one scale, e.g. `--radius-sm: 2px`, `--radius-md: 8px`, `--radius-lg: 20px`,
  `--radius-pill: 999px`. Do not mix 4, 6, 10, 14, 24 at random. Sharp + pill can be a system
  if roles are consistent (pills for tags, sharp for panels).
- **Borders**: hairlines via `color-mix(in oklch, var(--color-ink) 14%, transparent)` beat hard
  gray borders on tinted fields.
- **Shadows**: one elevation language. Night/ambient → glow or rim light; paper → none or
  soft; clay → soft pressed. Do not put heavy drop shadows on glass cards over dark.
- **Grain/noise**: 2–6% opacity fixed overlay (`pointer-events: none`) adds tactility and
  hides gradient banding; respect reduced motion (static grain only).
- **Blend modes**: `mix-blend-mode: difference` for cursor/nav inversion, `screen` for light
  effects. Test contrast and performance; isolate with `isolation: isolate`.
- **Imagery**: art-direct all photos with one grade, crop logic, and aspect ratio set
  (4:5, 3:2, 1:1, 16:9 — choose 1–2). Duotone or grain unifies mixed sources. Avoid obvious
  stock-photo "diverse team at laptop" imagery; use product, place, texture, or abstract.

## 6. Implementation: tokens end-to-end

1. Define **primitive** hues (only those used) → **semantic** tokens (`field`, `surface`,
   `ink`, `ink-soft`, `line`, `accent`, `accent-ink`, `focus`, states) → **component** tokens
   only when needed.
2. Never hardcode hex in components; use tokens or Tailwind v4 `@theme` colors.
3. Theme switches (`data-theme="dark"`) override semantic tokens only.
4. Check focus ring contrast on every field and image. Use `outline: 2px solid var(--focus);
   outline-offset: 3px` with `:focus-visible`.
5. Use `color-scheme` and a theme-color meta for dark fields.

## 7. Color QA checklist

- [ ] Color thesis fits in one sentence; tokens exist for all roles.
- [ ] One accent family (plus state colors); accent area stays under ~10%.
- [ ] Text/UI contrast verified on final backgrounds, imagery, gradients, and hover states.
- [ ] No default purple-indigo gradient / blue `#3b82f6` unless intentionally brand-owned.
- [ ] Dark theme uses lightness elevation and keeps muted text ≥ 4.5:1.
- [ ] One material story (paper, glass, metal, night, clay, raw, editorial) — consistent.
- [ ] Gradients have grain/dithering and feel like light/material, not decoration.
- [ ] Images share grade, crop ratios, and art direction; no stock cliché.
- [ ] States use more than color; focus-visible ring is unmistakable.
- [ ] No hardcoded hex/oklch values in components; tokens consumed everywhere.
