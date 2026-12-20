# Motion patterns gathered from the 36-prompt corpus

A comparison of 36 motion-site build prompts (`docs/recipe-pilot/all-prompts-comparison.md`, cards `site-*` in
`awwwards-taste/references/library/`). Use these as reusable motion contracts when a direction calls for them;
the worked recipes in `awwwards-taste/references/library/recipes/` carry the numbers.

## Shared modules that repeat across prompts

- **Wheel-step gesture classifier** (same algorithm in `kicklab`, `brewnight`, `ostara`): normalise `deltaMode`
  (`×33` lines, `×innerHeight` pages); take the dominant axis; reset history on a >180ms gap or direction change;
  re-arm when magnitude falls below `.97×prev`; fire an **impulse** when armed and (`> avg(last 4)×1.35 + 2`);
  fire **sustained** when history ≥2, `≥ avg×.98`, `≥8`, and ≥1100–1200ms since the last step; ignore events and
  keep one queued request; touch swipe threshold 40px dominant axis. Use this one module instead of inventing a
  fresh wheel rule per page.
- **Fly-to-cart / fly-to-bag snapshot** (`kicklab`, `brewnight`, `rime`, `mint-tin`, `stride`): screenshot or
  crop the visible product, move it along a quadratic/cubic Bézier over 900–1150ms, scale to ~cart icon height,
  add a small rotation/lift, then squish the cart and pop a badge; count the subtotal. Keep the source element
  attached and cancel cleanly if the user switches item mid-flight.
- **Ghost-smear clones** (`brewnight`): instead of expensive blur filters, clone the moving plate 3–12 times at
  decreasing opacity/scale spread along the travel distance; include a canvas snapshot when the plate is playing
  video. Cap the smear width (prompt: 220 design px).
- **Low-cost entrance tables**: WAAPI/GSAP staggered masked line/char rise (30–45ms stagger), fade+translate 8–16px,
  optional blur 4–8px, with a 2–6s failsafe that removes pre-hide classes. Static pages still get an entrance table.

## Scroll carriers beyond decoded film

- **Video-seek pump** (`norva`, `feltling`): map progress to `target = p × (duration − 1/48)`; per frame
  `cur += (target − cur) × .2`; set `currentTime` only when `!video.seeking` and `|target − cur| > 1/60`, and
  re-apply on `seeked`. Encode a 720p variant for narrow screens and keyframe every 8 frames. It is the cheapest
  scroll-scrubbed carrier; when jank shows, upgrade to decoded-film per `decoded-film-scroll-story.md`.
- **Decoded-film variants** (from `emberbun`, `saltline`, `bakery-tour`, `gym-flythrough`, `coconut-water`,
  `knitwear`, `alpine-tower-ride`, `coffee-spiral`):
  - dual landscape/portrait clip sets chosen by `matchMedia` (`coconut-water`);
  - hidden off-screen playback captured via `requestVideoFrameCallback` into JPEG blobs when WebCodecs is not
    available (`knitwear`); keep 5 hero stills as immediate LOD;
  - scroll→film mapping through a monotone cubic Hermite curve with flats under copy (`knitwear`);
  - hybrid time map of clip segments + layered still keyframes (`alpine-tower-ride`);
  - five-still fallback when clips cannot decode; never leave a blank frame.
- **Plates with entrance clips** (`brewnight`): instead of scrubbing film, each slide has a before-still, a
  one-shot clip (played 1.5× from its matching first frame to its matching final frame) and a final plate that
  holds. Cheaper than decoded film and works with native `<video>`.
- **Peek/tilt beats over a scroll carrier** (`norva`, `skytear`, `gym-flythrough`): UI panels are pure functions
  of progress (headline tilts back into the ground `rotateX`, process list opens rows with grid-rows, card
  wipes) rather than extra timelines. Keep one driver.

## House style warning

Across 36 prompts, expo-out-like cubic-béziers dominate (`.22,1,.36,1` 13 occurrences, `.2,.8,.2,1` 11,
`.16,1,.3,1` 6) and most pages use a fixed 1440×900 frame with `--u = min(vw/W, vh/H)`. Treat that as the source
pipeline's house style, not a rule: vary easing family, stage colour, type voice and frame treatment per direction
(`awwwards-taste/references/art-axes.md`). Keep the *mechanism and timing contracts*, not the skin.

## Reduced motion: close the gaps the prompts leave

28/36 prompts mention reduced motion, but several still autoplay carousels, keep decoding/scrubbing films or
leave an empty poster: audit each branch against these:

1. stop **all** autonomous loops (autoplay carousels, marquee, idle float, sparkles, typing, blinking, glitch);
2. replace scrubbed video/film with stills chosen by scroll or a single poster;
3. keep user-driven state changes instant (no slide, spring, flood, smear or flight);
4. never remove the content or the only interaction: reveal text/states immediately;
5. provide a no-JS / WebGL-blocked fallback that still reads as a finished page;
6. add a QA hook (`?still`, `?rec=1` + `__recTime`) when motion must be captured deterministically.
