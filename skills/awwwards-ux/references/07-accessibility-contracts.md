# 07 · Accessibility Contracts

## Contents

- 7.1 WCAG 2.2 criteria that bite non-standard UX
- 7.2 APG patterns and when native is right
- 7.3 Keyboard maps
- 7.4 Direct-input and non-drag fallbacks
- 7.5 Screen reader announcement rules
- 7.6 Drag, touch, motion and low-power
- 7.7 Testing script (run before delivery)
- 7.8 Common failures in "creative" controls — and fixes
- 7.9 Sign-off checklist (per interaction spec)

A practical contract for non-standard UX: what every custom control, gesture, animation and flow must
guarantee before it ships. Companion to `00-reinvention-framework.md` and the state/copy guidance in
`06-feedback-states-and-copy.md`. Use this as the accessibility section of
`assets/templates/interaction-spec.md`; never as an afterthought.

**The contract in one screen**
1. **Native first.** Start from semantic HTML that works without JS; add custom behaviour as an
   enhancement over a native control or a documented APG pattern.
2. **One job, every modality.** Pointer, touch, keyboard and screen reader can all complete the task;
   drag/gesture has a button/keyboard path; hover info has focus/tap equivalents.
3. **Labels are visible and programmatic.** Every control has an accessible name that contains its
   visible label. Placeholder is never the label.
4. **State is exposed and not colour-only.** Checked, selected, expanded, pressed, current, invalid,
   busy and values are in the accessibility tree and in text/icon/border.
5. **Focus is visible, logical and never trapped or hidden.** After navigation, dialogs, step changes
   and errors, focus is deliberately placed and returned.
6. **Errors coach and preserve.** Cause + fix + suggestion, linked to the field, summarised, and no
   data is lost.
7. **Status is announced politely.** Use `role="status"` for updates and focus moves for new views;
   throttle noisy values.
8. **Size and spacing.** Targets ≥ 24×24 CSS px (AA) and ≥ 44×44 where practical; spacing keeps
   neighbouring targets unambiguous.
9. **Motion is optional and light.** Honour `prefers-reduced-motion`; pause/stop auto-moving content;
   no blocking animation or fake progress.
10. **Essential flows survive without JS, at 320 px, and at 200% zoom.**

---

## 7.1 WCAG 2.2 criteria that bite non-standard UX

Levels: A / AA are conformance targets; AAA items (2.3.3, 2.4.12, 2.5.5, 3.3.9) are marked where they
set a useful quality bar. "Verify" assumes manual testing plus a screen reader; automated scanners
catch only part of this list.

