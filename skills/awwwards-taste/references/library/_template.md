# <Name> — <one-line mechanism>

- **id:** `<kind>-<slug>` · **kind:** site | own | reg · **url:** … · **captured:** YYYY-MM-DD · **by:** …
- **surface:** landing | experience | app | flow | component
- **axes:** style · realism (0–4) · layout paradigm · motion philosophy (see `art-axes`)
- **recognition:** award / year if any · **tech seen:** …

## Mechanism (one sentence, no style words)
What the visitor does and what the interface does back.

## First viewport
What fills it, what moves, where the primary action is, what is *not* there (no hero/nav?).

## Journey or states
Ordered list of the states a visitor passes through, one line each, with what triggers the change.

## Layout and navigation
How the page/app is organised; what replaces navbar/hero/footer; how a person knows where they are.

## Type, colour, material
Roles (display / text / accent), measured sizes, palette logic, surface and light.

## How it is made
The carrier of each important image (type, shader, photo, model, illustration), libraries, and what
a person without Blender would use to reach the same effect.

## Motion and interaction
Easing and durations (measured), cursor behaviour, hover/focus/press, scroll mechanics, loaders,
transitions, sound.

## Take / do not take
- **Take:** the transplantable mechanism.
- **Do not take:** the skin, assets, layout, copy.

## Known weaknesses
Where it fails (contrast, mobile, performance, no-JS), or the jury's tells for own builds.

## Pixel teardown checklist
- [ ] Type specimens: family, size, weight, tracking, line-height per role, at 1440 / 768 / 390
- [ ] Colour tokens as seen (hex/oklch) and where each is used
- [ ] Spacing and grid: margins, gutters, max width, rhythm
- [ ] Every interactive element: default, hover, focus-visible, active, disabled
- [ ] Cursor: native or custom, per-element changes, magnetic or trailing behaviour
- [ ] Scroll: native or virtual, pinning, snap, progress device, what is sticky
- [ ] Loader and page transitions: duration, easing, what is hidden behind them
- [ ] Imagery: format, size, crop, grade, how it is revealed
- [ ] Motion timings: duration + easing per interaction (copy from DevTools, do not eyeball)
- [ ] Mobile 390: what is recomposed, not just scaled
- [ ] Reduced motion / no JS: what a visitor gets
- [ ] Accessibility: focus order, labels, contrast spots
- [ ] Performance seen: LCP element, heavy assets, libraries in the bundle
