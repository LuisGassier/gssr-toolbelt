# Frostgate dive — one scroll curve moves 13 cutout layers into one continuous camera dive

> **Draft, from the published build prompt, not a live teardown.** Numbers are the prompt's, not measured in a browser. Fictional subject; do not reuse its art, copy or name. Recipe: `frostgate`.

- **id:** `site-frostgate-dive` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** illustrated paper-cut winter · 2–3 · One stage · Scroll-linked layered parallax + camera dive
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/JS, Lenis 1.1.13 with manual `raf`, 13 full-frame cutouts reused in 19 `<img>` elements

## Mechanism (one sentence, no style words)
Scroll progress drives one monotone cubic curve shared by every layer, moving a stack of cutouts at different speeds until an arch's opening becomes a soft moving mask around the next scene and a cave.

## First viewport
A snowy lilac monastery at the top of stone stairs fills the stage; only a thin bottom navigation row, no headline or CTA. The illustrated scene is the hero.

## Journey or states
`s = 0` monastery → `s ≈ .42` ice arch rises into frame around a frozen lake and gate, prayer flags fade in → `s = 1` the arch scales 1.75× so its opening frames the cave and gate. Scrolling up reverses exactly.

## Layout and navigation
Sticky stage inside a 420vh `dive` section. All layers live in one 16:9 frame, cover-fitted; on tall screens the frame pans up partway. Navigation is the bottom row only, with a logo and links.

## Type, colour, material
Single Jost 500 navigation type; every other visual is illustration. Palette comes from the artwork; layer edges are hidden by a soft bottom fade and a moving soft mask on the arch opening.

## How it is made
13 full-frame 16:9 transparent cutout PNG/WebP layers at 2688×1520; 19 image elements by reusing stairs three times, people twice and splitting larch/mid/near into left and right halves. No WebGL.

## Motion and interaction
Lenis `lerp .085`, `wheelMultiplier .9`, own rAF. Every animated value is a monotone cubic Hermite spline through keys `0 → .42 → 1` (harmonic-mean tangent at `.42`, clamped ends). The cave group is visible only through a soft moving mask whose seal grows with arch scale; `visibility:hidden` when the mask is fully closed. Reduced motion sets the track to 100vh and freezes the scene at `p = .42`.

## Take / do not take
- **Take:** one shared spline for all layers; depth bands by repeating the same cutout with masks; an opening in an object becoming the reveal mask for the next scene; soft bottom fade to hide lifted cut edges; split halves to widen a layer without larger assets.
- **Do not take:** the monastery, lilac palette, prayer flags, illustration style, copy.

## Known weaknesses
Very high asset burden (13 registered cutouts, fragile mattes); moving mask and 19 masked DOM layers cost on low-end phones; no no-JS fallback; reduced motion offers only one frozen frame; no QA hook or acceptance checklist in the prompt.
