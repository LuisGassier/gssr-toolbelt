# Image-First Mockup Prompt Template

Use when the startup mode is **Image-first** (or when visual ambiguity is high). Generate 1–3
directional mockups, analyze them, then build to match the composition (not as a picture pasted
into a page).

> **v1.3:** when the sibling `awwwards-visuals` skill is available, use its section-pack
> pipeline and `assets/templates/` (Direction Lock, Style Anchor, one frame per section,
> Composition Variety Check) instead of single mockups. This file remains the compact fallback.
> One hero mood board is not a page contract; prefer one horizontal frame per section or a
> sequential pack with consistent tokens.

If the environment has an image-generation tool, call it with one prompt per section/direction
(with Direction Lock + Style Anchor repeated). If not, build quick HTML/CSS "style frames" (one
static viewport per key section) and label them clearly as comps.

## Prompt skeleton

```text
Website landing page design mockup for [brand / project], [what it does], aimed at [audience].
Art direction: [style family + 2–3 precise cues, e.g. "neo-editorial magazine spread with warm
paper #F2ECE2, ink-black serif display type, huge cropped headline 'THE LONG WAY', one cobalt
#1947E5 accent rule, generous negative space, hairline grid, grainy duotone photograph of
[subject] on the right"].
Composition: [hero layout: asymmetric split / full-bleed type over image / centered poster /
side vertical nav] with [nav style], [primary CTA label], [secondary detail]. Show a hint of
the next section at the bottom edge.
Signature moment: [e.g. headline overlapping an image with a solid/outline word duet].
Mood & material: [paper grain / night glow / chrome / clay], [lighting].
Viewport: desktop 1440x900, front-facing flat screenshot of the website, no device frame,
no browser chrome, no people looking at camera.
Typography: [display face style, text face style, mono label details].
Color palette: [field, ink, accent with hex/oklch], strong contrast, no purple-blue gradient,
no generic SaaS dashboard card, no stock-photo people.
Text must be sparse and legible; render only these words: "[H1 exactly]", "[sub line]",
"[CTA]", "[2–4 nav labels]".
```

Variations:

- **Mobile frame**: 390×844, recomposed hierarchy, one-column stack, same tokens.
- **Interior section**: sticky story / gallery / pricing / footer to explore layout language.
- **Moodboard / style tile** (when layout is undecided): collage of type specimen, palette
  swatches, material, 2 reference images, motion descriptors (no UI copy required).

## Reading the generated image (analysis checklist)

Write this analysis before coding:

1. **Composition**: grid visible? alignment edges? focal point? what overlaps? where is the
   whitespace doing work?
2. **Type**: display style/weight/case, scale relationship to viewport (headline ≈ X% of width),
   number of lines and line breaks, label/mono usage, hierarchy.
3. **Color**: field, ink, accent, surface values; contrast; gradient/noise; is the accent
   area small and deliberate?
4. **Material & imagery**: grain, shadows, borders, radii, photo subject/crop/grade, 3D object
   placement.
5. **Details**: nav style, CTA shape, indexes/labels, rules, scroll cue, density.
6. **What the image cannot tell you**: hover/focus states, scroll behavior, responsive
   recomposition, content below the fold — decide these from the direction card, not the picture.
7. **Transcribe tokens**: exact hex/oklch, font suggestions (closest open-source faces),
   spacing scale, radii.

Then build. Match composition and tokens closely, but implement real semantic DOM, responsive
layout, accessible interactions, and motion; never use the mockup as the page background.
