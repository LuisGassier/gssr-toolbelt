# SpotlightTabs — «regleta de seguimiento» para un portfolio

**Una frase:** las pestañas son etiquetas impresas en una placa de escenario; al pasar el puntero, un foco de seguimiento recorre la regleta y **enciende la tinta** a su paso (no mueve una píldora ni pinta un borde), y al salir vuelve solo a la pestaña activa, que tiene luz de sala fija y una barra de foco.

- **Micro-mundo asumido (el brief no traía dirección):** portfolio de una escenógrafa / diseñadora de iluminación («Oficio Luz»), donde los trabajos se agrupan como disciplinas de una regleta de focos. Es una suposición de una línea, no una marca cerrada; el componente funciona con cualquier contenido real que le pases.
- **Lo que rechaza:** control segmentado de píldoras, borde de tarjeta que persigue al cursor, halos morados/azules, vidrio esmerilado, texto con degradado, chips, numeración `01/02/03`, estética HUD y subrayado animado genérico.
- **Firma:** el texto no se desplaza; dentro del haz aparece una segunda capa de tinta clara enmascarada por un gradiente radial que sigue al puntero con retardo de operador (`lerp 0.2`). En teclado el foco **corta** como una cue de luces: salta a la pestaña activa con `--duration-fast`.
- **Técnica (escalón más ligero):** HTML semántico + CSS (máscara radial, `color-mix`, transiciones) + ~1 KB de JS sin dependencias para seguir el puntero con un único `pointermove` + `requestAnimationFrame` escribiendo dos custom properties (`--ft-x`, `--ft-y`). No hace falta Motion, GSAP ni canvas.
- **Trade-off principal:** las etiquetas deben ser texto plano (`label: string`), porque se duplican en una capa `aria-hidden` para que el foco encienda tinta real alineada al píxel; a cambio, la legibilidad y la semántica quedan intactas (una sola fuente de texto accesible, cero `div` interactivos).

Archivos escritos en `repo/`:

| Archivo | Papel |
| --- | --- |
| `SpotlightTabs.tsx` | Componente React 19 / TS estricto (`'use client'`) |
| `SpotlightTabs.css` | Estilos del componente (lo comparten React y vanilla) |
| `SpotlightTabs.js` | Receta vanilla sin dependencias (mejora progresiva) |
| `spotlight-tabs.html` | Demo completa con contenido realista de ejemplo y tokens |
| `verify/contrast.py` | Cálculo de contraste (OKLCH + `color-mix`) de la paleta demo |
| `verify/shoot.mjs` | Comprobación en Chrome headless (CDP): 30 checks + capturas |
| `verify/shots/*.png` | Capturas de idle, hover, foco, reduced-motion, 390 px, disabled y sin JS |

---

## 1. Tokens que consume

El componente **solo** usa estos cinco tokens semánticos (defínelos en tu capa de tema; no hay `var(--x, #hex)` que oculte tokens ausentes):

```css
:root {
  --color-surface: #16120E;  /* fondo de la regleta y del panel */
  --color-text:    #F4EBDC;  /* tinta clara (etiqueta encendida, texto del panel) */
  --color-accent:  #F0A63A;  /* barra de foco, charco de luz, anillo de foco */
  --radius-md:     6px;      /* regleta, pestañas y panel */
  --duration-fast: 160ms;    /* todo el movimiento del componente */
}
```

Todo lo demás son mandos locales `--ft-*` declarados en `.ft-tabs` y derivados de esos tokens (`color-mix(in oklch, …)`, geometría, foco, easing). Si tu tema claro/oscuro cambia los cinco tokens, el componente cambia con él.

Requisitos de contraste (no se pueden afirmar para tokens que no conozco; mídelos con tu paleta):

- `--color-text` sobre `--color-surface`: ≥ 4,5:1 para el texto encendido/panel. La etiqueta en reposo es `color-mix(text 76%, surface)`: con la paleta demo (15,76:1) da **8,71:1**; si tu par crudo baja de ~8:1, sube el porcentaje de `--ft-label-idle` o iguala a `var(--color-text)`.
- `--color-accent` sobre `--color-surface`: ≥ 3:1 (anillo de foco y barra de foco; en la demo 9,07:1). Si tu acento no llega, cambia `--ft-focus` a `var(--color-text)`.
- La etiqueta deshabilitada usa `text 56% + surface` (demo 4,90:1) y además se marca con subrayado discontinuo, no con `opacity` global.

Ratios **calculados** con `verify/contrast.py` para la paleta demo:

| Par | Ratio | Mínimo | Resultado |
| --- | --- | --- | --- |
| Texto completo sobre superficie (etiqueta encendida / panel) | 15,76:1 | 4,5 | PASA |
| Etiqueta en reposo (`text 76% + surface`, OKLCH) | 8,71:1 | 4,5 | PASA |
| Etiqueta deshabilitada (`text 56% + surface`, OKLCH) | 4,90:1 | 4,5 | PASA |
| Meta del panel (`text 72% + surface`, OKLCH) | 7,81:1 | 4,5 | PASA |
| Acento (barra / anillo) sobre superficie | 9,07:1 | 3,0 | PASA |
| Texto sobre el charco de luz (acento 32% sobre superficie) | 7,95:1 | 4,5 | PASA |
| Texto de superficie sobre `::selection` (acento) | 9,07:1 | 4,5 | PASA |
| Anillo de foco (acento) sobre charco de luz | 4,58:1 | 3,0 | PASA |

