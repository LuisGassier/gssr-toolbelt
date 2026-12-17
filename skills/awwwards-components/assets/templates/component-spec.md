# Component Spec Template

Use for every bespoke component generation. Keep the spec next to the component (or in the
handoff) so it can be reused, audited, and ported to another stack. For tiny primitives,
collapse to the headings marked essential (★).

```markdown
# [ComponentName]
★ **One-line purpose:** [What it makes the user feel/do, and where it belongs.]
★ **Archetype / family:** [text effect | interactive element | card/surface | background |
navigation | scroll section | hero block | overlay/feedback | WebGL/media]
★ **Technique:** [CSS only | Motion | GSAP | Canvas 2D | WebGL/R3F/OGL] — why this is the
lightest tool that achieves the effect.

## Fit
- **World / territory:** [micro-world this component speaks in; make, material, audience].
- **Anti-references / refusals:** [looks, motifs, category clichés it must not resemble].
- **This must not look like a component library:** [why it could only belong to this brand —
  logo-removal test, 2024-catalog test, content-derived interaction].
- **Use when:** [...]
- **Avoid when:** [...]
- **Pairs with:** [other patterns/tokens from the design direction]
- **Originality note:** [The specific idea/behaviour that makes it ours, not a clone of a
  known library component.]

## Anatomy (★)
DOM / layers from back to front, with semantic elements and accessible names:
1. Root: `<section|div|ul …>` — role, layout, overflow/clip behavior.
2. Visual layer(s): canvas/svg/pseudo-elements — `aria-hidden`, pointer-events.
3. Content layer: heading/body/labels/controls — real DOM.
4. Interaction/progress layers: pointer, focus, live region.

## Props / API (★)
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | — | Content; each item needs `id`, `label`, optional media. |
| `variant` | `'default' \| '…'` | `'default'` | Only variants with real visual/behavioural difference. |
| `as` / `className` | element / string | … | Composition and token overrides. |

Rules: smallest API that covers real use cases; no boolean explosion; no `any`; callbacks
named for what happened (`onSelect`, `onComplete`); controlled/uncontrolled only when needed;
accept `className` and spread rest props for layout integration; default to semantic native
elements.

## States & interactions
| State | Visual | Behavior | A11y/feedback |
| --- | --- | --- | --- |
| Idle | ... | ... | ... |
| Hover / pointer move | ... | rAF-throttled, no re-render storm | pointer-only enhancement |
| Focus-visible | ... | keyboard reachable | unmistakable ring |
| Active / dragging | ... | ... | keyboard alternative |
| Loading / submitting | ... | ... | `aria-busy`, live text |
| Reduced motion | ... | no loops/scrub/autoplay | `prefers-reduced-motion` path |

Include **keyboard map**, **touch behavior**, and **screen-reader output** explicitly.

## Tokens & responsive
- **Consumes:** [CSS variables / Tailwind theme tokens: color roles, type roles, spacing,
  radii, motion durations/easings]. No hardcoded hex values.
- **Variants by container:** fluid sizing (`clamp`, container queries) rather than fixed px.
- **Mobile:** what collapses, what becomes tap/drag-to-scroll, minimum target size
  (≥ 24px, prefer 44px), no hover dependency.
- **Dark/light:** both derived from semantic tokens.

## Motion
- **Params:** duration(s), easing(s), stagger, distance, spring values; loops pausable.
- **Properties:** transform/opacity/clip-path only; GPU-friendly.
- **Reduced motion:** exact substitution.
- **Cleanup:** rAF/listeners/observers/timelines destroyed on unmount; SSR/hydration safe.

## Performance budget
- Dependencies added: [list + approximate size] · JS/CSS impact: [small/med]
- Per-frame work: [none / transform-only / rAF / canvas / WebGL DPR cap]
- Lazy/offscreen strategy: [IntersectionObserver, dynamic import, preload assets]
- Assets: [optional media with formats, sizes, poster/fallback]

## Stack-agnostic recipe (★)
Condense the component to a portable spec any stack can implement:
- **Structure:** [HTML skeleton]
- **Behaviour:** [state machine / events / thresholds / math]
- **Motion params:** [tokens above]
- **Fallback:** [no-JS / reduced-motion / touch]
- **Acceptance checks:** [observable behaviours]

### Vanilla recipe (when target is not React — concise but runnable)
```html
<!-- semantic markup skeleton with data hooks -->
```
```css
/* tokens + state styles + reduced-motion query */
```
```js
/* minimal state + event listeners + cleanup (no framework) */
```

## Usage
```tsx
<ComponentName items={...} variant="..." />
```
Include a short demo page snippet and realistic content (not lorem ipsum).

## QA checklist (★)
- [ ] Passes the world-fit tests in `references/10-world-fit-and-anti-slop.md` (logo removal,
  no library look or AI-era tics, content-derived interaction, necessity).
- [ ] Rendered result and all states inspected in a browser (or unverified risk stated).
- [ ] Looks intentional in the target direction (not generic card + gradient).
- [ ] Keyboard-only, screen reader, touch, reduced-motion paths verified by reasoning/test.
- [ ] No layout shift; clamped fluid sizes; no horizontal overflow at 360px.
- [ ] No unused props, dead code, unused deps, console logs; TS strict passes.
- [ ] SSR/hydration safe; cleanup complete; loops stop offscreen/hidden.
- [ ] Contrast AA on final tokens; focus visible; semantic DOM first.
- [ ] Original implementation — not copied from a registry/library; credits noted for any
      external assets or inspiration where required.
```
