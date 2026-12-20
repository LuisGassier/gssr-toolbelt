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
