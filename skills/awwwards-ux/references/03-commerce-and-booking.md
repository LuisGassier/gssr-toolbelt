# 03 · Commerce & Booking

## Contents

- 3.0 Where boldness belongs — and where it doesn't
- 3.1 Pricing, plan comparison & billing toggles
- 3.2 Checkout, payment & cart
- 3.3 Booking, scheduling, reservations, tickets & seat maps
- 3.4 Product detail & configure

Field guide for pricing, checkout, cart, booking, tickets, and product detail/configuration. Companion
to `00-reinvention-framework.md`, `02-selection-and-pickers.md` (date/time/swatches),
`06-feedback-states-and-copy.md` (errors, holds, confirmations) and `07-accessibility-contracts.md`.

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · L3 new metaphor/ritual.
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks incl. assets/3D/perf.
- **Budget:** boldness goes into *understanding the offer* (pricing tools, configurators, availability,
  discovery); the *commit* (payment, confirmation, terms, recovery) stays predictable and boring.

---

## 3.0 Where boldness belongs — and where it doesn't

| Surface | Boldness | Put the originality in | Keep conventional |
| --- | --- | --- | --- |
| Pricing | High–medium | Usage sliders, bill preview, plan finder, difference-first ledger | Currency, totals, renewal/cancel terms, tax status |
| Product detail & configure | High | Configurator, variant wall, in-scale gallery, story with sticky buy bar | Price, stock, Add to cart semantics, delivery estimate |
| Cart & discovery | Medium | Compare tray, moodboard vs bag, bundle shelf | Remove/undo, quantity, totals, persisted state |
| Checkout | Low–medium | One-decision-per-page flow, read-back review, payment-rail timeline | Field mechanics, autofill tokens, wallet sheets, error recovery, security cues |
| Booking | High in date/party/resource choice | Availability strip/dial, timetable grid, seat map + list, itinerary timeline | Timezone, hold honesty, confirmation, calendar, cancellation |
| Confirmation & receipts | Low | Post-purchase timeline, add-to-calendar, next steps | Receipt content, order ID, edit windows, refund terms |

**Trust guardrails (non-negotiable on every commerce/booking surface)**
1. **The all-in number is visible from the first CTA.** Total incl. tax, shipping, fees and duties —
   text, in the selected currency, updated in place. No new amount appears at payment.
2. **Terms live beside the button, not in a footer.** Cancellation window, renewal date, deposit vs full
   charge, seat hold — within one visual unit of the action.
3. **No dark patterns.** No fake scarcity or countdowns, no confirmshaming labels, no pre-ticked
   add-ons or marketing, no asymmetric Accept/Reject, no "Most popular" without data, no decoy tier.
4. **Guest first, account later.** Wallet/guest paths are primary; account creation is offered after,
   never required silently before.
5. **Errors preserve everything.** Payment/booking failures keep the cart, address, slot and typed data
   and offer real recovery paths (see 06).
6. **Reversible where money moves.** Undo for cart edits, edit links on the review step, deposit/
   reservation clearly labelled as not-yet-purchased, WCAG 3.3.4 review before final submit.
7. **Consent is explicit.** Optional insurance, newsletter, or data use is unchecked and explained.

---

## 3.1 Pricing, plan comparison & billing toggles

**Jobs.** Understand what it costs, which plan fits, what happens on renewal, and what usage does to the
bill. **What must survive:** real prices, billing period, taxes, limits/overage, cancellation terms, and
honest recommendation logic.

