# 01 · Forms & Inputs

## Contents

- 1.1 Contact, lead capture, waitlist & newsletter
- 1.2 Text inputs & validation (email, name, message, password, OTP, phone)
- 1.3 File, media upload & avatar
- 1.4 Onboarding, signup, login, KYC & progressive profiling

Field guide for reinventing forms without losing the job. Companion to `00-reinvention-framework.md`
(tactics, ambition ladder, boldness budget) and `07-accessibility-contracts.md` (native-first
control contracts, keyboard maps, announcements). Fill `assets/templates/interaction-spec.md` before
building any non-standard control.

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · **L3 new metaphor / ritual** (max one per page).
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks incl. assets/perf.
- **Tactic** names match the framework: exchange the control / flow / container / metaphor / medium /
  choreography, compress & anticipate, add character, ritualize.
- **Budget:** L2+ moments follow the boldness level. Auth, payment, legal disclosures and error recovery stay
  conventional, with a "prefer typing?" path reachable from any bold intake.

---

## 1.1 Contact, lead capture, waitlist & newsletter

**Jobs.** Ask a pre-sale question · request a quote or brief · join a waitlist · subscribe · press or
support. **What must survive:** reply-to address, the message/need, consent, response-time
expectation, and a human email link.

**Default — stacked contact form + footer newsletter input.** Cheap to build and universally
understood, so it survives every redesign. It fails because it pushes all the framing work onto the
visitor, gives no sense of who answers or when, and is where brand voice usually dies. Tells: rows of
Name / Email / Message, one generic "Submit", a bare footer email field with no frequency promise.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| One-question-at-a-time concierge (L2 · M) | Exchange flow | One prompt per screen, visible step count, Back always present, editable summary before Send. | Qualification-heavy leads, budget/timeline discovery, mobile traffic, multi-audience inboxes. | One-field requests; attachments-heavy tickets; visitors with no patience for ceremony. | Form landmark, one heading per step, focus moves to heading; step count in text; static multi-step fieldset with no-JS submit. |
| Intent cards first (L1 · S) | Exchange flow | Three or four large routes (New project / Careers / Press / Support) reveal only that route's short form and reply time. | Studios with several audiences sharing one page. | Single-audience pages or one unified inbox needing identical fields. | Real radio group or links; panel gets focus; three anchor-linked sections as fallback. |
| Save-and-resume brief with receipts (L2 · M) | Exchange flow | Break a long brief into 2–3 autosaving micro-chapters; each completed part collapses to a check row; email resume link. | Long B2B RFPs, security questionnaires, enterprise lead forms. | Three-field forms; privacy-sensitive visitors who dislike stored drafts. | "Draft saved" announced politely; resume link single-use; no exit-intent popups; plain form + save link fallback. |
| Mad-lib sentence form (L2 · M) | Exchange the control | Blanks live inside a readable human sentence; widths grow with input; confirmation repeats the finished sentence. | Studios, creators, events, editorial sites, short 3–4 field briefs. | Long addresses, sensitive data, strict legal forms, sentence order that changes per locale. | Sentence stays in DOM order; real label per blank (never placeholder-only); errors after the blank; labelled fieldset fallback in same order. |
| Budget & scope sliders with live brief (L2 · S) | Exchange the control | Two coarse sliders (budget band, timeline) produce a one-line summary; synced numeric fields keep exact entry. | Studios qualifying budget without an awkward "what's your budget?" field. | Exact quotes, hourly billing, visitors who don't know budgets, low-ticket services. | Native range or ARIA slider plus number inputs; label above track; arrows/Home/End; select-band fallback. |
| Brief slip / live quote document (L2 · M) | Exchange the container | The form is a branded slip that fills itself: chosen services add line items, totals and duration update, send or export. | Freelancers, print, events, trades, any quote-shaped engagement. | Exploratory leads who don't know scope; sensitive negotiations. | Real inputs (not `contenteditable`); document headings; totals in text; standard form with static summary fallback. |
| Card-stack brief builder (L2 · M) | Exchange the container | Qualify via 3–6 tactile cards sorted with explicit Accept / Skip buttons (drag optional); final card summarises and asks for email. | Agencies scoring leads, product finders, short surveys. | Compliance-critical entry; visitors who frequently change earlier answers. | Accept/Skip buttons are primary — never drag-only; card group with heading; "Card 2 of 5" announced; radio-list fallback. |
| Calendar-first "skip the form" call (L2 · L) | Exchange flow | Show real slots for the next 7 days before asking anything; picking one opens a two-field confirmation with calendar invite. | Sales calls, demos, consultations where a conversation beats a brief. | No scheduling tooling; leads not ready to talk; timezone-heavy audiences. | Timezone name + full date/time on each slot button; focus-managed dialog; embedded scheduler or plain form fallback. |
| Map-pin studio chooser (L2 · L) | Exchange the container | Pick a city or pin on a stylised map; that office's local time, phone and short form open beside it. | Multi-city agencies, hotels, clinics, venues. | Remote-only teams; unreliable map tiles; abstract services. | Text list of office buttons beside the map — never map-only; pins named; list of expandable office cards fallback. |
| Voice note with editable transcript (L3 · L) | Exchange the medium | Record a 30–60 s pitch, get an editable transcript, correct or trim it, attach audio + text. | Creative pitches, visitors who think faster than they type, mobile-first leads. | Noisy rooms, privacy-sensitive briefs, no transcription budget. | Explain permission before the browser prompt; button with pressed state; transcript is authoritative; typed field + audio upload fallback. |
| Async whiteboard / video pitch canvas (L3 · XL) | Exchange the medium | A mini board for sticky notes, drops and a short screen recording, saved as a shareable link; text brief sits below. | RFP/creative pitch pages, workshops, community input walls. | Broad consumer leads, regulated intake, low bandwidth, no moderation plan. | Canvas needs equivalent text brief + image upload; every pen tool a labelled button; plain form fallback. |
| Floating composer dock (L2 · M) | Exchange the choreography | A pill trigger opens a compact email + message composer anywhere; on success it becomes a receipt with reply time; bottom sheet on mobile. | Lead capture from any page, service businesses, quick questions. | Long briefs; pages with their own bottom navigation. | `role="dialog"` with focus trap, Esc, focus returns to trigger; never opens automatically; link to full contact page fallback. |
| Reactive surface that warms as you fill (L1 · S) | Add character | Theme variables (temperature/glow/weight) shift as fields become valid; helper line states what remains. | Energy, craft, hospitality, fitness — brands where intensity is the product. | Conversion-critical forms, low-power devices, legal or medical intake. | Never colour-only: pair with "3 of 4 answered"; no rAF loop; contrast ≥ 4.5:1 at every state; static form + progress text fallback. |

