# Pinned Product Pose Rail — one real 3D object that is the hero of every section (v1.0)

## Contents

- 1. When to use it (and the film alternative)
- 2. Get the model: Blender first, then alternatives
- 3. Clean it for the web
- 4. Scene, lights, material
- 5. Rig: place → spin → model
- 6. Poses and the scroll mapping
- 7. Turntable, drag and arrows
- 8. Text on the object, drawn in code
- 9. DOM layers, intro, phones, reduced motion
- 10. Verify

Pattern source: a public "motion site" prompt (motionsites.ai: a spinning iced-latte cup on a
saturated pink stage). Re-derived here; the brand, copy, model and layout are not reused. Card:
`awwwards-taste/references/library/site-motionsites-kumo-cup.md`. Sibling pattern with a film
instead of a model: `awwwards-motion/references/decoded-film-scroll-story.md`.

## 1. When to use it

A single product is the protagonist, the page is 3–5 full-screen sections on one flat stage colour,
and the object must keep turning (real parallax, real light) while it glides between screen
positions. A fixed transparent canvas sits **between** the section backgrounds and the text, so the
object never covers copy and the sections still scroll as normal DOM.

Use the film carrier instead when the subject must pour, drip, explode or fly (see the motion
reference). Use a camera rail (`scroll-and-3d-scenes.md`) when the subject is a world, not an object.
Budget: one mesh, one material, 2–3 MB GLB, one draw call: this is the cheapest "real 3D" hero.

## 2. Get the model: Blender first, then alternatives

Routes, in the order of `awwwards-3d`:

0. **Blender (when installed — preferred for organic or hero objects)**: model or sculpt the
   product, unwrap UVs, bake base colour, ORM and normal maps, and export a GLB. This is the
   route that reaches photorealism for food, characters and detailed products.
1. **Image-to-3D service they already have** (Tripo, Meshy, Hunyuan3D, Trellis…): feed it **one
   packshot**: front three-quarter view, flat light-grey background, product alone, **no label or
   text** (generators mangle lettering; the label is added in code, §8). Ask for detailed geometry
   plus PBR textures. Output is large (≈ 65 MB for a 230k-triangle, 4K-texture cup): §3 shrinks it.
2. **CC0 / licensed model** (Poly Haven, Sketchfab CC0) of the right category, restyled with the
   brand's colours, label and light.
3. **Built in code** (lathe, extrude, bevel; `awwwards-3d` objects) only when the object is
   simple (a cup, a can, a bottle) and a generated mesh would be noisy; not for photoreal food
   or organic hero objects.

Check the service's licence for web use and record generator, date and prompt in `design.md`. Inspect
the mesh from every side: image-to-3D invents the back, and the back is visible while it spins.

## 3. Clean it for the web

```bash
npx @gltf-transform/cli optimize raw.glb product.glb \
  --simplify true --simplify-ratio 0.12 --simplify-error 0.0004 \
  --compress meshopt --texture-compress webp --texture-size 2048
```

(Flags verified on `@gltf-transform/cli` 4.5.1: `optimize --help`.) Check by eye, not by number:

- Simplification leaves faceting. If highlights look streaky, recompute **area-weighted smooth normals
  by position** (weld first) and keep the original normal where the angle between them is large
  (dot < .5, i.e. real creases).
- Textures: base colour, a packed ORM (occlusion/roughness/metal) and normal, 2048 px WebP is
  the ceiling; 1024 if the object is under half the viewport.
- Target 2–3 MB, ≤ ~250k triangles for a hero object. Decode with `GLTFLoader` + `MeshoptDecoder`.
- A GLB with an ORM map needs **material `metalness = 1` and `roughness = 1`** so the map is the only
  source of values; leaving the defaults flattens it into plastic.
- Orient once at load: rotate about y until the front faces +z, then centre on the bounding-box
  centre and record `modelH`.

## 4. Scene, lights, material

- `WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })`,
  `setPixelRatio(min(dpr, 2))`, `outputColorSpace = SRGBColorSpace`,
  `toneMapping = ACESFilmicToneMapping`, `toneMappingExposure ≈ 1.15`. Canvas `position: fixed; inset: 0;
  pointer-events: none`, transparent (the stage colour is CSS).
- **Image-based light first:** `PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)` as
  `scene.environment`; `envMapIntensity ≈ 1.25` on the model material. It is what stops glass,
  liquid and gloss from looking like flat-lit plastic.
- Then two directionals: a white key (≈ 1.2 from upper right-front) and a cool rim (≈ 0.9 from behind-left)
  tinted from the stage's complement so the silhouette separates from the flat colour.
