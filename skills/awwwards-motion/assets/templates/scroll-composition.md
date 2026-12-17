# Scroll Composition Template

Page-level scroll script: decide axes, space changes, and handoffs before coding. Fill together
with `assets/templates/motion-score.md`. Reference:
`references/09-scroll-composition-and-handoffs.md`.

```markdown
# Scroll Composition — [Project / page] · Direction: [Name]
**Page type:** [signature/showcase | campaign | editorial | product | other]
**Scroll owner:** [Lenis / native / ScrollSmoother] · **Motion metaphor (one line):** [e.g. "Scroll turns a page, then crosses the shelf sideways."]
**Direction-changing act(s):** [list the ≥1 axis/space-changing acts]
**Distinct scroll mechanics count:** [≥3 for signature/showcase] → [1) ... 2) ... 3) ...]

## 1. Composition map (one row per chapter, DOM order)
| # | Chapter | Scroll axis / direction | Trigger · pin · scrub | What changes in space or state | Handoff into next chapter | Focal motion (one thing) | Reduced-motion substitute | Mobile behavior |
|---|---------|-------------------------|-----------------------|--------------------------------|----------------------------|--------------------------|---------------------------|-----------------|
| 1 | Hero | Vertical | Load + scroll release, no pin | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |

## 2. Handoff map (one row per seam)
| Seam | Contract (zoom-through / wipe / overlap-stack / shared-element / cut) | Persistent element across seam | Exit/enter overlap (timing) | Reverse-scroll behavior | Notes / risks |
|------|-------------------------------------------------------------------------|--------------------------------|------------------------------|-------------------------|---------------|
| 1→2 | | | | | |
| 2→3 | | | | | |
| 3→4 | | | | | |
| 4→5 | | | | | |

- No dead scroll gaps: [where the next chapter's motion begins relative to the last pin]
- No double-pinning conflicts: [pins separated by which vertical chapter / gap / master timeline]

## 3. Direction budget & pacing
- Pinned / kinesthetic acts: [count, location] (target 2–3; never back-to-back)
- Horizontal run lengths: [viewport heights or track widths; cue provided]
- Quiet vertical chapters: [which, why, and their single small persistent cue]
- Total scroll budget before footer: [≈ viewports] (target ≤ ~8–10)
- Gimmick test — meaning of each axis change:
  - [Act] → [one-sentence meaning]
  - [Act] → [one-sentence meaning]

## 4. Fallback plan
- **Mobile (<768 px):** [which pins/scrubs removed; native horizontal scroller; zoom-through → cut]
- **Reduced motion:** [per-chapter static final states; no pin/scrub/parallax]
- **No JS / failed chunk:** [all chapters readable in normal vertical flow; nothing clipped/hidden]
- **Resize / font load:** [invalidateOnRefresh + ResizeObserver; refresh triggers]

## 5. Implementation notes
- Horizontal pin: [track element, distance function, end function, anticipatePin, cleanup]
- Seam transitions: [trigger, element, property, scrub, destination present in DOM]
- Sticky stack / steps: [sheet count, sticky offsets, progress owner, inert covered controls]
- matchMedia branches: [desktop / tablet / mobile / reduced — what each owns and cleans up]
- Accessibility: [anchor offset, keyboard path through horizontal track, focus visibility, no hijacked scroll]

## 6. QA
- [ ] Scroll composition map complete; ≥3 distinct mechanics; ≥1 direction/space-changing act
- [ ] Every seam has a named handoff contract and a persistent element
- [ ] Contact sheet / recorded scroll pass (12–24 frames) reviewed for whole sequence, not just sections
- [ ] Reverse scroll bottom→top: tracks rewind, masks close, stacks unstack, nothing stuck
- [ ] Resize 1440→1024→768→390 while mid-seam; rotate; no gaps, overlaps, or stale track distance
- [ ] Mobile 390×844: each mechanic's fallback confirmed; page is not a vertical-only fade stack
- [ ] Reduced motion + JS off: page reads as a designed static composition; no hidden content
- [ ] Gimmick pass: each axis change has a one-sentence meaning
- [ ] No nested pins, no dead gaps, no double-pinning conflicts; console clean; cleanup on unmount
```