| SC | Level | Requirement in practice | Contract for custom UX | Verify by |
| --- | --- | --- | --- | --- |
| 1.3.1 Info & Relationships | A | Structure and relationships are programmatically available | Real headings, lists, tables, `fieldset`/`legend`, labels tied to controls; no fake div-buttons | Inspect accessibility tree |
| 1.4.3 Contrast (Minimum) | AA | Text 4.5:1 (3:1 for large text); UI text over imagery checked on every frame | Overlay text on media/hero/3D sits on solid panel or passes on all frames | Contrast checker per state/frame |
| 1.4.11 Non-text Contrast | AA | 3:1 for UI components and meaningful graphics | Control boundaries, focus ring, selected state, charts, swatches, icons | Sample colours in each state |
| 1.4.10 Reflow | AA | 320 CSS px width: no horizontal page scroll, no loss of content | Filmstrips/maps/tables scroll *inside* a labelled region with buttons; zoom reflows | 320 px viewport; 400% zoom |
| 1.4.12 Text Spacing | AA | User spacing overrides don't clip content | No fixed-height text containers; custom controls expand | Bookmarklet/override test |
| 1.4.13 Content on Hover/Focus | AA | Tooltips/popovers are dismissible (Esc), hoverable, persistent | Help popovers use a button trigger, not hover-only; Esc closes | Hover, focus, move pointer into popover |
| 2.1.1 Keyboard | A | All functionality operable by keyboard | Full task via Tab/Enter/Space/Arrows/Esc; canvas/map/drag/dial have keyboard paths | Keyboard-only run |
| 2.1.2 No Keyboard Trap | A | Focus can always leave a component | Dialogs/palettes trap only within modal until Esc; embedded frames have exits | Tab forward and backward out |
| 2.1.4 Character Key Shortcuts | A | Single-key shortcuts can be turned off, remapped, or only active on focus | ⌘K-style modifiers are fine; bare `/` or `c` only while the relevant field/widget has focus, or provide a toggle | Test with focus elsewhere |
| 2.2.1 Timing Adjustable | A | Time limits can be extended/turned off (with exceptions) | Real holds/session timeouts offer Extend; warn, don't silently expire | Let a hold expire |
| 2.2.2 Pause, Stop, Hide | A | Auto-moving/blinking/auto-updating content > 5 s has pause/stop/hide | Hero video, marquees, auto-rotating 3D/feeds: visible Pause; no autoplay loops | Find the Pause control; use it |
| 2.3.3 Animation from Interactions | AAA | Interaction-triggered motion can be disabled unless essential | `prefers-reduced-motion` kills parallax/scrub/springs; in-site toggle too | Emulate reduced motion |
| 2.4.3 Focus Order | A | Focus order preserves meaning and operability | Visual order = DOM order; opening panels move focus to heading/panel, not random divs | Tab through each flow |
| 2.4.7 Focus Visible | AA | Keyboard focus indicator is visible | Never `outline: none` without a `:focus-visible` replacement; 3:1 contrast, 2 px+ ring | Tab and screenshot every control |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Focused component is not entirely hidden by sticky headers/footers/overlays | `scroll-padding-top/bottom`; menus/docks/toasts never cover the focused field; contrast panels shrink on keyboard open | Tab through with sticky bars, zoom 200% |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | Focused component not hidden at all | Same, stricter: no partial overlap by author content | Same |
| 2.5.1 Pointer Gestures | A | Multipoint/path gestures have single-pointer alternatives | Pinch-zoom map → +/− buttons; swipe-only → Prev/Next; multi-finger not required | Touch test one-handed |
| 2.5.2 Pointer Cancellation | AA | Action fires on up-event, not down; can abort/reverse | Custom buttons/sliders/seat maps trigger on pointer up; down-event is never the commit; dragging commit needs clear affordance | Press down, drag off, release — nothing fires |
| 2.5.3 Label in Name | A | Accessible name contains the visible label text | "Add to bag" not "Add to basket icon"; icon+text buttons keep the text first | Voice control: "Click Send brief" |
| 2.5.7 Dragging Movements | AA | Any dragging function has a single-pointer (non-drag) alternative unless dragging is essential | Reorder → Move up/down buttons; brush/range → typed dates or sliders; seat/map pan → buttons; before/after → Show before/after buttons | Complete every drag task without dragging |
| 2.5.8 Target Size (Minimum) | AA | 24×24 CSS px, or enough spacing that a 24 px circle centred on it doesn't hit another target | Chips, swatches, steppers, close buttons ≥ 24 px with spacing; 44 px preferred on touch | Measure at 100%; touch test |
| 2.5.5 Target Size (Enhanced) | AAA | 44×44 CSS px | Use as the default on touch UIs; exceptions for inline text links | Measure |
| 3.2.2 On Input | A | Changing a control doesn't auto-change context unless the user was warned | Auto-applying filters okay; auto-submitting on last OTP digit, auto-redirecting locale, auto-advancing selects are not | Change values with keyboard |
| 3.2.6 Consistent Help | AA | Help mechanisms appear in the same relative order across pages | Chat/call/email/help links share one order in header/footer/help bar | Compare two pages |
| 3.3.1 Error Identification | A | Errors identified in text and described to the user | Cause adjacent to field + summary; icon + text + border; `aria-invalid` | Submit empty/invalid |
| 3.3.2 Labels or Instructions | A | Labels/instructions for inputs; no placeholder-only labels | Visible `<label>`; hints; non-standard controls explain operation and keyboard path | First-time use with zoom |
| 3.3.3 Error Suggestion | AA | Suggest a correction when known | "Did you mean maya@studio.com?"; show format examples | Trigger each error |
| 3.3.4 Error Prevention (Legal, Financial, Data) | AA | Reversible, checked, or confirmed for legal/financial/data submission | Read-back review with Edit links; confirm dialog for delete; undo for cart edits; no one-click irreversible charge | Run checkout/delete flows |
| 3.3.7 Redundant Entry | AA | Don't ask for the same info twice in one process (auto-populate or let user select; exceptions for re-entry/security) | Carry address/slot/identity across steps and KYC; "same as shipping" default | Back/forward through steps |
| 3.3.8 Accessible Authentication (Minimum) | AA | No cognitive function test (remembering/transcribing secrets, puzzles) unless an alternative, mechanism, object recognition, or personal-content option exists; paste and password managers allowed | Passkey/OTP/email link paths, paste allowed, `autocomplete="one-time-code"`, no puzzle CAPTCHAs; never block password managers | Paste a password/OTP; use passkey/manager |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | Stricter: removes object-recognition/personal-content exceptions | Prefer passkeys/OTP/email links as default | Flow review |
| 4.1.2 Name, Role, Value | A | Custom controls expose name, role, state, value | Use native or exact APG roles/states; update attributes on interaction; no ARIA where native exists | Accessibility tree per state |
| 4.1.3 Status Messages | AA | Status can be determined by AT without receiving focus | `role="status"` polite for saved/loaded/counts; `role="alert"` sparingly; logs with `role="log"` | SR-only run of async actions |
| 1.2.2 Captions / 1.2.3 Audio Description | A | Prerecorded video has captions; audio description or media alternative where visual info is needed | Testimonial reels and product videos: captions + transcript + descriptive alternatives | Turn captions on |
| 1.1.1 Non-text Content | A | Useful images have alt text; decorative ones are ignored | Gallery scene alt, hotspot buttons named, canvas has list equivalent, previews `alt`/description | SR image list |