**Default — three plan cards + monthly/yearly toggle + checkmark matrix + FAQ.** Familiar, scannable and
conversion-tested, so it stays. It fails when the toggle hides the annual total, the matrix buries the
one real difference under 40 rows, usage pricing is absent, the "popular" badge is invented, and
enterprise is a "Contact sales" dead end.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Usage-to-price simulator (L2 · L) | Exchange the container | Two or three usage inputs (seats, volume, projects) drive each plan's live cost bars/total; recommended plan updates; exact number fields sit beside sliders; scenario shareable via URL. | Usage-based, per-seat, hybrid SaaS, tiered retainers. | Fixed-price products; buyers who want one number now; unbounded enterprise. | Native inputs + synced number fields; results as a polite summary and a table; assumptions shown; static bands table fallback. |
| Interactive bill / receipt preview (L2 · M) | Exchange the metaphor | A sample invoice updates as plan, seats, usage or add-ons change — base fee, lines, tax estimate, renewal date. | Hybrid pricing, pass-through fees, products with add-ons/caps. | Flat-fee products; number-averse audiences. | Real table semantics for the invoice; totals as text; no motion needed; static "example bill" fallback. |
| Job-first plan finder (L2 · M) | Exchange the flow | Two or three plain questions about the job ("I need X because…") recommend a plan with reasons, next-best option and price gap; "see all plans" always present. | Differentiated tiers, B2B SaaS, suitability-sensitive products. | One plan only; buyers who already know the SKU; trivial price gaps. | Radios/buttons, no timers; recommendation in plain text; back/change answers; annotated static cards fallback. |
| Build-your-own bundle with tier comparison (L2 · L) | Exchange the container | Modules/seat packs/options are toggled on; selected items fill a tray; running total compares against the nearest bundle and shows "bundle saves €X" only when true. | Modular platforms, agency retainers, hardware + service. | Three clean tiers with no add-ons; non-customisable compliance bundles. | Native checkboxes; prerequisites in text (not tooltips); total updates announced; reset; static bundle cards fallback. |
| Reverse calculator / payback estimator (L2 · M) | Exchange the flow | Input current spend, hours or volume; output shows current vs proposed cost, payback months and editable assumptions. | Replacing an incumbent tool; services with measurable savings. | Emotional/creative products; unverifiable ROI claims. | Labelled inputs with units; outputs in a table; assumptions visible; no fake precision; editable estimate table fallback. |
| Annual savings ribbon / switch-over timeline (L1 · S) | Exchange the choreography | A 12-month strip shows monthly payments vs one annual charge, marks the break-even month, and states dollar savings + annual total in text; toggle remains. | High-ticket annual plans, memberships, B2B where annual matters. | Monthly fees under ~$10 where savings look trivial. | Not colour-only; toggle is a labelled button group/switch; both totals readable; two-column comparison fallback. |
| Difference-first comparison ledger (L1 · M) | Exchange the container | Rows grouped by buyer job; "Show only differences" on by default; sticky plan headers; short consistent cell values; feature notes link to docs. | 3–5 plans sharing most features. | 6+ plans; dense mobile tables; price-only differences. | Real `<table>`; frozen header/first column must not cover focus at 200%; toggle is a checkbox; full semantic table fallback. |
| Dynamic compare-your-own (L2 · M) | Exchange the container | Pick up to three plans/features to place side by side; columns animate in; selection lives in the URL; mobile shows a two-plan wipe. | 4+ plans, complex catalogs, enterprise + SMB mix. | Three or fewer plans; paywalled comparison. | Checkbox picker; live region names the columns; headers update; static cards + full table fallback. |
| Total-cost transparency strip (L1 · S) | Add character (trust) | Every price is shown with its annual total, billing cadence, tax status and renewal/cancel note in one visual unit — everywhere the price appears. | All pricing, especially annual and cross-border tax. | Never omit; this is baseline. | Plain text next to the price; toggle announces full total; static billing footnote fallback. |
| Enterprise path as tiny configurator (L2 · M) | Exchange the flow | Replace "Contact sales" with three inputs (seats, compliance, timeline) → indicative range + what drives it + book a call; email optional until after the estimate. | Sales-assisted tiers, SSO/security requirements, onboarding-heavy services. | Rules forbidding indicative ranges; exact-quote-only sales. | Labelled fields; range states its basis; contact step separate; plain contact-sales form fallback. |
| Honest recommendation annotation (L1 · S) | Add character | Each plan gets "For you if…" and "Not for you if…" lines; a badge appears only when backed by real sales data and is explained. | Trust-sensitive buyers, crowded subscription markets. | No real segmentation insight. | Text visible without hover; badge explained in text; no decoy tier; plain "For" line fallback. |
| Cost-of-inaction story (L2 · M) | Exchange the flow | Three or four scrolly chapters anchored to a sticky plan selector compare "what you pay now / what changes"; ends on pre-filtered plans. | High-ticket B2B replacing legacy tools. | Low-ticket impulse; claims you cannot substantiate. | No scroll-jacking; static frames under reduced motion; dated citations; skippable to pricing; long-form page fallback. |
| Plan deck / horizontal filmstrip (L1 · M) | Exchange the container | Mobile shows plans as swipeable full-height cards with "for you if", top features and CTA; position "1 of 3"; desktop keeps the three columns. | Mobile pricing for 2–4 plans, memberships. | Feature-heavy B2B comparison; multi-plan research. | Scroll-snap + visible Previous/Next plan buttons; no auto-rotate; stacked cards fallback. |

**Top picks for award-level sites**
- **Usage or seat-based pricing:** usage-to-price simulator *whose output is a bill preview*. It is the
  single most credible "bold" pricing move; keep the plan cards visible beside it.
- **Distinct jobs per tier:** job-first plan finder + "For you if / Not for you if" annotations.
- **Feature-heavy tiers:** difference-first ledger with a transparent total-cost strip; small build,
  immediate trust.
- **Mobile:** plan deck, with every price carrying its annual total and cancel note.

**Concept sketch — "Slide your team, watch the bill"**
- **Mechanic:** a compact control strip sits above the plan cards: "Team size — 12 people" (native range
  + number input) and "Billing — Monthly / Annual" (button group). Each plan card shows its computed
  monthly equivalent, the all-in annual total and a one-line "why this fits" based on the current inputs.
  Under the cards, an example invoice for the recommended plan shows base, seats, usage, tax estimate and
  "Next charge 12 Jan 2027".
