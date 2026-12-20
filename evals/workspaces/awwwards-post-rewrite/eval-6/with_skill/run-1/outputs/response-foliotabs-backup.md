# FolioTabs — pestañas de archivador con luz de prueba

**Asunción de dirección:** un portfolio de estudio de diseño editorial/gráfico que trabaja con papel, tinta y pruebas de imprenta (la dirección no venía en el brief; es una suposición de una línea).

**Idea memorable:** las pestañas son separadores de un archivador sobre una hoja de pruebas y la luz que sigue al puntero es la lámpara de mesa: al moverse revela la **trama de semitono** de la impresión; al salir, la hoja conserva una luz fija. No es una tarjeta con borde *spotlight*: la luz ilumina la hoja y su textura, y nunca es la única señal de estado.

**Técnica y trade-off:** HTML semántico + CSS + un custom element sin dependencias (`folio-tabs`, ~11 KB de JS sin comprimir). El foco, el estado activo y el layout funcionan sin JS; el JS solo añade selección, teclado y el seguimiento de luz con un único `requestAnimationFrame`. En táctil o con `prefers-reduced-motion` la luz no persigue al puntero: queda fija, y la pestaña activa se distingue por forma, filete y barra, no por luz.

Archivos en `repo/`:

| Archivo | Contenido |
| --- | --- |
| `folio-tabs.css` | Hoja, lomo, pestañas, luz, trama, paneles, estados y fallbacks. |
| `folio-tabs.js` | Custom element: selección, teclado APG, luz, API y evento. |
| `folio-tabs.d.ts` | Tipos para TypeScript. |
| `demo.html` / `demo.css` | Demo «Meridiano Estudio» con cuatro proyectos de muestra. |

Demo local (sin red):

```bash
cd repo
python3 -m http.server 8000
# abrir http://localhost:8000/demo.html
```

---

## Cómo usarlo

### 1. Define tus cinco tokens semánticos

Los valores son de ejemplo; el componente no trae colores propios.

```css
:root {
  --color-surface: #f3ecdd;
  --color-text: #1f1a14;
  --color-accent: #b43a22;
  --radius-md: 16px;
  --duration-fast: 180ms;
}
```

### 2. Enlaza CSS y JS, y escribe el markup

Los roles de pestaña viven en tu HTML; el componente los mejora. Usa `<button type="button">` reales y `<div role="tabpanel">` para los paneles.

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

- `id`, `aria-controls` y `aria-labelledby` deben coincidir. Si falta alguno, el componente genera ids y relaciones por orden.
- `value` en `<folio-tabs>` tiene prioridad sobre `aria-selected="true"`. El componente sincroniza `aria-selected`, `tabindex`, `hidden` y `value`.
- Sin JS, el CSS oculta el riel y muestra todos los paneles apilados, aunque tengan `hidden`. El contenido nunca desaparece.

### 3. API

| Superficie | Tipo | Comportamiento |
| --- | --- | --- |
| `value` (atributo / propiedad) | `string` | Id de la pestaña activa. Asignarlo cambia la pestaña **sin** emitir `folio-change`; refleja el atributo `value`. |
| `select(id, { focus?, emit? })` | `(string, options?) => boolean` | Activa una pestaña. `focus: true` mueve el foco; `emit: false` evita el evento. Devuelve `false` si el id no existe o está deshabilitado. |
| `folio-change` | `CustomEvent<{ id: string }>` | En cambios de usuario (clic, flechas, Inicio/Fin) y en `select()` con `emit: true` (por defecto). `bubbles: true`. |
| `disabled` / `aria-disabled="true"` | atributo en la pestaña | La pestaña se salta con el teclado y `select()` devuelve `false`; su panel sigue existiendo y oculto. |

```js
const tabs = document.querySelector('folio-tabs');

tabs.addEventListener('folio-change', (event) => {
  console.log('Proyecto activo:', event.detail.id); // p. ej. "tab-editorial"
  history.replaceState(null, '', `#${event.detail.id}`);
});