---

## 7.2 APG patterns and when native is right

Native HTML gives you semantics, keyboard, focus and AT announcements for free. Build custom only when
the interaction model genuinely needs it — then follow the APG pattern exactly and keep the native
control as the fallback or the underlying input.

| Need | Native first | If custom: APG pattern (roles/states) | Non-negotiable rules |
| --- | --- | --- | --- |
| Show/hide detail (FAQ, filters, hints) | `<details><summary>` or button + hidden content | **Disclosure** (`<button aria-expanded aria-controls>`) | Don't auto-close siblings; hidden content uses `hidden`/`display:none`; trigger is a button, content is not a region with `aria-live` |
| Pick one value from many | `<select>` | **Select-only combobox** (button + `role="listbox"`) or **menu button** for actions | Never `role="menu"` for form values or site nav; options use `role="option"` + `aria-selected`; type-ahead included |
| Type to filter/select | `<input>` + `<datalist>` for simple hints; `<select>` otherwise | **Editable combobox** (input `role="combobox"`, `aria-expanded`, `aria-controls`, listbox with `aria-activedescendant`) | DOM focus stays in the input; options have stable ids; Esc closes; "No results" is exposed; don't use `aria-selected` on buttons |
| Pick several from a set | Checkboxes in `fieldset` | **Checkbox group** or **listbox** with `aria-multiselectable="true"` | Toggle buttons use `aria-pressed`, not `aria-selected`; Space toggles; counts in names |
| Choose one of a few (cards/swatches/segments) | Radios in `fieldset` + `legend` | **Radio group** (`role="radiogroup"` + `role="radio"`, roving tabindex) | Arrow keys move **and** select; checked item is the tab stop; selected state not colour-only |
| Continuous value (budget, seat count, zoom) | `<input type="range">` + `<input type="number">` | **Slider** (`role="slider"`, `aria-valuenow/min/max`, `aria-valuetext`) | Arrow keys step, Home/End extremes; `aria-valuetext` in user units; visible value; typed fallback |
| Modal task or palette | Native `<dialog>` (`showModal()`) or focus-managed layer | **Dialog** (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`) | Focus enters and is trapped; Esc closes; focus returns to invoker; background `inert`; visible close button |
| Non-modal side panel/sheet | Inline region | **Dialog (non-modal)** or complementary region | No focus trap for non-modal; Esc closes if dismissible; doesn't cover focused content |
| Switch between sibling views | Links/tabs with URL state | **Tabs** (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`) | One tab stop in tablist; Arrow Left/Right moves; activation on focus or Enter/Space (be consistent); panel labelled by tab |
| Instant on/off setting | `<input type="checkbox">` | **Switch** (`role="switch"`, `aria-checked`) | Label visible; Space toggles; only for immediate effect settings, not form submission |
| Action menu (not values, not nav) | `<button>` + list of links/buttons | **Menu button** (`aria-haspopup="menu"`, `aria-expanded`; `role="menu"`, `role="menuitem"`) | Arrow keys move, Esc closes and returns focus, type-ahead; Tab closes the menu |
| Nested hierarchy | Nested lists with disclosure buttons | **Tree** (`role="tree"`, `role="treeitem"`, `aria-expanded`, `aria-level`, `aria-selected`) | Arrows traverse visible nodes; Right/Left expand/collapse or move to child/parent; flattened not a layout hack |
| Interactive data table / spreadsheets / seats | `<table>` | **Grid** (`role="grid"`, `role="row"`, `role="gridcell"`; roving tabindex) | One tab stop inside; arrows move cells; only use when cells are interactive — plain data uses native `<table>` |
| Sortable table | `<table>` + `<th aria-sort>` buttons | **Table** pattern | `aria-sort` on the sorted column header; header button is focusable; don't rebuild as divs |
| Tooltip / helper popover | Text on page; `<details>`; button + popover | **Disclosure / dialog** for interactive help | Trigger is a button; Esc dismisses; hoverable/persistent; linked with `aria-describedby` when static text |
| Progress | `<progress>` | **Progressbar** (`role="progressbar"`, `aria-valuenow/min/max`, `aria-valuetext`) | Real progress only; announce milestones, not every tick |
| Advisories/success | Text on page | **Alert** (`role="alert"`) sparingly; **status** (`role="status"`) for routine updates | Don't wrap whole regions; no double announcement with focus moves |
| Chats/activity | Lists | **Log** (`role="log"`) | `aria-live="polite"`; new entries appended; label the log |

