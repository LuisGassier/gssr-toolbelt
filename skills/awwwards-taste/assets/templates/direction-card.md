# Direction Card Template

Use this as the lock-in artifact. Keep it to one screen. Everything built afterwards must be
traceable to a line here; if a new idea does not fit, revise the card explicitly.

> **Next step, before production code:** expand the locked direction into `design.md` using
> `assets/templates/design-md.md` (world sentence, tokens, anti-generic chrome table, act/scroll
> handoffs, dynamic-life/3D map, copy, a11y, budgets, kill list). See
> `references/11-design-md-first-and-live-teardown.md`.

```markdown
# Direction: [Name — 2–4 evocative words]
**One-line thesis:** [What the site is and the single feeling/idea it sells, ≤ 20 words.]
**Mode:** [greenfield | redesign] · **Stack:** [Next.js 16 / React 19 / Tailwind v4 / Motion /
GSAP / Lenis / R3F — or detected stack] · **Site type:** [showcase | product | e-commerce]

## World & rut
- **World / territory:** [Concrete cultural world: print shop, treatise plates, film title
  sequence, wayfinding, cartography, museum catalogue… + material family/families.]
- **Category rut left behind:** [What 90% of this category/AI default ships — and how this
  avoids it.]
- **Weird constraint:** [One rule only this world would produce.]
- **References analyzed:** [3–5 real references/objects with what specifically you take
  structurally, not to copy.]
- **Comp / style frame:** [path or description of generated/static comp analyzed]

## Audience & job
- Who lands here: [...]
- What they must understand in 3 seconds: [...]
- Primary action: [...] · Secondary: [...]
- What must stay (redesigns): [...]

## Concept
- **Idea:** [The creative mechanism that makes the site specific — e.g. "a printed treatise
  whose plates come alive as you turn them".
- **Metaphor / world:** [what the page *is* physically/culturally, not just a mood]
- **Signature moment:** [The one thing people remember and screenshot — one authored motion
  moment per act.]
- **What we refuse (bans):** [5 concrete clichés/AI-era tells this direction never uses.]

## Visual system
- **Style family:** [from style atlas + any blend, with the exact mix]
- **Palette (tokens):** field `oklch(...)` / surface / ink / ink-soft / line / accent / states
- **Typography:** display [face + weight + treatment] · text [face] · accent [mono/italic]
  · scale notes [hero clamp, ratio]
- **Grid & layout stance:** [editorial 12-col asymmetric 5/7 · margins clamp(...) · max width]
- **Material / surface:** [paper grain, night glow, glass restraint, chrome…]
- **Imagery / illustration / 3D:** [art direction, grade, crop ratios, source or generation]
- **Radii / borders / shadow language:** [...]
- **Iconography:** [...]

## Motion & interaction
- **Motion concept (one line):** [e.g. "pages arrive like sheets pulled from a press"]
- **Tokens:** durations [micro / UI / reveal / cinematic] · easings [primary out-expo,
  secondary in-out, spring for pointer]
- **Scroll composition:** [≥3 distinct scroll mechanics incl. one direction/space change;
  chapter → mechanic → what changes in space/state → handoff to next chapter; see
  `awwwards-motion` scroll composition map]
- **Signature interactions:** [cursor states, magnetic elements, hover media previews…]
- **WebGL role / approach:** [none | accent | protagonist — asset-first or shader-first;
  world-specific visual (not primitives kit); poster/fallback; budget]
- **Reduced motion:** [what changes: no scrub/parallax, opacity/instant, static poster]

## UX ambition
- **Default patterns being replaced:** [e.g. contact form → one-question-at-a-time dialogue]
- **Ambition level per flow:** [L1 restyle / L2 interaction-model change / L3 ritual]
- **Boldness budget:** [at most 1–2 L2+ moments: where]
- **Accessibility contract:** [keyboard path, SR semantics, touch/mobile fallbacks]

## Build
- **Stack decisions:** [deps + why; what we deliberately do not add]
- **Page beats:** [see beat sheet]
- **Performance budget:** [LCP target, JS budget for motion/3D, image policy]
- **Open questions / assumptions:** [...]
```

## Direction-set format (when in Explore mode)

Offer **three genuinely different directions**, not three shades of one. Each is 6–10 lines:

1. **Name** + **world/territory** (concrete place/artifact, e.g. "Taller de láminas —
   treatise plates + risograph ink") — not just an atlas family.
2. **Thesis** (one sentence) + **weird constraint** (one rule only this world would produce).
3. **Why it fits the brief** (audience's real scene/cultural home + goal, not just taste)
4. **First viewport** (what fills 1440×900, what is understood in 3 seconds)
5. **Palette + type + material** (one line each; from the world, not category default)
6. **Visitor path / scroll composition** (≥3 mechanics incl. direction/space change + chapter
   handoffs) + **signature moment** (one authored motion moment per act)
7. **3D/WebGL or craft move** (asset-first/shader-first; or type/print/canvas if 3D isn't
   needed; never primitives kit)
8. **UX move** (content-derived interaction; passes anti-gimmick test)
9. **Refusals** (what this direction never does, incl. AI-era tells it leaves behind)
10. **Comp / risk / cost** (comp path, build/perf/content needs) + **Best if…**

End with a recommendation: "I recommend **X** because…". Then wait for the user's choice in
Explore mode; in Direct mode, pick and proceed while stating the choice. Never present three
directions that share the same world skeleton, palette or scroll mechanics.
