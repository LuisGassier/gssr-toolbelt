# Award Signals and Generic Tells

## Contents

- 1. Award-level signals (look for these)
- 2. Generic / template tells (evidence-based)
- 3. The "signature gap" analysis
- 4. Calibrating severity (avoid false positives and harshness)
- 5. AI-era Awwwards clichés (2024–2026)

Use these lists to name *why* a site feels award-level or generic. They are diagnostic aids,
not a style rulebook: every signal needs concrete evidence in the site, and none of these is
a defect by itself (restraint, dark mode, a serif face, or minimal motion can all be
award-level when intentional and coherent).

## 1. Award-level signals (look for these)

| Signal | What evidence looks like |
| --- | --- |
| **One-sentence concept** | A stranger can repeat the idea after ~10 seconds: a mechanism, world or clear point of view — not just an industry label. |
| **Signature moment** | One interaction, transition, typographic move, 3D scene or editorial device that belongs to this brand and isn't a recognizable library demo. |
| **Art direction holds everywhere** | Work/case pages, about, contact, 404, loading and error states share tokens, tone, material and motion logic. |
| **A real type system** | Distinct display voice + comfortable body + mono/label role; fluid scale; intentional line breaks; micro-typography (numbers, captions) considered. |
| **Composition has intent** | Asymmetry/scale contrast/negative space/varied section rhythm; each view has a focal point; not every section is the same stacked template. |
| **Color discipline** | A field + ink + 1–2 accents with semantic tokens; contrast verified on imagery; surfaces (grain, borders, translucency) share a material logic. |
| **Motion as choreography** | Shared duration/easing/stagger tokens; hierarchy (one focal motion per view); interruptible; reduced-motion is a designed variant, not just "disabled". |
| **Scroll advances meaning** | Pinned chapters/steps reveal content in deliberate order; progress/transition tied to narrative; native scroll conventions (anchors, keyboard, back) still work. |
| **Media craft** | Original/art-directed imagery or film; consistent grade/crops; 3D scene serves the concept; poster + lazy mount + DPR clamp + pause offscreen + static fallback. |
| **Interaction originality with usability** | One or two ownable mechanics that are obvious in use, work on mouse/keyboard/touch, with complete states; custom controls keep semantics and alternatives. |
| **Accessible by construction** | Visible focus, labels, 44px-ish targets, SR semantics, reduced-motion parity, captions, no color-only meaning; keyboard-only flow completes. |
| **Fast in the real world** | Green CWV on mobile p75 (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) or strong lab proxy; LCP image prioritised; heavy motion/3D code-split; fonts optimized. |
| **Mobile is its own composition** | Recomposed hierarchy, touch-appropriate versions of effects; no hover-only info; no 100vh jump; works at 390px one-handed. |
| **Copy is specific and voiced** | Real numbers with context, names, outcomes, captions, microcopy in the same voice across UI/errors/empty/success; no filler or fake proof. |
| **Clear next step** | What it is, who it's for and primary action are obvious quickly; low-friction flow with designed states; secondary actions stay secondary. |
| **Edge details** | Favicon, OG image, page titles/meta, selection color, focus rings, 404, empty states, credits, consistent iconography, slight sound/haptic (optional) discipline. |

## 2. Generic / template tells (evidence-based)

Each entry: how to spot it, why it hurts, and the counter-case so you don't over-flag.