**ARIA pitfalls to refuse in review:** `role="application"` (unless a genuinely application-style
widget with full keyboard contract), positive `tabindex`, clickable `<div>`/`<span>` with no role or
keyboard handler, `aria-label` duplicating visible text differently, `aria-selected` on plain buttons,
`role="menu"` on site navigation, `placeholder` as the only label, `aria-hidden` on focusable
elements, focus trapped in non-modal panels, and custom controls that never update their state
attributes.

---

## 7.3 Keyboard maps

These follow the APG patterns above. "Tab" means sequential focus navigation; roving `tabindex` keeps
one stop inside composite widgets and moves arrows within.

| Pattern | Tab / entry | Enter / Space | Arrow keys | Home / End | Esc | Other |
| --- | --- | --- | --- | --- | --- | --- |
| Disclosure / accordion header | Tab to each header button | Enter or Space toggles | Optional Up/Down between headers | Optional first/last header | — | Headers are `<button>`; panel follows in DOM |
| Editable combobox | Tab into input (list stays closed until opened) | Enter accepts highlighted option / submits | Down opens or moves to next; Up opens or moves to previous; Alt+Down optional opens | Home/End move text caret | Esc closes list (keep or restore typed text) | Printable characters type and filter; `aria-activedescendant` tracks active option |
| Select-only combobox (button + listbox) | Tab to button; Tab again leaves and closes | Enter, Space, Alt+Down or Down opens | Up/Down moves; Home/End first/last | — | Esc closes and returns to button | Type-ahead jumps by label; Enter selects |
| Listbox | Tab enters and leaves (single stop) | Space toggles selection (multi-select) | Up/Down move; Left/Right optional | Home/End first/last | — | Type-ahead; Shift+Arrow range optional; `aria-selected` updates |
| Radio group | Tab enters at checked item (or first) | Space selects focused (if not already) | Any arrow moves focus **and** selects | — | — | Tab leaves group; roving tabindex |
| Slider | Tab to thumb | — | Right/Up increase, Left/Down decrease by step; Page Up/Down larger | Home min, End max | — | `aria-valuetext` updated; typed number input beside it |
| Date picker (grid dialog) | Tab to trigger, Enter opens | Enter selects focused day | Arrows move day; Page Up/Down previous/next month; Shift+Page Up/Down year | Home/End start/end of week | Esc closes and returns focus | Typed date input always available; `aria-current="date"` on today |
| Modal dialog | Focus moves in on open | Enter activates focused control | Tab/Shift+Tab cycle within (not arrows) | — | Esc closes | Focus returns to invoker; close button first/last in trap |
| Tabs | Tab lands on active tab; next Tab goes to panel | Enter/Space activates if manual activation | Left/Right move between tabs; Down optional enters panel | Home/End first/last tab | — | Panel `tabindex="0"` if it has no focusable content |
| Switch | Tab | Space toggles (Enter optional) | — | — | — | Native checkbox preferred; visible on/off text |
| Menu button | Tab to button | Enter/Space/ArrowDown opens; ArrowUp opens to last item | Up/Down moves; Home/End first/last | — | Esc closes and returns to button | Type-ahead; Tab closes and moves to next control |
| Tree | Tab enters/leaves tree (one stop) | Enter activates; Space selects | Down/Up visible nodes; Right expands or first child; Left collapses or parent | Home/End first/last visible | — | Type-ahead optional; `*` expand siblings optional |
| Grid (interactive cells) | Tab enters/leaves grid (one stop) | Enter edits/activates; Space selects | Arrows move one cell; Page Up/Down optional | Home/End first/last in row; Ctrl+Home/End first/last cell | Esc exits edit mode | Roving tabindex; cell role and row/column context exposed |
| Toolbar / segmented lenses | Tab enters toolbar | Enter/Space activates button | Left/Right move between controls | Home/End first/last | — | Roving tabindex; selected uses `aria-pressed` |
| Carousel / filmstrip | Tab to controls, then to focusable slides | Enter activates Prev/Next or slide | Left/Right on a focused track if implemented | — | — | Visible Prev/Next buttons always; no auto-advance; pause if any autoplay |

