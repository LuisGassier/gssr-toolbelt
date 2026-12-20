# All 36 ms-prompts — comparison and recommendations

Date: 2026-12-19. Scope: every `ms-prompt*.md` file in
`skills/awwwards-taste/references/library/` (36 files, 101,669 words, median 2,813,
range 595–7,231). Every prompt was read in full, in six batches, and compared on:
tier, family/carrier/driver, assets and production burden, stack, responsive,
reduced motion, acceptance, QA hook, no-JS, accessibility, fit to recipe schema
v2.1, duplication with other prompts and with the current library, and prompt
quality/risks.

This file is the evidence base for deciding what to distill next. It does not
change any skill. Where it disagrees with `fit-test.md`, this file is newer.

## 1. At a glance

| Measure | Count |
| --- | --- |
| Prompts | 36 |
| Words | 101,669 (median 2,813) |
| Tier: static | 6 (Lauberhorn, consentinel, flowpath, iris, vortx, kindred\*) |
| Tier: interactive | 16 |
| Tier: composed | 14 |
| Schema v2.1 FITS as-is | 30 / 36 |
| Schema v2.1 `+PARAM` (additive only) | 6 / 36 |
| Schema v2.1 BREAKS | 0 / 36 |
| Existing recipes (`docs/recipe-pilot`) | 8: ember-bun, kicklab, vasari, matcha-latte, stride, saltline, frostgate, bakery-tour |
| Existing library cards in `INDEX.md` | 3 motionsites cards: ember-bun, kumo-cup (matcha-latte), kv-freight (no prompt in this folder) |
| Code-built with no external image/video/GLB | 2: chainmind, medusa |
| Mentions reduced motion | 28 / 36 (several incomplete in behaviour) |
| Explicit acceptance section | 16 / 36 |
| QA hook (`?rec`, `?still`, `__render`) | 4 / 36: norva, rime, haven, kindred |
| Real no-JS fallback | 0 / 36 (consentinel only protects the entrance) |

\* Kindred is a visitor-independent, time-driven canvas field: no input state,
but a living `field` carrier rather than a still.

## 2. Master comparison

Abbreviations: **burden** = asset production + build effort (low / med / high).
**v2.1** = fit to `docs/recipe-pilot/schema-v2.md`.

