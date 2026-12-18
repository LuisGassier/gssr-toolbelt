# no.merci-michel.com — a click-fighting arm-wrestling game is the whole site: enter the arena, type a nickname, mash to win, lose to a leaderboard

> **Draft.** Measured facts from `teardown.mjs --deep` with a `--do` gesture (click Enter, type a nickname, press Fight; 2026-12-18). Mechanism, journey and take / do-not-take are a first reading by Claude from the teardown and the filmstrip; the owner should review. Awwwards award listed by the research pass as Site of the Day (2026-12-16) but **not verified here**.

- **id:** `site-no-mercy-michel` · **kind:** site · **url:** https://no.merci-michel.com · **captured:** 2026-12-18
- **surface:** experience (a game that carries a studio's brand: "by Mersi-Michel", free stickers) · **axes:** glossy 3D toy-like cast on flat colour fields · realism 2–3 · gated state machine (lobby → versus → rounds → result) · gesture (rapid clicks) driving a real-time 3D scene
- **tech seen:** Draco / KTX2 / GLTF (bundle) · canvas contexts: webgl, webgl2, 2d · listeners: `mousedown`, `mousemove`, `keydown`, `wheel`, `touchmove`

## Mechanism (draft)
There is no page: one full-screen WebGL stage is a state machine of screens, and the only input that matters is how fast you click while two 3D arms push against each other.

## First viewport
Before entry (`hero-1440.png` without `--do`): a dark blue radial field with one orange pill button, "Enter THE ARENA", slightly rotated and with a hard extruded shadow. No H1, no nav. After the gate sequence (`hero-1440.png` here): a lit boxing ring, a 3D orange "NO MERCY" sign with neon script "Michel", two tattooed arms locked in a handshake, a nickname field with an orange "Fight" button, a marquee banner "FREE STICKERS —" with the studio mark, a sound toggle and a "TOP 10 Winstreak" tab bottom-right. Page: 1 viewport, 4 sections, no page scroll (virtual).

## Journey (from the strip, 25 distinct steps, 16 kept)
Nickname screen: arms inside a ring with "CLICK FAST TO WIN. TOO SLOW, AND YOU LOSE." (the player's name appears as "Spectacular LUIS") → "VS" against a named opponent ("Featherweight MIMIE", winstreak 7) → "FIGHT" → rounds with a clicks-per-second counter for each side and a pressure gauge (6.4 CPS vs the player's 0.00 when idle) → "ROUND 2" → the scene desaturates to red as the player's arm collapses → "YOU SUCK — we are not surprised at all" → "Wanna play again? YES / NO" with the leaderboard tab and sticker banner back. The strip ends in a loop on that last screen. The strip only shows the losing path (no clicks were sent), so the win screen is unseen.

## Layout and navigation
- Fixed: `aside.logo` (211×119), `div.header` (1400×49, the banner), `section.page.page-lobby` (1440×900), `div.reactions`, `div.floating-texts.cheers` and `.boos` (1440×900 each, overlays for crowd reactions).
- Navigation is the state machine itself: Enter → nickname → Fight → rounds → Yes/No. The leaderboard is a docked tab, the sound toggle and "Click here!" banner stay on screen.
- At 390px: no menu button; horizontal overflow no; the `--do` coordinates are desktop ones, so `strip-390.png` shows only the gate.
- Scroll measured: virtual scroll (high; `scrollY` stayed 0, 78.1% of pixels change per input step), canvas/WebGL scene driven by input (medium). Files fetched while playing: 4 requests, 374 KB.

## Type, colour, material
- UnitedSansRegular 900 uppercase (86px player name, 30px prompts, 18px labels) + UnitedSansCondensed 900 (22px, 3px tracking, the banner) + Cetary 100 (a thin script for "Spectacular", "by", "Wanna play again?"). Sizes in use: 86, 57, 31, 22, 18, 11px.
- Colours: `#59a7d3` (ring blue), `#469dce`, white, `#555555`, plus an orange (the pill, the sign) carried by the 3D assets. The loss state swaps the whole scene to dark red.
- Radii 9px ×1 · shadows: drop-shadow(rgba(0,0,0,.35) 0 3px …), backdrop blur 10px · blend: mix-blend-mode used.
- Reading: toy-like glossy 3D (arms, sign, ring) with hand-lettered script and heavy condensed caps; the colour of the entire stage changes with the game state.

## How it is made
240 requests, 12.5 MB (Image 185/7.8 MB, Fetch 22/1.1 MB, XHR 11/2.8 MB, Script 3/613 KB, Font 4/74 KB); heavy assets: `arm.glb`, `accessories.glb`, `ring.glb`, `logo.glb`, `envmap.hdr`. Third parties: `identitytoolkit.googleapis.com` (sign-in) and a cloud function for the 10-year campaign (leaderboard). Reading: four small GLB props and an HDRI carry the 3D; the 185 images are the many sprite/atlas frames. A Blender-free route: pre-rendered sprite sheets for the arm poses driven by one number (the pressure value), with the same state machine in the DOM.

## Motion and interaction
- CSS transitions: `transform 0.3s cubic-bezier(0.55, 0, 0.1, 1)` ×2, `transform 1s cubic-bezier(0.86, 0, 0.07, 1)` ×1, `scale, color 0.5s cubic-bezier(0.19, 1.51, 0.29, 0.99)` (overshoot) ×1. @keyframes 37 (fadeIn, fadeOut, fadeOutScaleOut, reflection, brutalApparition, appearDot, appearFlash, introLeft).
- Ambient life: 2.47% of pixels change in 1.2 s untouched; rAF 121/s at idle; audio contexts 2.
- **Cursor:** custom image cursors in CSS (`cursor:none` somewhere), no DOM follower; cursor states for auto, pointer and pointer-active are SVG data-URIs.
- **Hover:** the "by" link changes outside computed style, 2.99%.
- **Keyboard:** 10 Tab presses reach 8 stops; focus lost 2×; 1 stop without a visible focus change; the first stop is an unnamed button.

## Take / do not take
- **Take:** a site that is one input verb (click as fast as you can) with immediate numeric feedback; a state machine of full-screen scenes where colour and lighting change with the state; a taunting result screen as brand voice; a leaderboard as the reason to return; overshoot easing on UI pops.
- **Do not take:** the arms, the ring, the copy ("YOU SUCK"), the orange/blue palette, the sticker give-away, requiring a nickname before anything shows.

## Known weaknesses (measured)
- LCP 256ms · CLS 0 · long tasks 3 (longest 266ms).
- No-JS: 19 characters of text, no h1 (`nojs.png`) · reduced motion: 3 animations still run, rAF 120/s, 2.32% of pixels change in 1.2 s → still animating.
- Accessibility basics: h1×0 · buttons without a name 1 · skip link no · landmarks main · the game needs fast mouse clicks (no stated alternative).
- Measured after the gate sequence; the nickname and Fight steps need `--do` with `type` and `click` (a bare `--click-text` was not enough: the button ignores clicks while it animates in).
