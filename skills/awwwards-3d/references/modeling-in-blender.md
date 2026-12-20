# Modelling in Blender (headless, from a script)

Use this for organic or hero objects: food, characters, plants, anything whose silhouette and
surface a stack of primitives cannot fake. You do not need the Blender interface: a Python
script builds each part, exports a GLB, and runs again whenever the design changes, so the
whole model is reviewable text and reproducible by the next person.

## Contents

- Before you start
- Pattern that worked
- Building organic parts
- Surfaces and colour
- Export settings
- Looking at the result
- Budget
- Worked examples

## Before you start

1. `python3 scripts/blender_probe.py` must print `"found": true`. If not, follow the route table
   in `SKILL.md` (ask once, then `--install`, or take another route).
2. Fill `assets/templates/object-brief.md` for the object, and decide the parts. One GLB per part
   lets the page move, hide or swap each one (a burger that peels layer by layer needs every
   layer as its own object); one GLB for the whole object is right for a rotating hero.
3. Pick the pipeline for materials. Two honest options:
   - **Placeholder materials in the GLB, real PBR in three.js.** Export geometry, UVs and
     per-vertex colour; dress it with a CC0 PBR folder or painted maps on the page. Fast to
     iterate and keeps files small. This is what the worked example does.
   - **Baked textures in the GLB.** Bake albedo, roughness and normal from procedural nodes
     for a fixed look. Slower; use it when the material must travel with the file.

## Pattern that worked

One Python file, one function per part, one export helper. Run it with:

```bash
<path from blender_probe.py> -b --factory-startup --python build_models.py
```

`--factory-startup` ignores the machine's own settings, so the output is the same everywhere.
Start the script with `bpy.ops.wm.read_factory_settings(use_empty=True)` to begin from an empty
scene. Read the traceback when it fails; fix that function and rerun. Export each part before
building the next, since a crash in part nine should not cost parts one to eight.

## Building organic parts

Perfect primitives are what make things look generated, so every part needs a profile that is
not a circle and some irregularity that is not noise.

| Part | Start from | Then |
| --- | --- | --- |
| Turned or domed forms (bun, bowl, cup, fruit) | A lathe: rings of radius against height, many segments | Displace radius and height with low-frequency noise so no ring is a perfect circle; flatten the contact face; add a slight lean |
| Flat irregular forms (patty, cheese, lettuce leaf, petals) | A grid or disc | Bend and ruffle with noise; thicken (`solidify`); curl the edges; slice the cheese corners so it drapes |
| Ropes and drips (sauces, noodles, cables) | A spiral or curve path with a tube profile | Vary radius along the path; blob the end; let it settle on the surface below |
| Many small things (seeds, grains, fries, leaves) | One well-made template | Scatter with a seeded generator: jitter position, rotation, scale and tone; never copies at identical angles |
| Hard-surface parts (cup, lid, label) | Lathe or extrude | Bevel every edge a little, since a sharp 90 degree edge reads as computer graphics |

Seed the random generator and print the seed: the same run must give the same model.

## Surfaces and colour

- Smooth shading with correct normals; recalculate normals after boolean or displace operations.
- Make UVs for every part that will take a texture. Planar or cylindrical projections are fine
  for simple forms; check the seam is where nobody looks.
- Put variation in **vertex colour** (a colour attribute): crust darker at the top of a bun,
  fat flecks in a patty, a green gradient in a leaf. three.js reads it with `vertexColors: true`.
- Name materials by role (`bun_crust`, `patty`, `lettuce`) so the page can swap each one for a
  measured PBR material from `scripts/polyhaven.py`.

## Export settings

```python
bpy.ops.export_scene.gltf(
    filepath=path, export_format='GLB', use_selection=True, export_apply=True,
    export_animations=False, export_skins=False, export_morph=False,
    export_cameras=False, export_lights=False, export_yup=True,
    export_texcoords=True, export_normals=True, export_tangents=False,
    export_materials='EXPORT', export_vertex_color='ACTIVE',
)
```

`export_apply=True` bakes modifiers into the exported mesh, so what you saw is what ships.
Y-up matches three.js. Leave tangents off unless a normal map needs them. Keep the option names
as above for Blender 4.5; they shift between major versions, so on another version run the
export once and read the error.

## Looking at the result

Looking at the model is part of building it:

1. Render a quick Cycles preview from Blender itself (see `worked-example-render-preview.py`)
   from three angles: top, three-quarter, side. Fix proportions here, not in the browser.
2. Load the GLBs in the real page lit by the HDRI stage (`references/materials-and-light.md`),
   capture with `scripts/shoot.mjs`, open the capture and answer the six questions in `SKILL.md`.
3. Ask the part that looks worst what it is missing: usually silhouette irregularity, a bevel, or
   variation between copies, rarely more polygons.

## Budget

A web hero should stay light: aim for about 5,000 to 40,000 triangles per part, one 1K or 2K
texture set per material at most, and under 2 MB per GLB before compression. Many small things go
in as instances of one template, not as thousands of meshes. If a part exceeds the budget, reduce
segments before reducing detail you can see, and compress with `gltf-transform` (Draco or meshopt)
when the page loads it.

## Worked examples

`assets/blender/worked-example-burger-build.py` is a complete generator that produced fourteen
real GLBs (bun, patty, cheese, bacon, pickles, onion, tomato, lettuce, three sauces, fries, a
soda cup) for a burger scrollytelling site, in Blender 4.5.9 LTS. Read its helper functions
(`reset_scene`, `MB`, `lathe`, `export_glb`) and the part builders for the pattern, then write your
own parts: it is a burger, so copying it unchanged gives you a burger.
`assets/blender/worked-example-render-preview.py` renders control views of the exported GLBs.
Both ran as shown; paths inside them point at the project they came from and need adjusting.
