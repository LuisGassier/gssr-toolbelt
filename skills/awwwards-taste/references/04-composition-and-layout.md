# Composition, Layout, and Page Architecture

## Contents

- 1. Establish a compositional stance
- 2. Grid and spacing fundamentals
- 3. Page as narrative: the beat sheet
- 4. Section archetypes (use with intent)
  - Heroes (pick one, not a blend of all)
  - Body sections
- 5. Art direction in the details
- 6. Responsive art direction (not scaling)
- 7. Composition anti-patterns
- 8. Layout QA checklist

Layout is not a container for content. On award-level sites, **composition carries the idea**:
the grid, rhythm, scale contrasts, and section sequencing are part of the concept. A site with
beautiful type and color but a template layout still reads as generic.

## 1. Establish a compositional stance

Choose one stance per project and execute it consistently:

| Stance | Rules | Best for |
| --- | --- | --- |
| **Editorial grid** | Strong margins, visible hairline grid or marginal notes, asymmetric columns (5/7, 7/5, 4/8), full-bleed media breaking the grid at deliberate moments | Studios, culture, editorial, portfolios |
| **Poster / stage** | Viewport-filling scenes, giant type, few elements, dramatic negative space, one focal object per fold | Luxury, fashion, launches, manifestos |
| **Swiss / systematic** | Tight modular grid, left-aligned type, exposed indexes and numbering, few colors, dense information with air | Agencies, type-led brands, research |
| **Broken / expressive** | Overlapping layers, rotated labels, offsets, type crossing image boundaries, controlled chaos | Music, youth, experimental, events |
| **Spatial / canvas** | Sections behave like rooms or planes; drag, horizontal movement, parallax depth, spatial navigation | 3D showcases, immersive stories, exhibitions |
| **Modular bento** | Cells of varied size holding different content types, tight gap rhythm, each cell its own mini-composition | Product features, dashboards, feature round-ups |
| **Narrative scroll** | Each scroll chapter is a composed frame; sticky media + changing copy; pacing alternates dense and spacious | Scrollytelling, case studies, long-form launches |

Do not mix three stances loosely. If sections differ, they should still obey shared margin,
baseline, radius, and color systems.

## 2. Grid and spacing fundamentals

- Use a 12-column grid (or a custom 6/16) with fluid page margins:
  `padding-inline: clamp(1.25rem, 4vw, 4.5rem)`; max width can be full-bleed for art direction
  with inner `.container` widths (e.g. `max-width: 1440px`) where readability needs it.
- Spacing scale: 4px base, tokens `--space-1..12`; section padding
  `clamp(5rem, 10vw, 10rem)` — vary rhythm (large → tight → large) instead of identical slabs.
- Align to a shared edge. Strong layouts have 1–2 dominant alignments; avoid every block
  centered with random widths.
- Use **deliberate tension**: small label next to giant headline; huge whitespace before a
  dense info block; full-bleed image next to narrow text column; one element that breaks the
  grid intentionally.
- Keep a baseline-ish rhythm for text blocks (heading → 0.5–0.75em gap → lead → 1rem → body).
- `overflow-x: clip` on a wrapper instead of `overflow: hidden` on `html/body` (hidden on body
  breaks `position: sticky`). Never ship accidental horizontal scroll at 360–1440px.

## 3. Page as narrative: the beat sheet

Before building sections, write a **beat sheet** (see `assets/templates/section-beat-sheet.md`).
A landing page usually has 6–10 beats, not 15 interchangeable blocks. Every beat must state:

- **Job**: hook, clarify, prove, deepen desire, build trust, remove friction, convert, or
  delight.
- **Focal element**: the one thing the eye hits first.
- **Layout stance** + columns.
- **Component/UX move** (from `awwwards-ux`), **motion beat** (`awwwards-motion`), and optional
  **WebGL/media role** (`awwwards-webgl`).
- **Signature moment?** Mark at most 1–2 per page.
- **Content**: real copy and assets, or explicitly labeled placeholder.