**Shortcut rule (2.1.4):** modifier combos (⌘K, Ctrl+K) are unrestricted; single-character shortcuts
(`/`, `g`) work only when focus is in the related widget, or must be remappable/disable-able and
always mirrored by a visible button.

---

## 7.4 Direct-input and non-drag fallbacks

Every non-standard input needs an equivalent that uses typing, buttons, or native controls — and it
must produce the same value, not a reduced version.

| Custom interaction | Required fallback | Where it lives |
| --- | --- | --- |
| Slider / dial / budget scrubber | `<input type="number">` or text field with unit, synced both ways | Directly beside or under the visual control |
| Time dial / clock | `<input type="time">` or `<select>` of times / time chips | "Type a time instead" toggle |
| Date range brush | Two `<input type="date">` fields + text summary of range | Above or below the histogram |
| Drag reorder (cards, playlist, priorities) | Move up / Move down buttons per item (and Remove) | Always visible, not behind a menu |
| Drag-and-drop upload | Visible "Choose files" button bound to native `<input type="file">`; per-file list | Beside the drop target |
| Before/after reveal | "Show before" / "Show after" buttons or native range input | Under the image pair |
| Map / canvas pan-zoom | + / − zoom buttons, reset, keyboard arrows; a text list of the same items | Toggle "List view" + controls |
| Spatial seat map / floor plan | Section list → row list / seat list; "Best available" auto-assign | Tabs "Map · List" |
| Swipe cards / carousels | Previous / Next buttons + position text; list/grid view | Controls under the cards |
| Pinch/double-tap zoom on media | Visible + / − / reset buttons, no `user-scalable=no` | Overlay controls |
| Press-and-hold (record, repeat) | Toggle button with pressed state (start/stop) | Same control or adjacent button |
| Signature / freehand drawing | Typed name + upload alternative, clear/undo buttons | Beside the canvas |
| Scrub-linked story | Static step frames + next/previous step buttons; all content in DOM | Standard scroll under reduced motion |

