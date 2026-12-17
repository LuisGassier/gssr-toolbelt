# Boldness and scrollytelling

A tidy page with one nice moment scores as a good template. Showcase work is one continuous
piece: the visitor travels through it. This is the default for whole-site work unless the brief
is operational (a shop checkout, a dashboard, a service page people use under pressure).

## One cast, many formations

Pick the material of the world and keep the same actors on stage for the whole visit: tiles,
cards, words, jars, threads. Scroll does not move to the next section; it re-forms the cast.
Wall → burst → tunnel → floor → vessel → one piece in your hand. Every formation says what that
chapter is about, and the transition between two is where the delight is: match cuts, where the
end shape of one is the start shape of the next.

Observed on awarded sites (2026): a wordmark whose words multiply into a 3D lattice that becomes
architecture, then the camera enters a room and a tabletop texture becomes the next backdrop;
one deck of posters that becomes cylinder, wave, wall, scatter and ring; a product range riding
a wheel that turns with scroll.

## Storyboard before code

Draw the journey as 6–10 states, one per viewport of scroll, each with: formation, camera,
largest type on screen, what the visitor can do, and how it turns into the next. A state that is
only "content appears" is not a state. Comps are rendered states, not one hero still.

## Break the page shape

Choose at least three, from the world, and commit to them:

- **Navigation that is an object**: a rail on a side, a strip along the bottom, a map of the
  formations that fills as you travel, the cast itself as the menu.
- **Cursor with a job**: brush, lens, trowel, torch, weight. It changes what is under it.
- **Hover that transforms**: tiles flip and reveal, images run as frame sequences, type splits.
- **Type as architecture**: words larger than the viewport, on surfaces, in depth, cut by the
  frame, assembled from the cast.
- **Direction changes**: sideways travel, a dive through a surface, an orbit, gravity.
- **Frame sequences**: bake or shoot 60–150 consecutive frames and scrub them.
- **The visitor makes something**: paints, assembles, pulls, places; it persists to the end.
- **Sound**, off by default, when the material has one.

## Take it to the end

For each idea ask what its most extreme honest version is, and build that one. "Some tiles
animate" → every tile of the site is the same set of tiles. A safe version chosen to reduce risk
is the usual reason a site lands at 6/10.

## Building a journey

`awwwards-3d` ships `assets/cast/journey.js`: scroll position → chapter, cut progress and hold;
`createCast` moves one `InstancedMesh` between formations on staggered arcs; `sliceAcross` paints
one picture over all members, with a second on their backs so a half turn changes the picture.
One `<section data-state>` per chapter holds the real text in a sticky child.

- A formation is a function: member index → position, rotation, scale. Ten lines each. Write six.
- Each cut gets its own order of departure (from the focal point, random, ring by ring, sweep).
- Each chapter gets its own ground colour and camera. Colour changes sell the cut.
- Paint chapter pictures on demand and keep only a few textures alive.
- Where real screenshots are missing, an illustration painted in the world's technique is honest
  and stronger than a logo on a card. It never replaces proof you do have.

## What goes wrong (seen in real recordings)

- The camera travels past the end of a formation: empty frames. Keep travel inside its length.
- A long heading collides with the 3D object. Test the longest string of every chapter.
- Fixed wheel steps stop before the end. Record with `--wheel auto`.
- Portrait inherits a landscape framing: hollow tunnels, the hero object hidden behind a form.
  Give each formation a portrait radius, camera and offset, and record the 390px strip too.
- The paragraph is unreadable over a busy formation: put it on an object of the world, or hold
  the formation still and calm while it is read.

## Limits that do not move

Text stays real HTML and readable at rest; the page scrolls natively (the story is mapped onto
scroll, never a hijack); keyboard reaches everything; reduced motion and no-WebGL get the same
content as composed stills; 390px is recomposed, not shrunk. Boldness is spent on form, never on
making the offer or the contact harder to reach.

## Judge the journey

Record it, for your build and for the references:

```bash
node <awwwards-3d>/scripts/shoot.mjs --url … --frames 24 --wheel auto --out frames/ --sheet strip.png --wait-ready
```

Read your own sheet before anyone else does. The jury ranks sheets, not first viewports: how many distinct
states, how the cuts work, whether any two consecutive frames are just "the same page, lower".