---

## 2. Código React — `SpotlightTabs.tsx`

```tsx
'use client';

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const LERP = 0.2; // peso del foco: alcanza ~95 % del objetivo en ~14 cuadros
const SETTLE_EPSILON = 0.15; // px; por debajo de esto el foco se da por posado

export interface SpotlightTabItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export interface SpotlightTabsProps {
  /** Pestañas en orden. `label` es texto plano: se duplica en la capa de luz. */
  readonly tabs: readonly SpotlightTabItem[];
  /** Nombre accesible de la regleta (`aria-label` del tablist). */
  readonly ariaLabel: string;
  /** Modo controlado: id de la pestaña activa. */
  readonly value?: string;
  /** Modo no controlado: id inicial. Por defecto, la primera pestaña habilitada. */
  readonly defaultValue?: string;
  readonly onValueChange?: (id: string) => void;
  readonly className?: string;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function SpotlightTabs({
  tabs,
  ariaLabel,
  value,
  defaultValue,
  onValueChange,
  className,
}: SpotlightTabsProps) {
  const uid = useId();
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.id ?? '';
  const [internalId, setInternalId] = useState(defaultValue ?? firstEnabled);
  const requestedId = value ?? internalId;
  const activeTab =
    tabs.find((tab) => tab.id === requestedId && !tab.disabled) ??
    tabs.find((tab) => tab.id === firstEnabled);
  const activeId = activeTab?.id ?? '';
  const activeIndex = tabs.findIndex((tab) => tab.id === activeId);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndexRef = useRef(activeIndex);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, tracking: false });

  const write = useCallback((x: number, y: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    pos.current.x = x;
    pos.current.y = y;
    stage.style.setProperty('--ft-x', `${x.toFixed(2)}px`);
    stage.style.setProperty('--ft-y', `${y.toFixed(2)}px`);
  }, []);

  const measureCenter = useCallback((index: number) => {
    const stage = stageRef.current;
    const tab = tabRefs.current[index];
    if (!stage || !tab) return null;
    const s = stage.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
  }, []);

  // Posición de descanso: el charco de luz se posa en la pestaña activa.
  const recenter = useCallback(() => {
    const center = measureCenter(activeIndexRef.current);
    if (!center) return;
    pos.current.tx = center.x;
    pos.current.ty = center.y;
    write(center.x, center.y);
  }, [measureCenter, write]);

  // Coloca el foco al montar / cambiar de pestaña y lo recoloca si cambia el layout.
  useLayoutEffect(() => {
    activeIndexRef.current = activeIndex;
    const stage = stageRef.current;
    if (!stage) return;
    if (!pos.current.tracking) recenter();
    rootRef.current?.classList.add('is-ready');
    const ro = new ResizeObserver(() => {
      if (!pos.current.tracking) recenter();
    });
    ro.observe(stage);
    const tab = tabRefs.current[activeIndex];
    if (tab) ro.observe(tab);
    document.fonts?.ready.then(() => {
      if (!pos.current.tracking) recenter();
    }).catch(() => {});
    return () => ro.disconnect();
  }, [activeIndex, recenter]);

  // Motor del puntero: un único listener en el escenario y rAF con suavizado.
  useEffect(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;

    const stop = () => {
      if (pos.current.raf) cancelAnimationFrame(pos.current.raf);
      pos.current.raf = 0;
    };

    const tick = () => {
      const p = pos.current;
      p.raf = 0;
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      if (Math.abs(dx) < SETTLE_EPSILON && Math.abs(dy) < SETTLE_EPSILON) {
        write(p.tx, p.ty);
        return;
      }
      write(p.x + dx * LERP, p.y + dy * LERP);
      p.raf = requestAnimationFrame(tick);
    };

    const endTracking = () => {
      if (!pos.current.tracking) return;
      pos.current.tracking = false;
      root.classList.remove('is-tracking');
      stop();
      recenter();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (!window.matchMedia(FINE_POINTER).matches) return;
      if (window.matchMedia(REDUCED_MOTION).matches) return;
      const p = pos.current;
      const rect = stage.getBoundingClientRect();
      p.tx = event.clientX - rect.left;
      p.ty = event.clientY - rect.top;
      if (!p.tracking) {
        p.tracking = true;
        root.classList.add('is-tracking');
        stop();
      }
      if (!p.raf) p.raf = requestAnimationFrame(tick);
    };

    const motionQuery = window.matchMedia(REDUCED_MOTION);
    const onMotionPreference = () => {
      if (motionQuery.matches) endTracking();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', endTracking);
    stage.addEventListener('pointercancel', endTracking);
    window.addEventListener('blur', endTracking);
    motionQuery.addEventListener('change', onMotionPreference);

    return () => {
      stop();
      root.classList.remove('is-tracking');
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', endTracking);
      stage.removeEventListener('pointercancel', endTracking);
      window.removeEventListener('blur', endTracking);
      motionQuery.removeEventListener('change', onMotionPreference);
    };
  }, [recenter, write]);

  const select = (id: string) => {
    if (id === activeId) return;
    const next = tabs.find((tab) => tab.id === id);
    if (!next || next.disabled) return;
    if (value === undefined) setInternalId(id);
    onValueChange?.(id);
  };

  const moveFocus = (from: number, direction: 1 | -1 | 'first' | 'last') => {
    const count = tabs.length;
    if (count === 0) return;
    const order =
      direction === 'first'
        ? tabs.map((_, i) => i)
        : direction === 'last'
          ? tabs.map((_, i) => count - 1 - i)
          : tabs.map((_, step) => (((from + direction * (step + 1)) % count) + count) % count);
    for (const index of order) {
      const tab = tabs[index];
      if (!tab || tab.disabled) continue;
      tabRefs.current[index]?.focus();
      select(tab.id);
      return;
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveFocus(activeIndex, 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveFocus(activeIndex, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocus(activeIndex, 'first');
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocus(activeIndex, 'last');
    }
  };

  if (!activeTab) return null;

  return (
    <div ref={rootRef} className={cx('ft-tabs', className)}>
      <div className="ft-tabs__rail">
        <div ref={stageRef} className="ft-tabs__stage">
          <span className="ft-tabs__spot" aria-hidden="true" />
          <div
            role="tablist"
            aria-label={ariaLabel}
            className="ft-tabs__list"
            onKeyDown={onKeyDown}
          >
            {tabs.map((tab, index) => {
              const selected = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  disabled={tab.disabled}
                  className="ft-tab"
                  onClick={() => select(tab.id)}
                >
                  <span className="ft-tab__label">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <div className="ft-tabs__lit" aria-hidden="true">
            {tabs.map((tab) => (
              <span
                key={tab.id}
                className={cx('ft-tab', 'ft-tab--ghost', tab.disabled && 'is-off')}
              >
                <span className="ft-tab__label">{tab.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div
        key={activeTab.id}
        role="tabpanel"
        id={`${uid}-panel-${activeTab.id}`}
        aria-labelledby={`${uid}-tab-${activeTab.id}`}
        tabIndex={0}
        className="ft-tabs__panel ft-panel-in"
      >
        {activeTab.content}
      </div>
    </div>
  );
}
```

