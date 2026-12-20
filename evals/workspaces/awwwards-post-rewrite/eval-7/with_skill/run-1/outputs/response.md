# Taza de cerámica artesanal — brief, ruta y plan de render

## 1. Ruta: primero la foto real, después código (sin Blender)

**Orden de rutas:** imagen real → biblioteca CC0 → modelado en código → servicio image-to-3D → Blender → cambiar el concepto. Tomo la primera que puede llegar a la calidad que pide la imagen.

- **Opción preferente — imagen real (fotografía).** Si la taza es un producto que realmente vendes, una foto propia gana a cualquier render: es más creíble, más barata (0 €) y no engaña al comprador. Con un móvil junto a una ventana orientada al norte, una cartulina blanca como rebote y la taza sobre una mesa de lino, tienes una imagen real en 20 minutos. Una foto de stock CC0 solo vale si la sección es ilustrativa y la taza no representa un SKU concreto; una foto de banco para vender "esta taza" sería publicidad engañosa. **Si tienes la taza en casa, esta es la ruta y el resto del plan sobra.**
- **Ruta recomendada para este encargo — `code` (modelado en código + activos CC0, sin Blender).** Si no hay una taza física que fotografiar (o la imagen es ilustrativa para la sección de regalos), esta ruta sí alcanza calidad realista: la taza es un objeto torneado, justo el caso que la skill resuelve con `LatheGeometry`, y el esmalte cerámico tiene una receta concreta en `references/materials-and-light.md`. No hace falta Blender ni instalar nada: Node 22+, Chrome headless y Python 3.10+ (ya lo tienes) y activos CC0 gratis de Poly Haven.
- **No hace falta "cambiar el concepto":** una taza no es un rostro, una mano ni un líquido en movimiento; su geometría es controlable y el material está documentado.

**Límite honesto desde el principio:** el resultado de la ruta `code` es un render, no una fotografía de la taza real del taller. Sirve como imagen de ambiente/regalo si el texto lo acompaña; para la ficha de un producto concreto que se vende, la foto real es la que manda. Lo diré también en el alt text y en el informe de entrega.

---

## 2. Brief (contrato de objeto)

### Input

```yaml
brief: "Imagen de producto para la sección de regalos: una taza de cerámica artesanal que se vea real y apetezca como regalo."
object: "Taza de cerámica artesanal torneada a mano, aprox. 9,5 cm de alto y 8,5 cm de diámetro, pared de 4–5 mm, pie con anillo, borde ligeramente irregular, asa curva; esmalte satinado y arcilla sin esmaltar en el pie."
use: "still"
aspect: "1:1"            # asumido para tarjeta de regalo; se exporta también 4:5
output_path: "public/images/gifts/taza-ceramica.png"
existing_assets: []
constraints:
  - "presupuesto pequeño: solo recursos CC0 y herramientas gratuitas"
  - "sin Blender"
  - "debe leerse como cerámica artesanal, no como un render plástico"
  - "no usar imágenes de la web sin licencia"
budget:
  model_mb: 3            # no se entrega GLB: es una imagen fija; el límite aplica si se exporta
  texture: "1-2K"
```

Supuestos de una línea: formato 1:1 (1600×1600 px de origen), fondo de mesa cálido neutro y luz de estudio; se piden solo los datos que cambian la ruta o el encuadre (ver final).

### Output (a completar al entregar; estado actual = plan)

```yaml
route: "code"            # real-image si la taza es un SKU real y se puede fotografiar
assets:
  - file: "public/assets/<hdri_id>/<hdri_id>_1k.hdr"
    source: "Poly Haven — elegido con polyhaven.py search hdri studio"
    licence: "CC0-1.0"
  - file: "public/assets/<textura_arcilla>/"
    source: "Poly Haven — elegido con polyhaven.py search texture clay"
    licence: "CC0-1.0"
  - file: "public/assets/LICENSES.json"
    source: "registro automático de polyhaven.py"
    licence: "CC0-1.0"
files:
  - "object-brief.md"
  - "public/images/gifts/taza-ceramica.webp"
  - "shots/taza-1440.png"
  - "shots/taza-390.png"
  - "public/assets/LICENSES.json"
  - "reports/taza-render.md (alt text, revisiones, límites)"
checks:
  opened: false          # se abrirán las capturas a 1440 y 390 antes de cerrar
  revisions: 0           # objetivo: al menos un ciclo mirar → corregir lo peor → recapturar
  alt_text: "Taza de cerámica artesanal color crema con esmalte satinado y asa curva sobre una mesa de lino; imagen ilustrativa de render, no fotografía del producto real."
limits:
  - "Es un render 3D, no una fotografía de la taza real del taller."
  - "Si la taza es un producto que se vende, una foto propia es más fiable y más barata."
report: "Ruta code sin Blender: LatheGeometry con grosor y borde, asa TubeGeometry, esmalte cerámico, HDRI CC0 y una key con sombra; capturas revisadas y licencias registradas."
```

