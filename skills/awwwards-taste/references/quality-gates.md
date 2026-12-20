# Quality Gates

## Contents

- Gate 0 — Craft floor and world (v1.1, run before Gate 1)
- Gate 1 — Concept and specificity ("would this fit ten other brands?")
- Gate 2 — Visual craft
- Gate 3 — UX and interaction
- Gate 4 — Motion and scroll
- Gate 5 — WebGL / 3D / heavy media (if used)
- Gate 5b — Prompt-derived / heavy-motion pages (corpus omissions)
- Gate 6 — Performance and resilience
- Gate 7 — Accessibility (WCAG 2.2 AA baseline)
- Gate 8 — Responsive and mobile
- Gate 9 — Handoff and integrity
- Scoring the gates

Run these gates before declaring a page, section, or redesign finished. A failed gate is a
finding with a fix, not a note for later. Gates are ordered by what kills award-level work
fastest.

## Gate 0 — Craft floor and world (v1.1, run before Gate 1)

Load `references/craft-floor.md`. This gate is pass/fail on the **rendered
result**, not on code or intentions.

- [ ] World/territory is named from the audience's real cultural world (not a style-atlas
      family or category rut); category rut + predictable opposite were written and avoided.
- [ ] Weird constraint + refusals exist and are visible in the page; comp/style frames were
      made and analyzed before production code.
- [ ] **Bans clear:** no eyebrow/kicker labels; no decorative `CAP./01–02`/coordinates/fake
      availability/telemetry; no mono-as-costume; no aforistic AI copy cadence; no dark
      graphite+orange/mint HUD skin, purple gradients, glass starter pack; no
      spotlight/magnetic/marquee/bento component collage; no grid+grain without world reason.
- [ ] **Three-tell rule clear:** if three or more AI-era tells appear together, the world is
      a costume → return to world-building, do not recolor.
- [ ] **Idea survives without the skin (style-neutral):** skeuomorphism, glass, dark HUD,
      editorial and every style are welcome when the idiom drives structure, affordances and
      states. No standard layout staged inside a notebook/device/frame with only decoration;
      no recognizable AI kit used as identity without a structural rule. **Working-screen
      test:** no prop or frame forces microtext, hidden controls or an unworkable 390px form;
      secondary views and states still exist.
- [ ] Logo-removal test passes: without the logo the page could only belong to this brand.
- [ ] No primitives-kit 3D; if WebGL is used, it is asset-first or shader-first and passes
      the poster + "Three.js demo?" tests.
- [ ] Browser surfaces (selection, caret, scrollbar, focus ring, underline) are themed from
      the palette; no emoji icons; real/sample-labelled content only.

**Fix if failed:** return to `references/world-building.md` and
build a new world/comp; changing accent colors or adding effects will not pass Gate 0.

## Gate 1 — Concept and specificity ("would this fit ten other brands?")

- [ ] Direction card exists and every section traces to the world + weird constraint.
- [ ] One-sentence thesis is specific enough that swapping the logo would break it.
- [ ] At least one **signature moment** a visitor could describe to a friend.
- [ ] The number of signature moments matches the boldness level; one focal motion at a time,
      everything else is disciplined support.
- [ ] **Journey (`boldness-and-scrollytelling`):** recorded frames show distinct states that turn into one another; no
      run of frames that is the same page moving up.
- [ ] No template skeleton: centered hero + gradient + feature cards + logo cloud is gone or
      transformed beyond recognition; sections vary in composition/rhythm.
- [ ] For operational apps (dashboards, portals, tools): **the operation is the composition**
      — controls, map/levels/lists are placed for real work at real sizes, not staged as a
      concept image; body text ≥ 15–16px, no microtext squeezed to fit a prop.
- [ ] No generic claims, fake proof, lorem ipsum, or "placeholder" presented as final.
- [ ] The content (headlines, labels, imagery) could only belong to this project.

**Fix if failed:** return to `references/world-building.md` and
the comp. Change the world/concept/layout/type/scroll system, not the gradient colors.

## Gate 2 — Visual craft

- [ ] Typography follows `references/typography.md`: ≤ 3 families, one signature type move,
      intentional line breaks on hero at 390px and 1440px, body measure ≤ 75ch.
- [ ] Palette follows `references/color-and-surface.md`: ≤ 1 accent family + states, tokens
      in use, contrast AA verified on real backgrounds.
- [ ] One material story (paper, glass, metal, night, clay, raw, editorial) across sections.
- [ ] Composition follows `references/composition-and-layout.md`: consistent margins/grid,
      varied section archetypes, clear focal point per fold, no card-box soup.