## 3. CSS — `SpotlightTabs.css`

```css
/*
 * SpotlightTabs — "regleta de seguimiento"
 * Consume los tokens semánticos del proyecto:
 *   --color-surface, --color-text, --color-accent, --radius-md, --duration-fast
 * El resto de valores son mandos locales --ft-* derivados de esos tokens
 * (sin hex, duraciones ni easings sueltos).
 */

.ft-tabs {
  --ft-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ft-gap: 0.25rem;
  --ft-rail-pad: 0.5rem;
  --ft-tab-pad-x: clamp(0.75rem, 2.4vw, 1.125rem);
  --ft-tab-pad-y: 0.5rem;
  --ft-spot-rx: clamp(4.25rem, 15vw, 6.25rem);
  --ft-spot-ry: 2.75rem;
  --ft-panel-pad: clamp(1rem, 3.5vw, 1.75rem);

  --ft-focus: var(--color-accent);
  --ft-label-idle: color-mix(in oklch, var(--color-text) 76%, var(--color-surface));
  --ft-label-off: color-mix(in oklch, var(--color-text) 56%, var(--color-surface));
  --ft-rule: color-mix(in oklch, var(--color-text) 15%, var(--color-surface));
  --ft-pool-core: color-mix(in oklch, var(--color-accent) 32%, transparent);
  --ft-pool-mid: color-mix(in oklch, var(--color-accent) 15%, transparent);
  --ft-press: color-mix(in oklch, var(--color-text) 8%, transparent);

  position: relative;
  font: inherit;
}

/* Sin JS (o antes de mejorarse en vanilla): la regleta no se muestra y todos
   los paneles quedan apilados y legibles. */
.ft-tabs:not(.is-ready) .ft-tabs__rail {
  display: none;
}
.ft-tabs:not(.is-ready) .ft-tabs__panel {
  margin-top: 0;
}
.ft-tabs:not(.is-ready) .ft-tabs__panel + .ft-tabs__panel {
  margin-top: 0.75rem;
}

/* ---------- Regleta (placa de escenario) ---------- */

.ft-tabs__rail {
  box-sizing: border-box;
  padding: var(--ft-rail-pad);
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--ft-rule);
  border-radius: var(--radius-md);
}

.ft-tabs__stage {
  position: relative;
  isolation: isolate;
}

/* Charco de luz: decorativo, se coloca con --ft-x / --ft-y (px relativos al escenario). */
.ft-tabs__spot {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  width: calc(var(--ft-spot-rx) * 2);
  height: calc(var(--ft-spot-ry) * 2);
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    ellipse at center,
    var(--ft-pool-core) 0%,
    var(--ft-pool-mid) 42%,
    transparent 70%
  );
  transform: translate3d(
    calc(var(--ft-x, 0px) - var(--ft-spot-rx)),
    calc(var(--ft-y, 0px) - var(--ft-spot-ry)),
    0
  );
  transition: none;
}
.ft-tabs.is-ready .ft-tabs__spot {
  opacity: 1;
  transition:
    transform var(--duration-fast) var(--ft-ease),
    opacity var(--duration-fast) var(--ft-ease);
}
/* Mientras sigue al puntero, JS escribe la posición cuadro a cuadro. */
.ft-tabs.is-tracking .ft-tabs__spot {
  transition: opacity var(--duration-fast) var(--ft-ease);
}

.ft-tabs__list {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--ft-gap);
}

/* Capa de tinta encendida: copia las etiquetas y la máscara radial sólo deja
   ver la zona que barre el foco. Puramente visual (aria-hidden, sin puntero). */
.ft-tabs__lit {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: var(--ft-gap);
  pointer-events: none;
  opacity: 0;
  /* negro = plantilla de máscara (sólo alfa), no es color de paleta */
  -webkit-mask-image: radial-gradient(
    ellipse var(--ft-spot-rx) var(--ft-spot-ry) at var(--ft-x, 0px) var(--ft-y, 0px),
    #000 0%,
    #000 46%,
    transparent 74%
  );
  mask-image: radial-gradient(
    ellipse var(--ft-spot-rx) var(--ft-spot-ry) at var(--ft-x, 0px) var(--ft-y, 0px),
    #000 0%,
    #000 46%,
    transparent 74%
  );
  transition: opacity var(--duration-fast) var(--ft-ease);
}
.ft-tabs.is-tracking .ft-tabs__lit {
  opacity: 1;
}

/* ---------- Pestañas ---------- */

.ft-tab {
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  margin: 0;
  padding: var(--ft-tab-pad-y) var(--ft-tab-pad-x) calc(var(--ft-tab-pad-y) + 0.375rem);
  appearance: none;
  background: none;
  border: 0;
  border-radius: var(--radius-md);
  color: var(--ft-label-idle);
  font: inherit;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.005em;
  text-align: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  -webkit-user-select: none;
  user-select: none;
  transition: color var(--duration-fast) var(--ft-ease);
}

.ft-tab__label {
  display: block;
  color: inherit;
  transition: color var(--duration-fast) var(--ft-ease);
}

.ft-tab[aria-selected="true"] .ft-tab__label {
  color: var(--color-text);
}

/* Luz de sala: barra de foco bajo la pestaña activa (forma + color, no sólo color). */
.ft-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0.3125rem;
  width: 1.375rem;
  height: 0.1875rem;
  border-radius: 100px;
  background: var(--color-accent);
  box-shadow: 0 0 0.75rem color-mix(in oklch, var(--color-accent) 55%, transparent);
  transform: translateX(-50%);
}

/* Pulsación: leve placa de tinta, sin desplazar la etiqueta (la copia iluminada
   tiene que seguir alineada al píxel). */
.ft-tab:not(:disabled):active::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--ft-press);
}

.ft-tab:disabled {
  color: var(--ft-label-off);
  cursor: not-allowed;
  text-decoration: underline dashed;
  text-underline-offset: 0.22em;
}

.ft-tab:focus-visible {
  outline: 2px solid var(--ft-focus);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .ft-tab:not(:disabled):hover .ft-tab__label {
    color: var(--color-text);
  }
}

/* Copias de la capa iluminada: misma caja que el botón, sin interacción. */
.ft-tab--ghost {
  cursor: default;
  pointer-events: none;
}
.ft-tab--ghost .ft-tab__label {
  color: var(--color-text);
}
.ft-tab--ghost.is-off {
  visibility: hidden;
}

/* ---------- Panel ---------- */

.ft-tabs__panel {
  box-sizing: border-box;
  margin-top: 0.75rem;
  padding: var(--ft-panel-pad);
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--ft-rule);
  border-radius: var(--radius-md);
}
.ft-tabs__panel:focus-visible {
  outline: 2px solid var(--ft-focus);
  outline-offset: 2px;
}

@keyframes ft-panel-cue {
  from {
    opacity: 0;
    transform: translateY(0.375rem);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.ft-tabs__panel.ft-panel-in {
  animation: ft-panel-cue var(--duration-fast) var(--ft-ease) both;
}

/* ---------- Movimiento reducido: todo estático y legible ---------- */

@media (prefers-reduced-motion: reduce) {
  .ft-tabs.is-ready .ft-tabs__spot,
  .ft-tabs.is-tracking .ft-tabs__spot,
  .ft-tabs__lit,
  .ft-tab,
  .ft-tab__label {
    transition: none;
  }
  .ft-tabs.is-tracking .ft-tabs__lit {
    opacity: 0;
  }
  .ft-tabs__panel.ft-panel-in {
    animation: none;
  }
}
```

