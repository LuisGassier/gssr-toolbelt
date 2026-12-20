# Willow & Co. — a three-step booking flow on one swappable screen (fixture draft)

> **Draft.** Measured with `teardown.mjs --dir evals/fixtures/booking-flow --page index.html --no-strip --explore 12` on 2026-12-20. States come only from the `explore/` frames. This is a local fixture, not a live site. Human fields filled from the teardown and the four explore frames; the owner should review.

- **id:** `site-willow-booking-flow` · **kind:** site (local fixture) · **url:** local `evals/fixtures/booking-flow/index.html` · **captured:** 2026-12-20
- **surface:** flow
- **axes:** editorial paper and serif · realism 1 · One stage · instant state swap (static at rest)
- **tech seen:** none detected · no WebGL, canvas, video or images · 2 requests, 6 KB

## Mechanism (one sentence, no style words)
A single screen replaces itself in place across a three-step booking sequence — start → a choice of two services → a choice of four time slots → contact details — and each choice advances straight to the next step without navigation or a back control.

## First viewport
Warm paper field with a centred column: kicker "Willow & Co. Hair Studio", H1 "Reserve your chair.", one lead sentence, a filled primary "Book now" button, a note about walk-ins, and a separate outlined destructive button "Clear my bookings (delete all)". No nav, no footer, no scroll (one viewport tall).

## States reached with `--explore 12` (in order, 1440×900)
1. **Start** — "Reserve your chair." → "Book now" and the isolated destructive control. (`explore/00-start.png`)
2. **Step 1 of 3 — Choose a service** — Haircut (45 min · 60 USD) or Colour (90 min · 120 USD). (`explore/01-book-now.png`)
3. **Step 2 of 3 — Pick a day and time** — four slot buttons: Mon 10:00, Tue 14:30, Thu 11:15, Sat 09:45. (`explore/02-haircut-45-min-60-usd.png`)
4. **Step 3 of 3 — Your contact details** — email label and input (placeholder `you@example.com`) plus "Confirm booking". (`explore/03-mon-10-00.png`)

**Not seen:** any filled-field state, validation or error, loading/submitting, success or confirmation screen, empty-slots state, the "Colour" branch, any back step or summary of choices, the "Clear my bookings" branch (delete controls are skipped on purpose), states at 390px, or post-submit behaviour. Explore stopped because only a form submit was left; submits are never pressed.

## Layout and navigation
- One centred column (max container not measured); no nav, no menu button, no footer, no scroll. Position is carried only by the "Step N of 3" label.
- Fixed/sticky: none. At 390px: no menu button, no horizontal overflow.
- No transitions between steps: the DOM is simply replaced.

## Type, colour, material
- Georgia for headings and body (40px H1, 18px lead/body, 14px note); system-ui 13–16px / 600 for buttons and kicker labels.
- Tokens: `--ink #1d1b16`, `--paper #f4efe6`, `--accent #7a3e2b`, `--line #d8cfc0`; destructive `#a33a2b`; button text `#fffdf8`. No images, no shadows, no blend modes, no custom fonts loaded; flat CSS on a paper field.

## How it is made
Static HTML with inline CSS/JS; 2 requests, 6 KB total; no libraries, canvas, WebGL, video or 3D. Zero text without JavaScript (`nojs.png`).

## Motion and interaction
- CSS transitions: none · CSS animations: 0 · ambient pixel change: 0% in 1.2 s (static at rest) · rAF 0/s · reduced motion: calm.
- Hover changes colours immediately (all 0s ease): primary darkens `#7a3e2b → #5c2d1f`; destructive inverts to solid red with light text. Cursor native (`auto`/`pointer`).
- Keyboard on the start screen (10 Tab presses): 7 stops reached, every reached stop had a visible indicator (browser default outline, 7 checked by pixels), first stop "Book now". No skip link; landmark `main`.
- Steps appear with no measured easing or transition; the only feedback is the next screen.

## Take / do not take
- **Take:** one screen swapping in place with a single decision per step; a plain "Step N of 3" label as the only progress; immediate advance on choice; the destructive action kept visually and spatially separate from the primary path.
- **Do not take:** the salon brand, copy, palette, type stack, prices, layout or fixture markup.

## Known weaknesses (measured)
- LCP 56ms · CLS 0 · long tasks 0 · contrast of measured text 5.23–15.02 (passes AA).
- No-JS is blank (0 characters, no H1) · accessibility basics: H1×1, 0 unnamed buttons, 0 images, skip link no, landmark main.
- No validation, error, loading, confirmation or empty states were shown; no back or summary state; 390px states and the keyboard path through the steps were not measured.

## Library notes
Current flow/form cards: `site-design-quiz`, `site-pokepal-bowl-builder`; the index's "Wanted next" asks for a multi-step form with validation and error states. This fixture shows only the happy-path steps; it does not fill that gap yet.