tabs.value = 'tab-carteleria';                  // cambio silencioso
tabs.select('tab-editorial', { focus: true });  // cambio + foco + evento
```

En TypeScript:

```ts
import type { FolioTabs, FolioTabChangeDetail } from './folio-tabs.js';
```

En React, Vue, Svelte o Astro: renderiza la misma etiqueta `<folio-tabs>` con su markup y carga `folio-tabs.js` una vez en el cliente; el componente es DOM normal (sin Shadow DOM), por lo que el contenido SSR es visible desde el primer HTML.

---

## Código completo

### `folio-tabs.css`

```css
/* ==========================================================================
   FolioTabs — "la lupa sobre la prueba de impresión"
   Pestañas de archivador sobre una hoja; una luz cálida sigue al puntero y
   revela la trama de semitono de la impresión. Sin dependencias.

   Tokens semánticos requeridos:
     --color-surface   papel / fondo de la hoja
     --color-text      tinta / texto
     --color-accent    luz, trama, regla activa, foco
     --radius-md       radio de hoja y pestañas
     --duration-fast   transiciones y entrada de panel

   Tokens opcionales: --font-text, --font-display (solo demo).
   ========================================================================== */

folio-tabs {
  /* Internos: se pueden sobreescribir por instancia. */
  --folio-lamp-x: 18%;
  --folio-lamp-y: 0rem;
  --folio-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --folio-pad: clamp(1.25rem, 3.6vw, 2.75rem);
  --folio-hairline: color-mix(in oklab, var(--color-text) 18%, transparent);
  --folio-soft-ink: color-mix(in oklab, var(--color-text) 76%, var(--color-surface));

  display: block;
  position: relative;
  isolation: isolate;
  overflow: clip;
  border: 1px solid var(--folio-hairline);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: var(--font-text, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif);
  box-shadow: 0 28px 56px -44px color-mix(in oklab, var(--color-text) 60%, transparent);
  caret-color: var(--color-accent);
  accent-color: var(--color-accent);
}

folio-tabs *,
folio-tabs *::before,
folio-tabs *::after {
  box-sizing: border-box;
}

folio-tabs ::selection {
  background: var(--color-accent);
  color: var(--color-surface);
}

/* ----- La luz: capa decorativa bajo el contenido ------------------------- */

.folio-tabs__lamp {
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0.62;
  background: radial-gradient(
    circle 23rem at var(--folio-lamp-x) var(--folio-lamp-y),
    color-mix(in oklab, var(--color-accent) 22%, transparent) 0%,
    color-mix(in oklab, var(--color-accent) 9%, transparent) 40%,
    transparent 70%
  );
  transition: opacity var(--duration-fast) var(--folio-ease);
}

/* Trama de semitono: solo se ve donde llega la luz. */
.folio-tabs__lamp::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    circle,
    color-mix(in oklab, var(--color-accent) 54%, transparent) 0 1px,
    transparent 1.5px
  );
  background-size: 6px 6px;
  opacity: 0.42;
  -webkit-mask-image: radial-gradient(
    circle 18rem at var(--folio-lamp-x) var(--folio-lamp-y),
    var(--color-text) 0%,
    transparent 72%
  );
  mask-image: radial-gradient(
    circle 18rem at var(--folio-lamp-x) var(--folio-lamp-y),
    var(--color-text) 0%,
    transparent 72%
  );
  transition: opacity var(--duration-fast) var(--folio-ease);
}

folio-tabs[data-lamp="on"] .folio-tabs__lamp {
  opacity: 1;
}

folio-tabs[data-lamp="on"] .folio-tabs__lamp::before {
  opacity: 0.86;
}

/* ----- Lomo / rail de pestañas ------------------------------------------- */

