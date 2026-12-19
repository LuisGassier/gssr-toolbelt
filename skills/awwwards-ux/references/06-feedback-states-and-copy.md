# 06 · Feedback States & Copy

## Contents

- 6.1 System states: loading, empty, error, success, progress, notifications, consent
- 6.2 Microcopy playbook for bold interactions
- 6.3 Announcement guidance (`aria-live`, `role="status"`, focus)
- 6.4 Consent, outage and recovery copy

Field guide for the moments between actions — loading, empty, error, success, progress, notifications,
permission and consent — plus a microcopy playbook for bold, non-standard controls. Companion to
`00-reinvention-framework.md` and `07-accessibility-contracts.md` (WCAG 4.1.3, 3.3.1–3.3.4, 2.2.2).

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · L3 new metaphor/ritual.
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks.
- **Budget:** states are where custom interactions usually fail. One polished error/success treatment
  matters more than a fifth animated section.

---

## 6.1 System states: loading, empty, error, success, progress, notifications, consent

**Jobs.** Know something is happening and how long; know what to do when there's nothing (or too much);
recover from failure without losing work; celebrate only real milestones; control interruptions and
privacy. **What must survive:** preserved input, accessible names, truthful status, and a persistent
record after any transient animation or toast.

**Default — spinner/skeleton, toast for everything, red banner, green check, "Nothing here yet",
"Page not found".** These are the fastest defaults in every component library. They fail because toasts
vanish before they're read, spinners show no structure, errors clear forms, empty states don't teach,
and consent/permission prompts interrupt before value is delivered.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Structure-shaped skeleton (L1 · S) | Exchange the choreography | Placeholder blocks match the coming heading/image/text/chart geometry; appears after ~300 ms; minimum 300 ms on screen; `aria-busy` on the region; one "Loading projects" announcement. | Feeds, dashboards, lists, product grids, profiles. | Responses under ~300 ms; unknown layouts; LCP hero media. | Stable dimensions prevent layout shift; shimmer off under reduced motion; hidden "Loading…" text; plain "Loading…" fallback. |
| Branded loading prelude with skip + real progress (L2 · M) | Exchange the choreography | A ≤ 3 s designed overture with real percent/step ("Fetching collection"), focusable Skip after ~1 s, content streaming behind; never blocks if data is ready. | Experiential/WebGL launches, heavy hero media, one-time arrivals. | Returning users on every page; slow networks; task apps. | Real `<progress>`; Skip focusable; no keyboard trap; reduced motion = static poster; streamed content fallback. |
| Named-milestone progress with honest estimates (L2 · M) | Exchange the container | Stages with names ("Contact → Verify → Review → Live"), current activity and real ETA ("Checking your ID — about 2 min"); completed stages clickable if editable. | KYC, applications, uploads, deployments, migrations, onboarding. | Actions under ~1 s; flows with no known stages. | `<ol>` + `aria-current="step"`; status announced on stage change only; `<progress>` with value; no fake percentages; spinner + text fallback. |
| Optimistic update with undo + sync indicator (L2 · M) | Exchange the choreography | Apply instantly, sync quietly with a subtle pending marker; on failure a non-modal alert + Undo/Retry near the item; undo window 8–10 s. | Likes, saving, reordering, quantity changes, task completion, cart edits. | Payments, regulated deletions, irreversible sends, conflict-heavy edits. | Don't steal focus for toasts; `role="status"` for success, alert for failure; Undo reachable; blocking spinner + confirm fallback. |
| Inline status chips + activity log (L1 · M) | Exchange the container | Status lives on each item ("Draft", "Saving", "Saved 14:32", "Failed — Retry") and a collapsible activity list keeps history with timestamps and undo; toasts only for cross-page results. | Dense editors, admin consoles, collaborative tools. | Simple one-field forms; marketing pages. | Chips use text + icon; transitions announced once; activity log is a list with `<time>`; toast never the only channel; top-right toast fallback. |
| Error as coach: cause + fix + keep my work (L1 · S) | Exchange the choreography | Plain-language cause near the cause, concrete fix, action button (Retry / Use suggestion / Edit field), human fallback, copyable error ID; error summary links to fields; nothing cleared. | Every form, payment, upload, integration, API error — baseline. | Nothing. | `aria-invalid` + `aria-describedby`; focus first invalid or summary; icon + text + border (not red-only); data preserved; plain text fallback. |
| Choose-your-recovery failure sheet (L2 · M) | Exchange the flow | Mid-task failure offers real paths: Retry · Auto-retry in 10 s (pausable/cancel) · Save draft · Change payment method · Contact a person · status link; names what failed and what is safe. | Payments, uploads, long applications, ticket checkout. | Trivial failures where one Retry button is enough. | `role="alertdialog"` or inline region focused to heading; each path a button; never auto-retry non-idempotent charges; Retry + text fallback. |
| Empty state as starting kit (L2 · S) | Exchange the container | Headline says what is empty and why, then 2–3 ways to begin ("Create your first project" · "Start from a template" · optional sample data); one task-tied illustration. | New workspaces, saved lists, dashboards, inboxes, community profiles. | Error-caused emptiness (show the error state); "inbox zero" goals. | Real heading; explanation as text; links/buttons; announced if it appears dynamically; plain "No items yet" fallback. |
| Earned success moment (L1 · S) | Add character | One brief flourish for true milestones (first win, booking confirmed, course finished) with a persistent text result and next action; no sound by default. | Onboarding completion, first sale, booking confirmation, course finish. | Every save/like/toggle; enterprise settings; error-adjacent moments. | Message persists after animation; reduced motion = static success; no flashing > 3/s; confetti canvas `aria-hidden`; static success line fallback. |
| 404 as a navigable micro-world (L2 · M) | Exchange the metaphor | A small branded scene makes being lost memorable, but the overlay always says "This page moved or never existed" with Home · Search · Back and 3 popular links; scene skippable. | Strong-identity brands, agencies, games, cultural institutions. | Banking, healthcare, government, time-critical tasks. | `<h1>Page not found</h1>` with context; scene has text alternative; not a keyboard trap; focus to search; reduced motion static; plain 404 fallback. |
| Honest maintenance page (L1 · S) | Exchange the container | Says what is unavailable, since when, status-page link, email-notify form, honest ETA ("No ETA yet — updates every 30 min"), cached help links. | SaaS, ecommerce, utilities, APIs, planned maintenance. | Actions that auto-retry successfully with no user action needed. | No cute copy hiding the outage; email field labelled; no auto-refresh stealing focus; plain 503 text + status link fallback. |
| Public ops board / status page (L2 · M) | Exchange the container | Component statuses with text + icon, 90-day uptime bars, incident timeline with next-update time, separate email/RSS/SMS subscription (not marketing). | APIs, SaaS, infrastructure, payments, large consumer apps. | No monitoring/users to inform. | Status as text + icon; timeline as ordered list; uptime table equivalent; subscription unchecked; static banner + link fallback. |
| Just-in-time permission card (L2 · S) | Exchange the choreography | Ask for camera/location/notifications only at the trigger, with benefit + what is stored, primary Allow and equal Not now, a "Why we ask" link; native prompt fires only after click. | Notifications, AR/scan camera, voice briefs, maps, invites. | On page load; blocking onboarding before value; cold prompts. | Heading + region; Esc = not now; native prompt only after a user gesture; choice remembered; no nagging; inline explanation fallback. |
| Habit progress (rings, streaks, gentle nudges) (L2 · M) | Add character | Optional daily goal ring, streak with "rest day" freeze, opt-in nudges, stats readable as text; never blocks core use; no shame states. | Learning, fitness, language apps, writing, savings. | Anxiety-prone or clinical contexts; guilt-driven retention. | Value as text/`aria-valuenow`; nudges opt-out; no red failure frames; plain text stats + opt-in reminders fallback. |