## 4. Uso en React

```tsx
import { SpotlightTabs, type SpotlightTabItem } from './SpotlightTabs';
import './SpotlightTabs.css';

// Define las pestañas fuera del render (o memorízalas) para no re-ordenar la medida.
const tabs: readonly SpotlightTabItem[] = [
  {
    id: 'escena',
    label: 'Escena',
    content: (
      <article>
        <h2>La casa de los ausentes</h2>
        <p>Una vivienda familiar a medio desmontar. La luz entra por tres ventanas fingidas y baja de temperatura a medida que se cierran las habitaciones.</p>
      </article>
    ),
  },
  {
    id: 'danza',
    label: 'Danza',
    content: (
      <article>
        <h2>Cuerpo de agua</h2>
        <p>Seis intérpretes sobre un suelo de lona encerada. La luz baja a la altura de la cadera y recorta los cuerpos contra el fondo negro.</p>
      </article>
    ),
  },
  {
    id: 'formacion',
    label: 'Formación',
    content: (
      <article>
        <h2>Taller de luz escénica</h2>
        <p>Cuatro sesiones para leer un plano de luces y programar una mesa desde cero.</p>
      </article>
    ),
  },
];

export function TrabajosSeleccionados() {
  return (
    <SpotlightTabs
      ariaLabel="Disciplinas"
      defaultValue="escena"
      tabs={tabs}
      onValueChange={(id) => console.log('pestaña activa:', id)}
    />
  );
}
```

