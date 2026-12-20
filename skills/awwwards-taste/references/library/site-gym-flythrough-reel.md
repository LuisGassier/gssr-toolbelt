# Fly-through reel — one reel-time clock scrubs a camera film and every card, sign and slide over it

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `gym-flythrough`.

- **id:** `site-gym-flythrough-reel` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Cinematic dark timber + copper glass · 3–4 · Timeline / journey · Scroll-linked film + glass cards
- **recognition:** none claimed · **tech seen (prompt):** one HTML file, Web Worker with MP4Box and WebCodecs, canvas 2D, no other libraries

## Mechanism (one sentence, no style words)
A 900vh pinned hero scrubs a six-second camera film through a long interior, turns to one station, holds there while glass cards arrive, then rises to an overhead view; hanging signs, a wall slogan, a zone card, three plan cards and two overview slides are all functions of one reel-time value, so every beat plays backwards on scroll up.

## First viewport
The poster plate of a dark aisle with timber ceiling and copper strip lights; a hanging sign at the end of the aisle; a nav with a two-line logo, links with carets and an accent pill; a skewed flat headline bottom-left; an accent dot bottom-right. The canvas fades in over the plate when the first frame is decoded.

## Journey or states
Reel 0–4.3 s fly down the aisle under two signs and turn; 4.3–6 a glass zone card and a wall slogan while the film nearly holds; 6–7.6 three membership cards fan in, the third lifts on hover; 7.6–8.6 rise to the overhead view; 8.6–9.8 two overview slides cross-fade, with arrows and dots to pick manually.

## Layout and navigation
Two units: UI in a contained 1440×900 frame, scene in a 1600×900 layer with the film's cover transform so scene coordinates are film pixels. A visible-frame clamp keeps cards on screen on tall windows; narrow screens move the zone card and tighten the fan.

## Type, colour, material
Montserrat uppercase for signs, slogans, titles, logo; Outfit for body and buttons. Espresso stage, timber wall, copper and apricot accents; frosted dark-copper glass cards with a hairline accent border and backdrop blur.

## How it is made
One film decoded in a Blob worker (demux, VideoDecoder, every frame to a JPEG blob), an LRU of 36 bitmaps, frame blending by the fractional frame; a poster plate and a 2×2 portrait sheet used as card photos.

## Motion and interaction
Scroll is smoothed at 7 per second; reel time maps to film time through a seven-point lookup table that lets the film hold while cards play. Signs use a perspective fly-past function (scale 1/(1−q), blur and fade as they pass). Reduced motion: no smoothing and no transitions.

## Take / do not take
- **Take:** one clock for the whole page; reel-to-film table with holds; sign fly-past function; the visible-frame clamp; worker decode with an LRU.
- **Do not take:** the interior, the copper palette, the copy, the film or the sheet.

## Known weaknesses
Needs WebCodecs (otherwise only the poster); decode work on load; checks are only three viewport sizes; pointer-driven cards depend on scroll position so deep links are hard.
