# 02 · Selection & Pickers

## Contents

- 2.1 When a picker beats typing — and when it doesn't
- 2.2 The accessible custom-control contract
- 2.3 Selection: exposing options instead of hiding them
- 2.4 Date, time & range pickers
- 2.5 Colour, material & size pickers
- 2.6 Verification codes & numeric entry
- 2.7 Cross-cutting pitfalls

Field guide for choosing values: dropdowns, radios, multi-select, tags, rating, quantity, and the
date / time / range / colour / size family. Companion to `00-reinvention-framework.md` and
`07-accessibility-contracts.md`. Every custom control in this file is an *enhancement over a native
control*; the native control remains the contract.

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · L3 new metaphor/ritual.
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks.
- **Budget:** L2+ moments follow the boldness level. A single picker is rarely worth an L3; the strongest L2 here
  is usually *availability made visible* (date/time) or *options made visual* (swatches/sizes).

---

## 2.1 When a picker beats typing — and when it doesn't

| Picker wins because… | Examples | Typing / native wins because… | Examples |
| --- | --- | --- | --- |
| The valid choices depend on live state | Open slots, available sizes, in-stock finishes | The value is exact and arbitrary | Birthdates, deadlines 3 years out, exact amounts |
| The attribute is visual or physical | Colour, finish, proportion, fit | The option set is long or text-heavy | 30+ countries, job titles, 40 sizes |
| The value is coarse and comparative | Rough budget, daypart, quantity 1–8, sentiment | The user is an expert repeating a known input | Reordering 20 tickets, entering codes |
| Choices are few (3–15) and seeing them all helps | Plans, styles, add-ons, sizes | Screen reader or keyboard-only first, no visual context | Payment codes, addresses, dates |
| Wrong answers are costly and can be prevented | Invalid colour/size combos, double-booked times | The control would be a toy (no consequence) | Decorative dials, fake sliders |

**Rule of thumb:** if pointing at options is the primary path, always ship a direct-input twin
(number/text/date/select) within reach, and make both write to the same value. If the list exceeds about
20 options or is mostly text, use a native `<select>` or a combobox with type-ahead — not a wall.

---

## 2.2 The accessible custom-control contract

| You are building | Native first choice | If you build custom | Required keyboard | State exposed | Fallback |
| --- | --- | --- | --- | --- | --- |
| Single choice, 2–7 visible options | `<input type="radio">` in `<fieldset>` + `<legend>` | `role="radiogroup"` + `role="radio"` (roving tabindex) | Tab enters group on checked item; Arrows move **and** select; Space selects | `aria-checked`, group `aria-labelledby` | The same radios, visually restyled |
| Single choice, many options | `<select>` | Standalone "select-only combobox" (button + listbox) or menu button | Enter/Space/Arrow opens; Arrows move; Enter picks; Esc closes | `aria-expanded`, `aria-controls`, `aria-selected`, `aria-activedescendant` if DOM focus stays | Native `<select>` |
| Multi-select from a set | `<input type="checkbox">` group | `role="group"` with checkboxes or toggle buttons | Tab between; Space toggles; Arrows only inside roving groups | Checkbox state, or `aria-pressed` for toggle buttons; `aria-multiselectable` on listbox | Checkbox grid |
| Toggle (on/off setting) | `<input type="checkbox">` or `<button>` with `aria-pressed` | `role="switch"` with `aria-checked` (only when it turns something on/off instantly) | Space toggles; Enter works for buttons | `aria-checked` | Native checkbox |
| Value on a continuous scale | `<input type="range">` + `<input type="number">` | `role="slider"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` | Arrows ± step; Page Up/Down bigger; Home/End min/max | Value text in user units ("$25,000", "6–8 weeks") | Native range + number field |
| Date / time | `<input type="date">`, `<input type="time">` (or select) | Date picker dialog / spinbutton groups / time dial with input toggle | Arrows move by day/step; Page Up/Down month/hour; Enter selects; Esc closes | `aria-selected`, `aria-current="date"`, `aria-label` with full date | Native date/time inputs |
| Ranked order | Numbered `<select>`s per item, or up/down buttons | List with drag **plus** Move up / Move down buttons | Tab to item, buttons activate; optional Alt+Arrows | Position announced: "Moved to 2 of 5" | Up/down buttons only |
| Quantity | `<input type="number" min max step>` | Stepper with − / + buttons around the input | Tab to buttons; Space/Enter activates; typed number always allowed | `aria-live` value or output element; buttons named "Decrease quantity" | Native number input |
| Filter set (multi-facet) | Checkboxes in a form | Toggle buttons (`aria-pressed`) or checkbox list in a tray | Tab/Space; Apply button | `aria-pressed`, counts in accessible name | Static form with Apply |
| Progress / steps | `<progress>` or ordered list | List with `aria-current="step"` | N/A | Current step in text | Static list |

