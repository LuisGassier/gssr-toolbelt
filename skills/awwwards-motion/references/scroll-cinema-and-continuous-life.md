# Scroll Cinema, Rotary Choreography and Continuous Life (v1.2)

## Contents

- 1. Pick one heavy mechanic
- 2. Mapping scroll to film
- 3. Frame-sequence runtime (DOM side)
- 4. Rotary scroll choreography
- 5. Continuous life — the dynamic-life map
- 6. Verification — record the film, test the seams

A showcase page must feel alive **between** the hero and the footer. This file adds the v1.2
recipes: how to make scroll feel like film (frame sequences, real-time camera rails, rotary
carousels), how to keep every act dynamic without making noise, and how to verify it with frame
evidence. Pair with `scroll-composition-and-handoffs.md` (mechanics/handoffs) and
`awwwards-webgl/references/dynamic-3d-systems-and-pipelines.md` (rendering/capture).

## 1. Pick one heavy mechanic

Do not stack every technique. Choose **one** cinematic carrier per page and lighter companions:

| Carrier | Feels like | Best for | Main cost | Companion mechanics |
| --- | --- | --- | --- | --- |
| **Pre-rendered frame sequence** (canvas scrub) | Precise film scrubbed by scroll | Product/origin story, method narrative, journey through a world | 1.5–2.5 MB frames + decode; must lazy-load | Pinned section + phase cards; rotary/drag section elsewhere |
| **Real-time camera rail** | You fly through a continuous space | Single-world sites where chapters are camera moves | JS + textures/GLB + GPU; needs poster/fallback | DOM chapter cards, pinned/damped section, cursor/touch orbit |
| **Rotary/space carousel driven by scroll** | A physical turntable / wheel of stations | Services/capabilities, modules, collections | Moderate; one canvas or CSS 3D | Tabs jump to scroll progress; DOM detail cards; idle gears |
| **Decoded generated film** (every frame decoded once, canvas scrub) | A product that pours, explodes and flies, scrubbed both ways | One hero object across 3–4 beats; user has an image-to-video tool | ~10 MB frame blobs + WebCodecs; heavy on phones | Fixed nav, DOM labels over the film, holds for reading; see `decoded-film-scroll-story.md` |
| **Scrubbed short video** | Cheap photographic motion | Texture-heavy real footage | Encode + seek reliability; use keyframe-sparse all-intra | Canvas frame-cache fallback or poster if seek stutters |
| **Depth-parallax / layered pop-up** | Diorama depth without WebGL | Low-budget editorial/campaign | Low; DOM/CSS/images | Pointer tilt, reveals, scroll pans |

Budget rule: **one heavy mechanic, two or three light ones.** If two acts both need full-screen
WebGL + texture loads, share the world/textures or turn one into a captured film.

## 2. Mapping scroll to film

- **Honest scroll:** page is normal DOM; no fake scrollbars or wheel interception. Lenis (if
  used) drives native scroll; ScrollTrigger / rAF read progress.
- **Section progress:** `p = clamp(-rect.top / (rect.height - innerHeight), 0, 1)`. Damping:
  `shown += (target - shown) * k`, `k = 0.08–0.14` (0.09 for Lenis hover; 0.12–0.15 for canvas
  frame index). Snap when `|Δ| < 0.001`.
- **Two timelines:** DOM chapter timeline (title cards, active tabs, counters, fade/translate)
  and scene timeline (camera spline `t`, rotary angle, object states). Map both from the same
  section progress; keep DOM text in normal flow/absolute panels beside the stage, not rendered
  into the film.
- **Thresholds that feel authored:** 4 phases over ~3.5–4 screens (`floor(p*4)`), with handoff
  copy at each change; avoid switching on every wheel tick. For rotary station panels use
  `round(p*(n-1))` so each station gets an equal range; tabs/arrows call
  `lenis.scrollTo(sectionTop + share*(height - vh))` so 3D wheel, counter, ruler and card stay
  in sync.
- **Anchors land on the unpinned start.** Keep section top = sticky start; give headings enough
  top padding for the fixed masthead on entry, or offset non-pinned anchors. Verify by clicking
  every nav item, not by reading code.

## 3. Frame-sequence runtime (DOM side)

1. Reserve a sticky 100svh stage inside a 340–400svh section; put a static poster `<img>` in
   normal HTML behind the canvas (so no-JS/reduced/failed frames still look designed).
