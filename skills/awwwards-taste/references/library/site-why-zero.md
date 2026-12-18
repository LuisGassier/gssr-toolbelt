# why.zero.university — you draw a zero with the pointer to open a pastel mythic world where a green glass hand reaches for a human one

> **Draft.** Measured facts from `teardown.mjs --deep` with `--do '[{"wait":4000},{"circle":[720,450,220],"ms":2000},{"wait":5000}]'` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude from the teardown and the filmstrip; the owner should review. Awwwards award listed by the research pass as Site of the Month (September 2026) but **not verified here**. What lies past the "TAP / HOLD" prompt is **not measured**.

- **id:** `site-why-zero` · **kind:** site · **url:** https://why.zero.university · **captured:** 2026-12-18
- **surface:** experience (a product beta: "Join Beta", XP, "Beta is open to everyone") · **axes:** soft photographic / pastel with a glossy 3D hand over a painted landscape · realism 3 · gated virtual-scroll sequence · gesture (draw, tap, hold) + scroll-linked
- **tech seen:** GSAP, ScrollTrigger, three.js, Draco / KTX2 / GLTF (bundle) · one fixed WebGL2 canvas 1440×900 · listeners: `pointermove`, `pointerdown`, `wheel`, `touchmove`, `keydown`

## Mechanism (draft)
The first screen asks you to draw a continuous circle with the pointer; once it closes, one fixed WebGL stage plays a sequence of scenes driven by wheel and press-and-hold, while a persistent HUD counts XP and a ruler.

## First viewport
Gate (not shown in the cards' hero without `--do`): "DRAW A ZERO" in a mono face over a pale ground. After the gesture (`hero-1440.png`): the script-and-serif lockup "You Believed" in desaturated teal on white, a hand-shaped cursor, a ruler with "-100 BZ" at the top centre, "82 XP" top-right, a collapsed chevron top-left, and a docked glass control bottom-centre: a "Beta is open to everyone. Start now" pill over a black "Join Beta" button with an avatar and a menu. No H1 in the DOM. Page: 1 viewport, no page scroll (virtual).

## Journey (from the strip, 81 steps, page never came to rest)
"You Believed" on white → the scene opens into a painted meadow with a pond, ruined columns and god rays; a glossy lime-green 3D hand enters from the left, a photographic human hand from the right, with the word "JOB" in script passing between → both hands settle reaching toward each other with a ring prompt "TAP / HOLD" between the fingertips, pink petals drifting in front (the strip loops here: the tap-and-hold step was not sent). The XP counter in the corner goes 82 → 100.

## Layout and navigation
- Fixed: `div#bg-gradient` (1440×900), `canvas#webgl` (1440×900), `div#ui-container.nav-black` (1440×900), a 56×56 control, `div.eg-track.has-glass` (436×58, the Join Beta dock).
- Navigation is the HUD: audio toggle, menu, XP, "Join Beta"; the story advances by gesture, not by links.
- At 390px: a menu button `button.mtl-menu-item`; no horizontal overflow; the 390 strip shows a loader counting to "99" (`div#pre-canvas-99`), a different entry from the desktop gate.
- Scroll measured: virtual scroll (high; `scrollY` stayed 0, 41.07% of pixels change per wheel step); WebGL scene driven by virtual scroll (medium); about 7 DOM elements transformed per step. Files fetched while scrolling: 0.

## Type, colour, material
- Display: a script/serif lockup (STK Bureau Serif 400) and "Supply Sans" 700 at 150px for the loader number; labels in PP Supply Mono 10–17px uppercase with 1px tracking; UI in Google Sans Flex 13–16px/500 and Google Sans Code 20px for the gate prompt.
- Colours: body `#1c4839` (deep green, behind the canvas), light stage white with teal type; text `#ffffff`, `#141414a6`, `#2d6a54`; glass UI uses `backdrop saturate(1.2) blur(5px)`, `plus-lighter`, `overlay`, `color-burn`.
- Radii 999px ×30, 32px ×9, 50% ×5 · shadows are an inset-highlight glass recipe (white 0.5–0.8 alpha insets) rather than drop shadows.
- Reading: pastel, airy, painterly; the saturated green hand is the single hot colour; the HUD is frosted glass.

## How it is made
68 requests, 10.2 MB: Fetch 34/8.1 MB and XHR 14/1 MB (KTX2 atlases and GLBs streamed), Script 2/528 KB, Font 5/134 KB, Media 2/294 KB. Heavy assets: `world.ktx2`, `human_hands.ktx2`, `garden-godrays.ktx2`, `texts.ktx2`, `fancy_hand_2.glb`, `human_hand_1.glb`, `human_hand_2.glb`, `stage2_glass-shatter.glb`. Reading: the world is texture atlases (compressed KTX2) with a few hand models in front; a Blender-free route is a layered 2.5D scene (painted plates plus one glossy hand built in code, lit by an HDRI) with petals as instanced sprites.

## Motion and interaction
- CSS: `color 0.4s ease` ×5, `background 0.2s ease` ×4, `color, background, border-color 0.6s ease` ×3 (the glass dock), `transform 0.2s ease` on "Start now". @keyframes 9 (xpStrokeGlow, xpFlashWhite, xpFlashBlack, next-btn-ripple, scroll-indicator-bob, hud-status-shimmer, scroll-ruler-nav-spin).
- Ambient life: 0.03% of pixels change in 1.2 s untouched (still until you act); rAF 143/s at idle (the render loop runs); audio contexts 2.
- **Cursor:** native hidden everywhere (`cursor:none` ×221), drawn in the scene: a small hand glyph that follows the pointer.
- **Hover:** "Toggle audio" fill 0.45 → 0.55 alpha (0.6s); "Start now" lifts 1px (0.2s).
- **Keyboard:** 10 Tab presses reach 9 stops; focus lost 1×; every stop has a visible indicator.

## Take / do not take
- **Take:** a first gesture that asks for a shape instead of a click (draw a circle) and teaches the interaction vocabulary; a single persistent HUD (XP, ruler, audio) that frames every scene; frosted-glass docked controls with an inset-highlight recipe; one saturated object against a desaturated painted world; counters as pacing.
- **Do not take:** the Creation-of-Adam hands, the copy, the teal/green palette, the XP gamification as is, the pre-canvas "99" loader number.

## Known weaknesses (measured)
- LCP 400ms · CLS 0 · long tasks 5 (longest 604ms).
- No-JS: 2 characters of text, no h1 · reduced motion: 7 animations run, rAF 134/s, 0% of pixels change → a loop runs with nothing visible.
- Accessibility basics: h1×0 · links without a name 2 · skip link no · no landmarks; the gate needs a continuous pointer stroke, with no alternative seen.
- **Not measured:** everything after "TAP / HOLD" (use `{"hold":[x,y],"ms":…}` to continue). Measured after the draw gate, so weights are post-gate.