- **Controlado:** pasa `value` y actualiza en `onValueChange`.
- **Deshabilitadas:** `disabled: true` en el ítem; se omite en flechas/Home/End y el foco no la enciende (la copia iluminada queda `visibility: hidden`).
- **Contenido del panel:** es un slot (`ReactNode`). El panel ya trae superficie, borde, radio y padding; el demo añade su propia tipografía para las fichas de proyecto. Solo se monta el panel activo (el estado interno de los paneles inactivos no se conserva; si lo necesitas, renderiza todos con `hidden`).
- **SSR:** el componente usa `useLayoutEffect` para medir antes del primer pintado y añade `is-ready`; hasta hidratar, el CSS oculta la regleta. Con JS desactivado en React solo se sirve el panel activo; si necesitas fallback sin JS completo, usa la receta vanilla.

### Props

| Prop | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `tabs` | `readonly SpotlightTabItem[]` | — | `{ id, label, content, disabled? }`. `label` es texto plano. |
| `ariaLabel` | `string` | — | `aria-label` del `role="tablist"`. |
| `value` | `string` | — | Modo controlado: id activo. |
| `defaultValue` | `string` | primera habilitada | Modo no controlado: id inicial. |
| `onValueChange` | `(id: string) => void` | — | Se llama al cambiar de pestaña (clic, teclado o tap). |
| `className` | `string` | — | Integración de layout / overrides de tokens `--ft-*`. |

### Estados

| Estado | Visual | Comportamiento | A11y |
| --- | --- | --- | --- |
| Reposo | Charco de luz cálido centrado en la pestaña activa; barra de foco bajo su etiqueta; etiquetas en reposo al 76 % de tinta | Sin JS de puntero; el foco está posado | `aria-selected="true"` + `tabindex=0` en la activa |
| Hover / tracking (ratón o lápiz) | El charco y la máscara siguen al puntero con retardo; la etiqueta bajo el haz pasa a tinta completa; pestaña activa sigue con su barra | `pointermove` pasivo + rAF; `lerp 0.2`; se detiene al asentarse; `pointerleave`/`pointercancel`/`blur` devuelven a la activa | Solo mejora Visual (`aria-hidden`); no bloquea clic ni foco |
| Foco de teclado | Anillo `2px` en `--color-accent` con `outline-offset: 2px`; el charco salta a la pestaña enfocada | `:focus-visible`; el foco CSS usa `--duration-fast` | Patrón APG Tabs con activación automática |
| Pulsación | Placa de tinta al 8 % bajo la pestaña pulsada | Sin desplazar la etiqueta | — |
| Seleccionada | Etiqueta a tinta completa + barra de foco (forma y color) | Clic/tap/Enter/Space cambian panel; panel entra con `ft-panel-cue` | `aria-controls` + panel `aria-labelledby` con `tabindex=0` |
| Deshabilitada | Tinta 56 % + subrayado discontinuo; `cursor: not-allowed` | `disabled` nativo; las flechas la saltan | Legible, no enfocable, no enfocada por el haz |
| Movimiento reducido | Sin seguimiento ni transición; el foco queda fijo en la activa | El JS ignora `pointermove`; el CSS desactiva transiciones y la animación del panel | Contenido y estado intactos |
| Sin JS (vanilla) | Regleta oculta; todos los paneles apilados con separación | Enlaces/teclado no aplican; el contenido sigue disponible | Sin `role=tab` huérfano |
| Táctil | Sin seguimiento de puntero; el charco se posa en la activa | Tap selecciona y centra el foco; objetivos ≥ 44 px; a 390 px las pestañas envuelven en varias filas | Sin hover obligatorio |

### Teclado y lector de pantalla

