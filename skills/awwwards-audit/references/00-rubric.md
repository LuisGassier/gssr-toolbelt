# The Awwwards Audit Rubric

## Contents

- 1. Scoring mechanics
- 2. Site profiles and weights
- 3. Verdict bands
- 4. Dimension anchors (all 13)
  - Art direction & identity — "Is there a specific, ownable visual idea, and does it hold?"
  - Typography — "Does the type feel designed rather than defaulted?"
  - Color & surface — "Is color used with intent and encoded as a system?"
  - Layout & composition — "Is there a compositional idea beyond stacked sections?"
  - Motion & choreography — "Is motion a system with purpose that degrades safely?"
  - Scroll & storytelling — "Does scrolling advance meaning, or just exist?"
  - WebGL / 3D & media craft — "If 3D/canvas/video/imagery is used, is it crafted and does it serve the concept?"
  - Interaction & UX originality — "Are interactions meaningful, learnable and original, not a novelty tax?"
  - Usability & accessibility — "Can a broad range of people understand and operate this quickly?"
  - Performance — "Does the experience arrive fast and stay responsive, especially on mobile?"
  - Responsive & mobile — "Is each breakpoint designed, not just squeezed?"
  - Content & copy — "Is the writing specific, honest and part of the design?"
  - Conversion & clarity — "Within seconds, is it clear what this is, who it's for, and what to do next?"
- 5. Standards baseline (2026)
- 6. Award references (context, not score)
- 7. Scoring discipline

Evidence-based scoring for modern / award-level websites. Inspired by Awwwards' published
criteria and weights (Design 40 · Usability 30 · Creativity 20 · Content 10, 0–10 per juror),
extended with explicit accessibility, performance, responsive and conversion dimensions that
the published criteria leave implicit. It is an independent rubric, not an official Awwwards
score.

## 1. Scoring mechanics

- **Dimension scale:** integer **0–4** — 0 absent/broken/template · 1 default/weak ·
  2 competent/conventional · 3 authored with few gaps · 4 exceptional/jury-level.
- **Dimension on 0–10:** `score_0_10 = score_0_4 × 2.5`.
- **Overall:** `overall = round(10 × Σ(weight_i × score_i) / (4 × Σ weights), 1)` with weights
  as percentages summing to 100 per profile.
- **Non-verifiable dimensions:** mark `n/v`, exclude from the weighted sum and say why; or
  score provisionally with lower confidence and label it `[inferred]`. Never present a
  provisional score as measured.
- **Caps and modifiers** (apply after the raw calculation; state which fired):
  - **Critical usability blocker** — core task blocked (keyboard trap, unlabeled checkout
    form, invisible focus with no fallback, unreadable at 200% zoom) OR heavy auto-motion with
    no reduced-motion path and no pause control → verdict ≤ *Competent / inconsistent*
    (overall capped at **6.4**); blocker listed first.
  - **Placeholder content** — lorem ipsum or obvious placeholder copy / fake identities on
    primary pages → Content & copy ≤ 1; overall capped at **6.4**.
  - **Mobile broken** — primary flow broken at 390px, horizontal scroll on core pages, or
    unusable tap targets → Responsive & mobile ≤ 1; overall capped at **6.9**.
  - **CWV fail** — poor on any Core Web Vital at p75/mobile (LCP > 4.0s, INP > 500ms, CLS >
    0.25) → Performance ≤ 1; overall **−0.5**.
  - **Derivative signature** — no signature moment or brand-specific idea; all motion/
    interaction could come from any recent SOTD → Motion, Scroll, WebGL/Media and Interaction
    each capped at **2**; verdict must be *Strong but derivative* or lower.
  - **Pattern collage / AI-era template** — the site is a collage of recognizable 2021–2026
    award/AI patterns (dark-tech HUD, graphite+orange or purple, huge caps + serif italic +
    mono labels, `[CAP. 0x]`/eyebrows, 01/02/03, coordinates, fake availability, grid+grain,
    bracket chrome, ↗ buttons, manifesto→services→process→cases→console order, primitive-kit
    3D) without a singular ownable concept → Art direction & identity ≤ **2**; Motion, Scroll
    and WebGL/Media ≤ **2** if technically timid (vertical-only sticky + fade reveals +
    primitives); verdict ≤ *Strong but derivative* (**7.9**). If it also fails the frontier
    "one-fifth of Awwwards" test → overall capped at **6.4**, label **"AI-era template with
    craft."** Single traits are not banned; the cap is about the unowned combination and
    requires cited evidence. See `references/06-frontier-calibration.md`.

