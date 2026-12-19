# Typography Direction

## Contents

- 1. Decide the typographic voice before choosing files
- 2. Pairing formulas that read as art-directed
- 3. Fluid scale and spacing
- 4. Expressive treatments (choose with restraint)
- 5. Hierarchy system
- 6. Type sourcing (open-source starting points)
- 7. Loading and rendering performance
- 8. Typography QA

On award-level sites, typography is not a vector for "readability" alone. It is the loudest
brand signal on the page. Two sites can share the same grid, palette, and motion budget and
feel completely different because one treats type as a system and the other treats it as
default UI text.

## 1. Decide the typographic voice before choosing files

Answer three questions with nouns, not adjectives:

1. **What is the type doing?** Speaking (editorial), performing (display/kinetic), instructing
   (product UI), or witnessing (data/mono/labels)?
2. **What is the contrast axis?** Pick the axis that carries your concept:
   - Serif vs. grotesk (editorial × modern)
   - Condensed vs. wide (energy × authority)
   - Humanist vs. geometric (warm × technical)
   - Heavy display vs. light body (poster × quiet)
   - Mono vs. everything (system × archival)
   - Variable axes animated by pointer/scroll (living identity)
3. **What is the single memorable type move?** One of: oversized cropped headline, display
   italic accent word, outlined/solid duet, vertical rail labels, kinetic split-line headline,
   media-filled display type, tabular numeral system, or a variable font that reacts to
   interaction. Pick one; do not combine all of them.

If the type choice would fit any SaaS template, it is not a choice yet.

## 2. Pairing formulas that read as art-directed

A safe structure is **display + text workhorse + optional accent** (mono, italic serif, or
expanded caps). Never more than three families total; two is usually stronger.

| Formula | Display face traits | Text face traits | Feels like | Use for |
| --- | --- | --- | --- | --- |
| Editorial contrast | High-contrast or transitional serif, 400–600, tight tracking | Neo-grotesk or humanist sans, 400–500 | Magazine, cultural, luxury | Portfolios, studios, fashion, hospitality |
| Neue Brutal / Swiss | Grotesk, 600–900, tight leading, oversized | Same family at 400, or mono labels | Confident, design-literate | Agencies, creative tools, type-led brands |
| Kinetic display | Condensed, expanded, or black display caps | Plain grotesk or humanist body | Loud, sport, music, events | Campaigns, launches, cultural events |
| Technical / HUD | Mono or engineered grotesk caps, tabular | Same mono at reading size or neutral sans | Precise, systems, lab | AI infra, dev tools, data, research |
| Soft / organic | Rounded or flared serif/display, 400–500 | Humanist sans or serif, generous leading | Warm, tactile, human | Wellness, food, education, community |
| Luxury minimal | Thin-to-regular serif or fine grotesk, wide tracking for labels | Light sans or serif, 300–400 | Quiet, expensive, restrained | Jewelry, architecture, couture, private clubs |
| Playful / toy | Chunky rounded or quirky display, mixed weights | Rounded sans or geometric, friendly | Joyful, pop, youth | Consumer apps, games, food, creative kits |
| Archival / cultural | Didone, old-style serif, or slab display | Serif body or clean sans, mono captions | Scholarly, museum, heritage | Institutions, archives, long-form, festivals |
| Retro-future | Wide/expanded sans or techno display | Grotesk body, mono data | Editorial sci-fi, Y2K | Music, fashion, tech culture, events |

**Pairing rules**

- Contrast on at least two axes (style + width/weight/scale); never pair two similar grotesks
  unless the concept is deliberate neutrality with another strong device.
- Let the display face do the performing and the text face stay legible. Do not set long body
  copy in a display or script face.
- A single family used at extreme scale/weight contrast is stronger than two mismatched
  families. "One-family" systems need another expressive device (scale, crop, color, motion).
- Treat the mono/accent face as a *system role*: labels, indexes, timestamps, coordinates,
  data. Do not sprinkle it decoratively everywhere.

## 3. Fluid scale and spacing

Use a modular scale with a fluid ratio and tokens. Do not hand-pick 14 random sizes.

```css
:root {
  /* Display sizes — clamp(min, preferred, max) */
  --text-display-xl: clamp(3.5rem, 11vw, 10rem);   /* hero statement */
  --text-display-lg: clamp(2.75rem, 7vw, 6rem);    /* section headline */
  --text-display-md: clamp(2rem, 4.5vw, 3.75rem);  /* feature heading */
  --text-title:      clamp(1.375rem, 2.2vw, 1.75rem);
  --text-body-lg:    clamp(1.0625rem, 1.3vw, 1.25rem);
  --text-body:       1rem;
  --text-sm:         0.875rem;
  --text-label:      0.75rem;
  --text-mono:       0.8125rem;

  /* Leading */
  --leading-display: 0.9;   /* 0.82–0.95 for multi-line display */
  --leading-title: 1.08;
  --leading-body: 1.55;
  --leading-tight: 1.35;

  /* Tracking */
  --tracking-display: -0.035em;
  --tracking-title: -0.02em;
  --tracking-body: 0;
  --tracking-label: 0.12em;  /* uppercase labels/mono */
}
```

- Display text wants tight tracking (-0.02 to -0.05em) and short measure. Body wants neutral
  tracking and **45–75 characters** per line (`max-width: 62ch`).
- Uppercase labels/mono need positive tracking (+0.06 to +0.16em) and never run as sentences.
- Avoid ultra-light weights under 18px on busy backgrounds; avoid justified body copy; avoid
  centered paragraphs longer than two lines.
- Fluid display: test at 360, 390, 768, 1024, 1440, 1920 and ultra-wide. Hero lines should
  break intentionally (manual `<br>` or `text-wrap: balance` + max-width), never orphan a word
  or strand a single accent word on mobile.