**Pointer cancellation & touch mechanics:** commit actions on `pointerup`/`click`, never on
`pointerdown`; allow drag-away to abort; use `touch-action: manipulation` (not `user-scalable=no` or
`maximum-scale=1`); set drag thresholds (~8 px) so taps aren't read as drags; don't put `user-select:
none` on readable text; never make hover the only reveal (tooltips, previews, cards) — focus and tap
must show the same content.

---

## 7.5 Screen reader announcement rules

- **Give name, role, value, state, error, completion.** Custom buttons announce their visible text; a
  custom slider announces "Team size, slider, 12 people"; a swatch announces "Walnut, radio button,
  checked, 1 of 6"; an expanded accordion header announces "expanded".
- **Live regions exist at load.** Put the empty container in the initial HTML and update its text.
  `role="status"` implies polite + atomic; use `role="alert"` only for immediate, actionable failures.
- **Focus moves handle new views.** Step change → focus the step heading; dialog open → first control
  or heading; error summary → focus the summary and let links jump to fields. Do not also announce the
  same text in a live region.
- **Polite over assertive; throttle noisy values.** Debounce result counts and slider values (300–500
  ms), announce uploaded files once per state, never per percent; don't announce character counts on
  every keystroke.
- **Errors stay linked.** `aria-invalid="true"` + `aria-describedby` pointing at hint and error ids;
  error text lives next to the field and in the summary; drop `aria-invalid` when fixed.
- **Hidden content really hidden.** Collapsed panels use `hidden`/`display:none`; decorative visuals
  (`aria-hidden="true"`) have text equivalents elsewhere; active option ids exist in the DOM.
- **Labels match.** `aria-label`/`aria-labelledby` include the visible label text (WCAG 2.5.3);
  `aria-valuetext` is in user units ("€25,000"), not raw step numbers.

```html
<!-- Name, state, description on a custom toggle; native checkbox preferred when it fits the design -->
<button type="button" id="motionToggle" aria-pressed="false" aria-describedby="motionHint">
  Reduce motion
</button>
<p id="motionHint">Pauses background video and scroll effects on this site.</p>

<!-- Persistent live region, updated by script after an async action -->
<div id="sr-status" role="status" aria-live="polite" aria-atomic="true"></div>
```

---

## 7.6 Drag, touch, motion and low-power

**Touch targets & gestures**
- Minimum 24×24 CSS px; design for 44×44 on touch with ≥ 8 px spacing. Chips, stepper buttons, swatch
  targets, hotspot dots, close buttons and carousel arrows are the usual offenders.
- Make the whole visual card/row a single target when it does one thing; keep adjacent Remove/Edit
  actions separated and clearly named ("Remove Sage 2-seat").
- No hover-only content: hover previews also show on focus and first tap (two-step touch disclosed).
- Safe areas: sticky bars/docks respect `env(safe-area-inset-bottom)` and never sit over focused
  inputs or the last row of content.

