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
