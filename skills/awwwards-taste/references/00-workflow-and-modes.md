# Workflow, Modes, and Orchestration

This file is the operating manual for an award-level web engagement: how to read the request,
pick a startup mode, choose the right specialists, and produce artifacts that keep the build
coherent.

## 1. Route the request first

| User is asking for | Do this |
| --- | --- |
| A new site / landing / portfolio / brand experience, or a full redesign | Run this skill end-to-end: direction → beat sheet → build with specialists → gates |
| Only a creative direction, mood, style proposals, "qué estilo me recomiendas" | Run Intake + Explore mode; deliver three directions and a recommendation; stop before code unless asked |
| Critique, score, "por qué se ve genérico", audit, improve plan | Hand off to `awwwards-audit` if available; otherwise apply `references/06-quality-gates.md` and produce a findings + plan report |
| Rethinking a form, pricing, onboarding, nav, data display to be bolder | Hand off to `awwwards-ux` (use the core stance below only if unavailable) |
| Scroll effects, GSAP/Lenis, reveals, transitions, motion | Hand off to `awwwards-motion` |
| Three.js / R3F / shaders / 3D hero / fluid / distortion | Hand off to `awwwards-webgl` |
| One specific component (text effect, card, background, nav, hero block) | Hand off to `awwwards-components` |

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
State assumptions explicitly in the direction card and proceed.

**Redesign intake add-on:** inspect the current site/code/screenshots before asking anything.
List what works and must be kept (brand recognition, content, conversion paths, accessibility
wins) and what fails. A redesign is not a blank slate.

## 3. Startup modes (support all three; pick one deliberately)

### Mode A — Explore → Choose → Build (default for greenfield and open briefs)

1. Write the intake summary + assumptions (≤ 10 lines).
2. Produce **three genuinely different directions** using the format in
   `assets/templates/direction-card.md` ("Direction-set format"). The differences must be in
   concept/layout/type/motion, not just palette. Cover a range: e.g. one editorial/cinematic,
   one bold interactive/UX-led, one experimental/WebGL-led — tailored to the brief.
3. Recommend one and say why in terms of audience and goal.
4. Wait for the user to pick or ask them to combine explicitly. Then fill the full direction
   card and proceed.

If the user is clearly in "just do it, you choose" mode, run the three-direction thinking
internally, state the chosen direction card, and build without waiting. Never show three
directions and then build none.

### Mode B — Direct build (explicit "hazlo directo", tight deadline, or follow-up work)

1. Infer the direction from the brief and any references; write the full direction card.
2. State the key choices in 5–8 bullets (concept, palette, type, motion, UX move, risk).
3. Proceed to beat sheet and build. No waiting for approval unless a genuine blocker exists.

### Mode C — Image-first (visual ambiguity is high, user asks for mockups, or brand world
needs exploring before code)

1. Write 1–3 mockup prompts with `assets/templates/mockup-prompt.md` (different directions).
2. If an image-generation tool is available, generate the image(s); otherwise build minimal
   static HTML/CSS style frames (1440×900) and screenshot them, or save the prompts and ask.
3. Analyze each image with the checklist in that template: composition, type scale, palette,
   material, details, tokens.
4. Pick/ask, fill the direction card, beat sheet, and build to match the composition and
   tokens (not as a pasted background). Image ≠ specification for interactions; decide those
   from the direction card.

For redesigns, an image-first pass can compare "current vs proposed" hero at the same viewport.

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
the direction uses. See `references/07-stack-and-scaffold.md` for the concrete setup skeleton.

## 5. Engagement pipeline and artifacts

| Step | Output artifact | Quality bar |
| --- | --- | --- |
| 1. Intake | Intake notes + assumptions | Facts vs assumptions separated; keep-list for redesigns |
| 2. Direction set (Explore) | 3 direction summaries + recommendation | Different concepts, not variations |
| 3. Direction lock | `direction-card.md` (full) | Tokens, type, grid, motion, UX, WebGL role, refusal list |
| 4. Beat sheet | `section-beat-sheet.md` | 6–10 distinct beats, 1–2 signature moments, mobile + reduced motion notes |
| 5. UX concepts | Interaction specs for any bold flow | Job preserved, states, keyboard/SR semantics, mobile fallback, microcopy |
| 6. Motion score | Motion table per beat | Trigger/range, property, easing/duration, reduced-motion behavior |
| 7. WebGL blueprint (if any) | Scene blueprint + fallback | Budget, lazy mount, pause rules, static fallback, a11y |
| 8. Component specs | Selected patterns + API/props | Original, token-driven, accessible, no dead props |
| 9. Build | Code + content + assets | Sections composed per beat sheet; tokens consumed; semantic DOM first |
| 10. Verify | Gate report + fixes | Actually render/inspect at desktop + mobile; run available checks; state limits |
| 11. Handoff | Summary + how to run + swap list | What was built, what to replace, how to extend, known caveats |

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
- **Audit (`awwwards-audit`)**: use for a pre-ship critique of an existing site or your own
  result; fix findings in priority order.

Give specialists the minimum context they need: direction card excerpt, beat job, content,
stack versions, constraints. Do not ask them to invent a separate art direction.

## 7. Build order that avoids rework

1. Tokens + fonts + base layout shell (`page.tsx`, header/footer placeholders, noise overlay,
   skip link, metadata).
2. Semantic content structure for every beat (real copy, headings, links, alt text) — works
   without JS or motion.
3. Core visual compositions per beat (grid, type, imagery) at desktop + mobile.
4. Interaction/UX models with keyboard + fallback states.
5. Motion layer (first the few signature beats, then supporting micro-interactions).
6. WebGL layer last (lazy, behind fallback), wired to scroll/motion only when stable.
7. Polish: states, focus, reduced-motion variants, responsive pass, perf pass, gates.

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