| # | Prompt | Brand / premise | Tier | Family · carrier · placement | Drivers | Burden | v2.1 | Recipe / card | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Abyssal-Ink-Reveal | ABYSSAL deep-sea hero; gooey ink trail reveals hidden copy | interactive | field · shader-composite (WebGL2 metaball over DOM) · fullscreen | pointer-paint, autoplay intro | high | FITS | — | Card + field recipe |
| 2 | Coffee-Spiral | OAT & EMBER roastery; splash → chroma-keyed scroll film → circle reveal → GLB bag ring | composed | timeline+set+intro · shader-composite (chroma-key film) + pinned-model (GLB ring) · fullscreen | scroll, autoplay, drag-spring, click, keys | high | FITS | — | Card + composed recipe; harvest modules |
| 3 | Feltling | Mainframe(R) A.R.I.A agency hero (filename mismatches content) | interactive | timeline/field · video-seek · dom · fullscreen | mouse-scrub, autoplay | low | FITS (sparse) | — | Components/craft only; fix or drop file |
| 4 | Gym-Flythrough | Copperline Gym 3D fly-through | interactive | timeline · decoded-film · canvas2d · fullscreen | scroll (+hover/click) | med–high | FITS | — | Card + recipe candidate |
| 5 | Lauberhorn | Lauberhorn Ridge trail dashboard over looping drone plate | static | static · looping-video · dom · fullscreen | autoplay, hover, click | med | FITS | — | Craft/components; optional static card |
| 6 | Moomoo | MOO-MOO oat milk; code-built carton + 640vw CSS ring story | composed | set+timeline+intro · pinned-model (code-built) + dom-panels · webgl+dom | scroll, click, autoplay, pointer | med–high | FITS | — | Card + recipe candidate; strip "1:1 port" claim |
| 7 | Ostara | Cave Ostara 3-section cheese site; chroma-keyed clips play on entry | interactive | set · shader-composite (chroma key) + looping-video · webgl+dom · fullscreen | wheel-step, keys, click, swipe | med | FITS | — | Card + recipe (wheel-step + chroma key) |
| 8 | Skytear | Halden CRM; cursor tears sky paper to reveal painting | composed | field (+tabs) · shader-composite · webgl · inline | pointer-paint, autoplay, scroll | low–med | FITS | — | Card + field recipe |
| 9 | alpine-tower-ride | Halden Peaks elevator ride; 5 clips + 7 still layers + instruments | composed | timeline · decoded-film + layered stills · canvas2d+dom · fullscreen | scroll | high | **+PARAM** hybrid time_map | — | Card + recipe candidate |
| 10 | bakery-tour | Maison Levain walkable bakery dollhouse | composed | timeline · shader-composite + decoded-film · webgl · fullscreen | walk, wheel-step, drag-spring, click, keys | high | FITS | recipe `bakery-tour` | Existing canonical; add card |
| 11 | blendy | Blendy smoothie 4-flavour cutout slider | interactive | set · stacked-cutouts · dom · fullscreen | autoplay, click, keys, swipe | low–med | FITS | — | Components/craft; duplicate slider family |
| 12 | brewnight | Nocturne cold brew 3-slide hero with entrance clips + fly-to-cart | composed | set · plates-with-entrance-clips · dom · fullscreen | autoplay, wheel-step, keys, swipe, click | high | FITS | — | Card + recipe (unique carrier) |
| 13 | chainmind | NOVA AGENT light 3D robot landing | composed | timeline · pinned-model (code-built) · webgl · fullscreen | scroll, pointer, autoplay, click | med–high (no assets) | FITS | — | Card + recipe (zero-export 3D) |
| 14 | coconut-water | KOKO coconut water scroll film with landscape/portrait sets | interactive | timeline · decoded-film · canvas2d · fullscreen | scroll (+click) | high | FITS | — | Variant of ember-bun; record `media.variants` |
| 15 | consentinel | ConSentinel security hero; looping plate + WAAPI entrance | static | static · looping-video · dom · fullscreen | autoplay, hover, click | low–med | FITS | — | Craft/components (design-unit, WAAPI); partial text |
| 16 | emberbun | Ember & Bun burger scroll film + land on line-up still | interactive | timeline · decoded-film · canvas2d · fullscreen | scroll, click, autoplay intro | high | FITS | recipe `ember-bun` + card `site-motionsites-ember-bun` | Canonical; no new work |
| 17 | flowpath | flowpath SaaS hero; looping video + liquid-glass nav | static | static · looping-video · dom · fullscreen | autoplay, hover, click | low | FITS (sparse) | — | Craft/components only (generic) |
| 18 | frostgate | Frostgate Kitchen 13-layer scroll dive | interactive | timeline · layered-cutouts · dom · fullscreen | scroll | high | FITS | recipe `frostgate` | Add library card to INDEX |
| 19 | haven | HAVEN spatial smart-home dashboard over room loop | composed (widgets) | set · dom-panels + looping-video · dom · fullscreen | click, drag, hover, autoplay | med | **+PARAM** `controls[]` | — | Card + recipe candidate (app/workbench gap) |
| 20 | iris | Glass Iris AI-chat dashboard; orb loop | static | static · looping-video · dom · inline | autoplay | low–med | FITS | — | Craft/components only |
| 21 | kicklab | Aero Drift 12-colourway sneaker selector | interactive | set · stacked-cutouts · dom · fullscreen | wheel-step, click, keys, swipe, autoplay | high | FITS | recipe `kicklab` | Add library card to INDEX |
| 22 | kindred | Kindred dot-matrix hands hero; 20 s pose-dissolve loop | static/ambient | field · canvas-field · canvas2d · panel | autoplay | med | **+PARAM** `carrier: canvas-field`, `field.source: image-luminance` | — | Card + field recipe; add a11y/reduced |
| 23 | knitwear | Ravel knitwear scroll film with rVFC capture + shop thread | interactive | timeline · decoded-film · canvas2d · fullscreen | scroll | high | FITS | — | Card + recipe (decode + mobile sky trick) |
| 24 | matcha-latte | Kumo matcha latte; fixed GLB cup glides between 4 poses | composed | timeline · pinned-model · webgl · fullscreen | scroll, drag-spring, click, autoplay | high | FITS | recipe `matcha-latte` + card `site-motionsites-kumo-cup` | Canonical; no duplicate |
| 25 | mint-tin | Cluley mint tin 5-flavour GSAP burst/flood hero | interactive | set · stacked-cutouts · dom · fullscreen | click, keys, wheel-step, swipe, hover | high | FITS | — | Craft/components; optional recipe |
| 26 | norva | NORVA night-city staffing hero; scroll-seeked city clip | composed/interactive | timeline · video-seek · dom · fullscreen | scroll | low–med | FITS | — | Card + recipe (canonical video-seek) |
| 27 | pinkrider | Pink Rider SS27 portfolio; pointer brush erases front cutout | interactive | field · layered-cutouts + pointer mask · canvas2d · panel | pointer-paint, autoplay wander | low–med | FITS | — | Card + small field recipe |
| 28 | prompt | prmpt fashion archive; dual-video cursor scrub + scatter gallery | composed | timeline · video-scrub + dom-panels · dom · fullscreen | scroll, mouse-scrub | high | **+PARAM** per-act/secondary driver | — | Card for dead-zone dual-video scrub; not recipe |
| 29 | rime | N07 store dashboard; GLB parka turntable + snapshot fly-to-bag | interactive | set · pinned-model · webgl · panel | drag-spring, wheel-step, autoplay, click, hover | high (34 MB GLB) | **+PARAM** model meta + physics state | — | Card (turntable/snapshot); recipe only with payload cap |
| 30 | saltline | Saltline Cliff House; film scrub + gallery/process/band | composed | timeline · decoded-film + dom-panels · canvas2d+dom · fullscreen | scroll | high | FITS | recipe `saltline` | Add library card to INDEX |
| 31 | stride | Stride protein bar; arc carousel + travelling GLB bar | composed | set+timeline+static · sprite-arc-3d + pinned-model traveller · webgl+dom | drag-spring, click, keys, autoplay, scroll, hover | high | FITS | recipe `stride` | Add library card to INDEX |
| 32 | vasari | Leon Vasari curved VHS archive; DOM arc + ink-blot detail sheet | interactive | set · sprite-arc-3d · dom · fullscreen | drag-spring, wheel-step, click, keys, hover | med | FITS | recipe `vasari` | Add library card to INDEX |
| 33 | viva | Noche Viva Havana; split facade intro + day/night shader tilt | composed | timeline+intro · layered-cutouts/shader composite · webgl · fullscreen | autoplay intro, scroll | med | **+PARAM** `time_map.lut_30fps`, `acts[].fallbacks` | — | Card + recipe candidate |
| 34 | vortx | VortxLab immersive landing; looping video + cut buttons | static | static · looping-video · dom · fullscreen | autoplay, hover | low | FITS nominal | — | Craft/components only (generic) |
| 35 | medusa | Medusa JF-4 procedural robot jellyfish + instrument HUD tour | composed | timeline · pinned-model (code-built) · webgl · fullscreen | autoplay, drag-spring, click, keys, mouse-scrub | high effort / no assets | FITS | — | Card + recipe candidate (single playhead + HUD) |
| 36 | pokepal | Poke Pal bowl builder; glove cursor, drag-drop, painted sauce | composed | set+field · layered-cutouts + canvas2d · dom · fullscreen | click, drag, hover, pointer-paint, keys | med–high | FITS | — | Card + recipe (flow gap) |

