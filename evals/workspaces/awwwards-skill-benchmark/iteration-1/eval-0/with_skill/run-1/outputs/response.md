# Norte Luz: plan de combinación (todavía no he programado nada)

He seguido `awwwards-taste` en modo `guided`. Aún no hay código, comps ni direcciones. El mapa completo está en `repo/.awwwards/recombination-map.md`. Abajo va lo que me pediste y, al final, lo que necesito de ti.

## Dos avisos antes de nada

1. **No encuentro tu proyecto Next.js.** El repo de trabajo es un fixture HTML plano de "Nimbus" (`index.html`, `styles.css`, `script.js`, sin `package.json`). No puedo detectar versión de Next, Tailwind ni librerías de scroll. Mientras no me indiques el proyecto, el plan de implementación asume los valores por defecto de la skill (Next 16 App Router, TypeScript, Tailwind v4). Lo cambio en cuanto vea tu `package.json`.
2. **Las referencias no están todas igual de verificadas.**
   - `site-frostgate-dive` y `site-vasari-archive` son borradores sacados del prompt publicado. Sus cifras (13 capas, 420vh, `lerp .085`, `k = 5.2`) no están medidas en un navegador.
   - `site-content-architecture` sí tiene un teardown medido (2026-12-19).
   - No he hecho capturas en vivo de ninguna de las tres, porque aquí no tengo red. Las haré con `shoot.mjs` cuando haya red, o tú puedes dispensar ese paso.

## Qué tomo de cada referencia

| Referencia | Tomo (mecanismo) | Traduzco | No tomo |
|---|---|---|---|
| **content-architecture** (editorial, es el *anfitrión*) | Una costura vertical dura entre texto plano y una mitad "mundo", con la navegación cruzándola. Etiquetas mono con numeración (`001 /`). Un único objeto que cambia de papel al hacer scroll. La prueba mostrada como la cosa real. | El vórtice de texto se convierte en **tu fotografía real**. La lógica cromática pasa a un acento sacado de tus fotos sobre un cromo neutro. | Los wipes dither/ASCII, el vórtice, la paleta crema/negro, el pop-up de email, el cuerpo vacío sin JS, la costura que solo existe en escritorio. |
| **frostgate-dive** (guest, eje *movimiento*) | **Una sola curva monótona** (claves 0 → .42 → 1) que mueve todo. **Una abertura de un objeto se convierte en la máscara** que revela la escena siguiente. Un escenario sticky dentro de un track alto. Al subir, se invierte exactamente. | Las 13 capas recortadas se convierten en **2 fotos + una abertura trazada** (un arco, un portal, una ventana o un patio de tu foto). | El estilo de papel recortado, el hero sin titular, las 19 capas enmascaradas, el reduced-motion de un solo fotograma congelado. |
| **vasari-archive** (guest, eje *layout/navegación*) | El **archivo por índice**: una regla de años, el elemento central que avanza con un spring, y una **hoja de detalle que crece desde el rectángulo exacto de la portada** (`clip-path`, ~1050 ms). Los pies de foto se mueven solo por máscara. | Los "lomos" pasan a ser **franjas verticales recortadas de la propia foto** (recorte CSS, sin hojas generadas). Las cintas y años pasan a ser tus obras y sus años. | La piel de papel gastado/VHS, el kanji, la revelación de tinta con desplazamiento SVG, `cursor:none`, el secuestro de la rueda. |

## Cómo se combinan sin chocar

Elijo **un anfitrión y dos invitados**, cada invitado en un solo eje. La skill lo exige porque tres tarjetas que aportan layout, paleta y movimiento a la vez dan un collage.

Hay cuatro choques reales y los resuelvo así:

1. **Quién manda en la rueda.**
   - Frostgate necesita un track de scroll nativo.
   - Vasari original es una pantalla fija que intercepta la rueda y avanza por pasos.
   - Content-architecture usa Lenis.
   - **Solución:** un único Lenis y un único `rAF`. El archivo también se mueve por progreso de scroll, con un tramo sticky corto. Drag, teclas y clic en la regla de años mueven el mismo valor. No intercepto la rueda.
2. **Primer viewport.** Frostgate no tiene titular; content-architecture tiene H1 y botones. **Solución:** la costura dividida con H1 y una acción en la mitad izquierda, y la foto en la derecha. El H1 existe por SEO y LCP, así que descarto el "sin titular".
3. **Dos transiciones competidoras.** Descarto el dither wipe y la tinta. La única transición de escena es la abertura que crece. Para entrar en una obra, la única revelación es la hoja que crece desde su portada.
4. **Dos layouts.** La costura vive solo en el hero. Al hacer scroll, la mitad de la foto **crece hasta ocupar toda la pantalla**. Es el mismo gesto que "la mitad derecha se hincha" de content-architecture, y es el mismo gesto que la abertura de Frostgate. La costura vuelve **dentro de la hoja de obra**: datos a la izquierda, fotos a la derecha.

**Recorrido:**

1. Hero con costura.
2. La abertura de la foto A revela la foto B.
3. Archivo por años.
4. Hoja de obra.
5. Estudio y contacto.