- **Tab** entra en la pestaña activa (roving tabindex: solo la activa tiene `tabindex="0"`); el siguiente Tab sale al panel (`tabindex="0"`).
- **← / →** mueven foco y selección en ciclo, saltando deshabilitadas; **Inicio / Fin** van a la primera / última habilitada. **Enter / Space** activan la enfocada (botón nativo).
- El overlay iluminado y el charco son `aria-hidden="true"` y `pointer-events: none`; el lector solo ve `tablist > button[role=tab]` + `div[role=tabpanel]` con sus `aria-selected`, `aria-controls` y `aria-labelledby`.

### Movimiento, rendimiento y limpieza

- **Movimiento:** seguimiento con `LERP = 0.2` y umbral de asentamiento `0.15 px`; el retorno a la activa y el salto de cue usan `--duration-fast` con `cubic-bezier(.22,1,.36,1)`; el panel entra con `translateY(6px)` + opacidad durante `--duration-fast`.
- **Solo propiedades GPU:** `transform`, `opacity` y la máscara; nada de `width/top/left` por cuadro ni layout thrash (una lectura de `getBoundingClientRect` por `pointermove`, fuera del rAF no se muda nada más).
- **Limpieza React:** `cancelAnimationFrame`, `ResizeObserver.disconnect()`, `pointermove/leave/cancel`, `blur` y el listener de `matchMedia` se retiran en el cleanup; en vanilla `enhance()` devuelve su función de limpieza y `SpotlightTabs.initAll()` las agrupa.
- **Sin dependencias, sin fuentes remotas, sin imágenes:** todo el efecto es CSS + DOM.

---

## 5. Receta vanilla (misma CSS, sin framework)

Misma idea portable: los botones ya están en el HTML; el JS añade los `role`, la copia iluminada, el teclado y el seguimiento. **No pongas `hidden` en los paneles del HTML**: sin JS deben verse todos; el JS oculta los inactivos al iniciar.

### `SpotlightTabs.js`

```js
/*
 * SpotlightTabs — receta vanilla (sin dependencias).
 * Mejora cada [data-ft-tabs] que ya tiene su marcado semántico en el HTML.
 * Sin JS, el CSS oculta la regleta y muestra todos los paneles apilados.
 */
(() => {
  const FINE_POINTER = '(hover: hover) and (pointer: fine)';
  const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
  const LERP = 0.2;
  const SETTLE_EPSILON = 0.15;

  function enhance(root) {
    if (root.dataset.ftReady === '') return () => {};
    const stage = root.querySelector('[data-ft-stage]');
    const list = root.querySelector('[data-ft-list]');
    const overlay = root.querySelector('[data-ft-lit]');
    if (!stage || !list || !overlay) return () => {};

    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (tabs.length === 0) return () => {};

    let active = tabs.findIndex(
      (tab) => tab.getAttribute('aria-selected') === 'true' && !tab.disabled,
    );
    if (active < 0) active = tabs.findIndex((tab) => !tab.disabled);
    if (active < 0) return () => {};

    // 1. Copia visual de las etiquetas: es la capa que la máscara del foco enciende.
    for (const tab of tabs) {
      const ghost = document.createElement('span');
      ghost.className = 'ft-tab ft-tab--ghost' + (tab.disabled ? ' is-off' : '');
      const label = document.createElement('span');
      label.className = 'ft-tab__label';
      const source = tab.querySelector('.ft-tab__label') || tab;
      label.textContent = source.textContent.trim();
      ghost.append(label);
      overlay.append(ghost);
    }

    const pos = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, tracking: false };

    const write = (x, y) => {
      pos.x = x;
      pos.y = y;
      stage.style.setProperty('--ft-x', x.toFixed(2) + 'px');
      stage.style.setProperty('--ft-y', y.toFixed(2) + 'px');
    };

    const centerOf = (tab) => {
      const s = stage.getBoundingClientRect();
      const r = tab.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    };

    const stop = () => {
      if (pos.raf) cancelAnimationFrame(pos.raf);
      pos.raf = 0;
    };

    const tick = () => {
      pos.raf = 0;
      const dx = pos.tx - pos.x;
      const dy = pos.ty - pos.y;
      if (Math.abs(dx) < SETTLE_EPSILON && Math.abs(dy) < SETTLE_EPSILON) {
        write(pos.tx, pos.ty);
        return;
      }
      write(pos.x + dx * LERP, pos.y + dy * LERP);
      pos.raf = requestAnimationFrame(tick);
    };

    // Vuelve a la luz de sala (pestaña activa). Sin .is-tracking, la transición
    // CSS de transform se encarga del recorrido con --duration-fast.
    const settle = () => {
      stop();
      const c = centerOf(tabs[active]);
      pos.tx = c.x;
      pos.ty = c.y;
      write(c.x, c.y);
    };

    const move = (event) => {
      if (event.pointerType === 'touch') return;
      if (!matchMedia(FINE_POINTER).matches || matchMedia(REDUCED_MOTION).matches) return;
      const s = stage.getBoundingClientRect();
      pos.tx = event.clientX - s.left;
      pos.ty = event.clientY - s.top;
      if (!pos.tracking) {
        pos.tracking = true;
        root.classList.add('is-tracking');
        stop();
      }
      if (!pos.raf) pos.raf = requestAnimationFrame(tick);
    };

    const leave = () => {
      if (!pos.tracking) return;
      pos.tracking = false;
      root.classList.remove('is-tracking');
      settle();
    };

    const render = (index, focus) => {
      const changed = index !== active;
      active = index;
      tabs.forEach((tab, i) => {
        const on = i === active;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
      });
      const targetId = tabs[active].getAttribute('aria-controls');
      for (const panel of panels) {
        const on = panel.id === targetId;
        panel.hidden = !on;
        if (on && changed) {
          panel.classList.remove('ft-panel-in');
          void panel.offsetWidth; // reinicia la animación de entrada
          panel.classList.add('ft-panel-in');
        }
      }
      if (focus) tabs[active].focus();
      if (!pos.tracking) settle();
      if (changed) {
        root.dispatchEvent(
          new CustomEvent('ft:change', { bubbles: true, detail: { id: tabs[active].id } }),
        );
      }
    };

    const clickHandlers = [];
    const select = (index) => {
      if (index < 0 || index >= tabs.length) return;
      if (tabs[index].disabled || index === active) return;
      render(index, false);
    };

    const onKeyDown = (event) => {
      const last = tabs.length - 1;
      let index;
      if (event.key === 'ArrowRight') index = active === last ? 0 : active + 1;
      else if (event.key === 'ArrowLeft') index = active === 0 ? last : active - 1;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = last;
      else return;
      event.preventDefault();
      const step = event.key === 'ArrowLeft' || event.key === 'End' ? -1 : 1;
      for (let n = 0; n < tabs.length; n++) {
        if (!tabs[index].disabled) {
          render(index, true);
          return;
        }
        index = (index + step + tabs.length) % tabs.length;
      }
    };

    tabs.forEach((tab, index) => {
      const handler = () => select(index);
      clickHandlers.push(handler);
      tab.addEventListener('click', handler);
    });

    list.addEventListener('keydown', onKeyDown);
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('pointercancel', leave);
    window.addEventListener('blur', leave);
    const reduceQuery = matchMedia(REDUCED_MOTION);
    const onReduceChange = () => {
      if (reduceQuery.matches) leave();
    };
    reduceQuery.addEventListener('change', onReduceChange);

    // 2. Estado inicial: paneles ocultos, foco posado y regleta visible.
    render(active, false);
    root.classList.add('is-ready');

    const ro = new ResizeObserver(() => {
      if (!pos.tracking) settle();
    });
    ro.observe(stage);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!pos.tracking) settle();
      }).catch(() => {});
    }

    root.dataset.ftReady = '';

    return () => {
      stop();
      ro.disconnect();
      list.removeEventListener('keydown', onKeyDown);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('pointercancel', leave);
      window.removeEventListener('blur', leave);
      reduceQuery.removeEventListener('change', onReduceChange);
      tabs.forEach((tab, i) => tab.removeEventListener('click', clickHandlers[i]));
      root.classList.remove('is-tracking', 'is-ready');
      delete root.dataset.ftReady;
    };
  }

  function initAll() {
    const cleanups = [];
    document.querySelectorAll('[data-ft-tabs]').forEach((root) => {
      cleanups.push(enhance(root));
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }

  window.SpotlightTabs = { enhance, initAll };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }
})();
```