## 2. Site profiles and weights

State the profile at the top of every report. Pick by the site's job, not by the client's wish.

| Dimension | Showcase / Agency | Product / SaaS | E-commerce / Conversion |
| --- | ---: | ---: | ---: |
| Art direction & identity | 13 | 8 | 8 |
| Typography | 9 | 7 | 6 |
| Color & surface | 5 | 5 | 5 |
| Layout & composition | 10 | 9 | 8 |
| Motion & choreography | 11 | 6 | 4 |
| Scroll & storytelling | 10 | 3 | 2 |
| WebGL / 3D & media craft | 8 | 2 | 1 |
| Interaction & UX originality | 10 | 8 | 7 |
| Usability & accessibility | 8 | 14 | 14 |
| Performance | 6 | 10 | 12 |
| Responsive & mobile | 4 | 8 | 9 |
| Content & copy | 6 | 8 | 7 |
| Conversion & clarity | 0 | 12 | 17 |
| **Total** | **100** | **100** | **100** |

- **Showcase / Agency:** portfolio, agency, brand campaign, experience site. Judges the site
  as a piece of work; conversion is folded into content/clarity.
- **Product / SaaS:** marketing site or product surface. Clarity, trust, speed and conversion
  dominate; 3D/scroll are accents unless the product is inherently visual.
- **E-commerce / Conversion:** storefront, product detail, checkout. Craft still matters, but
  revenue, trust, accessibility (EAA) and speed dominate.

## 3. Verdict bands

| Overall | Label | Meaning |
| --- | --- | --- |
| 9.0–10 | **Awwwards contender** | SOTD-level craft. Idea, execution, usability and content are all there; refine details only. |
| 8.0–8.9 | **Shortlist-ready with gaps** | Strong enough to be nominated; one or two weak dimensions hold it back from SOTD. |
| 7.0–7.9 | **Strong but derivative** | Polished execution of known patterns; needs an ownable concept/signature moment. |
| 6.0–6.9 | **Competent / inconsistent** | Solid baseline with template tells, missing states, or a11y/perf debt; Honorable Mention at best after fixes. |
| 4.5–5.9 | **Generic template** | Stock structure, motion and copy; needs art direction and a real concept, not more polish. |
| 0–4.4 | **Broken or unfinished** | Core experience unreliable, inaccessible in practice, or visibly incomplete. |

A site can land in 4.5–5.9 with clean craft: label it **"AI-era template with craft"** when the
pattern-collage cap fired and the frontier test failed.

## 4. Dimension anchors (all 13)

Score each dimension by the observed evidence. The question is the lens; the anchors define
the scale.

### Art direction & identity — "Is there a specific, ownable visual idea, and does it hold?"
- **0** No art direction: stock template, default library look, unrelated pages, placeholder imagery.
- **1** Borrowed trend without a point of view (generic dark hero + gradient + glass); brand could be swapped with a competitor.
- **2** Competent and coherent, maybe attractive, but clearly derivative of one or two well-known references; nice details don't form a system.
- **3** Clear concept and ownable visual language across pages; imagery, type and color feel commissioned for this brand; details considered.
- **4** Unmistakable identity that could only belong to this project; memorable idea carried through every state/page with restraint; a signature moment others will copy next year.

### Typography — "Does the type feel designed rather than defaulted?"
- **0** Default system/bootstrap type, inconsistent sizes, body hard to read.
- **1** Stock font, arbitrary sizes, weak hierarchy, long lines or tiny text; headings/body unrelated.
- **2** Readable and tidy standard scale, but conventional; display/body relationship lacks intent; occasional awkward wraps.
- **3** Purposeful type system with clear roles, strong display moments, comfortable body; responsive scale holds; optical sizing/tracking handled.
- **4** Type *is* the art direction: distinctive voice legible at every size, fluid rigour, considered line breaks and micro-typography (numbers, captions, links).

