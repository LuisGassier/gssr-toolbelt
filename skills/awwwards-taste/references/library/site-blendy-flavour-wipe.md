# Flavour wipe slider — a measured panel wipe swaps four flat-colour product slides while the layers land at different parallax speeds

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `blendy`.

- **id:** `site-blendy-flavour-wipe` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Flat pastel + cut-out fruit · 2 · One stage · Choreographed reveal (measured wipe + layer parallax)
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS, clip-path, Web Animations, canvas text measuring; no libraries

## Mechanism (one sentence, no style words)
Each slide is one flat colour with a giant word behind a centred bottle and floating fruit; changing slide covers the old one from its right edge on a measured coverage curve while it drifts left, and the new word, bottle and fruit slide in later at five different parallax factors.

## First viewport
Full-viewport flat pastel, a huge white word on one cap line behind a single bottle, five sharp fruit pieces at different heights and two big blurred ones in the bottom-left and top-right corners, a small white nav with a gliding underline on the active tab, a tracked label at bottom centre and thin arrows in the bottom corners. Nothing scrolls.

## Journey or states
Four slides in a loop. Tabs, arrows, arrow keys and swipe change slide (970 ms; clicks during a change are ignored); autoplay advances every 2.6 s and pauses for 6 s after any input.

## Layout and navigation
One 1440×900 design frame contained in the viewport (the backdrop colour fills the bars), with its own unit for the nav. Phones (≤ 820 px or portrait) scale the frame to show only its middle, move the tabs to a second row and drop the corner pieces.

## Type, colour, material
Poppins 700 for the word, sized by canvas-measured ink width with a long-word rule (tighter tracking, capped size); a rounded display face for the logo. All text white with a faint warm text shadow so it reads on yellow and pink. Four flat pastels. Soft floor ellipses under every object, one blur level for the corner pieces.

## How it is made
Four transparent 2048×2048 sheets, each a 2×2 grid (bottle, three fruit pieces); every piece is a CSS background crop of its sheet with a crop table, never separate files. No libraries.

## Motion and interaction
The wipe uses a 16-point coverage table with smoothstep between points (slow start, rush through the middle, long soft settle); incoming layers use easeOutQuad over the second half and keep counting past 1 so they land after the wipe. Fruit bobs ±7u with random durations and negative delays. An opening sequence slides the first slide's layers in and staggers the UI. Reduced motion: no wipe, no bob, no opening; autoplay still advances.

## Take / do not take
- **Take:** a coverage lookup table for a wipe; one parallax factor per layer so far things move less; a per-slide layout table of the same seven slots so art swaps without redesign; word fit by ink width.
- **Do not take:** the smoothie subject, the fruit art, the palette, the copy.

## Known weaknesses
Autoplay every 2.6 s is fast and continues under reduced motion; white text over pastel depends on a text shadow for contrast; no keyboard focus ring specified for the tabs; every piece is hand-placed per slide.
