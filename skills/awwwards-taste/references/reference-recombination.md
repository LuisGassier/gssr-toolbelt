# Reference search, section/effect recombination and brand adaptation

## Contents

- 1. The job in five steps
- 2. Search our references first
- 3. Break a reference into sections and effects
- 4. The compatibility contract
- 5. Effect compatibility table
- 6. Adapt the design to the brand
- 7. Implement it in their project
- 8. What goes wrong

This is the bridge between **finding** references and **shipping** a page in the user's project.
It exists because a direction drawn from one card is not enough when the user wants a specific
section from one reference, an effect from another and their own brand on top: combining around
compatibility is a separate step from choosing stylish pieces.

## 1. The job in five steps

| Step | Question | Produce | Read |
| --- | --- | --- | --- |
| 1 Understand the site | What is it, who visits, what do they do, what material exists, how bold? | Brief with `surface`, action, facts, boldness | `asking-and-intake` |
| 2 Search our references | Which cards, recipes or patterns already solve this job? | Shortlist of references with a reason | `library/INDEX.md`, `library/README.md`, `mechanism-bank`, component taxonomies |
| 3 Combine compatible sections/effects | Which parts fit one world without fighting? | Filled `assets/templates/recombination-map.md` | this file |
| 4 Adapt to the brand | What is kept, translated, replaced or fixed? | Adaptation map, tokens, `design.md` | `url-led-briefs` §3, `art-axes`, `design-md-and-teardown` |
| 5 Implement in their project | How does it ship in the existing stack without losing the idea? | Recipe/comps, build, gates, handoff | `stack-and-scaffold`, `production-pipeline`, `quality-gates` |

The order is a contract, not a suggestion to ask the user to pick effects in the abstract: the
references make the idea visible, and the capability/performance checks decide what actually ships.

## 2. Search our references first

- Start at `references/library/INDEX.md`: filter the `surface` column, then the `axes`
  (`style · realism · layout · motion`) and the mechanism sentence. Use `gate.py deal` when
  choosing directions without a pinned reference; it reads that same table.
- For one section or effect, open the taxonomies in `awwwards-components` (`taxonomy-text`,
  `taxonomy-interaction-and-cards`, `taxonomy-backgrounds`, `taxonomy-sections-and-navigation`,
  `taxonomy-scroll-and-webgl`) and the patterns in `mechanism-bank`.
- Prefer a card or recipe that already carries numbers over an adjective: `recipes/` holds the
  worked plans for carrier-heavy references, and `library/README.md` explains when a recipe fits.
- The library is the default. Search the web only when the matrix has a gap for the surface or
  paradigm; record what you found and propose a card afterwards (`library/README.md`).
- Record provenance: card id, recipe id, URL, date viewed. A section without a source is an
  invention; label it as your own idea and do not attribute it to a reference.

## 3. Break a reference into sections and effects

Do not combine whole pages. Decompose each candidate first, using the study frames or page
description — never by copying its source or lifting its copy:

| Slot / act | Job (understand / do) | Mechanism or behaviour | Carrier / media | Trigger / input | Effect and parameters | States and fallback | Source reference | Take / translate / replace |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Example: hero | establish the collection and lead to the drop | one object travels as you scroll | muted product film / still | scroll progress | scroll-linked pose, 2 stops, ease-out | poster + PRM still + no-JS stack | card `site-…` | take mechanism, replace media and copy with theirs |

Keep the table to the sections the page needs and one row per effect. Two rows that do the same
job (for example two progress indicators or two "content reveals") are a duplicate: keep one.

## 4. The compatibility contract

Before any comp, every candidate combination must pass all of these:

1. **One host.** Name one world or style family as host. At most **two guest traits**, arriving on
   one axis each (`style-atlas` § "How to blend without collage"). If the host only wins after two
   guests fight, pick another host.
2. **One focal action per view.** One focal motion or interaction at a time; supporting motion is
   quieter. Signature budget is at most two loud moments per page (`boldness-and-scrollytelling`).
3. **One of each infrastructure choice.** One scroll driver/smooth-scroll library, one heavy
   carrier (film, pinned model, scrubbed video, 3D scene), one chrome system, one radius/material
   story, one accent logic, one easing family. Stacking two smooth-scroll libraries or two WebGL
   protagonists is a collision, not a combination.
4. **Effect has a job and a fallback.** Every effect names what it helps the visitor understand or
   do, and what remains when it is removed (`prefers-reduced-motion`, no-JS, touch, no-WebGL,
   save-data). If the page reads the same without it, delete it.
5. **Usability and performance do not move.** Text stays real DOM, readable at rest, keyboard
   reachable, contrast AA; native scroll stays native; LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
   Heavy tiers declare measured asset bytes/DPR or a lower rung is chosen.
6. **Credibility test.** Remove the logo: could it belong to any other brand? If yes, the
   combination is a trend kit, not a direction. Check the swapped brand of the source does not
   survive in copy, assets, marks or exact layout.
7. **Record refusals.** List the guest trait you did not take and the host signature it would
   have destroyed. The refusal list goes in the direction card and `design.md`.

