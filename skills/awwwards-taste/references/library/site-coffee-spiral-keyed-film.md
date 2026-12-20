# Keyed film into a ring carousel — a green-screen film scrubbed by scroll dives through a circle into six 3D products

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `coffee-spiral`.

- **id:** `site-coffee-spiral-keyed-film` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** warm craft linen · 3–4 · Timeline / journey · Scroll-linked keyed film + circular reveal + 3D ring carousel
- **recognition:** none claimed · **tech seen (prompt):** three.js 0.170 (GLTFLoader + Meshopt, RoomEnvironment, DecalGeometry), raw WebGL chroma-key shader, `requestVideoFrameCallback`, 2D canvas splash, WAAPI

## Mechanism (one sentence, no style words)
A film shot on flat chroma green is keyed in the browser so the page draws its own stage colour, scrolling scrubs it from a pour to a spinning vortex with 3D tags flying out, a circular clip-path centred on a 3D product reveals the next section, and a ring of six 3D products lands with a glowing line that redraws around the active one.

## First viewport
A 2.05 s splash on a dark screen: an amber drop, a glossy stream spiralling in around it into a ring that bursts outward with the page showing inside. Then a linen page with a centred logo and five links, a cup, and a stream that falls in from the top edge **in front of the navigation**; a two-line headline and a spec line on the right.

## Journey or states
Splash (reel 1.94–3.94) → entrance (nav, headline) and the film's first 0.84 s in real time → scroll through 300vh of film (pour, push-in, crema, droplet crown, amber sphere, low vortex; an outline word fades in behind the headline; seven flat 3D tag bars fly out like spokes) → 100vh of dive (scale and darken) and a circle reveal centred on the screen position of the centre product → a 1.53 s time-driven landing (bags travel one step, labels, nav, call-to-action outline, stage warms) → carousel switching by drag, click thirds, pager dots and arrow keys. Scrolling back up reverses; the landing rewinds at ×4.12.

## Layout and navigation
A 500vh film section with a sticky stage; the carousel section overlaps its last 200vh (`margin-top: −200vh`) and is sticky. Units: `--u` (film section, 1440×668), `--n` (nav), and a contained 1440×728 frame (`--r`, `--ox`, `--oy`) for the carousel. A separate small tier below 820 px wide or in portrait.

## Type, colour, material
Fraunces 800 (logo, headline, bag labels), Manrope variable (nav, labels, call-to-action), Anton (tag text). Linen stage `#F2ECE4` (dim `#D9CEC1` before the landing warms it), ink brown, mocha call-to-action. Product lettering is a canvas-texture decal in code, not baked into the generated models.

## How it is made
One generated 1920×1080 film (25 fps, 130 frames, 5.2 s) on flat chroma green plus its first frame as a still, one pour still (splash drop and bean crops), and two GLBs (a bag and a cup) compressed to about 388 KB and 339 KB and embedded as base64. The key is a small fragment shader; frames are captured with `requestVideoFrameCallback` into JPEG blobs and drawn from a 14-bitmap cache.

## Motion and interaction
One reel clock spans the splash, the scroll film, the dive, the circle and the landing. Film seconds follow reel time through a 7-knot table; the circle radius follows a 7-knot table; `streamA` hides the over-the-nav layer before the crema reaches the top. Carousel switching is 600 ms × |steps|^.5 with the line's tail running out and then redrawing around the arriving item. Reduced motion removes the splash, entrance, film caching and transitions, keeps the keyed start still, jumps the landing to its end and removes the clip past halfway.

## Take / do not take
- **Take:** shooting on chroma green and keying in the page (the stage colour becomes a page decision, and a second layer can sit above the nav); drawing the nearest cached frame when the wanted one is missing; a circle reveal centred on the projection of a 3D object; one reel clock for every phase; a landing that rewinds faster than it plays.
- **Do not take:** the coffee subject, the products and notes, the spiral splash art, the palette, the brand and copy.

## Known weaknesses
Three WebGL canvases, a 2D splash and a frame cache at once: heavy for low-end phones (an inference, not stated); no acceptance checklist and no QA hook; reduced motion drops the whole film and leaves only a still; the film must be served with CORS to be keyed; the splash locks scroll for 2 s.