## 3. What the comparison shows

### 3.1 Six clusters, not 36 unique things

Reading all of them at once makes the duplication obvious. Most prompts belong
to one of six families; a card/recipe per prompt would flood the library with
the same mechanism under different skins.

1. **Decoded / scrubbed film scroll (8 prompts).** emberbun, coconut-water,
   Gym-Flythrough, knitwear, alpine-tower-ride, saltline, bakery-tour, plus
   Coffee-Spiral's chroma-keyed variant. Shared code pattern in six of them:
   mp4box.js in a Worker → `VideoDecoder` → JPEG blobs at 25 fps → ImageBitmap
   LRU → sub-frame blend on canvas. Variants worth recording as lessons:
   dual landscape/portrait clip sets (coconut-water, norva), hidden off-screen
   playback + rVFC capture instead of WebCodecs (knitwear), correlated stills
   underneath the canvas (alpine, knitwear, saltline), Hermite slow-on-copy
   mapping (knitwear), hybrid clip+layered-still timeline (alpine). Already
   represented by 3 recipes + 1 card + `decoded-film-scroll-story.md`; do not
   write a recipe per prompt.

2. **Product set / selector (9 prompts).** kicklab, blendy, mint-tin,
   brewnight, Ostara, matcha-latte, Moomoo, Coffee-Spiral, stride. Three shared
   recipes/cards (kicklab, matcha, stride) plus two distinct carriers not yet in
   the library: `plates-with-entrance-clips` (brewnight) and the chroma-keyed
   stepped deck (Ostara). Blendy duplicates brewnight/kicklab's control model.
   Mint-tin's value is transition craft (GSAP burst, colour flood, letter hover,
   add-to-tin flight), not a new carrier.

