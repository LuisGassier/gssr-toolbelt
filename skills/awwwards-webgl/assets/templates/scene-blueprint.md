# Scene Blueprint Template

Fill the input block, then the blueprint, before writing any WebGL scene code. Keep the
blueprint next to the scene so the poster, budget and fallback can be verified against it.

## Input

```yaml
brand_world: "[brand + audience world the scene must belong to]"
message: "[one sentence the scene must make a visitor feel/understand]"
role: "none | accent | scene | protagonist"
page_context: "[where on the page, surrounding DOM content and CTA]"
stack: "[existing stack, or 'greenfield'; detect before choosing R3F vs vanilla/OGL]"
devices: ["desktop", "mobile", "reduced-motion", "no-WebGL"]
budget:
  initial_kb: 180
  mobile: "poster only / no Three.js download"
  dpr: "clamp 1-2"
fallback: ["real-scene poster", "no-webgl state", "reduced-motion still"]
```

## Output contract

```yaml
blueprint:
  concept: "[metaphor/meaning tied to brand — no generic blob or primitives kit]"
  hero_still: "[what the first frame looks like as a poster]"
  palette_material: "[colours, surface treatment, lighting/tone mapping]"
  composition_dom: "[scene framing with real headings/copy/CTA in semantic HTML]"
  interaction: "[pointer/scroll behaviour, ranges, one focal motion]"
  tempo_camera: "[camera/FOV, idle life, scroll acts and handoffs]"
  budget: "[pixels/DPR, particles/passes, textures, JS bytes, frame budget]"
  fallback: "[poster, reduced motion, mobile/low-power, context loss]"
files: ["[scene component, shaders, poster asset, host]" ]
poster: "[path to real-scene poster captured from the scene]"
budget_report: "{ initial_kb, mobile_kb, draw_calls, textures, passes }"
a11y: "{ canvas_aria_hidden, dom_content, contrast_checked, controls }"
verification:
  measured: ["[local FPS/lab numbers actually run]"]
  unverified: ["[physical device/field CWV not measured]"]
integration_notes: "[scroll progress API, DOM overlay, cleanup, props]"
```

## Worked example

```yaml
brand_world: "Small-batch perfume house launching its first fragrance online; botanical alchemy, apothecary glass."
message: "The first fragrance is a living tincture that shifts as you move."
role: "protagonist"
page_context: "Hero only; headline, copy and pre-order CTA live in DOM above the canvas."
stack: "greenfield — Vite + React + R3F v9 + three (pinned)"
devices: ["desktop", "mobile", "reduced-motion", "no-WebGL"]
budget: { initial_kb: 180, mobile: "poster only", dpr: "clamp 1-2" }
fallback: ["captured real-scene poster (AVIF)", "no-webgl state", "reduced-motion still"]
```

Resulting blueprint: single-pass original drop/glass shader on a limewash backdrop; one draw
call, zero textures; hero still approved before coding; pointer tilts the drop with clamped
range; poster shown before load, on blocked WebGL and in reduced motion; mobile loads a 3.2 KB
still; canvas `aria-hidden`, DOM headline/CTA independent of LCP; measured local FPS noted,
field p75 marked unverified.
