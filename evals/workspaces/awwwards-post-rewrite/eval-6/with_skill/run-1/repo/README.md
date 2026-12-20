# FolioTabs — pestañas de archivador con luz de prueba

**Una frase:** las pestañas son separadores de un archivador sobre una hoja de pruebas y la luz que sigue al puntero es la lámpara de mesa: al moverse revela la trama de semitono de la impresión y, al soltarla, la hoja queda con una luz fija.

**Micro-mundo asumido:** portfolio de un estudio de diseño editorial/gráfico que trabaja con papel, tinta y pruebas de imprenta. La dirección no venía en el brief; es una suposición de una línea, no un sistema de marca cerrado.

**Lo que rechaza:** el control segmentado de píldoras, el brillo morado/azul, el borde de tarjeta que persigue al cursor, el vidrio esmerilado, los chips y las micro-etiquetas en mayúsculas espaciadas. La luz no es un adorno de tarjeta: ilumina la hoja y su trama, y nunca es la única señal de estado.

**Técnica:** HTML semántico + CSS + JavaScript sin dependencias (custom element `folio-tabs`). Es el escalón más ligero: el foco, el estado activo y el layout no necesitan JS; el JS solo añade el estado de pestañas, el seguimiento de luz con un `requestAnimationFrame` compartido y la limpieza.

---

## Archivos

| Archivo | Papel |
| --- | --- |
| `folio-tabs.css` | Componente: hoja, lomo, pestañas, luz, trama, paneles, estados y fallbacks. |
| `folio-tabs.js` | Custom element `folio-tabs`: selección, teclado, luz, API y evento. |
| `folio-tabs.d.ts` | Tipos para TypeScript (`value`, `select()`, `folio-change`). |
| `demo.html` / `demo.css` | Demo «Meridiano Estudio» con contenido real de muestra y los tokens semánticos. |

No hay fuentes remotas, imágenes, paquetes ni peticiones de red. La demo usa pilas de fuentes del sistema.

### Ver la demo

```bash
cd repo
python3 -m http.server 8000
# abrir http://localhost:8000/demo.html
```

Cualquier servidor estático sirve. El módulo debe servirse por HTTP(S), no `file://`.

---

## Uso rápido

Define tus tokens semánticos en el tema (los valores son de ejemplo; el componente no trae colores propios):

```css
:root {
  --color-surface: #f3ecdd;
  --color-text: #1f1a14;
  --color-accent: #b43a22;
  --radius-md: 16px;
  --duration-fast: 180ms;
}
```

Enlaza el CSS, carga el módulo y escribe el markup. Los roles nativos de pestañas viven en tu HTML; el componente los mejora.

```html
<link rel="stylesheet" href="folio-tabs.css">
<script type="module" src="folio-tabs.js"></script>

<folio-tabs role="region" aria-label="Proyectos seleccionados" value="tab-identidad">
  <div class="folio-tabs__lamp" aria-hidden="true"></div>

  <div class="folio-tabs__rack">
    <div class="folio-tabs__rail" role="tablist" aria-label="Áreas de trabajo">
      <button class="folio-tabs__tab" type="button" role="tab" id="tab-identidad"
              aria-selected="true" aria-controls="panel-identidad">Identidad</button>
      <button class="folio-tabs__tab" type="button" role="tab" id="tab-editorial"
              aria-selected="false" aria-controls="panel-editorial" tabindex="-1">Editorial</button>
      <button class="folio-tabs__tab" type="button" role="tab" id="tab-carteleria"
              aria-selected="false" aria-controls="panel-carteleria" tabindex="-1">Cartelería</button>
    </div>
  </div>

  <div class="folio-tabs__panels">
    <div class="folio-tabs__panel" role="tabpanel" id="panel-identidad"
         aria-labelledby="tab-identidad" tabindex="0">
      <!-- contenido del proyecto -->
    </div>
    <div class="folio-tabs__panel" role="tabpanel" id="panel-editorial"
         aria-labelledby="tab-editorial" tabindex="0" hidden>
      <!-- contenido del proyecto -->
    </div>
    <div class="folio-tabs__panel" role="tabpanel" id="panel-carteleria"
         aria-labelledby="tab-carteleria" tabindex="0" hidden>
      <!-- contenido del proyecto -->
    </div>
  </div>
</folio-tabs>
```

Notas de markup:

- Usa `<button type="button">` reales para las pestañas y `<div role="tabpanel">` para los paneles. Nunca pongas `role="tabpanel"` en un `<article>`.
- `id` y `aria-controls` / `aria-labelledby` deben coincidir. Si falta alguno, el componente genera ids y relaciones por orden, pero es mejor declararlos.
- `aria-selected="true"` marca la pestaña inicial; `value` en `<folio-tabs>` tiene prioridad. El componente sincroniza `tabindex`, `aria-selected`, `hidden` y `value`.
- Si añades un panel inactivo con `hidden`, el CSS lo muestra igualmente cuando el custom element no está definido (sin JS); así el contenido nunca desaparece.