3. **Static looping-video + glass chrome (6 prompts).** consentinel, flowpath,
   vortx, iris, haven (plus Lauberhorn as ambient loop). Almost no mechanism
   value; their worth is reusable craft: design-unit scaling and optical width
   (`consentinel`), WAAPI entrance tables, liquid-glass gradient borders
   (`flowpath`), masked orb video (`iris`), glass widget dashboards
   (`Lauberhorn`/`haven`). Feed `awwwards-components` and `craft-floor`; do not
   give cards to flowpath/vortx/iris.

4. **Pointer field / mask reveal (5 prompts).** Abyssal (metaball ink +
   hidden copy layer), Skytear (signed hole field with torn paper edge),
   Kindred (luminance-sampled dot matrix with seeded pose dissolve), pinkrider
   (torn-brush two-layer mask), pokepal as a secondary pointer-paint canvas
   (sauce strokes). This family used to be n=1 in the schema; it is now the
   clearest new mechanism group and deserves first-class schema support,
   cards, and recipes.

5. **Code-built / procedural 3D (3–7 prompts).** chainmind (primitives robot,
   no assets), medusa (procedural jellyfish + derived HUD, no assets), Moomoo
   (code-built carton; external illustration sheets), plus GLB-based rime,
   matcha-latte, stride, Coffee-Spiral. Only chainmind and medusa need zero
   generated media — the cheapest, most reproducible end of the corpus.

6. **Craft/showcase without heavy film (pinkrider, vasari, kicklab, mint-tin,
   kindred, chainmind, medusa, pokepal).** png sheets, DOM/CSS 3D, canvas2d or
   three.js code. Good candidates when media production is the bottleneck.

### 3.2 Drivers and repeated algorithms

- **Wheel-step state machine** is literally the same algorithm in kicklab,
  brewnight and Ostara: 180 ms gap reset, re-arm at `<.97·prev`, impulse at
  `avg(last 4)×1.35+2`, 1100–1200 ms cooldown, 40 px swipe, one-deep queue.
  One documented module, three uses.
- **Fly-to-cart/flight** appears in 5 prompts (kicklab, brewnight, rime,
  mint-tin, stride) with nearly the same quadratic arc + badge pop + subtotal
  count-up. One component recipe, not five.
- **Scroll→time mapping** repeats: piecewise knots/tables, monotone cubic
  Hermite (frostgate, knitwear), exponential smoothing (`s += (goal−s)(1−e^(−dt/τ))`
  in many), Elastic/Back overshoot for product swaps, `cubic-bezier` expo-out
  for UI enters.
- **`prefers-reduced-motion`** appears in 28/36 but is often incomplete:
  Blendy keeps autoplaying flavours; alpine and Gym keep decoding/scrubbing;
  Abyssal removes its only interaction and leaves a poster; Skytear does not
  stop tabs/marquee. Only brewnight, frostgate, bakery-tour, norva and
  knitwear have branches close to complete.
