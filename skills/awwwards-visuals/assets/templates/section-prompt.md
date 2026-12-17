# Section Prompt Scaffold

> One prompt per frame. Copy parts 1–9 in order (see
> `references/02-prompting-and-consistency.md`). Parts 1–4, 7 and 8 are identical in every
> prompt of the pack; only `X`, `N`, the frame pick, the content block and the save path change.
> Fill the Direction Lock and Style Anchor blocks from `assets/templates/direction-lock.md` and
> keep them verbatim.

```text
[1 ROLE]
You are an art director producing an implementation-ready website section comp — not mood
art, not a wireframe, not a device mockup.

[2 HARD OUTPUT RULE]
This is Section [X] of [N]: one horizontal frame for "[section label]" only.
Aspect [16:10 / 16:9 / 21:9], target [1600x1000] px. Flat screenshot of a web page.
No collage, no multi-section board, no browser chrome, no device frame, no captions.

[3 DIRECTION LOCK + STYLE ANCHOR — verbatim, do not paraphrase]
DIRECTION LOCK
- World: [...]
- Audience/job: [...]
- Palette: [...]
- Typography: [...]
- Material & light: [...]
- Composition spine: [...]
- Motion promise: [...]
- Must never include: [...]

STYLE ANCHOR
- Palette roles: [...]
- Type pairing + scale: [...]
- Radius logic: [...]
- Image grade/treatment: [...]
- CTA family: [...]
- Icon/illustration mood: [...]
- Copy tone: [...]
- Density signature: [...]
- Invariants: [...]
- Allowed variation: [...]
- Forbidden drift: [...]

[4 DIALS — 1 to 10]
Design variance [8] · Visual density [4] · Art direction [8] · Image priority [8] ·
Spacing generosity [7] · Layout variation [8]

[5 FRAME PICK — only these may differ from other frames]
- Composition anchor: [e.g. off-grid-collage]
- Background mode: [e.g. full-bleed-image]
- CTA treatment: [e.g. inline-underline-arrow]
- Scale/density: [giant / mid / mini]
- Grid break: [yes/no]
- Second-read moment: [one item, or "none"]
- Motion-implied cue: [optional hint, or "none"]

[6 CONTENT — render exactly these strings and no others]
- Headline: "[headline]" (≤10 words)
- Supporting line: "[line]" (≤20 words)
- Primary action: "[CTA label]" (≤5 words)
- Secondary text link: "[optional label]" or "none"
- Nav / footer labels: ["Work", "Editions", ...] or "none"
- Sample flag: [real copy | SAMPLE placeholder — label in review, not in the image]

[7 CRAFT RULES]
One focal point; the eye enters at [entry point] and exits toward [next action].
Display type dominates, text face reads comfortably, labels are quiet. Generous margins as in
the composition spine. Maximum three text groups in the frame. High contrast; accent used on
≤15% of the area. Headline, supporting line and CTA must read clearly when the frame is viewed
at 50% size. Keep imagery/material consistent with the Style Anchor.

[8 NEGATIVE — no exceptions unless listed in the Style Anchor]
NEGATIVE: no device frames, no browser chrome, no real-world logos or screenshots, no collage
or multi-section board, no extra text beyond CONTENT, no purple-blue or rainbow mesh
gradients, no neon glow, no glassmorphism, no floating 3D blobs, no stock-photo people, no
lorem ipsum, no fake dashboards, counters or testimonials, no cards inside cards, no pill
buttons unless the CTA family says so. Additional for this brief: [must-never items].

[9 OUTPUT + SAVE SPEC]
Save as [frames/00-hero.png]. Label: "Section [X] of [N]: [label]".
Requested size [1600x1000]; report actual output size. If a reference image is attached, it is
the approved establishing frame — keep its palette, type, material and light.
```

## Variants

- **Establishing frame (first call):** omit "If a reference image is attached"; add "This frame
  defines the visual language for the pack."
- **Subsequent calls:** attach the approved establishing frame as the style reference and keep
  the seed identical. If the tool cannot attach references or fix seeds, delete that clause and
  note "no reference/seed support" in `direction_lock.lineage`.
- **Full-bleed or oversized frames:** state which object fills the frame and where type sits
  ("headline sits in the lower-left third over paper field; figure bleeds off the right edge").
- **Static frame fallback:** do not send the prompt; build the frame from
  `references/04-static-frames-and-fallbacks.md` using the same frame pick and content block.
- **Regeneration after a failed check:** keep the prompt identical except the failed check as
  the correction under OUTPUT + SAVE SPEC ("Previous attempt failed legibility at 50%: shorten
  headline to two lines and enlarge display size 20%"). Never add "crop from previous frame".

## Negative-line quick reference

| Always banned | Allowed only when the Direction Lock says why |
| --- | --- |
| purple-blue / pink-orange / rainbow mesh gradients, neon halos, gradient headline text | low-chroma tonal gradients, single-hue atmospheric grade, soft vignette, editorial wash |
| glass panels, 3D blobs, glossy chrome for its own sake | material stated in the Style Anchor (e.g. foil sheet, embossing) |
| fake brands and AI verbs ("unleash", "elevate", "revolutionize", "next-gen", "seamless") | product nouns and verbs from the brief |
| fake metrics, fake logo rows, fake dashboards, placeholder Latin | one real proof element from the brief; `SAMPLE`-labelled copy in the plan only |
| device bezels, browser chrome, captions inside the image | — |