**Presupuesto del movimiento:**

- Dos momentos fuertes: la inmersión y el crecimiento de la hoja.
- Un solo portador pesado: fotografía. Sin vídeo ni WebGL.
- Un solo sistema de cromo: etiquetas mono y líneas finas.
- Esquinas a 0.
- Dos curvas de easing.

**Estilo (lo dejas en mis manos):** la hipótesis de partida es que las fotos pongan el color y todo lo demás sea sobrio. Tipografía grotesca y mono, y un acento muestreado de tus fotos. Esto **no es todavía una dirección**. La skill me obliga a pasar por `deal` y por la página de decisión, con tres direcciones, y tú eliges.

**Lo que habrá que comprobar:** la prueba "quita el logo". Si el resultado podría ser de cualquier estudio, no vale.

## Cómo lo implemento en Next.js

Esto es un esquema, sujeto a lo que tenga tu proyecto real:

```text
app/layout.tsx                     fuentes next/font, skip link, <LenisProvider> (único dueño del scroll)
app/page.tsx                       Server Component: Hero · Dive · Archive · Studio · Contact
app/obras/[slug]/page.tsx          página completa de obra (SEO, compartible, sin JS)
app/@sheet/(.)obras/[slug]/page.tsx  ruta interceptada: la hoja que crece desde la portada
content/projects.ts                datos reales tipados: slug, título, año, lugar, fotos, alt, abertura
components/motion/                 Lenis, spline monótona de Hermite, useScrollProgress
components/sections/               Dive (isla cliente), ArchiveStage (isla cliente), lista <ol> en servidor
```

- **Dependencias:** solo `lenis`, y solo si no tienes ya una librería de scroll. Si usas `framer-motion` o `gsap`, me quedo con ellas. No añado una segunda capa de animación.
- **Texto en el DOM.** El H1, los títulos y las listas de obras vienen del servidor, no de las islas cliente.
- **Imágenes:** `next/image` con AVIF y `sizes` explícitos. Solo la foto del hero lleva prioridad. Las portadas del archivo son miniaturas ligeras, y las fotos de obra se cargan al abrir la hoja.
- **Fallbacks:**
  - Sin JS: el servidor entrega una lista de obras enlazadas.
  - Con `prefers-reduced-motion`: foto A y foto B apiladas, y el archivo en cuadrícula. Sin animación.
  - En 390 px: la costura pasa a horizontal (texto arriba, foto abajo). El archivo se arrastra con el dedo.
- **Accesibilidad:** foco visible, flechas/Enter/Esc en el archivo, y cursor nativo.
- **Presupuestos:** LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Los mediré tras construir.

**Producibilidad de la inmersión.** Tus fotos no son recortes, así que la escalera es:

1. Dos fotos más una abertura trazada a mano. Es la opción recomendada.
2. Añadir 2–3 bandas de profundidad con degradados.
3. Recortes reales de cielo, edificio y primer plano. Solo si me confirmas que tienes o aceptas ese proceso.

Todo depende de que tengas una foto con una abertura clara y otra "de dentro" que le corresponda.

## Pasos que siguen (cada uno con su puerta)

Brief completo → 3 estudios (capturas en vivo o dispensa tuya) → `deal` → tres direcciones en la página de decisión (eliges tú) → receta y declaración de assets → 2–3 comps (aprobación tuya) → `design.md` → hero → jurado → resto → verificación → `check ship`.

## Lo que necesito de ti (una sola ronda)

1. **Tu proyecto Next.js.** ¿Dónde está? Dime la versión de Next, si usas Tailwind (v3 o v4), qué librerías de scroll/animación tienes ya, el gestor de paquetes y los idiomas (es/va/en).
2. **Público y acción.** ¿Quién te contrata: estudios de arquitectura, promotoras, revistas, administraciones? ¿Qué debe hacer la visita: pedir presupuesto, encargar un reportaje, ver el portfolio?
3. **Hechos reales.** Servicios, clientes y obras que puedo nombrar, zona de trabajo, contacto, y si muestras precios. No inventaré nada. Sin dato, un hueco queda marcado `SAMPLE` solo si me lo autorizas.
4. **Las fotos.** ¿Cuántas, a qué resolución y en qué formato? Por obra, necesito nombre, año, lugar y autoría arquitectónica. ¿Tienes permiso de los arquitectos y propietarios para publicarlas? ¿Hay alguna con una abertura clara (arco, portal, patio, ventana) y su pareja interior para la inmersión? ¿Tienen un tratamiento de color parecido entre sí?
5. **Cuánto arriesgar.** No me has dado un nivel. Lo que describes lo leo como **`expressive`**: dos o tres momentos de autor (inmersión, hoja que crece). Dime si lo cambio:
   - **`sober`:** fotografía primero, un solo momento (la inmersión) y el archivo como índice limpio.
   - **`expressive`:** lo descrito arriba.
   - **`extreme`:** la misma foto-escenario se reconfigura durante toda la visita, de hero a archivo, a hoja y a contacto.

No hay `design.md` previo que reutilizar o reemplazar, así que no te pregunto por eso.