- **Hooks for QA** are rare: `?rec=1` + `window.__recTime` (norva), `?still`
  (rime), `?rec` cursor+clock (haven), `window.__render(t)` (kindred).

### 3.3 Media and production reality

- 34 of 36 prompts depend on external generated media (Higgsfield/CloudFront
  images, clips, GLBs) or commercial font CDNs. Across the corpus the files
  reference 113 URLs on one CloudFront host, 88 on `images.higgs.ai`, 7 on a
  second CloudFront, 29 Google Fonts, 16 jsDelivr and 11 unpkg.
- Only **chainmind** and **medusa** are entirely code-built (fonts/three.js
  aside). Moomoo builds its carton in code but still needs 5 illustration
  sheets.
- Heavy outliers: rime's 34.4 MB GLB, alpine's 530 decoded frames + 7 large
  stills, saltline's 250 frames + 4 workers, bakery-tour's 27 pixel-aligned
  stills + 6 clips, medusa's 7.2k-word verbatim script.
- The cheapest production paths for a normal builder are therefore:
  static craft (no carrier), code-built 3D (chainmind/medusa), 2-image field
  tricks (pinkrider), single stills + one shader (Skytear), one looping clip
  (norva/Lauberhorn), and DOM/CSS arc/carousel (vasari).

### 3.4 House style is strongly visible

- Fixed design frame is universal, mostly 1440×900 with a unit
  `--u = min(vw/W, vh/H)`; 1440×900 appears 27 times, 1920×1080 media 13 times,
  1600×900 9 times, 2688×1520 sheets 9 times.
- Expo-out easings dominate: `.22,1,.36,1` (13 occurrences), `.2,.8,.2,1` (11),
  `.16,1,.3,1` (6), `.2,.7,.2,1` (6), springy `.34,1.56,.64,1` (6). This is a
  house signature, not a law: the skill should keep requiring skin variation
  (easing family, type voice, stage colour) rather than inheriting it.
- Recurring fonts: Inter/Inter Tight (16 prompts), plus Helvetica, Montserrat,
  Archivo, Newsreader, Bebas, Jost, DM Sans, Manrope, Playfair, Poppins,
  Castoro, Instrument, Rubik, Fira.
- Common building blocks: PNG cutout sheets cropped by CSS (`background-size`
  math, no slicing), canvas/WebGL labels drawn in code, alpha-bbox crop math,
  one rAF loop + WAAPI/GSAP, Lenis caveat (`autoRaf` ignored in 1.1.13).

### 3.5 What the prompts omit (where the skill adds value)

- **No-JS: 0/36.** Every page is JS-dependent; only consentinel adds a
  no-WAAPI/no-reduced-motion finished state via a head script. No `<noscript>`
  or server-rendered fallback content anywhere.
- **Accessibility: weak across the board.** Only consentinel, bakery-tour,
  coconut-water, saltline, knitwear and pokepal (partial) mention anything
  concrete. Recurring failures: `cursor:none` + drag-only/pointer-only controls
  (pinkrider, pokepal, vasari, medusa, rime), canvas without role/alt/label
  (kindred, medusa), sliders/tab roles without keyboard handlers (medusa),
  hover-only menus/controls (flowpath, Gym), low-contrast white text over
  bright generated media (Skytear, blendy, brewnight, Gym, iris, matcha-latte).
- **Contrast on media:** almost never measured; prompt authors rely on fixed
  placement, weak text-shadows or vignettes. This is exactly the audit gap in
  `docs/backlog.md` item 8.
- **Reduced motion:** mentioned but often not complete (see §3.2).
- **Acceptance:** 16/36 have a checklist; only a handful are falsifiable
  viewport checks. Many are "recreate exactly" pixel lists.
- **Performance budgets:** almost never stated; rime/rime-like GLBs, 500–1000
  frame decodes, multiple 2048² sheets, backdrop-filter stacks.
- **QA hooks:** 4 of the 36; no standard convention.

### 3.6 Schema v2.1 verdict on the full corpus

No structural break in 36 prompts — the v2.1 model (tier, multi-act,
carrier/render/placement, primary + secondary state, time_map kinds,
media variants/models, qa_hook) holds. Six prompts ask for additive fields:

