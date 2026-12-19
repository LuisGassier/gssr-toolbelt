#!/usr/bin/env node
// Teardown: measure a live page the way a person would take it apart with DevTools, and write it
// down as data. No dependencies, Node 22+, real headless Chrome (CHROME_PATH overrides discovery).
//
//   node teardown.mjs --url https://example.com                 # -> .awwwards/refs/<host>/
//   node teardown.mjs --dir ./dist --page index.html             # your own build, served locally
//   node teardown.mjs --url … --out refs/site --widths 1440,768,390 --hover 8 --no-strip
//
// Getting past what stands in front of a site (same meaning as in shoot.mjs, forwarded to its strip):
//   --click-text "Enter,Yes"   press entry/age buttons by their label, in order (waits up to --click-timeout 25000 ms for each to appear)      --click x,y;x,y
//   --wait-for ".app"          wait until a selector is visible; "!.loader" waits until it is gone
//   --remove ".popup,#chat"    delete these elements before measuring (consent walls go by default)
//   --do '[{"click":[720,470]},{"drag":[700,480,700,700]},{"hold":[720,470],"ms":1500},{"wait":3000}]'
//                              gestures that open a site: "pop the top", hold to enter, drag (click/hover by [x,y] or
//                              selector, drag, hold, move, key, scroll, wait). Look at hero-*.png first to see what it asks.
//                              also strokes with the button held ({"circle":[cx,cy,r],"turns":1.04,"ms":1500}, {"path":[[x,y],...]})
//                              and text ({"type":"Luis","into":"input"} then {"key":"Enter"}) for draw-a-zero and nickname gates.
//                              A captcha / bot wall is detected and reported (the strip is skipped), never solved.
//   --settle 8000              ms to wait after load (loaders)      --keep-banners   do not remove consent walls
//   --no-probes                do not install the in-page recorders (listeners, rAF, canvas contexts) if a site breaks with them
//
// --explore [N]  press the most likely next control up to N times (default 8) and keep a frame of every state that changes
//                (explore/NN-*.png and a table in teardown.md): quizzes, configurators, onboarding, apps. It only clicks:
//                it never types, never submits a form, never leaves the origin and skips delete / pay / log-out controls.
//                It lists the form fields it saw. A real form still needs --do with "type".
// --deep adds the slow passes (about a minute more): the scroll sampled step by step (pins, scrub,
// transforms, scrubbed video, canvas that responds, virtual scroll, files fetched while scrolling),
// a cursor catalogue (crops with the pointer over each kind of target, follower lag), the footer, the
// open mobile menu, and a 390px scroll strip.
//
// It writes, in --out:
//   teardown.json   everything measured (read the parts you need)
//   teardown.md     a draft of the library card (references/library/_template.md): measured
//                   facts filled in, the things only a person can see left as "—"
//   hero-<w>.png    first viewport per width · nojs.png · hover/<n>-before|after.png
//   strip.png       the scroll as a filmstrip (via awwwards-3d/scripts/shoot.mjs, so `gate.py study`
//                   accepts it); skip with --no-strip
//
// What it measures: type as used (grouped by style, with contrast), colours by weight, CSS custom
// properties, radii/shadows/spacing, fonts, layout (sticky/fixed, containers, breakpoints), scroll
// kind, hover states (computed-style diff + before/after crops), cursor (native/custom, proven by
// moving the pointer), motion (durations, easings, keyframes, rAF rate, WAAPI, event listeners),
// libraries (globals + bundle signatures), canvases/WebGL, media, network weight, LCP/CLS, no-JS,
// reduced-motion, 390px, accessibility basics.
//
// It copies no source, assets or copy: strings are cut to 80 characters and nothing is downloaded
// besides what a visit loads. Use it to learn *how* something works, never to clone it.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, extname, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i].replace(/^--/, "");
  const next = process.argv[i + 1];
  args[key] = next === undefined || next.startsWith("--") ? true : process.argv[++i];
}
if (!args.url && !args.dir) {
  console.error("usage: teardown.mjs (--url U | --dir D [--page P]) [--out DIR] [--widths 1440,390] [--hover 6] [--settle 2500] [--no-strip] [--keep-banners] [--click-text A,B] [--click x,y] [--wait-for SEL] [--remove SEL] [--deep]");
  console.error("HINT: pass --url https://… or --dir <build dir> [--page index.html]");
  process.exit(2);
}
const widths = String(args.widths ?? "1440,390").split(",").map(Number).filter(Boolean);
const heightFor = (w) => (w < 600 ? 844 : w < 1100 ? 1024 : 900);
const timeout = Number(args.timeout ?? 90000);
const settle = Number(args.settle ?? 2500);
const hoverMax = Number(args.hover ?? 6);

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));
if (!chrome) { console.error("Chrome not found; set CHROME_PATH\nHINT: set CHROME_PATH to a Chrome/Chromium binary or install Google Chrome"); process.exit(2); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".hdr": "application/octet-stream", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json" };
let server, url = args.url;
if (args.dir) {
  const root = resolve(args.dir);
  server = createServer(async (req, res) => {
    const file = resolve(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    let body; try { body = await readFile(file); } catch { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  url = `http://127.0.0.1:${server.address().port}/${args.page ?? "index.html"}`;
}
const host = (() => {
  try { return new URL(url).hostname.replace(/^www\./, "") || "local"; }
  catch {
    console.error(`invalid --url: ${url}`);
    console.error("HINT: pass a full URL like https://example.com, or use --dir <build dir>");
    process.exit(1);
  }
})();
const out = resolve(typeof args.out === "string" ? args.out : join(".awwwards", "refs", host.replace(/[^a-z0-9.-]/gi, "-")));
await mkdir(join(out, "hover"), { recursive: true });
await mkdir(join(out, "keyboard"), { recursive: true });

/* ------------------------------------------------------------------ in the page */

/* Installed before any page script runs: it records what the page does, not what it says. */
function installProbes() {
  const td = (window.__td = { listeners: {}, ctx: [], matchMedia: [], rafCalls: 0, waapi: 0, audio: 0, lcp: null, cls: 0, longTasks: 0, longest: 0 });
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    if (["wheel", "scroll", "pointermove", "mousemove", "touchmove", "pointerdown", "mousedown", "keydown", "deviceorientation", "resize", "visibilitychange", "mouseenter", "mouseleave", "pointerenter"].includes(type)) td.listeners[type] = (td.listeners[type] || 0) + 1;
    return add.call(this, type, ...rest);
  };
  const raf = window.requestAnimationFrame;
  window.requestAnimationFrame = function (cb) { td.rafCalls++; return raf.call(window, cb); };
  const ctx = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) { td.ctx.push(String(type)); return ctx.call(this, type, ...rest); };
  const mm = window.matchMedia;
  window.matchMedia = function (q) { if (td.matchMedia.length < 30 && !td.matchMedia.includes(q)) td.matchMedia.push(q); return mm.call(window, q); };
  const anim = Element.prototype.animate;
  if (anim) Element.prototype.animate = function (...a) { td.waapi++; return anim.apply(this, a); };
  for (const name of ["AudioContext", "webkitAudioContext"]) if (window[name]) { const Orig = window[name]; window[name] = class extends Orig { constructor(...a) { super(...a); td.audio++; } }; }
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) td.lcp = { at: Math.round(e.startTime), tag: e.element ? e.element.tagName.toLowerCase() : null, url: e.url || null, size: e.size }; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) td.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { td.longTasks++; td.longest = Math.max(td.longest, Math.round(e.duration)); } }).observe({ type: "longtask", buffered: true });
  } catch { /* an observer type may not exist */ }
}

/* Things that behave like pop-ups: a dialog, anything with a close control, or a small box docked to an edge
   (chat bubbles, toasts). Fixed text that is simply part of a pinned layout is not one. */
function findOverlays(vw, vh) {
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e);
    if (s.position !== "fixed" || s.visibility === "hidden" || s.display === "none" || parseFloat(s.opacity) < 0.05) continue;
    const r = e.getBoundingClientRect(), area = (r.width * r.height) / (vw * vh), text = (e.innerText || "").trim();
    if (area < 0.015 || r.width < 120 || r.height < 40) continue;
    if (e.querySelector("canvas") || e.tagName === "CANVAS" || e.matches("header, nav") || e.closest("header, nav")) continue;
    if (r.top <= 4 && r.height < vh * 0.2 && r.width > vw * 0.9) continue; // the header bar
    if (text.length < 8 && !e.querySelector("iframe")) continue;
    if (out.some((o) => o.contains(e))) continue;
    const dialog = e.matches("dialog, [role=dialog], [aria-modal=true]") || !!e.querySelector("[role=dialog], dialog");
    const close = [...e.querySelectorAll("button, [role=button], a, [aria-label], [title]")].some((c) => /^(×|✕|✖|x|close|dismiss|no thanks|not now|got it|accept all|accept|reject all)$/i.test((c.innerText || "").trim()) || /\b(close|dismiss)\b/i.test((c.getAttribute("aria-label") || "") + " " + (c.getAttribute("title") || "")));
    const docked = r.top > 4 && area < 0.3 && (r.bottom >= vh - 48 || r.left <= 48 || r.right >= vw - 48);
    const covers = area >= 0.35 && s.pointerEvents !== "none";   // a modal need not have a close button or a dialog role
    const reason = dialog ? "dialog" : close ? "close control" : docked ? "docked to an edge" : covers ? "fixed layer over the page: a modal, or the app shell itself (check the strip)" : null;
    if (!reason) continue;
    e.__tdReason = reason;
    out.push(e);
  }
  return out.slice(0, 8);
}
/* --explore: what a visitor could press next on the screen as it is now. Reads only; nothing is clicked here. */
function exploreInPage(seen) {
  const vw = innerWidth, vh = innerHeight, norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
  const BAD = /log ?out|sign ?out|delete|remove|buy|purchase|\bpay\b|checkout|subscribe|donate|unsubscribe|cerrar sesi|eliminar|comprar|pagar|suscri|download|descargar|app store|google play|cookie|privacy|terms/i;
  const LANG = /^(it|en|es|fr|de|pt|nl|ca|ru|ja|zh|ko)$|language|idioma|lingua|langue|sprache/i;
  const GOOD = /^(start|play|begin|enter|next|continue|go|let'?s|ok|yes|accept|got it|skip|empez|comenz|siguiente|jugar|continuar|entrar|open|try|explore|see)/i;
  /* a custom image cursor is still a "this is pressable" signal: url(…pointer.png), or any cursor different from the parent's */
  const NEUTRAL = /^(auto|default|text|none|move|not-allowed|wait|progress|grab|grabbing|crosshair|inherit|initial)$/;
  const pressable = (e) => { const c = getComputedStyle(e).cursor, p = e.parentElement ? getComputedStyle(e.parentElement).cursor : ""; return c === "pointer" || (/url\(/.test(c) && /pointer|hand|click/i.test(c)) || (c !== p && !NEUTRAL.test(c) && !/^url\(.*(default|arrow)/i.test(c)); };
  const nodes = new Set(document.querySelectorAll('button,[role=button],[role=tab],[role=menuitem],a[href],summary,label,input[type=radio],input[type=checkbox],[onclick],[tabindex="0"]'));
  let n = 0;
  for (const e of document.querySelectorAll("body *")) { if (++n > 4000) break; if (e.children.length <= 4 && pressable(e) && !(e.parentElement && pressable(e.parentElement))) nodes.add(e); }
  const out = [], forms = [], submits = [];
  for (const e of nodes) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 24 || r.height < 16 || s.display === "none" || s.visibility === "hidden" || e.disabled) continue;
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    if (cx < 0 || cy < 0 || cx > vw || cy > vh) continue;
    const top = document.elementFromPoint(cx, cy);
    if (!top || !(e === top || e.contains(top) || top.contains(e))) continue;
    const label = norm(e.innerText) || norm(e.getAttribute("aria-label")) || norm(e.getAttribute("title")) || norm(e.querySelector("img")?.alt) || "";
    if (e.matches('button[type=submit],input[type=submit]') || (e.tagName === "BUTTON" && e.closest("form") && !e.getAttribute("type"))) { submits.push(label.slice(0, 40)); continue; }
    if (e.tagName === "A") { try { const u = new URL(e.href, location.href); if (u.origin !== location.origin || /^(mailto|tel|javascript)/i.test(e.getAttribute("href") || "") || e.target === "_blank" || e.hasAttribute("download")) continue; } catch { continue; } }
    if (BAD.test(label) || LANG.test(label)) continue;
    const consent = !!e.closest('[class*="cookie" i],[id*="cookie" i],[class*="consent" i],[id*="consent" i],[class*="cmp" i],[id*="cmp" i]');
    let score = consent ? 100 : 0, why = consent ? ["consent banner (silent)"] : [];
    if (GOOD.test(label)) { score += 5; why.push("next-step wording"); }
    if (/^(button|summary)$/i.test(e.tagName) || e.getAttribute("role") === "button") { score += 2; why.push("button"); }
    if (pressable(e)) score += 1;
    const frac = (r.width * r.height) / (vw * vh); if (frac > 0.004 && frac < 0.35) score += 1;
    if (Math.abs(cx - vw / 2) < vw * 0.2 && Math.abs(cy - vh / 2) < vh * 0.3) { score += 1; why.push("central"); }
    if (e.closest("header, nav, footer")) { score -= 2; why.push("site chrome"); }
    if (!label) { score -= 1; why.push("no label"); }
    const sig = `${e.tagName}|${label.slice(0, 30)}|${Math.round(cx / 24)}|${Math.round(cy / 24)}`;
    if (seen.includes(sig)) continue;
    out.push({ label: label.slice(0, 50) || `(unlabelled ${e.tagName.toLowerCase()})`, x: Math.round(cx), y: Math.round(cy), tag: e.tagName.toLowerCase(), score, why: why.join(", "), sig, silent: consent });
  }
  for (const i of document.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=submit]):not([type=hidden]),textarea,select')) {
    const r = i.getBoundingClientRect(); if (r.width < 20 || r.height < 10 || getComputedStyle(i).visibility === "hidden") continue;
    forms.push(norm(i.getAttribute("aria-label") || i.getAttribute("placeholder") || i.name || i.type || i.tagName).slice(0, 40));
  }
  return { candidates: out.sort((a, b) => b.score - a.score).slice(0, 10), forms: [...new Set(forms)].slice(0, 12), submits: [...new Set(submits)].slice(0, 6) };
}
function overlaysReport() {
  const cut = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
  return findOverlays(innerWidth, innerHeight).map((e) => ({ sel: e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""), label: cut(e.innerText, 60), reason: e.__tdReason }));
}

