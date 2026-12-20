# Scroll-seeked city — one clip's currentTime follows scroll with a seek pump while CSS beats tilt away

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its clip, copy or name. Recipe: `norva`.

- **id:** `site-norva-night-city` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** clay night city + cyan route lines · 2–3 · Timeline / journey · Scroll-seeked video + CSS instrument beats
- **recognition:** none claimed · **tech seen (prompt):** vanilla HTML/CSS/JS, no libraries; native `<video>` seeking, WAAPI in recorder mode

## Mechanism (one sentence, no style words)
Scroll progress over a 420vh track maps to the current time of one 5.04s isometric city clip, smoothed and seek-locked, so the camera glides to a hub while a headline physically lies back into the ground and a process list rises to take its place; two steps swap at 62% and scrolling back reverses it.

## First viewport
Dark navy night-city scene with glowing cyan route lines, a large left-aligned headline, a numbered process list low on the left, and a thin top nav. A compact loader fades 350ms after the first frame (cap 3.5s).

## Journey or states
`p` 0→1 over 420vh; headline `h = easeInOutQuad(p/.38)` translates up, tips `rotateX(62h°)` and scales down while fading; process list fades/rises from p .08–.24; active step changes from 01 to 02 at p .62; scroll cue drains over the first 10%; reversing restores everything.

## Layout and navigation
Sticky 100vh scene inside a 420vh track. Unit `u = clamp(.72px, min(100vw/1440, 100vh/960), 1.5px)`. ≤900px swaps to a 720p clip; ≤760px hides nav links, moves headline top and process list bottom.

## Type, colour, material
Inter Tight; navy shade gradients top and bottom for legibility; scene palette comes from the generated clay city (graphite buildings, cyan lines, lime accents); numbers and titles set in `u`.

## How it is made
One generated 60fps 5.04s clip at 1920×1080 plus a 1280×720 variant and a poster JPG; keyframe every 8 frames for near-instant seeks; no frame cache and no WebGL. Recorder mode strips the loader and drives a deterministic WAAPI pass exposing `window.__recTime`.

## Motion and interaction
Seek pump: `target = p*(duration−1/48)`; `cur += (target−cur)*.2` each frame; call `currentTime` only when not seeking and `|target−cur|>1/60`, re-apply on `seeked`. Process paragraph opens via `grid-template-rows: 0fr→1fr` .45s. Reduced motion removes loader and smoothing (direct seek) but keeps scroll mapping.

## Take / do not take
- **Take:** video-seek pump with seek lock; scroll-mapped CSS instrument beats (tilt-away headline, rising list, step swap); dual-encode 720p source; clamped `u` unit; `?rec=1` + `window.__recTime` QA hook.
- **Do not take:** night-city art, staffing brand, copy, palette.

## Known weaknesses
Native `currentTime` seeking is Safari/iOS-fragile with no frame cache; process copy incomplete (only steps 01–02 wired); contrast depends on gradient scrims; loader up to 3.5s; no no-JS; minimal a11y; no formal acceptance list.
