# Direction Lock + Style Anchor — [Project]

> Fill this before generating or coding any frame. Copy the two fenced blocks verbatim into every
> section prompt (see `assets/templates/section-prompt.md`). One file per pack.

## 0. Pack identity

- **Project / brand:** [name, what it is]
- **Brief in one line:** [what the page must do and for whom]
- **Pack scope:** [N frames · landing page / full site / one section]
- **Medium:** [image generation · static HTML/CSS frames · mixed]
- **Tool / model:** [name + version, or "none — static frames"]
- **Date / owner:** [YYYY-MM-DD · name]

## 1. Direction Lock

```text
DIRECTION LOCK — [project]
- World: [one sentence, concrete objects/setting — no genre adjectives]
- Audience/job: [who lands; what they must feel and do within 3 seconds]
- Palette: [role #HEX NN%, role #HEX NN%, ...] (max 5 roles, shares ~100%)
- Typography: [display face + weight/treatment / text face / label face; no mono unless justified]
- Material & light: [...]
- Composition spine: [...]
- Motion promise: [...]
- Must never include: [10 concrete banned visuals/copy patterns for this brief]
```

## 2. Style Anchor (constant across frames)

```text
STYLE ANCHOR — [project]
- Palette roles: [...]
- Type pairing + scale: [...]
- Radius logic: [...]
- Image grade/treatment: [...]
- CTA family: [...]
- Icon/illustration mood: [...]
- Copy tone: [...]
- Density signature: [...]
- Invariants (never change): [...]
- Allowed variation (per frame): [...]
- Forbidden drift (never appear): [...]
```

## 3. Invariants vs variation

| Invariants (same in every frame) | Allowed variation (chosen per frame) | Forbidden drift (regenerate if seen) |
| --- | --- | --- |
| [palette tokens + accent share] | [composition anchor] | [new hues / gradients] |
| [type roles + ratios] | [background mode] | [extra typefaces] |
| [material/light] | [CTA treatment within family] | [glass / neon / blobs] |
| [signature object/device] | [scale/density] | [stock photos / device frames] |

## 4. Lineage (consistency mechanics)

- **Establishing frame:** [id + file, e.g. `00-hero`]
- **Reference method:** [hero image attached as style reference on frames 2..N · none supported]
- **Seed:** [value · "tool has no seed support"]
- **Reference images from outside this pack:** [none · licensed client refs: source + licence]
- **Consistency notes:** [anything the tool cannot do; how continuity is verified at 50%]

## 5. Self-tests before approving this lock

- [ ] **Swap test:** pasting a competitor's name breaks the concept.
- [ ] **Squint test:** at 10% zoom one focal area, one rhythm and one accent are nameable.
- [ ] **Signature test:** five specific elements a visitor would describe or screenshot: [list 5].
- [ ] **Token test:** palette hexes / type roles / spacing are named here and will be tokens in
      `design.md`; no hardcoded purple/glass/default radius.
- [ ] **No borrowed skin:** direction comes from the brief's world; no competitor layout,
      assets, copy or palette lifted from a live site.

## 6. Ratified decisions

| Decision | Rationale | Date |
| --- | --- | --- |
| [e.g. "All corners 0px; ticket arch only on CTA"] | [why it serves the world] | [YYYY-MM-DD] |