**Non-negotiables for any custom control:** visible label (not placeholder-only) · visible focus ring
using `:focus-visible` · 24×24 CSS px minimum target, 44×44 preferred · state never conveyed by colour
alone (add check, text, border) · no drag-only action (WCAG 2.5.7) · native elements underneath or beside
it wherever a mapping exists · custom widget does not change context on focus/input without warning
(WCAG 3.2.2).

---

## 2.3 Selection: exposing options instead of hiding them

**Jobs.** Pick one or several from a known set; pick with confidence about what each choice looks like
or costs; set a quantity; rank a few items. **What must survive:** the selected value in a readable
summary, unavailable options explained, a fallback for long lists.

**Default — native select / radio list / checkbox grid / stepper / star row.** Native controls carry
semantics and keyboard support for free, which is why they persist. They fail when 20 sizes hide in a
dropdown, unavailable options simply vanish, selection is shown only by colour, 30 tags become a wall,
or a rating is a precise number with no words.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Swatch & button walls (L1 · S) | Exchange the control | All options (3–15) laid out as pill/visual buttons in one fieldset; unavailable ones stay visible, disabled, with a reason; selection echoed in a summary line. | Apparel sizes, colours, materials, add-ons, filter groups. | 20+ options; long text labels; tiny mobile swatches. | Real radios/checkboxes inside `fieldset`; checkmark + border + text for selected; native `<select>` fallback. |
| Tag garden with selected tray (L2 · M) | Exchange the container | Tags are grouped by theme; picking one moves/toggles it into a sticky "Your picks (3)" tray where each is removable; cap stated up front. | Interest/topic onboarding, skills, dietary preferences, content categories. | 40+ ungrouped tags; selections where order matters. | Checkbox semantics or `aria-pressed`; Space toggles; count announced; focus does not jump when tag moves; checkbox grid fallback. |
| Card-stack shortlist (L2 · M) | Exchange the flow | Options arrive one card at a time with key facts; Save / Skip buttons (swipe optional); Undo; final screen shows the saved pile to compare or continue. | Gifts, real estate, artwork, dating-style recs, preference quizzes. | Long lists needing side-by-side scanning; high-stakes choices. | Save/Skip buttons are primary; card is a group with heading; "Card 2 of 6" announced; grid with Save buttons fallback. |
| Sentiment scale with faces + words (L1 · S) | Exchange the control | Five labelled steps from "Not for me" to "Love it", each with an icon and always-visible words; selection echoed in text. | Feedback, satisfaction, product reaction, light NPS. | High-stakes ratings, legal feedback, precision measurement. | Native radio group; words always present (not icon-only); 44 px targets; plain radio list fallback. |
| Rating + reason chips (L1 · S) | Exchange the flow | After a star/face rating, optional reason chips appear ("Fast shipping", "Wrong size") plus an optional note; skip link present. | Reviews, post-purchase feedback, CSAT. | Leading chips that only offer one kind of cause; regulated feedback. | Radio group with text values; chips are toggle buttons; skip available; star radios + textarea fallback. |
| Mechanical quantity scrubber (L2 · S) | Exchange the control | − / editable value / + cluster with long-press repeat and bulk preset chips (1, 6, 12); max explained, zero means remove with Undo. | Cart lines, ticket counts, party sizes, portion counts. | Bulk entry where a keypad is faster; fractional quantities. | Buttons named "Decrease quantity"; typed number allowed; no wheel-only; polite value updates; native number + stepper fallback. |
| Preference dial "more of this" (L2 · S) | Exchange the control | A 5–7 point bipolar scale ("Quiet ↔ Lively") that visibly updates a preview or recommendation count; reset always available. | Personalisation onboarding, feed tuning, travel style. | Binary settings, consent, people who dislike self-classification. | Radios or native range with value text; both poles labelled; preview change announced politely; radio list fallback. |
| Priority stack with move controls (L2 · M) | Exchange the control | Cards are ordered with explicit Move up / Move down buttons (drag optional); ranks update in text; "Top 3" summary is what gets used. | Forced-ranking surveys, feature prioritisation, playlist order. | More than ~10 items; simple multi-select. | WCAG 2.5.7: move buttons mandatory; focus stays on moved item; position announced; "Top 3" selects fallback. |
| Keypad-style numeric selector (L2 · M) | Exchange the control | Oversized touch keypad with display and clear/confirm, plus quick-amount chips; physical keyboard typing works. | Kiosks, POS, tipping, top-ups, on-site tablets. | Desktop web forms; accessibility contexts where native input is better. | Keypad buttons labelled; display is an `aria-live` output; typed input accepted; native number input (`inputmode="decimal"`) fallback. |