| Prompt | Additive need |
| --- | --- |
| `alpine-tower-ride` | hybrid `time_map`: clip segments plus per-layer still tracks in the same act |
| `haven` | `controls[]` (or equivalent) for independent stateful widgets / bindings (dashboard controls) |
| `prompt` | per-act / secondary driver split (scroll timeline + mouse-scrub input on hero act) |
| `rime` | `media.model` source/deps metadata (GLB weight/origin) + physics turntable state shape (`angle/vel/target/resumeAt` + ambient) |
| `viva` | `time_map.kind: lut` (measured 30 fps lookup table) + `acts[].fallbacks` ladder |
| `kindred` | `carrier: canvas-field` (Canvas2D generative field) and `field.source: image-luminance` alongside pointer history |

The `field` family is no longer unproven: Abyssal, Skytear, Kindred, pinkrider
(and pokepal as secondary) give it five examples. It should stop being a
footnote in v2.2.

## 4. Prompt-level anomalies and risks

- **Feltling** filename does not match the content (builds Mainframe(R) /
  A.R.I.A, not "Feltling"); 720 words, no reduced motion, commercial font CDN,
  sparse spec. Fix the filename or drop it.
- **consentinel** has missing/truncated copy and malformed inline SVG/clipPath
  markup in the stored prompt (`h1`/wordmark/sub copy absent); its design-unit,
  WAAPI entrance and two-scale mobile type are still useful.
- **prompt (prmpt)** includes leaked generator instruction in on-page caption
  text, all overlays `pointer-events:none`, `cursor:none`, no alt/focus, Motion
  declared but unused. Keep only the dead-zone dual-video scrub idea.
- **Moomoo** states it is "ported 1:1 from a premium drink-brand site"; legal /
  derivative risk if published as a recipe/example without reframing the skin.
- **rime** ships a 34.4 MB GLB (no decimation/Draco) — unusable as-is under the
  suite's payload rules; needs a ≤3–5 MB cap + loader error state.
- **medusa** is 7.2k words because it embeds the full JS/CSS; no reduced motion,
  no fallback, 5.6–7 px labels, low contrast.
- **kv-freight** card exists in `INDEX.md` and references a prompt that is not
  in this folder (only 3 cards, 1 unmatched).
- Several prompts reference fonts on `db.onlinewebfonts.com` or other
  third-party font endpoints (licensing/availability risk).
- Raw prompts include fictional brands, copy and the author's CDN asset URLs.
  `library/README.md` says raw prompts stay local, but all 36 are committed
  inside the distributable skill folder.

## 5. What to do with this corpus

Ordered by payoff per unit of effort.

> **Implementation status (2026-12-20):** much of this is now wired: schema v2.2 (field carrier/source,
> click/keys driver, LUT time_map, controls/fallbacks), 14 library recipes (six new: `skytear`, `kindred`,
> `brewnight`, `norva`, `chainmind`, `pokepal`), 19 new library cards in `INDEX.md` (49 total) each linked
> from its recipe, recipe step wired into `gate.py` / `recipes.md` / `one-shot-build-spec.md` /
> `production-pipeline.md`, corpus manifest for all 36 prompts (fixed `ms-prompts-` prefix), and sibling
> references for motion, webgl, components, ux and quality-gates. Raw-prompt relocation (§5.1 item 1)
> is still open: the prompts stay in `references/library/` until the user decides where they live.

### 5.1 First, hygiene (no skill behaviour change)

1. Move raw prompts out of the distributable skill folder (e.g. a local,
   git-ignored `docs/recipe-pilot/sources/` or similar) and keep only distilled
   cards/recipes in `skills/awwwards-taste/references/library/`. The skill is
   MIT-distributed; raw prompts carry third-party brand names, copy and asset
   URLs. If they stay, at least exclude them from packaging.
2. Fix the corpus notes: rename/drop `Feltling`, flag `consentinel` as
   truncated, flag `Moomoo` derivative, flag `rime` payload, note
   `kv-freight` has no prompt, and standardise slugs (`kindred`,
   `medusa`, `pokepal`, etc.).
