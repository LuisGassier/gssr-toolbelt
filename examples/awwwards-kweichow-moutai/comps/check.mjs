#!/usr/bin/env node
// Tiny CDP evaluator for local QA: node comps/check.mjs "<url>" "<js expression>" [width height waitMs]
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, expr, w = "1440", h = "900", wait = "2500", shot = ""] = process.argv.slice(2);
const width = Number(w), height = Number(h);
const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].find((p) => p && existsSync(p));
if (!chrome) { console.error("Chrome not found"); process.exit(2); }
const profile = await mkdtemp(join(tmpdir(), "check-"));
const flags = ["--use-angle=metal", "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--enable-gpu", "--ignore-gpu-blocklist", "--no-first-run", "about:blank"];
const proc = spawn(chrome, flags, { stdio: ["ignore", "ignore", "pipe"] });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let code = 0;
try {
  const endpoint = await new Promise((done, fail) => {
    let log = "";
    const timer = setTimeout(() => fail(new Error("Chrome did not start")), 30000);
    proc.stderr.on("data", (c) => { log += c; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); done(m[1]); } });
  });
  const ws = new WebSocket(endpoint);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = () => fail(new Error("socket failed")); });
  let seq = 0; const pending = new Map(); const logs = [];
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) { const { done, fail } = pending.get(msg.id); pending.delete(msg.id); msg.error ? fail(new Error(msg.error.message)) : done(msg.result); }
    else if (msg.method === "Runtime.consoleAPICalled") logs.push(msg.params.type + ": " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
    else if (msg.method === "Runtime.exceptionThrown") logs.push("EXCEPTION: " + (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
    else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") logs.push("LOG: " + msg.params.entry.text + " " + (msg.params.entry.url ?? ""));
  };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
    const id = ++seq; const timer = setTimeout(() => { pending.delete(id); fail(new Error(method + " timeout")); }, 60000);
    pending.set(id, { done: (r) => { clearTimeout(timer); done(r); }, fail: (e) => { clearTimeout(timer); fail(e); } });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (m, p) => send(m, p, sessionId);
  await call("Page.enable"); await call("Runtime.enable"); await call("Log.enable");
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await call("Page.navigate", { url });
  const started = Date.now();
  while (Date.now() - started < 45000) {
    const r = await call("Runtime.evaluate", { expression: "window.__ready === true", returnByValue: true });
    if (r.result.value) break;
    await pause(250);
  }
  await pause(Number(wait));
  const r = await call("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  console.log(typeof r.result.value === "string" ? r.result.value : JSON.stringify(r.result.value, null, 2));
  if (shot) { const snap = await call("Page.captureScreenshot", { format: "png" }); await mkdir(dirname(shot), { recursive: true }); await writeFile(shot, Buffer.from(snap.data, "base64")); console.log("saved " + shot); }
  if (logs.length) console.log("--- logs ---\n" + logs.join("\n"));
} catch (e) { console.error(e); code = 1; }
finally { proc.kill(); await pause(250); await rm(profile, { recursive: true, force: true }).catch(() => {}); }
process.exit(code);