**Top picks for award-level sites**
- **Always ship:** error-as-coach, structure-shaped skeletons, empty-state starting kit, honest
  milestone progress. These are the baseline juries feel when they actually use the site.
- **Signature failure path:** choose-your-recovery failure sheet for checkout/booking/application flows
  — a genuinely differentiating trust moment (M effort).
- **Brand moments with restraint:** one short loading prelude with a real Skip, or a 404 micro-world;
  404 must route lost visitors in one click.
- **Success:** reserve celebration for real milestones; a persistent receipt with "what happens next"
  beats confetti every time. Never make confetti the only success signal.

**Decision guide**

| Situation | Feedback pattern | Must persist after animation |
| --- | --- | --- |
| < 300 ms operation | No loader at all; instant state change | — |
| 300 ms–5 s fetch | Skeleton matching layout + `aria-busy` | Result or error state |
| > 5 s staged work | Named-milestone progress with ETA | Status page / resume link / receipt |
| Reversible action | Optimistic + Undo (8–10 s) | Final state or retry |
| Money / irreversible action | Conventional spinner + confirm + failure sheet | Receipt, retry, human contact |
| Nothing to show | Empty state as starting kit | — |
| Permission needed | Just-in-time card at the trigger | Remembered choice |

**Concept sketch — "Failure sheet that behaves like a helpful colleague"**
- **Mechanic:** when a payment or booking fails mid-flow, the page keeps every field and opens an
  inline recovery panel above the pay button (not a full-page redirect). It states what happened and
  what is safe — "Your bank declined the card ending 4242. You haven't been charged." — then offers
  four real buttons: *Try this card again* · *Use another card* · *Pay on your phone* (if available) ·
  *Talk to a person* (with order reference attached). Auto-retry appears only for idempotent steps, with
  a pausing 10-second ring.
