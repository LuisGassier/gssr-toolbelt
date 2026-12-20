---
name: awwwards-3d
description: "Obtain or build the 3D models, materials and lighting that make a website image look real: download CC0 HDRIs, PBR textures and glTF models; build models in Blender when it is installed (sculpting, UVs, baking, GLB export) or in code for simple geometry (bevels, lathe, extrude, painted textures); light with an image-based studio stage, and render stills with headless Chrome. Use when a site, hero or scene needs a 3D object, a product render, a realistic material, or when a Three.js result looks flat, plastic, toy-like or like a demo, or the user asks to create 3D models for the web; también «hazme un modelo 3D realista», «renderiza este producto», «consigue texturas PBR y luz de estudio», «hazlo en Blender». Do NOT use for real-time WebGL scenes or shaders (awwwards-webgl), site auditing (awwwards-audit), or full-site art direction (awwwards-taste)."
license: MIT
compatibility: "Node.js 22+ and headless Chrome for shoot.mjs renders; Python 3.10+ for polyhaven.py and blender_probe.py. Blender 4.5 LTS (run it headless) is the preferred route for realistic organic or hero objects: blender_probe.py checks that one runs and can fetch a portable copy into .tools/ (about 350 MB, network). Code-only modelling stays available for simple man-made objects and works offline."
metadata:
  author: gssr-toolbelt
  version: "1.4.0"
  updated: "2026-12"
  domain: design
  standard: agentskills.io
---

# Awwwards 3D — assets and light before shaders

A scene looks cheap for three reasons, in this order: the **light** is invented instead of
captured, the **surface** is procedural noise instead of a measured material, and the **forms**
are perfect primitives with sharp edges. Fix them in that order because each earlier layer
dominates the look of the next. A custom shader is the last tool to reach for, not the first,
since it cannot rescue bad light or an unconvincing surface.

Blender is a first-class route, not a workaround, for organic or hero objects (food,
characters, plants, products that need sculpting, UVs, baking and a real GLB). Check that one
*runs* with `python3 scripts/blender_probe.py`; a `blender` on PATH can be a dead launcher. If
none runs, a portable copy can be fetched (`--install`, see the route table). Code modelling,
CC0 downloads and headless Chrome cover the simple man-made objects.

## Route

- **Use this skill** when the work needs a 3D object, realistic material/light, product render,
  still image or GLB/model for the web, or when a Three.js result looks flat, plastic, toy-like
  or like a demo.
- **Outside this scope:** real-time WebGL scenes or shaders (`awwwards-webgl`), site scoring or
  critique (`awwwards-audit`), whole-site art direction and comps (`awwwards-taste`), plain
  HTML/CSS/JS components (`awwwards-components`), or section style frames (`awwwards-visuals`).
  If a real photograph, screenshot or CSS/type composition can carry the image, take that
  route instead of modelling, because a real image is more convincing and cheaper than any
  model of the same subject.

## Non-negotiables

- **Light before surface before form.** Captured HDRI light, a measured material and bevelled
  form matter in that order, because invented lighting flattens every object regardless of
  geometry detail.
- **The route comes before the model.** Every focal object gets a route from the table below,
  so that the cheapest convincing source wins; procedural noise pretending to be a material
  fails the shot and the quality gate.
- **Don't avoid Blender, and don't assume it.** Probe it; if it runs, or can be fetched with the
  user's yes, prefer it over code-built primitives for organic, food or hero objects, because a
  code-only burger, face or plant reads as a toy and that is a failed route, not a budget win.
  Blender is preferred, never required: the user may decline to
  install anything, and then the honest routes are a real or CC0 asset, or changing the concept. <!-- rule:3d-blender-probe -->
- **Honesty over a quiet weak render.** When no route can reach the needed quality, saying so
  plainly and offering "change the concept" is part of the job, because the user can only make
  an informed decision from an honest report.
- **Records travel with the assets.** Every download and user-supplied asset is logged with its
  licence in `LICENSES.json`, since provenance is part of the deliverable and unlicensed
  sources create legal risk.

## Workflow

## Input and output contract

Fill `assets/templates/object-brief.md` (includes a worked example) before modelling.

