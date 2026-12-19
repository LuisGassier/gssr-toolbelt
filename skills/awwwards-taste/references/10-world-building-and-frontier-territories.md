# World-Building and Frontier Territories

## Contents

- 1. Name the rut first
- 2. Seven concrete visual systems (≥3 material families)
- 3. Three complete directions, not three palettes
- 4. Comps before code (mandatory on Explore / redesign)
- 5. Frontier territories bank (starter worlds, not costumes)
- 6. How the world flows into the rest of the build

Style families in `01-style-atlas.md` are useful vocabulary, but **family ≠ world**. "Dark-tech
HUD" or "Swiss kinetic" is a costume any generator can put on. A world is a concrete cultural
place with its own material, typography, artifacts, rituals, rules and refusals. Build worlds,
not families.

Run this before writing any layout or code on a new/redesigned showcase, landing or
experience surface.

---

## 1. Name the rut first

Write two sentences:

- **The category page:** what does 90% of this brief's category ship? (e.g., agency → dark
  hero with big caps, services rows, process index, cases accordion, contact console.)
- **The predictable opposite:** what does the "edgy" AI default ship? (e.g., neo-brutalist
  mono, or paper editorial with serif italic and grain.)

Both are ruts. Keep them out of the candidate list, or spend at most one candidate on the
brief's literal metaphor. The rest must come from elsewhere in the audience's real world.

Operational tools (dashboards, SaaS, portals) have the same pair: the category page is a
sidebar + KPI cards + table (usually blue/grey, or dark with neon HUD); the predictable
"original" answer is the opposite costume — cream paper, wood texture, stamps, ribbon,
handwriting font, hand-drawn map, often staged as a physical object on a desk. The second is
more dangerous because it looks warm and detailed and fools a model jury. None of these looks
is banned: glass, HUD, skeuomorphism, editorial, brutalist and minimal can all be
award-level. What is banned is picking a look as a substitute for an idea. The test is
whether the metaphor changes how the product is structured and operated (a real mixing desk
where each channel is a live track; a ledger whose rows, folios and seals are the data model
and every action writes there) and survives all states and 390px.