Los IDs concretos de HDRI y textura se rellenan al ejecutar las búsquedas; no invento nombres de activos ni descargo nada sin red. `polyhaven.py` escribe la entrada con fuente y licencia en `LICENSES.json` en cada descarga.

---

## 3. Plan de render (ruta `code`, sin Blender)

### 0. Entorno y archivos
- Requisitos: Node 22+, Chrome/Chromium (para `shoot.mjs`), Python 3.10+; three ≥ 0.180 para `stage.js`. **No se necesita Blender.**
- Copiar `stage.js` de la skill al proyecto y montar una página `comp.html` con el canvas; al terminar el frame se marca `window.__ready = true`.
- Crear `public/assets/`, `shots/` y `public/images/gifts/`.

### 1. Activos CC0 (medidos, no ruido procedural)
```bash
python3 scripts/polyhaven.py search hdri studio
python3 scripts/polyhaven.py get hdri <hdri_id> --out public/assets --res 1k

python3 scripts/polyhaven.py search texture clay
python3 scripts/polyhaven.py search texture plaster
python3 scripts/polyhaven.py get texture <texture_id> --out public/assets --res 2k
```
- **HDRI de estudio a 1k** para iluminar (suficiente; 4k solo gasta ancho de banda). `studio_small_08` (la que usa la propia skill) es un buen punto de partida si la búsqueda lo devuelve.
- **Textura PBR de arcilla/yeso a 2k** para el cuerpo sin esmaltar y el fondo de mesa; se usa como mapa de color/normal/ARM, no como ruido inventado. Si la búsqueda de arcilla no convence, una de lino o piedra clara para la mesa y una arcilla/yeso para el pie.
- Cada `get` deja su entrada en `public/assets/LICENSES.json` con `source` y `licence: CC0-1.0`. Ese archivo viaja con la entrega. Presupuesto: HDRI 1k + una textura 2k (pocos MB); nace de la carpeta de activos, no se sube al front. La imagen final se sirve como WebP ligero (< 300 KB).

### 2. Modelado en código (la forma)
- **Cuerpo:** `LatheGeometry` con un perfil dibujado de fuera hacia dentro: pie con anillo, pared que sube con ligera curvatura, labio que sale, se redondea y vuelve a entrar con **grosor real de 4–5 mm**, y pared interior hasta el fondo. Escala en metros (alto 0,095 m; Ø 0,085 m). Nada de cilindro de pared cero.
- **Asa:** `TubeGeometry` sobre un `CatmullRomCurve3` con forma de oreja, sección ligeramente ovalada, con los dos extremos **entrando en la pared** (no flotando) y una pequeña variación de grosor; se une al cuerpo con el mismo material de esmalte.
- **Variación de artesanal:** ruido determinista (seeded) de baja frecuencia sobre el radio y la altura (±0,5–1 mm) para que el borde no sea un círculo perfecto, y un leve ladeo. El pie y el labio llevan chaflán/redondeo: ningún ángulo de 90° a la vista.
- **Materiales:**
  - Esmalte: `MeshPhysicalMaterial` con mapa de color pintado en canvas (`paint()`): crema con nubes de esmalte, motas de horno y alguna gota; `roughness 0.4`, `clearcoat 1`, `clearcoatRoughness 0.07`, y un **normal map de baja frecuencia en el clearcoat** para que el reflejo del estudio ondúle como un esmalte real. Nada de clearcoat plano tipo plástico.
  - Pie y borde de arcilla sin esmaltar: textura PBR CC0 de arcilla/yeso, rugosidad alta, con un poco de esmalte saltado donde se apoyaría el dedo (no uniforme).
  - Interior: mismo esmalte con leve cambio de tono; el fondo se ve más oscuro por oclusión.
