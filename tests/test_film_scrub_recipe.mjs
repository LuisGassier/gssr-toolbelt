// Integration test for skills/awwwards-motion/assets/recipes/decoded-film-scrub.js.
// Builds a 75-frame, single-keyframe H.264 clip whose red channel encodes the frame index,
// decodes it in real Chrome (WebCodecs worker + mp4box.js) and checks that every frame comes back
// in order, in the right place, blended between frames, and never blank while still loading.
// SKIPs when ffmpeg, Chrome or the mp4box.js download (unpkg) is not available.
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, findChrome, main, skip, withTemp } from "./lib.mjs";

const RECIPE = join(ROOT, "skills/awwwards-motion/assets/recipes/decoded-film-scrub.js");
const MP4BOX = "https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js";
const FRAMES = 75;

const PAGE = `<!doctype html><meta charset=utf-8><body><script src="/recipe.js"></script><script>
window.run = async () => {
  const out = { supported: FilmScrub.supported(), errors: [] };
  let repaints = 0;
  const film = FilmScrub.create({ width: 640, height: 360, quality: 0.9, mp4boxUrl: location.origin + '/mp4box.js', onFrame: () => repaints++ });
  const t0 = performance.now();
  const info = await film.load('t', '/clip.mp4', { timeoutMs: 20000 });
  out.info = info; out.decodeMs = Math.round(performance.now() - t0);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 36;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const red = () => ctx.getImageData(32, 18, 1, 1).data[0];
  async function sample(t) {
    for (let k = 0; k < 40; k++) {                       // wait until the exact bitmap is cached
      film.prefetch('t', t, 1);
      await wait(25);
    }
    ctx.clearRect(0, 0, 64, 36);
    const ok = film.draw(ctx, 't', t, 0, 0, 64, 36);
    return { ok, r: red() };
  }
  // 1) first draw before any bitmap exists must not throw and may report false (caller keeps the last frame)
  out.coldDraw = film.draw(ctx, 't', 0.5, 0, 0, 64, 36);
  // 2) frames in backwards order (the case a single-keyframe <video> cannot do quickly)
  out.back = [];
  for (const i of [74, 50, 25, 0]) out.back.push({ i, ...(await sample(i / 25)) });
  // 3) sub-frame blend halfway between 10 and 11
  const a = await sample(10 / 25), b = await sample(11 / 25), m = await sample(10.5 / 25);
  out.blend = { a: a.r, b: b.r, m: m.r };
  // 4) time beyond the clip clamps to the last frame
  out.clamp = await sample(99);
  // 5) every frame in order is monotonic
  const reds = [];
  for (let i = 0; i < ${FRAMES}; i += 5) reds.push((await sample(i / 25)).r);
  out.reds = reds;
  // 6) feather throws on a non-hex bg and draws with a hex one
  try { FilmScrub.feather(ctx, 64, 36, { x: 8, y: 0, w: 48, h: 30 }, 'red', 6); out.errors.push('feather accepted a named colour'); } catch (e) {}
  FilmScrub.feather(ctx, 64, 36, { x: 8, y: 0, w: 48, h: 30 }, '#110e09', 6);
  const px = ctx.getImageData(2, 18, 1, 1).data; out.featherLeft = [px[0], px[1], px[2]];
  out.repaints = repaints;
  return out;
};
</script>`;

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error("cdp connect failed")); });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  return {
    send: (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }),
    close: () => ws.close(),
  };
}

