# One thread — a pinned film is scrubbed through five type beats, then a single red thread draws itself down the shop

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `knitwear`.

- **id:** `site-knitwear-one-thread` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Handmade / modelled-in-wool film · 3 · Timeline / journey · Scroll-linked formation (scrubbed film) + Choreographed reveal
- **recognition:** none claimed · **tech seen (prompt):** one HTML file, canvas 2D, requestVideoFrameCallback, SVG path draw, no libraries

## Mechanism (one sentence, no style words)
A 15-second film of one object travelling through a world of one material is played once out of sight, every frame kept, and scrubbed by scroll with the film slowed into each line of type; the last pull-back shows the world is a garment's pattern, and below it one red thread draws itself through the product photos.

## First viewport
The opening frame of the film already in place under a heavy two-line headline and one sub line; a transparent nav; a small ball riding a red line at the right edge as a progress marker. Nothing loads before it: five stills sit at five film frames until the real frames exist.

## Journey or states
Seven screens of scroll in a pinned stage: opening → colour beat one → colour beat two → fast camera lift → near-still close-up with one short word → pull-back to three people → closing words with a button; then the stage unpins and a shop section with a drawn thread follows. The rail ball arrives at the bottom as the film ends, then fades as the thread takes over.

## Layout and navigation
Fixed nav (logo, two links) that takes a paper background after the film; full-bleed canvas; type overlays at per-beat positions; a two-column shop with alternating photo and text. Phones do not cover-crop: the film sits bottom-aligned with zoom and pan curves over film time and the frame's own sky colour filling above.

## Type, colour, material
One heavy grotesque at 900 with very tight tracking and sentence case with full stops; two huge colour words matched to their beats; a paper page, near-black ink, one red accent. Huge fluid type in clamp().

## How it is made
One 361-frame film captured by playback (not demuxed) into JPEG blobs; five stills as stand-ins; two transparent product photos; a per-frame top-edge colour table for the phone fill. No libraries.

## Motion and interaction
Scroll is eased with a .1 s time constant; film time follows a monotone cubic Hermite through ten scroll points with flat stretches under the type. Each type line is a masked slide with a stagger of .18 of the in-span per line, rising one by one and leaving upward together. The thread draws .72 of a viewport ahead of the reader. Reduced motion: no film, stills by scroll position, thread fully drawn.

## Take / do not take
- **Take:** capture a film that cannot be seeked by playing it once and keeping every frame; a scroll-to-time table with flats under the type; a progress marker that hands over to the next section's drawn line; sky-colour fill for a phone layout.
- **Do not take:** the knit world, the object, the copy, the palette or the film.

## Known weaknesses
Needs requestVideoFrameCallback (otherwise five stills); capturing 361 frames costs memory and a second pass if frames are missed; 700svh of scroll for one film; the per-frame colour string is a large inline constant.
