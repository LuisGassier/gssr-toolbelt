// Captura con acciones: node tools/snap.mjs <url> <out.png> [--w 1440] [--h 900] [--eval "js"] [--wait 600] [--scroll Y] [--full] [--nojs] [--reduced] [--scale 1]
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';

const args = {}; const rest = [];
for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i]; if (k.startsWith('--')) { const n = process.argv[i + 1]; args[k.slice(2)] = n === undefined || n.startsWith('--') ? true : process.argv[++i]; } else rest.push(k); }
const [url, out] = rest;
const width = Number(args.w ?? 1440), height = Number(args.h ?? 900);
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
const profile = await mkdtemp(join(tmpdir(), 'snap-'));
const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', 'about:blank'];
if (process.platform === 'darwin') flags.unshift('--use-angle=metal');
const proc = spawn(chrome, flags, { stdio: ['ignore', 'ignore', 'pipe'] });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const endpoint = await new Promise((done, fail) => { let log = ''; const t = setTimeout(() => fail(new Error('chrome no arrancó')), 30000); proc.stderr.on('data', (c) => { log += c; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); done(m[1]); } }); });
  const ws = new WebSocket(endpoint); await new Promise((d, f) => { ws.onopen = d; ws.onerror = f; });
  let seq = 0; const pending = new Map(); const errs = [];
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.fail(new Error(m.error.message)) : p.done(m.result); } else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => { const id = ++seq; pending.set(id, { done, fail }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }); const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (m, p) => send(m, p, sessionId);
  await call('Page.enable'); await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: Number(args.scale ?? 1), mobile: width < 600 });
  if (args.nojs) await call('Emulation.setScriptExecutionDisabled', { value: true });
  if (args.reduced) await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Page.navigate', { url });
  const ev = async (expression) => { const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval'); return r.result.value; };
  if (!args.nojs) { for (let i = 0; i < 120; i++) { if (await ev('window.__ready === true')) break; await pause(120); } }
  else await pause(1500);
  await pause(350);
  if (args.scroll) { await ev(`scrollTo({ top: ${Number(args.scroll)}, behavior: 'instant' })`); await pause(450); }
  if (args.eval) { const r = await ev(String(args.eval)); if (r !== undefined) console.log('eval →', JSON.stringify(r)); await pause(Number(args.wait ?? 700)); }
  if (args.full) {
    const h = await ev(`document.documentElement.scrollHeight`);
    const parts = Math.ceil(h / 2200);
    console.log('full height', h, 'parts', parts);
    for (let i = 0; i < parts; i++) {
      await ev(`scrollTo({ top: ${i * 2200}, behavior: 'instant' })`); await pause(350);
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      const o = out.replace(/\.png$/, `-${String(i).padStart(2, '0')}.png`);
      await mkdir(dirname(resolve(o)), { recursive: true }); await writeFile(o, Buffer.from(data, 'base64')); console.log('saved', o);
    }
  } else {
    await pause(250);
    const { data } = await call('Page.captureScreenshot', { format: 'png' });
    await mkdir(dirname(resolve(out)), { recursive: true }); await writeFile(out, Buffer.from(data, 'base64'));
    console.log('saved', out, `(${width}x${height})`);
  }
  if (errs.length) console.log('ERRORES:', errs.join(' | '));
  ws.close();
} finally { proc.kill(); await pause(200); await rm(profile, { recursive: true, force: true }).catch(() => {}); }
