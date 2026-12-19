# artemiilebedev.com — a portfolio that opens as a split screen, a preview window beside a mono project index, and then lets the selected film take the whole stage

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-19) and a read of the 16-frame strip. Mechanism, journey and take / do-not-take are a first reading by Claude; the owner should review. The awwwards.com page lists it as a Site of the Day (date not read). The first screen has no page scroll; the wheel steps the list.

- **id:** `site-artemii-lebedev` · **kind:** site · **url:** https://artemiilebedev.com · **captured:** 2026-12-19
- **surface:** landing (an art director's portfolio) · **axes:** one 11px monospace over full-bleed film, black and grey · realism 3 · Split-world · a virtual scroll steps a list and swaps a film
- **tech seen:** GSAP, ScrollTrigger, Lenis, three.js (all in the runtime), jQuery, Webflow · no canvas measured · streamed video (HLS chunks)

## Mechanism (draft)
The page is one fixed screen with two halves — a grey half holding a white index card and a small preview window, and a black half holding the project list over a film — and the wheel moves a white selection bar down the list while the film behind it changes to that project's, until the film fills both halves.

## First viewport
`hero-1440.png`: the seam is at exactly 50% (a grey left half, a near-black right half). Top-left, a white card (name, "ART DIRECTOR & DESIGNER", links WORK · ALTER-EGO · JOURNAL · INFORMATION · ARCHIVE · CONTACT, EXPAND, "5 ONGOING PROJECTS", commissions email) over a dark preview window of a software project with a tag "SELECTED WORK". Right half: the meta line "CLARITY BEATS VOLUME." / "SERBIA, BELGRADE & NEW YORK" / a live clock ("02:21:24 CEST"), then a two-column list — name on the left, category and year on the right: PONDER AI · SOFTWARE · 2026; CANTOR8 · BUSINESS · 2026; A BETTER LOU · HEALTHCARE · 2026; FREQUENCY BREATHWORK · WELLNESS · 2026; GOOM GUM · MUSIC · 2025; MONOLITH STUDIO · TATTOO · 2024; HUNGRY TIGER · FOOD & DRINK · 2025; OXI INSTRUMENTS · MUSIC INSTRUMENTS · 2025 — and, behind it, a film of a person working. The selected row is a white bar. Bottom: "PRESS ESC FOR EFFECTS (?)", social links, and a dotted round button labelled "CLICK AND HOLD". Page: 1 viewport (virtual scroll), 2 sections.

## Journey (from the strip)
Each wheel step moves the white bar one row down and swaps the film behind the list: hands on a keyboard → a laptop with a blue UI → an orange molecular model → a website mock-up on a desk → a glass-and-teal tube sculpture (two frames) → a monitor showing a marble bust → a menu spread of curry dishes → a bar-and-label orange brand film → a dinner table "MADE FOR REAL LIFE" → close-up of an instrument panel. After the first step the film spans the whole viewport and the grey half is gone; the white index card stays top-left and the list stays right.

## Layout and navigation
- Fixed: `nav.fixed_menu` (the white card, 504×227), `header.fixed_top` (792×34), `footer.bottom_fixed` (677×35), a skip link, and `div#portfolio-esc-fx` (1440×900, the effects layer opened with ESC).
- Navigation: the list is the work; the card's links open the other pages; an EXPAND control opens the card. Breakpoints 479 / 767 / 768 / 991px; at 390px a hamburger (`a.h_link.menu_hamburger`) appears; no horizontal overflow.
- Scroll measured: virtual scroll (high; `scrollY` stays 0, 21.94% of pixels change per step), scrubbed video (high). Files fetched while scrolling: 5 requests, 3 MB.

## Type, colour, material
- One family, Fragment Mono 400, 10.4–12px, all uppercase, tracking −0.22 to +0.45px; no size above 12px. Everything is a label.
- Colours: `#010101` black, `#f1f1f1` off-white, body `#0a0a0a`, `#000000`; the film supplies all colour.
- Radii 2.1px ×4 · no shadows. Reading: a monochrome interface of tiny labels laid over saturated full-bleed footage.

## How it is made
129 requests, 24.8 MB: 70 XHR requests carry 23.9 MB (the streamed film in chunks from a video-streaming service), Script 32/514 KB, Image 14/168 KB, one 15 KB font. A person without Blender reaches it with plain streamed video, a state machine of the list index, and an effects layer (`div#portfolio-esc-fx`) that the ESC key toggles (what it draws was not seen).

## Motion and interaction
- CSS: `background-color, padding, border-radius 0.5s ease` ×8 (the selection bar), `transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)` ×6, `opacity 0.9s` ×6; 4 @keyframes (spin and the list loader).
- At rest: 76.05% of pixels change in 1.2 s (the film plays); rAF 184/s. Reduced motion: still animating (52.75%).
- Hidden controls: ESC opens an effects layer, "CLICK AND HOLD" is a held-press control; neither was tried.
- **Keyboard:** 7 `keydown` listeners; not measured.

## Take / do not take
- **Take:** a split as an opening composition (a preview and an index share the screen) that gives way to full-bleed film, so the seam is a stage direction, not a layout; the list as the only navigation of work with one white bar as the cursor; a single 11px mono voice so the footage is the only large thing; local-time clock and a place line as identity; named secrets (ESC for effects, click and hold) printed on screen as invitations.
- **Do not take:** the projects, the films, the copy, the grey and black palette, the clock's cities.

## Known weaknesses (measured)
- LCP 340ms · CLS 0 · long tasks 0 · but 24.8 MB of streamed video for one screen.
- No-JS: 594 characters of text and an h1. Reduced motion: still animating.
- Accessibility basics: h1×1 · links and buttons without a name 0 · skip link yes · landmarks header, nav, main, footer. Text at 10.4–12px.
- Not measured: the ESC effects layer, click-and-hold, the cursor, the 390px strip states.
