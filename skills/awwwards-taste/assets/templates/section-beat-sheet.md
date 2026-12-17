# Section Beat Sheet Template

Fill this before writing components. One row per scroll beat. If a beat has no distinct job,
delete it. Label signature moments and keep them to 1–2 per page.

```markdown
# Beat sheet — [Project] · Direction: [Name]
**Page arc:** [Hook → Tension → Story → Proof → Offer → Action]
**Primary conversion path:** [what the user does: CTA label lands at section ...]
**Total beats:** [6–10] · **Signature moments:** [beat numbers]

| # | Beat / Job | Trigger | Layout stance | Focal element | Content (real copy ref) | UX move | Motion beat | WebGL / media | Linked assets |
|---|-----------|---------|---------------|---------------|-------------------------|---------|-------------|---------------|---------------|
| 01 | Hook — what/for whom/why | First viewport | [poster / split 7/5] | [H1 + object] | [H1, sub, CTA in content.md] | [e.g. interactive variant picker] | [staged line mask reveal 900ms] | [accent: hero shader / poster image] | hero.avif, noise.glsl |
| 02 | Tension — the belief | Scroll into view | [...] | [...] | [...] | [...] | [...] | [...] | [...] |
| 03 | Story — how it works | Pinned 300vh | [sticky media + steps] | [...] | [...] | [steps change visual] | [scrub progress 0→1] | [3D or image sequence] | [...] |
| ... |

## Pacing notes
- Dense ↔ spacious rhythm: [...]
- Where the scroll rests (a full-viewport pause without pinning): [...]
- Section transitions: [shared motif, color field shift, clip wipe…]

## Mobile choreography
- What pins stays pinned: [...]
- What becomes a natural stacked flow / tap-driven: [...]
- Reordering / hidden decorative elements: [...]

## Reduced motion & no-JS fallback
- Static poster / first frame: [...]
- All content visible in normal flow: [...]

## Signature moment spec (per moment)
- Moment: [name, beat #]
- What the user sees / feels: [...]
- Trigger & range: [scroll start / end; hover; load]
- Tech: [GSAP ScrollTrigger pin + scrub · R3F scene · Motion layout animation]
- Performance budget: [canvas size/DPR, assets, JS estimate]
- Fallback: [static image / simplified CSS / instant state]
```