.folio-tabs__rack {
  position: relative;
  z-index: 1;
  margin-inline: var(--folio-pad);
  padding-top: clamp(0.75rem, 2vw, 1.25rem);
}

/* La regla del lomo, independiente del scroll horizontal. */
.folio-tabs__rack::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: 0.375rem;
  height: 1px;
  background: var(--folio-hairline);
  pointer-events: none;
}

.folio-tabs__rail {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  gap: 0.2rem;
  margin: 0;
  padding: 0.4rem 0.4rem 0.375rem;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-padding-inline: 0.75rem;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}

.folio-tabs__rail::-webkit-scrollbar {
  display: none;
}

.folio-tabs__tab {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.875rem; /* 46px: objetivo táctil cómodo */
  padding: 0.7rem 1.05rem 0.65rem;
  border: 1px solid transparent;
  border-block-end: 0;
  border-start-start-radius: var(--radius-md);
  border-start-end-radius: var(--radius-md);
  border-end-start-radius: 0;
  border-end-end-radius: 0;
  background: transparent;
  color: var(--folio-soft-ink);
  font: inherit;
  font-size: clamp(0.9375rem, 0.9rem + 0.1vw, 1rem);
  font-weight: 550;
  line-height: 1.1;
  letter-spacing: 0.005em;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  transition:
    color var(--duration-fast) var(--folio-ease),
    border-color var(--duration-fast) var(--folio-ease),
    box-shadow var(--duration-fast) var(--folio-ease),
    transform var(--duration-fast) var(--folio-ease);
}

.folio-tabs__tab[aria-selected="true"] {
  color: var(--color-text);
  border-color: var(--folio-hairline);
  box-shadow: inset 0 2px 0 0 var(--color-accent);
  cursor: default;
}

/* La pestaña activa tapa la regla del lomo: queda unida al panel. */
.folio-tabs__tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset-inline: -1px;
  bottom: -1px;
  height: 2px;
  background: var(--color-accent);
  pointer-events: none;
}

.folio-tabs__tab:disabled {
  color: color-mix(in oklab, var(--color-text) 60%, var(--color-surface));
  text-decoration: line-through;
  text-decoration-thickness: 1px;
  cursor: not-allowed;
}

.folio-tabs__tab:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .folio-tabs__tab:not(:disabled):not([aria-selected="true"]):hover {
    color: var(--color-text);
    border-color: var(--folio-hairline);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .folio-tabs__tab:not(:disabled):not([aria-selected="true"]):hover {
    transform: translateY(-1px);
  }

  .folio-tabs__tab:not(:disabled):not([aria-selected="true"]):active {
    transform: translateY(1px);
  }
}

/* ----- Paneles ----------------------------------------------------------- */

.folio-tabs__panels {
  position: relative;
  z-index: 1;
  padding: clamp(1.4rem, 3.2vw, 2.25rem) var(--folio-pad) var(--folio-pad);
}

.folio-tabs__panel {
  border-radius: calc(var(--radius-md) * 0.5);
  outline: none;
}

.folio-tabs__panel[hidden] {
  display: none;
}

.folio-tabs__panel:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

@keyframes folio-tabs-panel-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .folio-tabs__panel:not([hidden]) {
    animation: folio-tabs-panel-in var(--duration-fast) var(--folio-ease) both;
  }
}

/* ----- Sin JS: todo el contenido queda visible --------------------------- */

folio-tabs:not(:defined) .folio-tabs__rack {
  display: none;
}

folio-tabs:not(:defined) .folio-tabs__panels {
  display: grid;
  gap: var(--folio-pad);
}

folio-tabs:not(:defined) .folio-tabs__panel[hidden] {
  display: block;
}

folio-tabs:not(:defined) .folio-tabs__panel + .folio-tabs__panel {
  border-top: 1px solid var(--folio-hairline);
  padding-top: var(--folio-pad);
}

/* ----- Móvil: la siguiente pestaña asoma al borde ------------------------ */