2. Lazy-load frame images only when the section is within ~1–1.5 viewport heights (or after
   first interaction/idle); load frame 0 eagerly-ish, then batches of 3–4.
3. Draw to canvas with DPR cap 1.5; object-cover math; skip paints unless the rounded frame
   index or CSS size changed. Pause/ignore when offscreen.
4. DOM phase cards: all text lives in semantic `<article>` elements. On desktop motion they can
   share a grid cell and crossfade; on mobile/reduced/no-JS **all must be visible stacked**.
   Never rely on opacity/visibility for essential content without a no-JS fallback.
5. Test: scroll fast through the section in both directions; check frames are never blank, the
   canvas doesn't stretch, phase copy doesn't flicker, and turning JS/reduced motion off still
   shows poster + every card.

## 4. Rotary scroll choreography

- Desktop: a sticky section of `~360–400svh`; a WebGL carousel (or CSS 3D ring) rotates by
  `-p*(n-1)*(π/n*2)` (e.g. 4 stations → 270°). Focus the active station via scale/position
  (active 1.05, others ~0.82–0.9 + perspective); dim others by placement, not blur.
- DOM: a paper/panel card perpendicular to the scene (not glass over busy 3D); tabs + prev/next
  buttons update state and scroll progress; `aria-live` announces the active station on
  explicit navigation only. Keep the station counter and progress ruler in a legible labelled
  chip if the 3D scene overlaps the corner.
- Mobile/non-motion: drop the pin/3D; use a native horizontal snap rail of tactile station
  cards (or stacked cards under reduced motion), with tabs scrolling the rail to the selected
  card. Do not download the 3D scene on phones for a pin the phone will not use.
- Interaction friction: pointer tilt on the scene is subtle; drag-to-turn is optional; scroll
  is always the primary input. Never trap wheel events inside the stage.

## 5. Continuous life — the dynamic-life map

Write a table in `design.md` for **every act** (not only hero): what moves at idle, what scroll
changes, what pointer/touch changes, what click/keyboard does, and the fallback. Reject rows
that read "none" unless the act is intentionally a quiet paper interval.

Life hierarchy:

1. **Ambient:** slow continuous rotation/floating/halftone drift; 4–12 s periods; 2–8 px or
   0.5–3° ranges. Must not distract while reading body copy.
2. **Scroll-linked:** camera push, rotary index, film frame, card stack; damped, reversible.
3. **Pointer-linked:** parallax tilt (≤ 0.1 rad or ~14° CSS), magnetic labels only when
   content-derived; fine-pointer only, disabled for reduced motion.
4. **Intentional:** tab changes, stamps, receipt, crank-to-top, disclosures. Few, labelled,
   keyboard accessible.

At least **one ambient/scroll layer per heavy act** and **one interactive object in chrome**
(desktop) makes the page feel like a living world; endless random motion reads as a demo.
Make sure ambient loops pause when the tab is hidden and respect `prefers-reduced-motion`.

## 6. Verification — record the film, test the seams

- Capture 5–7 frames through hero zoom, 4 rotary stations, 4 film phases (with frames loaded),
  archive drawers, form error/success, footer/credits; assemble a contact sheet. Look for:
  blank/duplicate frames, UI over bright 3D, cut-off cards, stale counters, missing handoff.
- Test a **real user scroll path** with clicks (nav tabs), not only direct script jumps:
  native scroll + Lenis + ScrollTrigger can desync when tests set `scrollTo` mid-animation;
  verify state after each nav click has settled (or wait ≥2 s).
- Reverse scroll: wheel and rotary return cleanly, canvas frames rewind, phase cards reverse.
- Resize mid-pin: 1440→1024→768→390; fonts/images refresh; pin distance and tab mapping update.
- Reduced motion / no-JS / blocked WebGL / Save-Data: poster + stacked cards + every link and
  form working; no Three.js or frame requests on mobile/reduced.
- Axe at rest and mid-act; check transient offscreen horizontal elements don't create false
  contrast results by giving them solid paper backgrounds, and re-run scroll sweeps.

**Anti-patterns:** vertical sticky with a static backdrop; identical reveal on every section;
5-second intro that blocks content; auto-rotating carousel unrelated to scroll; film frames
with copy baked in; heavy WebGL still initialising on mobile; no visible active state after
scroll-driven tab changes; hiding all content behind opacity until JS.
