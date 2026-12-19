# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
A person with no technical profile who asked an AI agent to build them a website or an app, and who is now being asked to decide something by looking. They have the page open for one to three minutes, in Spanish by default (English supported), on their own machine, usually on a laptop and sometimes on a phone. They are not reading the chat while they do it; the agent has ended its turn and is waiting for their answer.

Confirmed with the user in this session. Other audiences (the agent that reads the answer, the maintainer of the skill) read the output, not the page.

## Product Purpose
This is the decision page of the `awwwards-taste` skill: a small local page that `scripts/decide.mjs` serves on 127.0.0.1, where the user makes the two consequential choices of a build by looking, not by reading. First they choose one of 2 to 4 **directions** (each a different world for their site), write their own, ask for others or leave the choice to the agent. Later they approve one **comp** (a finished-looking screen) before the agent builds to it. The answer is written to `.awwwards/decision-<kind>.json` and read back by `gate.py`.

Success: the person understands in seconds how the options differ in world, colour, type and risk, picks with confidence, and never has to describe a visual choice in words unless they want to.

## Positioning
The decision is made on a purpose-built page with the palette, type and risk of each option visible together, a way to say "none, here is what I want instead" and a way to write their own direction. A chat message with three paragraphs cannot show colour or hold a choice; a generic form cannot be trusted with a taste decision.

## Operating Context
- Served by one Node script (Node 22+, no dependencies) from `skills/awwwards-taste/scripts/decide.mjs`; the page is an HTML/CSS/JS template inside that file, loaded from `127.0.0.1` with a one-time token, with the payload at `/payload.json` and images from the project folder at `/f/…`.
- The agent writes a JSON payload (`title`, `lead`, `lang`, `options[]`) and ends its turn; the page waits up to 540 s for one answer and then the process exits.
- Works offline: nothing may load from the network (no CDN, no web fonts).
- The same page serves two kinds: `direction` (choose, decide for me, none of these, write your own) and `comp` (approve this comp, none of these).
- Images are rough structure sketches in directions (by design: the finished look is the comps) and finished-looking screens in comps.

## Capabilities and Constraints
- Option fields shown today: image, label, thesis, recommended badge, palette (3 to 5 colours with optional roles; required for directions), type line (required for directions), mechanism, first screen, journey, material, grows from, library card, risk, and four axes (style, realism, layout, motion). All are optional except id, label, thesis, and, for directions, palette and type.
- Behaviours that must not change: radio selection, image zoom on double-click, the box to write one's own direction (enabled from 20 characters, sends `own`), the optional steer text, the buttons (choose, decide for me for directions only, none of these), the done state, and the "structure sketch, not the finish" caption under direction images.
- Copy exists in Spanish and English in one table in the script.
- The page only stores the choice on the user's machine and sends nothing to the internet; it says so.
- Undecided: whether the page should ever show more than 4 options, and whether it should preview the build in the chosen direction's own palette.

## Brand Commitments
The page belongs to a skill whose bar is award-level web design (Awwwards). A person looking at it should feel they have entered a serious design tool, not an admin form. The skill's own voice is plain and direct, in the user's language; it does not use design jargon at the person (the axes and library terms are secondary information).

## Evidence on Hand
- The current page, captured at `/private/tmp/claude-501/s/748628324432/scratchpad/dec/page.png`, and the user's screenshot of the page produced by another model's run (three directions with sketches, no palette).
- Real payload shapes from runs and from the evals (`evals/fixtures/own-direction/.awwwards/direction.json`).
- Absent: any brand asset of the skill (no logo, no wordmark), real user testing of the page.

## Product Principles
1. The choice is made by looking: colour, type and composition are seen together before any paragraph is read.
2. Never let a preview pass as the finished work: sketches say they are sketches.
3. The person is never forced into the agent's options: they can write their own, ask for others, or hand the decision back.
4. One consequential choice per screen; the way to answer is always visible and always reversible until it is sent.
5. It works the same offline, on a phone, from the keyboard and with reduced motion.

## Accessibility & Inclusion
Keyboard operable with visible focus, correct radio-group semantics, readable contrast on every colour the page shows (including text over a user-supplied palette), `prefers-reduced-motion` respected, usable at 390 px wide. Spanish and English.
