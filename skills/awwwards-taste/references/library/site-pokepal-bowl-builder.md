# Bowl builder — grab ingredients with a glove cursor, paint sauces on canvas, print a receipt

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its sprites, copy or name. Recipe: `pokepal`.

- **id:** `site-pokepal-bowl-builder` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** flow
- **axes:** playful top-down food counter · 2–3 · One stage · Drag/drop assembly + painted strokes
- **recognition:** none claimed · **tech seen (prompt):** single HTML/CSS/JS, no frameworks; Canvas2D overlay, inline SVG cursor, transparent sprite sheets

## Mechanism (one sentence, no style words)
The visitor grabs food portions from steel pans with a rubber-glove cursor and drops them into a bowl (rice first, then toppings that clamp and nudge inside an ellipse, then sauce drawn as pointer strokes), adds a side, and tops it off to trigger a garnish rain, a printed receipt and a checkout confirmation.

## First viewport
A closed branded takeaway box on a brushed-steel counter with a headline; clicking the box or button opens a contained 16:9 top-down builder: eight pans on the left, teal bento bowl on the right, a step bar and a hint toast.

## Journey or states
Ordered state machine: intro → builder (rice → toppings max 8 → sauce strokes → one side) → "Top it off" → ~90 garnish pieces → receipt slides in with line-by-line print and live total/pickup-delivery (+fee) → checkout card over blurred page → confirmation tick, order number, reset. Undo/Cmd-Z pops a snapshot; Esc returns a held item; wrong item/target flies back with a corrective toast.

## Layout and navigation
Fixed contained 16:9 scene: `--u = min(100vw, 177.78vh)/100`, a 1440-wide window shows 1440×810, uniform scale on phone (no reflow). Scalloped coral nav; gloves fixed to pointer; step bar tracks progress; receipt and checkout card are floating overlays.

## Type, colour, material
Lilita One display, Fredoka UI, Caveat Brush stickers, Courier Prime receipt; teal bento, coral gloves, steel/cream palette; sprites get `drop-shadow` (never `clip-path`, so shadows never crop).

## How it is made
Nine generated transparent sprite sheets (counter background plus eight sheet groups with exact crop boxes); CSS `background-size`/`position` cropping; Canvas2D sauce layer clipped to the rice ellipse with dark under-stroke, colour stroke and highlight; inline SVG glove with open/point/grab states.

## Motion and interaction
Drop geometry clamps to bowl ellipse, nudges from existing piles (min gap .38), y-sorts, squash-lands; sauce strokes <4 points discarded, bottle tips −158° while drawing; toast 1.6s; receipt print 110ms/line, total count-up 450ms, card spring; garnish particle rain. Prompt has no reduced-motion handling (the skill must add it).

## Take / do not take
- **Take:** ordered flow state machine with guards and corrective toasts; dual drag and click-click path; drop clamping/nudging/stacking; pointer-painted canvas layer over DOM; receipt/checkout finale; undo stack; glove cursor as optional skin.
- **Do not take:** poke brand, food sprite art, copy, receipt design.

## Known weaknesses
No reduced-motion or accessibility (pointer-only painting/placing, no keyboard path, toasts not announced); phone only uniformly scales a 16:9 stage with tiny targets; nine large sheets; drag conflicts with touch scrolling; checkout validation thin; acceptance lacks viewport sizes.
