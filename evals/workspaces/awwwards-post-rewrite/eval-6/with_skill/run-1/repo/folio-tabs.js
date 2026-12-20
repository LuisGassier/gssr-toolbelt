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