Typical arc for a showcase/brand site:

1. **Hook / Hero** — what is this, for whom, why it matters; one unforgettable image/type/3D
   moment; primary CTA visible or clearly cued.
2. **Manifesto / Tension** — the point of view or problem; short, bold, often typographic.
3. **Core experience / Story** — 1–3 narrative beats with the main product, work, or process;
   use scroll choreography, case studies, or interactive demos here.
4. **Proof / Craft** — work gallery, results with context, real testimonials, process detail,
   numbers with baselines.
5. **Details / Offer** — what exactly you get, formats, pricing/plans or services, FAQ for real
   objections.
6. **Action / Closing** — a memorable invitation (not "Get started"), low-friction next step,
   contact or conversion mechanism, footer as a designed destination.

For product/SaaS: Hero (outcome + real product visual or interactive demo) → Problem/insight →
How it works (interactive or scrollytelling) → Proof (metrics with context, logos only if real,
specific quotes) → Feature depth (2–4 moments, not 12 cards) → Pricing/configurator → FAQ →
Final CTA.

For portfolio: Position + best work immediately → Selected work index (big type or visual
index) → Case study preview with specific role/outcome → About/approach in a distinctly
composed section → Recognition/clients (real) → Contact with personality.

## 4. Section archetypes (use with intent)

### Heroes (pick one, not a blend of all)

| Hero type | Mechanism | Best for | Risks |
| --- | --- | --- | --- |
| Type-as-hero | Oversized headline becomes the image; tight leading; small supporting meta | Studios, events, bold brands | Needs real typographic craft and strong copy |
| Media-as-hero | Full-bleed image/video with overlaid type and scrim; slow scale or clip reveal | Hospitality, fashion, travel, film | Heavy assets; must stay fast with poster + responsive sources |
| Split editorial | Asymmetric text/media columns, framed like a magazine spread | Agencies, case study openers, architecture | Can feel static; add one subtle motion beat |
| 3D / shader stage | Full-viewport interactive canvas or shader with minimal DOM overlay | Tech, creative tools, launches | Performance, fallback, generic "three.js demo" if art direction is weak |
| Interactive device | Hero *is* a mini-experience: slider, type scrambler, configurator, draggable cards | Creative brands, product config | Discoverability; must remain usable on keyboard/touch |
| Kinetic type | Split-line reveal, marquee, variable type, scrolling ticker as identity | Music, culture, events | Reduced-motion must reveal static state |
| Index / directory hero | Giant navigation list of work/chapters with hover media previews | Portfolios, archives, agencies | Hover-only previews need touch alternative |
| Configurator hero | Let users choose a path/variant immediately (product or service finder) | E-commerce, SaaS, hospitality | Keep defaults sensible and fast |

Hero rules: H1 + one supporting line + one primary action must be understandable in under
3 seconds; do not cover the whole viewport with a preloader longer than ~1.5s; first content
should not depend on WebGL succeeding.

### Body sections

- **Feature storytelling**: one feature per viewport with alternating media placement; a sticky
  visual + changing text steps; or a horizontal sequence. Replace equal 3-card rows with a
  primary interaction plus supporting detail.
- **Bento**: only for genuinely modular content with hierarchy. Give cells different sizes and
  content types (stat, quote, media, interactive mini-demo); not six identical icon cards.
- **Process / index**: numbered rows with hover previews, timelines, or a scroll-linked
  stepper. Expose sequence and craft.
- **Work / gallery**: editorial index list with reveal media, filmstrip, masonry with varied
  crops, spatial canvas, or case study stacks. Avoid a plain 3×2 card grid unless images are
  exceptional and interactions are rich.
- **Stats**: always contextualize (baseline + period + what changed). No floating big numbers
  with vague labels.
- **Testimonial / proof**: one strong specific quote in large editorial type beats a carousel
  of five generic ones. Logo walls only with real credible logos; animate subtly.
- **Pricing / plans**: a comparison as an experience — configurator, slider, matrix, or
  stage-based cards. Compare real differences, not three identical cards.
