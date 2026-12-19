# design.md First, Then Build — Live Teardown, Chrome Craft and Dynamic Worlds

## Contents

- 1. Why design.md first
  - Protocol
  - Cold-read red flags in design.md
- 2. Live teardown — steal mechanics, never skins
  - Visual iteration loop (do not skip)
- 3. Chrome is part of the world
- 4. Dynamic worlds — alive everywhere, not just in the hero
- 5. Frontier standard from the 2026 live-teardown study

Version 1.2 adds the missing step that separated "nice demo" from frontier work: **write the
whole design as a contract before production code, tear down live references for mechanics,
and judge the rendered result against that contract in repeated passes.** The direction card is
the pitch; `design.md` is the blueprint that keeps layout, chrome, motion, 3D, copy and states
from defaulting to template parts under build pressure.

## 1. Why design.md first

Two predictable failures happen without it:

1. **The world stops at the hero.** The page opens with a specific composition, then the
   masthead becomes logo + links + button, the footer becomes four link columns, cards become
   white rounded rectangles, and the 3D canvas becomes wallpaper. The direction was real; the
   chrome and the middle acts were never designed.
2. **A static page with decorative effects.** Effects were added after the layout, so every
   section uses the same fade-up, the 3D scene only reacts to a little parallax, and nothing
   changes in space or meaning as the visitor moves.

`design.md` prevents both by forcing explicit decisions for **every recurring object** (chrome,
forms, cards, tabs, states) and for **how each act moves and hands off**. It is not a long
essay: 1–3 screens, dense and testable, copied from `assets/templates/design-md.md`.

### Protocol

1. **World-building + comp** (steps 1–2 of this skill) → choose direction.
2. **Write `design.md` before any production HTML/CSS/JS.** It must include: world sentence,
   continuity object, visual tokens, the chrome table (masthead, section nav, mobile menu,
   footer, CTA, forms, cards/tabs), act/scroll table with handoffs, 3D/media/dynamic-life
   system (if any), copy/microcopy, accessibility contract, budgets, build order, kill list.
3. **Cold-read test.** A stranger reads only `design.md` and can answer: what is the world, why
   can't the logo be swapped, what are the 3 signature moments, what does the masthead/footer
   look like as an object, what scrolls/changes in each act, what is intentionally *not* done?
   If not, fix the document before code.
4. **Build to the contract.** Anything that would be a generic default goes back into the
   chrome table as a rejected option, not silently into code.
5. **Render, critique, revise in passes.** After first render, take actual screenshots
   (1440×900 + 390×844) and a scroll frame sequence/contact sheet. Critique the weakest visible
   thing (hero collision, generic chrome, dead act, noisy 3D, weak type) and fix it. At least
   two passes; update `design.md` when the direction evolves.

### Cold-read red flags in design.md

- "Modern, clean, bold, immersive" with no nouns or objects → no world yet.
- Chrome table cells filled with "sticky navbar", "mega footer", "pill CTA" → defaults renamed,
  not designed.
- Scroll table repeats "reveal on scroll / sticky section" three times → no real composition.
- 3D section lists "sphere, torus, particles, bloom" → primitives kit; rewrite with assets,
  shaders, lighting, meaning and a fallback.
- Kill list is copy-pasted generic clichés → do the real work: what would *this build* collapse
  into under pressure?

## 2. Live teardown — steal mechanics, never skins

Use 3 live references (Awwwards SOTD/HM, MotionSites/lesson builds, or best-in-class product
sites in the same territory) and record URL + date viewed. For each:

1. **First 5 seconds:** what do you remember, where did your eye go, what would you screenshot?
2. **Mechanic evidence:** capture hero + 6–8 scroll states + footer at 1440×900 and a mobile
   fold. Check network / DOM / canvas:
   - Is the "video-like" scroll a **pre-rendered frame sequence** scrubbed on canvas (check
     image/canvas requests + frame count), a **real-time camera path** (WebGL, GLB/GLTF,
     splines), a **scrubbed MP4** (media requests, seek queue), or **depth-parallax layers**?
   - How many canvases? What is the single continuity object/space?
   - How does the nav avoid logo + links + pill? How does the footer fuse with the last chapter?
   - What is actually interactive vs autoplayed?
3. **Write the principle, not the asset.** e.g. "small frame count + lazy preload + damped
   index gives video feel at manageable bytes" or "machine is a rotary carousel whose active
   station is both 3D focus and DOM card". Never copy code, models, copy or distinctive layouts.
4. **Feasibility check:** what can be produced locally with licences and budgets? (Own
   Three.js/GLSL scenes + Playwright capture; procedural/custom geometry; CC0 Poly Haven GLBs;
   Met Open Access engravings; open fonts.) Record what you rejected as too heavy/paid.