**Top picks for award-level sites**
- **Signature contact flow:** mad-lib sentence *or* 3-question concierge that ends in an editable
  summary. Pick mad-lib for short 3–4 field briefs, concierge when qualification matters.
- **Quote-shaped businesses:** brief slip / live quote document — the output *is* the value.
- **Newsletter / waitlist:** one oversized display-type field with a real label and an inline
  frequency choice ("One letter a month. Unsubscribe in one click."). Add tasteful character, not a
  second L3 moment.

**Decision guide**

| Situation | Pick | Why |
| --- | --- | --- |
| 1–2 fields, low commitment | L1 oversized field / inline composer | Ceremony would cost more than it earns. |
| 3–4 fields, brand-led | Mad-lib sentence | Reads as a human introduction; fast to build. |
| 5+ qualifying questions | Concierge with editable summary | One decision per screen keeps mobile completion high. |
| Needs budget, scope, line items | Brief slip or sliders + live brief | Shows what the answer buys; removes the awkward ask. |
| Visitors are choosing a person/office | Intent cards or map-pin chooser | Routing happens before typing. |

**Concept sketch — "Three-chapter brief with a living summary"**
- **Entry affordance:** a sentence-style opener: "Tell us what you're making. Three short questions, about 40 seconds." Progress reads "1 of 3" in text; the summary panel is visible from the start as an empty slip with the heading *Your brief*.
- **Chapters:** (1) *What are we making?* — service tiles + free-text line; (2) *Rough budget and timing* — two sliders with synced number fields and tick labels, plus "Not sure yet"; (3) *Reach you at* — email, optional phone, consent checkbox. Enter advances; Back is always visible; optional fields are explicitly Skippable.
- **Living artifact:** each answer fills the slip on the right (desktop) or in a collapsed bar (mobile). At the end the slip becomes editable — every line has a link back to its chapter — then *Send brief*. Confirmation keeps the slip on screen, states the reply time and offers "Copy brief" + a direct email link.
- **States:** idle (empty slip skeleton) · typing (slip updates on blur/change, not every keystroke) · error (inline under field + summary) · disabled (no submit until required fields valid) · sending (button locked, status text) · success (slip persists; shown again on reload) · offline (draft kept locally, retry offered).
- **Semantics & fallback:** one `<form>` landmark; each chapter a `<fieldset>` with a `<legend>`/heading that receives focus on step change; sliders are native `<input type="range">` paired with `<input type="number">`; the slip is a `<dl>` summary with `aria-live="polite"` on the active step only; no-JS renders all three fieldsets in one column with the same field order.
- **Mobile:** single column; summary collapses to a sticky "View brief (2 of 3)" disclosure that opens as a sheet; sliders get 44 px thumbs; keyboard type per field (`type="email"`, `inputmode="tel"`, `autocomplete` tokens).
- **Motion:** chapter swap 180–240 ms fade/slide in reading direction; slip line slide-in 160 ms; reduced motion = instant swap; no scroll-jacking, no confetti before a real human replies.