@media (max-width: 520px) {
  .folio-tabs__tab {
    padding-inline: 0.72rem;
  }
}

/* ----- Movimiento reducido ----------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .folio-tabs__tab,
  .folio-tabs__lamp,
  .folio-tabs__lamp::before {
    transition: none;
  }

  .folio-tabs__panel:not([hidden]) {
    animation: none;
  }

  .folio-tabs__tab:not(:disabled):hover,
  .folio-tabs__tab:not(:disabled):active {
    transform: none;
  }
}

/* ----- Colores forzados / alto contraste --------------------------------- */

@media (forced-colors: active) {
  .folio-tabs__lamp {
    display: none;
  }

  .folio-tabs__tab[aria-selected="true"] {
    border-color: Highlight;
    color: ButtonText;
    box-shadow: inset 0 3px 0 0 Highlight;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.28em;
  }

  .folio-tabs__tab[aria-selected="true"]::after {
    background: Highlight;
  }

  .folio-tabs__tab:focus-visible,
  .folio-tabs__panel:focus-visible {
    outline-color: Highlight;
  }
}
```

### `folio-tabs.js`

```js
/**
 * <folio-tabs> — pestañas de archivador con luz de prueba de impresión.
 *
 * Markup: roles tablist/tab/tabpanel reales; los botones son <button> nativos.
 * API:
 *   - atributo/propiedad `value`: id de la pestaña activa.
 *   - método `select(id, { focus?, emit? })`: activa una pestaña; devuelve boolean.
 *   - evento `folio-change` (bubbles): detail = { id }. Solo en cambios de usuario
 *     o llamadas a select() con emit=true; la propiedad value no emite.
 *
 * Funciona sin JS: el CSS muestra todos los paneles y oculta el rail.
 * La luz solo sigue al puntero en (hover:hover) + (pointer:fine) y sin
 * prefers-reduced-motion; en táctil o movimiento reducido queda fija.
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
let instanceCount = 0;

export class FolioTabs extends HTMLElement {
  static observedAttributes = ["value"];

  #rail = null;
  #tabs = [];
  #panels = [];
  #activeId = "";
  #ready = false;
  #abort = null;
  #fine = null;
  #calm = null;
  #lampArmed = false;
  #lampFrame = 0;
  #lampPoint = null;
  #reflecting = false;

  connectedCallback() {
    if (this.#ready) return;

    const rail = this.querySelector('.folio-tabs__rack [role="tablist"], [role="tablist"]');
    if (!rail) return;

    const candidates = Array.from(rail.querySelectorAll('[role="tab"]'));
    const allPanels = Array.from(this.querySelectorAll('[role="tabpanel"]'));
    if (!candidates.length || !allPanels.length) return;

    // Empareja cada pestaña con su panel por aria-controls; si falta, por orden.
    const pairs = candidates
      .map((tab, index) => {
        const controls = tab.getAttribute("aria-controls");
        const panel = controls
          ? allPanels.find((node) => node.id === controls)
          : allPanels[index];
        return panel ? { tab, panel } : null;
      })
      .filter(Boolean);
    if (!pairs.length) return;

    const enabled = pairs.filter(({ tab }) => !this.#isDisabled(tab));
    if (!enabled.length) return;

    this.#rail = rail;
    this.#tabs = pairs.map((pair) => pair.tab);
    this.#panels = pairs.map((pair) => pair.panel);

    // Completa ids y relaciones ARIA que falten.
    const base = `folio-tabs-${++instanceCount}`;
    pairs.forEach(({ tab, panel }, index) => {
      if (!tab.id) tab.id = `${base}-tab-${index}`;
      if (!panel.id) panel.id = `${base}-panel-${index}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      if (tab instanceof HTMLButtonElement) tab.type = "button";
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
    });

    // Estado inicial: atributo value válido > aria-selected="true" > primera activa.
    const requested = this.getAttribute("value");
    const wanted = this.#tabs.find((tab) => tab.id === requested && !this.#isDisabled(tab));
    const marked = this.#tabs.find(
      (tab) => tab.getAttribute("aria-selected") === "true" && !this.#isDisabled(tab),
    );
    const initial = wanted ?? marked ?? enabled[0].tab;

    this.#ready = true;
    this.#bind();
    this.#startLamp();

    // Sincroniza todo sin robar foco ni emitir en el montaje inicial.
    this.#select(initial.id, { focus: false, emit: false, scroll: false });
  }

  disconnectedCallback() {
    this.#abort?.abort();
    this.#abort = null;
    this.#stopLamp();
    this.#ready = false;
    this.#rail = null;
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (name !== "value" || this.#reflecting || !this.#ready) return;
    if (newValue === null || newValue === this.#activeId) return;
    this.#select(newValue, { focus: false, emit: false, scroll: false, reflect: false });
  }

  /** Id de la pestaña activa. */
  get value() {
    return this.#activeId;
  }

  /** Cambia la pestaña activa sin emitir evento (como input.value). */
  set value(id) {
    if (!this.#ready) {
      if (typeof id === "string" && id) this.setAttribute("value", id);
      return;
    }
    this.#select(id, { focus: false, emit: false, scroll: false });
  }

  /**
   * Activa una pestaña por id.
   * @param {string} id
   * @param {{ focus?: boolean, emit?: boolean }} [options]
   * @returns {boolean} true si la pestaña existe y está habilitada.
   */
  select(id, { focus = false, emit = true } = {}) {
    if (!this.#ready) {
      if (typeof id === "string" && id) this.setAttribute("value", id);
      return false;
    }
    return this.#select(id, { focus, emit, scroll: true });
  }

  #isDisabled(tab) {
    return Boolean(tab.disabled) || tab.getAttribute("aria-disabled") === "true";
  }

  #bind() {
    this.#abort = new AbortController();
    const { signal } = this.#abort;

    this.#rail.addEventListener(
      "click",
      (event) => {
        const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
        if (!tab || !this.#tabs.includes(tab) || this.#isDisabled(tab)) return;
        this.#select(tab.id, { focus: false, emit: true, scroll: true });
      },
      { signal },
    );

    this.#rail.addEventListener("keydown", (event) => this.#onKeyDown(event), { signal });
  }

  #select(id, { focus = false, emit = true, scroll = true, reflect = true } = {}) {
    const index = this.#tabs.findIndex((tab) => tab.id === id);
    if (index < 0 || this.#isDisabled(this.#tabs[index])) return false;

    const changed = this.#activeId !== id;
    this.#activeId = id;

    this.#tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      const panel = this.#panels[i];
      if (panel) panel.hidden = !selected;
    });

    if (reflect && this.getAttribute("value") !== id) {
      this.#reflecting = true;
      this.setAttribute("value", id);
      this.#reflecting = false;
    }

    const activeTab = this.#tabs[index];
    if (focus) activeTab.focus({ preventScroll: true });
    if (scroll) this.#revealTab(activeTab);

    if (changed && emit) {
      this.dispatchEvent(new CustomEvent("folio-change", { detail: { id }, bubbles: true }));
    }
    return true;
  }

  #onKeyDown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!(event.target instanceof Element)) return;

    const current = event.target.closest('[role="tab"]');
    const currentIndex = this.#tabs.indexOf(current);
    if (currentIndex < 0) return;

    const rtl = getComputedStyle(this.#rail).direction === "rtl";
    let target = -1;

    switch (event.key) {
      case "ArrowRight":
        target = this.#step(currentIndex, rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        target = this.#step(currentIndex, rtl ? 1 : -1);
        break;
      case "Home":
        target = this.#edge(1);
        break;
      case "End":
        target = this.#edge(-1);
        break;
      default:
        return;
    }

    if (target < 0) return;
    event.preventDefault();
    this.#select(this.#tabs[target].id, { focus: true, emit: true, scroll: true });
  }

  #step(from, direction) {
    const count = this.#tabs.length;
    for (let step = 1; step <= count; step++) {
      const index = (((from + direction * step) % count) + count) % count;
      if (!this.#isDisabled(this.#tabs[index])) return index;
    }
    return -1;
  }

  #edge(direction) {
    const indices =
      direction > 0
        ? Array.from({ length: this.#tabs.length }, (_, i) => i)
        : Array.from({ length: this.#tabs.length }, (_, i) => this.#tabs.length - 1 - i);
    return indices.find((i) => !this.#isDisabled(this.#tabs[i])) ?? -1;
  }

  // Mantiene visible la pestaña activa dentro del rail, sin mover la página.
  #revealTab(tab) {
    const rail = this.#rail;
    if (!rail || rail.scrollWidth <= rail.clientWidth + 1) return;

    const railRect = rail.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const margin = 18;
    let delta = 0;

    if (tabRect.left < railRect.left + margin) {
      delta = tabRect.left - railRect.left - margin;
    } else if (tabRect.right > railRect.right - margin) {
      delta = tabRect.right - railRect.right + margin;
    }
    if (!delta) return;

    const calm = window.matchMedia(REDUCED_MOTION).matches;
    rail.scrollBy({ left: delta, behavior: calm ? "auto" : "smooth" });
  }

  #startLamp() {
    this.#fine = window.matchMedia(FINE_POINTER);
    this.#calm = window.matchMedia(REDUCED_MOTION);
    const { signal } = this.#abort;

    const sync = () => {
      if (!this.#lampAllowed()) this.#stopLamp(true);
    };
    this.#fine.addEventListener("change", sync, { signal });
    this.#calm.addEventListener("change", sync, { signal });

    this.addEventListener("pointerenter", this.#onPointerEnter, { signal });
    this.addEventListener("pointermove", this.#onPointerMove, { signal });
    this.addEventListener("pointerleave", this.#onPointerLeave, { signal });
    this.addEventListener("pointercancel", this.#onPointerLeave, { signal });
    window.addEventListener("blur", this.#onPointerLeave, { signal });
  }

  #lampAllowed() {
    return Boolean(this.#fine?.matches) && !this.#calm?.matches;
  }

  #onPointerEnter = (event) => {
    if (event.pointerType === "touch" || !this.#lampAllowed()) return;
    this.#lampArmed = true;
    this.dataset.lamp = "on";
    this.#queueLamp(event);
  };

  #onPointerMove = (event) => {
    if (event.pointerType === "touch" || !this.#lampAllowed()) return;
    if (!this.#lampArmed) {
      this.#lampArmed = true;
      this.dataset.lamp = "on";
    }
    this.#queueLamp(event);
  };

  #onPointerLeave = (event) => {
    if (event instanceof PointerEvent && event.pointerType === "touch") return;
    this.#lampArmed = false;
    this.#lampPoint = null;
    if (this.#lampFrame) {
      cancelAnimationFrame(this.#lampFrame);
      this.#lampFrame = 0;
    }
    delete this.dataset.lamp;
  };

  #queueLamp(event) {
    this.#lampPoint = { x: event.clientX, y: event.clientY };
    if (this.#lampFrame) return;

    this.#lampFrame = requestAnimationFrame(() => {
      this.#lampFrame = 0;
      const point = this.#lampPoint;
      if (!point) return;
      const rect = this.getBoundingClientRect();
      this.style.setProperty("--folio-lamp-x", `${(point.x - rect.left).toFixed(1)}px`);
      this.style.setProperty("--folio-lamp-y", `${(point.y - rect.top).toFixed(1)}px`);
    });
  }

  #stopLamp(resetPosition = false) {
    this.#lampArmed = false;
    this.#lampPoint = null;
    if (this.#lampFrame) {
      cancelAnimationFrame(this.#lampFrame);
      this.#lampFrame = 0;
    }
    delete this.dataset.lamp;
    if (resetPosition) {
      this.style.removeProperty("--folio-lamp-x");
      this.style.removeProperty("--folio-lamp-y");
    }
  }
}

if (!customElements.get("folio-tabs")) {
  customElements.define("folio-tabs", FolioTabs);
}
```

### `folio-tabs.d.ts`

```ts
export interface FolioTabChangeDetail {
  id: string;
}

export interface FolioTabsSelectOptions {
  /** Lleva el foco a la pestaña activada. Por defecto false. */
  focus?: boolean;
  /** Emite `folio-change`. Por defecto true. */
  emit?: boolean;
}

export class FolioTabs extends HTMLElement {
  static readonly observedAttributes: readonly string[];
  /** Id de la pestaña activa. Al asignarlo no emite `folio-change`. */
  value: string;
  /** Activa una pestaña por id. Devuelve false si no existe o está deshabilitada. */
  select(id: string, options?: FolioTabsSelectOptions): boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'folio-tabs': FolioTabs;
  }

  interface HTMLElementEventMap {
    'folio-change': CustomEvent<FolioTabChangeDetail>;
  }
}
```

La demo completa (contenido HTML y estilos de la página) está en `repo/demo.html` y `repo/demo.css`.

---

## Tokens

| Token obligatorio | Papel |
| --- | --- |
| `--color-surface` | Fondo de la hoja, texto sobre acento en `::selection`, mezclas. |
| `--color-text` | Texto, líneas derivadas, máscara de la trama, mezclas. |
| `--color-accent` | Luz, trama de semitono, regla activa, foco, cursor, selección. |
| `--radius-md` | Radio de la hoja y esquinas superiores de las pestañas. |
| `--duration-fast` | Transiciones de pestaña/luz y entrada del panel. |

No hay hexadecimales, `rgb()` ni nombres de color dentro del componente: los filetes, tinta atenuada, luz y trama se derivan con `color-mix(in oklab, …)` a partir de esos tokens. Los opcionales `--font-text` / `--font-display` solo se usan en la demo. Internos sobreescribibles por instancia: `--folio-pad`, `--folio-hairline`, `--folio-soft-ink`, `--folio-ease`, `--folio-lamp-x/y`.

### Contraste calculado (paleta de la demo)

| Combinación | Ratio | Nivel |
| --- | --- | --- |
| Texto sobre superficie | 14,68:1 | AAA |
| Acento sobre superficie (meta, foco, monograma grande) | 5,00:1 | AA |
| Superficie sobre acento (texto seleccionado) | 5,00:1 | AA |
| Pestaña inactiva (mezcla 76 % de texto) | 8,05:1 | AAA |
| Cuerpo de la demo (mezcla 84 %) | 10,14:1 | AAA |
| Texto atenuado de la ficha (mezcla 72 %) | 7,10:1 | AAA |
| Pestaña deshabilitada (mezcla 60 % de texto) | 4,90:1 | AA |

Son los ratios de la paleta de ejemplo: con tus tokens finales hay que recalcularlos. `tokens_preview.py` pasó 3/3 pares de contraste y detectó 0 variables CSS usadas sin definir.

---

## Estados, teclado y móvil

| Estado | Qué ocurre |
| --- | --- |
| Reposo | Hoja con lomo; luz fija tenue arriba a la izquierda; pestaña activa con borde, filete superior y barra inferior en acento. |
| Hover (solo puntero fino) | La pestaña inactiva oscurece la tinta, muestra borde y sube 1 px; la luz sigue al puntero y revela la trama. Nunca bloquea clic ni foco. |
| Foco visible | Anillo de 2 px en `--color-accent` con offset 3 px (panel: 4 px). El rail tiene padding para que no se recorte. |
| Seleccionada | `aria-selected="true"`, `tabindex="0"`, forma de pestaña de archivador y barra inferior que tapa la regla del lomo. Fondo transparente para que la luz siga viéndose. |
| Deshabilitada | Tinta atenuada (4,9:1), tachado, sin foco; se salta en flechas/Inicio/Fin. |
| Movimiento reducido | Sin animación de panel, transiciones a `none`, la luz no sigue al puntero. |
| Táctil / móvil | Luz estática; objetivos de 46 px de alto; riel desplazable; la siguiente pestaña asoma al borde como pista de scroll. |
| Sin JS | Riel oculto y los cuatro paneles visibles y apilados. |
| Colores forzados | Se oculta la luz; la activa recibe borde `Highlight`, filete superior, subrayado y barra inferior. |

**Teclado (APG Tabs, activación automática):**

- `Tab` / `Shift+Tab`: entra en la pestaña activa (solo ella tiene `tabindex="0"`), luego en el panel activo (`tabindex="0"`) y sigue el orden normal.
- `→` / `←`: siguiente / anterior pestaña habilitada, con foco y selección inmediatos; envuelve al final y se invierte en `dir="rtl"`.
- `Inicio` / `Fin`: primera / última pestaña habilitada.
- `Enter` / `Espacio`: en un `<button>` nativo activa la pestaña enfocada.
- Las pestañas deshabilitadas se saltan. El rail desplaza la pestaña activa a la vista sin mover la página.

**Lector de pantalla:** `role="tablist"` con `aria-label`; `role="tab"` en botones reales con `aria-selected`, `aria-controls`, `id` y `tabindex` en rover; `role="tabpanel"` en `<div>` con `aria-labelledby`, `tabindex="0"` y `hidden` cuando no está activo. La luz y la trama son `aria-hidden="true"` y `pointer-events: none`. No hay `aria-live` innecesario.

---

## Rendimiento, limpieza y verificación

- **Un solo listener de puntero** en la raíz, con `pointermove` coalescido en `requestAnimationFrame`; cada fotograma lee una vez `getBoundingClientRect()` y escribe `--folio-lamp-x/y`. Cero re-render por frame.
- **Se apaga sola** si no se cumple `(hover:hover) and (pointer:fine)` o si `prefers-reduced-motion: reduce` está activo; los cambios de preferencia se escuchan con `MediaQueryList`.
- **Limpieza:** `disconnectedCallback` aborta listeners (riel, puntero, ventana, media queries), cancela el `rAF` pendiente y quita `data-lamp`. Sin `setInterval`, sin observers, sin animaciones infinitas.
- **Sin CLS:** borde transparente de 1 px siempre; el estado activo no cambia pesos ni tamaños; los paneles alternan con `hidden`; la entrada del panel solo anima `opacity` y `transform` (6 px).
- **Verificado en Chromium headless (Playwright)** sobre la demo y un fixture con pestaña deshabilitada y `dir="rtl"`: teclado (`→`, `←`, `Inicio`, `Fin`, salto de deshabilitadas, `Tab`/`Shift+Tab`), clic, `value`, `select()`, `folio-change`, luz relativa al puntero y salida; móvil 390×844 con táctil (sin scroll horizontal de página, riel desplazable, toque cambia pestaña, luz no se activa al tocar), y sin overflow también a 320, 360, 768, 1024 y 1440; reduced motion sin `data-lamp` ni variables de luz y con `animation/transition: none`; sin JS con 4 paneles visibles; forced-colors con la activa subrayada. `axe-core` (WCAG 2.0/2.1/2.2 A/AA + best practices): 0 violaciones en la demo (1 resultado incompleto de contraste por fondos con gradiente/`color-mix`, revisado a mano). `tsc --strict`: tipos de `folio-tabs.d.ts` y uso de `value`, `select()` y `folio-change` sin errores.
