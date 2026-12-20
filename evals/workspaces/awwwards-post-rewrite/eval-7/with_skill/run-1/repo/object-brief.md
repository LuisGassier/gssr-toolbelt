# Object Brief — Taza de cerámica artesanal (sección de regalos)

## Input

```yaml
brief: "Imagen de producto para la sección de regalos: una taza de cerámica artesanal que se vea real y apetezca como regalo."
object: "Taza de cerámica artesanal torneada a mano, aprox. 9,5 cm de alto y 8,5 cm de diámetro, pared de 4–5 mm, pie con anillo, borde ligeramente irregular, asa curva; esmalte satinado y arcilla sin esmaltar en el pie."
use: "still"          # se muestra una vez; no hace falta 3D en tiempo real
aspect: "1:1"         # asumido para una tarjeta de regalo; recorte 4:5 disponible
output_path: "public/images/gifts/taza-ceramica.png"
existing_assets: []   # sin fotos propias
constraints:
  - "presupuesto pequeño: solo recursos CC0 y herramientas gratuitas"
  - "sin Blender"
  - "debe leerse como cerámica artesanal, no como un render plástico"
  - "no usar imágenes de la web sin licencia"
budget:
  model_mb: 3
  texture: "1-2K"
```

Route selection (first that reaches shot quality): real image → CC0 library → model in code →
image-to-3D service → Blender (optional) → change the concept.

## Output contract (estado: plan; se completa al ejecutar)

```yaml
route: "code"   # con real-image como primera opción si la taza es un producto real que se vende
assets:
  - file: "public/assets/<hdri_id>/<hdri_id>_1k.hdr"
    source: "Poly Haven (elegido con polyhaven.py search hdri studio)"
    licence: "CC0-1.0"
  - file: "public/assets/<textura_arcilla>/"
    source: "Poly Haven (elegido con polyhaven.py search texture clay/plaster)"
    licence: "CC0-1.0"
  - file: "public/assets/LICENSES.json"
    source: "polyhaven.py (registro automático)"
    licence: "CC0-1.0"
files:
  - "repo/object-brief.md"
  - "public/images/gifts/taza-ceramica.png"
  - "shots/taza-1440.png"
  - "shots/taza-390.png"
  - "public/assets/LICENSES.json"
  - "reports/taza-render.md (alt text, revisiones, límites)"
checks:
  opened: false        # pendiente: se revisan las capturas 1440 y 390 antes de cerrar
  revisions: 0         # objetivo >= 1 ciclo: mirar, corregir lo peor, volver a capturar
  alt_text: "Taza de cerámica artesanal color crema con esmalte satinado y asa curva, sobre una mesa de lino; imagen ilustrativa de render, no fotografía del producto real."
limits:
  - "Es un render 3D, no una fotografía de la taza real del taller."
  - "Si la taza es una unidad que se vende (SKU real), la foto propia manda: un render no debe usarse como foto de producto."
report: "Ruta code sin Blender: perfil LatheGeometry con grosor y borde, asa TubeGeometry, esmalte cerámico con CC0 HDRI y una key con sombra; captura revisada y límites declarados."
```