| Signal | Evidence | Why it reads generic | Not a problem when… |
| --- | --- | --- | --- |
| **Stock typography** | Inter/system-ui/default Tailwind font stack only; no display voice; random sizes; no tracking/leading adjustments | Signals no type decision; every SaaS uses it | The concept is deliberately neutral and another strong device (composition/scale/motion) carries identity |
| **Default blue palette** | Repeated `#3b82f6`/`#2563eb`/`blue-500-600`/indigo gradients as primary brand | Reads as framework default | Blue is the real brand color with named tokens and a considered palette beyond default utilities |
| **Purple/indigo gradient + glass cards** | `bg-gradient-to-*` purple/blue stops + translucent rounded cards with blur; gradient-clipped headlines | Default "AI/modern" template of recent years | Gradient is tied to a metaphor/material and paired with grain, typography and composition |
| **Template section order** | Hero → 3 feature cards → logo strip → 1 testimonial → pricing → CTA/footer with identical card rhythm | No section has a distinct job; page could be swapped with any SaaS | Order is conventional for clarity but sections are composed differently and content is specific |
| **Three equal cards / icon soup** | Icon + title + 2 lines repeated 3–6×; mixed icon libraries; emoji as icons | Filler layout; no hierarchy; icons are decoration | Cards are genuinely equal options (e.g. real plans) and enriched with real content/interaction |
| **Default motion** | `transition-all`, `hover:scale-105`, `animate-bounce/pulse/ping`, identical fade-up on every section, no easing tokens | Motion applied by utility class, not choreographed | A single utility micro-state inside an otherwise choreographed motion system |
| **Unstyled states** | No hover/focus/active designs, removed outline, no loading/empty/error/success, missing 404, placeholder `href="#"` | Shows only the happy path exists; fails real use | States exist elsewhere consistently (verify before flagging from screenshots) |
| **Placeholder content** | Lorem ipsum, "Your Company", fake names, identical fake case studies, stock team photos, stale year | Makes design claims unverifiable; jury/jurors discount the work | Clearly labeled in-progress prototype not being evaluated as final |
| **Copy that says nothing** | "We craft digital experiences that inspire", "Elevate your brand", no numbers/proof/names/outcomes | Could belong to anyone; wastes the strongest brand surface | Copy is restrained but concrete and specific |
| **Color chaos** | Hardcoded hex everywhere, unused CSS variables, 3 grays/4 radii/5 shadows with no rules | No system; visual noise | A deliberate editorial palette with a documented token set |
| **Generic 3D/cursor tax** | Three.js blob or custom cursor with no brand link, no touch/reduced-motion fallback, heavy lib on first paint | Spectacle that costs more than it communicates | 3D is conceptually necessary, art-directed and budgeted |
| **Scroll/performance debt** | Scroll-jacking / smooth-scroll fighting native; layout-property animation; missing reduced motion; heavy backdrop blur lists; LCP > 2.5s | Motion/perf ceiling breaks usability on average devices | Heavy effects are progressive enhancements with static fallbacks and measured budgets |
| **Mobile as narrowed desktop** | Same composition squeezed; hero crop broken; 100vh jumps; tiny icon buttons; hover-only previews | Mobile users get a degraded site; jury checks mobile | Simple mobile composition with intentional differences |
| **Dark-only neon-cliché** | Pure `#000` + neon glow + glass + uppercase everywhere with no other idea | A skin, not a concept | Dark palette serves a concept and has material/type restraint |
| **Overstuffed navigation** | 8+ links + 2 CTAs + banner before content; unclear active state | Competition for attention hides primary action | Mega-nav is appropriate for a large site with clear hierarchy |

## 3. The "signature gap" analysis

After listing signals, write the **signature gap** in 1–2 sentences:

> "The site is clean and functional, but nothing belongs to the brand: the hero is a
> template, the motion is utility fades, and the only 3D element is an unrelated blob. To
> move toward SOTD it needs **a concept**, not more polish."

The gap should name the *one or two* moves that would most shift the verdict:

- **Concept gap:** no ownable metaphor/idea, page structure generic → redesign brief.
- **Craft gap:** good idea, poor execution in type/color/spacing → targeted craft fixes.
- **Motion/scroll gap:** static or stock animation → choreography + one signature scroll beat.
- **UX gap:** default form/cards/pricing/navigation → interaction-model reinvention.
- **Media gap:** stock photos / generic 3D / no real product visual → art-directed imagery or
  3D blueprint.
- **Proof gap:** claims with no evidence, missing outcomes/names → content rewrite.
- **Trust/conversion gap:** unclear offer, hidden CTA, friction → clarity and flow fixes.
- **Technical gap:** slow, broken mobile, inaccessible → blockers before style.

## 4. Calibrating severity (avoid false positives and harshness)

- **Screenshot-only audits cannot prove code defects** (missing reduced-motion, leaks,
  semantics). Report visible consequences + a "verify" item.
- **Unusual choices are not defects.** An editorial serif at 96px, a custom cursor that works
  on keyboard, a sparse footer, or no hero CTA (with a clear scroll cue) can be right for the
  concept. Ask what job it does before flagging.
- **Award-level ≠ maximalist.** A restrained, fast site with perfect type and one clever
  interaction can outscore a 3D-heavy site with poor mobile and unreadable copy.
- **Tie every finding to a consequence** (user, conversion, accessibility, perceived quality,
  performance) or mark it as an open question, not a finding.
- **Batch polish separately** from blockers and signature moves; juries are influenced most
  by blockers and a missing idea, not by 30 small spacing tweaks.
- **Derivative-signature cap:** if nothing is brand-specific and every effect could be
  swapped in from a recent award site, apply the cap and say *Strong but derivative* at best
  — do not inflate with strong craft scores.