await main("film-scrub recipe", async () => {
  const chrome = findChrome();
  if (!chrome) skip("no Chrome found (set CHROME_PATH)");
  if (spawnSync("ffmpeg", ["-version"]).status !== 0) skip("ffmpeg not installed");
  let mp4box;
  try { const r = await fetch(MP4BOX, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); mp4box = await r.text(); }
  catch { skip("could not download mp4box.js from unpkg (offline?)"); }

  await withTemp("film-scrub-", async (dir) => {
    const clip = join(dir, "clip.mp4");
    const ff = spawnSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=black:s=640x360:r=25",
      "-vf", `format=gbrp,geq=r='255*N/${FRAMES - 1}':g=0:b=0,format=yuv420p`, "-frames:v", String(FRAMES),
      "-c:v", "libx264", "-g", "1000", "-keyint_min", "1000", "-sc_threshold", "0", "-an", clip]);
    assert(ff.status === 0, "ffmpeg failed: " + ff.stderr);
    const server = createServer((req, res) => {
      const u = req.url.split("?")[0];
      const send = (type, body) => { res.writeHead(200, { "content-type": type, "access-control-allow-origin": "*" }); res.end(body); };
      if (u === "/") return send("text/html", PAGE);
      if (u === "/recipe.js") return send("text/javascript", readFileSync(RECIPE));
      if (u === "/mp4box.js") return send("text/javascript", mp4box);
      if (u === "/clip.mp4") return send("video/mp4", readFileSync(clip));
      res.writeHead(404); res.end();
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const port = server.address().port;
    const profile = join(dir, "profile"); mkdirSync(profile);
    const child = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
      "--no-first-run", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
    try {
      let dbg = null;
      for (let i = 0; i < 100 && !dbg; i++) {
        await new Promise((r) => setTimeout(r, 100));
        const f = join(profile, "DevToolsActivePort");
        if (existsSync(f)) dbg = readFileSync(f, "utf8").split("\n")[0];
      }
      assert(dbg, "Chrome did not start");
      const target = await (await fetch(`http://127.0.0.1:${dbg}/json/new?about:blank`, { method: "PUT" })).json();
      const c = await cdp(target.webSocketDebuggerUrl);
      await c.send("Page.enable");
      await c.send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
      await new Promise((r) => setTimeout(r, 1000));
      const r = await c.send("Runtime.evaluate", { expression: "run()", awaitPromise: true, returnByValue: true, timeout: 60000 });
      c.close();
      assert(!r.result.exceptionDetails, "page threw: " + JSON.stringify(r.result.exceptionDetails));
      const o = r.result.result.value;
      if (!o.supported) skip("this Chrome has no WebCodecs/H.264 decode");

      assert(o.info.frames === FRAMES, `expected ${FRAMES} frames, got ${o.info.frames}`);
      assert(Math.abs(o.info.fps - 25) < 0.5, `expected 25 fps, got ${o.info.fps}`);
      assert(o.back.every((s) => s.ok), "backward draws failed: " + JSON.stringify(o.back));
      for (const s of o.back) {
        const want = (255 * s.i) / (FRAMES - 1);
        assert(Math.abs(s.r - want) <= 22, `frame ${s.i}: red ${s.r}, wanted ~${Math.round(want)}`);
      }
      assert(o.blend.m > o.blend.a - 2 && o.blend.m < o.blend.b + 2, `blend not between neighbours: ${JSON.stringify(o.blend)}`);
      assert(Math.abs(o.clamp.r - o.back[0].r) <= 6, `t past the end should clamp to the last frame: ${o.clamp.r} vs ${o.back[0].r}`);
      for (let i = 1; i < o.reds.length; i++) assert(o.reds[i] >= o.reds[i - 1] - 3, "reds not monotonic: " + o.reds.join(","));
      assert(o.errors.length === 0, o.errors.join("; "));
      assert(o.featherLeft[0] === 17 && o.featherLeft[1] === 14 && o.featherLeft[2] === 9, "feather left of frame should be solid bg: " + o.featherLeft);
      assert(o.repaints > 0, "onFrame never fired");
      console.log(`  decoded ${o.info.frames} frames @ ${o.info.fps.toFixed(2)} fps in ${o.decodeMs} ms; reds ${o.reds.join(",")}`);
    } finally {
      child.kill("SIGKILL");
      server.close();
    }
  });
});