### Marcado mínimo (repite un botón y un panel por pestaña)

```html
<link rel="stylesheet" href="SpotlightTabs.css">

<div class="ft-tabs" data-ft-tabs>
  <div class="ft-tabs__rail">
    <div class="ft-tabs__stage" data-ft-stage>
      <span class="ft-tabs__spot" aria-hidden="true"></span>
      <div class="ft-tabs__list" role="tablist" aria-label="Disciplinas" data-ft-list>
        <button type="button" class="ft-tab" role="tab" id="ft-tab-escena"
                aria-selected="true" aria-controls="ft-panel-escena" tabindex="0">
          <span class="ft-tab__label">Escena</span>
        </button>
        <button type="button" class="ft-tab" role="tab" id="ft-tab-danza"
                aria-selected="false" aria-controls="ft-panel-danza" tabindex="-1">
          <span class="ft-tab__label">Danza</span>
        </button>
        <!-- …una pareja botón/panel por pestaña… -->
      </div>
      <!-- La capa iluminada la genera SpotlightTabs.js; déjala vacía. -->
      <div class="ft-tabs__lit" aria-hidden="true" data-ft-lit></div>
    </div>
  </div>

  <div class="ft-tabs__panel" role="tabpanel" id="ft-panel-escena"
       aria-labelledby="ft-tab-escena" tabindex="0">
    <h2>La casa de los ausentes</h2>
    <p>Teatro de la Abadía · 2025 · Escenografía y luz</p>
  </div>
  <div class="ft-tabs__panel" role="tabpanel" id="ft-panel-danza"
       aria-labelledby="ft-tab-danza" tabindex="0">
    <h2>Cuerpo de agua</h2>
    <p>Mercat de les Flors · 2024 · Iluminación</p>
  </div>
</div>

<script src="SpotlightTabs.js"></script>
```

Evento para integrarlo con tu router/analítica: `root.addEventListener('ft:change', (e) => e.detail.id)`. La demo completa con cuatro pestañas y contenido realista está en `repo/spotlight-tabs.html`; ábrela con cualquier servidor estático o directamente en el navegador.

