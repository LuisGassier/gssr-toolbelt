// Headless Chrome CDP verification for SpotlightTabs (no external deps).
// Usage: node verify/shoot.mjs
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const shots = path.join(here, 'shots');
const profile = path.join(here, '.chrome-profile');
const port = 9333;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const demoUrl = pathToFileURL(path.join(repo, 'spotlight-tabs.html')).href;
const labUrl = pathToFileURL(path.join(here, 'state-lab.html')).href;
const nojsUrl = pathToFileURL(path.join(here, 'no-js.html')).href;

await mkdir(shots, { recursive: true });

// no-JS twin: same demo without the component script.
const demoHtml = await readFile(path.join(repo, 'spotlight-tabs.html'), 'utf8');
await writeFile(
  path.join(here, 'no-js.html'),
  demoHtml
    .replace('href="SpotlightTabs.css"', 'href="../SpotlightTabs.css"')
    .replace('<script src="SpotlightTabs.js"></script>', ''),
);

await rm(profile, { recursive: true, force: true });
const proc = spawn(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  `--user-data-dir=${profile}`,
  `--remote-debugging-port=${port}`,
  'about:blank',
], { stdio: 'ignore' });

async function waitForChrome() {
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return;
    } catch {}
    await sleep(100);
  }
  throw new Error('Chrome did not expose the debugging port');
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 0;
    const pending = new Map();
    const listeners = new Map();
    ws.onopen = () => resolve({
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const id = ++nextId;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      on(method, fn) { listeners.set(method, fn); },
      close() { ws.close(); },
    });
    ws.onerror = (e) => reject(e);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${msg.error.message}: ${JSON.stringify(msg.error.data ?? '')}`));
        else res(msg.result);
      } else if (msg.method) {
        listeners.get(msg.method)?.(msg.params);
      }
    };
  });
}

async function newTarget(url) {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  const info = await res.json();
  const cdp = await connect(info.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  return cdp;
}

function loader(cdp) {
  let waiters = [];
  cdp.on('Page.loadEventFired', () => {
    const w = waiters;
    waiters = [];
    w.forEach((fn) => fn());
  });
  return {
    load() {
      return new Promise((resolve) => waiters.push(resolve));
    },
  };
}

async function evaluate(cdp, expression) {
  const out = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (out.exceptionDetails) throw new Error(`evaluate failed: ${JSON.stringify(out.exceptionDetails)}`);
  return out.result.value;
}

async function screenshot(cdp, name) {
  const out = await cdp.send('Page.captureScreenshot', { format: 'png' });
  await writeFile(path.join(shots, name), Buffer.from(out.data, 'base64'));
  return `verify/shots/${name}`;
}

async function setDesktop(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });
}

async function setMobile(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
}

async function navigate(cdp, l, url) {
  const loaded = l.load();
  await cdp.send('Page.navigate', { url });
  await loaded;
  await sleep(250);
}

async function moveMouse(cdp, x, y) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
}

async function clickMouse(cdp, x, y) {
  await moveMouse(cdp, x, y);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

async function key(cdp, key, code, vk) {
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
}

const report = { checks: [], shots: [] };
function check(name, pass, detail = '') {
  report.checks.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const alignmentExpr = `(() => {
  const base = [...document.querySelectorAll('.ft-tabs__list .ft-tab')];
  const ghosts = [...document.querySelectorAll('.ft-tabs__lit .ft-tab')];
  return base.map((b, i) => {
    const g = ghosts[i];
    const br = b.getBoundingClientRect();
    const gr = g ? g.getBoundingClientRect() : null;
    const bl = b.querySelector('.ft-tab__label').getBoundingClientRect();
    const gl = g ? g.querySelector('.ft-tab__label').getBoundingClientRect() : null;
    return {
      box: gr ? Math.max(Math.abs(br.x - gr.x), Math.abs(br.y - gr.y), Math.abs(br.width - gr.width), Math.abs(br.height - gr.height)) : 999,
      label: gl ? Math.max(Math.abs(bl.x - gl.x), Math.abs(bl.y - gl.y), Math.abs(bl.width - gl.width), Math.abs(bl.height - gl.height)) : 999,
    };
  });
})()`;

const stateExpr = `(() => {
  const root = document.querySelector('[data-ft-tabs]');
  const stage = root.querySelector('[data-ft-stage]');
  const list = root.querySelector('[data-ft-list]');
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  const active = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const spot = getComputedStyle(root.querySelector('.ft-tabs__spot'));
  const lit = getComputedStyle(root.querySelector('.ft-tabs__lit'));
  const rail = root.querySelector('.ft-tabs__rail').getBoundingClientRect();
  return {
    active,
    activeLabel: tabs[active]?.textContent.trim(),
    tabIndexes: tabs.map((t) => t.tabIndex),
    visiblePanels: panels.filter((p) => !p.hidden).map((p) => p.id),
    ready: root.classList.contains('is-ready'),
    tracking: root.classList.contains('is-tracking'),
    x: parseFloat(getComputedStyle(stage).getPropertyValue('--ft-x')),
    y: parseFloat(getComputedStyle(stage).getPropertyValue('--ft-y')),
    spotOpacity: spot.opacity,
    spotTransform: spot.transform,
    litOpacity: lit.opacity,
    railHeight: rail.height,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    innerWidth: window.innerWidth,
    focused: document.activeElement?.getAttribute('role') || document.activeElement?.tagName,
    focusedLabel: document.activeElement?.textContent?.trim() || '',
    fine: matchMedia('(hover: hover) and (pointer: fine)').matches,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
})()`;

try {
  await waitForChrome();

  // ---------- Desktop 1440 ----------
  const cdp = await newTarget('about:blank');
  const l = loader(cdp);
  await setDesktop(cdp, 1440, 900);
  await navigate(cdp, l, demoUrl);

  let st = await evaluate(cdp, stateExpr);
  check('desktop: ready + primer tab activo', st.ready && st.active === 0 && st.activeLabel === 'Escena', JSON.stringify({ active: st.active, panels: st.visiblePanels }));
  check('desktop: un solo panel visible', st.visiblePanels.length === 1 && st.visiblePanels[0] === 'ft-panel-escena');
  check('desktop: sin overflow horizontal', st.overflow <= 0, `overflow=${st.overflow}`);
  check('desktop: hover fino disponible en el harness', st.fine === true);
  let aligns = await evaluate(cdp, alignmentExpr);
  check('desktop: copia iluminada alineada al píxel', aligns.every((a) => a.box <= 0.5 && a.label <= 0.5), JSON.stringify(aligns));

  const expected = await evaluate(cdp, `(() => { const s = document.querySelector('[data-ft-stage]').getBoundingClientRect(); const t = document.querySelector('.ft-tabs__list .ft-tab').getBoundingClientRect(); return { x: t.left - s.left + t.width / 2, y: t.top - s.top + t.height / 2 }; })()`);
  check('desktop: foco posado en el centro de la pestaña activa', Math.abs(st.x - expected.x) < 1 && Math.abs(st.y - expected.y) < 1, JSON.stringify({ x: st.x, y: st.y, expected }));
  report.shots.push(await screenshot(cdp, 'desktop-idle.png'));

  // hover: pointer follows + overlay lights
  const tabCenters = await evaluate(cdp, `[...document.querySelectorAll('.ft-tabs__list [role="tab"]')].map((t) => { const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: t.textContent.trim() }; })`);
  await moveMouse(cdp, tabCenters[2].x - 20, tabCenters[2].y);
  await sleep(120);
  await moveMouse(cdp, tabCenters[2].x + 12, tabCenters[2].y + 2);
  await sleep(450);
  st = await evaluate(cdp, stateExpr);
  check('hover: tracking activo + overlay iluminado', st.tracking && parseFloat(st.litOpacity) > 0.9, JSON.stringify({ tracking: st.tracking, lit: st.litOpacity, x: st.x, y: st.y }));
  const stageLeft = await evaluate(cdp, `document.querySelector('[data-ft-stage]').getBoundingClientRect().left`);
  check('hover: el charco sigue al puntero', Math.abs(st.x - (tabCenters[2].x + 12 - stageLeft)) < 6, `x=${st.x}`);
  report.shots.push(await screenshot(cdp, 'desktop-hover.png'));

  // leave: returns to active tab
  await moveMouse(cdp, 10, 880);
  await sleep(450);
  st = await evaluate(cdp, stateExpr);
  check('leave: vuelve a la luz de sala', !st.tracking && parseFloat(st.litOpacity) < 0.05 && Math.abs(st.x - expected.x) < 1 && Math.abs(st.y - expected.y) < 1, JSON.stringify({ tracking: st.tracking, lit: st.litOpacity, x: st.x }));

  // click tab "Danza"
  await clickMouse(cdp, tabCenters[1].x, tabCenters[1].y);
  await sleep(350);
  st = await evaluate(cdp, stateExpr);
  check('click: Danza seleccionada y su panel visible', st.active === 1 && st.visiblePanels.length === 1 && st.visiblePanels[0] === 'ft-panel-danza', JSON.stringify({ active: st.active, panels: st.visiblePanels }));
  report.shots.push(await screenshot(cdp, 'desktop-click-danza.png'));

  // keyboard: Tab into list then arrows
  await evaluate(cdp, `document.activeElement?.blur(); document.body.focus();`);
  await clickMouse(cdp, 5, 5);
  await key(cdp, 'Tab', 'Tab', 9);
  await sleep(80);
  st = await evaluate(cdp, stateExpr);
  check('teclado: Tab entra en la pestaña activa', st.focused === 'tab' && st.activeLabel === 'Danza', JSON.stringify({ focused: st.focused, label: st.focusedLabel }));
  for (const [k, code, vk, expect] of [
    ['ArrowRight', 'ArrowRight', 39, 2],
    ['ArrowRight', 'ArrowRight', 39, 3],
    ['ArrowRight', 'ArrowRight', 39, 0],
    ['ArrowLeft', 'ArrowLeft', 37, 3],
    ['Home', 'Home', 36, 0],
    ['End', 'End', 35, 3],
  ]) {
    await key(cdp, k, code, vk);
    await sleep(200);
    st = await evaluate(cdp, stateExpr);
    check(`teclado: ${k} → índice ${expect}`, st.active === expect && st.focused === 'tab' && st.tabIndexes[expect] === 0, JSON.stringify({ active: st.active, label: st.activeLabel, tabIndexes: st.tabIndexes }));
  }
  const focusStyle = await evaluate(cdp, `(() => { const el = document.activeElement; const cs = getComputedStyle(el); return { matches: el.matches(':focus-visible'), outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor }; })()`);
  check('teclado: anillo focus-visible visible', focusStyle.matches && focusStyle.outlineStyle === 'solid' && parseFloat(focusStyle.outlineWidth) >= 2, JSON.stringify(focusStyle));
  report.shots.push(await screenshot(cdp, 'desktop-focus-end.png'));

  // reduced motion: no tracking, snap, no transitions
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await sleep(150);
  await clickMouse(cdp, tabCenters[0].x, tabCenters[0].y);
  await sleep(100);
  await moveMouse(cdp, tabCenters[2].x + 10, tabCenters[2].y);
  await sleep(300);
  st = await evaluate(cdp, stateExpr);
  const rmTransition = await evaluate(cdp, `getComputedStyle(document.querySelector('.ft-tabs__spot')).transitionDuration`);
  check('reduced motion: sin tracking, overlay oculto', st.reduce && !st.tracking && parseFloat(st.litOpacity) === 0, JSON.stringify({ reduce: st.reduce, tracking: st.tracking, lit: st.litOpacity }));
  check('reduced motion: transición desactivada', rmTransition.split(',').every((v) => parseFloat(v) === 0), rmTransition);
  report.shots.push(await screenshot(cdp, 'desktop-reduced.png'));

  // ---------- Mobile 390 x 844 ----------
  await setMobile(cdp, 390, 844);
  await navigate(cdp, l, demoUrl);
  st = await evaluate(cdp, stateExpr);
  check('móvil: sin overflow horizontal a 390px', st.overflow <= 0, `overflow=${st.overflow}`);
  const mobileGeom = await evaluate(cdp, `(() => {
    const rail = document.querySelector('.ft-tabs__rail').getBoundingClientRect();
    const tabs = [...document.querySelectorAll('.ft-tabs__list [role="tab"]')].map((t) => { const r = t.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, h: r.height, t: r.top }; });
    return { railL: rail.left, railR: rail.right, tabs };
  })()`);
  check('móvil: objetivos táctiles ≥ 44px y dentro de la regleta', mobileGeom.tabs.every((t) => t.h >= 44 && t.w >= 44 && t.l >= mobileGeom.railL && t.r <= mobileGeom.railR + 0.5), JSON.stringify(mobileGeom.tabs.map((t) => ({ w: Math.round(t.w), h: Math.round(t.h), t: Math.round(t.t) }))));
  aligns = await evaluate(cdp, alignmentExpr);
  check('móvil: copia alineada también cuando hay varias filas', aligns.every((a) => a.box <= 0.5 && a.label <= 0.5), JSON.stringify(aligns));
  report.shots.push(await screenshot(cdp, 'mobile-390-idle.png'));

  // tap "Formación"
  const mTabs = await evaluate(cdp, `[...document.querySelectorAll('.ft-tabs__list [role="tab"]')].map((t) => { const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: t.textContent.trim() }; })`);
  const target = mTabs[3];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: target.x, y: target.y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(300);
  st = await evaluate(cdp, stateExpr);
  const mobileExpected = await evaluate(cdp, `(() => { const s = document.querySelector('[data-ft-stage]').getBoundingClientRect(); const t = document.querySelectorAll('.ft-tabs__list [role="tab"]')[3].getBoundingClientRect(); return { x: t.left - s.left + t.width / 2, y: t.top - s.top + t.height / 2 }; })()`);
  check('móvil: tap selecciona Formación y centra el foco', st.active === 3 && st.visiblePanels[0] === 'ft-panel-formacion' && !st.tracking && Math.abs(st.x - mobileExpected.x) < 1 && Math.abs(st.y - mobileExpected.y) < 1, JSON.stringify({ active: st.active, x: st.x, y: st.y, expected: mobileExpected }));
  report.shots.push(await screenshot(cdp, 'mobile-390-tap.png'));

  // ---------- State lab: disabled tabs + long labels ----------
  await setDesktop(cdp, 1440, 900);
  await navigate(cdp, l, labUrl);
  aligns = await evaluate(cdp, alignmentExpr);
  check('lab: copia alineada con etiquetas largas/deshabilitadas', aligns.every((a) => a.box <= 0.5 && a.label <= 0.5), JSON.stringify(aligns));
  const labState = await evaluate(cdp, stateExpr);
  check('lab: arranca en la primera habilitada', labState.active === 0 && labState.ready, JSON.stringify({ active: labState.active, label: labState.activeLabel }));
  await evaluate(cdp, `document.querySelector('.ft-tabs__list [role="tab"]').focus()`);
  await key(cdp, 'ArrowRight', 'ArrowRight', 39);
  await sleep(150);
  let lab = await evaluate(cdp, stateExpr);
  check('lab: las flechas saltan la pestaña deshabilitada', lab.active === 1 && lab.activeLabel === 'Espacio público', JSON.stringify({ active: lab.active, label: lab.activeLabel }));
  await key(cdp, 'End', 'End', 35);
  await sleep(150);
  lab = await evaluate(cdp, stateExpr);
  check('lab: End va a la última habilitada', lab.active === 3 && lab.activeLabel === 'Vídeo y proyección', JSON.stringify({ active: lab.active, label: lab.activeLabel }));
  const disabledStyle = await evaluate(cdp, `(() => { const d = document.querySelector('.ft-tabs__list [role="tab"]:disabled'); const cs = getComputedStyle(d); return { disabled: d.disabled, textDecoration: cs.textDecorationLine, cursor: cs.cursor }; })()`);
  check('lab: estado deshabilitado con estilo propio (no opacidad global)', disabledStyle.disabled && disabledStyle.textDecoration.includes('underline') && disabledStyle.cursor === 'not-allowed', JSON.stringify(disabledStyle));
  report.shots.push(await screenshot(cdp, 'lab-disabled-long-labels.png'));

  // ---------- No JS ----------
  await navigate(cdp, l, nojsUrl);
  const nojs = await evaluate(cdp, `(() => {
    const rail = document.querySelector('.ft-tabs__rail');
    const panels = [...document.querySelectorAll('.ft-tabs__panel')];
    return {
      railDisplay: getComputedStyle(rail).display,
      visiblePanels: panels.filter((p) => getComputedStyle(p).display !== 'none').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  })()`);
  check('sin JS: regleta oculta y los 4 paneles visibles', nojs.railDisplay === 'none' && nojs.visiblePanels === 4 && nojs.overflow <= 0, JSON.stringify(nojs));
  report.shots.push(await screenshot(cdp, 'no-js.png'));

  cdp.close();
} catch (err) {
  console.error(err);
  report.error = String(err && err.stack || err);
} finally {
  proc.kill('SIGKILL');
  await sleep(200);
  await rm(profile, { recursive: true, force: true });
}

const failed = report.checks.filter((c) => !c.pass);
await writeFile(path.join(here, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.checks.length - failed.length}/${report.checks.length} checks passed`);
process.exit(failed.length || report.error ? 1 : 0);
