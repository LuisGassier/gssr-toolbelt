# Flow & interaction patterns from the 36-prompt corpus

Distilled from the prompt corpus (`docs/recipe-pilot/all-prompts-comparison.md`, card `site-pokepal-bowl-builder.md`,
`site-haven-spatial-home.md`, `site-medusa-field-simulator.md`). Use with `forms-and-inputs.md`,
`feedback-states-and-copy.md` and `accessibility-contracts.md`.

## 1. One-stage assembly / ordering flow (`pokepal`)

A full-screen builder that replaces a default multi-step form with a spatial state machine:

- **Ordered steps with hard guards**: e.g. base first (`rice → toppings (max 8) → sauce strokes → side → finish`).
  Invalid drop order or wrong drop zone **never mutates state**; the item animates home and a 1.6s corrective
  toast names the next valid action ("Start with the base!"). The finish button is disabled until its exact
  precondition is met (base + ≥1 topping) and the UI says why.
- **Two ways to move every item**: press-drag and click-click; undo (Cmd/Ctrl-Z) pops a snapshot; Esc cancels a
  held item; state changes are snapshots so undo is exact.
- **Placement math as feedback**: clamp drops to the active region ellipse, nudge away from existing items
  (min normalised gap) so piles never hide each other, cap the count, z-sort by y, squash-settle. The geometry
  makes the interaction feel physical without physics.
- **Canvas paint overlay**: strokes drawn on a 2D canvas clipped to the active region, stored as normalized
  point arrays (under-stroke, colour, highlight); ignore strokes under 4 points; bottle/cursor tips while drawing.
  Must have a non-pointer fallback (preset drizzle buttons / keyboard options).
- **Finale as strict sequence**: finish button → particle rain → receipt slides in printing lines at 110ms with
  a count-up total → delivery/pickup radio recounts → checkout card over blurred page → confirmation with a tick,
  order number and reset. Every step answers "what happened / what next".
- **Corpus gaps to fix**: the source prompt is pointer-only, `cursor:none`, has no reduced-motion handling and only
  scales a 16:9 stage on phones. Replace with keyboard focus order, labelled controls, live-region announcements
  (`aria-live="polite"` on toasts and totals), 44px touch targets and a real portrait layout.

## 2. Independent widgets coupled to a live scene (`haven`)

A dashboard over a live background plate (room video, scene, map):

- **Every control has a visible cause→effect**: brightness slider dims the live video and sun glow; room tabs
  wipe the camera feed, roll titles and re-animate the dial; a "scene" pill runs several controls in sequence
  and reports the result in a toast; toggling lights disables/greys dependent controls.
- **Drag controls need equivalents**: SVGs are nice for dials/sliders, but add `role="slider"`, `aria-valuemin/max/now`,
  arrow/Home/End keys, pointer capture and a visible numeric readout. Never make an SVG drag the only path.
- **State model**: primary continuous value (brightness) + discrete secondary states (room, switches, playing,
  expanded tile); persist nothing the user did not ask to save. `?rec` (cursor circle + clock-stepped video) is a
  useful deterministic capture hook.
- **Contrast over live media**: white ghost text on 28px-blur glass over bright footage fails contrast; add an
  opaque/near-opaque plate or scrim behind text, measure contrast at the brightest frame, and reduce blur cost.

## 3. Multi-value instruments (`medusa`, `rime`)

- **One playhead / one product state drives all readouts**: values derived analytically from the same `t` or angle
  avoid drift between 3D scene and HUD; scrubbing/seek is exact in both directions.
- **Scrub controls must be keyboard operable**: `role="slider"` with `tabindex`, arrow-key handler and
  `aria-valuemin/max/now` (the source prompt forgot the key handler). Provide pause/play buttons with labels.
- **No tiny text**: mono labels at 5.6–7px on low-contrast teal are an accessibility failure; keep HUD labels
  ≥11–12px and measure contrast. Provide a low-power/static view (poster + key numbers) for reduced motion.

## 4. Review checklist for any prompt-derived flow

- [ ] Default keyboard path reaches every action; focus-visible ring visible; focus order matches visual order.
- [ ] Touch path exists for every drag/hover/pointer-paint interaction; targets ≥44px (except inline links).
- [ ] Reduced motion: state changes instant, no rain/spring/flight/toast slide, content still visible.
- [ ] Error/guard messages announced (`aria-live`), actionable, and clear (say what to do next).
- [ ] Undo or back exists for every destructive/accumulating action.
- [ ] No-JS or failed-script state leaves readable content and a working form fallback.
- [ ] Contrast measured on text over media/glass/canvas, including hover/disabled/error states.
- [ ] State persisted/restored deliberately; reset path obvious.
