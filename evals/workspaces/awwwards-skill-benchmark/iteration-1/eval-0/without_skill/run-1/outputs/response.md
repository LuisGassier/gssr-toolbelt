# Norte Luz — plan previo (sin código todavía)

## Lo que he encontrado, y que cambia el plan

1. **El repo no es Next.js.** Solo hay `index.html`, `styles.css`, `script.js` y un README. Es la landing de plantilla "Nimbus" (SaaS morado, tarjetas de cristal, precios, emojis). No hay `package.json`, ni `app/`, ni fotos tuyas. Nada de eso sirve para Norte Luz, así que el proyecto Next.js se crea de cero. Antes de borrar o sustituir los archivos de Nimbus necesito tu OK.
2. **No puedo ver las tres referencias.** `site-frostgate-dive`, `site-vasari-archive` y `site-content-architecture` no están en el entorno y no tengo red. La skill `awwwards-taste` tampoco está disponible, así que aplico criterio propio. Lo que sigue de cada referencia es **lo que infiero por el nombre y por lo que suele significar cada mecánica**. Marco cada punto como **[supuesto]** y debes confirmarlo con un enlace o capturas. Si algo no coincide, el diseño de abajo se ajusta sin tocar la estructura.
3. **No hay fotos.** Diseño con huecos tipados y proporciones declaradas. El estilo visual está pensado para fotos de edificios, no para fotos genéricas.

---

## 1. Qué tomo de cada referencia

| Referencia | Tomo | No tomo |
|---|---|---|
| **frostgate-dive** (mecánica de scroll) | **[supuesto]** Una secuencia anclada (*pinned*) en la que el scroll "te mete" en la imagen: zoom o encuadre progresivo, un solo protagonista a pantalla, y progreso ligado al scroll, no al tiempo. | Efectos de ambiente (hielo, partículas, profundidad 3D). Con fotografía real de edificios, el protagonista es la foto y no hace falta una escena WebGL. |
| **vasari-archive** (archivo por índice) | **[supuesto]** Una lista tipográfica densa de obras (nº, nombre, año, tipología, lugar). Al pasar el cursor o enfocar una fila aparece la imagen. Filtros y orden como parte del diseño. | Reproducir una estética de museo antiguo (serif clásica, marcos, sepia). Tomo la *estructura* de archivo, no la piel. |
| **content-architecture** (tratamiento editorial) | **[supuesto]** Jerarquía de contenido con criterio de revista: columnas con propósito, pies de foto con datos, notas numeradas, párrafos con medida cómoda, silencios entre bloques. | Densidad de texto de un sitio de documentación. Una landing de estudio no puede pedir lectura larga antes de enseñar el trabajo. |

## 2. Cómo se combinan sin chocar

Las tres referencias compiten por lo mismo: la atención durante el scroll. Para que no choquen, **cada una manda en una zona distinta y hay una sola regla de movimiento para todo el sitio**.

**Idea rectora: "Luz de norte".** La luz del norte es constante, difusa y sin sombras duras, la que usan pintores y arquitectos para ver bien un volumen. Es el nombre de la marca y la justificación del estilo: el sitio se ve como se ve un edificio bajo esa luz, con calma, precisión y sin efectos.

### Reparto por actos

| Acto | Dominante | Qué pasa |
|---|---|---|
| **I. Inmersión** (~300vh en escritorio) | Dive | Un edificio ocupa la pantalla. Al scrollear, el encuadre se cierra: fachada, luego detalle (junta, sombra, material), luego textura. Cada paso lleva un rótulo mínimo ("01 / Fachada"). |
| **II. Archivo** | Índice | El último encuadre del dive **se convierte en la primera fila abierta del índice**. Es la costura clave: la imagen no desaparece, se encoge a miniatura y la lista aparece alrededor. Aquí el scroll es nativo: no hay pin ni parallax. |
| **III. Editorial** | Editorial | Al abrir una obra (página propia `/archivo/[slug]`), texto en columnas, pies de foto con datos de toma y notas numeradas. También un manifiesto corto de 3-4 líneas entre el dive y el archivo. |
| **IV. Contacto** | Editorial | Cierre sobrio: un mensaje, un formulario con etiquetas visibles y un correo directo. |

### Reglas anti-choque

1. **Un solo motor de scroll**, un solo conjunto de curvas y duraciones. Nada de que el dive use una física y el índice otra.
2. **Solo se mueve una cosa a la vez.** Durante el pin, el texto está quieto. En el índice, solo se mueve la vista previa.
3. **El pin termina antes de que empiece cualquier interacción.** Nadie intenta leer o filtrar sobre contenido anclado.
4. **Una rejilla de 12 columnas para todo.** El dive coloca el rótulo en las mismas columnas donde luego irán `nº / título / año` del índice. Eso da continuidad visual entre actos sin decoración.
5. **Dos tipografías y una escala.** Una serif de display para títulos y texto editorial, una mono para metadatos (nº, año, coordenadas, pies). La mono es la voz del archivo, la serif es la voz de la revista, y juntas las une el dive.
6. **Color: papel, tinta y un acento.** Papel cálido (~`#ECE9E2`), tinta casi negra (~`#14130F`) y un único acento rojo-bermellón (el de la línea de corrección en un plano) usado solo para estado activo y enlaces. La paleta es neutra a propósito: los colores los ponen los edificios.
7. **Sin vidrio, sin degradados, sin sombras de tarjeta, sin emojis, sin "tarjetas iguales".** Los tics de Nimbus no pasan.