- Respect `text-wrap: balance` for headings (progressive enhancement) and `pretty` for body
  where supported.

## 4. Expressive treatments (choose with restraint)

| Treatment | How to do it well | Failure mode |
| --- | --- | --- |
| Oversized / cropped display | Let the word bleed off-canvas or overlap media; keep meaning readable; clamp with `overflow-x: clip` not hidden on `body` | Accidental horizontal scroll or clipped glyphs on mobile |
| Solid ↔ outline duet | Outline one word with `-webkit-text-stroke` + solid fallback; use for one accent word | Whole headline outlined, low contrast |
| Media-filled type | `background-clip: text` image/video inside display word; provide solid-color fallback and contrast scrim | Unreadable over busy footage; missing fallback |
| Kinetic split lines | Mask each line in `overflow: hidden`; rise from below with stagger; reveal on load or in-view | Splitting body paragraphs char-by-char; re-animating every section |
| Variable font response | Map one axis (weight/width/slant) to pointer distance or scroll progress through CSS/JS; clamp and smooth | Whole page jittering; no reduced-motion / touch fallback |
| Vertical / rail labels | Writing-mode vertical for section indexes or side captions; keep short | Vertical long text or icon-only ambiguity |
| Annotation / marginalia | Small captions, indexes, timestamps, coordinates in margin grid columns | Decorative micro-text that disappears on mobile |
| Type on an arc / path | SVG textPath for a seal, badge, or marquee ring; keep one | Multiple rotating rings competing with content |
| Italic serif accent | One emphasized word in a contrasting italic inside a grotesk headline | Mixing five accent styles in one page |

Text effects must never be the only carrier of meaning: keep semantic text in the DOM, keep
selection/copy possible, and keep a solid static state.

## 5. Hierarchy system

Define roles so every new section composes instead of inventing:

- **Display** — 1 per viewport max. Carries the concept or section statement.
- **Title** — section names, card titles. Medium scale, tight leading.
- **Lead** — 1–2 sentence deck under headlines; 1.125–1.375rem; muted ink.
- **Body** — reading copy; 16–20px; 1.5+ leading; not centered across whole page.
- **Label / eyebrow** — short uppercase/mono labels. Max one eyebrow per section; never eyebrow
  + subtitle + badge stacked before every heading.
- **Meta** — dates, indexes, roles, coordinates, reading time, tags.

Hierarchy comes from scale and weight contrast first, color second, boxes/shadows last. If
everything is bold and bright, nothing is.

## 6. Type sourcing (open-source starting points)

Pick faces for character, then verify license and availability before shipping. These are
starting points, not a canonical list — check current foundry terms.

| Vibe | Direction (Google Fonts / OFL) | Foundry-style options (verify license) |
| --- | --- | --- |
| Editorial serif | Instrument Serif, Fraunces, Newsreader, DM Serif Display, Bodoni Moda, Libre Caslon Display | Fontshare: Gambarino, Zodiak, Boska |
| Neutral ↔ expressive grotesk | Schibsted Grotesk, Figtree, Archivo, Space Grotesk, Manrope, Geist, Bricolage Grotesque | Fontshare: Satoshi, General Sans, Switzer, Clash Display, Cabinet Grotesk |
| Display / poster | Anton, Bricolage Grotesque, Archivo Expanded, Unbounded, Syne, Climate Crisis (variable) | Fontshare: Clash Display, Tanker, Array, Panchang |
| Mono / technical | IBM Plex Mono, JetBrains Mono, Space Mono, Geist Mono, DM Mono | Fontshare: Chivo Mono, Kode Mono |
| Warm / humanist | Karla, Work Sans, Literata, Lora, Newsreader | Fontshare: Supreme, Ranade |
| Soft / playful | Nunito, Fredoka, Baloo 2, Recoleta-like OFL options | Fontshare: Quicksand alternatives, Melodrama (display) |

Notes:

- Faces that are everywhere (Inter as body, Poppins, Montserrat, default system stack) are not
  forbidden, but they cannot *be* the identity. If used, the concept must live in scale,
  composition, motion, or a paired expressive display face.
- Check variable axes (wght, wdth, opsz, slnt, SOFT, WONK) — one variable face often replaces
  four static weights and enables interactive type.
- For non-Latin or accented content, confirm glyph coverage before committing.

## 7. Loading and rendering performance

- Use `next/font` (App Router) or self-host WOFF2 with `font-display: swap`; preload only the
  hero display face (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).
- Subset to languages actually used; limit to 2–4 files total, variable fonts preferred.
- Prevent layout shift: match fallback metrics (`size-adjust`, `ascent-override`) or use
  `next/font` fallback; keep an intentional fallback stack so the reveal does not reflow.
- Avoid invisible text on slow networks (`font-display: block` for display face is acceptable
  only with a preload; otherwise `swap`).
- Do not load a whole font kit for one decorative glyph; inline SVG or a small subset instead.

## 8. Typography QA

Check every page at 390px and 1440px:

- [ ] Single display voice + single text voice + optional accent; max 3 families.
- [ ] One signature type move, executed fully.
- [ ] Hero H1 readable in the first viewport and breaks intentionally.
- [ ] Body measure ≤ 75ch, leading ≥ 1.5; no centered walls of text.
- [ ] Labels/labels tracking positive; display tracking negative; no orphan words.
- [ ] Contrast passes WCAG AA on real backgrounds (including over imagery).
- [ ] No faux-bold/italic; loaded files include needed weights.
- [ ] Fonts load without visible reflow; only necessary weights preloaded.
- [ ] Expressive text still selectable, semantic, and visible with motion disabled.
- [ ] Mobile: minimum body 16px; inputs ≥ 16px to avoid iOS zoom; no clipped outline type.