- [ ] No default blue/purple gradient, no rainbow gradient headings, no six identical cards,
      no generic icon grid, no clip-art/emoji UI.
- [ ] Imagery shares grade, crops, and art direction; no obvious stock cliché; formats sized
      and optimized.
- [ ] Micro-details present: hover/focus states, rules/labels/indexes, designed footer,
      designed empty/loading/error states where relevant.
- [ ] First viewport works at 1440×900 and 390×844 without horizontal scroll or clipped type.

## Gate 3 — UX and interaction

- [ ] Hero answers what / for whom / why within 3 seconds; primary CTA visible or clearly cued.
- [ ] Every flow has a visible affordance and progress/feedback; nothing important is hover-only.
- [ ] Bold interaction models include hint copy, numeric/DOM fallback, keyboard path, and
      mobile behavior (see `awwwards-ux` if available, else apply these minimums).
- [ ] Forms: visible labels, specific errors with recovery, success confirmation, no reliance
      on color alone; inputs ≥ 16px on mobile.
- [ ] Focus-visible styles on every interactive element; logical tab order; skip link; focus
      trapped and restored in modals/menus; escape closes overlays.
- [ ] Touch targets ≥ 24×24 CSS px minimum (44×44 recommended) with spacing.
- [ ] Empty/loading/error states written and designed.
- [ ] Navigation: current state clear, mobile menu usable by keyboard/SR, sticky nav does not
      block focus rings.

## Gate 4 — Motion and scroll

- [ ] Motion has a purpose per beat; **one authored moment per act**; not one identical
      fade-up entrance on every section; no animation on everything.
- [ ] **Scroll:** each mechanic earns its place; one signature moment, the rest supports it.
- [ ] Choreography uses shared tokens (durations/easings/stagger) and transitions are
      interruptible/reversible.
- [ ] Animates transform/opacity (clip-path/mask for reveals) — no layout-property animation.
- [ ] `prefers-reduced-motion: reduce` removes scrubbing/parallax/autoplay loops and keeps all
      content visible; page fully readable with JS disabled or motion script failed.
- [ ] Scroll effects don't hijack scrolling; pinned sections release correctly; anchor links
      and browser back/forward work; no horizontal overflow.
- [ ] Page load is not blocked by a long preloader (aim ≤ ~1.5s of intentional transition, with
      skip); LCP content appears early.
- [ ] Mobile scroll is native-feeling; heavy pins/horizontal acts disabled or simplified
      where they cause jank, with an intentional mobile equivalent.
- [ ] Verified by walking the **scroll sequence** (frame sequence/contact sheet or video),
      including reverse scroll, resize, transition seams, reduced motion and mobile — not
      only still screenshots.

## Gate 5 — WebGL / 3D / heavy media (if used)

- [ ] Canvas is `aria-hidden`; real headings, text, links, and CTAs exist in semantic DOM.
- [ ] Static poster / fallback shown before load, on WebGL failure, and for reduced motion.
- [ ] Render loop pauses when offscreen/hidden; DPR clamped (≤ 1.5–2); assets lazy-loaded and
      sized; budget respected (see `awwwards-webgl` if available).
- [ ] LCP does not depend on the canvas; no long main-thread block before first content.
- [ ] Error boundary + context-loss handling; no console errors; cleanup on route change.
- [ ] Mobile/low-power fallback is explicit and looks intentional, not broken.

## Gate 5b — Prompt-derived / heavy-motion pages (corpus omissions)

The 36-prompt corpus is strong on choreography and weak on the list below (0/36 have a real no-JS
fallback, 4/36 a QA hook, many leave autoplay or scroll scrubbing on under reduced motion). Any page
built from a library card, recipe or pasted build prompt must add all of these:

- [ ] **Complete reduced motion, not a token branch:** every autonomous loop stops (autoplay carousel,
  marquee, float, sparkle, typing, glitch, blinking); scrubbed film/video becomes a still chosen by
  scroll or a single poster; state changes are instant; content is never hidden behind motion.
- [ ] **No-JS / WebGL-blocked / decode-failure fallback:** readable content and a finished-looking
  poster or still; no blank hero, no invisible text waiting for JS classes.
- [ ] **Contrast measured over your own media:** white/ghost text over bright or moving frames needs a
  scrim, plate or measured ratio at the brightest frame; never trust placement alone.
- [ ] **Keyboard path for pointer/drag/custom-cursor controls:** pointer fields, drag dials, turntables,
  sauce painting and spill zones get buttons, sliders or keyboard handlers plus focus-visible styles.