If a brief that reaches you lists props ("cuaderno rayado, letra a mano, sellos, casetes,
papel de estraza"), treat it as mood, not a mandate: rebuild the world from the product's
mechanism, data and the audience's work, and let the material earn its place by changing
structure. Do not pass a prop list on to the next builder as if it were the idea.

Also write: **mechanism** (what this product actually does, in one sentence), **audience's
real scene** (where/when/with whom they use it), and **cultural home** (what visual and
material traditions surround that scene — print, instruments, places, music, architecture,
data graphics, signage, films, rituals).

---

## 2. Seven concrete visual systems (≥3 material families)

List **7** concrete visual systems, artifacts, places or rituals the audience knows by heart.
For each write one line on why it fits the mechanism and one on how it looks (ground, colours,
type voices, signature mark). Spread across at least **three material families** — print /
editorial, technical / diagrammatic, film / photography, architecture / interiors, fashion /
textile, music / broadcast, cartography, botany / natural history, stagecraft, craft / analog
tools, civic infrastructure, games / early computing, food / hospitality.

Rules:

- **Tools the audience operates count as rut** (a terminal, dashboard, console, code editor,
  control panel handed to the visitor comes back as a costume). On a showcase surface, at most
  one candidate may come from the audience's tools.
- Near-duplicates count once.
- Ask: **what did this world look like before websites?** Posters, manuals, ledgers, plates,
  tickets, specimen cards, signage, maps, instruments, title cards. Borrow structure and
  behaviour, not just a texture.

Example for a software agency (not a prescription): print-shop proof sheets; an engineer's
treatise with engraved plates; a film title sequence/shorcut; civic wayfinding signage;
cartographic survey; museum exhibition catalogue; ticket/ledger/commission sheet. Note how
none of those is "a dark website with a 3D orb".

---

## 3. Three complete directions, not three palettes

Each direction joins **one world** + **a first-viewport experience** + **a visitor path** +
**a signature move**:

1. **Name + world** (2–4 words, concretely rooted).
2. **Thesis** — what the site *is* and how that expresses the mechanism.
3. **First viewport** — what fills 1440×900; what the visitor sees and understands in 3s.
4. **Visitor path** — the sequence of acts and their **scroll mechanics** (as many as the story
   needs, often one; see `awwwards-motion` 09).
5. **Signature 3D / WebGL moment** — if any — chosen asset-first or shader-first; never a
   primitives kit. If the world doesn't need 3D, say so and put the craft into type, layout,
   imagery, motion or print behaviour.
6. **Interaction move** — content-derived, not a HUD/console costume.
7. **The weird constraint** — one rule only this world would produce (e.g., type set only on
   a strict rule grid; every chapter is a plate/sheet with a margin note; colors separated
   like a 2-ink print run; images only appear as halftone plates; horizontal travel only
   inside chapters; handwritten annotations never in the title...). This is what makes it
   ownable.
8. **Refusals** — five things this direction never does (and the category/AI tells it leaves
   behind).
9. **Honest risk / cost** — what might fail; what assets and effort are needed.

At least one direction must be genuinely risky/strange; all three must be executable with the
available assets and tools at high craft. If a direction needs real photography or a custom
3D asset you cannot produce/licence, either choose another world or design a medium you can
execute exceptionally (typography, print graphics, shader, SVG/Canvas diagrams, public-domain
archival imagery, procedural print plates).

For comps, "different worlds" means different **material, composition, light, interface
structure and focal carrier**. Each comp needs its own focal asset and its own copy angle:
never paste the same map, illustration, screenshot or copy block into three layouts and call
it a choice. If the three comps could be swapped by changing background and chrome, they are
one world in three costumes — make a new one (the gate records `--world`, `--form` and
`--focal` and rejects repeated form/focal).

Then run the **filter** on each:

- **Obviousness:** would a model trained on 2024–2026 web design output this as its first
  guess? If yes, reject or mutate the world.
- **Logo test:** could this belong to any other agency/product?
- **Costume test:** are we using the world's surface (props, words, labels) without its
  structure (composition, sequence, material behaviour)? Go deeper.
- **Cost test:** can you execute the hero and the signature act at reference quality in the
  available time and assets? If not, simplify the world, not the craft.

---

## 4. Comps before code (mandatory on Explore / redesign)

Before building the page, produce **2–3 comps / style frames** at 1440×900 for the chosen
direction (one hero, plus optionally one interior act). Use:

- the image-generation tool if available (see `assets/templates/mockup-prompt.md`), or
- a quick static HTML/CSS style frame screenshotted with a browser, or
- a real reference image + marked-up layout board when generation is unavailable.

Analyze each comp like a creative director: composition, type scale and line breaks, palette
and material, imagery/3D treatment, focal hierarchy, density, what it promises for the scroll
story. Revise the comp before writing production code. A comp that looks like the category
rut fails; a comp that only looks good as a static poster fails the scroll story.

In **Direct** mode, still write/sketch the comp internally (or generate one frame) and state
its composition decisions in the direction card.

---

## 5. Frontier territories bank (starter worlds, not costumes)

Use when the obvious families feel exhausted. Each entry gives material world, signature cues,
and a frontier opportunity. You may blend one host + at most two guest traits on one axis.

| Territory | World & material | Signature cues (structure, not props) | Frontier scroll/3D opportunity |
| --- | --- | --- | --- |
| **Print shop / risograph archive** | Ink on paper, proof sheets, registration, overprint | Two/three spot inks, overlap multiply, crop marks, folio margins, misregistration as rhythm, type as poster | Scroll as print run: layers print over each other; 3D textured paper sheets/plates in depth or halftone shader |
| **Technical treatise / patent archive** | Engraved plates, annotated figures, footnotes, imperial folios | Plate numbers + captions as real structure, diagrammatic images with callout letters, dense marginalia, serif body + condensed caps | Camera moves across a 3D "stack of plates"; exploded diagrams that assemble via scroll; type as figure labels |
| **Film title sequence / one-take** | Cinema frame, credits, timecode, cuts, title cards | Letterboxing, rhythmic typographic cuts, sequence credits as content, montage pacing, one continuous camera idea | Scroll = film time: pinned horizontal/zoom transitions, title cards morphing into content, 3D typographic corridor |
| **Wayfinding / public signage** | Enamel/transit signage, pictograms, route diagrams | Arrows as real navigation, strict colour coding, grid modules, oversized directional words, map strips | Scroll as route/line: sideways transit, stations as chapters, signage planes in 3D space with parallax |
| **Cartography / survey** | Nautical charts, contour maps, legends, rhumb lines | Scale bars, bearings, contour density as texture, coordinates *with real meaning*, annotations | Scroll as expedition: map pans/zooms, 3D terrain/contour shader, route trace revealing content |
| **Museum exhibition / catalogue** | Vitrines, wall texts, plates, rooms, labels | Room sequence, object labels, generous wall space, large plate images, caption typography | Scroll as rooms; 3D plinths / hanging frames / image planes with real artifacts (CC0 museum images) |
| **Instrument maker / optics** | Brass, lenses, scales, measuring tools, specimen drawers | Precision rings/scales that encode real values, circular dials, engraving patterns | Scroll-driven optical distortion/lens shader, 3D lens/glass composition, real measuring diagrams |
| **Botanical / natural-history archive** | Herbarium sheets, specimen plates, Latin labels, dried colour | Specimen card composition, fine line drawings, tape/staples as real marks, systematic taxonomy | Specimen sheets stacking/overprinting; scroll as taxonomy; shader "ink" reveals |
| **Stagecraft / scenography** | Flats, lighting cues, wings, scene changes, cue sheets | Script/cue columns, colour-gel lighting, black-box spatial drama, scene titles | Scroll as scene changes: flats sliding in 3D, lighting cue transitions, mask wipes |
| **Trade catalogue / hardware ledger** | Numbered parts, exploded diagrams, invoices, stamps | Parts lists, prices in tables, stamp reds/blues, order forms as real documents | Scroll as assembly/parts list; horizontal index; 3D exploded diagram from drawings; order form as receipt |
| **Civic broadsheet / classifieds** | Front pages, columns, headlines, notices, stamps | Headline hierarchy, column grids, public notices, stamp overlays, real typographic density | Scroll as edition/page turns, horizontal front-page strip, type-driven acts |
| **Fashion editorial issue** | Masthead, spreads, captions, inserts, cover lines | Extreme editorial layout, image cropping, pull quotes as typography, page folios | Horizontal page-turning act; image planes with displacement/halftone in 3D |
| **Early computing manual / GUI archaeology** | Mainframe manuals, paper tape, pixel grids, floppy labels | Manual diagrams, monospaced only where it's real data, pixel/bitmap as artifact — not a fake terminal skin | Scroll as boot/manual chapter; real device/paper planes in 3D; careful: terminal costume is rut |
| **Water works / civil hydraulic signage** | Concrete dams, steel sluice gates, painted stencil numbers, staff gauges, canal cross-sections, turn tickets | Live hydraulic schematic as the page; level as type/fill; gates as real controls; proportions encode flow | Scroll/operation as water distribution: gates open, levels move, parcels flip state in a full-bleed cross-section |

---

## 6. How the world flows into the rest of the build

- **Direction card** records: world/territory, rut left behind, weird constraint, refusals,
  scroll composition summary, 3D role/approach, comp path, asset plan.
- **Beat sheet** names each act by its world object (e.g., "Plate I", "Scene 2", "Folio 03"
  only if numbering is real in that world) and the scroll mechanic that moves between acts.
- **Typography/color** come from the world's material logic (see `02`/`03`) — not from a
  generic dark/light default.
- **Copy** uses the world's language only where honest: real labels/captions/terms; never
  fake telemetry or invented stamps. See `05` for anti-AI copy rules.
- **Craft floor** (`09`) applies always; the world never excuses unreadable text, broken
  keyboard paths, jank, missing states or fake claims.