/* Runs inside the page after it settled: reads computed styles and the DOM, returns plain data. */
function collectInPage(opts) {
  const vw = innerWidth, vh = innerHeight;
  const cut = (s, n = 80) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const hex = (c) => (c ? "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("") + (c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, "0") : "") : null);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const style = (e) => getComputedStyle(e);
  const rect = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const shown = (e) => { const r = e.getBoundingClientRect(); const s = style(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0.02; };
  const short = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  /* roll-on-hover buttons print their label twice ("Store STORE"): keep one */
  const label = (e) => { const t = cut(e.innerText || e.getAttribute("aria-label") || e.getAttribute("title") || e.querySelector("img[alt]")?.alt || "", 60); const m = /^(.{2,}?)\s+\1$/i.exec(t); return m ? m[1] : t; };
  const bgOf = (e) => {
    for (let n = e; n; n = n.parentElement) {
      const s = style(n);
      if (s.backgroundImage !== "none") return { unknown: true };
      const c = parse(s.backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1, assumed: true };
  };
  const bump = (map, key, by = 1) => { if (key != null && key !== "") map.set(key, (map.get(key) || 0) + by); };
  const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

  /* consent walls and award badges are not part of a site's design */
  const removed = [];
  if (opts.remove) for (const e of document.querySelectorAll(opts.remove)) { removed.push(short(e)); e.remove(); }
  if (opts.clean) {
    for (const e of document.querySelectorAll('a[href*="awwwards.com"], #onetrust-consent-sdk, #CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay, #usercentrics-root, #didomi-host, #cookiescript_injected, .cc-window, .cky-consent-container')) { removed.push(short(e)); e.remove(); }
    for (const e of document.querySelectorAll("body *")) {
      if (!e.isConnected) continue;
      const p = style(e).position;
      if (p !== "fixed" && p !== "sticky" && e.tagName !== "DIALOG") continue;
      const t = (e.innerText || "").slice(0, 1200);
      if (t.length < 1200 && /cookie/i.test(t) && /accept|reject|allow|consent|preferenc|privacy|aceptar|rechazar|permitir|privacidad|akzeptieren|accetta/i.test(t)) { removed.push(short(e)); e.remove(); }
    }
  }

  const all = [...document.querySelectorAll("body *")].filter((e) => !e.closest("svg") || e.tagName === "svg").slice(0, 7000);
  const sigs = new Map(), textColors = new Map(), bgColors = new Map(), borderColors = new Map(), radii = new Map(), shadows = new Map(), cursors = new Map();
  const gaps = new Map(), sectionPads = new Map(), transitions = new Map(), animations = new Map(), blends = new Map(), filters = new Map();
  const fixed = [], interactive = [];
  let maxContainer = 0;
  for (const e of all) {
    if (!shown(e)) continue;
    const s = style(e), r = e.getBoundingClientRect();
    const area = Math.min(r.width, vw) * Math.min(r.height, vh * 4);
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim();
    if (own.length > 1) {
      const key = [s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), s.fontSize, s.fontWeight, s.letterSpacing, s.lineHeight, s.textTransform, s.fontStyle].join("|");
      const g = sigs.get(key) || { family: s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), size: s.fontSize, weight: s.fontWeight, tracking: s.letterSpacing, leading: s.lineHeight, transform: s.textTransform, italic: s.fontStyle, count: 0, chars: 0, tags: new Map(), sample: cut(own, 60), el: e };
      g.count++; g.chars += own.length; bump(g.tags, e.tagName.toLowerCase());
      if (parseFloat(s.fontSize) > parseFloat(g.size) * 1.0001) g.sample = cut(own, 60);
      sigs.set(key, g);
      bump(textColors, hex(parse(s.color)), own.length);
    }
    const bg = parse(s.backgroundColor);
    if (bg && bg.a > 0.5 && area > 4000) bump(bgColors, hex(bg), area);
    if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none") bump(borderColors, hex(parse(s.borderTopColor)));
    if (s.borderTopLeftRadius !== "0px" && area > 900) bump(radii, s.borderTopLeftRadius);
    if (s.boxShadow !== "none") bump(shadows, cut(s.boxShadow, 90));
    bump(cursors, s.cursor);
    if ((s.display === "flex" || s.display === "grid") && s.gap !== "normal" && s.gap !== "0px") bump(gaps, s.gap);
    if (["SECTION", "HEADER", "FOOTER", "MAIN", "ARTICLE"].includes(e.tagName) && r.height > vh * 0.3) bump(sectionPads, s.paddingTop + " / " + s.paddingBottom);
    if (s.transitionDuration !== "0s" && s.transitionProperty !== "none") bump(transitions, s.transitionProperty.split(",").slice(0, 3).join(",") + " " + s.transitionDuration.split(",")[0] + " " + s.transitionTimingFunction.split(/,(?![^(]*\))/)[0].trim());
    if (s.animationName !== "none") bump(animations, s.animationName.split(",")[0] + " " + s.animationDuration.split(",")[0] + " " + s.animationTimingFunction.split(/,(?![^(]*\))/)[0].trim() + (s.animationIterationCount === "infinite" ? " ∞" : ""));
    if (s.mixBlendMode !== "normal") bump(blends, s.mixBlendMode);
    if (s.backdropFilter !== "none" && s.backdropFilter) bump(filters, "backdrop " + cut(s.backdropFilter, 40));
    if (s.filter !== "none") bump(filters, cut(s.filter, 40));
    if (s.position === "fixed" || s.position === "sticky") fixed.push({ sel: short(e), position: s.position, rect: { ...rect(e), y: Math.round(r.y) }, z: s.zIndex, label: label(e) });
    if (r.width < vw && r.width > maxContainer && r.width > vw * 0.4 && s.marginLeft === s.marginRight && s.marginLeft !== "0px") maxContainer = Math.round(r.width);
    if (e.matches("a[href], button, [role=button], [role=tab], [role=menuitem], summary, input, select, textarea, [tabindex]:not([tabindex='-1'])")) interactive.push(e);
  }

  /* actions: filled, outlined or button-named, short label, not inside a pop-up */
  const overlayEls = findOverlays(vw, vh);
  const inOverlay = (e) => !!e.closest("dialog, [role=dialog], [aria-modal=true]") || overlayEls.some((o) => o.contains(e));
  const ctaScore = (e) => {
    const s = style(e), r = e.getBoundingClientRect(), bg = parse(s.backgroundColor), txt = label(e);
    if (!txt || txt.length > 32 || r.width * r.height < 1500) return 0;
    return (bg && bg.a > 0.5 ? 3 : 0) + (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none" ? 2 : 0) + (/btn|button|cta|action|primary/i.test(String(e.className)) || e.getAttribute("role") === "button" ? 2 : 0) + (e.tagName === "BUTTON" ? 1 : 0) + (r.top < vh * 1.5 ? 1 : 0);
  };
  const actions = interactive.filter((e) => ["A", "BUTTON"].includes(e.tagName) && shown(e) && !inOverlay(e) && ctaScore(e) >= 3).sort((a, b) => ctaScore(b) - ctaScore(a) || b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height);

  /* hover candidates: navigation, the loudest actions, cards that look clickable, an image link */
  const pick = [];
  const add = (e, kind) => { if (e && e.getBoundingClientRect().height <= vh * 0.5 && !pick.some((p) => p.e === e || p.e.contains(e) || e.contains(p.e))) pick.push({ e, kind }); };
  [...document.querySelectorAll("header a, nav a")].filter(shown).slice(0, 2).forEach((e) => add(e, "nav"));
  actions.slice(0, 2).forEach((e) => add(e, "action"));
  all.filter((e) => shown(e) && style(e).cursor === "pointer" && !["A", "BUTTON"].includes(e.tagName) && e.getBoundingClientRect().width * e.getBoundingClientRect().height > 20000).slice(0, 2).forEach((e) => add(e, "card"));
  interactive.filter((e) => e.tagName === "A" && e.querySelector("img, canvas, video") && shown(e)).slice(0, 1).forEach((e) => add(e, "media link"));
  interactive.filter((e) => e.tagName === "A" && shown(e) && !e.closest("header, nav")).slice(0, 1).forEach((e) => add(e, "body link"));
  const hoverCandidates = pick.slice(0, opts.hover).map((p, i) => { p.e.setAttribute("data-td", String(i)); const r = p.e.getBoundingClientRect(); return { id: i, kind: p.kind, sel: short(p.e), label: label(p.e), box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, inView: r.top >= 0 && r.bottom <= vh }; });

  /* anything that could be a custom cursor: small, fixed or absolute, ignores the pointer */
  const cursorCandidates = all.filter((e) => { const s = style(e), r = e.getBoundingClientRect(); return (s.position === "fixed" || s.position === "absolute") && r.width <= 220 && r.height <= 220 && (s.pointerEvents === "none" || /cursor|follow|mouse|dot|ring|pointer/i.test(String(e.className) + e.id)); }).slice(0, 6)
    .map((e, i) => { e.setAttribute("data-td-cursor", String(i)); return { id: i, sel: short(e) }; });

  const sigList = [...sigs.values()].map((g) => {
    const fg = parse(style(g.el).color), bg = bgOf(g.el);
    return { family: g.family, size: g.size, weight: g.weight, tracking: g.tracking, leading: g.leading, transform: g.transform, italic: g.italic, count: g.count, chars: g.chars, tags: top(g.tags, 3).map((t) => t[0]), sample: g.sample,
      contrast: bg.unknown ? "image/gradient behind" : fg ? ratio(fg, bg) + (bg.assumed ? " (assumed white)" : "") : null };
  });
  const bySize = [...sigList].sort((a, b) => parseFloat(b.size) - parseFloat(a.size));
  const byVolume = [...sigList].sort((a, b) => b.chars - a.chars);

  const headings = [...document.querySelectorAll("h1, h2, h3")].filter(shown).slice(0, 24).map((h) => ({ level: h.tagName.toLowerCase(), text: cut(h.innerText, 80) }));
  const navLabels = [...document.querySelectorAll("header a, nav a, header button")].filter(shown).map((e) => label(e)).filter(Boolean).slice(0, 14);
  const ctas = [...new Set(actions.map((e) => label(e)))].slice(0, 6);
  const sections = [...document.querySelectorAll("main > *, body > section, section")].filter(shown);
  const canvases = [...document.querySelectorAll("canvas")].filter(shown).map((c) => ({ w: c.width, h: c.height, css: rect(c), position: style(c).position, sel: short(c) })).slice(0, 6);
  const videos = [...document.querySelectorAll("video")].map((v) => ({ autoplay: v.autoplay, loop: v.loop, muted: v.muted, playsInline: v.playsInline, w: v.videoWidth, h: v.videoHeight, src: cut(v.currentSrc || v.src, 80) })).slice(0, 6);
  const imgs = [...document.images];
  const menuBtn = [...document.querySelectorAll("button, [role=button], a")].find((e) => shown(e) && /menu|burger|hamburger|nav-toggle|toggle/i.test((e.getAttribute("aria-label") || "") + String(e.className) + e.id));
  const g = (name) => window[name];
  const libsGlobal = Object.entries({
    GSAP: g("gsap")?.version && "gsap " + g("gsap").version, ScrollTrigger: g("ScrollTrigger") && "ScrollTrigger", Lenis: (g("Lenis") || document.documentElement.classList.contains("lenis")) && "Lenis",
    LocomotiveScroll: g("LocomotiveScroll") && "LocomotiveScroll", Three: g("THREE")?.REVISION && "three r" + g("THREE").REVISION, PIXI: g("PIXI") && "PixiJS", Barba: g("barba") && "Barba",
    Swiper: g("Swiper") && "Swiper", Lottie: (g("lottie") || g("bodymovin")) && "Lottie", Splitting: g("Splitting") && "Splitting", Matter: g("Matter") && "Matter.js", p5: g("p5") && "p5.js",
    jQuery: g("jQuery")?.fn?.jquery && "jQuery " + g("jQuery").fn.jquery, Next: g("__NEXT_DATA__") && "Next.js", Nuxt: (g("__NUXT__") || g("$nuxt")) && "Nuxt", Webflow: g("Webflow") && "Webflow",
    Framer: (document.querySelector("[data-framer-name], [data-framer-component-type]") || g("__framer_importFromPackage")) && "Framer", Shopify: g("Shopify") && "Shopify", Astro: document.querySelector("astro-island") && "Astro", Svelte: document.querySelector("[class*=svelte-]") && "Svelte",
    React: (document.querySelector("[data-reactroot]") || Object.keys(document.body.firstElementChild || {}).some((k) => k.startsWith("__reactContainer") || k.startsWith("__reactFiber"))) && "React",
  }).filter(([, v]) => v).map(([, v]) => v);
  const gsapInfo = g("gsap") ? { tweens: (() => { try { return g("gsap").globalTimeline.getChildren(true, true, false).length; } catch { return null; } })() } : null;

  return {
    page: { title: cut(document.title), lang: document.documentElement.lang || null, description: cut(document.querySelector("meta[name=description]")?.content, 140), themeColor: document.querySelector("meta[name=theme-color]")?.content || null, generator: document.querySelector("meta[name=generator]")?.content || null, viewport: document.querySelector("meta[name=viewport]")?.content || null },
    viewport: { w: vw, h: vh }, removed,
    scroll: { height: document.documentElement.scrollHeight, viewports: +(document.documentElement.scrollHeight / vh).toFixed(1), htmlClasses: cut(document.documentElement.className, 120), bodyOverflow: style(document.body).overflow, htmlOverflow: style(document.documentElement).overflow, snap: style(document.documentElement).scrollSnapType, behavior: style(document.documentElement).scrollBehavior, overflowX: document.documentElement.scrollWidth > vw + 1 },
    type: { byVolume: byVolume.slice(0, 10), largest: bySize.slice(0, 5), families: [...new Set(sigList.map((s) => s.family))].slice(0, 8), distinctSizes: [...new Set(sigList.map((s) => s.size))].sort((a, b) => parseFloat(b) - parseFloat(a)).slice(0, 14) },
    colors: { text: top(textColors, 8), backgrounds: top(bgColors, 8), borders: top(borderColors, 5), bodyBg: hex(parse(style(document.body).backgroundColor)) || hex(parse(style(document.documentElement).backgroundColor)) },
    shape: { radii: top(radii, 6), shadows: top(shadows, 5), gaps: top(gaps, 6), sectionPadding: top(sectionPads, 5), maxContainer, blends: top(blends, 3), filters: top(filters, 4) },
    layout: { sections: sections.length, fixed: fixed.slice(0, 12), landmarks: { header: !!document.querySelector("header"), nav: !!document.querySelector("nav"), main: !!document.querySelector("main"), footer: !!document.querySelector("footer") } },
    content: { headings, navLabels, ctas, h1Count: document.querySelectorAll("h1").length },
    interaction: { cursors: top(cursors, 6), interactiveCount: interactive.length, menuButton: menuBtn ? { sel: short(menuBtn), label: label(menuBtn) } : null, hoverCandidates, cursorCandidates },
    motion: { transitions: top(transitions, 8), animations: top(animations, 8), runningAnimations: document.getAnimations().length, gsap: gsapInfo },
    media: { canvases, videos, images: { count: imgs.length, lazy: imgs.filter((i) => i.loading === "lazy").length, noAlt: imgs.filter((i) => !i.hasAttribute("alt")).length, formats: top(new Map(imgs.map((i) => [(i.currentSrc || i.src).split("?")[0].split(".").pop().slice(0, 5), 1])), 6).map((x) => x[0]) }, iframes: document.querySelectorAll("iframe").length, svgInline: document.querySelectorAll("svg").length },
    fonts: [...document.fonts].filter((f) => f.status === "loaded").map((f) => ({ family: f.family.replace(/["']/g, ""), weight: f.weight, style: f.style })).slice(0, 16),
    menuTagged: (menuBtn && (menuBtn.setAttribute("data-td-menu", "1"), true)) || false,
    libs: libsGlobal, overlays: overlayEls.map((e) => ({ sel: short(e), label: cut(e.innerText, 60), reason: e.__tdReason })),
    domLibs: [[".lenis, html.lenis", "Lenis"], ["[data-scroll-container], .locomotive-scroll, html.has-scroll-smooth", "Locomotive Scroll"], ["[data-barba]", "Barba.js"], [".swiper, .swiper-wrapper", "Swiper"], ["[data-splitting], .splitting", "Splitting"],
      ["astro-island", "Astro"], ["html[data-wf-page], [data-w-id]", "Webflow"], ["spline-viewer", "Spline"], ["lottie-player, dotlottie-player", "Lottie"], ["model-viewer", "model-viewer"]].filter(([q]) => document.querySelector(q)).map(([, n]) => n),
    a11y: { h1: document.querySelectorAll("h1").length, imgsWithoutAlt: imgs.filter((i) => !i.hasAttribute("alt")).length, buttonsWithoutName: [...document.querySelectorAll("button")].filter((b) => !(b.innerText || b.getAttribute("aria-label") || b.getAttribute("title") || "").trim()).length, linksWithoutName: [...document.querySelectorAll("a[href]")].filter((a) => !(a.innerText || a.getAttribute("aria-label") || a.getAttribute("title") || a.querySelector("img[alt]")?.alt || "").trim()).length, skipLink: !!document.querySelector("a[href^='#main'], a[href^='#content'], a.skip, a[class*=skip]"), htmlLang: !!document.documentElement.lang },
    text: { chars: cut(document.body.innerText || "", 100000).length, h1: cut(document.querySelector("h1")?.innerText, 100) },
    probes: window.__td ? { ...window.__td, ctx: [...new Set(window.__td.ctx)] } : null,
    /* CSS that never crossed the network: <style> tags and constructed sheets (linked sheets are read from the network) */
    inlineCss: [...document.querySelectorAll("style")].map((t) => t.textContent).concat([...document.adoptedStyleSheets].map((sh) => { try { return [...sh.cssRules].map((r) => r.cssText).join("\n"); } catch { return ""; } })).join("\n").slice(0, 2_000_000),
  };
}

/* The scroll, one step: where we are, what moves with transforms, what video is doing. */
function scrollSampleInPage() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  if (window.__tdT === undefined) {
    const els = [...document.querySelectorAll("body *")].filter((e) => { const s = getComputedStyle(e); return s.position !== "fixed" && (s.transform !== "none" || s.willChange.includes("transform")) && e.getBoundingClientRect().width > 4; }).slice(0, 80);
    els.forEach((e, i) => e.setAttribute("data-td-t", String(i)));
    window.__tdT = els.length;
  }
  const transforms = [];
  for (let i = 0; i < window.__tdT; i++) { const e = document.querySelector('[data-td-t="' + i + '"]'); transforms.push(e ? getComputedStyle(e).transform : null); }
  return { scrollY: Math.round(scrollY), max, pct: +((scrollY / max) * 100).toFixed(1), transforms, animations: document.getAnimations().length,
    videos: [...document.querySelectorAll("video")].slice(0, 4).map((v) => ({ t: +v.currentTime.toFixed(2), paused: v.paused, dur: +(v.duration || 0).toFixed(1) })) };
}
function scrollTriggersInPage() {
  const ST = window.ScrollTrigger;
  if (!ST || !ST.getAll) return null;
  const name = (e) => (e && e.tagName ? e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "") : null);
  return ST.getAll().slice(0, 60).map((st) => ({ trigger: name(st.trigger), start: Math.round(st.start), end: Math.round(st.end), pin: !!st.pin, scrub: st.vars && st.vars.scrub !== undefined ? st.vars.scrub : false, snap: !!(st.vars && st.vars.snap) }));
}

/* One element's look, for before/after a hover. */
function snapshotInPage(id) {
  const e = document.querySelector(`[data-td="${id}"]`);
  if (!e) return null;
  const s = getComputedStyle(e);
  const props = ["color", "backgroundColor", "borderTopColor", "borderTopWidth", "boxShadow", "transform", "translate", "scale", "rotate", "opacity", "filter", "textDecorationLine", "textDecorationThickness", "clipPath", "outlineStyle", "width", "height", "letterSpacing", "fontWeight", "backgroundPosition", "backgroundSize", "mixBlendMode", "cursor"];
  const own = Object.fromEntries(props.map((p) => [p, s[p]]));
  const kids = {};
  for (const [i, c] of [...e.querySelectorAll("*")].slice(0, 12).entries()) { const cs = getComputedStyle(c); kids[i + ":" + c.tagName.toLowerCase()] = { transform: cs.transform, opacity: cs.opacity, color: cs.color, backgroundColor: cs.backgroundColor, clipPath: cs.clipPath }; }
  const pseudo = {};
  for (const pe of ["::before", "::after"]) { const ps = getComputedStyle(e, pe); if (ps.content !== "none" && ps.content !== "normal") pseudo[pe] = { transform: ps.transform, opacity: ps.opacity, backgroundColor: ps.backgroundColor, width: ps.width, height: ps.height, clipPath: ps.clipPath, color: ps.color }; }
  const r = e.getBoundingClientRect();
  return { own, kids, pseudo, transition: s.transitionProperty + " " + s.transitionDuration + " " + s.transitionTimingFunction, box: { x: r.x, y: r.y, w: r.width, h: r.height } };
}

/* ------------------------------------------------------------------ analysing what the network carried */

const MOTION_FEATURES = {
  "scroll-driven animation": /animation-timeline|scroll-timeline|view-timeline/, "view transitions": /view-transition/, "@property": /@property/, "backdrop-filter": /backdrop-filter/, "mix-blend-mode": /mix-blend-mode/,
  "clip-path": /clip-path/, "mask": /mask(-image)?\s*:/, "perspective / 3D": /perspective\s*:|preserve-3d/, "prefers-reduced-motion": /prefers-reduced-motion/, "hover/pointer media queries": /\((any-)?(hover|pointer)\s*:/,
  ":focus-visible": /:focus-visible/, "container queries": /@container/, "modern colour (oklch/lab/color-mix)": /oklch\(|oklab\(|lab\(|color-mix\(/, "scroll-snap": /scroll-snap-type/, "text-wrap balance/pretty": /text-wrap\s*:\s*(balance|pretty)/,
  "custom cursor (cursor:none)": /cursor\s*:\s*none/, "will-change": /will-change/,
};
/* Tokens only the library itself produces (an API call, a package name): a bare word in a bundle proves nothing. */
const STRONG = [
  ["GSAP", /\bgsap\.(to|from|fromTo|timeline|registerPlugin|set|quickTo)\b|gsap-core/], ["ScrollTrigger", /ScrollTrigger\.(create|getAll|refresh|batch|register)|registerPlugin\([^)]*ScrollTrigger/], ["SplitText", /SplitText\.create|new\s+SplitText/],
  ["Lenis", /new\s+[\w.$]*Lenis\b|@studio-freight\/lenis|lenis\.(raf|scrollTo|on)\(/], ["Locomotive Scroll", /locomotive-scroll|new\s+\w*LocomotiveScroll/], ["three.js", /new\s+[\w.$]*WebGLRenderer\b|THREE\.WebGLRenderer|from\s*["']three["']/],
  ["react-three-fiber", /@react-three\/fiber|__r3f/], ["Framer Motion / motion", /framer-motion|AnimatePresence|useMotionValue|motion\/react/], ["Barba.js", /barba\.init\(|@barba\/core|data-barba/], ["Swiper", /new\s+Swiper\(|swiper-wrapper/],
  ["Lottie", /lottie\.loadAnimation|lottie-web|bodymovin\.loadAnimation|dotlottie/i], ["PixiJS", /PIXI\.Application|new\s+PIXI\.|@pixi\//], ["OGL", /from\s*["']ogl["']|\bogl\/src/], ["Rive", /@rive-app|rive-canvas/], ["Spline", /@splinetool|spline-viewer/],
  ["Theatre.js", /@theatre\/(core|studio)/], ["anime.js", /anime\.min\.js|animejs/], ["p5.js", /p5\.(min\.)?js|new\s+p5\(/], ["WebGPU", /navigator\.gpu\.requestAdapter/], ["Draco / KTX2 / GLTF", /DRACOLoader|KTX2Loader|GLTFLoader/],
  ["Howler", /new\s+Howl\(|howler(\.min)?\.js/], ["Matter.js", /matter-js|Matter\.Engine/],
];
const URL_HINTS = [["GSAP", /gsap/i], ["ScrollTrigger", /scrolltrigger/i], ["SplitText", /splittext/i], ["Lenis", /lenis/i], ["Locomotive Scroll", /locomotive/i], ["three.js", /three(\.module)?(\.min)?\.js|\/three\//i], ["Swiper", /swiper/i], ["Lottie", /lottie/i], ["PixiJS", /pixi/i], ["Barba.js", /barba/i]];

function analyseCss(texts) {
  const css = texts.join("\n");
  const count = (re) => (css.match(re) || []).length;
  const freq = (re, group = 1, n = 8) => { const m = new Map(); for (const x of css.matchAll(re)) { const k = x[group].trim().replace(/\s+/g, " "); m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n); };
  const vars = new Map();
  for (const block of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/(^|[\s,])(:root|html|body)\b/.test(block[1])) continue;
    for (const d of block[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) if (vars.size < 120) vars.set(d[1], d[2].trim().slice(0, 80));
  }
  const breakpoints = [...new Set([...css.matchAll(/@media[^{]*?\(\s*(?:min|max)-width\s*:\s*([\d.]+)(px|em|rem)/g)].map((m) => Math.round(parseFloat(m[1]) * (m[2] === "px" ? 1 : 16))))].sort((a, b) => a - b);
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => ({ family: (/font-family\s*:\s*([^;]+)/.exec(m[1])?.[1] || "").replace(/["']/g, "").trim(), weight: /font-weight\s*:\s*([^;]+)/.exec(m[1])?.[1]?.trim(), display: /font-display\s*:\s*([^;]+)/.exec(m[1])?.[1]?.trim(), formats: [...new Set([...m[1].matchAll(/format\(["']?([\w-]+)/g)].map((x) => x[1]))] })).slice(0, 14);
  return {
    bytes: css.length, customProperties: Object.fromEntries(vars), breakpoints, fontFaces: faces,
    keyframes: [...new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))].slice(0, 40), keyframeCount: count(/@keyframes/g),
    durations: freq(/(?:transition|animation)(?:-duration)?\s*:[^;{}]*?(\d*\.?\d+m?s)\b/g, 1, 8), easings: freq(/(cubic-bezier\([^)]*\)|\bease-in-out\b|\bease-out\b|\bease-in\b|steps\([^)]*\)|linear\([^)]*\))/g, 1, 8),
    features: Object.entries(MOTION_FEATURES).filter(([, re]) => re.test(css)).map(([k]) => k),
  };
}

/* ------------------------------------------------------------------ the browser */

const profile = await mkdtemp(join(tmpdir(), "teardown-"));
const flags = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "--mute-audio", "--enable-gpu", "--ignore-gpu-blocklist", "--no-first-run", "about:blank"];
if (process.platform === "darwin") flags.unshift("--use-angle=metal");
const proc = spawn(chrome, flags, { stdio: ["ignore", "ignore", "pipe"] });
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => { proc.kill(); process.exit(130); });

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let code = 0;
try {
  const endpoint = await new Promise((done, fail) => {
    let log = ""; const timer = setTimeout(() => fail(new Error("Chrome did not start")), 30000);
    proc.stderr.on("data", (c) => { log += c; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); done(m[1]); } });
  });
  const ws = new WebSocket(endpoint);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = () => fail(new Error("devtools socket failed")); });
  let seq = 0; const pending = new Map(), handlers = [];
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) { const { done, fail } = pending.get(msg.id); pending.delete(msg.id); msg.error ? fail(new Error(msg.error.message)) : done(msg.result); }
    else if (msg.method) for (const h of handlers) h(msg.method, msg.params);
  };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
    const id = ++seq; const timer = setTimeout(() => { pending.delete(id); fail(new Error(`${method} got no answer in ${timeout / 1000}s`)); }, timeout);
    pending.set(id, { done: (r) => { clearTimeout(timer); done(r); }, fail: (e) => { clearTimeout(timer); fail(e); } });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  for (const d of ["Page", "Runtime", "Network", "DOM"]) await call(`${d}.enable`);
  const evaluate = async (expression) => { const r = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  if (!args["no-probes"]) await call("Page.addScriptToEvaluateOnNewDocument", { source: `(${installProbes.toString()})()` });

  /* the network of the first pass: what a visit costs, and the CSS and scripts to read */
  const requests = new Map(), bodies = { css: [], js: [] };
  let recording = true, phase = "load";
  handlers.push(async (method, p) => {
    if (!recording) return;
    if (method === "Network.responseReceived") requests.set(p.requestId, { url: p.response.url, type: p.type, status: p.response.status, mime: p.response.mimeType, bytes: 0, phase });
    if (method === "Network.loadingFinished" && requests.has(p.requestId)) {
      const r = requests.get(p.requestId); r.bytes = p.encodedDataLength;
      if ((r.type === "Stylesheet" || r.type === "Script") && r.bytes < 3_000_000 && !r.url.startsWith("data:")) {
        try { const b = await call("Network.getResponseBody", { requestId: p.requestId }); (r.type === "Stylesheet" ? bodies.css : bodies.js).push({ url: r.url, text: b.base64Encoded ? "" : b.body }); } catch { /* evicted */ }
      }
    }
  });

  /* A second, blank tab does the arithmetic on pictures: how much of the screen changed between two captures. */
  const { targetId: helperId } = await send("Target.createTarget", { url: "about:blank", background: true });
  const { sessionId: lab } = await send("Target.attachToTarget", { targetId: helperId, flatten: true });
  const diffPng = async (a, b, width = 0) => (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const load = (d) => createImageBitmap(new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "image/png" }));
    const [A, B] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]);
    const W = Math.min(A.width, B.width), H = Math.min(A.height, B.height), k = ${Number(width)} ? Math.min(1, ${Number(width)} / W) : 1, w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
    const px = (I) => { const c = new OffscreenCanvas(w, h), g = c.getContext("2d"); g.drawImage(I, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const x = px(A), y = px(B); let n = 0, sum = 0;
    for (let i = 0; i < x.length; i += 4) { const d = Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]); sum += d; if (d > 40) n++; }
    return { changed: n / (x.length / 4), mean: sum / (x.length / 4) / 3 }; })()` }, lab)).result.value;
  const grab = async (clip) => (await call("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data;
  const shot = async (file, clip) => writeFile(file, Buffer.from(await grab(clip), "base64"));
  const pct = (x) => +(x * 100).toFixed(2);
  const HELPERS = findOverlays.toString();
  const run = (fn, arg) => evaluate(`(() => { ${HELPERS}\n return (${fn.toString()})(${JSON.stringify(arg)}); })()`);
  const load = async (w, { noJs = false, reduced = false } = {}) => {
    width = w; height = heightFor(w);
    await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await call("Emulation.setScriptExecutionDisabled", { value: noJs });
    await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
    await call("Page.navigate", { url });
    const started = Date.now();
    while (!(await evaluate("document.readyState === 'complete'"))) { if (Date.now() - started > timeout) throw new Error("timed out loading the page"); await pause(200); }
    if (!noJs) await evaluate("document.fonts.ready.then(() => true)");
    if (!noJs && args["wait-for"]) await waitFor(String(args["wait-for"]));
    if (!noJs) await enter();
    await pause(settle);
    if (!noJs && args.do) {                              // gestures need the loader to be over, so after the settle
      const before = await grab(), textOf = () => evaluate("(document.body?.innerText || '').replace(/\\s+/g, ' ').trim()"), textBefore = await textOf();
      await doActions(args.do);
      const moved = await diffPng(before, await grab(), 240);
      if (moved.changed < 0.02 && (await textOf()) === textBefore) console.log(`note: --do changed only ${pct(moved.changed)}% of the screen. A gate that animates in ignores early clicks: put {"wait":6000} first, move the pointer over the target, then click; open hero-*.png to check.`);
    }
    return height;
  };
  const mouse = (type, x, y, extra = {}) => call("Input.dispatchMouseEvent", { type, x, y, ...extra });
  const press = async (x, y) => { await mouse("mouseMoved", x, y); await pause(400); await mouse("mousePressed", x, y, { button: "left", clickCount: 1 }); await mouse("mouseReleased", x, y, { button: "left", clickCount: 1 }); await pause(Number(args["click-wait"] ?? 2500)); };
  const waitFor = async (spec) => {
    const gone = spec.startsWith("!"), sel = gone ? spec.slice(1) : spec, t0 = Date.now();
    const test = `(() => { const e = document.querySelector(${JSON.stringify(sel)}); const s = e && getComputedStyle(e); const v = !!e && e.getBoundingClientRect().width > 0 && s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0.05; return ${gone ? "!v" : "v"}; })()`;
    while (!(await evaluate(test))) { if (Date.now() - t0 > timeout) { console.log(`note: --wait-for ${spec} never became true`); return; } await pause(250); }
  };
  /* entry screens and age gates: the same --click and --click-text as shoot.mjs */
  let width = widths[0], height = heightFor(widths[0]);
  const MOVE = (x, y, extra = {}) => mouse("mouseMoved", x, y, extra), DOWN = (x, y) => mouse("mousePressed", x, y, { button: "left", clickCount: 1, buttons: 1 }), UP = (x, y) => mouse("mouseReleased", x, y, { button: "left", clickCount: 1 });
  const WHEEL = (dy) => mouse("mouseWheel", Math.round(width / 2), Math.round(heightFor(width) / 2), { deltaX: 0, deltaY: dy });
  /* Gestures that open a site ("pop the top", hold to enter, drag): --do '[{"click":[720,470]},{"drag":[700,480,700,700]},{"hold":[720,470],"ms":1500},{"wait":3000}]'
     or a JSON file. click/hover take [x,y] or a selector; also key, scroll, move, wait, and the strokes {"circle":[cx,cy,r]} / {"path":[[x,y],...]} (button held) and {"type":"text","into":"input"}. Look at hero.png first to see what the gate asks for. */
  const doActions = async (source) => {
    const list = JSON.parse(String(source).trim().startsWith("[") ? source : await readFile(source, "utf8"));
    const KEYS = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, " ": 32 };
    const at = async (t) => (Array.isArray(t) ? t : evaluate(`(() => { const e = document.querySelector(${JSON.stringify(t)}); if (!e) return null; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`));
    for (const [n, a] of list.entries()) {
      if (a.wait) { await pause(Number(a.wait)); continue; }
      if (a.move) await MOVE(...a.move);
      else if (a.drag) {
        const [x1, y1, x2, y2] = a.drag, steps = 10;
        await MOVE(x1, y1); await pause(300); await DOWN(x1, y1);
        for (let k = 1; k <= steps; k++) { await MOVE(Math.round(x1 + ((x2 - x1) * k) / steps), Math.round(y1 + ((y2 - y1) * k) / steps), { buttons: 1 }); await pause(Number(a.ms ?? 500) / steps); }
        await UP(x2, y2);
      } else if (a.path || a.circle) {
        // a stroke with the button held: [[x,y],...] or {"circle":[cx,cy,r],"turns":1.04}; "down":false only moves
        let pts = a.path;
        if (a.circle) {
          const [cx, cy, r] = a.circle, turns = Number(a.turns ?? 1.04), n = Math.max(24, Math.round(48 * turns));
          pts = Array.from({ length: n + 1 }, (_, k) => { const t = -Math.PI / 2 + (2 * Math.PI * turns * k) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
        }
        const down = a.down !== false, [x0, y0] = pts[0], last = pts[pts.length - 1], dt = Number(a.ms ?? 1500) / pts.length;
        await MOVE(Math.round(x0), Math.round(y0)); await pause(300);
        if (down) await DOWN(Math.round(x0), Math.round(y0));
        for (const [x, y] of pts.slice(1)) { await MOVE(Math.round(x), Math.round(y), down ? { buttons: 1 } : {}); await pause(dt); }
        if (down) await UP(Math.round(last[0]), Math.round(last[1]));
      } else if (a.type !== undefined) {
        // type text into the focused element; "into" (selector or [x,y]) is clicked first to focus it
        const into = a.text !== undefined ? a.type : a.into;   // {"type":"Luis","into":"input"} or, as in --steps, {"type":"input","text":"Luis"}
        if (a.text !== undefined) a.type = a.text;
        if (into) { const p = await at(into); if (!p) console.log(`note: --do step ${n + 1}: nothing matches ${JSON.stringify(into)}`); else { await MOVE(p[0], p[1]); await pause(200); await DOWN(p[0], p[1]); await pause(80); await UP(p[0], p[1]); await pause(300); } }
        for (const ch of String(a.type)) {
          if (ch.charCodeAt(0) < 128) { await call("Input.dispatchKeyEvent", { type: "keyDown", key: ch, text: ch, unmodifiedText: ch }); await call("Input.dispatchKeyEvent", { type: "keyUp", key: ch }); }
          else await call("Input.insertText", { text: ch });
          await pause(Number(a.delay ?? 40));
        }
      } else if (a.hold) { const [x, y] = a.hold; await MOVE(x, y); await pause(300); await DOWN(x, y); await pause(Number(a.ms ?? 1500)); await UP(x, y); }
      else if (a.hover || a.click) {
        const p = await at(a.hover ?? a.click);
        if (!p) console.log(`note: --do step ${n + 1}: nothing matches ${JSON.stringify(a.hover ?? a.click)}`);
        else { await MOVE(p[0], p[1]); if (a.click) { await pause(300); await DOWN(p[0], p[1]); await pause(80); await UP(p[0], p[1]); } }
      } else if (a.key) {
        for (const type of ["rawKeyDown", "keyUp"]) await call("Input.dispatchKeyEvent", { type, key: a.key, code: a.key, windowsVirtualKeyCode: KEYS[a.key] ?? 0 });
      } else if (a.scroll) { for (let k = 0; k < 6; k++) { await WHEEL(Number(a.scroll) / 6); await pause(60); } }
      else if (!a.wait) console.log(`note: --do step ${n + 1} has no known action (${Object.keys(a).join(", ")}); known: click, hover, move, drag, path, circle, hold, type, key, scroll, wait`);
      await pause(Number(a.settle ?? 500));
    }
    await pause(Number(args["do-wait"] ?? 1500));
  };
  const entered = new Set();   // a site that remembers the visitor shows no gate on the next load
  const enter = async () => {
    for (const point of typeof args.click === "string" ? args.click.split(";") : []) await press(...point.split(",").map(Number));
    for (const text of typeof args["click-text"] === "string" ? args["click-text"].split(",") : []) {
      const find = () => evaluate(`(() => { const norm = (t) => String(t || "").replace(/[\u2018\u2019\u201B\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\\s+/g, " ").trim().toLowerCase();
        const vis = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === "hidden" || s.display === "none") return false; } return true; }; /* not opacity: split-text buttons keep their container at 0 while the letters show */ const want = norm(${JSON.stringify(text)}), els = [...document.querySelectorAll("button, a, [role=button], div, span, p, label")].filter((e) => e.getBoundingClientRect().width > 0);
        const clickable = (e) => { let sc = 0; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { if (/^(button|a)$/i.test(n.tagName) || n.getAttribute("role") === "button") sc = Math.max(sc, 2); if (getComputedStyle(n).cursor === "pointer") sc = Math.max(sc, 1); } return sc; };
        const area = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height; };
        /* a site may render each label twice (an accessible copy and the painted one): take the one a visitor can press */
        const exact = els.filter((e) => norm(e.innerText) === want), hit = exact.length ? exact.filter(vis).sort((a, b) => clickable(b) - clickable(a) || area(b) - area(a))[0] : els.filter((e) => norm(e.innerText).includes(want) && norm(e.innerText).length < want.length + 24 && vis(e)).pop();
        if (!hit) return null; const r = hit.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      /* a loader may still be running: wait for the button to exist */
      let at = await find(); const t0 = Date.now();
      const patience = entered.has(text) ? 3000 : Number(args["click-timeout"] ?? 25000);
      while (!at && Date.now() - t0 < patience) { await pause(500); at = await find(); }
      if (at) {
        /* a button that is still animating in ignores the first click: if nothing on the page changed and the label is still there, press again */
        const snapshot = () => evaluate("(document.body?.innerText || '').replace(/\\s+/g, ' ').trim()");
        for (let attempt = 1; attempt <= 3; attempt++) {
          const before = await snapshot();
          await press(...at);
          const again = await find();
          if ((await snapshot()) !== before || !again) break;
          console.log(`note: pressing "${text}" at ${Math.round(at[0])},${Math.round(at[1])} changed nothing (try ${attempt}/3); pressing again`);
          at = again; await pause(1500);
        }
        entered.add(text);
      }
      else if (!entered.has(text)) console.log(`note: nothing on screen says "${text}" (waited ${Math.round((Date.now() - t0) / 1000)}s; raise --click-timeout or use --wait-for)`);
    }
  };

  const result = { url, host, captured: new Date().toISOString().slice(0, 10), tool: "teardown.mjs", widths: {}, note: "Strings are cut to 80 characters. Measured, not copied." };

  /* ---- desktop pass: everything, with the network recorded */
  const opts = { clean: !args["keep-banners"], hover: hoverMax, remove: typeof args.remove === "string" ? args.remove : "" };
  const desktopWidth = widths[0];
  const dh = await load(desktopWidth);
  const idleFrames = async () => { const a = await evaluate("window.__td ? window.__td.rafCalls : 0"); await pause(2000); const b = await evaluate("window.__td ? window.__td.rafCalls : 0"); return Math.round((b - a) / 2); };
  const desktop = await run(collectInPage, opts);
  /* Is this the site, or something standing in front of it? A bot wall (headless Chrome is often served one although plain HTTP is not),
     or an entry gate nobody opened, makes every number below describe the gate. Say so in the output instead of letting it pass. */
  {
    const seen = await evaluate(`(() => { const t = (document.body?.innerText || "").replace(/\\s+/g, " ").trim();
      const pressable = (e) => /^(button|a)$/i.test(e.tagName) || e.getAttribute("role") === "button" || /pointer|url\\(/.test(getComputedStyle(e).cursor);   /* a word cut out by SplitText is not a control */
      const labels = [...document.querySelectorAll("button, a, [role=button], div, span")].filter((e) => e.children.length === 0 && e.getBoundingClientRect().width > 0 && pressable(e)).map((e) => (e.innerText || "").trim()).filter((x) => x && x.length < 40).slice(0, 80);
      return { title: document.title, text: t.slice(0, 300), length: t.length, labels }; })()`);
    const BLOCK = /security check|captcha|verify (that )?you(?: are|'re) (a )?human|just a moment|attention required|access denied|checking (your|if the) browser|are you a (ro)?bot|unusual traffic|request blocked|enable javascript and cookies|ddos protection|request cannot be processed|blocked and logged|your request has been blocked|access to this page has been denied|you have been blocked|error 1020/i;
    const GATE_LABEL = /^(enter|start|begin|enter site|enter the [\w ]{2,24}|click to enter|hold to enter|tap to (enter|start)|let'?s go|launch|play)$/i;
    const GATE_TEXT = /(draw an? |press and hold|hold to |drag to |type your|enter your (name|nick)\w*|swipe to|click anywhere to|legal age|of age\b|over (18|21)|verify your age|mayor de edad|age verification)[\w ]{0,20}/i;
    const opened = !!(args.click || args["click-text"] || args.do);
    const guard = {};
    if (BLOCK.test(`${seen.title} ${seen.text}`) && seen.length < 1500) guard.blocked = { title: seen.title, text: seen.text.slice(0, 160) };
    const label = seen.labels.find((l) => GATE_LABEL.test(l)), gestureMatch = GATE_TEXT.exec(seen.text), gestureText = gestureMatch?.[0];   /* a gate is the first thing in the text, even when the rest of the site sits in the DOM behind it */
    if (!guard.blocked && !opened && (label || (gestureText && (seen.length < 600 || gestureMatch.index < 120)))) guard.gate = { label: label || null, text: gestureText || null };
    if (guard.blocked) console.log(`WARNING: this looks like a bot wall, not the site ("${guard.blocked.title}" / "${guard.blocked.text.slice(0, 80)}"). Every measurement below describes the wall, the strip is skipped (--force keeps it), and teardown.md says so. Do not try to solve or work around it: ask the owner for another way in (their own screenshots, or a version without the wall).`);
    if (guard.gate) console.log(`WARNING: the first screen looks like an entry gate (${guard.gate.label ? `a "${guard.gate.label}" control` : `"${guard.gate.text}"`}) and no --click-text / --click / --do was given: the numbers below describe the gate. Open hero-${desktopWidth}.png, then re-run with the gesture that opens it.${args.explore ? " (--explore will press through it and record the states in explore/, but the figures above still describe the gate.)" : ""}`);
    if (guard.blocked || guard.gate) result.guard = guard;
    if (opened) result.entry = Object.fromEntries(["click-text", "click", "do", "wait-for", "remove", "settle"].filter((k) => args[k] !== undefined).map((k) => [k, String(args[k]).slice(0, 300)]));
  }
  desktop.motion.rafPerSecondAtIdle = await idleFrames();
  await shot(join(out, `hero-${desktopWidth}.png`));
  { const a = await grab(), _ = await pause(1200), b = await grab(); desktop.motion.ambientPixelsChangedPct = pct((await diffPng(a, b, 360)).changed); }

  /* cursor: does anything follow the pointer? */
  const rects = async () => evaluate(`[...document.querySelectorAll("[data-td-cursor]")].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute("data-td-cursor"), Math.round(r.x), Math.round(r.y)]; })`);
  const before = await rects();
  await mouse("mouseMoved", 160, 160); await pause(350); await mouse("mouseMoved", Math.round(desktopWidth * 0.62), Math.round(dh * 0.55)); await pause(900);
  const after = await rects();
  const followerIds = after.filter(([id, x, y]) => { const b = before.find((q) => q[0] === id); return b && (Math.abs(b[1] - x) > 40 || Math.abs(b[2] - y) > 40); }).map(([id]) => id);
  const followers = followerIds.map((id) => desktop.interaction.cursorCandidates.find((c) => String(c.id) === id)?.sel);
  const listeners = desktop.probes?.listeners ?? {};
  const drawnInCanvas = !followers.length && (listeners.pointermove || listeners.mousemove) && desktop.media.canvases.some((c) => c.position === "fixed" && c.css.w >= desktopWidth * 0.8);
  desktop.interaction.customCursor = { followers, nativeOnBody: desktop.interaction.cursors[0]?.[0] ?? null, hidesNative: desktop.interaction.cursors.some(([c]) => c === "none"),
    maybeDrawnInCanvas: !!drawnInCanvas };

  /* scroll kind: native, smoothed, or virtual */
  const y0 = await evaluate("scrollY");
  for (let k = 0; k < 5; k++) { await mouse("mouseWheel", Math.round(desktopWidth / 2), Math.round(dh / 2), { deltaX: 0, deltaY: 160 }); await pause(60); }
  await pause(1200);
  const y1 = await evaluate("scrollY");
  desktop.scroll.wheelMoved = Math.round(y1 - y0);
  desktop.scroll.kind = desktop.scroll.height <= dh + 2 ? "no page scroll (single screen or virtual scroll)" : /lenis/.test(desktop.scroll.htmlClasses) ? "native position, smoothed (Lenis)" : y1 > y0 ? "native" : "wheel did not move the page";
  desktop.overlaysAfterScroll = await run(overlaysReport, null);
  await evaluate("(window.lenis && window.lenis.scrollTo && window.lenis.scrollTo(0, { immediate: true, force: true }), scrollTo({ top: 0, left: 0, behavior: 'instant' }))"); await pause(600);

  /* hover: the computed-style diff and a before/after crop of each candidate */
  desktop.interaction.hover = [];
  for (const c of desktop.interaction.hoverCandidates) {
    try {
      await evaluate(`document.querySelector('[data-td="${c.id}"]').scrollIntoView({ block: "center" })`); await pause(250);
      await mouse("mouseMoved", 5, 5); await pause(500);
      const a = await run(snapshotInPage, c.id);
      if (!a) continue;
      const [sx, sy] = await evaluate("[scrollX, scrollY]");
      /* the screenshot clip is in page coordinates, the element box in viewport coordinates */
      const pad = 40, clip = { x: Math.max(0, a.box.x + sx - pad), y: Math.max(0, a.box.y + sy - pad), width: Math.min(desktopWidth, a.box.w + pad * 2), height: Math.min(dh, a.box.h + pad * 2) };
      if (clip.width < 8 || clip.height < 8) continue;
      const before = await grab(clip); await writeFile(join(out, "hover", `${c.id}-before.png`), Buffer.from(before, "base64"));
      await mouse("mouseMoved", Math.round(a.box.x + a.box.w / 2), Math.round(a.box.y + a.box.h / 2)); await pause(650);
      const b = await run(snapshotInPage, c.id);
      const after = await grab(clip); await writeFile(join(out, "hover", `${c.id}-after.png`), Buffer.from(after, "base64"));
      const diff = {};
      for (const k of Object.keys(a.own)) if (a.own[k] !== b.own[k]) diff[k] = [String(a.own[k]).slice(0, 60), String(b.own[k]).slice(0, 60)];
      const kids = Object.entries(a.kids).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(b.kids[k])).length;
      const pseudo = Object.keys({ ...a.pseudo, ...b.pseudo }).filter((k) => JSON.stringify(a.pseudo[k]) !== JSON.stringify(b.pseudo[k]));
      const px = await diffPng(before, after);
      desktop.interaction.hover.push({ kind: c.kind, sel: c.sel, label: c.label, changed: diff, childrenChanged: kids, pseudoChanged: pseudo, pixelsChangedPct: pct(px.changed),
        transition: a.transition.slice(0, 120), crops: [`hover/${c.id}-before.png`, `hover/${c.id}-after.png`] });
    } catch (e) { desktop.interaction.hover.push({ kind: c.kind, sel: c.sel, error: String(e.message).slice(0, 80) }); }
  }
  await mouse("mouseMoved", 5, 5);

  /* keyboard: ten Tab stops, what holds focus and whether it can be seen */
  desktop.keyboard = { stops: [] };
  await evaluate("(window.lenis && window.lenis.scrollTo && window.lenis.scrollTo(0, { immediate: true, force: true }), scrollTo({ top: 0, left: 0, behavior: 'instant' })); document.activeElement && document.activeElement.blur && document.activeElement.blur()"); await pause(400);
  const tab = async () => { for (const type of ["rawKeyDown", "keyUp"]) await call("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }); await pause(260); };
  for (let k = 0; k < 10; k++) {
    await tab();
    const f = await evaluate(`(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
      return { tag: e.tagName.toLowerCase(), label: (e.innerText || e.getAttribute("aria-label") || e.getAttribute("title") || "").trim().replace(/\\s+/g, " ").slice(0, 40), outline: s.outlineStyle === "none" ? "none" : s.outlineWidth + " " + s.outlineStyle + " " + s.outlineColor, boxShadow: s.boxShadow === "none" ? "none" : s.boxShadow.slice(0, 60), inView: r.bottom > 0 && r.top < innerHeight,
        box: { x: r.x, y: r.y, w: r.width, h: r.height }, scroll: [scrollX, scrollY] }; })()`);
    if (!f) { desktop.keyboard.stops.push(null); continue; }
    f.visibleIndicator = f.outline !== "none" || f.boxShadow !== "none";
    if (f.box.w > 4 && f.box.h > 4 && f.inView) {
      const pad = 30, clip = { x: Math.max(0, f.box.x + f.scroll[0] - pad), y: Math.max(0, f.box.y + f.scroll[1] - pad), width: Math.min(desktopWidth, f.box.w + pad * 2), height: Math.min(dh, f.box.h + pad * 2) };
      const focused = await grab(clip);
      if (desktop.keyboard.stops.filter(Boolean).filter((x) => x.crop).length < 4) { await writeFile(join(out, "keyboard", `${k + 1}.png`), Buffer.from(focused, "base64")); f.crop = `keyboard/${k + 1}.png`; }
      await evaluate("document.activeElement && document.activeElement.blur()"); await pause(250);   // Tab continues from here
      const plain = await grab(clip);
      f.focusPixelsChangedPct = pct((await diffPng(focused, plain)).changed);
      if (f.focusPixelsChangedPct >= 0.5) f.visibleIndicator = true;
    }
    delete f.scroll; delete f.box;
    desktop.keyboard.stops.push(f);
  }
  const reached = desktop.keyboard.stops.filter(Boolean);
  desktop.keyboard.summary = { reached: reached.length, lostFocus: desktop.keyboard.stops.length - reached.length, withoutVisibleIndicator: reached.filter((f) => !f.visibleIndicator).length, checkedByPixels: reached.filter((f) => f.focusPixelsChangedPct !== undefined).length, firstStop: reached[0]?.label || reached[0]?.tag || null };
  await evaluate("(window.lenis && window.lenis.scrollTo && window.lenis.scrollTo(0, { immediate: true, force: true }), scrollTo({ top: 0, left: 0, behavior: 'instant' }))"); await pause(500);

  /* ---- --deep: the scroll step by step, the cursor over each kind of target, the footer */
  if (args.deep) {
    phase = "scroll";
    const sc = desktop.scrollytelling = { steps: [], scrollTriggers: null, classification: [] };
    await evaluate("(window.lenis && window.lenis.scrollTo && window.lenis.scrollTo(0, { immediate: true, force: true }), scrollTo({ top: 0, left: 0, behavior: 'instant' }))"); await pause(900);
    if (desktop.scroll.height <= dh + 2) {   // virtual scroll: the earlier wheel steps moved it and scrollTo does not; wheel back to the start
      for (let k = 0; k < 30; k++) { await mouse("mouseWheel", Math.round(desktopWidth / 2), Math.round(dh / 2), { deltaX: 0, deltaY: -600 }); await pause(40); }
      await pause(1500);
    }
    let previous = await grab(), last = await run(scrollSampleInPage, null);
    const stepCount = Math.min(18, Math.max(8, Math.round(desktop.scroll.viewports * 1.2)));
    for (let i = 0; i < stepCount; i++) {
      const before = requests.size;
      for (let k = 0; k < 6; k++) { await mouse("mouseWheel", Math.round(desktopWidth / 2), Math.round(dh / 2), { deltaX: 0, deltaY: (dh * 0.8) / 6 }); await pause(60); }
      await pause(900);
      const m = await run(scrollSampleInPage, null), img = await grab(), px = await diffPng(previous, img, 240);
      previous = img;
      const moved = m.transforms.reduce((n, t, j) => n + (t !== last.transforms[j] ? 1 : 0), 0);
      sc.steps.push({ i, scrollY: m.scrollY, pct: m.pct, newRequests: requests.size - before, pixelsChangedPct: pct(px.changed), transformsChanged: moved, videos: m.videos, animations: m.animations });
      last = m;
    }
    sc.scrollTriggers = await run(scrollTriggersInPage, null);
    desktop.overlaysAfterDeep = await run(overlaysReport, null);   // a pop-up that arrives after some seconds or some scroll
    const fileSeq = new Map();
    for (const r of requests.values()) if (r.phase === "scroll" && /\.(jpe?g|png|webp|avif)(\?|$)/i.test(r.url)) { const k = r.url.replace(/\d+/g, "#"); fileSeq.set(k, (fileSeq.get(k) || 0) + 1); }
    const sequence = [...fileSeq.entries()].sort((a, b) => b[1] - a[1])[0];
    const stillPage = sc.steps.every((x) => x.scrollY === sc.steps[0].scrollY);
    const avg = (f) => sc.steps.reduce((n, x) => n + f(x), 0) / Math.max(1, sc.steps.length);
    const videoMoved = sc.steps.some((x, j) => j && x.videos.some((v, q) => v.paused && sc.steps[j - 1].videos[q] && v.t !== sc.steps[j - 1].videos[q].t));
    const bigCanvas = desktop.media.canvases.some((c) => c.css.w >= desktopWidth * 0.8 && c.css.h >= dh * 0.6);
    const add = (kind, confidence, evidence) => sc.classification.push({ kind, confidence, evidence });
    if (stillPage && avg((x) => x.pixelsChangedPct) > 1) add("virtual scroll (the page content changes but the document never scrolls)", "high", `scrollY stayed ${sc.steps[0].scrollY}, ${pct(avg((x) => x.pixelsChangedPct) / 100)}% of pixels changed per wheel step`);
    if (sc.scrollTriggers?.some((t) => t.pin)) add("pinned stages (GSAP ScrollTrigger pin)", "high", `${sc.scrollTriggers.filter((t) => t.pin).length} pinned triggers`);
    if (sc.scrollTriggers?.some((t) => t.scrub)) add("scrubbed animation (GSAP ScrollTrigger scrub)", "high", `${sc.scrollTriggers.filter((t) => t.scrub).length} scrubbed triggers`);
    if (sequence && sequence[1] >= 12) add("frame sequence (images swapped as you scroll)", "medium", `${sequence[1]} files named like ${sequence[0].replace(/^https?:\/\/[^/]+/, "").slice(0, 70)} loaded while scrolling`);
    if (videoMoved) add("scrubbed video (currentTime follows the scroll while paused)", "high", "a paused video changed time between scroll steps");
    if (bigCanvas && avg((x) => x.pixelsChangedPct) > 4 && !stillPage) add("a full-viewport canvas/WebGL scene is on screen while the page scrolls", "low", `${pct(avg((x) => x.pixelsChangedPct) / 100)}% of pixels change per step; whether the scene responds to the scroll is not proven: compare frames in the strip`);
    else if (bigCanvas && stillPage) add("canvas/WebGL scene driven by virtual scroll", "medium", "full-viewport canvas, document does not scroll");
    if (avg((x) => x.transformsChanged) >= 5) add("DOM motion driven by transforms (parallax, reveals)", "medium", `~${Math.round(avg((x) => x.transformsChanged))} elements change transform per step`);
    if (desktop.layout.fixed.some((f) => f.position === "sticky" && f.rect.h >= dh * 0.9)) add("sticky stage (an element a viewport tall stays while content passes)", "medium", `${desktop.layout.fixed.filter((f) => f.position === "sticky" && f.rect.h >= dh * 0.9).length} sticky element(s) ≥ 90% of the viewport`);
    if (!sc.classification.length) {
      const rich = avg((x) => x.pixelsChangedPct) > 8;
      add(rich ? "visually rich scroll whose mechanism was not identified automatically" : "plain scroll (no pinning, scrub, sequence or scene response detected)", "low",
        rich ? `${pct(avg((x) => x.pixelsChangedPct) / 100)}% of pixels change per step but no pin, scrub, sequence or scrubbed video was found (a bundled GSAP is not readable from outside); open the strip` : "nothing above matched; look at the strip");
    }
    const scrollFiles = [...requests.values()].filter((r) => r.phase === "scroll");
    result.duringScroll = { requests: scrollFiles.length, KB: Math.round(scrollFiles.reduce((n, r) => n + r.bytes, 0) / 1024), byType: scrollFiles.reduce((o, r) => ((o[r.type] = (o[r.type] || 0) + 1), o), {}) };
    try { await evaluate("scrollTo(0, document.documentElement.scrollHeight)"); await pause(1500); await shot(join(out, `footer-${desktopWidth}.png`)); desktop.footerShot = `footer-${desktopWidth}.png`; } catch { /* virtual scroll has no bottom */ }
    await evaluate("(window.lenis && window.lenis.scrollTo && window.lenis.scrollTo(0, { immediate: true, force: true }), scrollTo({ top: 0, left: 0, behavior: 'instant' }))"); await pause(800);
    phase = "load";

    /* cursor catalogue: the pointer over each kind of target, with the crop around it */
    await mkdir(join(out, "cursor"), { recursive: true });
    const aim = [{ kind: "empty area", x: Math.round(desktopWidth * 0.5), y: Math.round(dh * 0.5) }, ...desktop.interaction.hoverCandidates.filter((c) => c.inView).map((c) => ({ kind: c.kind, label: c.label, x: Math.round(c.box.x + c.box.w / 2), y: Math.round(c.box.y + c.box.h / 2) })), { kind: "corner", x: 40, y: dh - 40 }];
    desktop.interaction.cursorCatalogue = [];
    let at = [5, 5];
    for (const [n, t] of aim.entries()) {
      for (let k = 1; k <= 3; k++) { await mouse("mouseMoved", Math.round(at[0] + ((t.x - at[0]) * k) / 3), Math.round(at[1] + ((t.y - at[1]) * k) / 3)); await pause(60); }
      at = [t.x, t.y]; await pause(900);
      const c = 360, clip = { x: Math.max(0, Math.min(desktopWidth - c, t.x - c / 2)), y: Math.max(0, Math.min(dh - c, t.y - c / 2)), width: c, height: c };
      await shot(join(out, "cursor", `${n}-${t.kind.replace(/\s+/g, "-")}.png`), clip);
      desktop.interaction.cursorCatalogue.push({ kind: t.kind, label: t.label || "", crop: `cursor/${n}-${t.kind.replace(/\s+/g, "-")}.png` });
    }
    if (followerIds.length) {
      await mouse("mouseMoved", 100, 100); await pause(1000);
      const where = () => evaluate(`(() => { const e = document.querySelector('[data-td-cursor="${followerIds[0]}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      const t0 = Date.now(); await mouse("mouseMoved", 1000, 600);
      let reached = null;
      for (let k = 0; k < 25 && reached === null; k++) { const p = await where(); if (p && Math.hypot(p[0] - 1000, p[1] - 600) < 24) reached = Date.now() - t0; else await pause(40); }
      desktop.interaction.followerLagMs = reached ?? ">1000";
    }
    await mouse("mouseMoved", 5, 5);
  }
  recording = false; // the passes below would double-count requests
  result.widths[desktopWidth] = desktop;

  /* ---- other widths: what is recomposed */
  for (const w of widths.slice(1)) {
    const h = await load(w);
    const d = await run(collectInPage, { ...opts, hover: 0 });
    await shot(join(out, `hero-${w}.png`));
    let menuShot = null;
    if (args.deep && d.menuTagged) {
      try { const at = await evaluate(`(() => { const e = document.querySelector('[data-td-menu]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) { await press(...at); await shot(join(out, `menu-${w}.png`)); menuShot = `menu-${w}.png`; } } catch { /* no menu to open */ }
    }
    result.widths[w] = { menuOpenShot: menuShot, viewport: d.viewport, scroll: d.scroll, type: { byVolume: d.type.byVolume.slice(0, 6), distinctSizes: d.type.distinctSizes }, layout: d.layout, interaction: { menuButton: d.interaction.menuButton, interactiveCount: d.interaction.interactiveCount }, content: { navLabels: d.content.navLabels }, shape: d.shape };
  }

  /* ---- what other visitors get */
  await load(desktopWidth, { noJs: true });
  result.noJs = await evaluate(`({ chars: (document.body.innerText || "").length, h1: (document.querySelector("h1")?.innerText || "").replace(/\\s+/g, " ").slice(0, 80), images: document.images.length })`);
  await shot(join(out, "nojs.png"));
  await load(desktopWidth, { reduced: true });
  result.reducedMotion = { runningAnimations: await evaluate("document.getAnimations().length"), rafPerSecondAtIdle: await idleFrames() };
  { const a = await grab(), _ = await pause(1200), b = await grab(); result.reducedMotion.pixelsChangedPct = pct((await diffPng(a, b, 360)).changed); }
  const rm = result.reducedMotion;
  rm.verdict = rm.pixelsChangedPct >= 0.3 ? "still visibly animating" : rm.rafPerSecondAtIdle > 20 ? "a render loop or ticker runs, but nothing visibly changes" : "calm";

  /* ---- what the network carried */
  const files = [...requests.values()];
  const sum = (f) => files.filter(f).reduce((n, r) => n + r.bytes, 0);
  const css = analyseCss([...bodies.css.map((b) => b.text), desktop.inlineCss || ""]);
  delete desktop.inlineCss;
  const scriptText = bodies.js.map((b) => b.text.slice(0, 2_500_000)).join("\n");
  const scriptUrls = files.filter((r) => r.type === "Script").map((r) => r.url).join("\n");
  result.network = {
    requests: files.length, totalKB: Math.round(sum(() => true) / 1024),
    byType: Object.fromEntries(["Document", "Stylesheet", "Script", "Font", "Image", "Media", "Fetch", "XHR"].map((t) => [t, { n: files.filter((r) => r.type === t).length, KB: Math.round(sum((r) => r.type === t) / 1024) }]).filter(([, v]) => v.n)),
    heaviest: files.sort((a, b) => b.bytes - a.bytes).slice(0, 8).map((r) => ({ type: r.type, KB: Math.round(r.bytes / 1024), url: r.url.replace(/^https?:\/\/[^/]+/, "").slice(0, 80) })),
    thirdParty: [...new Set(files.map((r) => { try { return new URL(r.url).hostname.replace(/^www\./, ""); } catch { return null; } }).filter((h) => h && h !== host && !host.endsWith("." + h)))].slice(0, 14),
    models: files.filter((r) => /\.(glb|gltf|hdr|ktx2|exr|drc|splinecode|riv|lottie)(\?|$)/i.test(r.url)).map((r) => r.url.replace(/^https?:\/\/[^/]+/, "").slice(0, 80)).slice(0, 8),
    video: files.filter((r) => r.type === "Media" || /\.(mp4|webm)(\?|$)/i.test(r.url)).map((r) => ({ KB: Math.round(r.bytes / 1024), url: r.url.replace(/^https?:\/\/[^/]+/, "").slice(0, 80) })).slice(0, 4),
  };
  result.css = css;
  const found = new Map();
  const note = (name, how) => { const e = found.get(name) || new Set(); e.add(how); found.set(name, e); };
  for (const g of desktop.libs) note(g.replace(/\s+(r?[\d.]+)$/, "").replace(/^gsap$/i, "GSAP").replace(/^Three$/i, "three.js"), "runtime");
  for (const n of desktop.domLibs) note(n, "dom");
  for (const [n, re] of URL_HINTS) if (re.test(scriptUrls)) note(n, "script url");
  for (const [n, re] of STRONG) if (re.test(scriptText)) note(n, "bundle");
  result.libsDetail = [...found.entries()].map(([name, how]) => ({ name, evidence: [...how], confidence: how.has("runtime") || how.has("script url") ? "high" : "medium" })).sort((a, b) => (a.confidence === b.confidence ? 0 : a.confidence === "high" ? -1 : 1));
  result.libs = result.libsDetail.map((l) => `${l.name} (${l.evidence.join(", ")})`);
  result.performance = { lcp: desktop.probes?.lcp ?? null, cls: desktop.probes ? +desktop.probes.cls.toFixed(3) : null, longTasks: desktop.probes?.longTasks ?? null, longestTaskMs: desktop.probes?.longest ?? null, canvasContexts: desktop.probes?.ctx ?? [] };
  result.behaviour = { listeners: desktop.probes?.listeners ?? {}, waapiCalls: desktop.probes?.waapi ?? 0, audioContexts: desktop.probes?.audio ?? 0, mediaQueriesAsked: desktop.probes?.matchMedia ?? [] };

  /* ---- --explore: press the most likely next control, again and again, and keep a frame of every state that changes. Never types, never submits, never leaves the origin. */
  if (args.explore && !(result.guard?.blocked && !args.force)) {
    const max = args.explore === true ? 8 : Number(args.explore) || 8, dir = join(out, "explore");
    await mkdir(dir, { recursive: true });
    await load(desktopWidth);
    const seen = [], steps = [], formsSeen = new Set(), submitsSeen = new Set();
    let still = 0, silentUsed = 0, stopped = `reached ${max} steps`;
    const origin = await evaluate("location.origin"), textNow = () => evaluate("(document.body?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 4000)");
    steps.push({ n: 0, label: "(start)", file: "explore/00-start.png", changedPct: 0 });
    await shot(join(dir, "00-start.png"));
    for (let i = 1; i <= max; i++) {
      const found = await run(exploreInPage, seen);
      found.forms.forEach((x) => formsSeen.add(x)); found.submits.forEach((x) => submitsSeen.add(x));
      const next = found.candidates[0];
      if (!next) { stopped = found.submits.length ? "only a form submit is left (never pressed)" : "nothing left to press"; break; }
      seen.push(next.sig);
      if (next.silent && silentUsed < 2) {   // a consent banner: accept it, keep no frame, do not spend a step
        silentUsed++; i--;
        await mouse("mouseMoved", next.x, next.y); await pause(300); await mouse("mousePressed", next.x, next.y, { button: "left", clickCount: 1 }); await mouse("mouseReleased", next.x, next.y, { button: "left", clickCount: 1 });
        await pause(1200); continue;
      }
      const a = await grab(); await pause(500); const b = await grab(), ambient = pct((await diffPng(a, b, 240)).changed), textBefore = await textNow(), urlBefore = await evaluate("location.href");
      await mouse("mouseMoved", next.x, next.y); await pause(350); await mouse("mousePressed", next.x, next.y, { button: "left", clickCount: 1 }); await mouse("mouseReleased", next.x, next.y, { button: "left", clickCount: 1 });
      await pause(Number(args["click-wait"] ?? 1500));
      let urlAfter = await evaluate("location.href"), left = false;
      if (urlAfter !== urlBefore) {
        const sameOrigin = await evaluate("location.origin") === origin;
        if (!sameOrigin) { left = true; await call("Page.navigate", { url: urlBefore }); await pause(3000); await enter(); await pause(1500); }
        else await pause(1500);
      }
      const c = await grab(), changed = pct((await diffPng(b, c, 240)).changed), textChanged = (await textNow()) !== textBefore;
      const moved = !left && (changed > ambient + 1.5 || textChanged || urlAfter !== urlBefore);
      if (!moved) { still++; steps.push({ n: i, label: next.label, at: [next.x, next.y], why: next.why, changedPct: changed, effect: left ? "left the site (went back)" : "no visible change" }); if (still >= 4) { stopped = "four presses in a row changed nothing"; break; } continue; }
      still = 0;
      const slug = next.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || next.tag, file = `${String(i).padStart(2, "0")}-${slug}.png`;
      await shot(join(dir, file));
      steps.push({ n: i, label: next.label, at: [next.x, next.y], why: next.why, changedPct: changed, urlChanged: urlAfter !== urlBefore ? urlAfter.replace(origin, "") : undefined, text: (await textNow()).slice(0, 140), file: `explore/${file}` });
    }
    result.explore = { steps, stopped, formsSeen: [...formsSeen], submitsSeen: [...submitsSeen], rule: "clicked only; never typed, never submitted a form, never left the origin" };
    console.log(`explore: ${steps.filter((x) => x.file).length - 1} state(s) beyond the start; stopped because ${stopped}${formsSeen.size ? `; form fields seen (not filled): ${[...formsSeen].slice(0, 5).join(", ")}` : ""}`);
  }

  await writeFile(join(out, "teardown.json"), JSON.stringify(result, null, 2) + "\n");
  await writeFile(join(out, "teardown.md"), cardDraft(result, desktopWidth));

  /* ---- the scroll as a filmstrip the gates accept (needs the live URL and sibling skill awwwards-3d) */
  if (result.guard?.blocked && !args.force) console.log("note: strip skipped because the page is a bot wall (--force records it anyway).");
  else if (!args["no-strip"] && args.url) {
    const here = dirname(fileURLToPath(import.meta.url));
    const shoot = [join(here, "..", "..", "awwwards-3d", "scripts", "shoot.mjs"), join(here, "shoot.mjs")].find(existsSync);
    const forward = ["click-text", "click", "remove", "wait-for", "do", "do-wait", "click-timeout"].flatMap((k) => (typeof args[k] === "string" ? [`--${k}`, args[k]] : []));
    const strip = (name, frames, extra = []) => new Promise((done) => spawn(process.execPath, [shoot, "--url", url, "--clean", "--frames", String(frames), "--wheel", "auto", "--out", join(out, `${name}-frames`), "--sheet", join(out, `${name}.png`), "--settle", String(settle), ...forward, ...extra], { stdio: "inherit" }).on("exit", done));
    if (shoot) {
      console.log("recording the scroll with shoot.mjs…");
      await strip("strip", 16);
      if (args.deep && widths.length > 1) await strip(`strip-${widths[widths.length - 1]}`, 12, ["--width", String(widths[widths.length - 1]), "--height", String(heightFor(widths[widths.length - 1]))]);
    } else console.log("note: awwwards-3d/scripts/shoot.mjs not found next to this skill; record the scroll yourself: shoot.mjs --url … --clean --frames 16 --wheel auto --sheet strip.png");
  }
  console.log(`\nteardown of ${host} written to ${out}\n  teardown.md   a draft library card: read it first\n  teardown.json everything measured\n  hero-*.png, nojs.png, hover/*, strip.png`);
  ws.close();
} catch (error) {
  const message = String(error.message ?? error);
  console.error(message);
  console.error(/Chrome did not start|devtools socket failed/i.test(message)
    ? "HINT: set CHROME_PATH to a working Chrome/Chromium binary or install Google Chrome"
    : /timed out|got no answer/i.test(message)
      ? "HINT: retry with a higher --timeout (e.g. --timeout 180000) or check the URL loads"
      : "HINT: check the URL/--dir is reachable, then rerun (use --wait-for or a higher --settle for slow pages)");
  code = 1;
} finally {
  proc.kill(); server?.close();
  await pause(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
process.exit(code);

/* ------------------------------------------------------------------ the card draft */

function exploreSection(r) {
  const e = r.explore; if (!e) return "";
  const rows = e.steps.map((x) => `| ${x.n} | ${x.label} | ${x.effect ?? "changed " + x.changedPct + "% of the screen"}${x.urlChanged ? " → " + x.urlChanged : ""} | ${x.file ? "`" + x.file + "`" : "—"} | ${x.text ? x.text.replace(/\|/g, "/") : ""} |`);
  return `\n## States reached with --explore (${e.rule})\n\n| step | pressed | what happened | frame | text on screen |\n| --- | --- | --- | --- | --- |\n${rows.join("\n")}\n\n- Stopped because: ${e.stopped}.${e.formsSeen.length ? `\n- Form fields seen, **not filled**: ${e.formsSeen.join(", ")}. A real form needs your own \`--do\` with \`type\`.` : ""}${e.submitsSeen.length ? `\n- Submit buttons seen, **never pressed**: ${e.submitsSeen.join(", ")}.` : ""}\n- Skipped on purpose: controls that delete, pay or log out, links to other sites, cookie and language switches, and any text field or submit.\n- The pressing order is a heuristic (next-step wording, buttons, centre of the screen); check the frames, a different branch may exist. **To see a branch or an end screen this run did not reach, record it yourself**: \`shoot.mjs --steps states.json\` (click, dblclick, type, key by selector, label or [x,y]) or \`--do\` here; say in the card what was not seen.\n`;
}

function guardNotes(r) {
  const out = [];
  if (r.guard?.blocked) out.push(`> **BLOCKED.** Chrome was served a bot wall ("${r.guard.blocked.title}"), so nothing below describes the site. Do not turn this into a card.`);
  if (r.guard?.gate) out.push(`> **GATE NOT OPENED.** The first screen is an entry gate (${r.guard.gate.label ? `"${r.guard.gate.label}"` : `"${r.guard.gate.text}"`}); every figure below measures the gate. Re-run with --click-text / --do.`);
  if (r.entry) out.push(`> **Measured after:** ${Object.entries(r.entry).map(([k, v]) => `\`--${k} ${v}\``).join(" ")}. Weights and requests are post-entry; the gate alone weighs less.`);
  return out.length ? out.join("\n") + "\n\n" : "";
}

function cardDraft(r, w) {
  const d = r.widths[w], list = (a) => (a && a.length ? a : []);
  const t = (rows, head) => (rows.length ? `${head}\n${rows.join("\n")}\n` : "");
  const small = r.widths[widths[widths.length - 1]];
  const sigRows = list(d.type.byVolume).slice(0, 8).map((s) => `| ${s.family} | ${s.size} | ${s.weight} | ${s.tracking} | ${s.leading} | ${s.transform !== "none" ? s.transform : ""}${s.italic === "italic" ? " italic" : ""} | ${s.tags.join(", ")} | ${s.contrast ?? "—"} | ${s.sample.replace(/\|/g, "/")} |`);
  const hexRows = (rows) => list(rows).map(([c, n]) => `\`${c}\``).join(" · ") || "—";
  const hoverWhat = (h) => Object.keys(h.changed).length ? Object.entries(h.changed).map(([k, v]) => `${k}: ${v[0]} → ${v[1]}`).join("; ").slice(0, 200)
    : h.pseudoChanged?.length ? `pseudo-element changes (${h.pseudoChanged.join(", ")})` : h.childrenChanged ? `children changed (${h.childrenChanged})`
    : h.pixelsChangedPct >= 0.5 ? "changes outside computed style (SVG, canvas, background or text swap)" : "no visible change";
  const hoverRows = list(d.interaction.hover).map((h) => h.error ? `| ${h.kind} | ${h.sel} | (${h.error}) |  |  |` : `| ${h.kind} | ${h.label || h.sel} | ${hoverWhat(h)} | ${h.pixelsChangedPct}% | ${h.transition} |`);
  const kb = d.keyboard?.summary, kbRows = list(d.keyboard?.stops).filter(Boolean).slice(0, 10).map((f) => `| ${f.tag} | ${f.label || "—"} | ${f.outline} | ${f.visibleIndicator ? "yes" : "**no**"} | ${f.crop ? `\`${f.crop}\`` : ""} |`);
  const overlays = [...list(d.overlays), ...list(d.overlaysAfterScroll), ...list(d.overlaysAfterDeep)].filter((o, i, a) => a.findIndex((q) => q.sel === o.sel) === i);
  const vars = Object.entries(r.css.customProperties).slice(0, 24).map(([k, v]) => `\`${k}: ${v}\``).join("  ");
  return `# ${r.host} — (write the mechanism in one sentence, no style words)

> Draft written by \`teardown.mjs\` on ${r.captured}. **Measured** facts are filled in; every "—" and every
> "(you)" is something only a person can judge. Strings are cut to 80 characters; nothing is copied.

${guardNotes(r)}- **id:** \`site-${r.host.replace(/[^a-z0-9]+/gi, "-")}\` · **kind:** site · **url:** ${r.url} · **captured:** ${r.captured}
- **surface:** (you) · **axes:** (you: style · realism 0–4 · layout paradigm · motion philosophy)
- **tech seen:** ${r.libs.join(", ") || "—"} ${d.probes?.ctx?.length ? `· canvas contexts: ${d.probes.ctx.join(", ")}` : ""}

## Mechanism (you)
—

## First viewport
- **H1:** "${d.text.h1 || "—"}" · **CTAs:** ${list(d.content.ctas).map((c) => `"${c}"`).join(", ") || "—"} · **nav:** ${list(d.content.navLabels).map((c) => `"${c}"`).join(", ") || "—"}
- Screens: \`hero-${w}.png\`${widths.slice(1).map((x) => `, \`hero-${x}.png\``).join("")}. Page is ${d.scroll.viewports} viewports tall, ${d.layout.sections} sections. Scroll: **${d.scroll.kind}**.
- What is *not* there (no hero? no nav?): (you)

## Journey or states (you)
Open \`strip.png\` (if recorded) and list the states in order.
${t(list(d.content.headings).slice(0, 14).map((h) => `- ${h.level}: ${h.text}`), "\nHeadings seen (structure only):")}
## Layout and navigation
- Max container ~${d.shape.maxContainer || "—"}px · breakpoints ${r.css.breakpoints.join(", ") || "—"}px · section padding ${list(d.shape.sectionPadding).map(([p]) => p).join("; ") || "—"} · gaps ${list(d.shape.gaps).map(([p]) => p).join(", ") || "—"}
- Fixed/sticky: ${list(d.layout.fixed).slice(0, 6).map((f) => `${f.sel} (${f.position}, ${f.rect.w}×${f.rect.h})`).join("; ") || "none"}
- At ${widths[widths.length - 1]}px: menu button ${small?.interaction.menuButton ? `\`${small.interaction.menuButton.sel}\`` : "not found"}; horizontal overflow ${small?.scroll.overflowX ? "**yes**" : "no"}

## Type, colour, material
Type as used (grouped by identical style; \`contrast\` against the nearest solid background):

| family | size | weight | tracking | leading | case | tags | contrast | sample |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${sigRows.join("\n")}

- Sizes in use: ${list(d.type.distinctSizes).join(", ")}
- Text colours (by volume): ${hexRows(d.colors.text)}
- Backgrounds (by area): ${hexRows(d.colors.backgrounds)} · body ${d.colors.bodyBg ? `\`${d.colors.bodyBg}\`` : "—"}
- Borders: ${hexRows(d.colors.borders)}
- Radii: ${list(d.shape.radii).map(([x, n]) => `${x} ×${n}`).join(", ") || "none"} · shadows: ${list(d.shape.shadows).map(([x]) => x).slice(0, 3).join(" | ") || "none"}
- Blend / filters: ${[...list(d.shape.blends), ...list(d.shape.filters)].map(([x]) => x).join(", ") || "—"}
- Fonts loaded: ${list(r.widths[w].fonts).map((f) => `${f.family} ${f.weight}${f.style !== "normal" ? " " + f.style : ""}`).join(", ") || "—"} ${r.css.fontFaces.length ? `· font-display: ${[...new Set(r.css.fontFaces.map((f) => f.display || "auto"))].join("/")}` : ""}
- CSS custom properties: ${vars || "—"}
- (you) Palette logic and what the material reads as: —

## How it is made
- Libraries: ${r.libs.join(", ") || "none detected"} · WebGL/canvas: ${d.media.canvases.length ? d.media.canvases.map((c) => `${c.w}×${c.h} ${c.position}`).join(", ") : "none"} ${r.performance.canvasContexts.length ? `(${r.performance.canvasContexts.join(", ")})` : ""}
- Heavy assets: ${r.network.models.join(", ") || "no 3D/model files"} · video: ${r.network.video.map((v) => `${v.KB}KB`).join(", ") || "none"}
- Weight: ${r.network.requests} requests, ${r.network.totalKB} KB (${Object.entries(r.network.byType).map(([k, v]) => `${k} ${v.n}/${v.KB}KB`).join(", ")}); third parties: ${r.network.thirdParty.join(", ") || "none"}
- (you) What carries each important image and how a person without Blender reaches it: —

## Motion and interaction
- CSS transitions (property duration easing): ${list(d.motion.transitions).slice(0, 5).map(([x, n]) => `\`${x}\` ×${n}`).join("; ") || "—"}
- CSS animations: ${list(d.motion.animations).slice(0, 5).map(([x, n]) => `\`${x}\` ×${n}`).join("; ") || "—"} · @keyframes ${r.css.keyframeCount}${r.css.keyframes.length ? ` (${r.css.keyframes.slice(0, 8).join(", ")})` : ""}
- Durations in CSS: ${r.css.durations.map(([x, n]) => `${x}×${n}`).join(", ") || "—"} · easings: ${r.css.easings.map(([x, n]) => `${x}×${n}`).join(", ") || "—"}
- Ambient life: ${d.motion.ambientPixelsChangedPct}% of pixels change in 1.2 s with nobody touching it${d.motion.ambientPixelsChangedPct < 0.3 ? " (static at rest)" : " (the page moves on its own)"}
- JS-driven: ${d.motion.gsap ? `GSAP, ${d.motion.gsap.tweens} tweens alive · ` : ""}rAF ${d.motion.rafPerSecondAtIdle}/s at idle (${d.motion.rafPerSecondAtIdle > 20 ? "a render loop runs while nothing happens" : "no constant loop"}) · WAAPI calls ${r.behaviour.waapiCalls} · audio contexts ${r.behaviour.audioContexts}
- Listeners registered: ${Object.entries(r.behaviour.listeners).map(([k, v]) => `${k}×${v}`).join(", ") || "—"}
- Features in CSS: ${r.css.features.join(", ") || "—"}
- **Cursor:** ${d.interaction.customCursor.followers.length ? `custom — followed the pointer: ${d.interaction.customCursor.followers.join(", ")}` : d.interaction.customCursor.hidesNative ? "native hidden somewhere (cursor:none), no follower found" : d.interaction.customCursor.maybeDrawnInCanvas ? "native in CSS, but a pointer listener and a full-viewport canvas exist: **the pointer may be drawn inside the canvas** (move the mouse and look)" : "native"} · values in use: ${list(d.interaction.cursors).map(([c, n]) => `${c}×${n}`).join(", ")}
- **Hover** (computed diff; crops in \`hover/\`):

| kind | element | what changes | pixels | transition |
| --- | --- | --- | --- | --- |
${hoverRows.join("\n") || "| — | — | — | — | — |"}

- **Keyboard** (10 Tab presses): reached ${kb?.reached ?? "—"} stops, focus lost ${kb?.lostFocus ?? "—"}×, ${kb?.withoutVisibleIndicator ?? "—"} with no visible focus change (no outline or shadow, and ≤0.5% of the pixels around it differ with and without focus; ${kb?.checkedByPixels ?? 0} checked by pixels); first stop: ${kb?.firstStop ? `"${kb.firstStop}"` : "—"}

| tag | label | outline | visible | crop |
| --- | --- | --- | --- | --- |
${kbRows.join("\n") || "| — | — | — | — | — |"}

- (you) Feel of the easing, weight, anticipation, overshoot, what the cursor *means*: —

${deepSection(r, d, w)}${exploreSection(r)}
## Take / do not take (you)
- **Take:** —
- **Do not take:** the skin, assets, layout, copy.

## Known weaknesses (measured)
- LCP ${r.performance.lcp ? `${r.performance.lcp.at}ms (${r.performance.lcp.tag ?? "?"})` : "—"} · CLS ${r.performance.cls ?? "—"} · long tasks ${r.performance.longTasks ?? "—"} (longest ${r.performance.longestTaskMs ?? "—"}ms)
- No-JS: ${r.noJs.chars} characters of text${r.noJs.h1 ? `, h1 "${r.noJs.h1}"` : ", no h1"} (\`nojs.png\`) · reduced motion: ${r.reducedMotion.runningAnimations} animations running, rAF ${r.reducedMotion.rafPerSecondAtIdle}/s, ${r.reducedMotion.pixelsChangedPct}% of pixels change in 1.2 s → **${r.reducedMotion.verdict}**
- Overlays over the page: ${overlays.length ? overlays.map((o) => `${o.sel} "${o.label}" (${o.reason})`).join("; ") + (overlays.some((o) => o.reason !== "docked to an edge") ? " — **pop-ups like these cover the scroll strip; re-run with `--remove` for them**" : " — docked UI, probably part of the design") : "none seen"}
- Accessibility basics: h1×${d.a11y.h1} · images without alt ${d.a11y.imgsWithoutAlt} · buttons without a name ${d.a11y.buttonsWithoutName} · links without a name ${d.a11y.linksWithoutName} · skip link ${d.a11y.skipLink ? "yes" : "no"} · landmarks ${Object.entries(d.layout.landmarks).filter(([, v]) => v).map(([k]) => k).join(", ") || "none"}
`;
}

function deepSection(r, d, w) {
  const sc = d.scrollytelling;
  if (!sc) return "## Scroll, cursor and chrome (not measured)\nRun again with `--deep` for the scroll sampled step by step, the cursor catalogue, the footer and the open mobile menu.\n";
  const rows = sc.classification.map((c) => `| ${c.kind} | ${c.confidence} | ${c.evidence} |`);
  const trig = (sc.scrollTriggers || []).slice(0, 14).map((t) => `| ${t.trigger ?? "—"} | ${t.start}–${t.end} | ${t.pin ? "pin" : ""} | ${t.scrub === false ? "" : `scrub ${t.scrub}`} | ${t.snap ? "snap" : ""} |`);
  const stepRows = sc.steps.map((x) => `${x.pct}%·${x.pixelsChangedPct}px·${x.newRequests}req`).join("  ");
  const cur = (d.interaction.cursorCatalogue || []).map((c) => `| ${c.kind} | ${c.label || "—"} | \`${c.crop}\` |`);
  const ds = r.duringScroll;
  return `## Scroll behaviour (measured with --deep; the classification is a guess with its evidence, look at the strip)

| what it looks like | confidence | evidence |
| --- | --- | --- |
${rows.join("\n")}

- Files fetched *while scrolling*: ${ds ? `${ds.requests} requests, ${ds.KB} KB (${Object.entries(ds.byType).map(([k, v]) => `${k} ${v}`).join(", ") || "none"})` : "—"}
- Per wheel step (scroll% · % of pixels that changed · new requests): ${stepRows}
${trig.length ? `\nScrollTrigger instances (${sc.scrollTriggers.length}):\n\n| trigger | start–end (px) | pin | scrub | snap |\n| --- | --- | --- | --- | --- |\n${trig.join("\n")}\n` : ""}
## Cursor catalogue (crops of the pointer over each kind of target)

${cur.length ? `| target | label | crop |\n| --- | --- | --- |\n${cur.join("\n")}\n` : "—"}
${d.interaction.followerLagMs !== undefined ? `- Follower lag: ${d.interaction.followerLagMs}${typeof d.interaction.followerLagMs === "number" ? " ms to reach the pointer" : ""}` : "- No DOM follower to time"}

## Chrome seen
- Footer: ${d.footerShot ? `\`${d.footerShot}\`` : "not captured (virtual scroll or no bottom)"}
- Mobile menu open: ${Object.entries(r.widths).filter(([k, v]) => k != w && v.menuOpenShot).map(([k, v]) => `\`${v.menuOpenShot}\``).join(", ") || "not captured (no menu button found)"} · small-width strip: \`strip-${widths[widths.length - 1]}.png\` if recorded
`;
}