### Color & surface — "Is color used with intent and encoded as a system?"
- **0** Inaccessible/chaotic color; default framework blue; text unreadable on imagery.
- **1** Random palette values, inconsistent neutrals, heavy blur/shadows as decoration, weak contrast on secondary text.
- **2** Pleasant and consistent enough but safe/predictable (white cards, default gray, one accent); little role for color in hierarchy.
- **3** Deliberate palette with clear temperature and hierarchy; real tokens; surfaces (blur, grain, border) support the concept and meet contrast.
- **4** Color and material feel authored: unexpected yet controlled palette, perfect contrast, purposeful translucency/texture, designed states; unmistakable at a glance.

### Layout & composition — "Is there a compositional idea beyond stacked sections?"
- **0** Broken layout: overflow, overlapping text, no spacing system, unusable at common widths.
- **1** Everything stacked in identical full-width cards; arbitrary spacing; hierarchy unclear; one container for everything.
- **2** Clean, responsive grid and sensible spacing, readable hierarchy — but conventional and static; could be any template.
- **3** Composition has intent: asymmetry, scale contrast, varied section rhythm, deliberate density; strong hierarchy on every page; consistent spacing.
- **4** Layout itself is the idea: bespoke grid/composition that adapts gracefully, uses whitespace/tension boldly, every section feels inevitable; inner pages as composed as home.

### Motion & choreography — "Is motion a system with purpose that degrades safely?"
- **0** No motion where it matters, or broken/janky motion that ignores reduced motion entirely.
- **1** Stock fade/scale utilities, inconsistent durations, motion on everything or purely decorative; reduced motion ignored.
- **2** Smooth decent micro-interactions and reveals; somewhat generic (fade-up on scroll, hover zoom); reduced motion partly handled.
- **3** Choreographed motion with hierarchy and consistent easing; supports the concept; performant properties only; reduced-motion path designed rather than disabled.
- **4** Motion is a signature: precise, surprising, purposeful timing; state changes feel physical; works with keyboard/touch; reduced-motion variant is its own thoughtful experience; never blocks content.