**Pitfalls & microcopy**
- A "conversational" form with chat bubbles but no compression, defaults, or live artifact is a tax — it adds screens without removing work.
- Never fake a chat log for a one-shot form; if it looks like chat, keep an editable transcript.
- Don't add qualifying questions that don't change routing or the reply; every field must earn its place.
- Sliders must not imply precision they don't have ("$20–35k" is honest; "$23,417" is not).
- Newsletter: say frequency, content, and unsubscribe in the same visual unit. No pre-ticked marketing consent.
- **Strings:** "What are we making? A sentence is enough — skip if you're unsure." · "Rough is fine. Most projects like this land between $20–35k." · "Anything else? Optional." · "Here's your brief — edit any line, or copy it and email us directly." · "Sent. Maya reads these between 9–17 CET; you'll hear back within one working day." · "One letter a month, first Tuesday. Unsubscribe in one click."

---

## 1.2 Text inputs & validation (email, name, message, password, OTP, phone)

**Jobs.** Enter contact details correctly, write a message, choose a password, prove control of a phone
or inbox, fix mistakes without retyping. **What must survive:** every character the visitor typed,
the right mobile keyboard, autofill/autocomplete, and readable error recovery.

**Default — label above + placeholder + errors on submit.** Native inputs are accessible, fast and free
to build. The pattern fails when the placeholder replaces the label, names are split unnecessarily,
limits appear only after failure, errors are red-only, masks block paste/autofill, and there are no
`autocomplete` tokens. Baseline fixes are not optional (validation coach row below).

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Inline fill-in-the-blank sentence (L2 · S) | Exchange the control | 2–5 growing blanks embedded in a sentence; Tab moves blank to blank; completed sentence shown before send. | Short conversational forms, newsletter preference capture, brand contact. | Long forms, addresses, locales where grammar/order changes. | DOM order = reading order; real `<label>` per blank; errors linked with `aria-describedby`; stacked labelled fields fallback. |
| Oversized display-type field (L1 · S) | Exchange the control | The active input is display typography (40–96 px, fluid `clamp()`); helper line and constraint sit below; secondary fields appear after first is valid. | Waitlist, newsletter hero, event check-in, single-field capture. | Multi-field or address forms; long text; low-vision visitors without zoom resilience. | ≥ 16 px on mobile; real visible label; no per-character animation; reflows at 200% zoom; native labelled input fallback. |
| Single identity field with detected type (L1 · S) | Compress & anticipate | One field takes email or phone; a quiet chip names the detected kind; only ask again if ambiguous. | Login, signup, password reset, callback requests. | Flows needing both email and phone; strict KYC. | Visible type label; `autocomplete` token switches with detection; never block submit on guessing; native labelled input fallback. |
| Localized mask with forgiving paste (L1 · S) | Exchange the control | Format phone/card/amount while typing, but normalise any pasted format; raw value stored separately. | Phone, card, expiry, tax IDs, licence keys. | Emails, free text, values with formats you cannot normalise. | `inputmode`/`autocomplete`; paste never blocked; hint shows accepted example; plain input + hint fallback. |
| Validation coach: on-blur check + error summary (L1 · S) | Exchange the choreography | Validate on blur; password rules as a live checklist after first blur; linked error summary + inline messages; work preserved. | Every form — treat as baseline, not an "alternative". | Nothing; only live-from-first-keystroke is wrong. | `aria-invalid`, `aria-describedby`, focus first invalid or summary; icon + text + border; server uses same messages. |
| Character budget bar / remaining fuel (L1 · S) | Add character | A bar or ring depletes with typed text; plain-language "48 left"; hard stop only at the real server limit. | SMS fields, bios, meta descriptions, engraved/personalised text, short answers. | Soft limits that censor expression; long-form writing. | Don't announce each keystroke: initial limit via `aria-describedby`, polite update on pause or every ~20 chars; static helper fallback. |
| Magic paste / capture-to-fill (L2 · L) | Compress & anticipate | Paste an email signature, invoice or address; parsed values appear in editable fields/chips for review before commit. | B2B lead forms, address entry, expense fields, event registration. | Sensitive documents without consent/retention notice; people who prefer typing. | Announce parsing status; review before commit; OCR needs editable text fallback; manual fields fallback. |
| Command-line / slash input (L3 · M) | Exchange the medium | Typed commands or natural phrases autocomplete into structured fields; syntax stays visible and editable. | Developer tools, ops consoles, AI products, internal tools. | Consumer audiences, accessibility-first public services. | Combobox + listbox with `aria-activedescendant`; every command also a button; no auto-submit; plain fields fallback. |
| Live mirror preview (L2 · S) | Exchange the choreography | Typed name/message/company appears live on the object it will live on (badge, card, engraved box, social post). | Personalised gifts, event badges, website builders, brand-kit signup. | Previews that could embarrass on shared screens; pure data entry. | Preview `aria-hidden` if it duplicates the input; overflow warned in text; readable after zoom; read-only summary fallback. |
| Auto-growing textarea + contextual follow-up (L1 · S) | Exchange the flow | Message box grows; when the text is very short, one quiet optional question ("Any deadline in mind?") appears below; send never blocked. | Contact messages, support tickets, feedback, creative briefs. | Time-critical tickets where extra questions delay routing. | Reserve footer space so the submit button doesn't move; follow-up is a real labelled field; fixed textarea + optional field fallback. |
| "Did you mean…?" suggestion chip (L2 · S) | Compress & anticipate | On blur, offer a one-tap domain/typo fix with Use suggestion / Keep mine; never rewrite silently. | Email signup, checkout email, addresses, booking names. | Passwords, codes, usernames where a suggestion is nonsense. | Two descriptive buttons; original value kept; focus not stolen; polite status; inline "please correct" text fallback. |
| OTP as one real input styled as slots (L1 · S) | Exchange the control | One monospace input draws six visual slots behind it; paste fills all; resend is a 30 s countdown then a button. | SMS/email verification, 2FA, passwordless sign-in. | Per-digit validation; alphanumeric codes with ambiguous characters. | Never six separate inputs; `autocomplete="one-time-code"`, `inputmode="numeric"`; label says "6-digit code"; pasted destination named; plain labelled input fallback. |

