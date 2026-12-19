# Chrome UX Contracts — Navigation, Menus, Footers, Tabs, Carousels and Forms (v1.2)

## Contents

- 1. Masthead / top rail
- 2. Mobile programme overlay
- 3. Footer / curtain call
- 4. Scroll-synced tabs / carousels
- 5. Form stationery
- 6. Chrome state test matrix

When chrome is redesigned as world objects (playbill tabs, ticket CTA, programme overlay,
crank footer, ticket form, scroll-synced carousel), usability is preserved through explicit
contracts. The novelty lives in the object and its states; the underlying semantics stay
native.

## 1. Masthead / top rail

- **Role:** where am I, where can I go, what is the main action. Keep the primary action visible
  and distinct; don't let nav compete with the hero focal point.
- **Active section:** update `aria-current="location"` + a visible state that isn't colour-only
  (tab drops, fills, needle moves). Determine from viewport-centre section detection; use one
  observer/scroll calculation, not one per link.
- **Hide-on-scroll:** allowed only when scrolling down past the hero, never when focus is inside
  the header, never when a menu is open, never at the bottom where the user may need CTA.
  Re-show immediately on scroll up or focus. Keyboard users must always be able to return.
- **Anchor offset:** pinned sections land on their sticky start (heading has padding for the
  fixed bar); non-pinned anchors must not be obscured by it. Test every nav link; verify heading
  top ≥ bar height + small gap.
- **Progress rail:** `aria-hidden`, non-essential; never the only indication of position.

## 2. Mobile programme overlay

- Trigger: real `<button>` with `aria-expanded` + `aria-controls`; label stays "Programa"/"Menú"
  with lines morphing to an X (label still present).
- Overlay: `role="dialog" aria-modal="true"` + `aria-labelledby` title; `hidden` when closed;
  close button focused on open; Tab/Shift+Tab trapped inside; Escape and close return focus to
  the trigger; body scroll locked and Lenis stopped while open.
- Link click: close the overlay **without** restoring focus to the trigger before navigation;
  let the anchor handler scroll to the target (and close Lenis lock first). Verify each link
  lands with title below the bar; for same-page hash update history.
- The sheet is scrollable if content exceeds `100svh`; safe-area padding bottom; close remains
  visible/reachable near the top. No hover-only affordances; act links ≥44px tall.
- Under no-JS, the trigger does nothing; provide a fallback path (nav hidden on mobile is not
  acceptable if footer index is the only nav — keep footer index as fallback, or use a `<details>`
  menu). At minimum footer anchors remain reachable.

## 3. Footer / curtain call

- Contains real landing content: contact path, note about sample/demo status, index, credits.
  Not just social icons + copyright.
- Disclosure (credits/types): `<button aria-expanded aria-controls>`; panel `hidden`; cue text
  changes ("Ver programa" / "Ocultar programa"); keyboard focus remains on trigger; panel
  content selectable; no focusable content disappears; hidden panel not in tab order.
- Crank / "back to top": real `<button>` with clear accessible name; uses the single scroll
  driver (Lenis) or native smooth/auto depending on reduced motion; after activating, move
  focus to the main heading or top link? Common accepted: scroll to top and focus the brand/
  skip destination; at minimum keep focus visible and allow normal Tab order. Ensure the
  button isn't clipped by overflow hidden.
- If a 3D scene sits behind the footer, keep text/playbill on a solid or scrimmed plate; goal
  contrast ≥ 4.5:1 (axe check with open credits too).

## 4. Scroll-synced tabs / carousels

- Pattern: `<div role="tablist" aria-label="...">` with `<button role="tab" id="tab-N"
  aria-controls="panel-N" aria-selected tabindex>`; panels are `<div role="tabpanel"
  id="panel-N" aria-labelledby="tab-N" tabindex="0">`. (Don't put `role="tabpanel"` on
  `<article>` — axe flags `aria-allowed-role`.)
- Roving tabindex; ArrowRight/Down next, ArrowLeft/Up previous, Home/End first/last; activation
  automatic since scroll/state updates cheaply. Focus stays on the newly active tab.
- **Scroll sync:** desktop pinned section progress maps to active index; clicking a tab/arrow
  calls scrollTo(targetProgress) rather than only toggling DOM. DOM panel, counter, ruler and 3D
  wheel update from the same source. Polite live region (`aria-live="polite"`) announces the
  station name only on explicit user navigation.
- **Mobile fallback:** all stations visible in a native horizontal snap rail or stacked; tabs
  scroll the rail to the selected card and update with rail scroll. Do not hide non-active
  cards with CSS when there is no JS/motion logic; scope hiding to `.js` + motion states.
- **Reduced motion:** keep tabs/arrows functional without scroll animation or 3D; show
  selected panel/stacked panels; no infinite gear spins (CSS media query).
- **Counter/ruler legibility:** if the 3D scene has bright hardware behind the counter, give the
  counter an opaque paper/ticket chip or move it; test in screenshots.

## 5. Form stationery

- Keep native `<form>`, `<label for>`, `<input>`, `<select>`, `<textarea>`, `<fieldset>`/
  `<legend>`, real checkboxes. Visual stamps are label + hidden input with `:focus-visible`
  ring on the visible stamp; checked state visible without relying on color only (box fill/
  border/pressed transform).
- Add `novalidate` if using custom validation; on submit validate, show inline errors tied via
  `aria-describedby`, set `aria-invalid="true"`, move focus to first invalid field. Error text
  explains the fix in Spanish/voice, not just "campo inválido".
- On valid submit: hide nothing permanently; reveal receipt with `role="status"` (or
  `aria-live=polite`), move scroll to receipt (verify it ends inside viewport, receipt top
  ~100–170px, not clipped/overshot), stamp animation respects reduced motion. Provide an "Editar
  la orden" button that hides the receipt and focuses the first input; editing any field also
  clears stale receipt.
- Demo honesty: visible disclaimer near CTA and footer; never claim the email was sent.
- Selects: native, styled with chevron; options with labels use `selectOption({label})` tests.
  Inputs font-size ≥16px on mobile; textarea resize allowed; max-width 100%.

## 6. Chrome state test matrix

| Surface | Tests |
| --- | --- |
| Masthead | click every link → headings visible below bar; active tab updates; hide/show; focus inside header; 1020px breakpoint (no overlap) |
| Mobile menu | open (focus close), Tab cycle, Escape (focus trigger), click link (scroll + menu closed), 390×844 no overflow, body scroll restored |
| Carousel | tabs click → progress scroll + active; arrows wrap; Arrow/Home/End keyboard; mobile rail scroll sync; reduced-motion tabs work |
| Drawers | click + Arrow/Home/End; only active panel visible in accessibility tree (hidden on others); focus returns to tab; `is-entering` doesn't hide content |
| Form | empty submit → two errors + first focus; fix field clears; uncheck all pieces error; success → receipt visible/focused/scroll inside viewport; edit → back to name focus |
| Footer | credits toggle (aria-expanded + hidden + cue); crank scrolls to top; all index links resolve; contrast in dark + open credits |
| Global | skip link visible on focus; no horizontal overflow 360–1920; axe 0 on each state; console clean; reduced motion + no-JS still usable |

**Anti-gimmick rule:** if the chrome mechanic needs a tutorial, it's not usable; if stripping the
skin leaves no behaviour change, it's just styling; if stripping the world leaves the same
default bar/columns, it's not chrome craft. Keep the conventional fallback reachable (footer
index, native form, semantic tabs).