### API

| Superficie | Tipo | Comportamiento |
| --- | --- | --- |
| `value` (atributo / propiedad) | `string` | Id de la pestaña activa. Leerlo devuelve el id actual. Asignarlo cambia la pestaña sin emitir `folio-change`; refleja el atributo `value`. |
| `select(id, { focus?, emit? })` | `(string, options?) => boolean` | Activa la pestaña por id. `focus: true` mueve el foco a la pestaña; `emit: false` evita el evento. Devuelve `false` si el id no existe o está deshabilitado. |
| `folio-change` | `CustomEvent<{ id: string }>` | Se emite en cambios de usuario (clic, flechas, Inicio/Fin) y en `select()` con `emit: true` (por defecto). `bubbles: true`. |
| `disabled` / `aria-disabled="true"` en una pestaña | atributo | La pestaña se omite en el teclado y en `select()`; su panel sigue existiendo y oculto. |

```js
const tabs = document.querySelector('folio-tabs');

tabs.addEventListener('folio-change', (event) => {
  console.log('Proyecto activo:', event.detail.id); // p. ej. "tab-editorial"
  history.replaceState(null, '', `#${event.detail.id}`);
});

tabs.value = 'tab-carteleria';                 // cambio silencioso
tabs.select('tab-editorial', { focus: true }); // cambio + foco + evento
```

En TypeScript, importa el tipo si lo necesitas:

```ts
import type { FolioTabs, FolioTabChangeDetail } from './folio-tabs.js';
```

---

## Tokens

### Consumidos (obligatorios)

| Token | Papel en el componente |
| --- | --- |
| `--color-surface` | Fondo de la hoja, texto sobre acento (selección de texto), relleno de mezclas. |
| `--color-text` | Texto, tramas de máscara, líneas derivadas, color base de mezclas. |
| `--color-accent` | Luz de la lámpara, trama de semitono, regla activa, foco, selección de texto, cursor. |
| `--radius-md` | Radio de la hoja y de las esquinas superiores de las pestañas. |
| `--duration-fast` | Transiciones de pestaña/luz y entrada del panel. |

No hay hexadecimales, `rgb()` ni nombres de color de marca dentro del componente: todo lo demás se deriva con `color-mix(in oklab, …)` a partir de esos cinco tokens. `--duration-fast` se usa para toda transición; la animación de entrada del panel también.

### Opcionales e internos

| Token | Valor por defecto | Uso |
| --- | --- | --- |
| `--font-text` | pila del sistema | Tipografía de pestañas; en la demo se define en `:root`. |
| `--font-display` | pila serif del sistema | Solo la demo, para títulos y monogramas. |
| `--folio-pad` | `clamp(1.25rem, 3.6vw, 2.75rem)` | Margen interior de hoja y lomo. |
| `--folio-hairline` | mezcla de `--color-text` al 18 % | Filetes de la hoja, bordes y reglas. |
| `--folio-soft-ink` | mezcla de `--color-text` al 76 % | Texto de pestañas inactivas. |
| `--folio-ease` | `cubic-bezier(.22,1,.36,1)` | Curva de transiciones y entrada. |
| `--folio-lamp-x`, `--folio-lamp-y` | `18%`, `0rem` | Posición de la luz. El JS las escribe en px; al salir del puntero quedan como luz fija. |

Puedes sobreescribir los internos por instancia:

```css
folio-tabs.caso-especial {
  --folio-pad: 1.25rem;
  --folio-hairline: color-mix(in oklab, var(--color-text) 28%, transparent);
}
```

### Contraste calculado (demo)

Con `--color-surface: #f3ecdd`, `--color-text: #1f1a14`, `--color-accent: #b43a22`:

| Combinación | Ratio | Nivel |
| --- | --- | --- |
| Texto sobre superficie | 14,68:1 | AAA |
| Acento sobre superficie (meta, foco, monograma grande) | 5,00:1 | AA |
| Superficie sobre acento (texto seleccionado) | 5,00:1 | AA |
| Pestaña inactiva (mezcla 76 % de texto) | 8,05:1 | AAA |
| Texto de cuerpo de la demo (mezcla 84 %) | 10,14:1 | AAA |
| Texto atenuado de la ficha (mezcla 72 %) | 7,10:1 | AAA |
| Pestaña deshabilitada (mezcla 60 % de texto) | 4,90:1 | AA |

