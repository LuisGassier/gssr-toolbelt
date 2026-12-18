# en.manayerbamate.com — a 3D can travels down the page and the sections form around it

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. Not verified as an award winner.

- **id:** `site-mana` · **kind:** site · **url:** https://en.manayerbamate.com/ · **captured:** 2026-12-18
- **surface:** landing (e-commerce brand on Shopify) · **axes:** flat illustrated collage with one 3D object · realism 1 (illustration) + 3 (the can) · one stage (the can is the through-line) · scroll-linked object path
- **tech seen:** Shopify (runtime), GSAP and ScrollTrigger (bundle), Lenis (bundle), three.js (bundle), Barba.js (bundle), Swiper (DOM, bundle), Lottie (bundle), Draco / KTX2 / GLTF · canvases 2d and webgl2

## Mechanism (draft)
The product is the navigation: a 3D can turns in the hero, leaves the screen as you scroll, and re-enters opened in the next section, where tilted cards slide past it to tell the story.

## First viewport
Flat green field with a big hand-drawn red figure, flowers, a lime slice and a cloud; the can in the middle; flavour name pill ("Melon & Mint") with previous/next arrows under it; a pill navigation (Shop, Learn, Subscription, Fr) and a thin promo bar on top.

## Journey (from the strip)
Hero, can rotates and tumbles as the flavour changes → green field empties while the can slides out the bottom → an arc of cream rises → "MANA ? YERBA MATÉ ? WHAT ARE WE TALKING ABOUT?" with the can arriving open → fizz bubbles → tilted white cards ("WITHOUT THE CRASH", "NATURAL …") slide in from the right past the can.

## Layout and navigation
~14.7 viewports, 11 sections; Lenis scroll. Pill-shaped nav with dropdowns; a promo bar with a close button; a flavour switcher is part of the hero. Breakpoints 480, 600, 767, 900, 1024, 1280.

## Type, colour, material
Neue Montreal (300/400/500), uppercase at ~40 px for flavour names. Each flavour owns a field colour (`#acd084` green, `#ffd372` yellow, `#f6b1cf` pink, `#88c1f8` blue, `#f15b40` red, `#2b3d73` navy); body `#fef7e6`. Heavy radii (`100%` circles, 25–50 px). No shadows.

## How it is made
One glTF can (`MANA_canettes__v5_WEBGL.gltf`) lit with an HDR (`MANA_hdr.hdr`) served by Shopify's CDN; illustration as flat vector art; a "Press Space to jump" label suggests a small game. **401 requests / ~8.7 MB** with many third parties (analytics, a pixel, subscriptions, translation).

## Motion and interaction
Easings are mostly cubic-béziers in the "ease-out" family (`.215,.61,.355,1`; `.175,.885,.32,1`) and one overshoot (`.65,0,.09,1.38`). CSS transitions are short (`transform .1s`, `background .8s`). Cursor native.

## Take / do not take
- **Take:** one object that persists across sections and changes state; a colour field per product variant; a flavour switcher as the hero control.
- **Do not take:** the can, the cartoon figure, the botanical illustrations.

## Known weaknesses (measured)
Third-party weight (401 requests); with reduced motion ~3.4% of the pixels still change; in a 10-stop Tab pass 9 stops showed no visible focus change (no outline or shadow and ≤ 0.5% of the pixels around them differ).