3. Add a small manifest/triage table (all 36 rows: tier, family, carrier,
   driver, media burden, fit, recipe/card status, verdict) so a new prompt cannot
   silently stay untested — `fit-test.md` stopped at 28 and 8 arrived afterwards.

### 5.2 Extend the schema to v2.2 (six additive changes)

1. Make `field` first-class: `carrier: canvas-field`; `field.source:
   pointer-history | image-luminance | stroke-paint`; explicit life envelope
   params (grow/hold/shrink, decay) and quiet zones.
2. Add `controls[]` (or `widgets[]`) for dashboard-style secondary state with
   multiple independent inputs/outputs (haven; also helps future app cases).
3. Allow hybrid time maps or a `tracks[]` list (clip segments + per-layer
   keyframes) — alpine-tower-ride.
4. Allow `time_map.kind: lut` (measured lookup table) and `acts[].fallbacks[]`
   (fallback ladder per act) — viva.
5. Add `media.model` metadata: source (glb / code-built), generation pipeline
   note, byte budget — rime/chainmind/medusa/matcha-latte.
6. Allow per-act/secondary driver mapping — prompt (prmpt).
7. Update `check_recipes.py`, `schema.json` and the schema tests after each
   addition. No BREAKS exist, so this stays backward compatible.

### 5.3 Recipes to write next (fill carrier × driver gaps)

The 8 existing recipes cover: decoded-film (ember-bun, saltline, bakery-tour),
layered-cutouts DOM (frostgate), sprite-arc-3d DOM (vasari), stacked-cutouts
DOM (kicklab), pinned-model WebGL (matcha-latte, stride), shader-composite
WebGL (bakery-tour as part of walk). Missing carriers/drivers: **field**,
**video-seek**, **plates-with-entrance-clips**, **chroma-key stepped deck**,
**code-built pinned-model**, **flow/assembly with pointer paint**, **Canvas2D
luminance field**. Suggested order:

1. **Skytear** — field + shader-composite, pointer-paint, 6 stills, no video.
   Best-cost WebGL field exemplar; torn-paper edge is a reusable shader.
2. **Kindred** — Canvas2D luminance field, 1 sheet, no pointer (ambient), QA
   hook `__render(t)`. Add reduced-motion/a11y before promoting. Gives the
   schema its second field render path.
3. **brewnight** — `plates-with-entrance-clips` + wheel-step + add-to-cart;
   unique carrier in the corpus. High media burden, note it honestly.
4. **norva** — canonical `video-seek` timeline; 1 clip + poster, low burden,
   QA `?rec`. Cheapest recipe to implement and verify.
5. **chainmind** — code-built pinned-model with zero external media (puts the
   `model source: code-built` path to work; no Blender/GLB needed).
6. **pokepal** — flow/assembly state machine: guards, undo, pointer-paint
   canvas, layered cutout sprites, toasts, receipt → checkout. Fills the
   `flow` surface gap. Needs keyboard/touch/reduced-motion additions.
7. Optional / later: **Ostara** (chroma-key stepped deck) or **Coffee-Spiral**
   (too heavy; harvest modules instead); **medusa** (single-playhead + HUD; great
   card, high effort recipe); **viva** (LUT shader plate, medium); **haven**
   (controls[] dashboard, medium); **alpine-tower-ride** (after hybrid
   time_map); **rime** only after a payload cap.

Do **not** add recipes for: blendy (duplicate slider), coconut-water (variant of
ember-bun; capture `media.variants` + dual clips as a note), mint-tin
(components), iris/flowpath/vortx/Feltling (craft only), Lauberhorn (static
polish), or any prompt with unreadable/truncated markup until repaired.

### 5.4 Library cards (cards first, recipes only where they add a new carrier)

Immediate: the repo has 8 recipes but only 2 matching cards in `INDEX.md`. Add
cards (mechanism without skin, axes, coverage cell, take/do-not-take) for the 6
recipe-only prompts: **frostgate, kicklab, vasari, stride, saltline,
bakery-tour**. That alone gives `gate.py deal` access to the mechanisms that
were already distilled.

Then add cards for the strongest new mechanisms that fill the matrix gaps:

