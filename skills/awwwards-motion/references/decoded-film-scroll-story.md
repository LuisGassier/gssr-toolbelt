# Decoded Film Scroll Story — generated clips scrubbed on a canvas (v1.0)

## Contents

- 1. When this is the carrier (and when it is not)
- 2. Feasibility ladder — decide before designing
- 3. Brief the clips so they chain
- 4. Runtime — decode once, scrub anywhere
- 5. Scroll timeline as a table, UI as functions of `s`
- 6. Seams, edges and placement on the canvas
- 7. Variant: scrubbed `<video>` + blend-mode type "behind" the subject
- 8. Phones, reduced motion, fallbacks
- 9. Verify

Pattern source: public "motion site" prompts (motionsites.ai: a smash-burger scroll story and a
freight hero). The mechanism and numbers below are re-derived and tested here; the brands,
clips, copy and layouts are theirs and are **not** reused. Cards: `library/site-motionsites-*`.

## 1. When this is the carrier

One physical subject (a product, a machine, a dish) is the hero of the whole page and has to do
things 3D-in-the-browser cannot do cheaply: pour, drip, explode into layers, fly, melt. The page
is a few full-screen beats over **one film** the scroll scrubs; copy is DOM text that cross-fades
over it. It sits in the carrier table of `scroll-cinema-and-continuous-life.md` §1 between
"pre-rendered frame sequence" (own 3D bake, WebP frames) and "scrubbed short video".

Not for: documentary footage with people and sound, anything longer than ~15 s of film in total,
pages where the subject must be re-lit or re-coloured per user (use the pinned-GLB rig in
`awwwards-webgl/references/pinned-product-pose-rail.md`).

## 2. Feasibility ladder — decide before designing

The film needs clips. Ask the user which of these they can actually produce **before** the comp
(`awwwards-taste` asks, never assumes). Take the first rung that is true:

1. **They have an image-to-video tool** (any generator that accepts a start frame, ideally also an
   end frame): generate the clips (§3), commit to this carrier.
2. **No video tool, but Chrome is available:** bake the film from a code-built 3D scene
   (`awwwards-webgl/scripts/render_film_frames.js` + `encode_film_frames.py`); same runtime idea,
   WebP frames instead of an MP4.
3. **Neither:** pinned GLB poses (webgl), or layered CSS/SVG/depth-parallax. Do not fake the film
   with stock footage that does not show their product.

Never write the page against clip URLs you do not have. A build with placeholder media is a
spec, say so; the poster still and the static fallback must look finished on their own.

## 3. Brief the clips so they chain

A chain of 3 clips of ~4 s (96–110 frames at 24–25 fps, 1920×1080, H.264, no audio) is enough
for a 6–7 viewport page. Rules that made the source pages work:

- **One stage colour, measured.** Flat near-black (or flat white) stage, identical in every clip.
  Read it from a decoded frame (`rgb 17,14,9` → `#110E09`) and make it the page `--bg`: the film
  edge then vanishes into the page. Never pick the background colour first and hope the model
  matches it.
- **Chain by frames.** Clip *n+1* starts from the last frame of clip *n* (use it as the start
  frame). Generators drift a few pixels: plan a 0.5 s **seam dissolve** (§6) instead of trusting a
  perfect match.
- **Locked camera, centred subject, no text, no logos** in the film. Copy, labels and the wordmark
  are DOM. Text baked into frames cannot be translated, read by a screen reader or restyled.
- **Say what each clip ends on** (a held pose: exploded stack, finished burger) and **which seconds
  you will use.** Models often fade the effect away at the tail of a clip (a sauce pour that
  retreats after 3.3 s): the timeline simply never plays that tail.
- **Say the first second is a hover** if an intro plays by time (ingredients float, then drop):
  scroll must not be needed to see the first beat.
- **Keep a poster still** (the first frame, WebP ~1920 w) for the first paint and the no-JS page.
- **Licence and ownership:** state the generator, the prompt and the date in `design.md`; check
  its terms allow commercial web use. Never ship clips of a real person's likeness or someone
  else's brand.

## 4. Runtime — decode once, scrub anywhere

Why not `<video>.currentTime`: clips from generators have **one keyframe**; a backward seek decodes
from frame 0, so scroll-up stutters. Instead decode every frame once and treat the film as an
array. Tested recipe: `assets/recipes/decoded-film-scrub.js` (`tests/test_film_scrub_recipe.mjs`).