- **Semantics:** panel is a `role="alert"` region with `tabindex="-1"` heading that receives focus; each
  option is a `<button>`/`<a>`; the error ID is selectable text with a Copy button (`role="status"`
  "Copied"); disabled states explained.
- **States:** failure (panel open, focus on heading) · retrying (button busy + "Checking with your bank…"
  status) · resolved (panel collapses to a persistent success line; order receipt follows) · second
  failure (same panel, updated message, never clears inputs).
- **Fallback & motion:** without JS, server re-renders the payment page with the same message at the
  top and the form pre-filled; reduced motion = instant panel, static countdown text.

**Pitfalls & microcopy**
- Toasts are never the only feedback for errors, saved state, or anything a screen reader needs to act
  on; keep the record in the page or activity log.
- Never auto-retry a charge without consent; never clear a form on error; never count down fake timers.
- **Strings:** "Loading your projects — 12 of 48" · "No projects yet. Create your first project, or
  start from a template." · "We couldn't save that just now — your text is still here. Retry" ·
  "Saved 14:32 · Undo" · "Brief sent. Maya replies within one working day; a copy is in your inbox." ·
  "Your bank declined the card ending 4242. Nothing was charged. Your order is still here." ·
  "Allow notifications? We'll only ping you when a booking slot opens. Not now · Why we ask" ·
  "This page moved or never existed. Try search, or pick up from these three places →"

---

## 6.2 Microcopy playbook for bold interactions

Custom controls fail on copy before they fail on code. Every non-standard interaction needs *more*
labels, hints and feedback than a native one, not less.

**House rules**
1. **Name the thing and its value.** Labels say what the control changes ("Team size: 12 people"), not
   "Adjust". Selected values are repeated in text beside visual controls.
2. **Say what happens next and how long.** Before the action, state the outcome and timing; after it,
   confirm with the concrete result and next step.
3. **Explain the non-standard.** A first-time visitor gets one cue on how to operate it and one on how
   to do it by keyboard/typing ("Drag to pan — or use the arrow buttons").
4. **Rough is fine; precision is promised only when real.** Never dress a guess as a quote.
5. **Errors = cause + fix + safety.** What went wrong, how to fix it, and that work is preserved.
6. **Buttons are verbs with objects.** "Send brief", "Reserve for €0", "Add to bag" — not Submit/OK/Yes.
7. **Why-we-ask beats "optional".** If a field is optional, say what skipping costs; if it's required,
   say why it matters.
8. **Same voice everywhere, calmer under stress.** Personality lives in onboarding and success; errors,
   payments and consent use plain, short sentences.

**Tone calibration**