**Top picks for award-level sites**
- **Brand moment without friction:** oversized display-type field (newsletter/waitlist) or inline
  sentence form (short brief). Both are S-build L1/L2 with low accessibility risk.
- **Worth the build:** live mirror preview when the typed value appears on a physical/digital object,
  or magic paste for B2B forms where the data already exists somewhere.
- **Always include:** validation coach (on blur) + suggestion chip + OTP single-input. These are
  invisible quality; no jury award for six OTP boxes.

**Decision guide**

| Field type | Default you should keep | Safe upgrade |
| --- | --- | --- |
| Email / name | Native input, label above, `autocomplete` | Inline sentence or display field; suggestion chip on blur. |
| Message | Textarea, 4–6 rows | Auto-grow + optional contextual follow-up. |
| Password | Native password input + rules checklist + show/hide button | Passkey / OTP first (see 1.4); password stays as legacy path. |
| Phone | `type="tel"`, `autocomplete="tel"` | Forgiving localized mask; never blocks paste. |
| OTP | One input, `autocomplete="one-time-code"` | Visual slot layer over that single input. |

**Concept sketch — "Sentence intake with repair chips"**
- **Mechanic:** three blank-bearing sentences carry the whole form: "Hi, I'm ___ from ___. I'd like to talk about ___." A live "fixed" chip appears only when there is a likely typo in the email domain; password strength (if an account is created) is a four-line checklist that turns checked as rules pass.
- **Affordance:** each blank shows a visible mini-label above the line ("Your name"); the sentence is `<p>` text with inline `<input>` elements, each with a real `<label>` (visually positioned above the blank) so screen readers announce name and purpose.
- **Validation:** first check on blur; after a field has errored, re-check as the visitor edits with 400 ms debounce. Errors sit directly below the blank, not in a far-away banner. On submit, an error summary gets focus and links to each field.
- **Details:** autocomplete tokens (`name`, `email`, `organization`); `spellcheck="false"` on email; `autocapitalize="off"`. Password (if needed) gets `new-password` + a show/hide button with `aria-pressed`; rules stay visible before typing starts.
- **Fallback:** without CSS/JS the same inputs render as a stacked labelled form; the sentence paragraph is hidden. No character counters announced per keystroke; no red-only errors.

