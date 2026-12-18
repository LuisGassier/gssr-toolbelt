# Altura Nueve — the product's own material writes the whole site

- **id:** `own-altura-nueve` · **kind:** own · **path:** `examples/oneshot-altura-nueve` · **built:** 2026-12 (one-shot, extreme)
- **surface:** experience (a shop-and-story site) · **axes:** skeuomorphic (real grains) · realism 2 (stylised-real) · one stage (a drying patio seen from above) · scroll-linked formation

## Mechanism
One handful of coffee, seen from above, is raked into everything the site has to say: the same N
grains (instances, none appear or vanish) re-form into the headline, three drying patios, a roasting
drum, tasting-note drawings, a map, a price and a nine.

## First viewport
The headline "Tostamos los martes" written in piles of beans on concrete; a rake that is the cursor
opens furrows through it; nine small mounds along the bottom are the navigation. No logo-nav-hero
stack: the floor is the page.

## Journey (10 states)
Hero → three drying methods raked differently → roasting drum (scroll controls the roast; the camera
dives into one bean that cracks) → three coffees drawn in beans (cacao, orange, plum, honey drop,
strawberry, wine glass) → Mexico map in beans → a price in beans → the floor fills and a sweep
uncovers "Ven el sábado" → a 9 and an order note on a table.

## Layout and navigation
The viewport is one floor; the floor colour changes per chapter (concrete, wood, grey, pink, jute).
Nine mounds replace the menu and grow as you pass them. The order form is a paper note with
steppers.

## Type, colour, material
Alfa Slab One for painted headings and prices only, Familjen Grotesk for text (≥17px). Concrete
`#d3c4a9`, ink `#2a140b`, whitewash `#f7ecd8`, rust `#7a2a17`. One hard sun top-left; every grain casts a
shadow.

## How it is made
No Blender. A 2.5D instanced-quad renderer (WebGL2, `src/beans.js`) with bean shapes computed in
code (height → normal) lit over CC0 Poly Haven concrete/wood/jute photographs; formations are
functions placing member *i* per chapter (`src/formations.js`); poster stills for no-JS and reduced
motion. The reusable choreography is `awwwards-3d/assets/cast/journey.js`.

## Motion and interaction
Weight and drag; grains travel in arcs and fall; nothing fades up. Cursor = rake that moves grains
and leaves furrows. Sound is opt-in.

## Take / do not take
- **Take:** a single cast of instances that re-forms; the cursor as the product's own tool; navigation
  built from the cast; a floor instead of a page.
- **Do not take:** coffee, a patio, the rake. Find your product's one handful.

## Known weaknesses (blind jury, built ranked 2nd–3rd of 4 against awarded sites)
Nearly every focal picture is the same sprite recoloured; some drawings read as clip-art (honey
drop, strawberry); backgrounds look like stock textures swapped per section; nine tiny labelled
icons sit over the grains on every frame; the order card reads as a default form widget.
