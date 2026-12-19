# The UX Reinvention Framework

## Contents

- 1. The non-negotiables
- 2. The reinvention tactics (the "how" behind every pattern)
- 3. The ambition ladder
- 4. Choosing where to be bold (fit matrix)
- 5. Workflow: teardown → concepts → spec → build → test
- 6. Content → pattern heuristics (quick map)
- 7. Anti-patterns of "fake bold"

Most "redesigns" change colors, fonts, and spacing while keeping the same interaction skeleton:
a form stays four labeled boxes and a button; pricing stays three cards and a toggle; a catalog
stays a grid of cards with a filter sidebar. That is **reskinning**, and users (and juries) feel
it instantly. Award-level UX keeps the **job-to-be-done and semantics** and dares to replace
the **interaction model**.

> Default question: "How do we make this form look better?"
> Reinvention question: "If this weren't a form, what would it be — and what is lost?"

## 1. The non-negotiables

Bold does not mean hostile or confusing. Every reinvention must preserve:

1. **The job.** The user must still accomplish the same task, with no hidden gotchas.
   Identity: a booking flow still produces a valid booking with date, time, party size, contact.
2. **Discoverability & affordance.** Before interaction, a first-time user can see *that* it is
   interactive, *what* to do, and *how far* they are. Custom controls need stronger cues than
   native ones, not weaker.
3. **Reversibility & error recovery.** Users can undo, go back, edit, and recover without
   losing work. Confirmation names the concrete outcome.
4. **Semantics & keyboard/screen-reader parity.** The DOM carries real labels, roles, values,
   and states; non-standard input has a direct input/fallback; drag/gestures have
   single-pointer/keyboard alternatives. (See `references/07-accessibility-contracts.md`.)
5. **Mobile and reduced-motion parity.** Every pointer/hover idea has a touch path; every
   motion idea has a reduced-motion substitution; the page works without JS when the job is
   essential.
6. **Brand fit.** A playful toy brand can use a slot machine; a hospital intake cannot. Boldness
   must be *the brand's* boldness.
