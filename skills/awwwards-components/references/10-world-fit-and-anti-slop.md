# World Fit and Anti-Slop: Components That Belong to a Brand, Not a Trend Kit

## Contents

- 1. Components inherit a world
- 2. AI-era component tics to refuse by default
- 3. World-fit tests (run before coding)
- 4. No primitive demos in component showcases
- 5. Craft floor (verify rendered result, not just code)
- 6. Compact rubric (0–2 each)
- 7. Briefs, prompts, and contracts

A component is not a decorative object dropped into a page. It is one sentence spoken in a
brand's own language. The failure mode after this skill's first real-world test: a "dark-tech
HUD agency" landing made of currently fashionable motifs — eyebrow labels, huge caps + serif
italic accent + mono labels, chip consoles, accordion rows, spotlight/magnetic buttons,
grain + grid — that matched the category costume but felt like AI slop to a human judge. Every
piece was individually "Awwwards-grade"; together they belonged to nobody.

If a component could be lifted into any three other sites in the same category without
noticing, it failed — no matter how clean the code or how smooth the spring.

## 1. Components inherit a world

- **World first, component second.** A component cannot be designed before the direction/world
  is locked (palette, type pairing, material, motion feel, references, refusals — see
  `awwwards-taste` when available). If no direction exists, derive a **micro-world** from the
  brand: who is the audience, what real cultural/technical world do they live in (tools,
  print, signage, instruments, film, hardware, trade), what 2–3 specific references define
  the material, and what does this brand *refuse* to look like. State the micro-world in one
  paragraph before choosing a pattern.
- **One idea from this world, not a trend kit applied.** Ask: "What would this brand's own
  designer build with these materials?" — not "which signature effect can I add?" The
  signature detail should be an *expression* of the world (a mechanical detent, a print
  registration offset, a telegraph tick, a solder mask, a broadcast lower-third), not a
  sticker from a catalog.
- **Reject the library look.** Default React Bits / 21st.dev / shadcn / Magic UI / Aceternity
  aesthetics are now a recognizable "AI-era" style: spotlight-border cards, magnetic buttons,
  gradient-clipped text, glass pills, chip consoles, marquee taglines, floating glass nav,
  blur-in everything. These are only allowed when the world genuinely calls for them *and*
  they are re-authored in the brand's materials — never as the path of least resistance.
- **Category rut vs ownable direction.** A dark-tech HUD page with mono labels and grid
  lines is the category rut: it fits the costume and is indistinguishable from competitors.
  The ownable direction comes from a specific cultural reference, an unexpected material
  collision, or a point of view. Choose that, then let components follow.
- **Consume, never invent a competing world.** When `awwwards-taste` (or an existing design
  system) supplies tokens, references, and refusals, the component inherits them. If the
  world feels generic, say so in the rationale — do not silently substitute your own taste.

## 2. AI-era component tics to refuse by default

Treat these as guilty until proven content-derived and custom-crafted:

- Gradient-clipped headings and shimmering text.
- Glass-pill floating navigation, glassmorphism as the default surface.
- Spotlight-border cards as the default card; "border light follows the pointer".
- Magnetic CTAs on every button; spring tilt on every card.
- Animated count-up numbers and logos/marquees used purely as filler.
- Eyebrow/kicker badges ("• AVAILABLE FOR WORK", ALL-CAPS tracked micro-labels).
- `01 / 02 / 03` numbered pills as ornament; monospace labels as technical costume.
- Fake HUD chrome — crosshairs, coordinate readouts, scanning lines, corner brackets — with
  no data behind it.
- Generic "interactive bento": icon + heading + two lines of copy, repeated 4–6 times.
- Fake terminal / code windows with decorative typing.
- Purple/blue neon glows; blur-in on every entrance; emoji used as icons.
- Noisy borders, double frames, decorative dividers, "Make it pop" effects.

**Counter-case:** any of these is allowed when it is *truly derived from the brand's content
or world* and executed with custom craft — e.g. a real product readout that happens to use
mono, a marquee that carries real provenance data, a genuine console for a developer tool.
The test is not "is this on the list?" but "remove the brand and does this still make sense?"
If yes, it is a tic.

## 3. World-fit tests (run before coding)

1. **Logo removal.** Delete the brand name and logo. Could this component belong to a
   competitor in the same category? If it fits anywhere, it fits nowhere.
2. **Time test.** Would this exact component have appeared in a 2024 component catalog
   (21st.dev / Magic UI / Aceternity)? If yes, it is already dated.
3. **Cliché restatement.** Does it restate the category stereotype (HUD for tech, terminal
   for devtools, serif italic for luxury, neon for gaming)? If yes, invert or dig deeper.