- Camera: fov 28, z = 10, aspect = viewport. A narrow fov keeps proportions honest at screen edges.
- Pin versions (three 0.160 via import map was used by the source; check `stack-and-setup.md` for the
  suite's current pins) and self-host `three`, the Meshopt decoder and the GLB.

## 5. Rig: place → spin → model

```
place (screen x, y, scale, roll z, pitch x)
  └─ spin (turntable, rotation.y)
       └─ model (+ the label band)
```

Pose changes touch only `place`; the turntable only `spin`. Never mix the two: it is what keeps a
pose glide from fighting the spin. At load `spin.rotation.y = 0` so the label faces the viewer when
the object arrives.

## 6. Poses and the scroll mapping

Define one **anchor per section**, in screen space, measured from the reference or the comp:

| Anchor | x | y | h | roll | pitch |
| --- | --- | --- | --- | --- | --- |
| Hero | .50 | .47 | .50 | 7° | 16° |
| Section 2 | .73 | .60 | .74 | 12° | 10° |
| Section 3 | .27 | .50 | .56 | −5° | −4° |
| Section 4 | .70 | .55 | .66 | 20° | −14° |

`x, y` = object centre as a fraction of the viewport; `h` = object height as a fraction of viewport
height. A positive pitch shows the top, a negative one the underside. Keep a second table for
phones (smaller `h`, object lower, text above it) with the same roll and pitch.

Each frame:

1. `y = lenis.scroll ?? scrollY`; `top[i] = section[i].offsetTop`.
2. Find segment *i* with `top[i] ≤ y < top[i+1]`; `u = clamp((y − top[i]) / (top[i+1] − top[i]))`.
3. `k = easeInOutCubic(clamp((u − .04) / .68))` — the move finishes in ~70 % of a step, so the
   object is settled before the next section's copy appears.
4. Lerp every pose value from anchor *i* to *i+1* by `k`. Past the last section's top, subtract
   `(y − top[last]) / innerHeight` from `y` so the object scrolls away with the page.
5. Damp the shown pose toward the target: `shown += (target − shown)·(1 − exp(−dt·7.5))`.
6. World space: `vh = 2·tan(fov/2)·camZ`, `vw = vh·aspect`;
   `place.position = ((x − .5)·vw, −(y − .5)·vh, 0)`; `place.scale = h·vh / modelH`;
   `place.rotation = (pitch, 0, roll)` in radians.

Scrubbed, never timed: scrolling back replays the glide in reverse. Cap `dt` at 0.05 s so a hidden
tab does not teleport the pose.

## 7. Turntable, drag and arrows

- Target spin 2π/4 rad/s (one turn per 4 s reads calm; faster reads as a toy). Ease the speed
  toward the target with `1 − exp(−dt·2.2)`.
- Arrow buttons add a ±π/2 nudge, applied with `1 − exp(−dt·6)`.
- A drag handle (pointer capture): `rotation.y += dx·.012` and set the speed to `dx·.012·60`, so
  it coasts, then settles back to the auto-spin. Keyboard: arrows on the focused handle.
- Pause the loop when the tab is hidden; render only when something changes under reduced motion.

## 8. Text on the object, drawn in code

Image-to-3D cannot letter. Add the label as a **curved band** so it stays crisp at any size:

1. After orienting, take the bounding box; pick the label height (e.g. `min.y + .36·height`).
2. Find the body axis at that height by ray-casting the mesh inward from ±x and ±z; the axis is the
   midpoints.
3. Label width ≈ .44 of the model width; arc angle = width / front radius.
4. Ray-cast a 9×5 grid over the arc and height, keep the outermost hit for the top half and for the
   bottom half, ×1.02 → top and bottom radii.
5. Open `CylinderGeometry(rTop, rBottom, H, 64, 1, true, θstart, arc)` centred on +z, translated to the
   axis, added to `spin`.
6. Texture: a 1024 px canvas, the brand lettering in the brand font (wait for `document.fonts.ready`),
   a plate behind it; `MeshStandardMaterial({ transparent: true, roughness: .45, metalness: 0,
   polygonOffset: true, polygonOffsetFactor: −2 })`.

## 9. DOM layers, intro, phones, reduced motion

- **Stacking:** section backgrounds (auto) → decorative ring/ribbon (4–5) → **canvas (6)** → text and
  UI (7) → nav (8) → drag handle (9). Sections set no z-index of their own so children share the
  root stacking order. This is why the object passes *behind* copy and *over* decoration.
- **Seamless sections:** every section is the same three layers (radial glow, side vignette, flat
  base), top and bottom edge always the flat base, so sections join with no seam.
- **Intro, once, after the GLB is ready (failsafe at 6 s):** stage fades/blur-ins; object rises from
  ~1 viewport below its hero pose, already spinning; UI fades in; props pop with a soft overshoot;
  price/CTA last. Give each a time slot (0 → 1.75 s total).
- **Section reveals:** `IntersectionObserver` at 45 % of the copy block, once; h2, p, button
  `opacity 0 → 1`, `translateY 26u → 0`, `blur 8px → 0`, 1 s, delays 0 / .12 / .24 s.
- **Infinite text on a curve:** an SVG `<textPath>` whose `startOffset` decreases `~70 px/s·dt`,
  wrapped by one phrase length; still under reduced motion.
- **Phones (< 820 px or portrait):** a separate unit (`min(100vw/390, 100vh/844)`), separate
  poses and layout; do not scale the desktop. Load the GLB at lower texture size when `saveData` or
  `deviceMemory < 4`, or show a poster still.
- **Reduced motion:** no Lenis, no intro, no spin, no marquee; the object still moves to each
  section's pose as the user scrolls (it only moves because they scroll).
- **No WebGL / failed GLB:** a poster `<img>` of the object in each section's pose (render the
  thumbnails from the model once at build time), same copy.

## 10. Verify

- Screenshots at each anchor on 1440×900, 768×1024 and 390×844: the object never covers copy, no
  streaky reflections, label legible, nothing leaves the viewport.
- Scroll up and down fast: the pose follows, no snap, fully reverses.
- Drag, arrows and keyboard all turn it; the spin returns to idle speed.
- `renderer.info`: draw calls ~ 2–3, triangles ≤ ~250k, GLB ≤ 3 MB, no texture over 2048.
- 60 fps with the tab in front; paused when hidden; `webglcontextlost` handled (poster).
