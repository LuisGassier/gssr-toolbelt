# Direction Card Template

Use this as the lock-in artifact. Keep it to one screen. Everything built afterwards must be
traceable to a line here; if a new idea does not fit, revise the card explicitly.

```markdown
# Direction: [Name — 2–4 evocative words]
**One-line thesis:** [What the site is and the single feeling/idea it sells, ≤ 20 words.]
**Mode:** [greenfield | redesign] · **Stack:** [Next.js 15 / React 19 / Tailwind v4 / Motion /
GSAP / Lenis / R3F — or detected stack] · **Site type:** [showcase | product | e-commerce]

## Audience & job
- Who lands here: [...]
- What they must understand in 3 seconds: [...]
- Primary action: [...] · Secondary: [...]
- What must stay (redesigns): [...]

## Concept
- **Idea:** [The creative mechanism that makes the site specific — e.g. "an editorial issue
  that unfolds as a single continuous scroll".
- **Metaphor / world:** [magazine issue, museum wing, lab terminal, film reel, fabric bolt…]
- **Signature moment:** [The one thing people remember and screenshot.]
- **What we refuse:** [3–5 concrete clichés to avoid for this project.]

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
- **Scroll narrative:** [which sections pin, scrub, stack, pan; what triggers each]
- **Signature interactions:** [cursor states, magnetic elements, hover media previews…]
- **WebGL role:** [none | accent | protagonist — scene, budget, fallback]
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

1. **Name** + archetype (e.g. "Issue 04 — editorial/cinematic, type-led")
2. **Thesis** (one sentence)
3. **Why it fits the brief** (audience/goal link, not just taste)
4. **Palette + type + material** (one line each)
5. **Motion/scroll idea + signature moment**
6. **UX move** (one bold interaction)
7. **Risk / cost** (build complexity, perf, content needs)
8. **Best if…** (the condition under which it wins)

End with a recommendation: "I recommend **X** because…". Then wait for the user's choice in
Explore mode; in Direct mode, pick and proceed while stating the choice. Never present three
directions that share the same layout skeleton and palette.