### Visual iteration loop (do not skip)

- Pass 0: composition proof — can the hero work as a still poster? If not, no motion will save it.
- Pass 1: collisions/legibility/Z-order; text over 3D contrast; chrome crop tests.
- Pass 2: dynamic life and seams — scroll contact sheet hero → act 1 → film/carousel → archive
  → form → footer; check no dead frame, no generic component drifting in.
- Pass 3: mobile recomposition + reduced/no-JS + edge states (errors, success, open panels).
- Keep a `shots/` folder with dated frames; the handoff cites the final pass, not memory.

## 3. Chrome is part of the world

Navigation and footer are not afterthoughts; they are on screen for the entire visit and are
the fastest tell of a template. Design them as **objects from the world**, not as styled bars:

- A theatre box-office rail with hanging act tabs/hanging playbill tabs, a ticket-stub CTA and
  a progress rail — instead of logo + links + button.
- A mobile menu as a printed programme/playbill sheet with act names, notes and a ticket CTA —
  instead of a full-screen list.
- A footer as a stage-door playbill with riveted plate, expandable credits, a physical crank
  that returns to the top, and live scene continuation — instead of four link columns.
- A form as the world's stationery/artifact (ticket, order slip, punch card, register) while
  native inputs, labels, errors and focus stay intact.

For each chrome element write: default refused → world object → why it survives swap/logo test
→ mobile + keyboard behaviour. Pass the crop test: a 16:9 crop of the masthead and footer could
sit in a brand poster. See `awwwards-components/references/11-chrome-craft-nav-footer.md` for
full patterns and tests.

## 4. Dynamic worlds — alive everywhere, not just in the hero

A "3D-heavy" site must not be a 3D hero plus a static document. Write a **dynamic-life map**
in `design.md`:

| Act / object | Idle life | Scroll changes | Pointer / touch | Click / keyboard | Fallback |
| --- | --- | --- | --- | --- | --- |
| Hero stage | rings rotate, sun halftone breathes, plates drift, dust | camera push, spread, sun expansion | parallax tilt | CTAs | captured poster |
| Carousel | gears spin, cards float | rotary turn changes active station in 3D + DOM | tilt | tabs/arrows jump | native rail |
| Film | playhead shimmer | frame sequence + 4 title cards | — | anchor/CTA | poster + stacked steps |
| Cabinet | gears turn, dioramas tilt | drawer switch (space/state change) | 3D tilt | tablist + keys | static panel |
| Ticket form | stamp presses, receipt slides | reveal | checkbox stamps | native form + validation | native form |
| Footer | armillary turns, paper drifts | reveal | parallax | crank returns top, credits disclosure | static colophon |

Rule of hierarchy: **ambient < scroll < pointer < intentional click**. Ambient life is slow and
low-contrast; scroll choreography is the main act; pointer adds tactility, never blocks reading;
clicks are few and obvious. Keep one heavy mechanic per page (see `awwwards-motion` and
`awwwards-webgl` references 10) and design the quiet chapters so the loud ones land.

## 5. Frontier standard from the 2026 live-teardown study

Observed across live SOTD-level work and public build lessons (see the research notes from
2026-12-17: Monet 100, Yogi Suria, Nick Ho, EDOLUS, Lidar Drone, Anime.js, Beyond Aero,
MotionSites Academy + `Motionsites-AI/claude-skill`):

- **One continuous world, many chapters.** Chapters are camera moves/state changes of the same
  place or object; not unrelated full-width sections. Keep a continuity object if it helps.
- **"Video-like" scroll is progress mapping:** pre-rendered frame sequence (scroll-scrubbed,
  lazy, small budget), real-time camera path (spline + damped scroll, 30–45° fov), scrubbed
  short video with frame cache, or hybrid. Pick **one** heavy mechanic, budget it, and give the
  rest of the page lighter interactions.
- **Chrome as instrumentation:** the strongest sites replace logo/links/CTA with world-native
  controls (chapter counter, dial, ticket, stage rail, programme), and fuse the footer into the
  final chapter or colophon rather than a generic link farm.
- **Extreme scale contrast + one label voice**, not a stack of type costumes. Keep our craft
  floor: no mono labels unless the world justifies them, no faux-HUD telemetry.
- **Performance honesty:** DPR caps, lazy mount, offscreen pause, credit-card budgets for JS/GLB/
  textures, reduced-motion + no-WebGL paths, and adaptive quality. Skip 400–500 frame, 10 MB+
  prologues and 12-model scenes unless the brief truly needs and can afford them.
- **Copy the mechanics and discipline, not the skin.** No borrowed HUDs, glass pills, mono
  brackets, gold serif startup palettes, or stock "award-site" layouts; the world must come from
  this brand and audience.
