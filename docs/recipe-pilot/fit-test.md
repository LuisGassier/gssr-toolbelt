# Fit test — 22 prompts against the recipe schema

Date: 2026-12-19. Schema v1.1 (the three pilot recipes + the Brewnight/Gym amendments) was tried on every
other prompt in `ms-prompt-*`. The last four (consentinel, flowpath, norva, vortx) were added to the folder
after the schema changes below were derived from the first thirteen, so they are a blind test of v2.

**Read depth matters.** "full" = read line by line. "key" = intro, headings and the mechanics sections.
"skim" = intro, headings and targeted search only. A `skim` verdict is provisional.

Verdicts under **v1.1**: `FITS` unchanged · `+PARAM` one field or enum extended · `BREAKS` needs a structural change.

| Prompt | Words | Read | Family | Carrier | Driver | v1.1 | What it needed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| emberbun | 4000 | full | timeline | decoded film | scroll | FITS | (designed on it) |
| kicklab | 3573 | full | set | stacked cutouts | wheel-step | FITS | (designed on it) |
| vasari | 3189 | full | set | sprite arc 3D | drag-spring | FITS | (designed on it) |
| brewnight | 3392 | skim | set | plates + entrance clips | autoplay, wheel | FITS | clip-on-entry (v1.1) |
| Gym-Flythrough | 2130 | skim | timeline | decoded film | scroll | FITS | reel-time stage, film-space anchors (v1.1) |
| knitwear | 2739 | skim | timeline | decoded film | scroll | FITS | a conventional shop section after the film |
| blendy | 3900 | skim | set | cutout sheets with depth | slider | FITS | — |
| mint-tin | 3793 | skim | set | layered stills + GSAP bursts | carousel | FITS | colour flood (module) |
| Feltling | 720 | key | timeline | `<video>` seek | mouse-x delta | +PARAM | driver `mouse-scrub` |
| alpine-tower-ride | 4027 | skim | timeline | stills + flight clips | scroll → 10 s timeline | +PARAM | `time_map` alternates still-crossfade and clip-scrub |
| coconut-water | 2893 | skim | timeline | decoded film, 2 sets | scroll | +PARAM | `media.variants`: portrait set chosen by viewport |
| prompt (prmpt) | 1635 | skim | timeline | looping video + DOM panels | scroll triggers | +PARAM | carrier `dom-panels`, per-element ranges |
| norva (blind) | 1070 | key | timeline | `<video>` seek, keyframe every 8 | scroll | +PARAM | `media.variants` (720p ≤ 900 px), poster |
| matcha-latte (Kumo) | 3568 | full | timeline | **pinned 3D model** | scroll (+ drag, arrows) | BREAKS | carrier; **secondary state** (spin); anchors, not a clip map |
| stride | 6742 | key | set + timeline | pinned 3D bars | carousel + scroll | BREAKS | **two state variables**; anchors read from **DOM rects**; several acts |
| saltline | 3847 | skim | timeline → gallery | decoded film → pinned 3D gallery | scroll | BREAKS | **acts**: each with its own carrier |
| frostgate | 3302 | key | timeline | 13 layered cutouts | scroll | BREAKS | `time_map` is **keyframes per layer** (monotone cubic spline), not a clip map |
| bakery-tour | 4168 | key | timeline (walk) | WebGL shader over photos + walk clips | wheel / W-S / click | BREAKS | **secondary states** (5 switches, look angle, mode); carrier `shader-composite`; driver `walk` |
| pinkrider | 1409 | key | **field** | two images + canvas mask | pointer trail | BREAKS | a state that is a *field* built from pointer history |
| consentinel (blind) | 2900 | skim | **static** | looping video plate | — | BREAKS | no state variable at all; value is layout numbers |
| flowpath (blind) | 595 | skim | **static** | looping video | hover menus | BREAKS | same |
| vortx (blind) | 863 | skim | **static** | looping video | — | BREAKS | same |

**Tally (22):** FITS 8 · +PARAM 5 · BREAKS 9. The stop rule I set ("three in a row fit unchanged") was **not met**.

## What the misses say

1. **My first sample was biased to the heavy end.** The pilot recipes came from 3–4 k word prompts. Three of the four blind prompts
   are 0.6–2.9 k words with **no state at all**: a looping video, a nav with hover menus, an entrance stagger. v1 had no place for them.
   Size is a usable tier signal: ≤ 1.7 k words → mostly `static` or a single trick; 2–4 k → one mechanism; ≥ 4 k → composed (acts, secondary state).