- **Default state:** the simulator starts at a sensible mid-point ("Start with 5 people — drag to your
  team size"). No plan is pre-selected as the user's choice; the recommended badge carries the reason
  ("Recommended because you chose annual billing and under 20 seats").
- **Semantics:** range is a native `<input type="range">` with a visible `<label>` and a synced
  `<input type="number">`; billing toggle is two real radio buttons or a `<button aria-pressed>` pair;
  totals live in a `<table>`; a polite live region announces the recommended plan and total on settle
  (debounced ~300 ms), not per pixel.
- **States:** loading (skeleton totals with fixed height) · error (server price fetch fails: show last
  known price + "prices may be out of date — retry") · annual hover/focus reveals nothing that isn't in
  text · empty usage (0 seats clamps to minimum visible value).
- **Fallback:** without JS the same page renders the static plan table with a total-cost footnote; the
  invoice is an "example bill" block. No dark-pattern defaults (no hidden add-ons, no pre-ticked annual).

**Pitfalls & microcopy**
- Never show only "$X/mo billed annually" — the annual total is always in the same unit.
- Don't let the simulator's "recommended" plan be the most expensive by coincidence; show assumptions
  and let visitors override.
- Feature tables need consistent values; "Unlimited" needs a real cap or "fair use" note.
- **Strings:** "Drag to your team size — we'll show what each plan costs. Prices include VAT." ·
  "12 people, billed yearly: €1,188/year (€99/mo). Renews 12 Jan 2027. Cancel anytime before renewal." ·
  "Recommended for 12 people on annual billing: Team. You'd save €216 versus monthly." · "Not sure which
  fits? Two questions →" · "Enterprise needs SSO, audit logs and a 40-seat rollout? Typical range:
  €18–24k/year. Here's what moves the price →"

---

## 3.2 Checkout, payment & cart

**Jobs.** Review what's being bought, know the real total, pay with the least effort, and recover from
any failure without losing work. **What must survive:** guest checkout, autofill/autocomplete tokens,
price transparency, review before commit, wallet/passkey support, data preservation on error.

**Default — cart → address → shipping → payment → confirmation, account often first.** It is a
well-tested baseline, yet Baymard still rates the majority of checkouts mediocre because guest checkout
is buried, costs appear late, fields multiply, password rules appear on error, and failures reset the
form.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Guest-first express checkout (L1 · S) | Compress & anticipate | Step one leads with wallets + "Continue as guest"; sign-in is a quiet secondary link; post-purchase offers a one-tap account that inherits the order. | DTC retail, first-time buyers, mobile. | Subscription trials; B2B portals; regulated accounts. | Clear button labels; optional account after; no forced password; guest email + address + payment fallback. |
| One-decision-per-page checkout (L2 · M) | Exchange the flow | Each screen asks one thing (Contact → Delivery → Method → Payment → Review) with named progress; Back preserves data; autocomplete + smart defaults. | Mobile checkout, high-ticket, first-time buyers, complex delivery. | Repeat B2B reorders where invoice-style one-pagers are faster. | Focus to step heading; `aria-current="step"`; autocomplete tokens; error summary + inline; all-steps-on-one-page fallback. |
| Sticky all-in price bar (L1 · S) | Exchange the choreography | A slim summary keeps items, shipping estimate, tax, duties and total visible from first cart add through payment; updates in place. | Cross-border shipping, bulky goods, marketplaces, any fee-heavy checkout. | Nothing — hiding fees is always a failure. | Polite live update on change; sticky bar must not cover focused fields; static order summary fallback. |
| Address smart-fill with hidden optionals (L1 · S) | Compress & anticipate | One "Full name" field; address autocomplete with editable results; line 2 hidden behind "Add apartment, suite, etc."; billing defaults to shipping. | All physical-goods checkout, especially mobile. | B2B POs needing company/VAT fields upfront. | Autocomplete tokens (`name`, `street-address`, `postal-code`, `country`); revealed block stays keyboard reachable; plain fields fallback. |
| Editable cart as compare tray (L2 · M) | Exchange the container | Cart rows work like a shortlist table: thumbnail, variant, unit price, −/+, line total, Save for later, Remove with Undo; saved list separate from purchase. | Considered purchases, fashion/home, multi-item carts. | Single-item express buys; huge grocery carts. | Table/list semantics; 44 px steppers; Undo toast focus-managed; live totals; static list + native form fallback. |
| Persistent basket drawer with live receipt (L1 · M) | Exchange the container | Adding an item opens a side drawer with a receipt-like summary; "Continue shopping" closes it; quick re-adds show an inline confirmation instead. | Single-brand stores, configurable products, low line counts. | Bulk B2B orders; many-line carts. | `role="dialog"`, focus to drawer heading, Esc returns focus to trigger; polite "added" status; cart page fallback. |
| Read-back receipt review (L2 · S) | Exchange the choreography | The final step reads the order back like a cashier; each block (items, delivery, payment, totals) has a descriptive Edit button that jumps back and returns. | High-ticket, custom orders, international shipping, WCAG 3.3.4 contexts. | Low-ticket repeat purchases; digital goods. | Heading hierarchy; "Edit delivery address" labels; data preserved both ways; no timers; standard review page fallback. |
| Payment rails as a timeline (L2 · M) | Exchange the control | Each method shows what is charged when (Pay now · Pay in 4 with dates/amounts · Invoice net 30); selecting updates total panel and CTA label; fees stated on each option. | Mixed audiences, higher-ticket retail, B2B/B2C hybrids, BNPL markets. | Regulated credit without licensing; single-method stores. | Radios with full names; schedules as text lists; no hidden fees; selection never auto-submits; pay-now card fields fallback. |
| Reserve-now, pay-later deposit (L2 · S) | Exchange the choreography | Split commitment from charge: "Reserve for €0 — €999 when it ships"; refund window and terms beside the CTA; confirmation repeats the timeline. | Pre-orders, made-to-order furniture, launches, waitlist priority. | In-stock goods; regulated credit; vague refund policy. | Never imply purchase for a reservation; terms in text before submit; payment failure keeps reservation; full-payment pre-order fallback. |
| Cart as moodboard with separate buy-now set (L2 · L) | Exchange the container | A saved board holds styled items; toggling "Move to bag" stages them in a checkout tray — only the tray is priced as an order. | Fashion, interiors, gifting, styling services. | Fast grocery replenishment; single-price expectations. | Two labelled regions; toggle buttons named; totals only for bag; state persists + announced; wishlist + "Move to cart" fallback. |
| Scan-to-pay / handoff to mobile wallet (L2 · M) | Exchange the medium | Desktop cart shows a QR to continue on phone; session syncs cart + address; wallet sheet completes payment; desktop flips to success. | Desktop research → mobile purchase; strong wallet markets. | No smartphone; B2B invoicing; privacy-sensitive contexts. | "Email me a pay link" alternative; QR has text URL; sync status announced; optional handoff; desktop card checkout fallback. |
| Milestone / escrow release checkout (L3 · XL) | Exchange the metaphor | Services are paid across milestones (deposit, design, delivery) with dates, triggers and refund rules; later payments authorised or invoiced; dashboard tracks releases. | Custom services, freelancers, renovation, manufacturing. | Simple physical products; low-trust impulse buys. | Ordered list timeline; amounts in text; terms clear before authorisation; no dark milestone defaults; deposit-now + invoice fallback. |
| Post-purchase live tracker (L2 · M) | Exchange the choreography | Confirmation becomes a living timeline: what happens next, when, edit window, tracking subscribe, receipt download, support link; updates in place. | Physical goods, made-to-order, food, ticketed events. | Instant digital delivery where a receipt is enough. | `<time datetime>`; status changes announced once; accessible PDF receipt; no confetti-only success; static confirmation + email fallback. |

**Top picks for award-level sites**
- **Do these three regardless of style:** guest-first express checkout, sticky all-in price bar,
  read-back receipt review. All S-build L1/L2 and directly address the documented abandonment causes.
- **For considered purchases:** editable cart as a compare tray, or a moodboard with a separate bag.
- **For pre-orders/launches:** reserve-now pay-later deposit with explicit terms.
- **Do not** put an L3 in the pay step; keep payment fields, wallet sheets and 3-D Secure native.

**Concept sketch — "One decision per screen, total always in view"**
- **Mechanic:** four named steps (Contact · Delivery · Payment · Review) rendered as a single-column
  flow with a persistent order summary (desktop right column; mobile collapsed bar showing "Total
  €184.20 · 3 items", expandable). Step headings are questions: "Where should it go?" "How would you
  like to pay?" Every step can be reopened from the review receipt.
- **Progress:** text "Step 2 of 4 · Delivery" + `aria-current="step"` on the current item; no fake
  percentages. Back is a real link that restores all fields; reload/back never loses entered data
  (sessionStorage + server draft).
- **Inputs:** email (`autocomplete="email"`), single full-name field, address search with editable
  results, hidden line 2 revealed on request, card fields inside the PSP's hosted/wallet UI or a native
  form with `autocomplete="cc-number"` etc. Wallet buttons first where available; guest is the default
  path; sign-in is a quiet link.
- **Payment failure state (the one most checkouts get wrong):** inline alert at the payment block with
  cause + recovery ("Your bank declined the card ending 4242. Nothing was charged. Try another card or
  a different method."), all fields preserved, retry in place, and a "Contact a person" exit that
  carries the order context. Non-idempotent retries never auto-fire.
- **Fallback & semantics:** each step is a heading with a real `<form>`; submitting without JS posts to
  the same steps on separate URLs; error summary receives focus with links to fields; status changes
  announced politely; receipt is plain text + semantic list.
- **Motion:** step change 180 ms in reading direction, no scroll jump, reduced motion instant; no
  confetti on "Place order" — the receipt is the reward.

**Pitfalls & microcopy**
- Never create an account before the guest option; never pre-tick "save my details" for marketing.
- Cart edits must not reorder rows under the pointer or collapse the cart after update; Undo for remove.
- Quantity cannot be a free-text field; use the stepper contract from `02-selection-and-pickers.md`.
- No fake urgency ("Only 2 left!" from an arbitrary constant) and no payment timers.
- **Strings:** "Step 2 of 4 · Where should it go? Your contact details are already saved." · "Total
  €184.20 — €149.00 items, €8.20 shipping to Spain, €27.00 VAT. No further charges at payment." ·
  "Continue as guest" · "Save this address for next time? One tap with a passkey — optional." · "Your
  bank declined the card ending 4242. Nothing was charged. Try another card or use a different method —
  your order and address are still here." · "Order confirmed. Arrives 19–23 Dec. We'll email tracking,
  and you can edit the address until 18 Dec, 10:00."

---

## 3.3 Booking, scheduling, reservations, tickets & seat maps

**Jobs.** Find a time/seat/resource that is actually available; know price, duration and cancellation
terms before committing; hold it while entering details; get it into a calendar. **What must survive:**
timezone, real availability, price including fees, honest holds, add-to-calendar, reschedule path.

**Default — month calendar + vertical time list + multi-field form.** Calendars are universal, so
every booking flow copies one. It fails because the month view hides availability, costs taps for
near-term plans, makes sold-out days look open, shows price/duration only at payment, has no slot hold,
and asks for a form before showing availability.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Next-available concierge line (L2 · S) | Compress & anticipate | Banner leads with the soonest real slot ("Tomorrow, 10:30 with Maya") and a Take-it button; "Choose another time" opens the full picker below. | Urgent services: clinics, salons, repairs, same-week consults. | Planning weeks ahead; multi-service or group bookings. | Full date + timezone in the button name; calendar still available below; no fake countdowns; standard date/time picker fallback. |
| Seven-day strip + daypart groups (L2 · M) | Exchange the container | Next 7–14 days as a strip with availability dots; times grouped Morning/Afternoon/Evening; chips show start + duration; earliest open day preselected. | Restaurants, salons, clinics, home services, test drives. | Far-future planning; multi-month tours; annual ticketing. | Day buttons include full date; timezone text; typed date link for far dates; native date input + time select fallback. |
| Availability clock dial (L2 · M) | Exchange the control | A 12-hour ring shows opening hours as an arc and open slots as segments; drag or arrow keys move the hand; digital time in the centre; toggle to typed input. | Same-day tables, salons, test drives, short appointments. | Complex multi-resource or multi-timezone scheduling. | Must toggle to input mode; arrows increment; 44 px targets; blocked arcs explained in text; time-chip list fallback. |
| Experience / service selector cards (L1 · M) | Exchange the container | The flow opens with 3–6 large visual cards (service or "world") showing duration and from-price in text; choosing one scopes the booking. | Leisure experiences, multi-service salons, tours, spas. | 9+ options; comparison-heavy services; low bandwidth. | Radios or links with headings; text on solid panel, not over image; prices never hover-only; radio cards fallback. |
| Visual resource timetable grid (L2 · L) | Exchange the container | Rows = rooms, staff or courts; columns = time blocks; free cells are brand-tinted buttons; selecting picks a duration; mobile uses day tabs or sticky first column. | Gyms, classes, courts, co-working rooms, multi-practitioner clinics. | Single-resource booking; very narrow screens; irregular durations. | Real table/grid semantics with headers; cells are buttons with full labels; scroll cues; list-per-resource fallback. |
| Spatial seat map / venue explorer (L2 · XL) | Exchange the medium | Pan/zoom venue map → section → seats with row, price, sightline and accessibility notes; adjacent seats grouped; "best available" and list view beside it. | Theatres, arenas, concerts, trains, flights with seat selection. | General admission; no inventory data; low-end-only audience. | Never pan/zoom/drag-only: zoom buttons, section list, seat list, "best available"; keyboard arrows; 24 px min seats; list fallback. |
| Multi-day itinerary timeline (L2 · L) | Exchange the container | Sessions/stays drop onto day columns; overlaps and travel gaps raise plain-language conflict cards; per-block hold timers; totals update. | Festivals, retreats, conferences, group trips. | Single appointments; same-day services. | Blocks are buttons with time + title; Move earlier/later buttons (no drag-only); live summary; day-by-day add list fallback. |
| Ticket tier wall with steppers (L1 · M) | Exchange the container | Tier cards (Early/Standard/VIP) with inclusions, price and availability; per-tier quantity steppers; running order total with fees; sticky mobile button. | Conferences, festivals, workshops, tiered memberships. | Reserved seating; many ticket types; complex bundles. | Fieldset per tier; stepper names include the tier; sold-out disabled with text; totals announced; radio cards + quantity select fallback. |
| Real hold countdown with extension (L2 · M) | Exchange the choreography | Picking a slot places a real short hold; countdown sits beside the summary; Extend +5 min when inventory allows; expiry keeps entered details and shows nearest alternatives. | High-demand appointments, classes, limited slots, restaurant drops. | Plentiful inventory; instant in-person pay. | Don't announce each second; warn once at 60 s; preserve form on expiry; no fake holds; no-hold optimistic booking fallback. |
| Group availability poll (L2 · L) | Exchange the flow | Pick 3–8 candidate slots or paint a week grid; a share link collects availability; heat cells show counts; organiser locks the best overlap and sends invites. | Team meetings, family dinners, classes, workshops, interviews. | Instant single-person booking; regulated scheduling. | Grid cells are keyboard-operable checkboxes with descriptive names; heat includes count text; share-link copy status; manual thread fallback. |
| Map-first neighborhood discovery (L2 · L) | Exchange the container | Clustered pins by area; clicking a pin opens a card with the next three slots and Book; filters for service/time; synced list toggle. | City services, restaurants, salons, clinics, tours. | Remote services; sparse nationwide inventory. | List view is first-class; zoom buttons; geolocation only on request; no drag-only map; list of locations + next availability fallback. |
| Conversational booking thread (L2 · M) | Exchange the flow | A chat-like thread with structured service/day/time buttons and a confirm card; typing allowed but never required; thread continues by email/SMS. | Mobile-first salons, clinics, tutors, studios, local services. | Desktop enterprise scheduling; no messaging support; bot-hostile audiences. | Say it's automated; choices are real buttons; log has `role="log"`; labelled input; no timeouts; same steps as a web form fallback. |
| One-tap add-to-calendar + rebooking ritual (L2 · S) | Exchange the choreography | Confirmation centres "Add to calendar" (ICS/Google), directions, what to bring, and a reschedule strip with live alternatives; reminder opt-in with channel choice. | Clinics, salons, recurring services, classes, tickets. | One-off anonymous bookings; digital goods. | Real ICS link; timezone clear; reschedule confirmed in text; reminder opt-in unchecked; email confirmation with links fallback. |
| Flexible date bands ("Anytime") (L2 · M) | Exchange the control | Start with windows ("This week / Next month / Anytime") plus budget slider; results show the cheapest/most available dates; "I need a specific date" opens the exact picker. | Leisure travel, hotels, theatre, off-peak dining. | Fixed-date needs; urgent appointments; regulated bookings. | Radios; exact date control always present; total price; no fake scarcity; standard calendar + price-per-night fallback. |

**Top picks for award-level sites**
- **Near-term service booking:** next-available line + seven-day strip + daypart chips. Fastest path to
  "wow, that was easy", low build, strong a11y.
- **Signature moment:** availability clock dial (hospitality/salons) or visual resource timetable grid
  (gyms/clinics/studios) — one per page. Seat maps only with real inventory and a first-class list view.
- **Trust builders:** real hold with Extend + calendar/reschedule ritual on confirmation.
- **Skip** conversational booking unless a human/messaging channel actually exists behind it.

**Concept sketch — "Soonest open, then everything else"**
- **Mechanic:** the page opens with a booking card: a single sentence "Next available: tomorrow, 10:30
  with Maya — 45 min, €60" and a primary *Take this time* button; below, a day strip (10 days) with
  daypart chips and a "Pick a specific date" link. Choosing any chip flips the card into a summary
  ("Thu 18 Dec · 14:30 · 45 min · €60 · Free cancellation until 17 Dec, 14:30") with *Continue*.
- **Details & hold:** contact (name, email, phone with purpose note) on one screen; when the slot is
  scarce, Continue starts a real hold shown in the summary ("Held for 9:41 · Extend +5 min") — never
  fake. On expiry, a polite alert names the nearest alternatives and keeps the typed details.
- **Confirmation:** persistent card with booking reference, timezone, Add to calendar (ICS + Google),
  reschedule button opening live alternatives, directions/join link, and "What happens next".
- **Semantics & inputs:** slot chips are `<button>`s inside labelled daypart groups with full date/time
  in their names; timezone stated by name; summary is a `<dl>`; hold countdown is text (no per-second
  announcements, one polite warning at 60 s); confirmation headings receive focus after navigation.
- **Fallback & no-JS:** native `<input type="date">` + `<select>` of times; form posts to server, which
  enforces availability and returns a full confirmation page with ICS link. No drag-only dial required.
- **Reduced motion:** chip fill and summary expand become instant; no pulsing "available" dots.

**Pitfalls & microcopy**
- Never show times without dates; never show dates without timezone. "Tomorrow 10:30" needs the weekday
  and date nearby.
- Fully booked and past days are disabled with text, not styled as available.
- Price, duration, provider and cancellation window come before details entry, not at payment.
- Don't auto-select the most expensive slot or hide fees in "from" prices.
- **Strings:** "Soonest opening: tomorrow, 10:30 with Maya. Take it, or choose another day below." ·
  "Times shown in your timezone — Europe/Berlin." · "Held for 9:41 while you finish. Extend +5 min" ·
  "That hold expired, but nothing you typed is lost. Nearest openings: today 16:15, tomorrow 09:00." ·
  "You're booked for Thu 18 Dec, 14:30–15:15 with Maya. Free reschedule until 24 h before." · "Add to
  calendar · ICS · Google"

---

## 3.4 Product detail & configure

**Jobs.** Understand what the product is and how it will look at real scale; choose variant/finish/
personalisation; know price, lead time and stock; add to cart with confidence. **What must survive:**
all variant data synced (price, media, specs, stock), accessible option controls, readable summary of
choices, and a conventional buy action.

**Default — gallery left + title/price/selects/Add to cart right + tabs.** Understood everywhere and
easy to template. It fails because variants hide in dropdowns, changing one loses context or resets the
gallery, there's no scale reference, the buy box is separated from the objections content, and
configurators live in a separate app.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Variant matrix with preview wall (L1 · M) | Exchange the control | Every colour/size variant is a visual card or thumbnail with name, availability and reason; selecting updates gallery and buy box; data stays synced. | Apparel, shoes, fabrics, electronics colours, eyewear. | Hundreds of variants; no visual difference. | Radio group with names; unavailable disabled with text; swatch = check + ring + name; dropdown fallback. |
| In-place variant switch (L2 · M) | Exchange the choreography | Changing a swatch transforms the main image in place (crossfade/wipe ≤ 300 ms) and preloads likely next variants on focus/hover; index preserved. | Fashion, hardware, furniture, paint, autos with 2–8 visual variants. | No per-variant assets; metered connections. | State change in text; focus stays on swatch; preload respects `save-data`; page reload with variant param fallback. |
| In-scale / human-context gallery (L1 · S) | Exchange the medium | At least one image shows a hand, model, room or known object beside the product, with dimensions and captions as real text. | Furniture, apparel, bags, plants, appliances, bikes. | Digital goods; scale is irrelevant. | Descriptive alt text; captions as DOM text; zoom via button; cutout + text dimensions fallback. |
| Guided "find your fit" configurator (L2 · L) | Exchange the flow | Model → Finish → Personalisation → Summary in short chapters with the product always visible; summary checkpoint with price/lead time; shareable config URL. | Luxury, rings, watches, made-to-order furniture, bikes, kitchens. | Impulse buys; dozens of free-form options. | Stepper with `aria-current`; headings focused on change; choices are radios; no auto-advance; single-page option form fallback. |
| Sticky build summary / live receipt (L2 · M) | Exchange the choreography | A sticky card/bottom bar accumulates each choice with an Edit link, itemised surcharges, lead time, total and share link; stays visible while scrolling. | High-ticket configurable goods, made-to-order, B2B equipment. | Simple single-price products. | Definition list; polite change announcements; sticky bar never covers focused fields; static buy-box summary fallback. |
| Exploded view / part-by-part configurator (L2 · XL) | Exchange the medium | The product is explored as parts; selecting a part (or its list button) reveals finishes with surcharges; a summary table totals choices and lead time. | Furniture, bikes, watches, modular sofas, cars, industrial gear. | Single-variant products; size/colour-only choices. | Real radio groups per part; 3D clicks mirrored by part buttons; keyboard rotation; disabled reasons; step-form + summary fallback. |
| 3D hero with floating config HUD (L2 · XL) | Exchange the container | Full-viewport 3D product (orbit/zoom) with a translucent HUD holding name, price, options, quantity and Reserve; HUD collapses to a pill on mobile scroll. | Hardware, electronics, furniture, vehicles, luxury objects. | No 3D budget; low-end mobile traffic; text-heavy B2B. | HUD is standard DOM; 3D is enhancement with static gallery fallback; keyboard orbit; pause/stop auto-rotate; HUD contrast ≥ 4.5:1. |
| Configurator in a living scene (L2 · L) | Exchange the metaphor | The configured product sits in a room/landscape/time-of-day preset; lighting slider and scale cues make choices feel real; toggle back to studio view. | Furniture, lighting, outdoor gear, tiles, EVs. | Small accessories; specs-only buyers. | Scene is decorative; options are DOM controls; slider labelled; scene has text description; static room mockups fallback. |
| Personalisation canvas with mapped preview (L2 · L) | Exchange the medium | Typed or uploaded personalisation is previewed on the product itself with safe-area guides, placement choices and length validation; proof required before purchase. | Jewellery, gifts, leather goods, packaging, apparel, phone cases. | High-return custom goods with no proof step; sensitive uploads. | Labelled text input mirrored in preview description; placement drag has arrow-key/button alternative; text-field + post-purchase proof fallback. |
| Scroll-produced product story with sticky buy bar (L2 · M) | Exchange the choreography | Scrolling turns the product through materials, origin, engineering and care in chapters while a compact buy bar (price, variant, Add to cart) stays pinned; each chapter answers one objection. | Premium brands, bikes, appliances, skincare, furniture. | Price-sensitive comparison shoppers; little story; very slow connections. | No scroll-jacking; chapters are headings; scroll-padding keeps focus visible; reduced motion static frames; skip-to-buy link; long-form PDP with tabs fallback. |
| Add-to-cart inline mini-basket (L1 · S) | Exchange the choreography | Add button becomes an "Added" chip + non-modal popover with item, options, subtotal, View basket / Keep configuring; repeat adds update the same line; Undo. | Configurable products, sets, gifts, B2B parts. | Single-item flows where add should go straight to checkout. | Label changes for AT; polite status; Esc closes popover; Undo removes; navigate to cart page fallback. |
| Pull-in compare from PDP (L2 · M) | Exchange the container | Compare button opens a picker of recent/suggested products; a side-by-side table slides in, differences highlighted; state persists across pages. | Electronics, appliances, bikes, equipment, vehicles. | Cheap impulse goods; few shared attributes. | Real table; difference highlighted with text "differs"; focus returns on close; separate compare page fallback. |
| AR / try-on step inside the PDP (L2 · XL) | Exchange the medium | Optional "View in your room" (WebXR/model-viewer with fallbacks) or virtual try-on via camera/photo; snapshot saved; "can't use AR" opens a scale guide. | Eyewear, makeup, furniture, watches, shoes, paint. | AR adds little; no camera/WebXR; privacy-sensitive users. | Optional, never required; privacy note before camera; loaded only on tap; static model fallback; in-scale images + dimension guide fallback. |

**Top picks for award-level sites**
- **Almost always worth it:** variant matrix with preview wall + in-scale gallery + sticky build
  summary. All S–M, and together they fix the documented PDP failures more than a 3D model does.
- **Signature configure flow:** guided find-your-fit configurator (L) for high-consideration products,
  or exploded-view (XL) when parts/finishes are the story. Add the in-place variant switch for delight.
- **Story-driven brands:** scroll-produced story with sticky buy bar (M) — keep the buy bar real and
  price-accurate.
- **Conditional:** 3D hero, living scene, AR — only with real assets, a static fallback, and a pause for
  auto-rotation. Never let the 3D explore gate the buy button.

**Concept sketch — "Configure in chapters, receipt stays open"**
- **Mechanic:** the product sits sticky in a large stage (image or 3D if available); beside/below it,
  three short chapters: *Model* (2–3 visual cards with price/lead time), *Finish* (swatch lab with
  names and surcharges), *Make it yours* (optional engraving/monogram with mapped preview). The
  summary card — a live receipt — lists each choice with an Edit link, itemised surcharges, total and
  lead time, and ends with *Add to cart*.
- **Sync rule:** changing any choice updates gallery/stage, price, lead time, stock, specs and receipt
  simultaneously; nothing resets to a default or drops the visitor's scroll position.
- **Inputs & semantics:** each chapter is a `fieldset` with `legend`; choices are real radios styled as
  cards/swatches; the receipt is a `<dl>` with polite announcements on change; Edit links say "Edit
  finish"; the stage is decorative if the same information is in text.
- **States:** loading 3D (`aria-busy`, static poster first) · unavailable combo (disabled option with
  reason + nearest alternative) · personalisation overflow (inline text, not preview-only) · added
  (button becomes "Added ✓" + mini-basket popover, polite status; Undo).
- **Fallback:** no-3D = image gallery per variant; no-JS = single-page form with all options + summary
  + native submit to cart; mobile = stage collapses to a swipeable gallery, receipt becomes a sticky
  "Total €1,840 · Add to cart" bar that expands.

**Pitfalls & microcopy**
- Never hide sizes/colours in a dropdown when there are 8 or fewer; never make sold-out options vanish
  without a trace.
- Changing a variant must not reset quantity, scroll, open tab or personalisation text.
- "From €X" must be explained by the configurator's first choice, not a teaser price.
- 3D/AR must never autoplay sound, burn battery offscreen, or be the only route to dimensions.
- **Strings:** "Dusk finish, home scene — €999, ships 12–16 Jan. Reserve today for €0." · "Sage is sold
  out in 3-seat; 2-seat ships Thursday." · "Model is 178 cm and wears size M. Sofa shown in a 2.6 m
  room." · "Engraving preview — 14 of 16 characters. Check spelling; engraving is final." · "Added:
  Walnut, 2-seat, monogram 'M.A.' — €1,840. Keep configuring or view basket."
