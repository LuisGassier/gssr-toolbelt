# Materials and light

## Light rig

1. **HDRI environment** at 0.3–0.9 intensity: fills shadows and gives reflections something to
   show. A studio HDRI for objects; an outdoor one for architecture and landscape.
2. **One key** with a shadow, low enough to rake the surface (20–45°), warm or cool on purpose.
3. **Optional rim** from behind in the opposite temperature, weak.
4. **Ambient occlusion** so things that touch look like they touch.

Flat image? Lower the environment before raising the key. Three lights of similar strength
cancel each other.

A shape that is off camera but in front of the key (window bars, a leaf, a blind) can give a
scene a place and a time of day, but only if the viewer can tell what casts it. A lone flat
patch or stripe reads as a render bug: a blind jury called it exactly that. When in doubt, use
a soft `SpotLight` pool instead, and check that the focal object's own shadow touches it.

## Colour and tone mapping

| Tone mapping | Choose when |
| --- | --- |
| `NeutralToneMapping` | Brand colours must stay true: print, product, ceramic, packaging |
| `AgXToneMapping` | Strong lights and bright emitters that must not clip |
| `ACESFilmicToneMapping` | Contrasty filmic look; shifts reds and blues |

Colour maps are sRGB; normal, roughness and canvas normal maps are linear (`NoColorSpace`).
A washed-out saturated colour usually means tone mapping or a clearcoat reflecting the whole
room, not a wrong hex.

## Materials

| Surface | Starting point |
| --- | --- |
| Glazed ceramic, lacquer | roughness 0.4, clearcoat 1, clearcoatRoughness 0.07, wavy clearcoat normal |
| Oiled wood | PBR folder, roughness 0.55, clearcoat 0.25 |
| Iron, steel | metalness 0.85, roughness 0.4, dark tinted albedo |
| Paper, fabric | roughness 0.9+, normal map from a PBR folder; `sheen` for cloth |
| Glass | `transmission: 1`, thickness, `ior: 1.45`; needs something behind it to refract |
| Plastic | only when the object really is plastic |

No material has a perfectly uniform roughness. Glow on every edge, rim light on every object
and fresnel outlines are what make ice, glass or metal read as candy.

## Composition of the shot

- Long lens: FOV 20–35°. Wide lenses make objects look like toys.
- Let the subject leave the frame; a whole object centred with air around it is a catalogue.
- Type belongs in the scene's logic: painted on the surface, printed on paper that lies in it,
  or set in space the composition leaves for it. A dark gradient laid over the render to make
  text readable means the composition failed.
- Show one moment of action: a piece going in, a lid lifting. A still with no event is decor.