**Top picks for award-level sites**
- **Product/config surfaces:** swatch & button walls where every option, including sold-out ones, is
  visible with a reason. Cheap (S), immediately more premium than a `<select>`.
- **Interest/personalisation onboarding:** tag garden with a selected tray, or the preference dial with a
  visible consequence. Pair with role cards if you need persona branching.
- **Reviews/feedback:** rating + reason chips beats a bare star row.
- **Avoid** card-stack shortlists for anything essential — they hide the set and slow comparison.

**Concept sketch — "Option wall with one source of truth"**
- **Mechanic:** a size/colour/finish fieldset renders every option as a large button with a name and a
  visual cue (swatch chip, dimension, mini silhouette). Unavailable combos remain visible with the
  reason on the button itself ("Sold out — restocks 14 Jan"). A sticky summary reads "Walnut · 2-seat ·
  $1,840".
- **State handling:** choosing a colour that invalidates a size updates the wall in place and announces
  "Size 3-seat is unavailable in Sage. 2-seat is selected." Focus stays on the swatch that changed.
- **Inputs:** real `<input type="radio">` per option inside one `fieldset` with `legend`; the visual
  button is a `<label>`; roving arrows work natively by radio-group behaviour. A "Show as list" link
  reveals a native `<select>` pair for the same two fields. Disabled options use `disabled` plus visible
  reason text.
- **Motion:** selection ring 120 ms, preview crossfade 220 ms; reduced motion = instant; colours never
  the only selected cue.

---

## 2.4 Date, time & range pickers

**Jobs.** Pick a day or window that is actually available; pick a time or daypart; pick a flexible
range with price/availability context; choose a far-future date occasionally. **What must survive:**
timezone, full date on every option, unavailable states, typed alternative, and the chosen value
repeated in text.

**Default — month grid → time list → form.** The month grid is universal, so every booking flow copies
it. It fails because a month-first view hides what is actually free, charges taps for near-term plans,
renders 30 tiny targets on mobile, makes fully-booked days look clickable, and reveals price/duration
only at payment.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Seven-day strip + daypart chips (L2 · M) | Exchange the container | Next 7–14 days as a tappable strip with availability dots; times below grouped Morning / Afternoon / Evening; each chip shows start + duration; earliest available day preselected; "another date" opens native input. | Restaurants, salons, clinics, home services, test drives, near-term rentals. | Planning months ahead; multi-month tours; annual ticketing. | Day buttons include full weekday/date; group headings; timezone text; horizontal scroll has buttons; native date input + time select fallback. |
| Availability clock dial (L2 · M) | Exchange the control | A 12-hour ring shows open hours as an arc and free slots as segments; drag or arrow keys move the hand; the exact time is shown digitally; toggle to typed time. | Same-day tables, salons, test drives, short appointments. | Schedules outside a 12-hour window; multi-timezone complexity. | Must toggle to input mode; arrows increment; 44 px targets; blocked arcs listed as text; time-chip list fallback. |
| Availability / price range brush (L2 · L) | Exchange the control | Dual-handle brush over a 30–60 day histogram of price or availability; handles show typed dates; arrows nudge by day; cheapest window suggested. | Hotels, flights, flexible trips, rentals, appointment windows. | Single fixed dates; visitors with fixed schedules. | Two labelled date inputs mirror the handles; no drag-only; range summarised in text; two date inputs fallback. |
| Flexible date bands ("Anytime") (L2 · M) | Exchange the control | Start with big windows ("This week / Next month / Anytime") + a budget slider; results show the cheapest or most open dates; "I need a specific date" opens the exact picker. | Leisure travel, hotels, theatre, off-peak restaurants. | Urgent appointments; fixed-date needs; regulated booking. | Bands are radios; exact date control always present; total price shown; no fake scarcity; standard calendar fallback. |
| Month calendar, done properly (L1 · S) | Restyle (baseline) | Real month grid with roving focus, unavailable days inert with reason, price/duration chips in the header, month/year selects for far dates, typed date field beside it. | Far-future bookings, events, trips, date-of-birth style entries. | Near-term availability where a strip would be faster. | Grid of real buttons or the native date input; `aria-current="date"`; "Next month" buttons; typed date fallback. |

