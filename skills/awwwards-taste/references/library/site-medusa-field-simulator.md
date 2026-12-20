# Instrument simulator — everything on screen is a pure function of one scrubbable playhead

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its design, copy or name.

- **id:** `site-medusa-field-simulator` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** app
- **axes:** pale aqua instrument lab · 3 · Workbench · Single-playhead procedural 3D + derived HUD
- **recognition:** none claimed · **tech seen (prompt):** single HTML, vanilla ES module, three.js 0.170 import map, RoomEnvironment/BufferGeometryUtils; no images, video or model files

## Mechanism (one sentence, no style words)
A fully procedural machine floats in a fixed WebGL canvas while one looping timeline playhead drives its pose, the camera, disassembly states and every HUD gauge; the visitor scrubs or jumps the playhead, pauses it, drags to orbit, toggles exploded/labels/wake/turntable, and projected labels track parts.

## First viewport
Pale aqua-white instrument dashboard: procedural glass-and-metal jellyfish centred, side glass cards with pressure chart, load bar, battery, attitude dial, arm bars and subsystem pills, bottom assembly rail with sections, top-left mode/log card. No hero photograph, no forces marketing nav.

## Journey or states
25s tour split into 11 named sections (optics, bell, pump, arm, siphon, teardown, reassembly, departure...). Rail click/drag scrubs `playT`; assembly buttons seek; Space toggles play; drag orbits camera; toggles override timeline values until the next section starts. Section changes flip labels and subsystem pills.

## Layout and navigation
Full-viewport canvas + rem-scaled HUD (`html font-size: min(.78125vw, 1.3889vh)`, 10px at 1280×720). Phone hides side cards/load/meta/helper rows and moves assembly rail and log card; camera distance scales with portrait aspect.

## Type, colour, material
Inter 500–700 + JetBrains Mono 400–600; pale aqua ground, ink/teal/coral, white glass cards at 72% with 10px backdrop blur; tiny mono labels (a contrast risk at 5.6–7px).

## How it is made
100% code: lathe bell profile, extruded gears, petal pivots, iris blades, telescoping siphon stages, 8 arms × 28 links updated as 7 InstancedMeshes per link via quaternion chain solver, 90 instanced bubbles, orbital line rings, procedural canvas shadow; glass patched with Fresnel alpha; PMREM RoomEnvironment; Neutral tone mapping, 2048 shadow map, DPR cap 1.75.

## Motion and interaction
`apply(t, wall)` + `hud(t)` each frame; an 18-property keyframe table sampled with smoothstep; section table carries mode/logs/flags; manual toggles clear on section change; orbit damped `.12`; HUD values derived analytically from `t` (pressure with beat envelope, load bar, battery drain, lagging pressure trace, dial, arm bars, subsystem status); 3D anchor matrices project to clamped DOM labels with SVG leaders. Prompt contains no reduced-motion handling (skill must add).

## Take / do not take
- **Take:** single-playhead architecture making scrubbing exact both ways; code-built machine with zero media assets; HUD values derived from the same timeline; projected DOM labels on 3D anchors; exploded/teardown state as timeline override flags.
- **Do not take:** jellyfish machine design, instrument copy, aqua palette, tiny type.

## Known weaknesses
No reduced motion for an autoplaying moving WebGL tour; slider role lacks keyboard handler/aria-valuenow; tiny low-contrast mono labels; no WebGL/no-JS fallback; heavy per-frame GPU cost with no quality tier or offscreen pause; 7.2k-word prompt embeds full code.