```text
Input  { brief: string, object: string, use: "hero"|"inline"|"still"|"glb",
         aspect?: string, output_path: string, existing_assets?: string[],
         constraints?: string[], budget?: { model_mb?: number, texture?: string } }
Output { route: "real-image"|"cc0"|"code"|"image-to-3d"|"blender"|"change-concept",
         assets: [{ file, source, licence }], files: string[],
         checks: { opened: boolean, revisions: number, alt_text: string },
         limits: string[], report: markdown }
```

Missing fields: ask only for what changes the route or the shot; otherwise state the
assumption in one line and continue.

### 1. Choose the route per object

Take the first route that can reach the quality the shot needs.

| Route | Use for | Notes |
| --- | --- | --- |
| Real image | Products, people, places, software UI | A photograph or a real screenshot beats any model of it; modelling what already exists as a picture adds cost for less fidelity, so a real image wins. |
| CC0 library | HDRIs, wood, fabric, stone, plaster, furniture, props | `scripts/polyhaven.py`, no key. Start here for every HDRI and material because measured assets beat procedural noise. |
| Blender (runs here, or portable) | Organic or hero objects: food, characters, plants, products needing sculpting, UVs, baking or a real GLB | **Preferred route for photorealism.** `python3 scripts/blender_probe.py` proves it runs. None? Ask once (guided) before `--install`: Blender 4.5 LTS into `./.tools/`, about 350 MB, checksum-verified, no admin rights; in one-shot fetch it and report it. Build with `references/modeling-in-blender.md`. Do not downgrade a photoreal organic brief to code primitives because Blender was not checked. |
| Image-to-3D service | A specific organic object with a reference photo | Only if the user already has access; check its output licence. Inspect the mesh. |
| Model in code | Simple man-made things with clear geometry: tiles, type blocks, packaging, hardware, architecture, frames | three.js + painted canvas textures. `references/modeling-in-code.md`. Not a substitute for sculpted organic or food realism. |
| Change the concept | Creatures, faces, hands, cloth in motion, photoreal ice, water, smoke, foliage at close range, food | If neither Blender nor a real/CC0 asset is available, say so and offer installing Blender, a real image or a change of concept. <!-- rule:3d-change-concept --> |

That last row is a real route. Telling the user a concept cannot be produced well is part of
the job, because a weak render shipped quietly wastes their time.

For demanding modelling (rigged characters, mechanical assemblies, explainers) the external
[3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max) skill (MIT) goes further than this
one. It is optional.

### 2. Get the assets

Organic hero (Blender route):

```bash
python3 scripts/blender_probe.py            # JSON; exit 0 only if a Blender really runs
python3 scripts/blender_probe.py --install  # portable Blender 4.5 LTS into ./.tools/ (ask first when guided)
.tools/Blender.app/Contents/MacOS/Blender -b --factory-startup --python build_models.py   # or the path the probe printed
```

`references/modeling-in-blender.md` explains how to build the parts and which export settings to use.
Everything else:

```bash
python3 scripts/polyhaven.py search hdri studio
python3 scripts/polyhaven.py get hdri studio_small_08 --out public/assets --res 1k
python3 scripts/polyhaven.py get texture walnut_veneer_02 --out public/assets --res 2k
python3 scripts/polyhaven.py get model ArmChair_01 --out public/assets --res 1k
```

Each download is recorded with its licence in `LICENSES.json`, since provenance has to survive
into delivery. When an `awwwards-taste` build is running, declare each one with `gate.py asset`.

### 3. Light it on the stage

Copy `assets/stage/stage.js` into the project (three ≥ 0.180). It provides image-based
lighting from an HDRI, one shadowed key, ambient occlusion, supersampling, PBR folder loading
and painted textures. Read `references/materials-and-light.md` before tuning it.

### 4. Look at it

```bash
node scripts/shoot.mjs --dir . --page comp.html --out shots/hero.png --wait-ready
node scripts/shoot.mjs --url http://localhost:3000 --out shots/hero-390.png --width 390 --height 844
```

The page sets `window.__ready = true` when the frame is final. Open every capture and check:

