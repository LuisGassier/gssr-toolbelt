# booleansequence.niceunderground.xyz — "Click, wave, swap": clicking a two-value field sends a wave through it, the title turns into the field's symbols as it passes, and the palette swaps

> **Draft, a component card.** The component is the interactive hero field of booleanSequence. Its behaviour was read from the Awwwards element video "Click, wave, swap" (8.9 s, 12 frames at 2 fps; not republished) and the page's own hint text; the page was measured with `teardown.mjs --deep` (2026-12-19). **The click was not tried by hand**, so what happens on each click is the video's account, and timing and wave speed are not measured. The host page is listed on awwwards.com with a Developer Award (2026-12-18 listing); the element page is Awwwards' own showcase of the component.

- **id:** `site-click-wave-swap` · **kind:** site (a component inside a one-page site) · **url:** https://booleansequence.niceunderground.xyz · **captured:** 2026-12-19
- **surface:** component (a hero interaction) · **axes:** a grid of two-state cells in red/black, blue/white, black/white · realism 1 · One stage · click wave plus palette swap
- **tech seen:** GSAP, ScrollTrigger, Lenis, SplitText (bundle) · canvas 2D (two 1440×900 layers plus small ones) · no WebGL, no third-party libraries beyond those

## Mechanism (draft)
A full-screen field of small cells each holds one of two values (`+` or `−`, or `0` or `1`, or `>` or `<`), the giant title sits on top as a block of the same field, and a click anywhere starts a wave that flips cells outward while the title's letters are rewritten into the cell symbols as the wave crosses them.

## What the component does (video frames, in order)
1. **At rest** — blue cells on white, the title "boolean Sequence" in blue on a white block; top-right a small readout ("0/1", "pause") and a line "CLICK THE FIELD TO SEND A WAVE THROUGH IT".
2. **Click** — the title letters are replaced by `+ − + + − − + +` in the same positions ("+-+++-++ / --+-ence"); a thin circle appears at the pointer.
3. **Wave crosses** — the field flips to red cells on black while the title keeps being rewritten ("Sequen-+", "000lean", "boolea1 / 11111100"), with a pointer ring following the cursor.
4. **Settle** — the title comes back whole in red on black, and the grid is now the opposite palette.
5. **Next swap** — the symbol set changes from `+/−` to `0/1`; the field becomes white-on-black with digits; the title returns in white.
The three palettes seen: blue/white (+/−), red/black (+/− again), black/white (0/1).

## First viewport of the host page
`hero-1440.png` (red/black state): a header HUD ("boolean**Sequence**", "NICEUNDERGROUND · GENERATIVE VISUALS", top-right controls `+/−`, `0/1`, `>/<`, pause), a text box "A modern yin and yang. Two values, nothing else.", the hint line, the two-line title at ~160px in a heavy grotesque, a scroll cue bottom-left, a vertical progress bar of ticks right, and a line "contrasts that swap places, + never merge −". Controls measured in the DOM: fullscreen, save png, random, ⇅, pause, `+ / −`. Page: 23.5 viewports tall, 9 sections; scroll native, smoothed (Lenis).

## Layout and what carries it
- Fixed: `header.hud` (1377×35), a bits readout (25×127), `section#top.hero` (1440×900), a scroll bar (10×900).
- Scroll: pinned stages (high; 5 pins), scrubbed animation (high; 20 scrubbed triggers), a canvas on screen while scrolling (low). The page is a series of pinned chapters on the same cell field.
- At 390px: no menu button; the field has its own 355×646 canvases.

## Type, colour, material
- Archivo 400/700 for text and title (66px display, −2.6px tracking; the hero title ~160px), JetBrains Mono 11–15px for labels and hints.
- Colours are the two values of each palette (red `#e5001a`/black, blue/white, black/white) plus `#1a1a1a`; no gradients, no shadows.
- Reading: a binary field where colour is one bit, text is the other.

## How it is made
20 requests, 295 KB total (Script 8/82 KB, Font 2/120 KB, Image 1/73 KB). A 2D canvas draws the cell grid; the title is a DOM block; SplitText is in the bundle, so it is probably split into letters that GSAP rewrites (not confirmed). A person without Blender needs nothing 3D: one canvas, a distance-based wave function, a symbol set and a palette per wave.

## Motion and interaction
- 103 GSAP tweens alive at idle; `transform 0.45s cubic-bezier(0.7, 0, 0.2, 1)` ×9; `background 0.2s` ×7; one `blink` keyframe (`steps(2, jump-none)`).
- At rest: 29.64% of pixels change in 1.2 s (the field breathes); rAF 124/s; reduced motion: loop runs, nothing changes.
- Listeners: `pointermove` ×10, `pointerdown` ×4, `wheel` ×4, `keydown` ×2. **Cursor:** native plus a drawn ring (from the video); not measured.

## Take / do not take
- **Take:** a component that proves a system's rule in one gesture (two values, a wave, a swap); the headline as part of the field instead of floating over it, so the wave can rewrite it; palette as the state change (one bit of colour per wave); a hint line that names the gesture ("click the field…"); controls that expose the rule (switch the symbol pair, pause, random, save png).
- **Do not take:** the title, the `+/−` and `0/1` conceit as such, the red/blue/black palette, the copy.

## Known weaknesses (measured)
- LCP 412ms · CLS 0 · long tasks 0.
- No-JS: 4,161 characters of text and an h1. Reduced motion: the loop and 103 tweens do not stop being alive.
- Accessibility basics: h1×1 · links without a name 4 · skip link yes · landmarks header, nav, main, footer. A pointer-only gesture with a pause control but no keyboard route described.
- Not measured: wave speed and radius, click on touch, what keyboard focus does on the field, the video's source resolution.
