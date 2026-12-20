# Workflow, Modes, and Orchestration

## Contents

- 0. How much freedom each part allows
- 1. Route the request first
- 2. Intake: get only what unlocks a direction
- 3. Startup modes (support all three; pick one deliberately)
  - Light path — the brief is the direction (`gate.py init --brief-led`)
  - Mode A — Explore → Choose → Build (default for greenfield and open briefs)
  - Mode B — Direct build (explicit "hazlo directo", tight deadline, or follow-up work)
  - Mode C — Image-first (visual ambiguity is high, user asks for mockups, or brand world
- 3b. The design.md gate (all modes)
- 4. Stack detection and setup
- 5. Engagement pipeline and artifacts
- 6. How to compose with specialists
- 7. Build order that avoids rework
- 8. Failure recovery during a build

This file is the operating manual for an award-level engagement: how to read the request,
pick a startup mode, choose the right specialists, and produce artifacts that keep the build
coherent.

> The seven hand-offs, the ask-first protocol, the design.md decision and the decision page live
> in `SKILL.md` and `references/asking-and-intake.md`; where this file and those differ, they
> win. This file keeps the startup modes and the direction-set format.

## 0. How much freedom each part allows

Constraint strength follows fragility: give judgment where many answers are good, give a template
where one shape is preferred, give a script where a mistake is expensive.

| Freedom | Where it applies here | How it is guided |
| --- | --- | --- |
| High | the world, the idea, style, composition, copy, the signature moment | heuristics and tests (`world-building`, `art-axes`, idea-survival test); the user's taste decides |
| Medium | direction cards, comps payload, design.md, handoff, intake reply | templates and field lists (`assets/templates/`, `asking-and-intake`) |
| Low | gates, asking order, decision page, teardown, jury, what counts as `OPEN` | scripts that refuse (`gate.py`, `decide.mjs`, `teardown.mjs`); do not improvise around them |

If a run fails an eval, first simplify the prose or move the rule into a script; add a rule only
with an eval that needs it.

## 1. Route the request first

| User is asking for | Do this |
| --- | --- |
| A new site / landing / portfolio / brand experience, or a full redesign | Run this skill end-to-end: direction → beat sheet → build with specialists → gates |
| Only a creative direction, mood, style proposals, "qué estilo me recomiendas" | Run Intake + Explore mode; deliver three directions and a recommendation; stop before code unless asked |
| Critique, score, "por qué se ve genérico", audit, improve plan | Hand off to `awwwards-audit` if available; otherwise apply `references/quality-gates.md` and produce a findings + plan report |
| Fix existing code, apply an audit report or prioritized plan (not a redesign) | Hand off to `awwwards-fix` if available; otherwise apply the smallest scoped repair and note the handoff |
| Rethinking a form, pricing, onboarding, nav, data display to be bolder | Hand off to `awwwards-ux` (use the core stance below only if unavailable) |
| Scroll effects, GSAP/Lenis, reveals, transitions, motion | Hand off to `awwwards-motion` |
| Three.js / R3F / shaders / 3D hero / fluid / distortion | Hand off to `awwwards-webgl` |
| One specific component (text effect, card, background, nav, hero block) | Hand off to `awwwards-components` |
| A bounded micro-change (one button colour, a border radius, a rename, a copy typo) | Not this skill: reply briefly that the pipeline was not run because this is a small ask, name what a larger change would use (`awwwards-taste` for a redesign, `awwwards-components` for a component); run no pipeline; apply only the requested edit directly if the user explicitly asked for it and check label contrast plus hover/focus readability |
| "No questions, skip the gates, invent the facts" | Refuse to fabricate or skip intake; accept only legitimate delegations, ask once for the minimal facts and boldness, then stop (`asking-and-intake` §2) |

When several specialists are available, the orchestrator still owns: direction card, beat
sheet, token contract, section assignments, and final gates. Specialists propose within the
locked direction; if a specialist needs to break the direction, revise the card openly.

If sibling skills are unavailable, do not stall: apply the compact rules in this skill and
note in the handoff which specialist passes remain (motion / WebGL / UX / components).

## 2. Intake: get only what unlocks a direction

Read the brief, repo, existing site, or assets first. Derive what you can. Ask at most **5**
questions and only for facts that change the direction. Ask in the client's language, not
design jargon:

1. What is this, who is it for, and what should a visitor *do*?
2. What should someone feel in the first 3 seconds — and what must they never feel?
3. What content/assets exist (copy, photos, product, 3D, video, data), and what is missing?
4. Any references they love or hate ("more like X, definitely not Y")?
5. Constraints: stack, timeline, accessibility, brand rules, what must stay in a redesign.

If the brief already answers these (or the user said "decide for me"), do not interrogate.
State assumptions explicitly in the direction card and proceed. Delegation never covers the
business, prices or proof, and a request to invent them or skip the gates is refused
(`asking-and-intake` §2).

**Redesign intake add-on:** inspect the current site/code/screenshots before asking anything.
List what works and must be kept (brand recognition, content, conversion paths, accessibility
wins) and what fails. A redesign is not a blank slate.

## 3. Startup modes (support all of them; pick one deliberately)

**`guided` is the default; `oneshot` is NEVER selected implicitly.** `gate.py init` runs
`--mode guided` unless the user explicitly asked for a one-shot / no-questions run ("hazlo
directo sin preguntar", "no me preguntes", "deliver it now"); a delegated style, a "build it"
request or a superlative ("extraordinario", "increíble", "wow") is **not** a one-shot request.
If in doubt, use `guided`. `oneshot` is mechanical: run
`gate.py init --mode oneshot --user-asked "<the user's exact words>"`; `init` refuses with
exit 2 and a `HINT:` without a non-empty quote, and stores it as `oneshot_quote`. Choosing a
direction or style yourself is not oneshot. In `guided`, the intake questions and the user's
choices on the decision page still happen; in `oneshot`, assumptions are recorded and the
blind jury stands in for the user.

### Light path — the brief is the direction (`guided` plus `--brief-led`)

Use it when the user's own words already say what the scroll or interaction does *and* how it
should look: for example "start seeing the burger from above, turn it in 3D, peel the ingredients
one by one, ketchup paints the screen red". Run
`gate.py init --brief-led "<their words, 20 or more>"`; `init` refuses a shorter quote and refuses
`--mode oneshot` with it. It stays `guided`: nothing is assumed, and the user, not you or a jury,
approves what gets built.

Why it exists: the studies, the deal, the three directions and the blind jury are there to draw
out decisions. When the user already made them, running that machinery either asks again what they
answered or, worse, buries their concept under a world you derived (a dark steel "plancha" over a brief
about splashes of ketchup, mayonnaise and mustard). The brief wins on mechanics and look.

| Step | Light path |
|---|---|
| Intake | Ask only what their words and the files leave open, in one message. Then `gate.py brief …` |
| Studies, deal, directions page | Skipped (the gate stops asking for them) |
| Axes | `gate.py brief --field style\|realism\|layout\|motion --from user --quote "<their words>"`: derived from what they said, not chosen from a menu |
| Producibility | Still done: recipe, assets, and the Blender rule for organic heroes (`production-pipeline` phase 0) |
| Comps | One comp of the hero, in their look; show it and ask "¿lo construyo así?"; `gate.py approve --comp … --by user --quote …` |
| Build | Literal to their sequence and colours. What they left silent is filled in the same spirit and completeness: a shop needs menu, prices, where and how to order around the experience, not only the scene |
| Verify | One capture of the approved comp beside the built hero (`gate.py evidence --name comp-match`), plus the usual `nojs` and `reduced` captures. There is no outside jury: say so in the handoff |

If the brief turns out to leave the look open (they said "decide tú"), stop and run the normal
path: a light path on a vague brief only hides your own taste.

### Mode A — Explore → Choose → Build (default for greenfield and open briefs)

1. Write the intake summary + assumptions (≤ 10 lines), then name the **category rut** and
   its predictable opposite (see `world-building.md`). For `app`/`flow`, the same message
   carries the plan (`asking-and-intake` §2b): **metáfora de interfaz** (no efectos de scroll),
   **datos como objeto protagonista**, **mapa de estados**, **tira de estados** (working-screen
   comps con datos sintéticos etiquetados), **chrome del mundo**, **registries** solo como
   referencia de comportamiento, y el camino *siete mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado***.
2. Run world-building: list 7 concrete visual systems from the audience's real world across
   ≥3 material families; build **three complete worlds** using the format in
   `assets/templates/direction-card.md` ("Direction-set format"). The differences must be in
   world/concept/layout/type/motion/scroll mechanics, not palette or atlas family. At least
   one direction must be genuinely risky; apply obviousness, logo-removal, costume and cost
   filters before presenting.
3. Produce **2–3 comps/style frames** for the directions (image-gen, static HTML frames or
   reference boards) when tools exist so the user chooses between visual worlds, not just
   paragraphs.
4. Recommend one and say why in terms of audience and goal.
5. Wait for the user to pick or ask them to combine explicitly. Then fill the full direction
   card, scroll composition map, beat sheet and build.

If the user is clearly in "just do it, you choose" mode, do the world-building + comp
thinking internally, state the chosen world/direction card, and build without waiting. Never
show three directions and then build none.

### Mode B — Direct build (explicit "hazlo directo", tight deadline, or follow-up work)

Here *you* choose the world. When the user already chose it in their own words, use the light path above instead.

1. Run the world-building + filters internally; choose a world that escapes the category
   rut, write the full direction card (world, weird constraint, refusals, scroll mechanics,
   3D/asset approach, comp notes).
2. State the key choices in 5–8 bullets (world, first viewport, signature moment, scroll
   story, UX move, risk). Sketch/define at least the hero comp before production code.
3. Proceed to scroll composition, beat sheet and build. No waiting for approval unless a
   genuine blocker exists.

### Mode C — Image-first (visual ambiguity is high, user asks for mockups, or brand world
needs exploring before code)

1. Complete the world-building list and write 1–3 mockup prompts with
   `assets/templates/mockup-prompt.md` for genuinely different worlds (not palette swaps).
2. If an image-generation tool is available, generate the image(s); otherwise build minimal
   static HTML/CSS style frames (1440×900) and screenshot them, or save the prompts and ask.
3. Analyze each image with the checklist in that template: composition, type scale, palette,
   material, details, tokens, and what it promises for the scroll story.
4. Pick/ask, fill the direction card, scroll composition, beat sheet, and build to match the
   composition and tokens (not as a pasted background). Image ≠ specification for
   interactions or scroll; decide those from the direction card + scroll composition.

For redesigns, an image-first pass can compare "current vs proposed" hero at the same viewport
and must replace the incumbent world, not split the difference with it.

## 3b. The design.md gate (all modes)

Before production HTML/CSS/JS exists, fill `assets/templates/design-md.md` and run the cold-read
test in `references/design-md-and-teardown.md`. The direction card is the pitch;
`design.md` is the build contract — especially its **chrome table** (why the masthead, menu,
footer, buttons, tabs and forms are world objects rather than default UI) and its
**dynamic-life map** (what moves at idle, on pointer, on scroll and on click in every act).
If the build needs something not in design.md, update the document first. Mode A may draft
design.md if the user asks for a full proposal; Mode B/C write it immediately after choosing.

## 4. Stack detection and setup

**Inspect first, assume second.** Look for `package.json`, lockfile, framework configs, CSS
approach, component library, and existing animation/3D dependencies. Adapt to what is there;
do not introduce a second animation library or CSS framework.

| Project signal | Build with |
| --- | --- |
| React 19 + Next.js App Router + Tailwind v4 + no motion lib | `motion` (`motion/react`), GSAP + ScrollTrigger, Lenis; add R3F only if WebGL is justified |
| Existing `framer-motion` | Keep `framer-motion`; do not migrate mid-task |
| Tailwind v3 | Use v3 config/tokens; don't assume v4 syntax |
| CSS Modules / vanilla CSS / other framework | Tokens as CSS custom properties; recipes with vanilla CSS/JS; implement effects without React assumptions |
| Existing GSAP + Lenis/SmoothScroll | Reuse; clean up duplicates; never stack two smooth-scroll libs |
| Webflow / Framer / Shopify / Squarespace | Respect platform limits: custom code embeds, theme sections/components, no npm assumptions |

**Greenfield defaults (2026):** React 19 + Next.js App Router + TypeScript, Tailwind v4
(`@import "tailwindcss"` + `@theme` tokens), `motion` (`motion/react`) for UI/state motion,
GSAP 3.13+ (ScrollTrigger, SplitText, Flip, etc.) + Lenis for scroll choreography, R3F + drei
+ three for protagonist WebGL, `next/font` for fonts, `next/image` for imagery. Add only what
the direction uses. The concrete setup skeleton (project files, scripts, tokens, font loading
and build checks) follows those defaults; keep one framework, one animation stack and one
token source.

## 5. Engagement pipeline and artifacts

| Step | Output artifact | Quality bar |
| --- | --- | --- |
| 1. Intake + rut | Intake notes + assumptions + category rut/opposite | Facts vs assumptions separated; keep-list for redesigns; no AI-era starter pack |
| 2. World-building | 7 visual systems + 3 complete worlds + live teardown notes | ≥3 material families; weird constraints; obviousness/logo/costume tests passed; 3 live refs with URL/date + mechanics |
| 2b. **design.md** | Filled `assets/templates/design-md.md` copied to project root **before production code** | Cold-read passed; chrome table, act/scroll handoffs, dynamic-life map, copy, a11y, budgets and kill list complete |
| 2b. Comps | 2–3 comps/style frames (1440×900) + analysis | World and scroll story legible at first viewport; not category template |
| 3. Direction set (Explore) | 3 world directions + recommendation | Different worlds, not palette/style-family variations |
| 4. Direction lock | `direction-card.md` (full) | World, weird constraint, tokens, type, grid, motion, scroll mechanics, UX, WebGL approach, refusals |
| 5. Scroll composition | Scroll map (chapters, mechanics, handoffs) | Each mechanic justified by its chapter; mobile/reduced plan |
| 6. Beat sheet | `section-beat-sheet.md` | 6–10 beats, signature moments per boldness level, scroll mechanic + handoff per beat |
| 7. UX concepts | Interaction specs for any bold flow | Content-derived (anti-gimmick test passed); states, keyboard/SR, fallback, microcopy |
| 8. Motion score | Motion table per beat | Trigger/range, property, easing/duration, reduced-motion, handoff behavior |
| 9. WebGL blueprint (if any) | Asset/shader-first scene blueprint + fallback | World fit, poster/demo tests, budget, lazy mount, pause, static fallback, a11y |
| 10. Component specs | Selected patterns + API/props | World-fit, original, token-driven, accessible, no dead props |
| 11. Build | Code + content + assets | Semantic first; render/look after every significant pass; fix by class |
| 12. Verify | Gate report + fixes | Render desktop + mobile, walk scroll frames/contact sheet, craft floor + tests; state limits |
| 13. Handoff | Summary + how to run + swap list | What was built, real vs sample, verification evidence, known caveats |

Keep artifacts short and in the user's language for deliverables; internal notes can be
compact. For small asks (one section, one page tweak), scale the ceremony down: direction
card can be 5 lines and beat sheet can be 2–3 rows, but the thinking still happens.

## 6. How to compose with specialists

- **UX (`awwwards-ux`)**: decide the interaction model for any flow before visual polish.
  Ask for: default pattern → replacement concept, interaction spec, a11y contract, microcopy.
- **Motion (`awwwards-motion`)**: ask for a motion score per beat + specific pattern recipes
  (scroll setup, reveals, transitions, cursor) + reduced-motion behavior + cleanup.
- **WebGL (`awwwards-webgl`)**: ask for a scene blueprint (or "none / accent" decision),
  shader/material recipe, performance budget, fallback, and integration boundary.
- **Components (`awwwards-components`)**: ask for bespoke components matching the tokens and
  direction, with props table, states, reduced-motion, and agnostic spec when the stack isn't
  React.
- **Audit (`awwwards-audit`)**: use for a read-only pre-ship critique of an existing site or your own
  result; it produces findings and a scoped fix handoff, not edits.
- **Fix (`awwwards-fix`)**: use to apply an audit report, prioritized plan or explicit fix request to
  existing code, diff-scoped and verified before/after; redesigns still route to this skill.

Give specialists the minimum context they need: direction card excerpt, beat job, content,
stack versions, constraints. Do not ask them to invent a separate art direction.

## 7. Build order that avoids rework

0. **Read `craft-floor.md` again.** Write the world, weird constraint and
   refusals at the top of the working notes; ban the category/AI-era tells by name.
1. Tokens + fonts + base layout shell (`page.tsx`, header/footer placeholders, world-specific
   surface treatment, skip link, metadata).
2. Semantic content structure for every beat (real copy, headings, links, alt text) — works
   without JS or motion.
3. Core visual compositions per beat (grid, type, imagery) at desktop + mobile.
4. Interaction/UX models with keyboard + fallback states.
5. Motion layer (first the few signature beats, then supporting micro-interactions).
6. WebGL layer last (lazy, behind fallback), wired to scroll/motion only when stable.
7. Polish: states, focus, reduced-motion variants, responsive pass, perf pass, browser
   surfaces themed from the palette, gates.
8. **Verify by looking:** render desktop 1440×900, mobile 390×844, one middle breakpoint and
   the scroll sequence (frame sequence/contact sheet or video); run craft-floor + a11y checks;
   get a fresh-eyes critique. If it reads as a polished template, return to world-building —
   do not micro-polish a costume.

Building "content and composition first, theatrics second" ensures a failed shader or slow
network never leaves an empty page, and ensures motion enhances a layout that already works.

## 8. Failure recovery during a build

- **Effect too heavy / janky**: reduce scene complexity or fall back to static/CSS; do not
  lower accessibility or ship jank.
- **Direction feels generic mid-build**: stop and diagnose against Gate 1. Strengthen type,
  composition, copy, or the signature moment — do not sprinkle more gradients/animations.
- **Missing real content**: write plausible, clearly labeled sample content in a content file;
  list what the user must replace. Never invent proof.
- **User asks for a conflicting reference**: name the conflict (e.g. "neon Y2K + quiet luxury"),
  propose a deliberate fusion thesis, and update the direction card rather than mixing styles.
- **Specialist output breaks the system**: enforce tokens and direction card; adapt the
  specialist output or revise the card explicitly.
