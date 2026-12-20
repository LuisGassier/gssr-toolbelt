# KV freight (motionsites.ai prompt) — a render scrubbed on white, giant type slides behind the truck

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional brand; do not reuse media, copy or name.

- **id:** `site-motionsites-kv-freight` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a prompt the user pasted
- **surface:** landing
- **axes:** Flat graphic / poster · 3 · One stage · Scroll-linked formation (scrubbed video) + Choreographed reveal
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/JS, one `<video>` that is never played, `mix-blend-mode: darken`, one rAF loop

## Mechanism (one sentence, no style words)
Scrolling plays a product render forward and back (a machine lifts a container onto a truck), then the same sticky scene slides a band and a horizontal strip of service cards in from the right.

## First viewport
Pure white page, the first frame of the clip (the machine holding the container over a stack), a small nav that scrolls away. No hero headline: the render is the hero.

## Journey or states
1. q 0 → .94 over 2.4 viewports: lift, turn, load the truck, camera pulls back until the truck sits on a black band. 2. "OUR SERVICES" in giant light-grey letters slides past **behind** the truck. 3. A headline, then five cards, slide in from the right on the black band; each card's text sweeps accent-blue → white as it travels in; a speed readout follows scroll velocity.

## Layout and navigation
One sticky 100vh scene inside a track of `(1 + A + B)` viewports computed in JS. The only navigation is scroll and an outline pill that appears when the truck settles.

## Type, colour, material
Anton caps (headline, card titles, giant letters), Archivo for body/nav, JetBrains Mono for the readout. White `#fff`, ink/band `#111`, accent `#2f63ff`, giant letters `#e9e9e9`. Unit `u = min(100vw/1440, 100vh/960)`.

## How it is made
One 4.04 s, 24 fps, 97-frame clip, every 4th frame a keyframe, 1080p and a 720p twin (≤ 900 px), plus a poster. Seeks are eased (`cur += (target − cur)·.2`) and issued only when not already seeking. The giant word sits above the video with `mix-blend-mode: darken`, so it only shows where the video is lighter than the letters.

## Motion and interaction
Everything is scroll position; the vehicles are never moved in code. `?rec=1` runs a scripted 11 s progress and exposes `window.__recTime` so a frame-by-frame recorder is deterministic.

## Take / do not take
- **Take:** a render on a flat colour as the whole hero; type that passes behind the subject via a blend mode; a second phase of the same scene (horizontal strip) after the film; text-gradient sweep tied to x; a deterministic recorder hook for QA.
- **Do not take:** the truck/stacker, the brand, copy, card icons, their clips.

## Known weaknesses
`darken` fails if the subject has pixels as dark as the letters; seeking can lag on slow disks (hence the keyframe interval); no reduced-motion or no-JS branch in the prompt; white page + near-black band is a strong default look to copy by reflex.