- [ ] **Payload caps:** GLB ≤ 3–5 MB after decimation/meshopt (34 MB is the corpus counter-example);
  decoded-film frame caches state a frame/memory budget and a 720p phone variant; code-built geometry
  pauses offscreen and lowers DPR on phones.
- [ ] **Deterministic QA hook where motion exists:** `?still` or `?rec=1` + `window.__recTime` /
  `window.__render(t)` so audit captures are repeatable.
- [ ] **Real phone layout:** a 16:9 stage uniformly scaled down is not a mobile layout (Pokepal /
  small-screen corpus gap); recompose controls and content at 390px.

## Gate 6 — Performance and resilience

- [ ] Budgets declared (e.g. LCP < 2.5s on mid-tier mobile/4G, INP < 200ms, CLS < 0.1; JS
      bundle kept lean; heavy motion/3D code-split).
- [ ] Hero image/video: modern format (AVIF/WebP), responsive `sizes`, explicit dimensions,
      `fetchpriority="high"` on the LCP image only; below-fold media lazy-loaded with
      placeholders.
- [ ] Fonts: subset, 2–4 files, `font-display`, preload display face only, fallback metrics to
      prevent layout shift.
- [ ] No layout thrash or `setState` per frame; scroll listeners passive; GSAP/observers/
      listeners cleaned up on unmount.
- [ ] Third-party scripts justified; no unused heavy dependencies; bundle check done when
      tooling is available.
- [ ] Works on slow network with images blocked: content and hierarchy still legible.
- [ ] Error boundaries and meaningful fallback UI; no blank screens if a chunk fails.

## Gate 7 — Accessibility (WCAG 2.2 AA baseline)

- [ ] **Browser surfaces themed:** `::selection`, caret-color, scrollbar, focus-visible ring,
      underline offset, placeholder and disabled states derive from the palette; no default
      browser surfaces left untouched where the world sets a visual tone.
- [ ] Semantic landmarks (`header`, `nav`, `main`, `footer`), one H1, logical heading order.
- [ ] Keyboard-only run-through passes for every interactive element and flow.
- [ ] Screen-reader names for icon buttons, custom controls, form fields, canvas fallbacks,
      and dynamic status messages (`aria-live` where needed).
- [ ] Contrast 4.5:1 text / 3:1 large & UI; focus appearance visible and not obscured.
- [ ] **Axe `color-contrast` over canvas, imagery, gradients or overlays is `incomplete`, not
      passed:** never report "axe 0 violations" without inspecting the `incomplete` /
      `color-contrast` nodes and resolving each by a measured ratio or a scrim/opaque plate
      (sample pixels or compute the ratio over the busiest frame, worst case).
- [ ] Pause/stop/hide for any auto-playing motion > 5s; `prefers-reduced-motion` honored.
- [ ] Pointer gestures have single-pointer/keyboard alternatives; drag has fallback; target
      size ≥ 24px; consistent help; accessible authentication if login exists.
- [ ] `prefers-contrast` / forced-colors not broken (optional but check with emulation when
      possible).

## Gate 8 — Responsive and mobile

- [ ] Tested at 360, 390, 430, 768, 1024, 1280, 1440, 1920; zero horizontal scroll.
- [ ] Mobile is recomposed: hierarchy preserved, display type doesn't crush layout, hover-only
      content has tap/visible equivalents, sticky/pinned sections degrade gracefully.
- [ ] Navigation and CTAs reachable one-handed; menus don't trap scroll; `dvh/svh` used for
      full-height sections with `vh` fallback.
- [ ] Landscape phone and tablet checked for menu, modal, and canvas sizing.

## Gate 9 — Handoff and integrity

- [ ] Code runs: install/dev/build pass (when environment allows), no console errors/warnings
      introduced, no dead imports/files.
- [ ] Components and tokens are coherent; no orphan one-off styles duplicating existing tokens.
- [ ] Real content or clearly labeled placeholders in a content file; no TODOs in shipped
      surfaces; alt text, title/meta/OG present.
- [ ] Licenses respected: fonts, images, 3D models, libraries, registry components.
- [ ] Handoff records accessibility evidence: axe violations **and** `incomplete` counts, plus
      manual/measured contrast for text over canvas, imagery, gradients and overlays (ratios or
      scrim/plate, frame checked). No bare "axe 0" claim.
- [ ] Summary states: what was built, how to run it, known limits, and what remains (e.g.
      real assets to swap).

## Scoring the gates

If you must report status, use: **PASS** (all boxes verified), **PASS WITH NOTES** (minor
caveats stated), **FAIL** (blocker named with fix). Never claim a gate passed without having
looked at the actual rendered page or code. When a full browser is unavailable, state what
was inferred vs verified.