**Pitfalls & microcopy**
- Placeholder is never a label. Prefer no placeholder; if used, it is an example ("maya@studio.com"), never a field name.
- Max one identity field for name; don't split first/last unless a ticket or legal check needs it.
- Never disable paste on password or OTP fields; support password managers and `autocomplete`.
- Validate on blur/submit for most fields; live validation only where it helps immediately (password rules, username availability). Don't shout errors while the visitor is still typing their first character.
- Error copy = what happened + how to fix + preserved value. Not "Invalid input".
- **Strings:** "That email is missing the part after @. Did you mean maya@studio.com?" · "Use at least 12 characters. A short phrase works well." · "Passwords don't match yet — both fields are still here, just fix the second." · "We sent a 6-digit code to +34 ••• ••• 118. It expires in 10 minutes." · "Wrong code — check the newest message, or resend in 0:24."

---

## 1.3 File, media upload & avatar

**Jobs.** Attach references or evidence; submit documents for review; set a profile photo; upload several
files with per-file confidence. **What must survive:** native picker access, format/size limits before
selection, per-file status/retry, removal, and consent for sensitive media.

**Default — dashed drop zone: "Drag & drop or click to browse".** Drag-and-drop is efficient on desktop,
so it became the universal skin. It fails by *replacing* the file picker instead of enhancing it, hiding
limits until upload fails, offering no keyboard path, and skipping crop/remove for avatars. Tells: no
visible button, limits only in the error, green check or nothing.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Source picker: device / cloud / URL (L1 · M) | Compress & anticipate | Three labelled actions — Choose from device, Import from link, Connect Drive/Dropbox — each with own status and errors. | Team tools, CMS, document workflows, asset libraries. | Consumer checkout/avatar flows where extra sources add noise. | Native file input first; visible text labels with icons; per-source errors; single native input fallback. |
| Inline attachment composer (L1 · S) | Exchange the container | Attachments are removable chips inside the message box (paperclip, paste or drop); each chip shows name, size, progress, cancel, retry. | Support tickets, contact forms, chat, feedback widgets. | Formal applications that need one document per slot. | Labelled attach button; chips in a list; polite status once per state; focus stays in composer; static file input fallback. |
| Filmstrip queue with lifecycle cards (L1 · M) | Exchange the container | Batch uploads become a strip of cards — pending, uploading, done, failed — with thumbnail, retry, remove and total progress. | Photo batches, listing photos, claim documents, handoff packs. | Single-file uploads; very long batches on mobile. | List semantics; announce each state once, not every percent; retry keeps the item; plain list fallback. |
| Paste-anywhere + drop-anywhere enhancement (L2 · S) | Compress & anticipate | Pasting a screenshot or dropping a file on the focused composer attaches it; the explicit Attach button always remains. | Support chat, design feedback, bug reports, creative briefs. | Pages where paste means formatting; kiosks/touch-only. | Don't hijack text paste; shortcut stated in helper text; highlight lasts 140 ms; native file input fallback. |
| Moodboard upload tray (L2 · L) | Exchange the container | Uploads land as image cards on a board that can be ordered and captioned, then submit as one collapsed attachment set. | Creative briefs, interiors, styling, event planning, wedding folders. | Single-document submissions; strict file-type compliance; huge files. | Upload button always present; reorder via Move left/right buttons; caption/alt per card; list view fallback. |
| Camera-first capture with crop stage (L2 · M) | Exchange the medium | "Take photo" opens the OS camera (`capture="environment"`); crop/rotate/retake stage before upload; library option beside it. | Receipts, IDs, outfit photos, meter readings, on-site inspections. | Desktop-only visitors; non-visual tasks; sensitive photos synced to a cloud library. | Explain camera need; crop handles keyboard-operable and ≥ 44 px; retake/remove labelled; native file input fallback. |
| Guided document scan with edge detection (L2 · L) | Exchange the choreography | Live frame guides the document, auto-crops and checks edges, then asks for review and shows plain-language privacy note. | KYC documents, insurance claims, tax papers, prescriptions. | Poor camera conditions; visitors wary of camera permissions. | Explain why before permission; large shutter; manual upload always visible; specific error ("back side is blurry"); no rapid flash; file input + tips fallback. |
| URL-to-asset import with fetch preview (L2 · M) | Exchange the medium | Paste a page/image URL, see a preview card with source, pick an image if several, then save; failure explains hotlink blocks and offers upload. | Moodboards, bookmarks, research, link-based briefs. | Private URLs; unlicensed assets; offline use. | Fetch status announced; results are buttons with names; no auto-save; manual upload fallback. |
| Upload as progress ritual (L2 · M) | Ritualize | Files travel into a brand shape with real percent, filename and ETA; completion reveals the finished object; skip always present. | Single-file branded products, avatars, creator tools. | Batch enterprise uploads where density and speed matter. | Real `<progress>`/`aria-valuenow`; cancel via keyboard; never fake or loop progress; honour reduced motion; bar + filename fallback. |
| Avatar remix studio (L2 · M) | Exchange the choreography | Upload once → circle crop with zoom slider → background/frame choices → live preview in profile card → export sizes. | Communities, creator profiles, team pages, HR platforms. | Regulated identity photos; visitors without photos. | Zoom is native range; background chips are named radios; initials/skip equal to upload; remove obvious; initials avatar fallback. |
| Avatar in-context preview (L2 · S) | Exchange the choreography | The portrait previews inside the exact surfaces it will live in (profile header, comment, badge) before saving. | Creator platforms, courses, marketplaces, directories. | Surfaces where the preview misrepresents crop or resolution. | All controls labelled; preview has text alternative; reset to initials; circular static preview fallback. |