- **Pattern-collage / AI-era template cap:** when the site is a collage of the clichés in
  section 5 with no ownable concept, apply the pattern-collage cap (Art direction ≤ 2; Motion/
  Scroll/WebGL ≤ 2 if timid; verdict ≤ 7.9; overall ≤ 6.4 and label *AI-era template with
  craft* if it also fails the "one-fifth of Awwwards" test). Full protocol and scoring example
  in `references/06-frontier-calibration.md`.

## 5. AI-era Awwwards clichés (2024–2026)

These are the tells of the current award-site / AI-generated "designed" look. They are
symptoms, not automatic defects: each one needs concrete evidence from the site, and the
**ownership rule** applies — a trait is only a cliché when it is borrowed costume that could
be swapped onto another brand without changing its meaning. List owned traits in the keep-list
instead of penalizing them.

| # | Tell | Evidence to cite | Counter-case / ownership rule |
| ---: | --- | --- | --- |
| 1 | **Dark-tech HUD costume** | Graphite/black + orange or purple/indigo palette, glow/scanlines, crosshairs, status LEDs, fake terminal chrome | Owned when the brand/product is genuinely technical and the HUD maps to real state/data (not a skin around a plain form) |
| 2 | **Type trio costume** | Huge grotesk/condensed caps + serif italic accent word + uppercase tracked mono labels in fixed hierarchy | Owned when the pairing comes from brand voice/editorial system and micro-typography is authored (line breaks, numerals, captions) |
| 3 | **Bracketed chapter labels** | `[CAP. 03]`, `[ 01 — MANIFESTO ]`, `[ SCROLL ]` eyebrows on each section | Owned if labels index real product editions/chapters/content the user navigates |
| 4 | **Numbering & fake precise metadata** | `01 / 02 / 03` on every card, coordinates (`40.4168° N`), `EST. 2019`, local-time widget with no function | Owned when coordinates/time/indices are real project data or a functional map/locator |
| 5 | **Fake availability / urgency** | "Q1 2027", "Booking Q3", "2 slots left", "Limited projects" with no real scheduling meaning | Owned when connected to a real booking system/capacity that changes |
| 6 | **Mono as costume** | Monospace only for uppercase tracked eyebrow labels and metadata; no code/archival/technical voice | Owned when mono reflects the product domain (code, data, terminal, industrial spec) and body/captions follow a real hierarchy |
| 7 | **Grid + grain + hairline surface kit** | Grain overlay, visible grid, hairline rules, corner ticks and `↗` arrows as the entire surface system without brand material logic | Owned when the material references something specific (print process, blueprint, OS, archive) and is carried into imagery/states |
| 8 | **`↗` button & marquee dressing** | Arrow pills on every CTA, scrolling marquee strips, pill tag rows used as default chrome | Owned when interaction has a matching mechanic or the marquee carries real content |
| 9 | **Canonical agency order** | Manifesto → services → process → selected cases → console/CTA, all equal full-width stacks | Owned when section rhythm varies by content and each section has a distinct compositional job |
| 10 | **AI copy cadence** | Aphoristic two-line fragments ("No X. Y.", "Cero teatro. Solo resultado.", "Menos ruido. Más señal."), em-dash/colon rhythm filler, vague slogans ("Hagamos algo que aguante", "Where craft meets purpose") | Owned when the voice is specific to a real brand, backed by proof, and consistent in microcopy/errors/case studies |
| 11 | **Proof-free claims** | Untraceable project/award counts, founder-less "team", invented case metrics, generic outcomes | Owned when numbers/names link to verifiable work or the site is clearly a labeled prototype |
| 12 | **Primitive 3D prop** | Box/sphere/torus hero object with stock lights/materials, no custom shader/texture/meaning; "cool Three.js demo" frame | Owned when 3D is an authored asset/shader/data scene serving the concept, with poster-worthy stills and fallbacks |
| 13 | **Vertical-only sticky 3D section** | One pinned/vertical section as the only 3D beat, fade reveals around it; no spatial/direction change | Owned when the sticky beat is one of several purposeful mechanics with scroll-linked meaning and mobile adaptation |
| 14 | **Uniform reveal grammar** | Every element fades up ~20px with the same easing/duration; animation library defaults | Owned when motion has hierarchy, multiple choreographed behaviors and a designed reduced-motion variant |
| 15 | **Fake "interactive" console/HUD** | Terminal prompt or HUD overlay wrapping a standard contact form/list; controls that only animate labels | Owned when the console/interface actually manipulates real content, data or state with keyboard/touch parity |

**How to use in an audit:** cite the exact strings/locations for every tell you flag, mark
each *owned* or *borrowed*, then apply `references/06-frontier-calibration.md` (list generic
traits before scoring, run the frontier tests, apply the pattern-collage cap if fired).