**Reduced motion & low power**
- `@media (prefers-reduced-motion: reduce)`: remove parallax, scroll-scrubbing, autoplay loops,
  skeleton shimmer, spring stagger and page transitions; substitute instant state changes or static
  posters. Content and state changes must remain fully understandable.
- Offer an in-site "Reduce animation" preference that persists (respect OS default; never override
  it back on).
- 3D/WebGL: load on interaction, not on page load; pause rendering offscreen and when the tab is
  hidden; cap DPR; provide static poster/gallery; never autoplay spinning models longer than ~5 s
  without a pause control.
- CSS for the baseline:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**No-JS progressive enhancement**
- The job must work from a real `<form method="post" action="…">` with server-side validation and the
  same messages. Custom widgets write into real, named inputs (hidden or visually hidden) that submit.
- Never use `contenteditable` as the data store; never render essential content only after JS; don't
  depend on `:hover` for navigation; `<details>`/`<summary>` and plain links cover disclosure.
- Test with JavaScript disabled: contact/brief, auth fallback, filters (GET params), booking (date +
  time selects), consent (form POST), cart remove/update.

---

## 7.7 Testing script (run before delivery)

| Test | How | Pass criteria |
| --- | --- | --- |
| Keyboard-only | Unplug/ignore mouse; complete every flow in the spec | No trap; logical tab order; focus visible at every step; dialogs close on Esc; focus returns |
| Focus visibility under sticky UI | Tab through with header/dock/toasts visible; 200% zoom | Focused item never fully hidden (2.4.11); `scroll-padding` works |
| Screen reader reasoning | VoiceOver/Safari + NVDA/Firefox (or equivalent): labels, roles, state, value, errors, completion | Control announced with name/role/value; state changes announced once; errors linked; no unlabelled custom controls |
| Live region check | Trigger save, filter, upload, error, success, step change | Each announced once, politely (except urgent alert), no double speech after focus moves |
| Zoom 200% & reflow 320 px | Browser zoom 200% at 1280; viewport 320 CSS px | No clipped text or controls; no page-level horizontal scroll; tables/maps scroll in labelled regions |
| Text spacing | Apply spacing overrides | No content loss |
| Touch / one thumb (390×844) | Complete on a phone or emulation; measure targets | No hover dependency; targets ≥ 24 px (44 preferred); no scroll traps; drag tasks have buttons |
| Drag alternative (2.5.7) | Perform every drag-based task without dragging | Same result via buttons/typing/keyboard |
| Pointer cancellation (2.5.2) | Press, drag off, release on custom buttons/sliders | Nothing commits on press-down; can abort |
| Error recovery | Submit invalid data; kill network mid-flow; expire a hold | Data preserved; cause + fix shown; retry/exit available; focus to summary/heading |
| Reduced motion | Emulate / OS setting + in-site toggle | No parallax, scrub, autoplay, shimmer; static states still communicate |
| No-JS | Disable JS; run each essential flow | Native form posts; content and links present; same validation messages |
| Auth accessibility | Use passkey, paste password/OTP, password manager, email link | No puzzle/transcription barrier (3.3.8); no repeated fields (3.3.7) |
| Slow network / low power | Throttle to Slow 3G; low-end phone or CPU throttle 4× | Loading states honest; skip available; interactions stay responsive; no fake progress |
| Five-second first-timer | Show a fresh visitor the control without hover | They can say what it is, what to do, and how far they are |
| Automated scan | axe/Papertrail/Lighthouse as a supplement | Zero critical issues; manual tests still required |

---

## 7.8 Common failures in "creative" controls — and fixes