### Beat sheet

1. Hero: foto a sangre, "Norte Luz" y una línea ("Fotografía de arquitectura. Valencia."). Sin doble CTA.
2. Dive: 3-4 encuadres de **un mismo edificio**, de general a detalle.
3. Manifiesto: 3-4 líneas sobre cómo trabajáis la luz y a quién servís.
4. Archivo: índice completo con filtros por año, tipología y ciudad.
5. Obra: página editorial por proyecto.
6. Contacto y pie.

## 3. Cómo lo implementaría en Next.js

### Base

- **Next.js (App Router) + TypeScript.** Si ya tienes una versión o gestor de paquetes preferido, dímelo y lo respeto.
- Fuentes con `next/font` (autoalojadas, sin petición a terceros).
- CSS: variables para tokens (color, escala tipográfica, rejilla) y CSS Modules o Tailwind, según prefieras. No mezclaría ambos.

### Estructura propuesta

```
app/
  layout.tsx            tokens, fuentes, skip link, nav accesible
  page.tsx              composición de actos I-IV (Server Component)
  archivo/[slug]/page.tsx   editorial por obra (generateStaticParams)
components/
  dive/                 'use client': único componente con pin + scroll
  archive/              índice (servidor) + preview (cliente, ligero)
  editorial/            columnas, pie de foto, nota
content/
  projects.ts           datos tipados de cada obra
public/ o CDN           fotos
```

### Datos

Un único `projects.ts` alimenta el dive, el índice y las páginas de obra. Cada entrada incluye: `slug`, `title`, `year`, `type`, `city`, `architect`, `credits`, `images[]` (src, ancho, alto, alt, pie) y `body`. **Sin datos inventados:** nada de clientes, cifras ni testimonios falsos.

### Scroll y movimiento

- **Dive:** GSAP + ScrollTrigger (pin + scrub) y Lenis para inercia, solo si me confirmas que la referencia lo requiere. Si el movimiento es sencillo, bastan `animation-timeline: scroll()` y `clip-path` en CSS, sin librería.
- **Índice:** sin librería. Servido por servidor. Filtros en `searchParams` (URL compartible, indexable). La previsualización responde a `:hover` y `:focus-visible`.
- **Transición dive → índice:** misma imagen, mismo `src`, cambio de tamaño con `clip-path` o View Transitions.
- **Obra → archivo:** View Transitions entre rutas.
- Solo `transform`, `opacity` y `clip-path`. Nada de `transition: all`.

### Imágenes

- `next/image` con `width` y `height` reales, `sizes` ajustado y `placeholder="blur"`.
- Solo el primer encuadre lleva `priority`; el resto, `loading="lazy"`.
- AVIF/WebP y un tope de peso por encuadre. Es lo que más condiciona el LCP, así que me importa más que cualquier efecto.

### Accesibilidad y degradación

- `prefers-reduced-motion`: el dive se convierte en una secuencia vertical normal, sin pin.
- **En móvil no hay pin:** encuadres apilados con un parallax mínimo o ninguno. El pin sobre pantalla táctil con barra de URL dinámica suele fallar, y usaré `svh` en lugar de `vh`.
- Sin JavaScript, el contenido se ve completo.
- Índice como `<ul>` o `<table>` semántica, con foco visible, `alt` real y navegación por teclado.
- Contacto con `<label>` visibles, validación inline y estado persistente. Server Action o Route Handler, y el servicio de envío lo elegimos juntos.

### Orden de trabajo

1. Scaffold + tokens + layout + `projects.ts` con 3 obras de ejemplo.
2. Índice y página de obra (lo que más aporta con menos riesgo).
3. Dive y la costura con el índice.
4. Pulido: reduced-motion, móvil, rendimiento, SEO (metadatos, `Organization` y `ImageObject` en JSON-LD).

---

## Lo que necesito de ti antes de programar

1. **Las tres referencias:** enlace o capturas. Sin eso, mis puntos marcados **[supuesto]** pueden estar equivocados.
2. **Las fotos:** cuántas, qué obras, orientación (vertical/horizontal), color o blanco y negro, y si hay una serie de un mismo edificio con varios encuadres. El dive necesita esa serie.
3. **¿Puedo reemplazar** los archivos de Nimbus por un proyecto Next.js nuevo en este directorio?
4. **Idiomas:** ¿solo español, o español e inglés?
5. **Objetivo de la página:** ¿conseguir encargos de arquitectos y estudios, de revistas, o ambos? Cambia el peso del contacto y del archivo.

Cuando confirmes esto, empiezo por el paso 1.