**Top picks for award-level sites**
- **Near-term service/restaurant booking (L2 default):** seven-day strip + daypart chips. Lowest
  complexity of the "bold" pickers, highest usability win, easy a11y.
- **Signature moment for hospitality/leisure:** availability clock dial or price range brush — pick one
  and keep the rest of the flow conventional.
- **Always:** keep `<input type="date">` / typed date visible under "Pick a specific date" and state the
  timezone. Never show a calendar for something arriving next week.

**Concept sketch — "Next open days, grouped by daypart"**
- **Entry affordance:** heading "When works?"; a line under it: "Times shown in your timezone (CET,
  Berlin)." The strip shows the next 10 days, each button reading "Thu 18 Dec · 4 times"; the first
  available day is selected.
- **Core control:** day buttons (scroll-snap, plus visible Prev/Next buttons) ↔ daypart groups
  ("Morning 9:00–12:00", "Afternoon 12:00–17:00", "Evening 17:00–21:00") with time chips like
  "14:30 · 45 min · with Maya". Selecting a chip updates a summary bar: "Thu 18 Dec, 14:30 · 45 min ·
  €60 · Continue".
- **States:** loading (skeleton chips matching final height) · empty day (disabled day with "Fully
  booked", skipped by arrow keys) · sold out while choosing (chip flips to unavailable and a polite
  status names the next nearest slot) · hold (if the flow needs it, honest countdown with Extend — see
  `03-commerce-and-booking.md`).
- **Keyboard & semantics:** each day is a button in a `<ul>`; daypart groups are labelled groups;
  Arrow Left/Right moves between days if you implement a roving tabindex (optional); every chip's
  accessible name includes date, time, duration and provider. No selection relies on scroll position.
- **Direct input & fallback:** "Pick a specific date" reveals native `<input type="date">`; with JS off
  the same form posts date + time `<select>` generated server-side. No horizontal-scroll-only content.
- **Mobile & motion:** strip is one row, snap-scrolling, never auto-scrolls the page; chips wrap in a
  grid; chip fill 120 ms; reduced motion = no snap animation or auto-scroll.

**Pitfalls & microcopy**
- Every time option carries a full date ("Tomorrow, 10:30" is fine only alongside "Fri 18 Dec"); never a
  bare "10:30" when a booking could land on the wrong day.
- Show timezone by name, not just an offset; convert for remote bookings.
- Fully booked is a visible, disabled state with text — not a dead-looking clickable day.
- Don't reveal price or cancellation terms after the slot choice; put them next to the chip or summary.
- Sliders/brushes: label the track, show the numeric range in text, never make dragging the only way.
- **Strings:** "Soonest opening: tomorrow, 10:30 with Maya. Take it, or choose another day below." ·
  "Thu 18 Dec · 3 times available" · "Evening is fully booked. Morning has 9:15 and 11:40." ·
  "18–22 Dec · 5 nights · from €620 total · free cancellation until 15 Dec." · "Pick a specific date
  instead."

---

## 2.5 Colour, material & size pickers