| Context | Tone | Sounds like | Avoid | Never |
| --- | --- | --- | --- | --- |
| High-stakes error / payment failure | Calm, factual, accountable | "Nothing was charged. Your order is still here." | Exclamation marks, blame, error codes alone | Humour at the user's expense |
| Onboarding / first run | Encouraging, concrete | "Three quick questions — you'll see your brief before it sends." | Hype, fake urgency | Forced enthusiasm |
| Playful brand moments (hero, success, 404) | Brand voice, one wink max | "Lost? It happens. Here's the way back." | Puns in nav or errors | Jokes in legal/consent |
| Consent / privacy | Neutral, symmetrical, plain | "Accept all · Reject all · Manage choices" | Guilt, "We value your privacy" walls | Preselected optional cookies |
| Destructive confirm | Direct, specific, reversible | "Delete 'Kitchen rebuild'? 3 files and 2 notes go with it." | "Are you sure?" | Hiding the safe choice |
| Success / milestone | Warm, brief, next-step | "Booked. Calendar invite is on its way." | Overpromising | Confetti instead of a receipt |
| Outage / status | Honest, specific, timetabled | "Checkout is down since 14:05. Updates every 30 min." | Cute filler, silent auto-refresh | "Something went wrong" with no link |
| Help / human handoff | Reassuring, real | "Chat now — about 4 min wait. Or leave your number." | Fake wait times | Hiding the person |

**Element-by-element: before → after**

| Element | Weak / default | Stronger, specific |
| --- | --- | --- |
| Label | "Name" · "Password" · "Quantity" | "Your name" · "Create a password" · "Standard tickets — how many?" |
| Placeholder / example | "Enter email" as placeholder-only | Real label "Email" + example placeholder "maya@studio.com" (never the label) |
| Hint before action | "Password must meet requirements" | "At least 12 characters. A short phrase works well." |
| Hint for a custom control | "Drag to explore" | "Drag to pan · scroll to zoom · or use + / − and arrow keys." |
| Optional field rationale | "Phone (optional)" | "Phone — only if you'd rather we call. We call 9–17 CET, and only about this brief." |
| Budget / sensitive ask | "Budget?" | "Rough budget — most brand sites like this land between $20–35k. We use it to suggest a scope, not to quote." |
| Progress | "Loading…" · "50%" | "Loading 12 of 48 projects" · "Step 2 of 4 · Delivery" · "Checking your ID — about 2 min" |
| Inline validation | "Invalid email" | "That email is missing the part after @. Did you mean maya@studio.com?" |
| Password checklist | Rules revealed on submit | "12+ characters" ✓ · "Not your email address" ✓ · "Mix of words is fine — no symbols needed" |
| Payment error | "Payment failed" | "Your bank declined the card ending 4242. Nothing was charged. Try another card or use a different method." |
| File limit error | "File too large" | "This PNG is 24 MB. Compress it to under 15 MB, or paste a link instead." |
| Network failure | "Error 500" | "We couldn't send your brief — our server hiccuped. Your text is still here. Retry, or copy it and email hello@studio.com." |
| Success (form) | "Success!" | "Brief sent. Maya replies within one working day; a copy is in your inbox." |
| Success (save) | "Saved" | "Saved 14:32 · Undo" |
| Success (order/booking) | "Thank you for your order" | "Order #A-4821 confirmed · arrives 19–23 Dec · tracking by email. Or: You're booked Thu 18 Dec, 14:30 with Maya — add to calendar." |
| Empty state | "Nothing here yet" | "No projects yet — this is where your team will organise work. Create your first project, or start from a template." |
| Zero search results | "No results found" | "No exact matches for 'linen blazer size 8'. Remove Size 8 to see 5 linen blazers, or browse all blazers." |
| Button label | "Submit" · "Continue" · "OK" | "Send brief" · "Choose delivery" · "Keep my changes" |
| Dialog confirm | "Yes / No" | "Keep project" / "Delete project — can't be undone" |
| Consent buttons | "Accept" (filled) + "Reject" (tiny link) | "Accept all" · "Reject all" · "Manage choices" — equal size, contrast and clicks |
| Locale suggestion | Auto-redirect | "Looks like you're in France — switch to Français (EUR)? Switch · Stay in English (USD)" |
| 404 | "Page not found" | "This page moved or never existed. Search, go home, or pick up from these three places →" |