- **Superficie de apoyo:** mesa o lino con textura CC0, para que la taza tenga dónde apoyarse y proyectar sombra.

### 3. Luz y composición
- `createStage({ canvas, hdri: "public/assets/<hdri_id>/<hdri_id>_1k.hdr", fov: 28, environment: 0.5, ao: { radius: 0.35, intensity: 1 } })`; para cerámica usar `NeutralToneMapping` (mantiene el color del esmalte fiel; la propia referencia de materiales lo indica para cerámica).
- **Una sola key con sombra** a 20–45° de inclinación, cálida, baja e intensa lo justo para rajar la superficie (`stage.key({ position: [-4, 6, 3], intensity: 2.5, color: "#fff1de" })`); opcional un rim frío muy débil detrás en la temperatura opuesta. Bajar el entorno antes que subir la key si la imagen queda plana.
- **Oclusión de contacto:** GTAO del stage + sombra de la taza sobre la mesa y del asa sobre el cuerpo. Si algo no toca su sombra, se corrige antes de seguir.
- **Cámara:** FOV 20–35° (tele corta) para que no parezca un juguete; encuadre no catálogo: la taza ligeramente descentrada, que el borde o el asa salgan del frame, con un momento legible (por ejemplo, una cuchara de madera apoyada o un pliegue de lino que sostiene la taza) — sin inventar vapor ni manos, que son ruta change-concept.
- Fondo: calidez neutra de la mesa, sin gradiente oscuro superpuesto para "hacer sitio al texto"; si la web necesita texto encima, que sea el espacio negativo de la composición.

### 4. Captura y revisión (no la primera captura como final)
```bash
node scripts/shoot.mjs --dir . --page comp.html --out shots/taza-1440.png --wait-ready
node scripts/shoot.mjs --dir . --page comp.html --out shots/taza-390.png --width 390 --height 844 --wait-ready
```
Abrir **cada** captura y responder las seis preguntas de la skill:
1. Tapando el texto, ¿la taza sigue mereciendo la mirada?
2. ¿Se sabe de dónde viene la luz? Si no, no tiene dirección.
3. ¿Cada forma toca algo y le proyecta sombra?
4. ¿Hay dos copias idénticas? (aquí solo hay una taza, pero revisar que asa y cuerpo no se repitan ni se crucen)
5. ¿Los bordes cogen brillo? Un ángulo recto se lee como ordenador.
6. ¿El color del esmalte sigue siendo el que se eligió tras el tone mapping?

Corregir **lo peor** (normalmente luz plana o clearcoat sin ondulación), recapturar y repetir hasta que ninguna respuesta falle. Hacer una pasada final con todos los materiales en gris: si la forma desaparece, la textura estaba tapando una geometría débil. Anotar número de revisiones y qué se cambió en `reports/taza-render.md`. Si tras dos arreglos sigue leyéndose plástico/demo, la regla de la skill es clara: no pulir a ciegas; cambiar a la foto real o simplificar el concepto y decirlo.

### 5. Entrega
- Exportar `public/images/gifts/taza-ceramica.webp` (y PNG de origen si se pide), con recorte 4:5 para móvil; es una **imagen fija**, no se envía escena 3D en tiempo real (no aporta nada si el visitante no interactúa y añade peso).
- `alt_text` descriptivo del objeto real, no de la herramienta, indicando que es ilustrativa/render.
- `public/assets/LICENSES.json` con cada HDRI/textura y su licencia CC0.
- Informe corto: ruta, luz, archivos, revisiones, **límites** (render, no foto; y que una foto propia sería la mejor opción si la taza es un producto real).
- Checklist de calidad: ruta declarada para el objeto focal; HDRI + key con sombra + oclusión de contacto; bordes biselados y superficie con escala correcta; capturas abiertas a 1440 y 390; licencias registradas y pesos dentro de presupuesto (1–2K).

---

## 4. Lo único que necesito de ti para cambiar o confirmar la ruta
¿La taza de la imagen es **un producto concreto que vendes** (entonces conviene una foto propia: mándame una o hazla con móvil y luz de ventana) o es una **imagen ilustrativa** para la sección de regalos (seguimos con la ruta `code`)? Si no dices nada, avanzo con `code`, formato 1:1 y un esmalte crema neutro que puedas teñir después al color de tu marca.