7. **Measurable care.** Track conversion/completion/error/fallback usage when real; if it is a
   high-stakes conversion flow, keep a conservative path reachable ("prefer typing? open the
   classic form").

## 2. The reinvention tactics (the "how" behind every pattern)

When stuck, apply one or more of these moves deliberately:

| Tactic | Move | Examples |
| --- | --- | --- |
| **Exchange the control** | Replace the widget with another that captures the same value better | Email typed → tiles of domains? (no, careful) · Budget typed → slider/stepper · Date typed → availability river/calendar clock · Size dropdown → body silhouette/fit visualizer · Rating stars → pair comparisons/drag dial |
| **Exchange the flow** | Change sequence and pacing | One long form → one-question-at-a-time conversation; all-at-once → progressive reveal; checkout → conversational assistant with running summary |
| **Exchange the container** | Change how information is organized spatially | 3×2 cards → editorial index with hover previews; bento → filmstrip/rail/timeline/ledger/deck; pricing cards → configurator or compare slider |
| **Exchange the metaphor** | Borrow a physical/ritual model from the brand world | Calendar → ticket stub / availability river; filters → moodboard shelf; cart → receipt tray; onboarding → dossier/boarding pass; FAQ → library drawers |
| **Exchange the medium** | Change input modality | Typing → tapping, selecting, dragging, uploading a photo; scrolling walls of text → scrubbed story frames; static table → sortable map/graph |
| **Exchange the choreography** | Move where/when the interaction happens | Modal → inline expansion; separate page → in-place morph; submit-then-wait → live preview while choosing; error-on-submit → inline coaching |
| **Compress & anticipate** | Remove steps with smart defaults/parsing | Paste link → auto-fill details; natural-language brief → structured draft; remember last choice; sensible defaults, "same as shipping" |
| **Add character** | Make the interaction feel authored | Specific microcopy, tactile feedback, cursor states, celebratory completion, custom sounds (muted/optional), living preview |
| **Ritualize / gamify** | Turn the step into an experience (only when brand admits it) | Progress as journey map; building a "desk" / collecting cards; discovery reveals; personality quiz with real outcome |

Pick the tactic that removes the most friction *or* adds the most brand meaning. "Bold" that
adds steps or hides the control is not bold; it is a tax.

## 3. The ambition ladder

Score every screen before choosing a level:

- **L0 · Default** — native/off-the-shelf pattern, minimal styling. Fine for legal, auth, deep
  settings, high-risk steps.
- **L1 · Restyle** — same interaction, re-composed layout and craft (typography, states,
  labels, order). Often the right level for utilitarian screens *inside* a bold site.
- **L2 · Interaction-model change** — different mechanism for the same job with full
  affordance and fallback. **Default target for signature flows** on award-level sites.
- **L3 · New metaphor / ritual** — a genuinely novel interaction or world (spatial canvas,
  physical metaphor, conversational agent, generative toy). **At most 1 per page/site**, and
  only where brand/audience/context support it.

**Boldness budget:** how many L2+ moments a page carries follows the boldness level (`awwwards-taste`: sober one, expressive two or three, extreme as many as the journey carries). The hero/primary flow usually earns
the first. Keep navigation, legal, checkout confirmation, and error recovery conventional so
the bold moments feel intentional rather than exhausting. One signature interaction executed
with polish beats five half-working gimmicks.

## 4. Choosing where to be bold (fit matrix)

| Context | Boldness guidance |
| --- | --- |
| Marketing / portfolio / brand site | High at hero, storytelling, work discovery, contact; keep nav predictable |
| E-commerce discovery & product | High in filters (visual shelf/map), gallery, configurator; medium in cart; low in payment/security |
| Booking / hospitality | High in date/party selection (availability river, map, timeline); low in confirmation/terms |
| SaaS onboarding | High in first-value moment and interactive product preview; medium in signup (social/passkey defaults); low in billing |
| High-stakes forms (finance, health, government) | Low–medium: clarity and trust first; personality via copy, layout, progressive disclosure, excellent states |
| Data dashboards | Medium: bold composition/hierarchy and better empty/filter models; keep tables/controls predictable |
| Settings / auth / legal | L0–L1: conventional, fast, accessible |

**When not to be bold:** regulated or legally required disclosures, authentication and
payments, repeat-use expert tools where muscle memory matters, low-bandwidth accessibility
contexts, or when the team cannot test/maintain a custom control. In those cases: craft the
layout and copy, keep the mechanism standard, and put the spectacle elsewhere.

## 5. Workflow: teardown → concepts → spec → build → test

1. **Teardown (see `assets/templates/ux-teardown.md`).** Map every screen/flow to: user job,
   steps, content model, current default pattern, friction points, and "conventionality" score.
   Identify the 1–2 flows where boldness pays off most (usually the signature flow and the most
   generic section).
2. **Diverge: 3 concepts per target flow.** Each concept must use a *different tactic* and be
   described by mechanic, not adjective. E.g. for contact: (a) one-question-at-a-time
   conversation with live brief summary, (b) visual brief builder with budget/timeline sliders
   and service tiles, (c) "drop your links/files" intake board that assembles a brief. Not
   "minimal form / dark form / glass form".
3. **Evaluate:** fit with brand/audience, job coverage, discoverability, build cost, a11y risk,
   mobile behavior, conversion risk. Recommend one; combine only if coherent.
4. **Spec:** fill `assets/templates/interaction-spec.md`: anatomy, states, inputs, keyboard map,
   ARIA/semantics, validation, microcopy, motion, mobile, fallback, analytics, acceptance
   criteria.
5. **Build** semantic DOM first with native fallbacks, then enhance. Use tokens from the
   direction; do not invent a second visual language for the custom control.
6. **Test script:** keyboard-only; screen reader (labels, value, state, errors, completion);
   mobile one-thumb; reduced motion; slow network; error paths; first-time 5-second test
   ("what happens if you press this?"); confirm the user can still opt into the conventional
   path where risk is high.

## 6. Content → pattern heuristics (quick map)

| Content / job | Conventional default | Consider instead |
| --- | --- | --- |
| 4+ related fields (contact brief) | Stacked text inputs | One-question conversation, visual brief builder, upload/links intake, map/location picker |
| Numeric range (budget, size, weight, duration) | Text input or dropdown | Slider with live formatted value + direct input, dial, stepper, visual scale |
| Date / time | `<input type=date>` | Availability river, calendar with live availability, scrollable timeline, duration chips |
| Options 3–7 (plan, service, style) | Radio rows or cards | Segmented tiles with live preview, swipeable deck, comparison slider, configurator |
| Options 8+ | Long `<select>` | Searchable command menu, visual grid with categories, tag cloud with previews |
| Filtering catalog | Sidebar checkboxes | Visual shelf/moodboard, map, color swatch grid, pills with live counts, "vibe" presets |
| Cards / bento info | Equal card grid | Editorial index rows with previews, filmstrip rail, ledger/timeline, map canvas, stacked deck |
| Pricing | Three cards + toggle | Configurator with live estimate, slider of usage, compare-matrix with only differences, tiered stage layout |
| Testimonials | Carousel of quote cards | One large editorial quote with switcher, wall of real artifacts (screenshots/emails), audio/video note |
| FAQ | Accordion list | Topic mosaic + search-as-you-type, split questions/answers, drawers/ledger |
| Stats | Three big numbers | Contextual chart/pulse with baseline and explanation, scroll-linked counters with source |
| Onboarding | Multi-step modal form | Build-something-visible, progressive profile, role-based path picker, live preview |

Full domain atlas: `references/01-forms-and-inputs.md` through
`references/06-feedback-states-and-copy.md`.

## 7. Anti-patterns of "fake bold"

- Custom control that looks interactive but only hover/touch works (no keyboard, no labels).
- Mystery-meat icons or drag targets without labels/hints.
- Hiding essential fields behind a metaphor that loses data (e.g. a moodboard that cannot
  express a deadline or legal constraints).
- Motion that delays task completion or blocks input.
- Novelty on every section until the user is exhausted.
- "Conversational" form that is just sequential text inputs with chat bubbles — no compression,
  no smart defaults, no live artifact.
- Replacing a clear control with a canvas-only interaction that dies without JS/WebGL.
- Losing the conventional path where trust/conversion depends on predictability.