**Copy for non-standard controls**

| Control | What the copy must explain | Sample strings | What gets announced |
| --- | --- | --- | --- |
| Slider / range | What the track measures, current value in user units, coarse-vs-exact | "Team size — 12 people. Drag, or type an exact number." · "Rough is fine; exact entry works too." | Current value on settle ("12 people"), not every tick |
| Dial / clock | That hours are open arcs, how to move the hand, typed toggle | "Pick a time. Grey arcs are already booked — or type a time instead." | "14:30 selected" |
| Drag / reorder / brush | That buttons exist and are the accessible primary path | "Reorder with Move up / Move down — dragging also works." · "Brush the range, or type start and end dates." | "Moved to position 2 of 5" |
| Conversational flow | What it is, how many steps, that answers are editable | "Three questions, about 40 seconds. You'll see a summary before sending." · "Review and edit anything below." | Validation and submission only; not every reply |
| Canvas / board | How to pan/zoom with buttons and keys; how to switch to a list | "Drag to pan · + / − to zoom · or switch to the list." | View changes ("List view, 18 items") |
| Upload / camera | Formats/sizes first, why camera/location is needed, privacy | "JPG, PNG or PDF · up to 15 MB. Photos stay private and are deleted after review." | Each file state once ("Front of ID uploaded") |
| Availability picker | Timezone by name, full dates, what "unavailable" means | "Times in Europe/Berlin (CET). Fully booked days are greyed out." | "Thu 18 Dec, 14:30, 45 minutes, with Maya" |
| Command palette | What it searches, shortcuts, how to exit | "Search or jump to… Type > for commands. Esc closes." | "6 results. First: New project." |
| Filter chips | Active filters, counts, how to remove | "4 filters · 38 results · Remove filter: In stock" | "38 results. In stock removed." |
| Price simulator | Assumptions, billing unit, that it's an estimate | "Estimated for 12 people on annual billing. Includes VAT. Renews 12 Jan 2027." | Recommended plan + total on settle |
| OTP | Where the code went, how many digits, resend timing | "6-digit code sent to +34 ••• ••• 118. Paste the whole code if you like." | "Code accepted" / "Wrong code. 2 attempts left." |
| Consent purposes | What each purpose does, examples, vendor count | "Analytics (3 vendors) — helps us see which guides get used. Off by default." | Toggle state changes; saved confirmation |

---

## 6.3 Announcement guidance (`aria-live`, `role="status"`, focus)

**Rules**
1. **Live region must exist before you write to it.** Render an empty container at page load, then set
   its text. Injecting a populated live region usually produces no announcement.
2. **`role="status"` (polite) is the default** for saved/loaded/copied/results-updated. Reserve
   `role="alert"` (assertive, interrupting) for failures the user must act on now; use `role="log"`
   for chat/activity streams and `<progress>`/`role="progressbar"` with value for progress.
3. **Focus moves are not announcements.** When opening a dialog, changing step, or showing an error
   summary, move focus to the new heading (`tabindex="-1"`) — the heading's own text is then read. Do
   not also push the same sentence into a live region (double speech).
4. **Throttle noisy values.** Sliders, character counts, filter result counts, upload progress: announce
   on settle/change-end or debounce 300–500 ms; uploads announce once per state transition.
5. **Don't move focus for status.** Toasts and status messages are read without stealing focus; if a
   toast carries Undo, make it reachable by Tab and give it a keyboard shortcut or a persistent action.
6. **Visible text = announced text.** Accessible names of custom buttons include the visible label
   (WCAG 2.5.3 Label in Name).
7. **Errors:** inline message linked via `aria-describedby` and `aria-invalid="true"`; on submit, focus
   an error summary (or the first invalid field) that lists causes with links; fix on blur/re-edit.

**Event → mechanism → wording**

