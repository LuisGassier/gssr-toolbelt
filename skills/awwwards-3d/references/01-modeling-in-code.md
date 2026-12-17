# Modelling in code

Man-made objects are mostly a handful of operations done carefully. The difference between a
demo and an object is bevels, thickness, variation and painted surfaces.

## Forms

| Need | three.js tool | Watch for |
| --- | --- | --- |
| Slab, block, tile, device body | `RoundedBoxGeometry(w, h, d, 3, radius)` | Radius 1–4% of the shorter side. Never a bare `BoxGeometry` in view. |
| Turned object: cup, lamp, bottle, knob | `LatheGeometry(profile)` | Draw the profile with wall thickness and a lip, out and back in. |
| Flat part with a silhouette: bracket, pattern piece, logo | `ExtrudeGeometry(shape, { bevelEnabled: true })` | Bevel segments ≥ 3. Holes go in `shape.holes`. |
| Cable, tape, rail | `TubeGeometry` or a ribbon along `CatmullRomCurve3` | Let it rest on the surface; give it a few crossings. |
| Many copies | `InstancedMesh` with per-instance matrix and colour | Jitter rotation, height and tone with a seeded generator. |
| Boolean cuts | `three-bvh-csg` (add only if needed) | Cut before bevelling is visible; inspect the normals. |
| Soft organic masses | signed distance functions + `MarchingCubes`, or a CC0/scanned model | Primitive spheres stuck together always show. |

Build at one consistent scale (1 unit = a meaningful measure), put pivots where parts attach,
and name meshes so motion code can find them.

## Surfaces

Paint them; do not rely on noise shaders. `paint(width, height, draw)` in `stage.js` gives a
canvas texture where you control exactly what is on the face:

- Start from a real material photograph (`drawImage` of a CC0 colour map), then tint it with
  `globalCompositeOperation = "multiply"`.
- Put the content on it (lettering, ornament, labels) with slight offsets and uneven opacity.
- Add the history of the object last: edge wear, flecks, scratches, chips. Where hands, tools
  and gravity would put them, not uniformly.
- Materials: sides, faces and backs differ. Pass an array of materials to the mesh.

Wait for fonts before painting: `await document.fonts.load('120px "Family"')`.

## One worked example

A hand-glazed tile: rounded box, 0.14 deep, radius 0.028; five faces in rough terracotta, the
front in `MeshPhysicalMaterial` with a painted canvas (cream ground, cloudy patches, cobalt
brushwork, kiln specks, clay showing at the rim) and `clearcoat: 1`; a low-frequency normal
map on the clearcoat so each tile reflects a slightly different room; each tile rotated by
±0.015 rad. Every one of those lines is visible in the render. Remove the rotation and the
clearcoat waviness and it becomes a flat grid of squares.

## The piece in motion

When the idea is "something is being placed", a viewer must understand it in one still:

- The loose piece carries a readable fragment of the whole (the end of the word, the missing
  part of the pattern). A blank piece with a dot reads as a domino or a placeholder.
- The empty slot has depth and its own material: mortar, felt, a chassis, the bed of a forme.
  A flat coloured rectangle reads as a hole in the render.
- The piece shows its thickness and a different side material, and its shadow lands near it.

## Export

```js
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
new GLTFExporter().parse(root, (buffer) => save("model.glb", buffer), console.error, { binary: true });
```

Custom shaders do not survive glTF; canvas textures and standard/physical materials do.