4. **Direction-card match.** Does its motion feel (duration, easing, weight, restraint) and
   voice (copy, labels, language) match the direction card — not just its colors?
5. **Content-derived interaction.** Does the interaction reveal, organize, or dramatize real
   content? Hover eye-candy on inert text fails. A hover that exposes real metadata,
   comparisons, provenance, or state passes.
6. **Necessity.** Does this need to be a "component" with motion, or is typography, layout,
   and composition the stronger move? A plain, excellently set table can beat a shader. Say
   "no signature effect" when the brand's world is quiet and confident.
7. **One authored moment.** Within a component, there is at most one place the eye is meant
   to rest. Everything else supports it with restraint.

## 4. No primitive demos in component showcases

When generating demos, previews, or story pages:

- **Real content only.** Use the actual product names, labels, metrics, copy, and data from
  the brief. Never "Acme", "John Doe", "Lorem ipsum", "Feature One", generic SaaS filler.
  If the brief lacks content, invent content in the brand's voice and say so.
- **No primitive showcases.** WebGL / shader / canvas component previews must not default to
  a torus knot, icosahedron, particle cloud, or floating spheres. The preview must show the
  component doing its real job (rendering the brand's type, imagery, data, or material).
  Primitive kits are acceptable only if the product itself is a 3D tool and the primitive is
  content.
- **Demo does not equal component.** The demo page is evidence the component works in the
  world; it must not smuggle in extra effects that the component itself doesn't own.

## 5. Craft floor (verify rendered result, not just code)

- **Render and inspect.** A component is not "done" because it compiles. Open it in a browser
  at 390px and 1440px; inspect idle, hover, focus-visible, active, disabled, loading, empty,
  error, reduced-motion, and no-JS states. If you cannot render, state that explicitly as an
  unverified risk — never claim visual verification.
- **Browser surfaces.** Design the unglamorous details on brand: `::selection`, focus rings
  (visible, on-brand, not just default blue), scrollbar where relevant, `caret-color`, tap
  highlight, overscroll/edge behavior, and the first-paint state before fonts load.
- **No identical entrance on every demo.** Each component earns its own arrival — or none.
  Repeating the same fade-up-blur on every section is a tell.
- **No dead props.** Every prop/variant must visibly change output; no unused code, no
  placeholder handlers, no `any`, no console logs.
- **One authored moment per component.** Name it in the rationale and make sure nothing else
  competes with it for attention.
- **Accessibility is not a footnote.** Real fallbacks: semantic DOM, keyboard path, visible
  focus, reduced-motion substitution, touch alternative, contrast on final tokens, and
  no-JS content. Designed into the structure — not a note added at the end.

## 6. Compact rubric (0–2 each)

Score before delivery. **Threshold: ≥ 10/12, and no 0 in World-fit, Craft/states, or
A11y/motion/perf.** Below threshold → rewrite the component's concept, not its CSS.

| Dimension | 0 | 1 | 2 |
| --- | --- | --- | --- |
| World-fit | Could be any site / trend kit | Uses tokens but generic concept | Only makes sense in this brand's world; passes logo-removal test |
| Idea | Generic restyle / library look | One clear idea, familiar | One original idea derived from the world, nameable in a sentence |
| Craft / states | Static, unverified | Main states styled, some gaps | All states, browser surfaces, and rendered result verified; one authored moment |
| API / composition | Prop explosion or rigid | Small API, minor gaps | Small typed API, real variants, clean composition and slots |
| A11y / motion / perf | Motion-only or div soup | Partial fallbacks | Real semantic + a11y fallbacks, reduced motion, lightest technique, cleanup |
| Originality / no-copy | Clone of a named component | Inspired, too close | Original translation; no clichés from the list; not a trend restatement |

## 7. Briefs, prompts, and contracts

Every component brief (and `assets/templates/component-prompt.md`) must specify:

- **World / territory:** the micro-world, the brand's real cultural reference, material,
  typography, motion feel, and what emotion the user should leave with.
- **World tokens and references:** palette roles, type roles, material cues, 2–3 concrete
  references (and what to borrow from each — mood, structure, material, not layout to copy).
- **Anti-references / refusals:** explicit list of looks, motifs, and clichés this component
  must not resemble (including the AI-era tics above and category stereotypes).
- **"This must not look like a component library":** state it in the brief and the contract.
  The deliverable is a bespoke piece that could live only in this brand's site.
- **Named-component requests.** If the user asks for a famous component by name (e.g.
  "spotlight card", "magnetic button", "shader hero", "Apple-style dock"), do not clone it.
  Translate the *underlying need* into an original device from the brand's world; keep the
  name only as shorthand for the interaction model, and say what you translated it into.