| Event | Mechanism | Timing / throttle | Example string |
| --- | --- | --- | --- |
| Field invalid on blur | `aria-describedby` + `aria-invalid`; visible message | Immediate; once per blur | "Enter a date after today." |
| Submit with errors | Error summary focused (`tabindex="-1"`), list links to fields | Once on submit | "2 things need fixing: email, delivery date." |
| Step / chapter changed | Focus new heading; no live region needed | On change | "Step 2 of 4 · Where should it go?" |
| Results filtered / sorted | `role="status"` | Debounce 300–500 ms | "38 results for Dresses, Red." |
| Slider / range settled | `role="status"` with current value text | On change-end or 300 ms debounce | "Team size: 12 people." |
| Save / copy / undo | `role="status"` | Once per action | "Saved 14:32. Undo available." |
| Generic success | `role="status"` | Once | "Brief sent. Maya replies within one working day." |
| Unexpected failure | `role="alert"` only if actionable now | Once; focus stays or goes to recovery heading | "Couldn't send. Your text is still here. Retry." |
| File state change | `role="status"` per transition | Once per file per state | "Front of ID uploaded." |
| Hold countdown | Visible text; status warning at 60 s | No per-second announcements | "Your hold expires in 1 minute." |
| Chat / activity entry | `role="log"` | On arrival | Newest message |
| Toast with Undo | `role="status"` + focusable Undo button, no focus steal | Once | "Item removed. Undo." |

```html
<!-- Persistent polite status region: exists at load, updated by JS -->
<div id="sr-status" role="status" aria-live="polite" aria-atomic="true"></div>

<!-- Focus-target error summary (not a live region; focus does the announcing) -->
<div id="error-summary" role="group" aria-labelledby="error-summary-title" tabindex="-1">
  <h2 id="error-summary-title">2 things need fixing</h2>
  <ul>
    <li><a href="#email">Email is missing the part after @</a></li>
    <li><a href="#date">Delivery date must be after today</a></li>
  </ul>
</div>

<!-- Field with linked hint + error; swap aria-invalid and reveal the error text via JS -->
<label for="email">Email</label>
<p id="email-hint">Only used to reply to this brief.</p>
<input id="email" name="email" type="email" autocomplete="email"
       aria-describedby="email-hint email-error" aria-invalid="true">
<p id="email-error">That email is missing the part after @. Did you mean maya@studio.com?</p>
```

---

## 6.4 Consent, outage and recovery copy

- **Consent first layer:** "Cookies? Yes, please." is fine as a heading only if *Accept all*, *Reject
  all* and *Manage choices* are equal buttons and the summary says what data is used for. Reject must
  never be hidden behind "Manage". Esc must not accept. Withdrawal is always one visible "Cookie
  settings" link away.
- **Consent by purpose:** describe the job, not the vendor list: "Analytics (3 vendors) — tells us
  which guides get used. Off." Vendor details expand underneath. Necessary is on and explained:
  "Needed to keep your basket and sign-in working."
- **Outage:** "Checkout is unavailable since 14:05 CET. We don't have an ETA yet — we'll update this
  page every 30 minutes. Your basket is saved. Status page ↗ · Email me updates." No jokes, no
  auto-refresh that steals focus.
- **Recovery sheet:** "Payment didn't go through — nothing was charged. Your order and address are
  still here. Try again · Use another card · Talk to a person (quote your order #A-4821)."
- **404:** "This page moved or never existed." + Search, Home, 3 popular destinations. The scene is
  optional; the exits are not.
- **Permission:** "Allow location? We use it once to show the three nearest pick-up points — it isn't
  stored with your order. Allow · Not now · Why we ask".

**Copy QA checklist**
- [ ] Every control has a visible text label and any custom interaction has a one-line "how to" cue.
- [ ] Selected values are echoed in text; nothing meaningful is colour-only or hover-only.
- [ ] Every error names the cause and the fix, and states that entered data is kept.
- [ ] Every success names the concrete outcome and the next step, and persists on screen.
- [ ] Every empty state has at least one real action.
- [ ] Optional fields say why they're asked; required fields say why they matter.
- [ ] Buttons and dialog choices are verbs with objects; destructive choices name the safe option.
- [ ] Consent options are equal weight; nothing optional is pre-ticked.
- [ ] Status updates are throttled and use the mechanisms in §6.3; focus moves are deliberate.
- [ ] Strings are real product strings — no lorem, no placeholder "Coming soon", no fake counts.