`tokens_preview.py` se ejecutó sobre un manifiesto de la demo: 3/3 pares de contraste pasan y hay 0 variables CSS usadas sin definir. Los ratios son de la paleta de ejemplo; con tus tokens finales debes recalcularlos. El texto bajo la luz y la trama no se puede validar automáticamente con axe (fondo compuesto); la luz es tenue y queda detrás del texto, pero conviene comprobarlo con tus colores reales.

---

## Estados y contrato de interacción

| Estado | Visual | Comportamiento / accesibilidad |
| --- | --- | --- |
| Reposo | Hoja con lomo; luz fija tenue arriba a la izquierda; pestaña activa con borde, filete superior y barra inferior en acento. | Legible sin hover y sin JS. La forma y la barra inferior indican selección, no solo el color. |
| Hover (puntero fino) | Pestaña inactiva: borde y tinta completa, sube 1 px. La luz sigue al puntero y revela la trama. | Solo dentro de `@media (hover:hover) and (pointer:fine)` y sin movimiento reducido. Nunca bloquea clic ni foco. |
| Foco visible | Anillo de 2 px en `--color-accent` con offset de 3 px (panel: offset 4 px). | `:focus-visible` en pestañas y paneles. El rail tiene padding suficiente para que el anillo no se recorte. |
| Activo / presionado | Pestaña inactiva baja 1 px. | Solo con movimiento permitido; no hay cambio de tamaño ni CLS. |
| Seleccionada | `aria-selected="true"`, `tabindex="0"`, borde de pestaña de archivador, filete superior y barra inferior que tapa la regla del lomo. | Fondo transparente para que la luz siga viéndose. No depende de la luz. |
| Deshabilitada | Tinta atenuada (4,9:1), tachado y `cursor: not-allowed`; no recibe foco. | `<button disabled>` nativo, `tabindex="-1"`, se omite al pulsar flechas, Inicio o Fin. `select()` devuelve `false`. |
| Movimiento reducido | Sin animación de panel; transiciones a `none`; la luz no sigue al puntero. | La luz queda fija en su última posición o en la de reposo. Cambiar de pestaña es instantáneo. |
| Táctil / móvil | Lienzo estático con luz de reposo; objetivos de 46 px de alto; riel desplazable horizontalmente; la siguiente pestaña asoma al borde. | `pointerType === 'touch'` no activa la luz. Tocar selecciona; el panel se apila a una columna. Sin scroll horizontal de página a 320, 360, 390, 768, 1024 y 1440 px. |
| Sin JS | Se oculta el riel y todos los paneles se muestran apilados con sus separadores. | El contenido completo sigue disponible; el CSS `:not(:defined)` controla el fallback. |
| Colores forzados | Se oculta la luz; la pestaña activa recibe borde `Highlight`, filete superior, subrayado y barra inferior. | Estado legible sin depender de la luz ni de colores de marca. |

### Teclado (APG Tabs, activación automática)

| Tecla | Acción |
| --- | --- |
| `Tab` / `Shift+Tab` | Entra en la pestaña activa (solo ella tiene `tabindex="0"`), luego pasa al panel activo (`tabindex="0"`) y al siguiente control. |
| `→` / `←` | Siguiente / anterior pestaña habilitada; selecciona y mueve el foco. En `dir="rtl"` se invierte. |
| `Inicio` / `Fin` | Primera / última pestaña habilitada. |
| `Enter` / `Espacio` | En un `<button>` nativo activa la pestaña enfocada (con activación automática ya suele estar seleccionada al enfocarla). |

Las flechas envuelven al llegar al final. Las pestañas deshabilitadas se saltan. El panel activo se enfoca con `Tab` después de la pestaña; el foco no se mueve al cambiar de pestaña con el ratón. El rail desplaza la pestaña activa a la vista sin mover la página.

### Lector de pantalla

- `role="tablist"` con `aria-label`; cada pestaña es un `<button role="tab">` con `aria-selected`, `aria-controls`, `id` y `tabindex` en rover.
- Cada panel es `<div role="tabpanel">` con `aria-labelledby` apuntando a su pestaña, `tabindex="0"` y `hidden` cuando no está activo.
- Sin `aria-live`: el patrón de pestañas ya anuncia el panel al moverse con teclado; el contenido del panel es texto real. La luz y la trama son `aria-hidden="true"` y `pointer-events: none`.

---

## Movimiento, rendimiento y limpieza