**Top picks for award-level sites**
- **Contact/brief attachments:** inline attachment composer + paste-anywhere (both S). Zero new concepts
  to learn, huge perceived polish.
- **Creative briefs / studios:** moodboard upload tray (L) — it turns "attach references" into the
  beginning of the collaboration.
- **Avatar flows:** remix studio or in-context preview (M/S); always offer initials as a first-class
  choice.
- **Skip:** upload-as-ritual unless the brand can make waiting genuinely charming and the upload is
  single-file.

**Decision guide**

| Situation | Pick | Why |
| --- | --- | --- |
| 1–3 files inside a message | Inline composer + paste-anywhere | Lowest friction; fits existing form. |
| 5+ images chosen for taste | Moodboard tray with captions | Arrangement is part of the brief. |
| Documents for compliance | Guided scan + checklist (1.4) | Review and privacy reassurance beat delight. |
| Profile photo | Remix studio or context preview | Reduces "bad crop" anxiety; initials fallback is mandatory. |

**Concept sketch — "Reference tray" (creative brief attachments)**
- **Mechanic:** the "References" step opens a shallow board. Files (images, PDFs, links) become cards
  that can be captioned and reordered; a counter reads "4 references — moodboard, signage, 2 links". On
  submit the board collapses into one attachment summary card inside the brief.
- **Limits before failure:** the drop target and button both state "JPG, PNG, PDF or link · up to 15 MB
  each · max 12 items" before any selection. Rejected files get a plain reason and stay in place with
  Retry when transient.
- **States:** empty (a caption prompts "Drop a visual you keep coming back to") · uploading (per-card bar,
  total in the heading, cancel) · done (thumbnail + filename + remove) · error (reason + Retry) · full
  (add button disabled with "12 of 12 — remove one to add another").
- **Inputs & fallback:** "Add references" is a labelled native `<input type="file" multiple>` visible
  over the drop target; reorder uses Move left / Move right buttons on each card (drag is a pointer
  extra); caption and alt text are real inputs. A "List view" toggle shows the same files as a plain
  list. No-JS submits a multiple file input with optional per-file caption fields; status is announced
  once per file state change.
- **Mobile:** single column; photo library, camera and files are separate buttons; cards stack
  vertically; remove buttons stay 44 px.

**Pitfalls & microcopy**
- A drop zone without a visible Choose-file button is broken for keyboard, many mobile browsers, and
  anyone with motor limitations.
- State limits before selection; never let visitors discover size/format rules from an error.
- Announce file status *once per state*, not on every percentage tick. Don't flash a spinner for uploads
  under 300 ms.
- Never upload sensitive docs to third parties or OCR without saying so in place; state retention.
- **Strings:** "Add references — images, PDFs or links. Up to 12 files, 15 MB each." · "This PNG is 24 MB.
  Compress it to under 15 MB, or add a link instead." · "Uploading 2 of 4 — 61% · about 20 seconds left." ·
  "Upload paused. Check your connection; your files are still here." · "Take a photo of the front of your
  ID. It stays private and is deleted after review."

---

## 1.4 Onboarding, signup, login, KYC & progressive profiling

**Jobs.** Create or access an account with minimal friction; reach first value fast; verify identity
with confidence; let returning visitors in; collect profile data only at the moment it helps.
**What must survive:** accessible authentication (no memorisation/puzzle traps, paste allowed),
no redundant entry, a clear recovery route, and honest expectations about what happens next.