### Scroll & storytelling — "Does scrolling advance meaning, or just exist?"
- **0** Scroll hijacked or broken (pinned content cut off, can't reach footer, sticky fails).
- **1** Long generic scroll with unrelated sections; reveals repeated on everything; smooth-scroll library fighting native behavior.
- **2** Sensible linear scroll with section transitions; story clear but could be any landing page; no scroll-specific idea.
- **3** Scroll is paced: pinning, progress and transitions reveal content in deliberate order; native conventions (anchors, back, keyboard) still work.
- **4** Scrolling feels authored: memorable narrative mechanic that reveals meaning, adapts on mobile, respects reduced motion, never feels like a gimmick.

### WebGL / 3D & media craft — "If 3D/canvas/video/imagery is used, is it crafted and does it serve the concept?"
- **0** Stock/placeholder media or broken canvas/video; missing fallbacks; page unusable without WebGL.
- **1** Generic 3D blob or stock video as decoration; heavy initial bundle; no DPR limit or visibility pause.
- **2** Capable media handling (optimised images, clean video loop) or a standard 3D scene; looks fine, concept doesn't need it.
- **3** Crafted, art-directed media: custom scene or film carrying the brand idea; performs responsibly (lazy, clamped DPR, paused offscreen, fallback).
- **4** Signature piece: interactive 3D/realtime/video integral to the story, visually distinctive, smooth on mid-range devices, graceful fallbacks and reduced-motion alternative.

### Interaction & UX originality — "Are interactions meaningful, learnable and original, not a novelty tax?"
- **0** Interactions broken, undiscoverable or absent; core controls unresponsive.
- **1** Trendy but unusable novelty (custom cursor without touch fallback, hover-only affordances, hidden nav); states missing.
- **2** Conventional and usable: hover/focus states exist, standard nav; little originality; a few rough edge states.
- **3** Considered interaction design with one or two ownable mechanics intuitive on mouse, keyboard and touch; complete state coverage.
- **4** An interaction idea users describe to others yet stays effortless; every state (hover, focus, loading, error, empty) designed; accessible alternatives for every gesture.

### Usability & accessibility — "Can a broad range of people understand and operate this quickly?"
- **0** Core task impossible for keyboard/screen-reader users; contrast failures throughout; labels, alt, focus missing.
- **1** Several AA blockers (unlabeled inputs, icon-only buttons without names, outline removed, no reduced-motion handling, zoom disabled).
- **2** Basic accessibility respected (labels, alt, focus visible) but gaps remain in edge cases, motion, target sizes, or screen-reader feedback.
- **3** Solid WCAG 2.2 AA practice: contrast, focus-visible, semantics, forms, reduced motion, captions, 24px targets; only minor issues.
- **4** Accessibility is part of the craft: inclusive motion, clear focus storytelling, well-announced states, tested with keyboard and screen reader, AA covered plus key AAA practices.

### Performance — "Does the experience arrive fast and stay responsive, especially on mobile?"
- **0** Mobile fails badly: >5s to content, frozen UI, huge layout shift, or crashes low-end devices.
- **1** Poor CWV on mobile (LCP >4s, INP >500ms or CLS >0.25) or heavy library shipped upfront; janky scroll from layout-thrashing animation.
- **2** Mixed lab results around the pass line; one metric needs work (e.g. LCP 2.5–4s, CLS 0.1–0.25); some lazy loading/font handling present.
- **3** Good CWV on mobile (all three green at p75 or strong lab evidence), clean LCP/font/image strategy, heavy code split/deferred, smooth interactions.
- **4** Fast under adversarial conditions: green CWV including INP, quick first view on mid-range mobile, 3D/motion lazily mounted with fallbacks, no third-party tax, measurable budgets/monitoring.

### Responsive & mobile — "Is each breakpoint designed, not just squeezed?"
- **0** Broken on phone: overflow, clipped controls, unreadable text or unusable nav.
- **1** Technically fits but an afterthought: tiny targets, hover-only interactions, 100vh jumps, cropped hero.
- **2** Standard responsive behavior that works; mobile usable but not art-directed; one or two rough edges.
- **3** Mobile design considered: type, imagery, spacing and interactions adapted; `dvh/svh`; comfortable targets; touch-appropriate versions of signature effects.
- **4** Mobile feels like its own crafted experience — a different composition or interaction tuned for the hand, not a narrowed desktop; fast on mid-range phones; every gesture accessible.

### Content & copy — "Is the writing specific, honest and part of the design?"
- **0** Lorem ipsum, placeholder brand names, broken links or empty sections.
- **1** Generic marketing filler ("We craft digital experiences"), vague case studies with no outcomes, careless microcopy.
- **2** Clear and correct, explains what the site offers; serviceable but interchangeable; proof thin.
- **3** Specific voice, vivid headlines, real project stories and proof; microcopy guides unusual interactions; alt text and captions treated as content.
- **4** Writing is a pillar of the experience: memorable lines, distinct tone, authored case studies with evidence and consequence, every label and empty/error state in voice.

### Conversion & clarity — "Within seconds, is it clear what this is, who it's for, and what to do next?"
- **0** No clear offer or action; CTA missing, hidden or broken.
- **1** Ambiguous what the site does; competing CTAs; key info buried behind cleverness; form friction or unclear next step.
- **2** Offer and CTA clear after scrolling; standard form; trust signals exist but generic.
- **3** Immediate clarity: headline, proof and primary action align in first screens; low-friction path with designed form states; secondary actions stay secondary.
- **4** Clarity and craft reinforce each other: experience seduces and directs without friction; every step (CTA, form, confirmation, error) designed, accessible and measured; strong persuasive hierarchy and trust for product/e-commerce.

## 5. Standards baseline (2026)

**Core Web Vitals** (field data at p75, mobile-first; thresholds):

| Metric | Good | Needs improvement | Poor |
| --- | --- | --- | --- |
| LCP (Largest Contentful Paint) | ≤ 2.5s | 2.5–4.0s | > 4.0s |
| INP (Interaction to Next Paint) | ≤ 200ms | 200–500ms | > 500ms |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | 0.1–0.25 | > 0.25 |
| TTFB (supporting diagnostic) | ≤ 0.8s | 0.8–1.8s | > 1.8s |

Field data (CrUX/PSI/RUM) beats lab data (Lighthouse) for verdicts. If only lab data exists,
say so and report the median of multiple mobile runs. FID is retired; use INP.

**WCAG 2.2 AA baseline** (verify on primary flows; cite the criterion when a finding maps):

- **Perceivable:** text contrast 1.4.3 (4.5:1 normal / 3:1 large); non-text contrast 1.4.11
  (3:1 for UI parts and graphics); text over images/canvas has a real backing/scrim; captions
  1.2.2 and audio description where meaningful; reflow at 320 CSS px (1.4.10); text spacing
  (1.4.12); no loss of content at 200% zoom; no color-only meaning (1.4.1).
- **Operable:** full keyboard access (2.1.1), no keyboard traps (2.1.2); focus visible (2.4.7)
  and not obscured by sticky headers/overlays (2.4.11); logical focus order (2.4.3); bypass
  blocks/skip link (2.4.1); page titles (2.4.2); descriptive link/button names (2.4.4, 4.1.2);
  target size ≥ 24×24 CSS px or sufficient spacing (2.5.8); dragging alternative and pointer
  cancellation (2.5.7, 2.5.2); motion actuation alternative (2.5.4); pause/stop/hide for
  auto-moving content > 5s (2.2.2); three-flashes limit (2.3.1); character shortcuts can be
  turned off/remapped (2.1.4); consistent help (3.2.6).
- **Understandable:** language (3.1.1); labels and instructions (3.3.2); error identification
  and suggestion (3.3.1, 3.3.3); error prevention for legal/financial/data submissions
  (3.3.4); consistent navigation/identification (3.2.3, 3.2.4); accessible authentication
  (3.3.8 — no cognitive test, allow paste/password managers, offer a recovery path).
- **Robust:** valid names/roles/values for custom controls (4.1.2); status messages announced
  without focus (4.1.3); semantic landmarks and logical headings; ARIA used only where native
  semantics cannot express the state.
- **Motion & vestibular safety:** `prefers-reduced-motion` is honored for scrubbed, parallax,
  zooming, auto-playing and looping motion (WCAG 2.3.3 animation from interactions where
  applicable); content still available and usable in the reduced-motion mode.
- **Forms & auth:** visible persistent labels, no placeholder-only labels, inputs ≥ 16px on
  mobile to prevent zoom, errors announced and tied to fields, success state persistent.

## 6. Award references (context, not score)

- **Awwwards (published criteria/process):** Design 40 · Usability 30 · Creativity 20 ·
  Content 10; jurors score 0–10; minimum ~18 jurors, top/bottom outliers dropped, 5-day
  voting; SOTD/Honorable Mention depend on jury + user scores; pre-made templates not
  accepted. Accessibility/performance are not named criteria (folded into Usability) — this
  rubric makes them explicit. Sources: awwwards.com jury/FAQ pages (accessed 2026-12-17).
- **Webby:** criteria include Content, Structure & Navigation, Visual Design, Functionality,
  Interactivity, Overall Experience; functionality mentions speed/cross-platform/
  accessibility. **CSSDA:** innovation as its own lens. **FWA / Communication Arts:** one
  idea communicated with surprise, craft and technical invention. Borrow the *lenses*, avoid
  copying any single rubric's bias.

## 7. Scoring discipline

- Score what you observed, not what you assume the code does.
- A 4 in any dimension requires an explicit example; a 0 requires explicit evidence.
- Do not let one strong dimension halo into others (a stunning hero does not make the
  performance or accessibility dimension good).
- Restraint is not penalized: a quiet editorial site can score 4 in art direction.
- **No 3 in Art direction & identity for derivative-without-own-world.** Tidy, polished and
  genre-recognizable (dark-tech HUD, type trio, grid+grain) is a 2 unless the audit names a
  specific visual world that could only belong to this brand.
- **A 4 in Art direction & identity requires reference-level comparison:** name the live
  Awwwards site(s) it equals or beats, with the compared frames/dates. No reference, no 4.
- **Motion/Scroll/WebGL from video or frame sequence only.** Stills cannot justify > 2 without
  `[inferred]` labeling and lower confidence.
- **List generic/AI-patterned traits before scoring**, run the frontier tests, and apply caps
  explicitly (see `references/06-frontier-calibration.md`).
- Show the weighted math in the report (table with weights × scores) so the total is
  auditable.

**Frontier calibration pointer:** before finalizing any score or verdict, read
`references/06-frontier-calibration.md` — benchmark against 3 live Awwwards references side
by side, apply the pattern-collage cap, run the dimension frontier tests (world/swap, scroll
mechanics, primitive-kit, console-skin, costume-combo, AI-tic tests), and include the
"Frontier gap" line in the report.
