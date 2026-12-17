# design.md — [Project / World] (v0.1)

> Copy this into the project root as `design.md` **before writing production HTML/CSS/JS**.
> It is the build contract: if a section, component or 3D scene cannot be traced to a line
> here, either add it deliberately or cut it. Update the file when the direction changes —
> never leave code and design.md telling different stories.

## 0. Brief, status & non-negotiables

- **Brand / project:** [name, what it is, language]
- **Primary job:** [what the visitor must understand and do]
- **Mechanism sentence (no materials, colours, fonts or props):** [what the interface does differently for the user; how the product's work becomes structure/behaviour]
- **Status:** [production | demo / sample content — say exactly what is sample and label it in the UI]
- **This version's ambition:** [what must change vs previous version / competitors; one sentence]
- **Hard refusals:** [5–8 concrete clichés, AI-era tells, "tempting but generic" moves]
- **Licences & assets:** [fonts, imagery, 3D, libraries — sources and licences]

## 1. World & thesis

- **World sentence (no genre nouns):** "[Visitor] [does X] through [one continuous place/object] to [outcome]."
- **One-line thesis:** [What the site is and the single feeling/idea it sells, ≤ 20 words.]
- **Idea-survival test (style swap):** [if the style were replaced by a neutral theme, what distinct interaction model, spatial logic, data model or signature behaviour remains? If only the look is lost, it is a skin.]
- **Working-screen test:** [at working size (and 390px) can someone do the job at a glance, or is it a staged concept shot? list any prop/frame that forces microtext or hides actions]
- **Continuity object / device:** [the thing that persists across chapters: thread, dial, corridor, stage, rail — or "none, chapters are discrete"]
- **Category rut left behind:** [what 90% of this category / the AI default would ship]
- **Weird constraint:** [one rule only this world would produce]
- **Why it could not belong to another brand (swap test):** [what breaks if logo/copy is swapped]
- **Owned devices (2–4):** [visual/temporal devices carried through margins, states, motion]

## 2. Audience, job & proof

- **Who lands here:** [real role, real moment of need]
- **In 3 seconds they must think:** "[sentence]"
- **Primary action:** [...] · **Secondary:** [...]
- **What must be true/kept (redesigns):** [...]
- **Proof & honesty:** [real proof available; what will be clearly labelled sample; no invented metrics]

## 3. Visual system

- **Palette tokens:**

| Token | Value | Role / contrast note |
| --- | --- | --- |
| `--ink` | | |
| `--paper` | | |
| `--accent` | | |
| `--surface-dark` | | |
| `--highlight` | | |

- **Typography:** display [face + weight + treatment + why it belongs to the world] · text [face] ·
  labels [face — never mono unless justified] · scale + line-height + optical settings.
- **Grid & composition stance:** [asymmetry ratio, margins, max width, density rhythm].
- **Material / surface:** [paper, brass, ink, stage light, stone…; what is CSS/WebGL/real].
- **Imagery / 3D / illustration:** [subject, grade, crop ratios, source or generation pipeline].
- **Shape language:** [radii (or deliberate 0), borders, shadows, offset tints, texture].
- **Motion feel:** [e.g. mechanical, paper-flutter, spring, cut, weight; with tokens].
- **Browser surfaces:** selection, caret, scrollbar, focus ring, tap highlight.

## 4. Chrome system (navigation, footer, actions, forms — anti-generic contract)

| Chrome | Default we refuse | World object / behaviour | Why it works | Mobile + keyboard behaviour |
| --- | --- | --- | --- | --- |
| Masthead | logo · links · pill CTA | | | |
| Section / act nav | plain anchors / underline | | | |
| Mobile menu | full-screen link list | | | |
| Footer | 4 link columns + legal strip | | | |
| Primary CTA | rounded pill + arrow | | | |
| Forms / selects / checkboxes | grey bordered inputs | | | |
| Tabs / drawers / toggles | default segmented control | | | |
| Cards / panels | rounded white card on grey | | | |

**Chrome tests:** (a) swap test — replacing the logo/copy breaks the concept; (b) crop test —
nav and footer each look like a composed poster crop; (c) keyboard/touch test — every object
works with keys and at 390px; (d) contrast/state test — hover, focus-visible, active, disabled.

## 5. Page acts & scroll composition

| Act | Content (headline, proof, action) | Scroll / motion mechanic | What changes in space, state or meaning | Handoff to next act |
| --- | --- | --- | --- | --- |
| 00 | | | | |
| 01 | | | | |
| 02 | | | | |
| 03 | | | | |
| 04 | | | | |
| 05 | | | | |

- **Signature moment:** [the one expensive act; why this mechanic reveals meaning]
- **Direction budget:** [which 2–3 acts are kinesthetic; where the quiet acts are]
- **Persistent element / progress:** [rail, index, counter, scene carry-over]
- **Native-scroll contract:** [how Lenis/ScrollTrigger stay secondary; anchors, reverse, resize, keyboard]
- **Mobile recomposition:** [what becomes native rail / stacked cards / poster; what is not downloaded]
- **Reduced motion & no-JS:** [designed static path, not "everything off"]

## 6. 3D / media / dynamic-life system (delete section if none)

- **Role:** [accent | scene | protagonist | scroll film] · **carrier:** [asset-first | shader-first | real-time + pre-rendered film]
- **Stage map:** [canvas(es), scene groups, camera paths, lighting, materials, post (or none)]
- **Asset pipeline:** [engravings/GLB/HDRI sources + licences, texture sizes, encode formats, capture scripts]
- **Dynamic-life inventory:** [what moves at idle, on pointer, on scroll, on click — and its hierarchy]
- **Scroll cinema (if used):** [frame count, resolution, per-frame KB, total budget, lazy/threshold policy, fallback]
- **Handoffs:** [how hero → carousel → film → outro switches without blank frames or leftover canvases]
- **Fallbacks:** [poster capture from real scene, reduced-motion frame, no-WebGL, save-data, mobile skip]

## 7. Content & voice

- **Voice card:** [3 adjectives + 1 thing it never sounds like]
- **Headline + standfirst:** [actual Spanish/English copy]
- **Microcopy:** [CTA, loading, empty, error, success, demo disclaimers — in voice]
- **Sample / proof labels:** [exact wording that prevents demo content being read as real]
- **Alt text & captions:** [approach; engravings/public-domain credits]

## 8. Interaction & accessibility contracts

- **Semantics / landmarks / heading outline:** [...]
- **Custom controls:** [tabs, carousel, menu, disclosure, form: pattern + keyboard + ARIA]
- **Focus order & visibility:** [...]
- **Motion safety:** [reduced-motion, no autoplay audio, no flashing, pause/stop]
- **Touch targets / zoom / reflow:** [...]
- **Failure states:** [no-WebGL, no-JS, slow images, failed film frames, validation errors]

## 9. Performance & resilience budgets

- **LCP element:** [real DOM content, not canvas]
- **Initial JS budget:** [desktop / mobile; what is deferred or never downloaded on mobile]
- **Fonts / images / textures / film:** [formats, dimensions, KB budgets]
- **Runtime 3D budget:** [DPR clamp, mesh/draw-call estimate, no. of canvases, pause rules]
- **Measurement plan:** [local lab payload, axe, overflow, contact sheet; field CWV not claimed unless measured]

## 9b. Computed artifacts (v1.3)

- `tokens.json` (semantic token schema, colours/typography/spacing/radii/motion/contrast pairs)
- `tokens.css` + zero-JS `preview.html` with computed WCAG contrast badges + `tokens-report.json`
  generated by `scripts/tokens_preview.py --tokens tokens.json --out .` (never claim uncomputed
  contrast; record unused/undefined token variables)
- `system.md` persistent memory (Direction → Tokens → Patterns → Decisions ledger → page
  overrides), updated via ledger decisions — see `assets/templates/system.md` and
  `references/13-persistent-system-and-computed-tokens.md`.

## 10. Build order & acceptance checks

1. `design.md` written and cold-read tested (a stranger can describe the world, chrome objects and scroll acts).
2. Style frame / comp captured and judged (1440×900 + 390×844).
3. Tokens + semantic HTML for every act with real/sample-labelled copy.
4. Chrome objects (masthead, menu, footer, buttons, forms) built with states.
5. Scroll composition + dynamic 3D/film layers; posters/fallbacks captured from the real scene.
6. Verification loop: browser frames at desktop + mobile, contact sheet/video of scroll,
   keyboard tests, axe, reduced motion, no-JS, blocked WebGL, overflow 360–1920, payload.
7. At least **two visual passes** after the first render; fix the weakest visible thing each pass.

- [ ] First 5 seconds reads as this world, not a template or Three.js demo.
- [ ] Chrome passes swap / crop / keyboard tests; no generic navbar or footer columns.
- [ ] ≥15 visible 3D/crafted elements where 3D is protagonist; every act has designed life.
- [ ] Scroll contact sheet shows the planned mechanics, clean handoffs, reverse scroll, no dead gaps.
- [ ] Axe 0 violations, keyboard paths work, reduced/no-JS/WebGL-failure preserved, no overflow.
- [ ] Budgets respected; sample content honestly labelled; limits written in handoff.
- [ ] If multi-session/rebuild: `system.md`/ledger, `tokens.json` → `tokens.css`/`preview.html`
      generated and checked; computed contrast and token usage verified, not asserted.

## 11. Kill list — what would make this generic

- [World-specific ways the build could collapse back into the category default — list 6–10.]

## 12. Ratified decisions log (required for multi-session / v1.3 builds)

| Decision | Rationale | Date |
| --- | --- | --- |
| [e.g. "Keep all 3D hardware as engraved paper cut-outs + brass rings; no glass/metal blobs"] | [Why it serves the world and avoids the category rut] | [YYYY-MM-DD] |

Documented decisions are owned, not accidental slop; audits should not strip them unless they
break accessibility, usability or performance. Update this log when the direction changes.
