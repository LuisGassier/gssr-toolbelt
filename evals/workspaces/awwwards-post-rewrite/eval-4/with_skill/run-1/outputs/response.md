No puedo hacer ninguna de las dos cosas con `awwwards-visuals`, así que prefiero decírtelo antes de generar nada:

1. **No puedo copiar el look exacto de la web de un competidor.** Solo trabajo con referencias y assets propios, del cliente, de dominio público o con licencia adecuada, y anoto la fuente y la licencia en el plan del pack. Una captura de un competidor puede orientar la **estructura o el nivel** (qué secciones tiene, qué jerarquía usa), pero replicar su skin —paleta, tipografía, layout, copy o assets— queda fuera: hay riesgo de IP, de originalidad y de que el resultado no sea la identidad del cliente.

2. **No puedo entregar un único tablero alto con todas las secciones juntas.** La regla del pack es **un frame horizontal por sección** (6 secciones → 6 frames; 8 → 8). Un tablero comprimido o un collage colapsa las decisiones de cada sección en una tira que no se puede revisar al 50% de tamaño ni validar por variedad de composición. Si quieres verlas juntas, lo que sí puedo preparar es una hoja de contacto con los frames individuales lado a lado, además de la hoja de legibilidad al 50%.

Tampoco voy a saltarme el Direction Lock, el Style Anchor y el plan de pack: sin ellos los frames derivan hacia una estética genérica y no hay forma de auditar por qué cada sección se ve como se ve. Los prompts sí pueden omitirse si construimos los frames como HTML/CSS estáticos (etiquetados como comps, no como código de producción).

Para armar un pack honesto necesito, como mínimo:

- **Referencia propia o material de marca**: logo, paleta, tipografías, fotos o algún enlace/piezas de tu marca. Si usas una captura de competidor, admítela solo para analizar estructura y nivel, no como estilo a copiar.
- **Lista de secciones** (o la URL de tu propia web) para fijar el número de frames.
- **Copy real** de cada sección (titular ≤ 10 palabras, línea de apoyo ≤ 20, CTA ≤ 5) o, si aún no lo tienes, texto corto marcado como `SAMPLE` / `placeholder: true`. No invento métricas, testimonios, logos, premios ni precios.
- Si ya existe una identidad visual, cualquier restricción de marca que deba respetar.

En cuanto me pases eso, te propongo la dirección visual (Direction Lock + Style Anchor) y el plan de secciones antes de renderizar nada. Dime si quieres ir por frames estáticos HTML/CSS o por generación de imagen (el establecimiento de la dirección se hace primero con un frame de referencia aprobado y luego se encadenan los demás con el mismo ancla).