**Jobs.** Choose a visual/physical attribute with confidence about how it will look, whether it fits,
and what it costs. **What must survive:** the attribute name in text (never colour-only), availability
per combination, surcharge/price deltas, and a preview that matches the real product.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Colour & material lab swatches (L1 · M) | Exchange the control | Large chips with real texture/pattern, colour name and finish label; selecting updates a product preview or scene; unavailable combos disabled with reason; surcharge noted. | Furniture, fashion, eyewear, paint, autos, jewellery. | 50+ near-identical SKUs; user-generated colours. | Radio group with visible names; pattern/check for selected; text for disabled reason; named text-button fallback. |
| Sized shelf / visual scale picker (L1 · M) | Exchange the control | Options shown at relative scale (silhouettes, portions, footprints); selecting reveals exact dimensions and a fit note. | Apparel, furniture, food portions, planters, packaging, tyres. | Abstract services; options with no meaningful physical difference. | Each size is a real radio with text label + dimensions; silhouettes `aria-hidden`; radio list with dimensions fallback. |
| Sized preview with body/space helper (L1 · S) | Compress & anticipate | Ask for one or two measurements (height, room width) and highlight the recommended size with real dimensions beside every option. | Apparel fit, sofas, bikes, rugs, plants. | No sizing data; visitors who don't know measurements. | Native number inputs with units; recommendation in text; show all sizes without the helper as fallback. |
| Named swatch rail (filter variant) (L1 · M) | Exchange the control | A horizontal rail of colour/material families across categories; each card shows all available swatches as named dots; combines with category filters. | Furniture, paint, textiles, ceramics, cars, fashion. | B2B function-first catalogs; huge near-duplicate colour sets. | Rail is a radio/checkbox group with names; cards list swatches in text; category grid + named colour filter fallback. |

**Top picks for award-level sites**
- Colour/material lab swatches where picking a finish visibly changes the product. Pair with the
  variant matrix in `03-commerce-and-booking.md` (product detail).
- Sized shelf for furniture/objects with an in-scale reference; skip for services.
- Always show a "selected: Walnut, oiled finish, +€40" text line and keep the `<select>`/radio fallback.

**Pitfalls & microcopy**
- Colour names are product content, not tooltips: "Sage" or "Sage green (matte)" beats a green dot.
- Disabled combinations must say why ("Sage is not available in 3-seat"). Never hide unavailable options
  silently after a visitor has chosen one.
- Sizes are text + numbers; silhouettes are decoration.
- **Strings:** "Pick a finish — unavailable combinations are marked, not hidden." · "Sage green ·
  matte lacquer · +€40" · "2-seat: 168 cm wide, fits rooms from 2.4 m. Most 1-bed flats choose this." ·
  "Walnut is sold out in 3-seat. Nearest: 2-seat, ships 20 Dec."

---

## 2.6 Verification codes & numeric entry

OTP is covered in `01-forms-and-inputs.md` (§1.2): one native input styled as slots,
`autocomplete="one-time-code"`, `inputmode="numeric"`, paste fills all, resend countdown with status.
Do not split into six inputs. Keypad selectors (tipping, top-ups, kiosk quantities) are for touch kiosks
only; on desktop and with assistive tech a native `<input type="number" inputmode="decimal">` is the
control, with the keypad as a visual layer that writes into it.

**Pitfalls & microcopy**
- Never auto-submit on the last digit without telling the visitor; show "Checking code…" then success or
  a specific failure with remaining attempts.
- **Strings:** "6-digit code" · "Code sent to +34 ••• ••• 118" · "That code expired. Send a new one?" ·
  "Enter the full 6 digits — you've entered 4."

---

## 2.7 Cross-cutting pitfalls

- **Hidden sets:** any picker that shows one option at a time (card stack, carousel, dial without a
  list) needs a "show all as list/grid" toggle and a text summary of the current value.
- **Fake precision:** sliders with 1-unit steps where the decision is coarse; ratings with 10 points and
  no anchors. Snap to meaningful bands and label them.
- **Colour-only state:** selected/unavailable/error must each have a second cue (check, text, border
  style, icon).
- **Drag-only reorder, brush, dial, seat, crop:** all need single-pointer button/keyboard equivalents
  (WCAG 2.5.7) — the contract table in §2.2 is the checklist.
- **Live-announcement spam:** sliders and ranges announce the settled value (debounce ~300 ms or on
  blur), not every pixel; result counts wait until the count stops changing.
- **Custom control without native backing:** if removing JS leaves the field unsubmittable, the custom
  layer is the product, not an enhancement — rework it or ship the native control as the primary path.