- **Sin dependencias.** No hay React, Motion, GSAP, fuentes ni iconos. El JS es un módulo ES de ~11 KB sin comprimir.
- **Un solo listener de puntero** en la raíz, con `pointermove` coalescido en `requestAnimationFrame`; cada fotograma lee una vez `getBoundingClientRect()` y escribe `--folio-lamp-x/y`. No hay estado de framework ni re-render por frame.
- **La luz se apaga** si `(hover:hover) and (pointer:fine)` no se cumple o si `prefers-reduced-motion: reduce` está activo; los cambios de preferencia se escuchan con `MediaQueryList` y se limpian con el mismo `AbortController`.
- **Limpieza:** `disconnectedCallback` aborta listeners (riel, puntero, ventana, media queries), cancela el `requestAnimationFrame` pendiente y elimina `data-lamp`; al reconectar se inicializa de nuevo. No hay `setInterval`, `IntersectionObserver` ni animaciones infinitas.
- **Sin CLS:** las pestañas tienen borde transparente de 1 px siempre; el estado activo no cambia pesos ni tamaños; el foco usa `outline`; los paneles alternan con `hidden` (el panel anterior no ocupa espacio). La entrada del panel solo anima `opacity` y `transform` (6 px).
- **SSR / frameworks:** el markup es HTML normal con atributos ARIA; el script solo mejora el DOM en cliente. En React/Vue/Svelte/Astro se renderiza la misma etiqueta y se importa el módulo una vez en el cliente. La demo no necesita build.

---

## Spec portable (para llevar a otra pila)

- **Estructura:** `folio-tabs` → capa de luz `aria-hidden` + lomo (`rack` → `rail[role=tablist]` → `button[role=tab]`) + `panels` (`div[role=tabpanel][tabindex=0]`). Los paneles inactivos van con `hidden`; los roles y relaciones son los de arriba.
- **Tokens:** cinco obligatorios (`--color-surface`, `--color-text`, `--color-accent`, `--radius-md`, `--duration-fast`); derivados con `color-mix`; sin literales de color.
- **Máquina de estados:** `inicial` elige `value` válido → `aria-selected="true"` válido → primera pestaña habilitada. `seleccionar(id)` actualiza `aria-selected`, `tabindex` y `hidden`, refleja `value`, hace scroll horizontal mínimo para ver la pestaña activa y, si el cambio viene del usuario o de `select()`, emite `folio-change {id}`. `apuntar(x,y)` escribe las variables de luz solo si el puntero es fino y no hay movimiento reducido; `salir()` baja la opacidad de la luz y conserva la última posición.
- **Movimiento:** `--duration-fast` con `cubic-bezier(.22,1,.36,1)` para color, borde, sombra, transformación de hover y entrada del panel; 6 px de desplazamiento de entrada. Luz: opacidad 0,62 → 1 con puntero; trama 0,42 → 0,86. Reduced motion: transiciones y animación a `none`, luz fija, sin seguimiento.
- **Fallback:** sin JS el riel se oculta y todos los paneles se apilan; en táctil y reduced motion no hay seguimiento de puntero; en colores forzados se oculta la luz y la pestaña activa usa `Highlight` + subrayado.
- **Criterios de aceptación:** (1) con teclado, flechas/Inicio/Fin cambian pestaña y panel, saltan deshabilitadas, y `Tab` va de la pestaña activa al panel; (2) solo una pestaña tiene `tabindex="0"` y un panel está visible; (3) a 320 px no hay scroll horizontal de página y los objetivos miden ≥ 44 px; (4) el foco visible se ve en todas las pestañas; (5) con reduced motion la luz no se mueve y el panel aparece sin animación; (6) sin JS se leen los cuatro proyectos; (7) la luz no tapa ni impide clic, selección de texto o foco; (8) `value` no emite evento y `select()` sí.

---

## Verificación realizada

Comprobado en Chromium headless (Playwright) sobre `demo.html` y un fixture con pestaña deshabilitada y `dir="rtl"`:

- Escritorio 1440×1000: estados inicial, hover, foco, teclado (`→`, `←`, `Inicio`, `Fin`, salto de deshabilitadas, `Tab`/`Shift+Tab`), `value`, `select()`, `folio-change`, luz relativa al puntero y salida del puntero.
- Móvil 390×844 con `hasTouch` e `isMobile`: sin scroll horizontal de página, riel desplazable, toque cambia pestaña, la luz no se activa al tocar, teclado en móvil desplaza la pestaña activa a la vista; sin overflow también a 320, 360, 768, 1024 y 1440.
- Movimiento reducido: sin `data-lamp`, sin variables de luz, `animation: none` y `transition: none`.
- Sin JS: riel oculto, cuatro paneles visibles, sin overflow en escritorio y móvil.
- Colores forzados: luz oculta, pestaña activa con subrayado y borde `Highlight`.
- `axe-core` (WCAG 2.0/2.1/2.2 A/AA + best practices) sobre la demo: 0 violaciones; 1 resultado incompleto de contraste por los fondos con gradiente/`color-mix`, revisado a mano con los ratios de arriba.
- `tokens_preview.py`: 3/3 pares de contraste pasan, 0 variables usadas sin definir.
- `tsc --strict`: `folio-tabs.d.ts` y el uso tipado de `value`, `select()` y `folio-change` compilan sin errores.