---

## 6. Especificación agnóstica (para portar a Vue, Svelte, Astro, Web Components…)

- **Estructura:** `div.ft-tabs[data-ft-tabs]` → `div.ft-tabs__rail` → `div.ft-tabs__stage` con (1) `span.ft-tabs__spot[aria-hidden]`, (2) `div[role=tablist]` con `button[role=tab][aria-selected][aria-controls][tabindex]`, (3) `div.ft-tabs__lit[aria-hidden]` con una copia de etiquetas en `span` idénticas; fuera, un `div[role=tabpanel][aria-labelledby][tabindex=0]` por pestaña. Nada animado contiene texto accesible propio.
- **Tokens:** `--color-surface`, `--color-text`, `--color-accent`, `--radius-md`, `--duration-fast`; derivados `--ft-label-idle` (76 %), `--ft-label-off` (56 %), `--ft-rule` (15 %), `--ft-pool-core` (32 %), `--ft-pool-mid` (15 %), `--ft-press` (8 %), `--ft-focus`, `--ft-*` de geometría.
- **Máquina de estados:** `reposo (foco en la activa) → tracking (pointermove con pointerType ≠ touch + hover:hover/pointer:fine + sin reduce) → leave/cancel/blur → reposo (vuelve a la activa con transición CSS)`; `tab activa → clic/Enter/Space/flechas → render(index, focus)` (cambia `aria-selected`, `tabIndex`, `hidden` de paneles, foco y recoloca el foco).
- **Matemáticas de movimiento:** `target = cliente − rect(escenario)`; por cuadro `pos += (target − pos) * 0.2`; se detiene si `|dx|, |dy| < 0.15 px`; retorno/posado por CSS `transform` con `--duration-fast cubic-bezier(.22,1,.36,1)`; máscara radial `ellipse rx ry at var(--ft-x) var(--ft-y)` con opacidad 1 a 46 % → 0 a 74 %.
- **Fallback:** sin JS, `.ft-tabs:not(.is-ready) .ft-tabs__rail { display:none }` y todos los paneles visibles; reduced motion = sin seguimiento, sin transición ni animación de panel; táctil = sin tracking, tap selecciona; teclado = foco visible y salto de cue; foco del haz = `--duration-fast` sobre la activa.
- **Limpieza:** cancelar rAF, desconectar `ResizeObserver`, quitar listeners de `pointermove/leave/cancel`, `blur`, `matchMedia` y `keydown`; retirar `is-tracking`/`is-ready` y `data-ft-ready` al destruir.
- **Criterios de aceptación (verificados en vanila):** copia iluminada alineada 0 px con la base en una y varias filas; flechas/Home/End ciclan y saltan deshabilitadas; anillo `focus-visible` de 2 px; `pointerleave` devuelve el foco a la activa; a 390 px sin overflow y objetivos ≥ 44 px; con `prefers-reduced-motion` no hay tracking ni transiciones; sin JS los 4 paneles son visibles.

---

## 7. Verificación realizada (y lo que no)

**Ejecutado en local, sin red:**

- `node verify/shoot.mjs` — Chrome headless vía CDP sobre `spotlight-tabs.html`, `verify/state-lab.html` y una copia sin JS: **30/30 checks pasan**. Cubre: estado inicial y panel único; alineación 0 px base/copia; foco posado en el centro de la activa; seguimiento con `is-tracking` y overlay a opacidad 1; retorno a la activa tras salir; clic; Tab + ←/→/Inicio/Fin con `tabindex` móvil y anillo `focus-visible` calculado (`2px solid rgb(240,166,58)`); reduced-motion sin tracking y `transition-duration: 0s`; 390×844 sin overflow, objetivos 76×44 / 71×44 / 76×44 / 103×44 y salto de fila correcto; tap selecciona y centra; deshabilitada con subrayado y salto con flechas; sin JS regleta oculta y 4 paneles visibles.
- `python3 verify/contrast.py` — ratios de la tabla de arriba calculados con conversión sRGB↔OKLCH y `color-mix(in oklch, …)`; todos los pares de la paleta demo pasan (mínimos 4,5:1 texto / 3:1 foco).
- Capturas revisadas visualmente: `desktop-idle.png`, `desktop-hover.png`, `desktop-click-danza.png`, `desktop-focus-end.png`, `desktop-reduced.png`, `mobile-390-idle.png`, `mobile-390-tap.png`, `lab-disabled-long-labels.png`, `no-js.png`.

**No verificado (riesgo declarado):**

- `SpotlightTabs.tsx` no se ha compilado ni pasado por `tsc`/build: el repo offline no tiene toolchain de React/TypeScript instalada. Su lógica es espejo de la receta vanilla probada, pero el typecheck y la hidratación real quedan por ejecutar en tu proyecto.
- No se pasó axe ni lector de pantalla real; la accesibilidad se verificó por semántica ARIA, foco real en Chrome y cálculo de contraste, no con auditoría automatizada.
- Los ratios de contraste son de la paleta demo; con tus tokens mide de nuevo (el componente no afirma AA sobre valores que no conoce).
