# landonorris.com — a personal brand as chapters that repaint the whole page

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. Not verified as an award winner.

- **id:** `site-lando-norris` · **kind:** site · **url:** https://landonorris.com/ · **captured:** 2026-12-18
- **surface:** experience (personal brand) · **axes:** editorial with real photography and a handwritten signature · realism 3 · chaptered timeline · smoothed native scroll with transform and clip-path transitions
- **tech seen:** Lenis (runtime, DOM, bundle), Webflow (runtime, DOM), GSAP and ScrollTrigger (bundle), three.js (bundle), Rive (bundle), p5.js and jQuery (runtime), Draco / KTX2 / GLTF

## Mechanism (draft)
The site tells an athlete's story as a run of full-screen chapters, each with its own colour world (white → dark green → grey → cream → black → lime), while a hand-drawn lime signature is scribbled across the type as a recurring mark.

## First viewport
A big, calm portrait on off-white with faint topographic lines; the wordmark top-left; a lime "STORE" button and a small menu button top-right; a "next race" card bottom-left.

## Journey (from the strip)
Portrait → dark green with the signature over a quote ("I'll remember…") → manifesto in mixed serif and sans → "ON AND OFF THE TRACK" with scattered photos → a grey-cream room of photos that drift → helmet and portrait split (ON TRACK / OFF TRACK) → full-bleed photo → "HELMETS HALL OF FAME" in a ruled grid → merch ("WORLD DRIVERS' CHAMPION") → partners with a lime scribble → "WHAT'S UP ON SOCIALS" as a fanned stack of cards → lime-framed footer scene ("ALWAYS BRINGING THE FIGHT").

## Layout and navigation
~15 viewports, 13 sections, four sticky stages ≥ 90% of the viewport; native scroll smoothed by Lenis. Max container ~1068 px. The menu is a full-screen overlay (checked at 390 px): large list (HOME, ON TRACK, OFF TRACK, CALENDAR), a lime close button, the store button kept visible.

## Type, colour, material
Brier (display serif, 20 px samples, tracking +0.67 px) + Mona Sans Variable (200–900). Palette: dark green `#282c20`, cream `#f4f4ed`, lime `#d2ff00` / `#b2c73a`, black `#111112`. Radii mostly pills. No shadows. Material: photography and printed paper; the helmets are 3D models.

## How it is made
GLB models (`helmet`, `disco`, `tracks`), the CC0 Poly Haven studio HDRI `studio_small_08`, Rive files (`reef.riv`, `phrases.riv`, `mob-landscape.riv`), 127 requests / ~7.2 MB, mostly photographs.

## Motion and interaction
One easing carries the site: `cubic-bezier(.65,.05,0,1)` at `.75s`, on `clip-path` and `transform` ×16. Hover on the lime button changes its children (icon and label), pointer native. Keyboard focus is clearly visible (lime ring); 10 Tab stops reached.

## Take / do not take
- **Take:** chapters that change the *whole* ground colour; a signature mark that travels over content; one easing and one duration used everywhere; a menu that is a full-screen object and keeps the primary action visible.
- **Do not take:** the green/lime palette, the signature, the helmets, the F1 subject.

## Known weaknesses (measured)
With reduced motion ~2.5% of the pixels still change per 1.2 s and the render loop runs at ~212/s; images weigh ~4 MB of the 7.2 MB; and one long task of 1.8 s on load.
