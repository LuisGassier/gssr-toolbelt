#!/usr/bin/env node
// Teardown: measure a live page the way a person would take it apart with DevTools, and write it
// down as data. No dependencies, Node 22+, real headless Chrome (CHROME_PATH overrides discovery).
//
//   node teardown.mjs --url https://example.com                 # -> .awwwards/refs/<host>/
//   node teardown.mjs --dir ./dist --page index.html             # your own build, served locally
//   node teardown.mjs --url … --out refs/site --widths 1440,768,390 --hover 8 --no-strip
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
  console.error("usage: teardown.mjs (--url U | --dir D [--page P]) [--out DIR] [--widths 1440,390] [--hover 6] [--settle 2500] [--no-strip] [--keep-banners]");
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
if (!chrome) { console.error("Chrome not found; set CHROME_PATH"); process.exit(2); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".hdr": "application/octet-stream", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json" };
let server, url = args.url;
if (args.dir) {
  const root = resolve(args.dir);
  server = createServer(async (req, res) => {
    const file = resolve(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    try { res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  url = `http://127.0.0.1:${server.address().port}/${args.page ?? "index.html"}`;
}
const host = new URL(url).hostname.replace(/^www\./, "") || "local";
const out = resolve(typeof args.out === "string" ? args.out : join(".awwwards", "refs", host.replace(/[^a-z0-9.-]/gi, "-")));
await mkdir(join(out, "hover"), { recursive: true });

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
  const label = (e) => cut(e.innerText || e.getAttribute("aria-label") || e.getAttribute("title") || e.querySelector("img[alt]")?.alt || "", 60);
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

  /* hover candidates: navigation, the loudest actions, cards that look clickable, an image link */
  const pick = [];
  const add = (e, kind) => { if (e && e.getBoundingClientRect().height <= vh * 0.5 && !pick.some((p) => p.e === e || p.e.contains(e) || e.contains(p.e))) pick.push({ e, kind }); };
  [...document.querySelectorAll("header a, nav a")].filter(shown).slice(0, 2).forEach((e) => add(e, "nav"));
  interactive.filter((e) => ["A", "BUTTON"].includes(e.tagName) && parse(style(e).backgroundColor)?.a > 0.5 && e.getBoundingClientRect().width * e.getBoundingClientRect().height > 2000)
    .sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height).slice(0, 2).forEach((e) => add(e, "action"));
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
  const ctas = interactive.filter((e) => ["A", "BUTTON"].includes(e.tagName) && parse(style(e).backgroundColor)?.a > 0.5 && shown(e)).map((e) => label(e)).filter(Boolean).slice(0, 6);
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
    libs: libsGlobal,
    a11y: { h1: document.querySelectorAll("h1").length, imgsWithoutAlt: imgs.filter((i) => !i.hasAttribute("alt")).length, buttonsWithoutName: [...document.querySelectorAll("button")].filter((b) => !(b.innerText || b.getAttribute("aria-label") || b.getAttribute("title") || "").trim()).length, linksWithoutName: [...document.querySelectorAll("a[href]")].filter((a) => !(a.innerText || a.getAttribute("aria-label") || a.getAttribute("title") || a.querySelector("img[alt]")?.alt || "").trim()).length, skipLink: !!document.querySelector("a[href^='#main'], a[href^='#content'], a.skip, a[class*=skip]"), htmlLang: !!document.documentElement.lang },
    text: { chars: cut(document.body.innerText || "", 100000).length, h1: cut(document.querySelector("h1")?.innerText, 100) },
    probes: window.__td ? { ...window.__td, ctx: [...new Set(window.__td.ctx)] } : null,
    /* CSS that never crossed the network: <style> tags and constructed sheets (linked sheets are read from the network) */
    inlineCss: [...document.querySelectorAll("style")].map((t) => t.textContent).concat([...document.adoptedStyleSheets].map((sh) => { try { return [...sh.cssRules].map((r) => r.cssText).join("\n"); } catch { return ""; } })).join("\n").slice(0, 2_000_000),
  };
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
  const r = e.getBoundingClientRect();
  return { own, kids, transition: s.transitionProperty + " " + s.transitionDuration + " " + s.transitionTimingFunction, box: { x: r.x, y: r.y, w: r.width, h: r.height } };
}

/* ------------------------------------------------------------------ analysing what the network carried */

const MOTION_FEATURES = {
  "scroll-driven animation": /animation-timeline|scroll-timeline|view-timeline/, "view transitions": /view-transition/, "@property": /@property/, "backdrop-filter": /backdrop-filter/, "mix-blend-mode": /mix-blend-mode/,
  "clip-path": /clip-path/, "mask": /mask(-image)?\s*:/, "perspective / 3D": /perspective\s*:|preserve-3d/, "prefers-reduced-motion": /prefers-reduced-motion/, "hover/pointer media queries": /\((any-)?(hover|pointer)\s*:/,
  ":focus-visible": /:focus-visible/, "container queries": /@container/, "modern colour (oklch/lab/color-mix)": /oklch\(|oklab\(|lab\(|color-mix\(/, "scroll-snap": /scroll-snap-type/, "text-wrap balance/pretty": /text-wrap\s*:\s*(balance|pretty)/,
  "custom cursor (cursor:none)": /cursor\s*:\s*none/, "will-change": /will-change/,
};
const SCRIPT_SIGNATURES = [
  ["GSAP", /\bgsap\b|TweenMax|TweenLite/], ["ScrollTrigger", /ScrollTrigger/], ["SplitText", /SplitText/], ["Lenis", /\blenis\b|Lenis/i], ["Locomotive Scroll", /locomotive/i], ["three.js", /WebGLRenderer|THREE\.|three\/build/],
  ["react-three-fiber", /@react-three\/fiber|react-three-fiber/], ["Framer Motion / motion", /framer-motion|motion\/react|useMotionValue/], ["Barba.js", /barba/i], ["Swiper", /swiper/i], ["Lottie", /lottie|bodymovin/i],
  ["PixiJS", /PIXI\.|pixi\.js/], ["OGL", /\bogl\b/i], ["Rive", /@rive-app|rive-canvas/], ["Spline", /@splinetool|spline-viewer/], ["Theatre.js", /@theatre\//], ["anime.js", /anime\.min|animejs/], ["p5.js", /p5\.js|p5\.min/], ["WebGPU", /navigator\.gpu/],
  ["Draco / KTX2 / GLTF", /DRACOLoader|KTX2Loader|GLTFLoader/], ["Howler / Web Audio", /Howl\b|howler|AudioContext/], ["Matter.js", /matter-js|Matter\./],
];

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
  await call("Page.addScriptToEvaluateOnNewDocument", { source: `(${installProbes.toString()})()` });

  /* the network of the first pass: what a visit costs, and the CSS and scripts to read */
  const requests = new Map(), bodies = { css: [], js: [] };
  let recording = true;
  handlers.push(async (method, p) => {
    if (!recording) return;
    if (method === "Network.responseReceived") requests.set(p.requestId, { url: p.response.url, type: p.type, status: p.response.status, mime: p.response.mimeType, bytes: 0 });
    if (method === "Network.loadingFinished" && requests.has(p.requestId)) {
      const r = requests.get(p.requestId); r.bytes = p.encodedDataLength;
      if ((r.type === "Stylesheet" || r.type === "Script") && r.bytes < 3_000_000 && !r.url.startsWith("data:")) {
        try { const b = await call("Network.getResponseBody", { requestId: p.requestId }); (r.type === "Stylesheet" ? bodies.css : bodies.js).push({ url: r.url, text: b.base64Encoded ? "" : b.body }); } catch { /* evicted */ }
      }
    }
  });

  const shot = async (file, clip) => { const { data } = await call("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); await writeFile(file, Buffer.from(data, "base64")); };
  const load = async (width, { noJs = false, reduced = false } = {}) => {
    const height = heightFor(width);
    await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await call("Emulation.setScriptExecutionDisabled", { value: noJs });
    await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
    await call("Page.navigate", { url });
    const started = Date.now();
    while (!(await evaluate("document.readyState === 'complete'"))) { if (Date.now() - started > timeout) throw new Error("timed out loading the page"); await pause(200); }
    if (!noJs) await evaluate("document.fonts.ready.then(() => true)");
    await pause(settle);
    return height;
  };
  const mouse = (type, x, y, extra = {}) => call("Input.dispatchMouseEvent", { type, x, y, ...extra });

  const result = { url, host, captured: new Date().toISOString().slice(0, 10), tool: "teardown.mjs", widths: {}, note: "Strings are cut to 80 characters. Measured, not copied." };

  /* ---- desktop pass: everything, with the network recorded */
  const opts = { clean: !args["keep-banners"], hover: hoverMax };
  const desktopWidth = widths[0];
  const dh = await load(desktopWidth);
  recording = false; // the passes below would double-count requests
  const idleFrames = async () => { const a = await evaluate("window.__td ? window.__td.rafCalls : 0"); await pause(2000); const b = await evaluate("window.__td ? window.__td.rafCalls : 0"); return Math.round((b - a) / 2); };
  const desktop = await evaluate(`(${collectInPage.toString()})(${JSON.stringify(opts)})`);
  desktop.motion.rafPerSecondAtIdle = await idleFrames();
  await shot(join(out, `hero-${desktopWidth}.png`));

  /* cursor: does anything follow the pointer? */
  const rects = async () => evaluate(`[...document.querySelectorAll("[data-td-cursor]")].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute("data-td-cursor"), Math.round(r.x), Math.round(r.y)]; })`);
  const before = await rects();
  await mouse("mouseMoved", 160, 160); await pause(350); await mouse("mouseMoved", Math.round(desktopWidth * 0.62), Math.round(dh * 0.55)); await pause(900);
  const after = await rects();
  const followers = after.filter(([id, x, y]) => { const b = before.find((q) => q[0] === id); return b && (Math.abs(b[1] - x) > 40 || Math.abs(b[2] - y) > 40); }).map(([id]) => desktop.interaction.cursorCandidates.find((c) => String(c.id) === id)?.sel);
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
  await evaluate("scrollTo(0, 0)"); await pause(600);

  /* hover: the computed-style diff and a before/after crop of each candidate */
  desktop.interaction.hover = [];
  for (const c of desktop.interaction.hoverCandidates) {
    try {
      await evaluate(`document.querySelector('[data-td="${c.id}"]').scrollIntoView({ block: "center" })`); await pause(250);
      await mouse("mouseMoved", 5, 5); await pause(500);
      const a = await evaluate(`(${snapshotInPage.toString()})(${c.id})`);
      if (!a) continue;
      const pad = 40, clip = { x: Math.max(0, a.box.x - pad), y: Math.max(0, a.box.y - pad), width: Math.min(desktopWidth, a.box.w + pad * 2), height: Math.min(dh, a.box.h + pad * 2) };
      if (clip.width < 8 || clip.height < 8) continue;
      await shot(join(out, "hover", `${c.id}-before.png`), clip);
      await mouse("mouseMoved", Math.round(a.box.x + a.box.w / 2), Math.round(a.box.y + a.box.h / 2)); await pause(650);
      const b = await evaluate(`(${snapshotInPage.toString()})(${c.id})`);
      await shot(join(out, "hover", `${c.id}-after.png`), clip);
      const diff = {};
      for (const k of Object.keys(a.own)) if (a.own[k] !== b.own[k]) diff[k] = [String(a.own[k]).slice(0, 60), String(b.own[k]).slice(0, 60)];
      const kids = Object.entries(a.kids).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(b.kids[k])).length;
      desktop.interaction.hover.push({ kind: c.kind, sel: c.sel, label: c.label, changed: diff, childrenChanged: kids, transition: a.transition.slice(0, 120), crops: [`hover/${c.id}-before.png`, `hover/${c.id}-after.png`] });
    } catch (e) { desktop.interaction.hover.push({ kind: c.kind, sel: c.sel, error: String(e.message).slice(0, 80) }); }
  }
  await mouse("mouseMoved", 5, 5);
  result.widths[desktopWidth] = desktop;

  /* ---- other widths: what is recomposed */
  for (const w of widths.slice(1)) {
    const h = await load(w);
    const d = await evaluate(`(${collectInPage.toString()})(${JSON.stringify({ ...opts, hover: 0 })})`);
    await shot(join(out, `hero-${w}.png`));
    result.widths[w] = { viewport: d.viewport, scroll: d.scroll, type: { byVolume: d.type.byVolume.slice(0, 6), distinctSizes: d.type.distinctSizes }, layout: d.layout, interaction: { menuButton: d.interaction.menuButton, interactiveCount: d.interaction.interactiveCount }, content: { navLabels: d.content.navLabels }, shape: d.shape };
  }

  /* ---- what other visitors get */
  await load(desktopWidth, { noJs: true });
  result.noJs = await evaluate(`({ chars: (document.body.innerText || "").length, h1: (document.querySelector("h1")?.innerText || "").replace(/\s+/g, " ").slice(0, 80), images: document.images.length })`);
  await shot(join(out, "nojs.png"));
  await load(desktopWidth, { reduced: true });
  result.reducedMotion = { runningAnimations: await evaluate("document.getAnimations().length"), rafPerSecondAtIdle: await idleFrames() };
  result.reducedMotion.stillDrawingEveryFrame = result.reducedMotion.rafPerSecondAtIdle > 20;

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
  result.libs = [...new Set([...desktop.libs, ...SCRIPT_SIGNATURES.filter(([, re]) => re.test(scriptText) || re.test(scriptUrls)).map(([n]) => n)])];
  result.performance = { lcp: desktop.probes?.lcp ?? null, cls: desktop.probes ? +desktop.probes.cls.toFixed(3) : null, longTasks: desktop.probes?.longTasks ?? null, longestTaskMs: desktop.probes?.longest ?? null, canvasContexts: desktop.probes?.ctx ?? [] };
  result.behaviour = { listeners: desktop.probes?.listeners ?? {}, waapiCalls: desktop.probes?.waapi ?? 0, audioContexts: desktop.probes?.audio ?? 0, mediaQueriesAsked: desktop.probes?.matchMedia ?? [] };

  await writeFile(join(out, "teardown.json"), JSON.stringify(result, null, 2) + "\n");
  await writeFile(join(out, "teardown.md"), cardDraft(result, desktopWidth));

  /* ---- the scroll as a filmstrip the gates accept (needs the live URL and sibling skill awwwards-3d) */
  if (!args["no-strip"] && args.url) {
    const here = dirname(fileURLToPath(import.meta.url));
    const shoot = [join(here, "..", "..", "awwwards-3d", "scripts", "shoot.mjs"), join(here, "shoot.mjs")].find(existsSync);
    if (shoot) {
      console.log("recording the scroll with shoot.mjs…");
      await new Promise((done) => spawn(process.execPath, [shoot, "--url", url, "--clean", "--frames", "16", "--wheel", "auto", "--out", join(out, "strip-frames"), "--sheet", join(out, "strip.png")], { stdio: "inherit" }).on("exit", done));
    } else console.log("note: awwwards-3d/scripts/shoot.mjs not found next to this skill; record the scroll yourself: shoot.mjs --url … --clean --frames 16 --wheel auto --sheet strip.png");
  }
  console.log(`\nteardown of ${host} written to ${out}\n  teardown.md   a draft library card: read it first\n  teardown.json everything measured\n  hero-*.png, nojs.png, hover/*, strip.png`);
  ws.close();
} catch (error) {
  console.error(String(error.message ?? error));
  code = 1;
} finally {
  proc.kill(); server?.close();
  await pause(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
process.exit(code);

/* ------------------------------------------------------------------ the card draft */

function cardDraft(r, w) {
  const d = r.widths[w], list = (a) => (a && a.length ? a : []);
  const t = (rows, head) => (rows.length ? `${head}\n${rows.join("\n")}\n` : "");
  const small = r.widths[widths[widths.length - 1]];
  const sigRows = list(d.type.byVolume).slice(0, 8).map((s) => `| ${s.family} | ${s.size} | ${s.weight} | ${s.tracking} | ${s.leading} | ${s.transform !== "none" ? s.transform : ""}${s.italic === "italic" ? " italic" : ""} | ${s.tags.join(", ")} | ${s.contrast ?? "—"} | ${s.sample.replace(/\|/g, "/")} |`);
  const hexRows = (rows) => list(rows).map(([c, n]) => `\`${c}\``).join(" · ") || "—";
  const hoverRows = list(d.interaction.hover).map((h) => h.error ? `| ${h.kind} | ${h.sel} | (${h.error}) |  |` : `| ${h.kind} | ${h.label || h.sel} | ${Object.keys(h.changed).length ? Object.entries(h.changed).map(([k, v]) => `${k}: ${v[0]} → ${v[1]}`).join("; ").slice(0, 200) : h.childrenChanged ? `children changed (${h.childrenChanged})` : "no visible change"} | ${h.transition} |`);
  const vars = Object.entries(r.css.customProperties).slice(0, 24).map(([k, v]) => `\`${k}: ${v}\``).join("  ");
  return `# ${r.host} — (write the mechanism in one sentence, no style words)

> Draft written by \`teardown.mjs\` on ${r.captured}. **Measured** facts are filled in; every "—" and every
> "(you)" is something only a person can judge. Strings are cut to 80 characters; nothing is copied.

- **id:** \`site-${r.host.replace(/[^a-z0-9]+/gi, "-")}\` · **kind:** site · **url:** ${r.url} · **captured:** ${r.captured}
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
- JS-driven: ${d.motion.gsap ? `GSAP, ${d.motion.gsap.tweens} tweens alive · ` : ""}rAF ${d.motion.rafPerSecondAtIdle}/s at idle (${d.motion.rafPerSecondAtIdle > 20 ? "a render loop runs while nothing happens" : "no constant loop"}) · WAAPI calls ${r.behaviour.waapiCalls} · audio contexts ${r.behaviour.audioContexts}
- Listeners registered: ${Object.entries(r.behaviour.listeners).map(([k, v]) => `${k}×${v}`).join(", ") || "—"}
- Features in CSS: ${r.css.features.join(", ") || "—"}
- **Cursor:** ${d.interaction.customCursor.followers.length ? `custom — followed the pointer: ${d.interaction.customCursor.followers.join(", ")}` : d.interaction.customCursor.hidesNative ? "native hidden somewhere (cursor:none), no follower found" : d.interaction.customCursor.maybeDrawnInCanvas ? "native in CSS, but a pointer listener and a full-viewport canvas exist: **the pointer may be drawn inside the canvas** (move the mouse and look)" : "native"} · values in use: ${list(d.interaction.cursors).map(([c, n]) => `${c}×${n}`).join(", ")}
- **Hover** (computed diff; crops in \`hover/\`):

| kind | element | what changes | transition |
| --- | --- | --- | --- |
${hoverRows.join("\n") || "| — | — | — | — |"}

- (you) Feel of the easing, weight, anticipation, overshoot, what the cursor *means*: —

## Take / do not take (you)
- **Take:** —
- **Do not take:** the skin, assets, layout, copy.

## Known weaknesses (measured)
- LCP ${r.performance.lcp ? `${r.performance.lcp.at}ms (${r.performance.lcp.tag ?? "?"})` : "—"} · CLS ${r.performance.cls ?? "—"} · long tasks ${r.performance.longTasks ?? "—"} (longest ${r.performance.longestTaskMs ?? "—"}ms)
- No-JS: ${r.noJs.chars} characters of text${r.noJs.h1 ? `, h1 "${r.noJs.h1}"` : ", no h1"} (\`nojs.png\`) · reduced motion: ${r.reducedMotion.runningAnimations} animations running, ${r.reducedMotion.stillDrawingEveryFrame ? "**still redrawing every frame**" : "calm"}
- Accessibility basics: h1×${d.a11y.h1} · images without alt ${d.a11y.imgsWithoutAlt} · buttons without a name ${d.a11y.buttonsWithoutName} · links without a name ${d.a11y.linksWithoutName} · skip link ${d.a11y.skipLink ? "yes" : "no"} · landmarks ${Object.entries(d.layout.landmarks).filter(([, v]) => v).map(([k]) => k).join(", ") || "none"}
`;
}
