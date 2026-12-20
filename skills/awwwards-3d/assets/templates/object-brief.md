# Object Brief Template

Fill this before choosing a route or writing geometry. Copy the block, replace the bracketed
values, and keep it next to the render handoff.

## Input

```yaml
brief: "[one sentence: where the image lives and what it must communicate]"
object: "[what is being shown, with real dimensions/materials if known]"
use: "hero | inline | still | glb"
aspect: "[e.g. 16:9, 21:9, 1:1]"
output_path: "[where the final PNG/WebP/GLB goes]"
existing_assets: ["[user photo/logo/model, if any]"]
constraints: ["[brand colours, banned looks, licence limits, deadline]"]
budget:
  model_mb: 3
  texture: "1-2K"
```

Route selection (first that reaches shot quality): real image → CC0 library → Blender (when
installed; preferred for organic/hero objects) → image-to-3D service → model in code (simple
geometry only) → change the concept.

## Output contract

```yaml
route: "real-image | cc0 | code | image-to-3d | blender | change-concept"
assets:
  - file: "[path]"
    source: "[Poly Haven / user / generated]"
    licence: "[CC0 / own / ...]"
files: ["[model, capture, alt-text record]"]
checks:
  opened: true
  revisions: 2
  alt_text: "[concise description of the real object, not the tool]"
limits: ["[e.g. this is a render, not a photo of the real product]"]
report: "[short markdown handoff: route, lighting, files, checks, limits]"
```

## Worked example

```yaml
brief: "Hero for a walnut shelving workshop with no product photos yet."
object: "Fitted walnut alcove shelving, 1.78 m tall, three adjustable shelves, brass pins"
use: "hero"
aspect: "16:9"
output_path: "public/hero/walnut-shelf.png"
existing_assets: []
constraints: ["warm paper background", "no plastic sheen"]
budget:
  model_mb: 3
  texture: "2K"
```

Result: route `code`; bevelled boards with real mm thickness and seeded per-piece grain
variation; Poly Haven CC0 walnut/plaster HDRI + texture ledger; HDRI environment with one
shadowed key and contact shadows; capture saved and revised twice after opening it; alt text
and report state it is a render, not a photograph of the workshop's work.
