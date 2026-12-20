# The four art-direction axes

Boldness says *how far*. These four say *what kind*: **style** (material philosophy), **realism**,
**layout paradigm** and **motion philosophy**. They are recorded in the brief (`style`, `realism`,
`layout`, `motion`) when the user picks a direction, so every run states them instead of drifting
into whatever the model reaches for.

**They are derived, not picked from a menu.** Start from the concept's mechanism and world
(`world-building`): what is the thing made of, how is it organised, how does it move? The answers *are*
the axes. A style chosen first ("let's do glassmorphism") is costume; if removing it leaves the
same page, it was never a direction (idea-survival test, `craft-floor`). Each direction card states its
four axes in one short phrase each, so the user approves them by choosing the card.

The atlas (`style-atlas.md`) names whole families; this file is the independent vocabulary
underneath them. Use both only after the world is chosen.

## 1. Style: the material philosophy

| Style | Choose it when the world… | Made in code (when no Blender) by | The slop version to avoid |
| --- | --- | --- | --- |
| Flat graphic / poster | is printed, signed, stamped: the image *is* the type and shapes | SVG, CSS, one strong grid, real print texture as a CC0 scan | flat shapes + gradient blobs |
| Editorial print | is read: long-form, catalogue, archive | type system, rules, captions, halftone/grain scans | cream background + italic serif + small caps labels |
| Skeuomorphic (real objects) | has a physical object the user *operates* (a ledger, a rake, a console) | height-map shading in canvas/WebGL, instanced objects, CC0 PBR textures, one hard light | drop shadows on rounded boxes, "leather" texture on a card |
| Glass / translucent | has *depth to look through* (layers of data, a lens, a window) | `backdrop-filter` + a real image behind, thickness via refraction shader, restrained | purple gradient + blur on every card |
| Soft 3D / clay | is friendly, tactile, toy-like, for people new to something | procedural rounded geometry + MatCap/studio HDRI, one light, soft contact shadow | inflated 3D icons floating on pastel |
| Brutalist / raw | refuses polish on purpose: a collective, a protest, a tool for experts | system type, hard borders, honest layout, real content density | black boxes + hard offset shadows by reflex |
| Instrument / HUD | is *measurement*: telemetry, markets, control | canvas/SVG gauges driven by real data, monospace only for data | neon on near-black with glowing edges |
| Cinematic / photographic | is a place, a person, a product in light | CC0 photography/HDRI, shader grade, lens depth, long takes | stock hero video behind centred text |
| Collage / handmade | is crafted, personal, a zine | cut-out masks from real scans, paper textures, irregular rhythm | tape and sticky-note stickers as decoration |
| Organic / tactile | comes from earth, food, textile, growing things | noise-driven forms, real material scans, slow physics | beige + leaf icons |

## 2. Realism ladder

Each rung costs more to *produce*; pick the lowest that the concept needs, and check `production-pipeline`
phase 0 (producibility) before promising it.

| Rung | Reads as | Needs |
| --- | --- | --- |
| 0 Graphic | symbols, type, flat colour | design only |
| 1 Illustrated | drawn, stylised, consistent line | SVG illustration, or a code-built set; no photo |
| 2 Stylised-real | made by hand but *lit*: height, light, shadow, contact | computed normals or PBR textures, one light, contact shadows (the café's grains, the tile wall) |
| 3 Photoreal material | you could touch it | CC0 PBR + HDRI, real photo, or a model with real bevels (`awwwards-3d`) |
| 4 Cinematic | camera, lens, grade, depth of field, motion blur | rung 3 plus a camera path, grade shader, controlled exposure |

Photoreal *organic* subjects (ice, water, smoke, hair, skin, creatures) are outside what can be
produced here without a render farm: say so and offer the nearest rung you can finish well.

## 3. Layout paradigm

How far from navbar → hero → sections → footer, and what replaces them:

| Paradigm | What it is | Fits | Navigation becomes |
| --- | --- | --- | --- |
| Conventional | stacked sections | docs, dense reading | a bar (keep it only if it earns it) |
| Editorial grid | asymmetric columns, index + feature | catalogues, journalism | an index, folios, a contents plate |
| One stage | a single object or scene that re-forms | showcases, products, stories | the object itself, a progress device in the world |
| Canvas / map | pan and zoom over one surface | archives, portfolios, tools | position on the map, a minimap, search |
| Timeline / journey | ordered states along a path | narratives, onboarding, case studies | the path's own markers |
| Index + detail | list you open into a full view | portfolios, shops, libraries | the list, with shared-element transitions |
| Workbench | panels around a main object | apps, editors, dashboards | tool wells, command palette, tabs as objects |
| Spatial | rooms or planes you move through | experiences, venues | doors, portals, a map |
| Deck | cards or sheets that stack, fan, flip | stories, decisions, onboarding | the next card, the spine |
| Split-world | two states of one thing in tension | before/after, two audiences | the divider itself |

Rule: reinvent *where the user is and how they move*, never at the cost of orientation. A person
must always know where they are, what they can do, and how to leave.

## 4. Motion philosophy

| Philosophy | Meaning | Surface |
| --- | --- | --- |
| State-only | motion confirms an action; nothing moves otherwise | tools, flows |
| Choreographed reveal | elements arrive with weight and order, once | landings, features |
| Scroll-linked formation | scroll re-forms one cast (`boldness-and-scrollytelling`) | experiences, extreme landings |
| Camera | scroll or pointer moves a camera through a scene | showcases, products |
| Physics / drag | things have mass, can be thrown, pulled, stacked | toy-like, tactile, tools with objects |
| Ambient life | the world breathes at idle (light, dust, slow drift) | any, in the background, never competing |
| Sound | optional, off by default, opt-in | experiences |

One focal motion at a time. Reduced-motion always has a still twin that is a finished picture.

## 5. Coherence

The four must agree. Three coherent examples, from builds in this repo:

- *Altura Nueve*: skeuomorphic (real grains) · stylised-real · one stage · scroll-linked formation.
- *Moutai table*: cinematic-lit porcelain · photoreal-leaning · one stage · camera + formation.
- *Gassier tiles*: handmade-real (Talavera) · stylised-real · one stage with painted phrase · state change on pointer.

Combinations that usually fail: brutalist/raw + cinematic (contradictory intent); glass + paper
(no depth to look through); instrument/HUD + organic; rung-4 realism with a conventional page
(the picture is better than the product); scroll-linked formation on a tool people operate.

When the user rejects an axis ("no tan realista"), change that axis and re-derive the others that
depended on it; do not just swap a texture.
