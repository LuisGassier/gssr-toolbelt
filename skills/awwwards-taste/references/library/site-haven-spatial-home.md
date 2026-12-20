# Spatial home dashboard — glass widgets alter the live room plate behind them

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its room media, copy or name.

- **id:** `site-haven-spatial-home` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** app
- **axes:** warm spatial glass over sunlit room · 2–3 · Workbench · Multi-widget dashboard over a looping plate
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS; inline SVG, pointer capture, rAF; one looping video plus stills

## Mechanism (one sentence, no style words)
A full-screen room video sits behind a floating frosted dashboard whose controls change the room live: the brightness slider dims the footage and sun glow, a dragged SVG dial sets temperature, room tabs wipe the camera feed and re-animate cards, and a scene button runs several controls at once.

## First viewport
A sunlit living room clip fills the screen; a frosted window flies in from depth holding a live-camera tile, pill tab bar, icon rail, dial, scene pill, brightness, vacuum, lights and music cards; pointer movement tilts the UI stage and shifts the room slightly.

## Journey or states
Four room tabs (living/kitchen/bath/bedroom); drag thermostat and brightness with pointer capture; toggles for lights/vacuum; "Morning" scene triggers ripple + sun spin + lights to 86% + thermostat 22° + music + toast; expand camera tile; music play/next/prev with 1s tick and auto-advance; vacuum fills at 2%/s then docks.

## Layout and navigation
Fixed 100vh desktop with 1rem = min(100vw/144, 100vh/81); ≤900px page scrolls, parallax off, window becomes a two-column card grid (camera full width, dial full width, tabs horizontal scroll, rail hidden).

## Type, colour, material
Manrope 400–700; white/ink type over glass `backdrop-filter: blur(28px) saturate(1.35)`; room clip supplies the warm palette; dark dim layer `#1b1a14` max 0.28 opacity driven by the brightness slider.

## How it is made
One generated 10s looping room clip (reused full-bleed and cropped 1.35× inside the live tile with scanline overlay and REC clock), poster and three room stills plus three album covers; all UI is inline SVG/CSS (270° arc dial with 31 ticks, pointer-angle mapping); no 3D.

## Motion and interaction
Brightness maps to dim opacity over 1s; parallax `sx/sy` lerp .05 moves room 18px/12px and tilts UI ±4°/3°; dial value eases 700ms; room switch wipe + title roll + card dip + toast; intro unblur + fly-in 1.4s; toast 2.4s; reduced motion is absent in the prompt (skill must add). `?rec` provides a cursor circle and clock-stepped videos.

## Take / do not take
- **Take:** independent widget state bound to a live background plate; control→scene coupling (slider dims footage); SVG dial with pointer capture; room-switch choreography; two-column model reflow; `?rec` deterministic video step hook.
- **Do not take:** the room footage, album art, OS-device glass imitation, brand/copy.

## Known weaknesses
No reduced motion, accessibility/keyboard alternative for drag controls, or acceptance checklist; white text on glass over bright video risks contrast; heavy blur + full-bleed video; CDN media dependency; `?rec` only freezes video stepping.
