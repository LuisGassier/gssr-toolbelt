# sloshseltzer.com — you open the site by popping a can, and scrolling becomes pouring

> **Draft.** Measured facts from `teardown.mjs --deep` with a gesture (`--do`) (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. Not verified as an award winner.

- **id:** `site-slosh` · **kind:** site · **url:** https://sloshseltzer.com/ · **captured:** 2026-12-18
- **surface:** experience (a drinks brand) · **axes:** pop graphic with a real-time 3D can · realism 1–2 · gated virtual-scroll sequence · gesture + scroll-linked (liquid type)
- **tech seen:** Theatre.js (bundle), Draco / KTX2 / GLTF (bundle), Web Audio · one WebGL2 canvas 2160×1350; listeners: `mousedown`, `mousemove`, `wheel`, `keydown`

## Mechanism (draft)
The first interaction is physical: the visitor clicks the can to pop it, pink foam erupts, and from then on the wheel drives a sequence where the type behaves like liquid and the content arrives as things poured, piled and cheered.

## First viewport
Two gates in a row: a loader ("Preparing your good times" circular text, 100%), then "THIS IS THE BIG KIDS TABLE" with a small legal line and a pill button ("I'M READY TO PARTY"). Then a green screen: the can seen from above between SLOSH and SELTZER, a "POP THE TOP" label with a curved arrow. A human click on the can (or its tab) pops it; a synthetic click works only after the can finished entering (~6 s).

## Journey (from the strip, after the pop)
Foam erupts, "SCROLL DOWN" → pink field with "GOOD TIMES FLOWING" in a displacement-warped red display face over bubbles → yellow field, a pile of 3D fruit builds under "MAKE TASTEBUDS YOUR DANCE" → cream "FIND A FLAVOR" with cups and "click and hold to play" (a second gesture) → cans slide through bands of repeating "SLOSH SELTZERS" → "SIP SIP HOORAY" with two hands cheering cans and a "START THE PARTY" button.

## Layout and navigation
No document scroll (virtual scroll, ~44% of the pixels change per wheel step). Side labels in tiny rotated type carry facts ("0 grams sugar", "4 flavors", "only 20 cals"); a top bar appears after the gate with FLAVORS and CHEERS.

## Type, colour, material
steelfish (condensed display) + FKGrotesk. A field colour per chapter (green, pink, yellow, cream) with red/pink type. Material: flat graphic stickers over a lit 3D can; liquid distortion on the type.

## How it is made
Theatre.js sequencing, one WebGL canvas, ~93 requests / ~3 MB (80 fetched data files), an audio context for sound. Cheap compared with the other references.

## Motion and interaction
The motion language is *liquid*: displacement on the type, foam, bubbles, a pile. CSS is minimal (`transform .5s ease` ×4). Cursor native.

## Take / do not take
- **Take:** an entry gate that is the first moment of the story (a gesture the visitor performs); one displacement effect on type as the page's voice; a fixed sequence where each chapter has one object and one colour.
- **Do not take:** the can, the pink/green, the party copy.

## Known weaknesses (measured)
No text in the DOM beyond 24 characters and no `h1` without JS; the opening needs a pointer gesture (a keyboard path was not found); with reduced motion ~2.9% of the pixels still change per 1.2 s and the render loop keeps running.
