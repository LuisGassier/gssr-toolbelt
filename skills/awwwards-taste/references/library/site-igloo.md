# igloo.inc — one WebGL world that never scrolls: the wheel moves a camera through scenes

> **Draft.** Measured facts come from `teardown.mjs --deep` (2026-12-18, headless Chrome, one machine). The mechanism, journey and take / do-not-take are a first reading of the filmstrip by Claude and need the owner's review. Not verified as an award winner.

- **id:** `site-igloo` · **kind:** site · **url:** https://www.igloo.inc/ · **captured:** 2026-12-18
- **surface:** experience · **axes:** cinematic (misty, desaturated, glass and point-cloud) · realism 3–4 · spatial stage (camera through scenes) · camera driven by virtual scroll
- **tech seen:** GSAP and ScrollTrigger (bundle), three.js (bundle), Draco / KTX2 / GLTF (bundle), Web Audio (sound toggle) · one WebGL2 canvas

## Mechanism (draft)
The page is a single real-time scene with no document scroll: the wheel advances a camera through a fixed sequence of scenes, and the only interface is a few labels that live inside the scene.

## First viewport
A hazy igloo of stone blocks on a mountain, the wordmark top-left, "Sound: OFF" bottom-left. No navigation bar, no headline in the DOM (`h1` absent, 0 characters without JS).

## Journey (from the strip, in order)
Loader (empty grey) → igloo on a ridge → a glowing ring of segments seen from above → a bear made of points on a circular plinth with a bracketed label "LinkedIn" (a link as an object in the world) → igloo again, closer → fragments floating → a crystal fragment with "Click to explore" → rings assembling → loops back to the igloo → empty grey.

## Layout and navigation
Navigation is position in the sequence. Links appear as bracketed labels attached to scene objects, not as a menu. Scroll kind measured: **virtual** (`scrollY` stays 0 while ~66% of the pixels change per wheel step).

## Type, colour, material
Almost no type; small monospace labels. Palette is a single cool grey (`body #a0a5b1`) with bloom and chromatic fringing on highlights. Material is the subject: stone, ice, light rings, particles.

## How it is made
Textures are **KTX2** (`scroll-datatexture`, igloo colour/normal, floor, volumes); 96 requests, ~15 MB, almost all fetched as data (88 fetches). WebGL2, a render loop at 60/s even at rest (34% of the pixels change per 1.2 s with nobody touching it). Reaching this look without Blender means the CC0 route: KTX2-compressed textures + procedural geometry + post-processing; the bear/plinth scenes need a scanned or sculpted model.

## Motion and interaction
No CSS transitions or keyframes measured: all motion is in the render loop. Cursor native. Audio context present (opt-in sound).

## Take / do not take
- **Take:** a navigation that is *position in a world*; links as objects; a sequence of scenes that each have one subject; a loader that is part of the same grey.
- **Do not take:** the igloo, the mist, the bear, the grey.

## Known weaknesses (measured)
- ~15 MB of data for a first visit; a render loop that never rests (battery).
- No text in the DOM: 0 characters and no `h1` without JS; nothing for a screen reader to read in the measurement.
- With reduced motion it still changes ~35% of the pixels per 1.2 s.