- **FAQ**: real objection-driven questions. Use split layout with category rail or an
  accordion with generous reveal.
- **CTA / footer**: design the footer as the final scene: oversized type, contact, local time
  or location, newsletter, index links, back-to-top. Avoid tiny gray link rows on a slab.

## 5. Art direction in the details

- **Micro-labels and meta systems**: section indexes (`01 —`, `[ 02 ]`), roles, years, locations,
  reading time. Create a consistent notation and keep it subtle.
- **Rules and frame**: thin borders, corner marks, grid ticks, or crop marks give structure
  without card boxes.
- **Icons**: use custom or geometric minimal marks; avoid mixing icon libraries and avoid
  emoji as UI icons. Functional icons need accessible names.
- **Imagery crop**: standardize aspect ratios; art-direct focal point on mobile
  (`object-position`); avoid stretching logos; use AVIF/WebP with sized placeholders.
- **Navigation**: choose one clear style (transparent overlay merging with hero → solid after
  scroll; floating pill; edge rail; fullscreen overlay menu for mobile) and get focus/keyboard
  right. Keep primary CTA reachable.
- **Footer as set piece**: large contact prompt, local time/location, social proof, newsletter
  input if real, site index, credits. Reveal effect optional.
- **Load choreography**: a brief intentional entrance (staggered lines, image clip reveal)
  frames the site as crafted; never block access with a 6-second loader.
- **Consistency with variation**: shared tokens, but vary section compositions (split → full
  bleed → sticky story → grid index) so the page has tempo.

## 6. Responsive art direction (not scaling)

- Design mobile as its own composition: recompose columns, reorder focal content, reduce
  display scale sensibly (`clamp`), replace hover previews with tap/accordion or visible media.
- Breakpoints for testing: 360, 390, 430, 768, 1024, 1280, 1440, 1920. Check horizontal
  overflow after every section.
- Touch: targets ≥ 44×44px recommended (WCAG 2.2 minimum 24×24 CSS px with spacing); drag
  experiences need scroll alternatives; avoid hover-only information.
- Use `100svh`/`100dvh` with fallbacks, not bare `100vh`, for full-viewport sections.
- Sticky/pinned effects: reduce or disable on small screens if they fight native scrolling;
  keep content in normal flow for reduced motion and no-JS.
- Test with keyboard, slow network, and images disabled; layout should still read.

## 7. Composition anti-patterns

- Hero: centered headline + two pill buttons + gradient blob + logo cloud. Instant template.
- Three or six identical feature cards with icon, title, two lines of filler.
- Bento where every cell is the same card with a different icon.
- Only one container (1200px) with symmetric margins for the entire page — no tension.
- Every section identical: eyebrow → centered H2 → paragraph → 3 cards.
- Decorative boxes around everything; borders on borders; card inside card inside card.
- Entire viewport pinned per paragraph with no meaningful visual change.
- Grid of 12 identical project cards for a creative portfolio.
- Footer as a cramped gray links dump.
- Motion/3D added on top of a template instead of shaping the composition.
- Everything animating on scroll with equal intensity → no focal point.

## 8. Layout QA checklist

- [ ] One compositional stance and material story holds across the page.
- [ ] Beat sheet exists; each section has a distinct job; no interchangeable filler.
- [ ] Hero communicates what/for whom/why in ≤ 3 seconds and works without WebGL/JS motion.
- [ ] Signature moments match the boldness level (SKILL.md); each screen has a clear focal element.
- [ ] Grid, margins, and spacing scale are consistent yet rhythmically varied.
- [ ] No accidental horizontal overflow from 360 to 1920; sticky/overflow interactions checked.
- [ ] Mobile is recomposed, not squeezed; hover-only content has touch equivalents.
- [ ] Sections alternate compositions (split, full-bleed, sticky story, gallery, CTA).
- [ ] Navigation, focus order, and skip-to-content are sane; footer is designed.
- [ ] Content is real or plausibly labeled placeholder; no lorem ipsum, no John Doe.