| Card | Surface | What it adds to the library |
| --- | --- | --- |
| Skytear | landing | signed hole-field shader, torn edge, hidden reveal layer |
| Abyssal | landing | shared-threshold metaball ink + hidden copy, FIFO trail |
| Kindred | landing | luminance-sampled dot matrix, seeded pose dissolve |
| pinkrider | landing | pointer brush two-layer mask over aligned cutouts |
| brewnight | landing | plates-with-entrance-clips, measured slide switch, fly-to-cart |
| norva | landing | video-seek timeline with CSS beats and a `?rec` QA hook |
| chainmind | landing | code-built 3D mascot, scroll pose blend, canvas-texture face |
| medusa | app (instrument) | single-playhead simulator, code-built machine, derived HUD |
| pokepal | flow | drag-drop bowl builder, glove cursor, painted strokes, guards/undo |
| haven | app | spatial glass dashboard, independent controls→scene coupling |
| Ostara | landing | wheel-step chroma-key deck with clip-on-entry |
| viva | landing | split-facade intro, day/night shader plate, camera-tilt columns |

Before adding, check the coverage matrix cells: medusa/haven/rime target
app/dashboard; pokepal targets flow/form; field cards fill the new field
row/column to add in `INDEX.md`.

### 5.5 Feed sibling skills and craft references (not the deal/library)

- **`awwwards-components` / `craft-floor`:** CSS alpha-bbox cutout-sheet crop
  + `background-size`/`position` formula (blendy, kicklab, pokepal); design-unit
  `--u` + optical width `--sx` + two-scale mobile typography (consentinel);
  WAAPI entrance tables and masked line/letter rises; liquid-glass gradient
  border (flowpath) and glass widget kit (Lauberhorn/haven/iris); measured wipe
  table (blendy); GSAP burst/flood (mint-tin); fly-to-cart snapshot flight
  (kicklab, brewnight, rime, stride); ghost-smear clones (brewnight);
  typewriter/pill CTA (Feltling); receipt scallop + toast (pokepal).
- **`awwwards-motion`:** one shared wheel-step state machine (three prompts use
  identical thresholds); decoded-film variants (dual-aspect, rVFC hidden
  capture, Hermite slow-on-copy, five-still LOD, mobile sky-extension);
  warn against inheriting the corpus's expo-out house easing.
- **`awwwards-webgl`:** signed hole field/torn-paper edge, metaball ink shared
  threshold + hidden texture, chroma-key shader, code-built procedural geometry
  (carton/robot/jellyfish), label-by-raycast, single-playhead architecture,
  glass Fresnel patch; always add context-loss/mobile/reduced fallbacks.
- **`awwwards-motion` / `awwwards-webgl` / `awwwards-audit` gates:** enforce
  the gaps the corpus reveals: no-JS/fallback state, complete reduced-motion
  (not just a branch), contrast on own media, keyboard equivalent for pointer/
  drag controls, `?still`/`?rec` QA hook, payload budgets (GLB cap, frames cap).
- **`awwwards-ux`:** pokepal's corrective toasts/guards/undo/enabled logic as a
  good flow pattern; haven/rime drag controls as a reminder to always offer
  buttons + keyboard equivalents.
- **`one-shot-build-spec.md` §4:** reference this corpus as the source format,
  but keep the three rules: own media/brand, produce your own assets, add the
  missing gates.

### 5.6 Only after that: compiler and eval use

- Wire recipes into the skill path already designed in `docs/recipe-pilot/README.md`
  (card names `recipe: <id>`; production-pipeline reads `media[]`/`genes`;
  comps seeded from `tokens`/`type`/`frame`; compile recipe → 12-part build spec;
  `probe_media` measures numbers; `acceptance` + `qa_hook` feed audit/jury).
- Use the 36 prompts as calibration material: pick held-out briefs for the
  one-shot build spec and blind jury, rewrite them as neutral product briefs (no
  brand/copy/CDN URLs), and round-trip the compiler on the 8 existing recipes
  plus the new ones (regenerated numbers vs source numbers).
- Add a corpus check to tests or CI: every `ms-prompt` filename has a manifest
  row and a verdict (FITS/+PARAM/BREAKS), so nothing is silently left behind.