1. Cover the text: is the object still worth looking at?
2. Where does the light come from? If you cannot say, it has no direction.
3. Does each shape touch something and cast a shadow on it?
4. Are any two copies identical? Vary tilt, tone and wear.
5. Do edges catch a highlight? A sharp 90° edge reads as computer graphics.
6. Is the brand colour still that colour after tone mapping?

Fix the worst answer, capture again, and stop when none is wrong. Then check once more with
all materials grey: if the form disappears, texture was hiding weak geometry.

## A living cast for scrollytelling

`assets/cast/journey.js` re-forms one set of instanced objects as the visitor scrolls (see
`awwwards-taste/references/boldness-and-scrollytelling.md`). It assumes three.js and a perspective scene; for a flat or top-down
piece with thousands of small items, keep the idea (`readJourney`) and write the renderer that
suits it. Copy it with `stage.js`. To review motion, record the page scrolling:

```bash
node scripts/shoot.mjs --url http://localhost:3000 --frames 24 --wheel auto --out frames/ --sheet strip.png --wait-ready
```

It sends real wheel events, so it also works on sites with smooth or virtual scroll. For other
people's sites add `--clean` (cookie walls, award badges) and `--click-text "Enter,Yes"` for
entry screens; `--no-js`, `--reduced-motion` and `--full` show what other visitors get.

Gates that ask for a gesture use `--do` (a JSON list, run before the recording): `click`, `hover`,
`move`, `drag`, `hold`, `key`, `scroll`, `wait`, strokes with the button held (`{"circle":[cx,cy,r]}`
for "draw a zero", `{"path":[[x,y],...]}`) and text (`{"type":"Luis","into":"input"}`, then
`{"key":"Enter"}`). A bot wall (captcha) is not a gate: report it and stop rather than solving
it, since bypassing it is not the skill's job.

For an app there is no scroll to record; record its **states** instead. `--steps` takes a JSON list
of actions (`hover`, `click`, `dblclick`, `click_text`, `dblclick_text`, `type`, `key`, `scroll`, `wait`, `shot`; targets are a CSS
selector or visible label) and saves one frame after each:

```bash
node scripts/shoot.mjs --url http://localhost:5173 --steps .awwwards/states.json --out states/ --sheet states.png
```

## Delivery

- Export authored models to GLB (`GLTFExporter`); compress with `gltf-transform optimize`
  when available. Target ≤ 3 MB per model, 1–2K textures.
- HDRI at 1k is enough for lighting; 4k textures waste bandwidth and memory on phones, so
  1–2K is the delivery ceiling.
- A still needs no runtime 3D: render once, ship the image. Use real-time only when the
  visitor changes what they see, since a still with no interaction gains nothing from a live
  scene and loses load time.
- Posters for reduced motion and no-WebGL come from the same scene via `shoot.mjs`.

## On failure

| Failure | Action |
| --- | --- |
| No route reaches the quality the shot needs | Say so plainly; offer "change the concept" or a real image/CSS alternative. A weak render shipped quietly is unacceptable, because the user cannot make an informed decision from it. |
| No Blender runs here | State it plainly. Code/CC0 remains for simple or non-organic objects; for photoreal organic objects offer the portable Blender (`blender_probe.py --install`), a real asset, image-to-3D or changing the concept instead of silently shipping a primitive-built demo. |
| Blender script fails in the middle | Read the traceback, fix that function and rerun only it; export each part to its own GLB so one broken part does not lose the rest. |
| CC0 asset download or network unavailable | Use an existing user-owned asset or a code-built/CSS fallback; record what is missing and what changed so the delivery report stays truthful. |
| Headless Chrome unavailable or capture fails | Claiming a capture that does not exist would be false evidence, so report the error, give the exact `shoot.mjs` command, or ask the user for a screenshot. |
| Render still reads plastic/demo after two fixes | Switch the route or simplify the concept; report the revision history and honest limits, since further blind tuning usually compounds the problem. |

## Quality gate

- [ ] Every focal object has a stated route; none is "procedural noise pretending to be a material".
- [ ] HDRI + key light + contact shadow; no default grey, no floating objects.
- [ ] Edges bevelled, instances varied, surface scale matches object scale.
- [ ] Captures opened and checked at 1440 and 390.
- [ ] Licences recorded; weights within budget.
