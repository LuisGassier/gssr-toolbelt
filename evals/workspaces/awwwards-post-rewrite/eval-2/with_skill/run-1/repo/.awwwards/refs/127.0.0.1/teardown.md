# 127.0.0.1 — (write the mechanism in one sentence, no style words)

> Draft written by `teardown.mjs` on 2026-12-20. **Measured** facts are filled in; every "—" and every
> "(you)" is something only a person can judge. Strings are cut to 80 characters; nothing is copied.

- **id:** `site-127-0-0-1` · **kind:** site · **url:** http://127.0.0.1:51875/index.html · **captured:** 2026-12-20
- **surface:** (you) · **axes:** (you: style · realism 0–4 · layout paradigm · motion philosophy)
- **tech seen:** — 

## Mechanism (you)
—

## First viewport
- **H1:** "Reserve your chair." · **CTAs:** "Book now", "Clear my bookings (delete all)" · **nav:** —
- Screens: `hero-1440.png`, `hero-390.png`. Page is 1 viewports tall, 1 sections. Scroll: **no page scroll (single screen or virtual scroll)**.
- What is *not* there (no hero? no nav?): (you)

## Journey or states (you)
Open `strip.png` (if recorded) and list the states in order.

Headings seen (structure only):
- h1: Reserve your chair.

## Layout and navigation
- Max container ~—px · breakpoints —px · section padding 0px / 0px · gaps —
- Fixed/sticky: none
- At 390px: menu button not found; horizontal overflow no

## Type, colour, material
Type as used (grouped by identical style; `contrast` against the nearest solid background):

| family | size | weight | tracking | leading | case | tags | contrast | sample |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Georgia | 18px | 400 | normal | 27px |  | p | 8.28 | Pick a service, a time and how to reach you. It takes about  |
| Georgia | 14px | 400 | normal | 21px |  | p | 5.23 | Walk-ins are welcome when there is a free chair. |
| system-ui | 13px | 600 | normal | 15.6px |  | button | 5.73 | Clear my bookings (delete all) |
| system-ui | 13px | 600 | 1.82px | 18.2px | uppercase | p | 7.19 | Willow & Co. Hair Studio |
| Georgia | 40px | 500 | normal | 44px |  | h1 | 15.02 | Reserve your chair. |
| system-ui | 16px | 600 | normal | 19.2px |  | button | 8.1 | Book now |

- Sizes in use: 40px, 18px, 16px, 14px, 13px
- Text colours (by volume): `#4b453b` · `#6b6255` · `#a33a2b` · `#7a3e2b` · `#1d1b16` · `#fffdf8`
- Backgrounds (by area): `#7a3e2b` · body `#f4efe6`
- Borders: `#7a3e2b` · `#a33a2b`
- Radii: 999px ×2 · shadows: none
- Blend / filters: —
- Fonts loaded: — 
- CSS custom properties: `--ink: #1d1b16`  `--paper: #f4efe6`  `--accent: #7a3e2b`  `--line: #d8cfc0`
- (you) Palette logic and what the material reads as: —

## How it is made
- Libraries: none detected · WebGL/canvas: none 
- Heavy assets: no 3D/model files · video: none
- Weight: 2 requests, 6 KB (Document 1/5KB); third parties: none
- (you) What carries each important image and how a person without Blender reaches it: —

## Motion and interaction
- CSS transitions (property duration easing): —
- CSS animations: — · @keyframes 0
- Durations in CSS: — · easings: —
- Ambient life: 0% of pixels change in 1.2 s with nobody touching it (static at rest)
- JS-driven: rAF 0/s at idle (no constant loop) · WAAPI calls 0 · audio contexts 0
- Listeners registered: —
- Features in CSS: :focus-visible
- **Cursor:** native · values in use: auto×6, pointer×2
- **Hover** (computed diff; crops in `hover/`):

| kind | element | what changes | pixels | transition |
| --- | --- | --- | --- | --- |
| action | Book now | backgroundColor: rgb(122, 62, 43) → rgb(92, 45, 31); borderTopColor: rgb(122, 62, 43) → rgb(92, 45, 31) | 22.48% | all 0s ease |
| action | Clear my bookings (delete all) | color: rgb(163, 58, 43) → rgb(255, 253, 248); backgroundColor: rgba(0, 0, 0, 0) → rgb(163, 58, 43) | 20.43% | all 0s ease |

- **Keyboard** (10 Tab presses): reached 7 stops, focus lost 3×, 0 with no visible focus change (no outline or shadow, and ≤0.5% of the pixels around it differ with and without focus; 7 checked by pixels); first stop: "Book now"

| tag | label | outline | visible | crop |
| --- | --- | --- | --- | --- |
| button | Book now | 1px auto rgb(0, 95, 204) | yes | `keyboard/1.png` |
| button | Clear my bookings (delete all) | 1px auto rgb(0, 95, 204) | yes | `keyboard/2.png` |
| button | Book now | 1px auto rgb(0, 95, 204) | yes | `keyboard/4.png` |
| button | Clear my bookings (delete all) | 1px auto rgb(0, 95, 204) | yes | `keyboard/5.png` |
| button | Book now | 1px auto rgb(0, 95, 204) | yes |  |
| button | Clear my bookings (delete all) | 1px auto rgb(0, 95, 204) | yes |  |
| button | Book now | 1px auto rgb(0, 95, 204) | yes |  |

- (you) Feel of the easing, weight, anticipation, overshoot, what the cursor *means*: —

## Scroll, cursor and chrome (not measured)
Run again with `--deep` for the scroll sampled step by step, the cursor catalogue, the footer and the open mobile menu.

## States reached with --explore (clicked only; never typed, never submitted a form, never left the origin)

| step | pressed | what happened | frame | text on screen |
| --- | --- | --- | --- | --- |
| 0 | (start) | changed 0% of the screen | `explore/00-start.png` |  |
| 1 | Book now | changed 5.72% of the screen | `explore/01-book-now.png` | STEP 1 OF 3 Choose a service What are you coming in for? Haircut 45 min · 60 USD Colour 90 min · 120 USD |
| 2 | Haircut 45 min · 60 USD | changed 4.01% of the screen | `explore/02-haircut-45-min-60-usd.png` | STEP 2 OF 3 Pick a day and time These are the next open slots this week. Mon 10:00 Tue 14:30 Thu 11:15 Sat 09:45 |
| 3 | Mon 10:00 | changed 4.93% of the screen | `explore/03-mon-10-00.png` | STEP 3 OF 3 Your contact details We will send the confirmation to this address. Email address Confirm booking |

- Stopped because: only a form submit is left (never pressed).
- Form fields seen, **not filled**: you@example.com. A real form needs your own `--do` with `type`.
- Submit buttons seen, **never pressed**: Confirm booking.
- Skipped on purpose: controls that delete, pay or log out, links to other sites, cookie and language switches, and any text field or submit.
- The pressing order is a heuristic (next-step wording, buttons, centre of the screen); check the frames, a different branch may exist. **To see a branch or an end screen this run did not reach, record it yourself**: `shoot.mjs --steps states.json` (click, dblclick, type, key by selector, label or [x,y]) or `--do` here; say in the card what was not seen.

## Take / do not take (you)
- **Take:** —
- **Do not take:** the skin, assets, layout, copy.

## Known weaknesses (measured)
- LCP 56ms (h1) · CLS 0 · long tasks 0 (longest 0ms)
- No-JS: 0 characters of text, no h1 (`nojs.png`) · reduced motion: 0 animations running, rAF 0/s, 0% of pixels change in 1.2 s → **calm**
- Overlays over the page: none seen
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 0 · skip link no · landmarks main
