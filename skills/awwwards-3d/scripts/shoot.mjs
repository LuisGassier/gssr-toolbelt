#!/usr/bin/env node
// Screenshot a page (real GPU, headless Chrome) with no npm dependencies. Needs Node 22+.
//   node shoot.mjs --dir ./comps --page a.html --out a.png
//   node shoot.mjs --url http://localhost:3000 --out hero.png --width 390 --height 844
//   node shoot.mjs --url https://... --frames 16 --wheel 700 --out frames/   # the scroll journey
// --frames N scrolls with real wheel events (works with smooth/virtual scroll) and saves
// f00.png..; --sheet file.png also tiles them into one filmstrip; --click x,y first dismisses an
// "enter" screen (several: x,y;x,y), --click-text "Enter,Yes" presses entry/age buttons by their
// label, in order. --wheel auto covers the whole page: by its height when it scrolls natively,
// otherwise (virtual scroll) by wheeling until it stops changing and sampling evenly, so both
// kinds of site get a fair strip.
//   --steps file.json  the states of an app instead of a scroll: a list of actions, one frame after each
//                      [{"hover":".card"},{"click":"#open"},{"type":"input[name=q]","text":"cafe"},{"key":"Escape"},
//                       {"click_text":"Pedir"},{"scroll":600},{"wait":800},{"shot":true}]   (--sheet tiles them)
//   --clean            remove cookie walls and award badges from the DOM (reference sites)
//   --remove "a,.b"    also remove these selectors
//   --no-js, --reduced-motion, --full (whole page): the states a visitor may really get
// A page that renders asynchronously sets window.__ready = true when the frame is final;
// pass --wait-ready to wait for it. CHROME_PATH overrides browser discovery.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, extname, dirname, sep } from "node:path";

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i].replace(/^--/, "");
  const next = process.argv[i + 1];
  args[key] = next === undefined || next.startsWith("--") ? true : process.argv[++i];
}
if (!args.out || (!args.url && !args.dir)) {
  console.error("usage: shoot.mjs (--url U | --dir D [--page P]) --out F [--width 1440] [--height 900] [--scroll Y] [--wait-ready] [--settle 1200]");
  process.exit(2);
}
const width = Number(args.width ?? 1440), height = Number(args.height ?? 900);
const timeout = Number(args.timeout ?? 90000);

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));
if (!chrome) { console.error("Chrome not found; set CHROME_PATH"); process.exit(2); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".hdr": "application/octet-stream", ".gltf": "model/gltf+json", ".glb": "model/gltf-binary", ".bin": "application/octet-stream" };
let server, url = args.url;
if (args.dir) {
  const root = resolve(args.dir);
  server = createServer(async (req, res) => {
    const file = resolve(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    try {
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  url = `http://127.0.0.1:${server.address().port}/${args.page ?? "index.html"}`;
}

/* A capture of a live page carries its origin: the gates use it for studied sites and jury references. */
const origin = async (file, frames) => {
  if (!args.url) return;
  const sha256 = createHash("sha256").update(await readFile(file)).digest("hex");
  await writeFile(`${file}.json`, JSON.stringify({ url: args.url, captured: new Date().toISOString().slice(0, 10), frames, width, height, sha256 }, null, 2) + "\n");
};

const profile = await mkdtemp(join(tmpdir(), "shoot-"));
const flags = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "--mute-audio", "--enable-gpu", "--ignore-gpu-blocklist", "--no-first-run", "about:blank"];
if (process.platform === "darwin") flags.unshift("--use-angle=metal");
const proc = spawn(chrome, flags, { stdio: ["ignore", "ignore", "pipe"] });
// Interrupted runs must not leave a browser behind.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => { proc.kill(); process.exit(130); });

let code = 0;
try {
  const endpoint = await new Promise((done, fail) => {
    let log = "";
    const timer = setTimeout(() => fail(new Error("Chrome did not start")), 30000);
    proc.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timer); done(match[1]); }
    });
  });
  const ws = new WebSocket(endpoint);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = () => fail(new Error("devtools socket failed")); });
  let seq = 0;
  const pending = new Map(), errors = [];
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const { done, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : done(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      errors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
    } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
      errors.push(`${msg.params.entry.text} ${msg.params.entry.url ?? ""}`);
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`${method} got no answer in ${timeout / 1000}s`)); }, timeout);
    pending.set(id, { done: (r) => { clearTimeout(timer); done(r); }, fail: (e) => { clearTimeout(timer); fail(e); } });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call("Page.enable"); await call("Runtime.enable"); await call("Log.enable");
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: Number(args.scale ?? 1), mobile: width < 600 });
  if (args["no-js"]) await call("Emulation.setScriptExecutionDisabled", { value: true });
  if (args["reduced-motion"]) await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await call("Page.navigate", { url });

  const evaluate = async (expression) => (await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  const started = Date.now();
  const ready = args["wait-ready"] ? "window.__ready === true" : "document.readyState === 'complete'";
  while (!(await evaluate(ready))) {
    if (Date.now() - started > timeout) throw new Error(`timed out waiting for ${ready}\n${errors.join("\n")}`);
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!args["no-js"]) await evaluate("document.fonts.ready.then(() => true)");
  if (args.scroll) await evaluate(`window.scrollTo(0, ${Number(args.scroll)})`);
  await new Promise((r) => setTimeout(r, Number(args.settle ?? 1200)));
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const mouse = (type, extra) => call("Input.dispatchMouseEvent", { type, x: width / 2, y: height / 2, ...extra });
  const press = async (x, y) => {
    await mouse("mouseMoved", { x, y });
    await mouse("mousePressed", { x, y, button: "left", clickCount: 1 });
    await mouse("mouseReleased", { x, y, button: "left", clickCount: 1 });
    await pause(Number(args["click-wait"] ?? 3500));
  };
  for (const point of args.click ? String(args.click).split(";") : []) await press(...point.split(",").map(Number));
  for (const label of typeof args["click-text"] === "string" ? args["click-text"].split(",") : []) {
    const at = await evaluate(`(() => {
      const want = ${JSON.stringify(label.trim().toLowerCase())};
      const hit = [...document.querySelectorAll("button, a, [role=button], div, span, p")]
        .filter((e) => (e.innerText || "").trim().toLowerCase() === want && e.getBoundingClientRect().width > 0).pop();
      if (!hit) return null;
      const r = hit.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    })()`);
    if (at) await press(...at);
    else console.log(`note: nothing on screen says "${label}"`);
  }
  /* Cookie walls, consent managers and award badges are not part of a site's design. */
  const removed = new Set();
  const tidy = async () => {
    if (!args.clean && !args.remove) return;
    const found = await evaluate(`(() => {
      const out = [], kill = (e) => { out.push(e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\\s+/)[0] : "")); e.remove(); };
      const extra = ${JSON.stringify(typeof args.remove === "string" ? args.remove : "")};
      if (extra) document.querySelectorAll(extra).forEach(kill);
      if (${Boolean(args.clean)}) {
        document.querySelectorAll('a[href*="awwwards.com"], #onetrust-consent-sdk, #CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay, #usercentrics-root, #usercentrics-cmp-ui, #didomi-host, #cookiescript_injected, .cc-window, .cky-consent-container').forEach(kill);
        for (const e of document.querySelectorAll("body *")) {
          if (!e.isConnected) continue;
          const position = getComputedStyle(e).position;
          if (position !== "fixed" && position !== "sticky" && e.tagName !== "DIALOG") continue;
          const text = (e.innerText || "").slice(0, 1200);
          // a shop may sell cookies: the word alone is not enough, it has to ask for consent
          if (text.length < 1200 && /cookie/i.test(text) && /accept|reject|allow|consent|preferenc|privacy|aceptar|rechazar|permitir|privacidad|rejeitar|accetta|rifiuta|akzeptieren/i.test(text)) kill(e);
        }
        for (const e of [document.documentElement, document.body]) if (getComputedStyle(e).overflow === "hidden") e.style.overflow = "";
      }
      return out;
    })()`);
    found?.forEach((f) => removed.add(f));
  };
  const shot = async (extra = {}) => { await tidy(); return (await call("Page.captureScreenshot", { format: "png", ...extra })).data; };
  const save = async (file, data) => {
    await mkdir(dirname(resolve(file)), { recursive: true });
    await writeFile(file, Buffer.from(data, "base64"));
  };

  /* The states of an app: act, settle, capture. Each step except "wait" ends with a frame. */
  const runSteps = async (source) => {
    const steps = JSON.parse(String(source).trim().startsWith("[") ? source : await readFile(source, "utf8"));
    const KEYS = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, " ": 32, Backspace: 8 };
    const where = (selector) => evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null;
      e.scrollIntoView({ block: "center", inline: "center" }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    const label = (text) => evaluate(`(() => { const want = ${JSON.stringify(String(text).trim().toLowerCase())};
      const hit = [...document.querySelectorAll("button, a, [role=button], [role=tab], [role=menuitem], label, summary, div, span, p")]
        .filter((e) => (e.innerText || "").trim().toLowerCase() === want && e.getBoundingClientRect().width > 0).pop();
      if (!hit) return null; hit.scrollIntoView({ block: "center" }); const r = hit.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    const click = async ([x, y]) => { await mouse("mouseMoved", { x, y }); await mouse("mousePressed", { x, y, button: "left", clickCount: 1 }); await mouse("mouseReleased", { x, y, button: "left", clickCount: 1 }); };
    const frames = [];
    for (const [n, step] of steps.entries()) {
      if (step.wait) { await pause(Number(step.wait)); continue; }
      let at = null, what = "";
      if (step.hover || step.click || step.type) { what = step.hover ?? step.click ?? step.type; at = await where(what); }
      else if (step.click_text) { what = step.click_text; at = await label(what); }
      const targeted = step.hover || step.click || step.type || step.click_text;
      if (targeted && !at) console.log(`note: step ${n + 1}: nothing matches "${what}"`);
      if (at && step.hover) await mouse("mouseMoved", { x: at[0], y: at[1] });
      if (at && (step.click || step.click_text)) await click(at);
      if (at && step.type) { await click(at); await call("Input.insertText", { text: String(step.text ?? "") }); }
      if (step.key) {
        const code = KEYS[step.key] ?? 0;
        await call("Input.dispatchKeyEvent", { type: "rawKeyDown", key: step.key, code: step.key, windowsVirtualKeyCode: code });
        await call("Input.dispatchKeyEvent", { type: "keyUp", key: step.key, code: step.key, windowsVirtualKeyCode: code });
      }
      if (step.scroll) for (let k = 0; k < 6; k++) { await mouse("mouseWheel", { deltaX: 0, deltaY: Number(step.scroll) / 6 }); await pause(60); }
      await pause(Number(step.settle ?? 700));
      frames.push(await shot());
    }
    return frames;
  };

  if (args.frames || args.steps) {
    const frames = Number(args.frames ?? 0), gap = Number(args.gap ?? 900);
    const wheel = async (distance) => {
      for (let k = 0; k < 6; k++) { await mouse("mouseWheel", { deltaX: 0, deltaY: distance / 6 }); await pause(60); }
      await pause(gap);
    };
    const length = await evaluate("document.documentElement.scrollHeight - innerHeight");
    let pictures = [], step = Number(args.wheel ?? height * 0.8);
    if (args.steps) {
      pictures = await runSteps(args.steps);
      console.log(`captured ${pictures.length} states`);
    } else if (args.wheel === "auto" && !(length > height)) {
      /* Virtual scroll reports no length: walk until it stops changing, then sample evenly. */
      const { targetId: helper } = await send("Target.createTarget", { url: "about:blank", background: true });
      const { sessionId: lab } = await send("Target.attachToTarget", { targetId: helper, flatten: true });
      const thumb = async (data) => (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression:
        `(async () => { // createImageBitmap works in a tab that is not being painted; img.decode() may never resolve
          const bytes = Uint8Array.from(atob("${data}"), (ch) => ch.charCodeAt(0));
          const i = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const c = new OffscreenCanvas(48, 30), g = c.getContext("2d"); g.drawImage(i, 0, 0, 48, 30);
          const d = g.getImageData(0, 0, 48, 30).data; return Array.from({ length: 1440 }, (_, k) => (d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2]) / 3); })()` }, lab)).result.value;
      const all = [await shot()];
      let previous = await thumb(all[0]), still = 0;
      const deadline = Date.now() + 180000;                  // a looping site must not walk forever
      for (let i = 0; i < frames * 5 && still < 4 && Date.now() < deadline; i++) {
        await wheel(height * 0.8);
        const data = await shot(), now = await thumb(data);
        const change = now.reduce((sum, v, k) => sum + Math.abs(v - previous[k]), 0) / now.length;
        previous = now;
        if (change < 2) still++;
        else { still = 0; all.push(data); }
      }
      if (still < 4) console.log(`note: the page never came to rest (a loop or constant motion); sampled the first ${all.length} steps`);
      const count = Math.min(frames, all.length);
      pictures = Array.from({ length: count }, (_, i) => all[Math.round((i * (all.length - 1)) / Math.max(1, count - 1))]);
      console.log(`virtual scroll: ${all.length} distinct steps, kept ${count}`);
      if (all.length < 3) console.log("WARNING: nothing moved. Open f00.png: an entry screen needs --click-text, a loader a longer --settle");
    } else {
      if (args.wheel === "auto") step = length / Math.max(1, frames - 1);
      for (let i = 0; i < frames; i++) {
        pictures.push(await shot());
        await wheel(step);
      }
    }
    for (let i = 0; i < pictures.length; i++) await save(join(args.out, `f${String(i).padStart(2, "0")}.png`), pictures[i]);
    console.log(`saved ${pictures.length} frames to ${args.out} (${width}x${height})`);
    if (args.sheet) {
      const cell = 480, cellHeight = Math.round((cell * height) / width), across = width < height ? 6 : 4;
      await call("Emulation.setScriptExecutionDisabled", { value: false });
      await call("Emulation.setDeviceMetricsOverride", { width: across * (cell + 6), height: Math.ceil(pictures.length / across) * (cellHeight + 6), deviceScaleFactor: 1, mobile: false });
      await call("Page.navigate", { url: "about:blank" });
      await evaluate(`document.body.style.cssText = "margin:0;background:#e0245e;display:grid;gap:6px;grid-template-columns:repeat(${across},${cell}px)";
        Promise.all(${JSON.stringify(pictures)}.map((d) => { const i = new Image(); i.width = ${cell}; i.src = "data:image/png;base64," + d; document.body.append(i); return i.decode(); })).then(() => true)`);
      await save(args.sheet, (await call("Page.captureScreenshot", { format: "png" })).data);
      await origin(args.sheet, pictures.length);
      console.log(`saved filmstrip ${args.sheet}`);
    }
  } else {
    let extra = {};
    if (args.full) {
      await tidy();
      const { cssContentSize } = await call("Page.getLayoutMetrics");
      extra = { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(16000, cssContentSize.height), scale: 1 } };
    }
    await save(args.out, await shot(extra));
    await origin(args.out, 1);
    console.log(`saved ${args.out} (${width}x${extra.clip?.height ?? height})`);
  }
  if (removed.size) console.log(`removed from the page: ${[...removed].join(", ")}`);
  ws.close();
} catch (error) {
  console.error(String(error.message ?? error));
  code = 1;
} finally {
  proc.kill();
  server?.close();
  await new Promise((r) => setTimeout(r, 300));
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
process.exit(code);