2. **A new family is needed for `static`, and probably `field`.** `field` has n = 1 (pinkrider): treat as unproven.
3. **The bakery tour did not need a new family.** I predicted a third family (`scene`). Reading the movement section shows the
   walk is one number from 0 to 6 with whole-number stops, i.e. a timeline whose driver integrates velocity and snaps to stops.
   What was new is the **secondary state** (switch weights, look angle, mode) and the carrier. My prediction was half right.
4. **Single state variable is the biggest structural flaw.** Kumo (scroll + spin), Stride (flavour + scroll) and Bakery (position +
   switches + look) all carry two or more. v2 makes `state` a primary plus a list of secondaries.
5. **Anchors come in three kinds:** fractions of the screen (Kumo), fractions of the film frame (Ember, Gym), and **live DOM rectangles**
   (Stride: the bar lerps between hero arc, the `#inBar` rect and its own card's rect).
6. **Corrections to earlier statements in `README.md`:** `acceptance` appears in 10 of 22 prompts (not 1 of 3); no prompt mentions a
   no-JS page (0 of 22, by search for `noscript` and equivalents); 12 of 22 mention a poster, fallback or "still shown until decoded";
   an expo-out-like cubic-bezier appears in 14 of the 18 prompts that use any cubic-bezier (the exact `.22,1,.36,1` in only 4);
   138 of 140 CDN references are one account.

## Second round: six prompts added later, tried against schema v2 (blind)

Same read depths and verdict scale. Verdicts are against **v2** (`schema-v2.md`), whose changes were derived from the 22 above.

| Prompt | Words | Read | Family | Carrier | Driver | v2 | What it needed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| iris | 632 | skim | static | looping video (an orb) | — | FITS | — |
| Lauberhorn | 1004 | key | static | still plate + seamless looping drone video | — | FITS | media lesson only: video rendered from the plate, mirror-padded, laid at 111.11% width so its middle sits on the plate |
| haven | 1651 | key | static | looping video + widgets | drag, hover, click | +PARAM | `state.primary` may be **null**; secondaries: thermostat dial, brightness slider that dims the room behind the glass, pointer tilt |
| chainmind | 2092 | key | timeline | pinned model **built in code** (three.js) | scroll | +PARAM | anchors can target the **camera**, not the object; `media.kind: model` may be `code-built` |
| viva | 2256 | key | timeline | 8 layered image pieces rendered in WebGL2 | time intro + scroll | +PARAM | `carrier.render: dom \| canvas2d \| webgl` (Frostgate does the same carrier in DOM) |
| rime | 3028 | key | set (front / back) | pinned model in a **panel** | drag, wheel, arrows, thumbnails, inertia, auto-spin | +PARAM | `carrier.placement: fullscreen-fixed \| panel`; `qa_hook` (`?still`); a third fly-to-cart |

**Round-two tally (6):** FITS 2 · +PARAM 4 · BREAKS 0. All four additions are additive fields; none changes the structure. Counting both
rounds, v2 has now been wrong structurally on 0 of 6 unseen prompts, after v1.1 was wrong on 9 of 22. Still a small sample from one
author's pipeline, and four of the six verdicts rest on a key-sections read, not a full one.

**What the new six add to the picture**

- The state-less tier is bigger than it looked: with iris, Lauberhorn, flowpath and vortx, four of 28 prompts have no scroll, wheel, drag or
  pointer words at all, and haven and consentinel add only widget-level state. That is a fifth of the corpus.
- `chainmind` builds its robot **in code** (three.js primitives, no GLB). A robot is hard-surface, so code is the right route (organic subjects now take the Blender route, `awwwards-3d`; no
  image-to-3D service either) and it produced a prompt of 2 k words: the cheapest "real 3D" in the folder.
- Two prompts ship a **QA hook** in the page itself (KV freight `?rec=1` with `window.__recTime`, rime `?still`). The spec should say so.
- fly-to-cart now appears in 3 prompts (brewnight, stride, rime) plus kicklab's add-to-bag, so it is the most repeated *signature*.

## Corpus-wide counts, 28 prompts (search over all)

| Item | Prompts |
| --- | --- |
| frame-by-frame decode of an MP4 (mp4box / VideoDecoder) | 6 |
| a design-frame unit (`--u` or `N·u`) | 16 |
| a reduced-motion section | 23 |
| an acceptance checklist | 14 |
| transparent sheet cropped with CSS | 11 |
| three.js / WebGL | 6 |
| a looping video background | 21 |
| a `noscript` / no-JS page | 0 |
| a QA hook in the page (`?rec`, `?still`) | 2 |