```js
const film = FilmScrub.create({ width: 1600, height: 900, quality: 0.9,
  mp4boxUrl: '/vendor/mp4box.all.min.js', onFrame: paint });
await film.load('a', '/media/a.mp4', { timeoutMs: 15000 });   // intro clip first
startIntroClock();
film.load('b', '/media/b.mp4'); film.load('c', '/media/c.mp4'); // background, in order
// each rAF:  film.prefetch(clip, t, dir);  film.draw(ctx, clip, t, x, y, w, h);
```

What it does and why: a Web Worker (Blob) fetches the MP4, demuxes with mp4box.js, decodes with
`VideoDecoder`, redraws each frame to an `OffscreenCanvas` and keeps it as a JPEG blob (~25–40 KB at
1600×900, q .9). The main thread turns blobs into `ImageBitmap`s in a 60-entry LRU, prefetching 3
frames behind and 8 ahead in the scroll direction. A frame not ready falls back to the nearest
ready one (never blank); between frames *i* and *i+1* it draws both with alpha = the fraction.

Real pitfalls found while testing (already handled in the recipe, keep them if you port it):

- A Blob worker cannot resolve relative URLs: resolve the clip and mp4box URLs on the main thread.
- With B-frames the first composition timestamp is not 0: subtract the minimum `cts`, or every
  frame index is shifted and the film plays 2 frames late.
- The `avcC` box must be written big-endian and the 8-byte box header skipped for `description`.

Budget (3 clips × ~100 frames at 1600×900): ~10 MB of JPEG blobs, ≤ 60 bitmaps (~345 MB decoded:
drop to 1280×720 and 40 bitmaps ≈ 150 MB on phones). Decode clip A first (give up after ~15 s → poster +
static fallback), then B and C behind the first interaction or idle. Count the three MP4s
(~1–3 MB each) in the payload budget. Needs WebCodecs: gate on `FilmScrub.supported()`.

## 5. Scroll timeline as a table, UI as functions of `s`

One sticky stage (`position: sticky; top: 0; height: 100svh`) inside a section of `H + k·H`
(k ≈ 6 desktop, 5 on phones). `s = clamp(scrollY / (k·H))`. **Every visual is a pure function of
`s`** (or of time for the intro): no timelines with state, so reverse scroll is free and exact.

Write the film as a table in `design.md` before coding:

| `s` range | Film | Note |
| --- | --- | --- |
| 0 | clip A, by time, then its last frame | intro; scroll > 0 ends it |
| 0 → .30 | clip B 0 → 2.0 s, linear | bottle enters, scatter |
| .30 → .40 | clip B 2.0 → 4.2 s, **ease-out cubic** | fastest at start: hides a 0.2 s dissolve |
| .40 → .55 | **hold** clip B 4.2 s | labels need a plateau to be read |
| .55 → .75 | clip C 0 → 3.3 s, linear | collapse, pour |
| .75 → 1 | hold C 3.3 s, object flies to the end pose | |

Then the UI table, each row `opacity = smoothstep(seg(s, a, b))` (in) and
`1 − smoothstep(seg(s, c, d))` (out), plus a drift (`translateY = seg·px`):

```js
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), seg=(v,a,b)=>clamp((v-a)/(b-a));
const smooth=t=>t*t*(3-2*t), eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
```

Rules: stagger repeated items by ~.012 of `s` (labels, tags); a label's leader line grows 20 → 100 %
with ease-out; give every element with opacity 0 `visibility: hidden`; sections that must be
read get a hold, sections that must feel fast get ease-out. The nav and any chat/contact button are
`position: fixed` and never fade. Scroll with Lenis (`duration ≈ 1.2–1.4`, expo-out easing) and call
`lenis.raf(now)` from your own rAF if the pinned version ignores `autoRaf`. Slider dashes and arrows
that "page" the story call `lenis.scrollTo` to the `s` of the hold (e.g. `.30`, `.40`).

## 6. Seams, edges and placement on the canvas

Everything is drawn on one `<canvas>` (DPR ≤ 2), back to front:

1. Fill the stage colour.
2. Draw frame *i*, then frame *i+1* at fractional alpha, into the placement rect.
3. **Top stretch:** while the rect's top is below the page top, stretch the frame's top 2 source rows
   up to y 0, so a bottle or a pour runs off the top edge with no empty band.
4. **Seam dissolve:** for the first 0.5 s of a clip draw the previous clip's last frame on top with
   alpha `1 − smoothstep(t/.5)`. Include it in the top stretch.
5. **Feather:** hide the frame's left, right and bottom edges with gradients from the stage colour
   (`FilmScrub.feather`, width `max(40, 4 %·frameWidth)`); leave the top unfeathered.

