# Motion Score Template

The motion equivalent of a beat sheet: decide the choreography before writing animation code.
One row per animated view/beat. If a row cannot name a purpose, delete the motion.

```markdown
# Motion Score — [Project / page] · Direction: [Name]
**Motion concept (one line):** [e.g. "Pages arrive like sheets pulled from a press;
scroll reads like turning a magazine."]
**Signature beat:** [which section/moment carries the drama]
**Libraries:** [GSAP + ScrollTrigger + Lenis | Motion | CSS only | View Transitions] ·
**Smooth scroll:** [Lenis / none] · **Reduced motion:** [global strategy]

| # | Beat / element | Purpose (orient/narrative/causal/continuity/spatial/emotion) | Trigger & range | What moves + property | From → to | Duration / stagger / scrub | Easing token | Focal point | Reduced-motion substitute | Cleanup / perf notes |
|---|----------------|---------------------------------------------------------------|-----------------|------------------------|-----------|------------------------------|--------------|-------------|---------------------------|---------------------|
| 1 | Hero H1 lines | Narrative hook | Load (after fonts/first paint) | Mask reveal, translateY 100%→0 | below mask → in place | 0.9s, stagger 0.08s | ease-out-expo | H1 | Visible instantly / 150ms opacity | SplitText/line masks only; no layout anim |
| 2 | Hero media | Continuity of entrance | Load +0.25s | clip-path inset 20%→0, scale 1.08→1 | cropped → full | 1.1s | ease-out-expo | media | Static full image | transform/clip only; image preloaded |
| 3 | Story chapter | Narrative | Scroll: pin start "top top", end "+=250%" | Pin section + scrub visuals | step 0→1 | scrub 1 | linear | changing media | Natural flow, all visuals visible | invalidateOnRefresh; kill on unmount |
| ... |

## Global motion tokens used
- Durations: [...] · Easings: [...] · Stagger: [...] · Travel: [...]

## Mobile choreography changes
- [Which pins/scrubs are removed or shortened; what replaces them]
- [Touch-specific behavior: no hover dependency; drag/scroll alternatives]

## Reduced-motion plan
- [Which patterns swap to instant/opacity; how hero/story still communicate]
- [CSS media query + Motion/GSAP runtime checks used]
- [Is content visible if JS fails? Where]

## Performance plan
- [Properties animated, single rAF ownership, will-change list, offscreen pause, lazy heavy chunks]
- [Image sequence / video / WebGL budgets if any]
- [ScrollTrigger refresh triggers: fonts, images, resize, route; ResizeObserver for horizontal pins]

## QA script
- [ ] Scroll fast top→bottom→top, reverse mid-pin, click anchors, resize while pinned
- [ ] Keyboard-only: focus visibility, no obscured focus, skip links work, overlays trap/restore focus
- [ ] Reduced motion on: everything readable/usable, no loops/scrub/auto transitions
- [ ] JS disabled / slow 3G: content visible, no opacity:0 traps
- [ ] Mobile 390×844 full scroll: no jank, no horizontal overflow, pins release, no blocked scroll
- [ ] Console clean; route changes unmount/kill all triggers/listeners/rAF/observers
```