**Default — signup form (email + password + confirm) → onboarding carousel → dashboard.** Familiar for
auth and easy to template. It fails because it demands an account before showing value, hides password
rules until failure, offers no passkey/OTP/SSO path, repeats questions across steps, and leans on a
skippable tour instead of an activation moment.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Try-before-account sandbox (L2 · M) | Exchange the flow | The real tool (or a labelled sample workspace) opens immediately; "Save this workspace" asks for email/passkey after the first small win, carrying state over. | Product-led SaaS, editors, calculators, AI tools, marketplaces with preview. | Regulated eligibility checks; identity-first social networks; costly compute without limits. | No bait-and-switch; guest state survives OAuth; auth step itself meets 3.3.8; signup-first form with clear value bullets fallback. |
| Assistant-guided workspace setup (L2 · M) | Exchange the flow | Three or four role/team questions with quick-reply chips and free text build an editable starter workspace the user approves. | AI workspaces, project tools, dashboards, communities. | Value obvious without setup; regulated data collection. | State what the assistant does and that the output is a draft; every answer editable; "start blank" visible; template gallery fallback. |
| Progressive profiling in-product (L2 · S) | Compress & anticipate | Signup asks only email; later, in context, one extra question ("What team size should we size your board for?") with one-tap answers that never block the task. | Long-lived products needing personalisation; B2B SaaS; consumer apps. | Single-session services; compliance data needed before use. | Dismissible, never re-asked after dismissal; chips are buttons; answers visible and editable in settings; one post-signup step fallback. |
| Passkey-first / passwordless auth (L2 · M) | Exchange the control | Primary action is "Continue with passkey" (WebAuthn) or email one-time code; "Use password" is a secondary link; recovery codes and email fallback exist. | Consumer and B2B apps, security-sensitive tools, repeat mobile logins. | Shared kiosks, legacy environments without WebAuthn, mandated password policies. | WCAG 3.3.8: no puzzle CAPTCHA, paste allowed, password managers supported; OTP input as one field; magic link / password + reset fallback. |
| Email-first adaptive login (L1 · S) | Exchange the choreography | One identifier field first; server detects existing account, SSO domain or new user, then shows the right next step while keeping the identifier. | Mixed new/returning audiences; SSO-enabled B2B. | High-security contexts where account enumeration matters (use uniform response, rate-limit). | Avoid revealing account existence where sensitive; focus moves to next step heading; separate Log in / Sign up fallback. |
| Account after purchase / guest first (L2 · S) | Exchange the flow | Buy or book as guest; confirmation offers one-tap save of details and order via passkey/OTP, no password creation. | Ecommerce, bookings, ticketing, digital purchases. | Subscription trials; products needing a profile before checkout. | Guest option prominent; post-purchase account clearly optional; explain what is saved; guest checkout fallback. |
| "Who are you?" role cards (L1 · S) | Exchange the container | Three to six large cards (Freelancer / Small team / Agency / Enterprise) each with a one-line description; choice branches to a shorter setup; "Not sure" finds the lightest path. | Multi-sided platforms, tools with distinct setups per persona. | One-size products; rigid account types that can't change. | Cards are radios; next-step heading focused; persona changeable later; radio list with descriptions fallback. |
| First-win checklist with live artifact (L2 · M) | Exchange the container | Three setup tasks deep-link into the real UI while a preview artifact (page, board, storefront) updates as each completes, then collapses. | SaaS activation, seller onboarding, creator profiles. | No meaningful setup artifact; compliance-first flows. | Checklist is a nav with `aria-current`; completions announced; dismissible; static checklist page fallback. |
| In-context tour ribbon (L2 · M) | Exchange the container | A dismissible ribbon ("Create your first project") with three labelled hotspots teaches inside the real interface; replay lives in Help. | Complex tools, admin consoles, dashboards. | Simple apps; daily-return users. | Skip/close first; hotspots are buttons; Escape exits; never trap focus; Help article fallback. |
| Profile board / interest shelf (L2 · M) | Exchange the container | Visitors assemble avatar, goals and interest tags on a small board; the result becomes their profile card; everything skippable. | Communities, social and learning platforms, portfolios, events. | Utility B2B, regulated KYC, hurried users. | List equivalent with checkbox groups; initials avatar; drag optional; skip-all available; checkbox form fallback. |
| Guest passport (device-bound, upgradeable) (L2 · M) | Exchange the metaphor | A local device identity ("Saved on this device") remembers preferences and saved items until the visitor claims it with an email/passkey. | Utilities, wishlists, quizzes, planners, trial tools. | Multi-device continuity from day one; regulated accounts; shared devices. | Explain local storage; claiming is optional; clearing data signs out with an explanation; sign-up wall fallback. |
| KYC as guided checklist with purpose labels (L2 · L) | Exchange the flow | Resumable steps (details → ID scan → liveness → review), each saying why it exists, what to expect and how long; status chips + human review ETA. | Fintech, rentals, marketplaces, age-restricted goods. | Low-risk accounts; anonymous browsing phases. | Autocomplete identity tokens; camera fallback upload; no re-asking (3.3.7); specific errors; assisted/manual review fallback. |
| Guided identity scan with plain-language review (L2 · XL) | Exchange the medium | One mobile scene moves from ID type → front → back → selfie liveness → review, each with a "why" note, auto-capture and manual retry. | Fintech, rentals, delivery platforms, age verification. | Desktop-only audiences; no human review capacity; low-trust contexts. | Permission explained first; large shutter; no rapid liveness flashes; errors name the side/issue; save & resume; manual branch fallback. |