**Placement.** Design in a fixed frame (1440×810) centred in the window, unit
`u = min(innerWidth/1440, innerHeight/810)`, every size `calc(N * var(--u))`, positions as offsets from
the window centre. The 16:9 film is blended between framings by an eased `k`
(`fw = lerp(1394, 1477, k)·u`, top and left likewise) so section 1 shows a compact object between two
copy columns and section 2 the exploded stack with labels to its right. Labels, leader lines and
arrows are positioned from **fractions of the film frame** (`x = frame.left + .612·fw`) so they stay on
the layer they name at any size.

**Handing the subject to a still.** To land the finished object on a different image (a line-up of
products), cut it out of its stage with `globalCompositeOperation = 'destination-in'` and a soft
elliptical radial mask (opaque to 80 %, transparent at 100 %; radius shrinks from 3× to 1× as
`land` goes 0 → 1), scale and translate it onto the target by `land = eio(seg(s, .75, .85))`, and
fade the still in over it. The landed object stays on top; the still's own object there is never
shown.

## 7. Variant: scrubbed `<video>` + type "behind" the subject (freight pattern)

Choose this when the film is a clean product render on a **flat white** (or flat colour) stage and
the page has a second phase of horizontal content after the film.

- Encode every 4th frame as a keyframe so `currentTime` seeks are cheap:
  `ffmpeg -i in.mp4 -an -c:v libx264 -g 4 -keyint_min 4 -crf 20 -pix_fmt yuv420p -movflags +faststart out.mp4`
  plus a 720p file for ≤ 900 px wide. ~100 frames, ~4 s.
- Never `play()`. Ease toward the target: `cur += (target − cur)·.2` per rAF; seek only when not
  `seeking` and `|Δ| > 1/60 s`; re-seek on `seeked`. Target = `q·(duration − 1/48)`.
- **Phase 1** (≈ 2.4 viewports): `q = clamp(scrollY/(A·vh))` drives the clip. **Phase 2:** the same sticky
  scene slides a dark band and a horizontal strip in from the right; `translateX = vw − r·(width + .45·vw)`.
- **Giant outline type behind the subject:** a huge light-grey word in a layer above the video with
  `mix-blend-mode: darken`. It only shows where the video is lighter than the letters, so a truck
  whose silver tops out near `#e5` always wins and the word reads as *behind* it. Pick letter colour
  between the stage white and the subject's lightest pixel, then verify at several `s` that no letter
  shows through a highlight.
- Text sweep on cards: `background-clip: text` gradient whose stops move with the card's x
  (`white → accent → transparent`), so copy turns from accent to white as it travels in.
- A speed readout (`|Δy|/Δt`) or any scroll-linked instrument appears only after the subject settles.
- Add a **recorder hook** for QA: `?rec=1` drives progress with a scripted animation and exposes
  `window.__recTime(video, t)` that scrolls to that progress, seeks, and returns the clip time, so a
  frame-by-frame capture is deterministic (see §9).

## 8. Phones, reduced motion, fallbacks

- **Phones are a separate layout**, not a scaled desktop: `u = 1px` (or `min(100vw/390, 1.4px)`), film
  wider than the viewport (`2.2·W`) with its centre moved to keep the subject on screen, labels
  positioned from film fractions, arrows hidden, copy stacked top-left. Shorter story (`5.2·H`).
- **Reduced motion:** skip the intro to its last frame; copy at full opacity, no entrance;
  everything still follows scroll (it moves only when the user scrolls); marquees still.
- **No WebCodecs / decode timeout / Save-Data / `deviceMemory < 4`:** poster as `<img>`, sections as a
  normal stacked page with a still per beat (extract stills from the clips at the hold times).
- Canvas `aria-hidden="true"`; the story's meaning is in DOM headings, paragraphs and label text.
  Over a near-black stage text contrast is easy; still check each beat where bright film
  passes behind copy (the audit tool's scroll sweep).

## 9. Verify

- Contact sheet at `s` = 0, .05, .15, .30, .35, .40, .50, .60, .70, .80, .90, 1 on desktop and 390×844.
- Scroll fast down and up: no blank frame, no stage-colour mismatch at the edges, no seam flash at
  the clip hand-overs, no tail of a clip that fades the effect away.
- Every UI element hidden (`visibility`) at opacity 0; no layout shift; labels point at what they name.
- Throttle CPU 4×: scrub stays within a frame or two of the scroll position.
- Kill JS / reduced motion / WebCodecs: the page still reads and looks designed.
- Run `tests/test_film_scrub_recipe.mjs` after touching the recipe.
