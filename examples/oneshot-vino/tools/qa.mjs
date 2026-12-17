// QA local: flujos, overflow, consola, no-JS y movimiento reducido.
// Uso: node tools/qa.mjs http://127.0.0.1:4311/
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:4311/';
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
const profile = await mkdtemp(join(tmpdir(), 'qa-'));
const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', 'about:blank'];
if (process.platform === 'darwin') flags.unshift('--use-angle=metal');
const proc = spawn(chrome, flags, { stdio: ['ignore', 'ignore', 'pipe'] });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const ok = (cond, msg, extra = '') => { if (!cond) failures++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${extra ? '  → ' + extra : ''}`); };

try {
  const endpoint = await new Promise((done, fail) => {
    let log = ''; const t = setTimeout(() => fail(new Error('chrome no arrancó')), 30000);
    proc.stderr.on('data', (c) => { log += c; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); done(m[1]); } });
  });
  const ws = new WebSocket(endpoint);
  await new Promise((d, f) => { ws.onopen = d; ws.onerror = f; });
  let seq = 0; const pending = new Map(); const consoleErrors = [];
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.fail(new Error(msg.error.message)) : p.done(msg.result); }
    else if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push('EXC ' + (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
    else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) consoleErrors.push(msg.params.type.toUpperCase() + ' ' + msg.params.args.map((a) => a.value ?? a.description).join(' '));
    else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') consoleErrors.push('LOG ' + msg.params.entry.text + ' ' + (msg.params.entry.url ?? ''));
  };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => { const id = ++seq; pending.set(id, { done, fail }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (m, p) => send(m, p, sessionId);
  await call('Page.enable'); await call('Runtime.enable'); await call('Log.enable');
  const ev = async (expression) => { const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error'); return r.result.value; };
  const setViewport = (width, height, mobile = width < 600) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const ready = async () => { for (let i = 0; i < 100; i++) { if (await ev('window.__ready === true')) return; await pause(150); } throw new Error('sin __ready'); };

  // ---------- 1. overflow horizontal en varios anchos
  for (const w of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await setViewport(w, w < 700 ? 844 : 900);
    await call('Page.navigate', { url });
    await ready(); await pause(350);
    const r = await ev(`(() => { const vw = innerWidth; const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1.5 || r.left < -1.5) && getComputedStyle(e).position !== 'fixed' && !e.closest('.hero__bottle,.hero__limes,.ticket,.mesa__cloth,.hero__cloth,.banner,.cardback,.mesas__track,.mesa,.skip,.art-defs') && !e.closest('[aria-hidden="true"]'); }).slice(0, 4).map(e => e.tagName + '.' + (e.className.baseVal ?? e.className).toString().split(' ').slice(0,2).join('.') + '@' + Math.round(e.getBoundingClientRect().left) + '..' + Math.round(e.getBoundingClientRect().right)); return { sw: document.documentElement.scrollWidth, vw, bad }; })()`);
    ok(r.sw <= w + 1 && r.vw === w, `sin scroll horizontal a ${w}px`, `scrollWidth=${r.sw} innerWidth=${r.vw} ${r.bad.length ? 'fuera: ' + r.bad.join(', ') : ''}`);
  }

  // ---------- 2. flujo funcional a 1440
  await setViewport(1440, 900);
  await call('Page.navigate', { url }); await ready(); await pause(300);
  await ev(`localStorage.clear()`); await call('Page.navigate', { url }); await ready(); await pause(400);

  ok(await ev(`document.querySelectorAll('#tabla-hero .card').length`) === 10, 'hero: 10 cartas');
  ok(await ev(`document.querySelector('#canto-app') && getComputedStyle(document.querySelector('#canto-app')).display`) === 'grid', 'canto: interactivo visible con JS');

  // elegir "La Carnita"
  await ev(`document.querySelector('[data-pick="carnitas"]').click()`); await pause(250);
  let t = await ev(`({ pressed: document.querySelector('[data-pick="carnitas"]').getAttribute('aria-pressed'), antojo: document.querySelector('#t-antojo').textContent, wine: document.querySelector('#t-wine').textContent, total: document.querySelector('#t-total').textContent, qty: document.querySelector('#qty-val').textContent, add: document.querySelector('#add-canto').disabled, rule: document.querySelector('#qty-rule').textContent, stage: document.querySelector('#slot-wine .facecard__cap')?.textContent, live: document.querySelector('#canto-live').textContent })`);
  ok(t.pressed === 'true' && /CARNITAS/.test(t.antojo) && /EL ROCÍO/.test(t.wine) && t.total === '$120' && t.qty === '½ kg' && t.add === false, 'canto: La Carnita → El Rocío, ½ kg = 1 botella = $120', JSON.stringify(t));
  ok(/EL ROCÍO/.test(t.stage || ''), 'canto: la carta de la botella cae en el escenario');
  await ev(`document.querySelector('#qty-plus').click()`); await pause(120);
  await ev(`document.querySelector('#qty-plus').click()`); await pause(120);
  t = await ev(`({ qty: document.querySelector('#qty-val').textContent, total: document.querySelector('#t-total').textContent, badge: document.querySelector('#slot-wine .facecard__price').textContent })`);
  ok(t.qty === '1½ kg' && t.total === '$360' && t.badge === '×3', 'canto: 1½ kg = 3 botellas = $360', JSON.stringify(t));
  await ev(`document.querySelector('#add-canto').click()`); await pause(200);
  ok(await ev(`document.querySelector('#bag-count').textContent`) === '3', 'mandado: contador de bolsa = 3 botellas');
  ok(await ev(`JSON.parse(localStorage.getItem('el-mandado-bolsa-v1')).length`) === 1, 'mandado: persiste en localStorage');

  // agregar de mesa y de botella
  await ev(`document.querySelector('[data-add-pairing="tacos"]').click()`); await pause(150);
  await ev(`document.querySelector('[data-add-wine="prieto"]').click()`); await pause(150);
  t = await ev(`({ count: document.querySelector('#bag-count').textContent, items: [...document.querySelectorAll('.item')].map(x => x.querySelector('.item__name').textContent + ' | ' + x.querySelector('.item__price').textContent), total: document.querySelector('#total').textContent })`);
  ok(t.count === '5' && t.items.length === 3 && t.total === '$620', 'mandado: 3 líneas, 5 botellas, $620', JSON.stringify(t));

  // stepper y quitar
  await ev(`document.querySelector('.item [data-act="inc"]').click()`); await pause(150);
  ok(await ev(`document.querySelector('#bag-count').textContent`) === '6', 'mandado: +1 botella en una línea');
  await ev(`document.querySelector('.item [data-act="rm"]').click()`); await pause(150);
  ok(await ev(`document.querySelectorAll('.item').length`) === 2, 'mandado: quitar línea');

  // formulario: error de nombre
  await ev(`document.querySelector('#pedido-form').scrollIntoView(); document.querySelector('#enviar').click()`); await pause(250);
  t = await ev(`({ err: !document.querySelector('#e-nombre').hidden, msg: document.querySelector('#e-nombre').textContent, invalid: document.querySelector('#f-nombre').getAttribute('aria-invalid'), focus: document.activeElement.id })`);
  ok(t.err && t.invalid === 'true' && t.focus === 'f-nombre', 'form: error específico de nombre y foco al campo', JSON.stringify(t));
  // nombre válido → éxito
  await ev(`(() => { const n = document.querySelector('#f-nombre'); n.value = 'Doña Mari'; n.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#f-notas').value = 'Con hielo'; document.querySelector('#enviar').click(); })()`);
  await pause(120);
  ok(await ev(`document.querySelector('#enviar').textContent`) === 'Acomodando la bolsa…', 'form: estado de carga');
  await pause(900);
  t = await ev(`({ exito: !document.querySelector('#exito').hidden, formHidden: document.querySelector('#pedido-form').hidden, wa: document.querySelector('#wa-open').href, msg: document.querySelector('#exito-msg').textContent, dl: document.querySelector('#exito-dl').textContent })`);
  ok(t.exito && t.formHidden && t.wa.startsWith('https://wa.me/525500000000?text=') && t.msg.includes('Doña Mari') && t.msg.includes('Con hielo') && t.msg.includes('Total aproximado: $260'), 'form: éxito, resumen y enlace wa.me con mensaje', t.wa.slice(0, 90));
  // otro pedido
  await ev(`document.querySelector('#otro').click()`); await pause(150);
  ok(await ev(`!document.querySelector('#pedido-form').hidden && document.querySelector('#exito').hidden`), 'form: hacer otro pedido regresa al formulario');

  // bolsa vacía → error
  await ev(`document.querySelector('#vaciar').click()`); await pause(150);
  ok(await ev(`document.querySelector('#lista-empty').hidden === false`), 'mandado: estado vacío tras vaciar');
  await ev(`document.querySelector('#enviar').click()`); await pause(150);
  t = await ev(`({ err: !document.querySelector('#e-form').hidden, msg: document.querySelector('#e-form').textContent })`);
  ok(t.err && /vacía/.test(t.msg), 'form: error de bolsa vacía', JSON.stringify(t));

  // hero card click → preselecciona y navega
  await ev(`scrollTo(0,0); document.querySelector('#tabla-hero [data-canto="mariscos"]').click()`); await pause(900);
  t = await ev(`({ pressed: document.querySelector('[data-pick="mariscos"]').getAttribute('aria-pressed'), wine: document.querySelector('#t-wine').textContent, scroll: Math.round(scrollY), focus: document.activeElement.dataset.pick || document.activeElement.tagName })`);
  ok(t.pressed === 'true' && /GÜERA/.test(t.wine) && t.scroll > 500, 'hero: tocar carta lleva al canto y la preselecciona', JSON.stringify(t));

  // mesas pin: recorrido horizontal
  await ev(`document.querySelector('#mesas').scrollIntoView()`); await pause(200);
  const pinInfo = await ev(`(() => { const s = document.querySelector('#mesas'); const h = s.offsetHeight; scrollTo({ top: s.offsetTop + (h - innerHeight) * 0.52, behavior: 'instant' }); return { pin: s.classList.contains('mesas--pin'), h, trackW: document.querySelector('#mesas-track').scrollWidth }; })()`);
  await pause(400);
  t = await ev(`({ tf: document.querySelector('#mesas-track').style.transform, count: document.querySelector('#mesas-count').textContent, active: [...document.querySelectorAll('.mesa.is-in')].length })`);
  ok(pinInfo.pin && /translate3d\(-\d/.test(t.tf) && t.count === 'Mesa 3 de 4', 'mesas: pasillo horizontal con scroll nativo', JSON.stringify({ ...pinInfo, ...t }));

  // teclado: skip link primero
  await call('Page.navigate', { url }); await ready(); await pause(300);
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await pause(120);
  ok(await ev(`document.activeElement.className`) === 'skip', 'teclado: primer Tab cae en "Saltar al contenido"');

  // ---------- 3. consola limpia (en todo el recorrido)
  ok(consoleErrors.length === 0, 'consola sin errores ni warnings', consoleErrors.slice(0, 4).join(' | '));

  // ---------- 4. movimiento reducido
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Page.navigate', { url }); await ready(); await pause(450);
  t = await ev(`({ pin: document.querySelector('#mesas').classList.contains('mesas--pin'), track: getComputedStyle(document.querySelector('#mesas-track')).flexDirection, canto: getComputedStyle(document.querySelector('#canto-app')).display, cards: document.querySelectorAll('#tabla-hero .card').length })`);
  ok(!t.pin && t.track === 'column' && t.canto === 'grid' && t.cards === 10, 'reduced-motion: sin pasillo pin, mesas en columna, interacción viva', JSON.stringify(t));
  const swR = await ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
  ok(swR, 'reduced-motion: sin scroll horizontal');
  await call('Emulation.setEmulatedMedia', { features: [] });

  // ---------- 5. sin JavaScript
  await call('Emulation.setScriptExecutionDisabled', { value: true });
  await call('Page.navigate', { url }); await pause(1800);
  t = await ev(`({ canto: getComputedStyle(document.querySelector('#canto-app')).display, nojs: getComputedStyle(document.querySelector('#nojs-note')).display, form: getComputedStyle(document.querySelector('#pedido-form')).display, tabla: document.querySelectorAll('.tabla-cantos tbody tr').length, cards: document.querySelectorAll('#tabla-hero .card').length, mesas: document.querySelectorAll('.mesa').length, botellas: document.querySelectorAll('.bcarta').length, h1: document.querySelector('h1').textContent.trim(), sw: document.documentElement.scrollWidth, vw: innerWidth })`);
  ok(t.canto === 'none' && t.nojs === 'block' && t.form === 'none' && t.tabla === 6 && t.cards === 10 && t.mesas === 4 && t.botellas === 6 && /Cante/.test(t.h1), 'sin JS: todo el contenido y la tabla de cantos, sin callejones', JSON.stringify(t));
  await call('Emulation.setScriptExecutionDisabled', { value: false });
  ws.close();
} catch (e) {
  failures++; console.error('QA interrumpido:', e.message);
} finally {
  proc.kill(); await pause(250); await rm(profile, { recursive: true, force: true }).catch(() => {});
}
console.log(failures ? `\n${failures} falla(s)` : '\nTODO OK');
process.exit(failures ? 1 : 0);