| Failure | Why it happens | Fix |
| --- | --- | --- |
| Clickable `<div>` cards/tiles with no role or key handler | Styled divs for layout flexibility | Use `<button>`/`<a>`/`<label>`+native input; or exact APG role + tabindex + key handling |
| Custom dropdown built as `role="menu"` or plain list of buttons | Copy-pasted menu tutorial | Native `<select>` or select-only combobox with listbox/option and `aria-selected` |
| Focus ring removed for aesthetics | `outline: none` in a CSS reset | `:focus-visible` ring with 3:1 contrast, 2 px offset; never remove |
| Hover-only previews/tooltips on cards and filmstrips | Desktop-first design | Show on `:focus-visible` and first tap; two-step touch; Esc dismisses |
| Drag-only reorder, sliders and maps | Pointer events wired to the visual only | Add Move up/down buttons, typed inputs, zoom/list controls, keyboard handlers |
| Slider with no visible value or only a coloured thumb | Minimal visual design | Visible label + value text; `aria-valuetext`; typed fallback |
| Selected state conveyed only by colour/fill | Brand palette carries all state | Add check icon, border/ring, and text summary of selection |
| Carousel/marquee/3D auto-playing with no stop | "Alive" hero | Pause/stop control, stop after 5 s or on hidden tab; reduced-motion static; no autoplay sound |
| Modal without focus management or background `inert` | `position: fixed` overlay assumed enough | `role="dialog"`, focus in/trap/return, Esc, inert background, visible close near trigger |
| Full-screen menu with close button far from trigger | Composition over ergonomics | Keep Close where Menu was; Esc works; label toggles |
| Sticky header/footer covering focused inputs | Fixed positioning without offsets | `scroll-padding-top` / `scroll-padding-bottom`; test at 200% zoom |
| Custom OTP as six inputs | Visual slot thinking | One input with `autocomplete="one-time-code"`, `inputmode="numeric"`, slots drawn behind |
| Placeholder-only labels in oversized fields | Type-led hero forms | Real visible `<label>` (can sit above/inside); placeholder only as example |
| Chat/assistant that streams text into a live region | `aria-live` on the whole transcript | Announce status/stream once or politely at completion; transcript is a log; focus stays in input |
| Toast-only errors and Undo | Toast library default | Inline error at the cause + persistent summary; toast optional; Undo focusable |
| Fake progress / frozen percent / endless spinner | Decorative loading | Real progress or named stages; label what is happening; timeout + recovery |
| Consent banner with tiny Reject or pre-ticked boxes | Dark-pattern CMP defaults | Equal-weight buttons, no pre-ticked optional, persistent Cookie settings link (configure the CMP) |
| `user-scalable=no` or `maximum-scale=1` | "Stop iOS zoom" shortcut | Remove it; set inputs `font-size: 16px+` on mobile instead |
| Auto-redirect by geo / auto-advance on last digit | Convenience | Ask with a status banner; require explicit action; never change context on input (3.2.2) |
| 3D canvas as the only route to specs/config | Immersive single view | DOM controls + static gallery/table equivalents; keyboard orbit; pause |

---

## 7.9 Sign-off checklist (per interaction spec)

- [ ] Native element or exact APG pattern named; roles/states/values listed and updated in code.
- [ ] Visible label; accessible name contains visible label; hints and errors linked by id.
- [ ] Keyboard map documented and tested end-to-end; no traps; focus visible, ordered, not obscured.
- [ ] Direct-input/button alternative for every drag, dial, canvas, map, gesture (2.5.7, 2.5.1).
- [ ] Targets ≥ 24 px (44 on touch) with spacing; pointer actions commit on up-event (2.5.8, 2.5.2).
- [ ] Errors: cause + fix + suggestion, preserved input, summary focus (3.3.1–3.3.4).
- [ ] Status: polite live region / focus moves as specified; no double announcements; throttled values.
- [ ] Reduced motion, pause/stop for auto-motion, no autoplay sound/video; 3D paused offscreen.
- [ ] 320 px reflow, 200% zoom, 16 px+ mobile inputs, text spacing override survive.
- [ ] No-JS path exercises the same job; native fallback visible to AT and keyboard.
- [ ] Auth/consent offer accessible alternatives (passkey/OTP/paste; equal-weight reject).
- [ ] Manual test script in §7.7 run; results and untested items stated in the handoff.