## 5. Effect compatibility table

| Effect | Use when | Conflicts with | Needs | Degrades to |
| --- | --- | --- | --- | --- |
| Scroll reveal / staggered entrance | arrivals in a landing chapter | repeated on every section; text needed immediately; re-running on scroll up | real DOM target, one trigger, reduced-motion check | final state visible without JS and under reduced motion |
| Pinned / horizontal scroll story | one chapter that earns a pinned stage | long reading blocks, more than one pin per act, hijacking the wheel | native scroll, progress math, 390px layout | stacked sections with the same content |
| Scrubbed film / frame sequence | cinematic hero or product story | LCP, text baked into frames, mobile payload | encoded frame budget, poster, scrollytelling-friendly timing | poster + stacked steps / still |
| WebGL scene / shader | a real-time visual is the protagonist or a named accent | two WebGL ideas on one page, no poster, unmeasured mobile payload | lazy mount, DPR clamp, `webglcontextlost`, poster, reduced/no-WebGL path | static poster or CSS artwork |
| Static 3D model / render | a still image needs real form, material and light | unlicensed model, no delivery budget, "because it is 3D" | source + licence, model/texture budget, rendered poster | photograph or CSS/SVG composition |
| Custom cursor / magnetic micro-interaction | desktop pointer adds tactility to one known target | touch-only users, covering controls or text selection, keyboard loss | native cursor on coarse pointers, keyboard/focus path, reduced-motion | no custom cursor; native pointer |
| Page transition / preloader | a short continuity cue between real pages or into a hero | long loader, content blocked, LCP in the loader | skippable, content-first, timeout | no transition; content visible immediately |
| Marquee / ticker | real logo row, live proof or news band | text people must read, uncapped duration, no pause | pause on hover/focus, reduced-motion static | static wrapped row |
| Parallax / depth layers | depth in a hero or scene | reading text, transform on layout properties, mobile jank | transform/opacity only, throttled pointer, check 390px | flat composition |
| Hover preview / tilt card | desktop exploration of an index | keyboard/touch parity, essential info only on hover | focus/tap equivalent, no layout shift | visible caption or tap reveal |
| Sound / ambient audio | a world where sound adds meaning | autoplay, no visible control, competing with screen readers | opt-in control, pause/remember, silent default | silent experience |
| Flow / state machine (`awwwards-ux`) | app, booking, checkout, onboarding | a scroll-only showcase; no error/empty states | semantic controls, keyboard, validation, recovery | native form/plain HTML with server states |

A combination is allowed only if each row's "conflicts with" list is clear and the "needs" column
is satisfied by the actual project. When two rows compete for the same slot, pick the one with the
stronger job and write the other in the refusal list.

## 6. Adapt the design to the brand

Use the adaptation map (`url-led-briefs` §3) for any pinned reference, and apply the same four
moves to library mechanisms:

- **Keep:** the mechanism sentence, the interaction idea, pacing, hierarchy ratios, contrast logic,
  easing feel and state behaviour.
- **Translate:** type *roles* into their typefaces and scale, colour *logic* into their palette
  tokens, material and light into what can actually be produced for them.
- **Replace:** all copy, photography, models, logos, icons, illustrations, names and fake proof.
  Real content first; clearly labelled `SAMPLE` only when the user allows it.
- **Fix, never inherit:** measured contrast failures, missing alt text, motion under reduced
  motion, slow LCP, heavy bundles or inaccessible controls.

Then lock the brand result in `design.md` (`design-md-and-teardown`): world sentence, tokens,
chrome table, act/state map, signature moment, budgets and kill list. Run the computable checks
in `tokens_preview.py` when tokens change.

## 7. Implement it in their project

- Detect the stack and reuse it (`stack-and-scaffold`): existing framework, animation library,
  component conventions, package manager and build. Do not add a second motion or styling layer
  for one effect.
- Fill the recipe (`recipes.md`) for a landing or experience before comps; register assets and
  their sources. Use only media the user owns or that has a clear licence.
- Follow `production-pipeline`: hero to the approved comp first, then the other sections; run the
  quality gates and the blind jury; report what was checked and what was not.
- If an effect is not implementable in the project stack or its fallback cannot meet the budget,
  drop to the lower rung **before** coding and record the change in `design.md`.

## 8. What goes wrong

- **Collage:** three cards each bringing layout, palette and motion; the result belongs to no world.
  Fix: one host, two guest traits on one axis each.
- **Effect museum:** a list of cool effects with no job, no fallback and no reading pauses.
  Fix: delete every row that does not answer a visitor job; check the removal test.
- **Skin copy:** copying the reference's layout, palette, copy or assets. Fix: translate roles and
  logic, replace content, change the material; if a stranger names the source site, redo it.
- **Stack surprise:** the chosen effect needs a library the project does not have and the user did
  not approve. Fix: use the existing stack, or ask before adding a dependency.
- **Skipping the map:** jumping from references to comps and discovering collisions later. Fix:
  fill the recombination map first; it is cheap and catches duplicate jobs and missing assets.
