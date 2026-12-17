#!/usr/bin/env node
// Screenshot a page (real GPU, headless Chrome) with no npm dependencies. Needs Node 22+.
//   node shoot.mjs --dir ./comps --page a.html --out a.png
//   node shoot.mjs --url http://localhost:3000 --out hero.png --width 390 --height 844
//   node shoot.mjs --url https://... --frames 16 --wheel 700 --out frames/   # the scroll journey
// --frames N scrolls with real wheel events (works with smooth/virtual scroll) and saves
// f00.png..; --wheel auto spreads the frames over the whole page; --sheet file.png also tiles
// them into one filmstrip; --click x,y first dismisses an "enter" screen.
// A page that renders asynchronously sets window.__ready = true when the frame is final;
// pass --wait-ready to wait for it. CHROME_PATH overrides browser discovery.
import { spawn } from "node:child_process";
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

const profile = await mkdtemp(join(tmpdir(), "shoot-"));
const flags = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "--mute-audio", "--enable-gpu", "--ignore-gpu-blocklist", "--no-first-run", "about:blank"];
if (process.platform === "darwin") flags.unshift("--use-angle=metal");
const proc = spawn(chrome, flags, { stdio: ["ignore", "ignore", "pipe"] });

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
    pending.set(id, { done, fail });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call("Page.enable"); await call("Runtime.enable"); await call("Log.enable");
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: Number(args.scale ?? 1), mobile: width < 600 });
  await call("Page.navigate", { url });

  const evaluate = async (expression) => (await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  const started = Date.now();
  const ready = args["wait-ready"] ? "window.__ready === true" : "document.readyState === 'complete'";
  while (!(await evaluate(ready))) {
    if (Date.now() - started > timeout) throw new Error(`timed out waiting for ${ready}\n${errors.join("\n")}`);
    await new Promise((r) => setTimeout(r, 200));
  }
  await evaluate("document.fonts.ready.then(() => true)");
  if (args.scroll) await evaluate(`window.scrollTo(0, ${Number(args.scroll)})`);
  await new Promise((r) => setTimeout(r, Number(args.settle ?? 1200)));
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const mouse = (type, extra) => call("Input.dispatchMouseEvent", { type, x: width / 2, y: height / 2, ...extra });
  if (args.click) {
    const [x, y] = String(args.click).split(",").map(Number);
    await mouse("mousePressed", { x, y, button: "left", clickCount: 1 });
    await mouse("mouseReleased", { x, y, button: "left", clickCount: 1 });
    await pause(2500);
  }
  const capture = async (file) => {
    const { data } = await call("Page.captureScreenshot", { format: "png" });
    await mkdir(dirname(resolve(file)), { recursive: true });
    await writeFile(file, Buffer.from(data, "base64"));
  };
  if (args.frames) {
    const frames = Number(args.frames);
    let step = Number(args.wheel ?? height * 0.8);
    if (args.wheel === "auto") {
      const length = await evaluate("document.documentElement.scrollHeight - innerHeight");
      step = length > height ? length / (frames - 1) : height;   // virtual scroll reports no length
    }
    for (let i = 0; i < frames; i++) {
      await capture(join(args.out, `f${String(i).padStart(2, "0")}.png`));
      for (let k = 0; k < 6; k++) { await mouse("mouseWheel", { deltaX: 0, deltaY: step / 6 }); await pause(60); }
      await pause(Number(args.gap ?? 900));
    }
    console.log(`saved ${frames} frames to ${args.out} (${width}x${height}, wheel ${Math.round(step)}px)`);
    if (args.sheet) {
      const cell = 480, cellHeight = Math.round((cell * height) / width), across = width < height ? 6 : 4;
      const images = [];
      for (let i = 0; i < frames; i++) images.push((await readFile(join(args.out, `f${String(i).padStart(2, "0")}.png`))).toString("base64"));
      await call("Emulation.setDeviceMetricsOverride", { width: across * (cell + 6), height: Math.ceil(frames / across) * (cellHeight + 6), deviceScaleFactor: 1, mobile: false });
      await call("Page.navigate", { url: "about:blank" });
      await evaluate(`document.body.style.cssText = "margin:0;background:#e0245e;display:grid;gap:6px;grid-template-columns:repeat(${across},${cell}px)";
        Promise.all(${JSON.stringify(images)}.map((d) => { const i = new Image(); i.width = ${cell}; i.src = "data:image/png;base64," + d; document.body.append(i); return i.decode(); })).then(() => true)`);
      await capture(args.sheet);
      console.log(`saved filmstrip ${args.sheet}`);
    }
  } else {
    await capture(args.out);
    console.log(`saved ${args.out} (${width}x${height})`);
  }
  if (errors.length) console.log(`page errors (${errors.length}):\n  ${errors.slice(0, 8).join("\n  ")}`);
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
