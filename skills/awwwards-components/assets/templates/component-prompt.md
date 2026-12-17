# Component Generation Brief (Prompt) Template

Use when the user wants a reusable prompt to generate a component later, or when a component
request is under-specified and you need to state your assumptions before building. Fill every
field; "any" is not a design decision.

```text
Build an original, production-ready [ComponentName] — a [archetype/family] component for
[product / brand / page section].

PURPOSE
- The user should feel [emotion / impression] and immediately understand [what it communicates].
- Primary action / outcome: [what the user does with it, if anything].
- Where it sits: [hero / section / footer / nav / overlay], viewport context [size].

WORLD / TERRITORY
- Micro-world: [audience's real cultural/technical world, material, mood; 1–2 sentences].
- References: [2–3 concrete references — what to borrow: material, structure, mood, not layout].
- Anti-references / refusals: [looks, motifs, category stereotypes this must NOT resemble].
- This must not look like a component library or a trend kit; no AI-era tics (gradient-clipped
  headings, glass-pill nav, spotlight card, magnetic CTA, `01/02/03` pills, mono/HUD costume,
  fake terminals, purple/blue glows, generic bento) unless genuinely world-derived and custom.

CONTENT
- Real content: [headline, items, labels, media; no lorem ipsum, no "Acme"/"John Doe"].
- Content variability: [short/long labels, 3–12 items, missing image fallback].
- Copy voice: [3 attributes].

VISUAL DIRECTION (tokens — override with the project's)
- Field [oklch/hex], surface, ink, ink-soft, line, accent, accent-ink.
- Display font [family/treatment], text font, label/mono.
- Material: [paper grain / night glow / glass restraint / chrome / clay / raw].
- Radii [tokens], borders/hairlines, shadows/elevation, iconography.
- Layout constraints: [full-bleed vs container, alignment, max-width].
- Must avoid: [generic gradient cards, purple default, icon-card rows, glassmorphism everywhere,
  this project's specific anti-patterns].

BEHAVIOUR & MOTION
- Interactions: [hover, pointer follow, drag, scroll-linked, in-view reveal, click, keyboard].
- Choreography: [sequence/stagger/scrub; duration/easing tokens; one focal motion].
- Ambition level: [CSS-only polish / interaction-model change / signature moment].
- Signature moment: [the one memorable detail, or "subtle support — no spectacle"].

STACK & CONTRACT
- Target stack: [React 19 / Next.js App Router / TS strict / Tailwind v4 / motion/react /
  GSAP / Lenis / R3F — or detected versions; vanilla if non-React].
- Component API: props [names/types/defaults], variants [only real ones], composition
  [children/slots], `className` passthrough, no external state library.
- Must be self-contained: no remote images required (use placeholder/gradient/fallback),
  no unlisted dependencies, SSR-safe ('use client' only if needed).
- Provide: full code, usage snippet, props table, and if non-React is plausible: an agnostic
  spec (structure, behavior, motion params) + vanilla HTML/CSS/JS recipe.

ACCESSIBILITY & RESILIENCE
- Semantic DOM first; labels/roles/states; keyboard path; focus-visible; touch targets; drag
  fallback; reduced-motion substitution; contrast AA; works without JS for essential content.

QUALITY BAR
- One strong idea executed deeply, not five trends combined.
- Original implementation (inspired by the state of the art, not a copy of a named component).
- No dead props/code, no console logs, no layout thrash, cleanup on unmount, no horizontal
  overflow at 390px.

DELIVERABLE
1) Files with complete code. 2) Short rationale (3–5 lines). 3) States/variants shown.
4) Accessibility/reduced-motion notes. 5) Agnostic spec if requested. 6) What to customize.
```