**Top picks for award-level sites**
- **Signature onboarding move:** try-before-account sandbox (L2 · M) or assistant-guided setup (L2 · M)
  — first value *is* the brand moment. Put the spectacle in the product/activation, not in the auth form.
- **Auth stays L0–L1:** passkey/OTP first, email-first adaptive login, visible password rules, paste
  allowed. This is where boldness costs conversion and trust.
- **Progressive profiling** replaces the onboarding carousel in almost every case; role cards are the
  cheapest useful personalisation.
- **KYC:** checklist with purpose labels + guided scan. The win is transparency and resumability, not
  novelty.

**Decision guide**

| Product context | Primary path | Onboarding mechanism |
| --- | --- | --- |
| Self-serve tool / editor | Email or passkey after first action | Sandbox → save card → 3-task checklist with live artifact. |
| Multi-persona B2B | Email-first + SSO detection | Role cards → assistant-drafted workspace or template gallery. |
| Ecommerce / booking | Guest first | Account offered on confirmation, inherits order. |
| Regulated / KYC | Standard auth + passkey/OTP | Checklist with why-labels, save & resume, human review ETA. |
| Community / creator | Passkey or OTP | Profile board or interest shelf, fully skippable. |

**Concept sketch — "Build first, save when it matters"**
- **Mechanic:** a visitor lands directly in an editable artifact (e.g., a board or calculator pre-filled
  with labelled sample data). After their first meaningful edit or result, a save card slides in:
  "Keep this workspace — add an email or passkey." Saving transfers the exact state; the account
  creation step is short and conventional.
- **Entry affordance:** the editable field receives focus on load; a quiet chip reads "Sample data —
  edit freely". No modal, no signup wall before the tool.
- **Save step:** one email field + "Continue with passkey" primary, "Use a password instead" link; inline
  explanation of what is saved and how to delete it. After save, a three-task checklist deep-links into
  real controls and the artifact preview updates with each completed task (max three; dismissible).
- **What stays conventional:** authentication (native inputs, paste allowed, OTP single field with
  `autocomplete="one-time-code"`, passkey OS sheet, password manager support, recovery path), trial
  limits and billing terms stated in plain text.
- **States:** guest (chip "Saved on this device") · saving (button busy, polite status) · saved (artifact
  persists; confirmation names what now syncs) · error (keeps guest state; retry) · returning (email-first
  detection; no repeated profile questions — 3.3.7).
- **Fallback & no-JS:** sign-up-first form with three concrete value bullets; after account, the same
  checklist renders as a static page. On mobile the save card is a bottom sheet with 44 px actions.

**Pitfalls & microcopy**
- Don't fake a sentient assistant or hide that output is a draft; show "Start blank" and "Change" beside
  "Build".
- Never gate the core task behind progressive-profile questions or fake "Step 1 of 4" theatre.
- Guest and OAuth round-trips must never drop the sandbox state you promised to save.
- KYC: don't re-ask data already collected (WCAG 3.3.7); don't use urgency copy; explain retention in
  place next to the camera button.
- **Strings:** "Try it now — nothing to sign up for. When you want to keep this, save it with one tap." ·
  "Saved on this device. Add an email to open it anywhere." · "Created your draft board from 3 answers.
  Everything is editable — start blank if you prefer." · "Optional: what team size should we size your
  board for? You can change this later in Settings." · "Why we ask: your ID is checked once to confirm
  you're over 18. It is deleted 30 days after review." · "Check the back of your ID — the expiry date is
  cut off. Retake just the back."
