# Ember & Bun (motionsites.ai prompt) — one generated film of a burger, scrubbed by scroll

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's, not measured in a browser. The brand is fictional; do not reuse its media, copy or name. The mechanism is tested in `awwwards-motion/assets/recipes/decoded-film-scrub.js`.

- **id:** `site-motionsites-ember-bun` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a prompt the user pasted
- **surface:** landing
- **axes:** Cinematic / photographic · 3–4 · One stage · Scroll-linked formation (decoded generated film) + Choreographed reveal
- **recognition:** none claimed · **tech seen (prompt):** Lenis 1.1.13, mp4box.js 0.5.2 in a Web Worker, WebCodecs `VideoDecoder`, one `<canvas>`, no framework

## Mechanism (one sentence, no style words)
One object is the hero of three sections: scrolling drives a pre-rendered film of it (ingredients drop, sauce pipes, layers explode and close, a pour) and the finished object flies onto one place of the next image.

## First viewport
Near-black stage, small left/right copy columns, ingredients floating in a column that drop by time (clip A, 4.2 s) into a stacked burger between the two columns; nav and a chat button fixed.

## Journey or states
1. Intro by time (no scroll needed). 2. s 0 → .30 sauce bottle enters from the very top edge, scatter. 3. s .30 → .40 ease-out into an exploded stack (the cross-dissolve flashes by). 4. s .40 → .55 **hold**: four labels draw leader lines. 5. s .55 → .75 layers close, cheese pours from the top. 6. s .75 → .85 the dripping burger shrinks onto the front plinth of a six-burger line-up that dissolves in; six tags and the closing CTA appear.

## Layout and navigation
One sticky stage in a section of 7·H. Navigation is the nav bar plus two arrows that scroll to the holds. Progress device: three slider dashes (the second turns mustard after s .08).

## Type, colour, material
Castoro (serif caps, hairline `-webkit-text-stroke .2px`) for display, Jost 600 tracked caps for eyebrows/labels/pills; `#110E09` stage = the clips' own measured colour, `#F6EEDC` ink, `#E3B23C` mustard accent. Everything sized in `u = min(w/1440, h/810)`.

## How it is made
Three generated 1920×1080 H.264 clips (106 frames, 25 fps, one keyframe), each starting on the previous last frame; a still for first paint; one line-up still. Decoded once into JPEG blobs → ImageBitmap LRU → canvas. Without a video generator: bake your own 3D scene to frames (`awwwards-webgl`).

## Motion and interaction
Scrub is a pure function of `s`; UI opacity = `smoothstep(seg(s, a, b))` windows; seam dissolve 0.5 s between clips; edges feathered into the page colour; the top 2 source rows stretched up so nothing leaves an empty band; `destination-in` elliptical mask to lift the object off its stage for the landing. Lenis `duration 1.35`.

## Take / do not take
- **Take:** film as an array of frames, decoded once; stage colour measured and used as `--bg`; holds for reading labels; ease-out to hide a dissolve; every UI element a function of `s`; handing the subject to a different still; phone = separate layout with a wider-than-viewport film.
- **Do not take:** the burger, the brand, the copy, the mustard-on-black skin, their clips and CDN URLs.

## Known weaknesses
Whole-film decode needs WebCodecs and tens of MB of memory (heavy on phones); no no-JS story in the prompt; copy over bright film frames is not contrast-checked; the clips' hosts may not allow reuse.
