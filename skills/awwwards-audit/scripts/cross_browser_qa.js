#!/usr/bin/env node
/**
 * cross_browser_qa.js - cross-browser QA matrix (Chromium/Chrome, Firefox, WebKit) for any URL.
 *
 * WHAT IT DOES
 *   For each requested engine x viewport (desktop + optional mobile emulation) it opens a FRESH
 *   browser context/page, waits for load + network idle + a settle delay, then records Measured
 *   evidence:
 *   - console errors, uncaught page errors, failed requests, HTTP >= 400 responses, page crashes
 *   - load timings (wall clock + Navigation Timing) and transferred payload (Resource Timing, lower bound)
 *   - document title, <html lang>, visible non-empty <h1> in the initial viewport, fonts + font errors
 *   - main CTA candidates in the initial viewport (generic heuristic: visible link/button, scored by
 *     size/background/button-like class, penalised inside <nav> or the top 12% of the viewport),
 *     hit-testing, guarded trial click
 *   - horizontal overflow (documentElement/body scrollWidth vs innerWidth) at top AND every scrolled
 *     state, with candidate culprit elements not clipped by an ancestor
 *   - every <canvas>: attributes, box, display/visibility/opacity, viewport coverage
 *   - forms: count, fields, visible fields, required fields, buttons
 *   - CSS/JS feature support map (backdrop-filter, color-mix, :has(), scroll-timeline, WebGL, ...)
 *   - optional axe-core scan at the top of every cell (--axe <axe.min.js>)
 *   - hero screenshot + one scrolled-state screenshot per --scroll-fractions / --steps /
 *     --scroll-selectors entry, all saved per engine/viewport
 *   - optional extra overflow-only probe widths on fresh pages (--widths)
 *   Writes <out>/cross-browser-report.json, <out>/cross-browser-report.md, <out>/screenshots/*.png.
 *
 * DEPENDENCIES
 *   Node.js 18+, Playwright (npm i playwright) with the engines you request installed:
 *     npx playwright install chromium firefox webkit      # or rely on channel "chrome"
 *   Playwright is resolved from require(), the current working directory, or NODE_PATH:
 *     NODE_PATH=/path/to/node_modules node cross_browser_qa.js --url ... --out ...
 *   Chromium launches channel "chrome" by default and falls back to bundled Chromium if that fails;
 *   pass --channel bundled to skip the Chrome channel. WebKit is the Safari ENGINE, not Safari.app;
 *   mobile is viewport + DPR 2 + touch emulation (isMobile omitted for Firefox, which does not
 *   support it), never a physical device. Everything here is headless-engine evidence.
 *
 * EXIT CODES
 *   0  run completed (default; even when findings exist)
 *   1  run completed with --fail-on-error and at least one cell/probe has a hard failure
 *   2  fatal error (bad arguments, missing dependency, no engine could launch, axe file unreadable,
 *      cannot write output)
 *
 * SECURITY / SCOPE
 *   - Read-only against the target apart from a guarded trial click on the primary CTA (the click
 *     event's default action is preventDefault-ed at window capture and the context is closed right
 *     after; site click handlers may still run - disable with --no-trial-click).
 *   - Only writes inside --out.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const TOOL = 'cross_browser_qa.js';
const VERSION = '1.0.0';

const ENGINE_NAMES = ['chromium', 'firefox', 'webkit'];
const DEFAULT_BROWSERS = ['chromium', 'webkit', 'firefox'];
const DEFAULT_AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const DEFAULT_SCROLL_FRACTIONS = [0.5];

const HELP = `
${TOOL} v${VERSION} - cross-browser QA matrix (Chromium/Chrome, Firefox, WebKit) with axe + screenshots

USAGE
  node cross_browser_qa.js --url <url> [options]

REQUIRED
  --url <url>                  Page to test (http://, https:// or file://)

OUTPUT
  --out <dir>                  Output directory (default: ./cross-browser-output)
  --slug <name>                Short site name for reports (default: derived from URL)
  Files: cross-browser-report.json, cross-browser-report.md, screenshots/<engine>-<viewport>-*.png

ENGINES
  --browsers <list>            Comma-separated: chromium, firefox, webkit (aliases: chrome -> chromium,
                               all = chromium,webkit,firefox). Default: ${DEFAULT_BROWSERS.join(',')}
  --channel <name>             Chromium channel: "chrome" (default), "msedge", or "bundled".
                               "bundled" uses Playwright's own Chromium. If the channel fails to
                               launch, the script records a note and falls back to bundled Chromium.
  --headed                     Run engines headed (default: headless)
  --no-trial-click             Skip the guarded trial click on the primary CTA (hit-test only)

VIEWPORTS
  --desktop <WxH>              Desktop viewport (default: 1440x900, DPR 1)
  --mobile <WxH|none>          Mobile viewport (default: 390x844, DPR 2, isMobile, hasTouch);
                               "none" disables the mobile pass
  --no-mobile                  Skip the mobile pass
  --widths <list>              Extra overflow-only probe widths (fresh page per width, top of page
                               only, viewport size only - no mobile emulation). Tokens are W or WxH.
                               Example: --widths 360,768,1024 or --widths 360x800,820x1180. Default: none

SCREENSHOTS / SCROLL STATES
  --scroll-fractions <list>    Comma-separated fractions of max scroll (0..1) to screenshot after the
                               hero. Default: ${DEFAULT_SCROLL_FRACTIONS.join(',')}
  --steps <n>                  Alternative to --scroll-fractions: n evenly spaced fractions after the
                               hero, i.e. i/(n+1) for i=1..n (e.g. --steps 3 -> 0.25,0.5,0.75)
  --scroll-selectors <list>    Comma-separated CSS selectors (no commas inside selectors); each is
                               scrolled to the top of the viewport and screenshotted. Example:
                               --scroll-selectors "#archivo,#encargo"
  --scroll-wait <ms>           Settle wait after each scroll before measuring/screenshotting (default: 1000)
  --settle <ms>                Extra wait after load/network-idle before checks (default: 2000)

AXE (optional; desktop top + mobile top for every engine)
  --axe <path>                 Path to axe-core axe.min.js (e.g. node_modules/axe-core/axe.min.js)
  --axe-tags <list>            Comma-separated axe tags (default: ${DEFAULT_AXE_TAGS.join(',')})

TIMING / EXIT
  --timeout <ms>               Navigation / action timeout (default: 45000)
  --fail-on-error              Exit 1 if any cell (or width probe) has a hard failure
  --help, -h                   Show this help
  --version                    Show version

HARD FAILURES (cell status "fail")
  navigation error, HTTP >= 400, console.error, uncaught pageerror, failed request, page crash,
  missing/empty <title> or <html lang>, no visible non-empty <h1> in the initial viewport,
  no visible/clickable primary CTA candidate, horizontal overflow at top or any scrolled state,
  a failed scroll state (e.g. selector not found), axe scan requested but failed to inject/run.

WARNINGS (cell status "warn" when no hard failure)
  axe violations present, or the guarded CTA trial click did not deliver a click event.

EXIT CODES
  0 completed · 1 completed + --fail-on-error + hard failure · 2 fatal error

EXAMPLES
  node cross_browser_qa.js --url http://127.0.0.1:4178/index.html --out ./qa/mariposa \\
    --slug mariposa --browsers webkit,firefox,chromium \\
    --axe /path/to/node_modules/axe-core/axe.min.js --scroll-fractions 0.5 \\
    --scroll-selectors "#archivo,#encargo" --fail-on-error

  node cross_browser_qa.js --url http://127.0.0.1:4176/index.html --browsers webkit --no-mobile \\
    --steps 3 --widths 360,768,1024
`;

/* ----------------------------------------------------------------------------
 * Argument parsing
 * ------------------------------------------------------------------------- */

function fatal(message) {
  const err = new Error(message);
  err.fatal = true;
  throw err;
}

function firstLine(err) {
  return String((err && err.message) || err || 'unknown error').split('\n').map(s => s.trim()).filter(Boolean)[0] || 'unknown error';
}

function parseViewport(text, flag) {
  const m = /^(\d{2,5})x(\d{2,5})$/i.exec(String(text).trim());
  if (!m) fatal(`${flag} expects WxH (e.g. 1440x900), got "${text}"\nHINT: pass ${flag} as WxH in pixels, e.g. --desktop 1440x900.`);
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (width < 200 || height < 200 || width > 6000 || height > 6000) {
    fatal(`${flag} viewport out of range (200..6000): "${text}"\nHINT: pass ${flag} between 200x200 and 6000x6000, e.g. --desktop 1440x900.`);
  }
  return { width, height };
}

function parseSingleInt(value, flag, { min = 0, max = 10000 } = {}) {
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) fatal(`${flag} expects one integer, got "${value}"\nHINT: pass ${flag} as a single integer between ${min} and ${max}.`);
  const n = Number(s);
  if (n < min || n > max) fatal(`${flag} value ${n} out of range (${min}..${max})\nHINT: pass ${flag} as a single integer between ${min} and ${max}.`);
  return n;
}

function parseMs(value, flag, allowZero = false) {
  if (!/^\d+$/.test(String(value).trim())) fatal(`${flag} expects milliseconds (integer), got "${value}"\nHINT: pass ${flag} as integer milliseconds in ${allowZero ? '0' : '1'}..600000, e.g. --timeout 45000.`);
  const n = Number(value);
  if (n > 600000 || (!allowZero && n < 1)) fatal(`${flag} out of range: ${value}\nHINT: pass ${flag} as integer milliseconds in ${allowZero ? '0' : '1'}..600000.`);
  return n;
}

function parseFloatList(text, flag) {
  const out = [];
  for (const part of String(text).split(',')) {
    const s = part.trim();
    if (!s) continue;
    const n = Number(s);
    if (!Number.isFinite(n) || n < 0 || n > 1) fatal(`${flag} expects fractions in 0..1, got "${part}"\nHINT: pass ${flag} as comma-separated fractions in 0..1, e.g. --scroll-fractions 0.25,0.5,0.75.`);
    out.push(n);
  }
  if (!out.length) fatal(`${flag} must list at least one fraction (e.g. 0.5)\nHINT: pass ${flag} with at least one fraction in 0..1, e.g. --scroll-fractions 0.5.`);
  return out;
}

function parseBrowsers(text) {
  const out = [];
  for (const raw of String(text).split(',')) {
    let s = raw.trim().toLowerCase();
    if (!s) continue;
    if (s === 'all') {
      for (const b of ['chromium', 'webkit', 'firefox']) if (!out.includes(b)) out.push(b);
      continue;
    }
    if (s === 'chrome') s = 'chromium';
    if (!ENGINE_NAMES.includes(s)) fatal(`--browsers: unknown engine "${raw}" (use chromium, firefox, webkit, or all)\nHINT: pass --browsers as comma-separated engines from chromium, firefox, webkit (or all), e.g. --browsers webkit,firefox.`);
    if (!out.includes(s)) out.push(s);
  }
  if (!out.length) fatal('--browsers must list at least one of chromium, firefox, webkit\nHINT: pass --browsers with at least one engine, e.g. --browsers chromium,webkit.');
  return out;
}

function parseWidths(text, defaultHeight) {
  const out = [];
  const seen = new Set();
  const raw = String(text).trim();
  if (raw === '' || /^none$/i.test(raw)) return out;
  for (const part of raw.split(',')) {
    const s = part.trim();
    if (!s) continue;
    let w;
    let h;
    const m = /^(\d{2,5})x(\d{2,5})$/i.exec(s);
    if (m) {
      w = Number(m[1]);
      h = Number(m[2]);
    } else if (/^\d{2,5}$/.test(s)) {
      w = Number(s);
      h = defaultHeight;
    } else {
      fatal(`--widths expects comma-separated widths as W or WxH (e.g. 360,768,1024 or 360x800), got "${part}"\nHINT: pass --widths as comma-separated widths like 360,768,1024 or 360x800, or "none".`);
    }
    if (w < 200 || w > 6000 || h < 200 || h > 6000) fatal(`--widths viewport out of range (200..6000): "${part}"\nHINT: pass --widths values between 200 and 6000 px, e.g. --widths 360,768,1024.`);
    const key = `${w}x${h}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ width: w, height: h });
    }
  }
  return out;
}

function parseSelectorList(text, flag) {
  const out = [];
  for (const part of String(text).split(',')) {
    const s = part.trim();
    if (s && !out.includes(s)) out.push(s);
  }
  if (!out.length) fatal(`${flag} must list at least one CSS selector (e.g. "#archivo,#encargo")\nHINT: pass ${flag} as comma-separated CSS selectors, e.g. --scroll-selectors "#archivo,#encargo".`);
  return out;
}

function parseArgs(argv) {
  const opts = {
    url: null,
    out: path.resolve('cross-browser-output'),
    slug: null,
    browsers: DEFAULT_BROWSERS.slice(),
    channel: 'chrome',
    headed: false,
    trialClick: true,
    desktop: { width: 1440, height: 900 },
    mobile: { width: 390, height: 844 },
    noMobile: false,
    widths: [],
    axe: null,
    axeTags: DEFAULT_AXE_TAGS.slice(),
    steps: null,
    scrollFractions: DEFAULT_SCROLL_FRACTIONS.slice(),
    fractionsExplicit: false,
    scrollSelectors: [],
    scrollWait: 1000,
    settle: 2000,
    timeout: 45000,
    failOnError: false,
    help: false,
    version: false,
  };

  const valueFlags = new Set([
    '--url', '--out', '--slug', '--browsers', '--channel', '--desktop', '--mobile', '--widths',
    '--axe', '--axe-tags', '--steps', '--scroll-fractions', '--scroll-selectors', '--scroll-wait',
    '--settle', '--timeout',
  ]);
  const boolFlags = new Set([
    '--headed', '--no-trial-click', '--no-mobile', '--fail-on-error', '--help', '-h', '--version',
  ]);

  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i];
    let inline = null;
    if (arg.startsWith('--') && arg.includes('=')) {
      const eq = arg.indexOf('=');
      inline = arg.slice(eq + 1);
      arg = arg.slice(0, eq);
    }
    if (boolFlags.has(arg)) {
      if (inline !== null) fatal(`${arg} does not take a value\nHINT: pass ${arg} as a plain flag without "=value" (see --help).`);
      if (arg === '--help' || arg === '-h') opts.help = true;
      else if (arg === '--version') opts.version = true;
      else if (arg === '--headed') opts.headed = true;
      else if (arg === '--no-trial-click') opts.trialClick = false;
      else if (arg === '--no-mobile') opts.noMobile = true;
      else if (arg === '--fail-on-error') opts.failOnError = true;
      continue;
    }
    if (!valueFlags.has(arg)) fatal(`Unknown argument: ${arg}\nHINT: run node cross_browser_qa.js --help for supported options and examples.`);
    let value;
    if (inline !== null) value = inline;
    else {
      if (i + 1 >= argv.length) fatal(`Missing value for ${arg}\nHINT: provide a value after ${arg} (e.g. ${arg} <value>); see --help.`);
      value = argv[++i];
    }
    switch (arg) {
      case '--url': opts.url = value; break;
      case '--out': opts.out = path.resolve(value); break;
      case '--slug': opts.slug = value; break;
      case '--browsers': opts.browsers = parseBrowsers(value); break;
      case '--channel': opts.channel = value; break;
      case '--desktop': opts.desktop = parseViewport(value, '--desktop'); break;
      case '--mobile':
        if (/^none$/i.test(value.trim())) opts.noMobile = true;
        else opts.mobile = parseViewport(value, '--mobile');
        break;
      case '--widths': opts.widths = parseWidths(value, opts.desktop.height); break;
      case '--axe': opts.axe = path.resolve(value); break;
      case '--axe-tags': opts.axeTags = value.split(',').map(s => s.trim()).filter(Boolean); break;
      case '--steps': opts.steps = parseSingleInt(value, '--steps', { min: 1, max: 30 }); break;
      case '--scroll-fractions':
        opts.scrollFractions = parseFloatList(value, '--scroll-fractions');
        opts.fractionsExplicit = true;
        break;
      case '--scroll-selectors': opts.scrollSelectors = parseSelectorList(value, '--scroll-selectors'); break;
      case '--scroll-wait': opts.scrollWait = parseMs(value, '--scroll-wait', true); break;
      case '--settle': opts.settle = parseMs(value, '--settle', true); break;
      case '--timeout': opts.timeout = parseMs(value, '--timeout'); break;
      default: fatal(`Unhandled flag ${arg}\nHINT: run node cross_browser_qa.js --help for supported options.`);
    }
  }
  if (opts.help || opts.version) return opts;
  if (!opts.url) fatal('--url <url> is required.\nHINT: pass a target URL, e.g. --url http://127.0.0.1:4178/index.html (http://, https:// or file://).');
  if (!/^(https?|file):\/\//i.test(opts.url)) fatal(`--url must start with http://, https:// or file:// (got "${opts.url}")\nHINT: pass a public http(s):// URL or a file:// path, e.g. --url https://example.com/.`);
  if (!opts.axeTags.length) fatal('--axe-tags must list at least one axe tag\nHINT: pass --axe-tags with at least one tag, e.g. --axe-tags wcag2a,wcag2aa.');
  if (opts.steps !== null && !opts.fractionsExplicit) {
    opts.scrollFractions = Array.from({ length: opts.steps }, (_, i) => Math.round(((i + 1) / (opts.steps + 1)) * 10000) / 10000);
  }
  return opts;
}

function slugFromUrl(u) {
  try {
    const x = new URL(u);
    const raw = (x.hostname.replace(/^www\./i, '') + x.pathname)
      .replace(/\/index\.html?$/i, '')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
    return raw || 'site';
  } catch (_) {
    return 'site';
  }
}

function buildScrollPlan(cfg) {
  const plan = [];
  for (const f of cfg.scrollFractions) {
    const pct = Math.round(f * 100);
    plan.push({ type: 'fraction', fraction: f, label: `scroll-${pct}` });
  }
  for (const sel of cfg.scrollSelectors) {
    const slug = sel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28) || 'section';
    plan.push({ type: 'selector', selector: sel, label: `at-${slug}` });
  }
  return plan;
}

/* ----------------------------------------------------------------------------
 * Dependency loading
 * ------------------------------------------------------------------------- */

function loadPlaywright() {
  try {
    return require('playwright');
  } catch (first) {
    for (const base of [__dirname, process.cwd()]) {
      try {
        const resolved = require.resolve('playwright', { paths: [base] });
        return require(resolved);
      } catch (_) { /* keep trying */ }
    }
    fatal(
      'Cannot load "playwright". Install it (npm i playwright) and the engines you need ' +
      '(npx playwright install chromium firefox webkit), run from a directory that has ' +
      'node_modules/playwright, or set NODE_PATH to that node_modules directory.\n' +
      'HINT: run `npm i playwright && npx playwright install chromium firefox webkit` (or set NODE_PATH=/path/to/node_modules), then re-run.\n' +
      `Original error: ${first.message}`
    );
  }
}

/* ----------------------------------------------------------------------------
 * In-page probes (serialized by Playwright; must be self-contained)
 * ------------------------------------------------------------------------- */

function inPageOverflow() {
  const round = (n) => Math.round(n * 10) / 10;
  const doc = document.documentElement;
  const vw = window.innerWidth;
  const sw = doc.scrollWidth;
  const bw = document.body ? document.body.scrollWidth : 0;
  const overflowBy = Math.max(0, Math.max(sw, bw) - vw);
  const hasOverflow = overflowBy > 1;
  const culprits = [];
  const descOf = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  };
  if (hasOverflow && document.body) {
    const all = document.body.querySelectorAll('*');
    const limit = Math.min(all.length, 5000);
    const skip = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, HEAD: 1, TITLE: 1, BASE: 1, NOSCRIPT: 1 };
    for (let i = 0; i < limit && culprits.length < 12; i++) {
      const el = all[i];
      if (skip[el.tagName]) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (!(r.right > vw + 1 || r.left < -1)) continue;
      // Skip elements whose clipping ancestor stays inside the viewport horizontally.
      let clipped = false;
      let p = el.parentElement;
      while (p && p !== document.body && p !== doc) {
        const pcs = getComputedStyle(p);
        if (pcs.overflowX !== 'visible') {
          const pr = p.getBoundingClientRect();
          if (pr.right <= vw + 1 && pr.left >= -1) { clipped = true; break; }
        }
        p = p.parentElement;
      }
      if (clipped) continue;
      culprits.push({
        selector: descOf(el),
        rect: { x: round(r.x), y: round(r.y), w: round(r.width), h: round(r.height) },
        overflowRight: round(r.right - vw),
        overflowLeft: round(-r.left),
        position: cs.position,
        hasTransform: !!(cs.transform && cs.transform !== 'none'),
      });
    }
  }
  return {
    innerWidth: vw,
    docScrollWidth: sw,
    bodyScrollWidth: bw,
    overflowBy,
    hasOverflow,
    culprits,
    note: 'hasOverflow = max(documentElement.scrollWidth, body.scrollWidth) > innerWidth + 1px',
  };
}

function inPageScrollTo(st) {
  const doc = document.documentElement;
  const max = Math.max(0, doc.scrollHeight - window.innerHeight);
  let targetY = 0;
  if (st.type === 'selector') {
    let el = null;
    try { el = document.querySelector(st.selector); } catch (e) { return { ok: false, error: 'invalid selector: ' + st.selector }; }
    if (!el) return { ok: false, error: 'selector not found: ' + st.selector };
    const r = el.getBoundingClientRect();
    targetY = Math.round(r.top + window.scrollY);
  } else {
    targetY = Math.round(max * Number(st.fraction || 0));
  }
  targetY = Math.max(0, Math.min(max, targetY));
  const prev = doc.style.scrollBehavior;
  doc.style.scrollBehavior = 'auto';
  window.scrollTo(0, targetY);
  doc.style.scrollBehavior = prev;
  return { ok: true, requestedTargetY: targetY, maxScroll: max };
}

function inPageScrollMetrics() {
  const doc = document.documentElement;
  const max = Math.max(0, doc.scrollHeight - window.innerHeight);
  const y = Math.round(window.scrollY);
  return {
    scrollY: y,
    maxScroll: max,
    effectiveFraction: max > 0 ? Math.round((y / max) * 1000) / 1000 : 0,
    docScrollHeight: doc.scrollHeight,
  };
}

function inPageCollectTop() {
  const round = (n) => Math.round(n * 10) / 10;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const doc = document.documentElement;
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { x: round(r.x), y: round(r.y), w: round(r.width), h: round(r.height) }; };
  const descOf = (el) => {
    if (!el || el.nodeType !== 1) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  };
  const isVisible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
    const op = parseFloat(cs.opacity);
    if (Number.isFinite(op) && op < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };

  // --- title / lang ---------------------------------------------------------
  const title = String(document.title || '').trim();
  const lang = String(doc.getAttribute('lang') || (document.body && document.body.getAttribute('lang')) || '').trim();

  // --- h1 -------------------------------------------------------------------
  const h1Els = Array.from(document.querySelectorAll('h1'));
  const h1List = h1Els.map((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const text = String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    const visible = isVisible(el);
    const inViewport = r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    return {
      selector: descOf(el),
      text: text.slice(0, 140),
      textLength: text.length,
      visible,
      inViewport,
      rect: rectOf(el),
      fontSize: cs.fontSize,
      fontFamily: cs.fontFamily,
      color: cs.color,
      opacity: cs.opacity,
    };
  });
  const h1Selected = h1List.find((h) => h.visible && h.inViewport && h.textLength > 0) || null;
  const h1 = {
    count: h1List.length,
    pass: !!h1Selected,
    selected: h1Selected,
    visibleButOffscreen: h1List.filter((h) => h.visible && !h.inViewport && h.textLength > 0).length,
    list: h1List,
  };

  // --- CTA candidates in the initial viewport -------------------------------
  const ctaNodes = Array.from(document.querySelectorAll('a[href], button, [role="button"], input[type="submit"], input[type="button"]'));
  const candidates = [];
  for (let idx = 0; idx < ctaNodes.length; idx++) {
    const el = ctaNodes[idx];
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width < 12 || r.height < 12) continue;
    if (!isVisible(el)) continue;
    const inViewport = r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    if (!inViewport) continue;
    const text = String(el.getAttribute('aria-label') || el.innerText || el.value || el.textContent || '').replace(/\s+/g, ' ').trim();
    const idcls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
    // Skip skip-links (generic pattern in every locale: "skip ..." / "saltar ...").
    if (/^(saltar|skip)\b/i.test(text) || /(^|[\s_-])(skip|saltar)([\s_-]|$)/.test(idcls)) continue;
    const bg = cs.backgroundColor || '';
    const hasBg = !!bg && bg !== 'transparent' && !/^rgba\(\s*0,\s*0,\s*0,\s*0\s*\)$/.test(bg);
    const borderW = parseFloat(cs.borderTopWidth) || 0;
    const hasBorder = borderW > 0 && cs.borderTopStyle !== 'none' && cs.borderTopStyle !== 'hidden';
    const area = Math.max(1, Math.min(r.width, vw) * Math.min(r.height, vh));
    let score = 0;
    if (hasBg) score += 30;
    if (hasBorder) score += 6;
    if (/(primary|cta|button|btn|action)/.test(idcls)) score += 15;
    score += Math.min(22, Math.round(Math.log2(area) * 2));
    if (el.tagName === 'BUTTON' && el.getAttribute('type') === 'submit') score += 4;
    if (r.top > vh * 0.35) score += 4;
    if (r.top < vh * 0.12) score -= 20; // top-bar controls are usually utility/nav, not the main hero CTA
    score -= Math.min(10, Math.round((text.length / 40) * 4));
    if (el.closest('nav, [role="navigation"]')) score -= 18;
    const pointerEvents = cs.pointerEvents;
    const disabled = !!el.disabled || el.getAttribute('aria-disabled') === 'true';
    const pts = [
      [r.left + r.width / 2, r.top + r.height / 2],
      [r.left + r.width * 0.25, r.top + r.height / 2],
      [r.left + r.width * 0.75, r.top + r.height / 2],
      [r.left + r.width / 2, r.top + r.height * 0.25],
    ];
    let hitTestOk = false;
    let hitTestTarget = null;
    let hitPoint = null;
    for (const pt of pts) {
      const px = pt[0];
      const py = pt[1];
      if (px < 0 || py < 0 || px >= vw || py >= vh) continue;
      const hit = document.elementFromPoint(px, py);
      if (hit && (hit === el || el.contains(hit))) {
        hitTestOk = true;
        hitTestTarget = descOf(hit);
        hitPoint = { x: round(px), y: round(py) };
        break;
      }
    }
    const clickable = hitTestOk && !disabled && pointerEvents !== 'none';
    const cx = Math.max(1, Math.min(vw - 2, r.left + r.width / 2));
    const cy = Math.max(1, Math.min(vh - 2, r.top + r.height / 2));
    candidates.push({
      selector: descOf(el),
      tag: el.tagName.toLowerCase(),
      text: text.slice(0, 90),
      href: el.getAttribute('href') || null,
      type: el.getAttribute('type') || null,
      rect: rectOf(el),
      background: bg,
      color: cs.color,
      fontSize: cs.fontSize,
      pointerEvents,
      disabled,
      score: Math.round(score),
      hitTestOk,
      hitTestTarget,
      hitPoint,
      clickable,
      clickPoint: { x: round(cx), y: round(cy) },
      clickDelivered: null,
      isPrimary: false,
    });
  }
  candidates.sort((a, b) => b.score - a.score || a.rect.y - b.rect.y || a.rect.x - b.rect.x);
  const topCandidates = candidates.slice(0, 8);
  if (topCandidates.length) topCandidates[0].isPrimary = true;

  // --- canvases -------------------------------------------------------------
  const canvases = Array.from(document.querySelectorAll('canvas')).map((el, i) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const op = parseFloat(cs.opacity || '1');
    const cssVisible = cs.display !== 'none' && cs.visibility !== 'hidden' && !(Number.isFinite(op) && op <= 0.01);
    const hasBox = r.width > 0.5 && r.height > 0.5;
    return {
      index: i,
      selector: descOf(el),
      id: el.id || null,
      widthAttr: el.width,
      heightAttr: el.height,
      rect: rectOf(el),
      display: cs.display,
      visibility: cs.visibility,
      opacity: cs.opacity,
      position: cs.position,
      pointerEvents: cs.pointerEvents,
      ariaHidden: el.getAttribute('aria-hidden'),
      visible: cssVisible && hasBox,
      inViewport: cssVisible && hasBox && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw,
      coversViewport: cssVisible && r.width >= vw * 0.9 && r.height >= vh * 0.6,
    };
  });
  const canvasSummary = {
    count: canvases.length,
    visibleCount: canvases.filter((c) => c.visible).length,
    inViewportCount: canvases.filter((c) => c.inViewport).length,
    list: canvases,
  };

  // --- forms ----------------------------------------------------------------
  const fieldSelector = 'input, select, textarea';
  const fieldType = (el) => (el.getAttribute('type') || (el.tagName === 'INPUT' ? 'text' : el.tagName.toLowerCase())).toLowerCase();
  const nonFieldTypes = { hidden: 1, submit: 1, button: 1, reset: 1, image: 1 };
  const forms = Array.from(document.querySelectorAll('form')).map((f) => {
    const fields = Array.from(f.querySelectorAll(fieldSelector)).filter((el) => !nonFieldTypes[fieldType(el)]);
    return {
      selector: descOf(f),
      visible: isVisible(f),
      action: f.getAttribute('action') || null,
      method: (f.getAttribute('method') || 'get').toLowerCase(),
      fields: fields.length,
      visibleFields: fields.filter(isVisible).length,
      required: fields.filter((el) => el.required || el.getAttribute('aria-required') === 'true').length,
      buttons: f.querySelectorAll('button, input[type="submit"], [role="button"]').length,
    };
  });
  const allFields = Array.from(document.querySelectorAll(fieldSelector)).filter((el) => !nonFieldTypes[fieldType(el)]);
  const formsSummary = {
    count: forms.length,
    fieldsTotal: allFields.length,
    visibleFieldsTotal: allFields.filter(isVisible).length,
    list: forms,
  };

  // --- fonts ----------------------------------------------------------------
  const fonts = {
    status: document.fonts ? document.fonts.status : 'unsupported',
    declaredCount: document.fonts ? document.fonts.size : 0,
    declared: [],
    errorFamilies: [],
    bodyFontFamily: document.body ? getComputedStyle(document.body).fontFamily : null,
    h1FontFamily: h1Els[0] ? getComputedStyle(h1Els[0]).fontFamily : null,
  };
  if (document.fonts) {
    try {
      document.fonts.forEach((f) => {
        const fam = String(f.family || '').replace(/^["']|["']$/g, '');
        if (fonts.declared.length < 14) fonts.declared.push({ family: fam, weight: f.weight, style: f.style, status: f.status });
        if (f.status === 'error' && fonts.errorFamilies.indexOf(fam) === -1) fonts.errorFamilies.push(fam);
      });
    } catch (_) { /* FontFaceSet iteration unavailable */ }
  }

  // --- CSS / JS feature support --------------------------------------------
  const cssSupports = (decl) => { try { return !!CSS.supports(decl); } catch (_) { return false; } };
  const selectorSupports = (sel) => { try { return !!CSS.supports(sel); } catch (_) { return false; } };
  const webglProbe = (kind) => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext(kind);
      if (!gl) return false;
      try { const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {}
      return true;
    } catch (_) { return false; }
  };
  const featureSupport = {
    'backdrop-filter': cssSupports('backdrop-filter: blur(2px)'),
    '-webkit-backdrop-filter': cssSupports('-webkit-backdrop-filter: blur(2px)'),
    'color-mix()': cssSupports('color: color-mix(in oklab, red, blue)'),
    'oklch': cssSupports('color: oklch(0.6 0.1 120)'),
    'selector(:has())': selectorSupports('selector(:has(*))'),
    'scroll-timeline-name': cssSupports('scroll-timeline-name: --x'),
    'animation-timeline: scroll()': cssSupports('animation-timeline: scroll()'),
    'text-wrap: balance': cssSupports('text-wrap: balance'),
    'container-type': cssSupports('container-type: inline-size'),
    'grid subgrid': cssSupports('grid-template-columns: subgrid'),
    'view-transition-name': cssSupports('view-transition-name: x'),
    'dvh': cssSupports('height: 100dvh'),
    'mask-image': cssSupports('mask-image: linear-gradient(#000, transparent)'),
    'mix-blend-mode': cssSupports('mix-blend-mode: multiply'),
    'WebGL': webglProbe('webgl'),
    'WebGL2': webglProbe('webgl2'),
    'OffscreenCanvas': typeof OffscreenCanvas !== 'undefined',
  };

  // --- payload + timings (Resource / Navigation Timing) ---------------------
  const res = performance.getEntriesByType('resource');
  const byTypeBytes = {};
  const uniq = new Map();
  let imgCount = 0;
  let scriptCount = 0;
  for (const e of res) {
    const sz = Math.max(e.transferSize || 0, e.encodedBodySize || 0);
    const type = e.initiatorType || 'other';
    byTypeBytes[type] = (byTypeBytes[type] || 0) + sz;
    if (type === 'img') imgCount++;
    if (type === 'script') scriptCount++;
    if (!uniq.has(e.name) || uniq.get(e.name) < sz) uniq.set(e.name, sz);
  }
  let totalBytes = 0;
  for (const v of uniq.values()) totalBytes += v;
  const nav = performance.getEntriesByType('navigation')[0] || null;
  if (nav) {
    const navSize = Math.max(nav.transferSize || 0, nav.encodedBodySize || 0);
    totalBytes += navSize;
    byTypeBytes.document = (byTypeBytes.document || 0) + navSize;
  }
  const toKB = (b) => Math.round((b / 1024) * 10) / 10;
  const byTypeKB = {};
  for (const k of Object.keys(byTypeBytes)) byTypeKB[k] = toKB(byTypeBytes[k]);
  const payload = {
    uniqueKB: toKB(totalBytes),
    uniqueBytes: totalBytes,
    resourceCount: res.length,
    uniqueRequests: uniq.size,
    imgCount,
    scriptCount,
    byTypeKB,
    note: 'Bytes = max(transferSize, encodedBodySize) per unique URL from Resource Timing plus the ' +
      "navigation document; cross-origin resources without Timing-Allow-Origin report 0, so totals are lower bounds.",
  };
  const timings = nav ? {
    ttfbMs: round(nav.responseStart),
    domContentLoadedMs: round(nav.domContentLoadedEventEnd),
    loadEventMs: round(nav.loadEventEnd),
    navDurationMs: round(nav.duration),
  } : null;

  const viewportMeta = document.querySelector('meta[name="viewport"]');

  return {
    title,
    lang,
    h1,
    ctaCandidates: { allCount: candidates.length, top: topCandidates },
    canvases: canvasSummary,
    forms: formsSummary,
    fonts,
    featureSupport,
    payload,
    timings,
    pageInfo: {
      userAgent: navigator.userAgent,
      devicePixelRatio: window.devicePixelRatio,
      innerWidth: vw,
      innerHeight: vh,
      documentScrollHeight: doc.scrollHeight,
      languages: navigator.languages || [],
      viewportMeta: viewportMeta ? viewportMeta.getAttribute('content') : null,
      prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    },
  };
}

/* ----------------------------------------------------------------------------
 * Node-side helpers: collectors, axe, screenshots, clicks
 * ------------------------------------------------------------------------- */

function attachCollectors(page) {
  const errors = { console: [], pageErrors: [], requestFailed: [], httpErrors: [], crashes: [] };
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const loc = msg.location ? msg.location() : null;
    errors.console.push({
      text: String(msg.text() || '').slice(0, 700),
      url: loc && loc.url ? loc.url : undefined,
      line: loc && typeof loc.lineNumber === 'number' ? loc.lineNumber : undefined,
    });
  });
  page.on('pageerror', (err) => {
    errors.pageErrors.push({
      name: (err && err.name) || 'Error',
      message: String((err && err.message) || err || '').slice(0, 800),
      stack: String((err && err.stack) || '').split('\n').slice(0, 5).join('\n'),
    });
  });
  page.on('requestfailed', (req) => {
    const f = req.failure ? req.failure() : null;
    errors.requestFailed.push({
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType(),
      failure: f ? f.errorText : 'unknown',
    });
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      errors.httpErrors.push({
        url: res.url(),
        status: res.status(),
        resourceType: res.request().resourceType(),
      });
    }
  });
  page.on('crash', () => { errors.crashes.push({ at: new Date().toISOString() }); });
  return errors;
}

async function runAxe(page, axeSource, state, tags, timeout) {
  const base = { state, injected: false, axeVersion: null, violations: [], violationCount: 0, nodeCount: 0, byImpact: { critical: 0, serious: 0, moderate: 0, minor: 0, unknown: 0 }, passes: 0, incomplete: 0, tags };
  try {
    await page.evaluate(axeSource);
    const version = await page.evaluate(() => (window.axe && window.axe.version) || null);
    const result = await page.evaluate(async ({ tags: tagList, timeoutMs }) => {
      if (!window.axe || typeof window.axe.run !== 'function') throw new Error('axe.run not available after injection');
      const run = window.axe.run(document, { runOnly: { type: 'tag', values: tagList } });
      const timer = new Promise((_, reject) => setTimeout(() => reject(new Error(`axe.run timed out after ${timeoutMs}ms`)), timeoutMs));
      const x = await Promise.race([run, timer]);
      return {
        violations: x.violations.map((v) => ({
          id: v.id,
          impact: v.impact || 'unknown',
          help: v.help || '',
          description: (v.description || '').slice(0, 200),
          count: v.nodes.length,
          targets: v.nodes.slice(0, 5).map((n) => ({
            target: Array.isArray(n.target) ? n.target.join(' ') : String(n.target),
            html: (n.html || '').slice(0, 160),
          })),
        })),
        passes: x.passes ? x.passes.length : 0,
        incomplete: x.incomplete ? x.incomplete.length : 0,
        inapplicable: x.inapplicable ? x.inapplicable.length : 0,
      };
    }, { tags, timeoutMs: Math.max(30000, timeout) });
    const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0, unknown: 0 };
    let nodeCount = 0;
    for (const v of result.violations) {
      nodeCount += v.count;
      const key = Object.prototype.hasOwnProperty.call(byImpact, v.impact) ? v.impact : 'unknown';
      byImpact[key] += v.count;
    }
    return { ...base, injected: true, axeVersion: version, ...result, violationCount: result.violations.length, nodeCount, byImpact };
  } catch (err) {
    return { ...base, error: firstLine(err), violations: [] };
  }
}

async function guardedTrialClick(page, point) {
  try {
    await page.evaluate(() => {
      window.__cbqClick = null;
      window.__cbqGuard = (ev) => {
        const t = ev.target;
        window.__cbqClick = {
          type: ev.type,
          x: typeof ev.clientX === 'number' ? ev.clientX : null,
          y: typeof ev.clientY === 'number' ? ev.clientY : null,
          target: t && t.tagName ? (t.tagName.toLowerCase() + (t.id ? '#' + t.id : '')) : null,
        };
        ev.preventDefault();
      };
      window.addEventListener('click', window.__cbqGuard, true);
      window.addEventListener('submit', window.__cbqGuard, true);
    });
    await page.mouse.move(point.x, point.y);
    await page.mouse.click(point.x, point.y, { delay: 20 });
    await page.waitForTimeout(150);
    const res = await page.evaluate(() => {
      const r = window.__cbqClick || null;
      try {
        window.removeEventListener('click', window.__cbqGuard, true);
        window.removeEventListener('submit', window.__cbqGuard, true);
      } catch (_) {}
      delete window.__cbqGuard;
      delete window.__cbqClick;
      return r;
    });
    if (!res) return { attempted: true, delivered: false, event: null, error: null };
    return { attempted: true, delivered: res.type === 'click', event: res, error: null };
  } catch (err) {
    return { attempted: true, delivered: false, event: null, error: firstLine(err) };
  }
}

async function snap(page, outDir, fileBase, timeout) {
  const rel = path.posix.join('screenshots', `${fileBase}.png`);
  const abs = path.join(outDir, 'screenshots', `${fileBase}.png`);
  await page.screenshot({ path: abs, fullPage: false, caret: 'hide', timeout });
  return { file: rel, bytes: fs.statSync(abs).size };
}

function contextOptions(engineName, vp, cfg) {
  const opts = {
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr || 1,
    hasTouch: !!vp.hasTouch,
  };
  // Playwright documents isMobile as unsupported in Firefox; omit it there (touch + DPR still apply).
  if (vp.isMobile && engineName !== 'firefox') opts.isMobile = true;
  return opts;
}

/* ----------------------------------------------------------------------------
 * Engine launch
 * ------------------------------------------------------------------------- */

async function launchEngine(pw, name, cfg) {
  const info = { name, launched: false, version: null, channel: null, note: null, error: null, browser: null };
  const headless = !cfg.headed;
  try {
    if (name === 'chromium') {
      const useBundled = !cfg.channel || /^(bundled|chromium|bundled-chromium)$/i.test(cfg.channel);
      if (useBundled) {
        info.browser = await pw.chromium.launch({ headless });
        info.channel = 'bundled-chromium';
      } else {
        try {
          info.browser = await pw.chromium.launch({ channel: cfg.channel, headless });
          info.channel = cfg.channel;
        } catch (channelErr) {
          info.note = `channel "${cfg.channel}" launch failed (${firstLine(channelErr)}); fell back to bundled Chromium`;
          info.browser = await pw.chromium.launch({ headless });
          info.channel = 'bundled-chromium';
        }
      }
    } else if (name === 'firefox') {
      info.browser = await pw.firefox.launch({ headless });
      info.channel = 'playwright-firefox';
    } else if (name === 'webkit') {
      info.browser = await pw.webkit.launch({ headless });
      info.channel = 'playwright-webkit';
    } else {
      throw new Error(`unknown engine ${name}`);
    }
    info.launched = true;
    info.version = info.browser.version();
  } catch (err) {
    info.error = String((err && err.message) || err || 'launch failed').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4).join(' | ');
    try { if (info.browser) await info.browser.close(); } catch (_) {}
    info.browser = null;
    info.launched = false;
  }
  return info;
}

/* ----------------------------------------------------------------------------
 * Cell runner (one engine x one viewport, fresh context/page)
 * ------------------------------------------------------------------------- */

async function runCell(engineInfo, vp, cfg, axeSource, scrollPlan, outDir) {
  const engineName = engineInfo.name;
  const cell = {
    engine: engineName,
    engineVersion: engineInfo.version,
    channel: engineInfo.channel,
    viewport: vp.name,
    viewportSize: { width: vp.width, height: vp.height },
    dpr: vp.dpr || 1,
    emulationNote: vp.note || null,
    url: cfg.url,
    startedAt: new Date().toISOString(),
    load: { ok: false, httpStatus: null, gotoError: null, networkIdle: false, networkIdleTimedOut: false, gotoMs: null, networkIdleMs: null, settledMs: null, timings: null },
    errors: { console: [], pageErrors: [], requestFailed: [], httpErrors: [], crashes: [] },
    pageInfo: null,
    checks: {
      title: null, lang: null, h1: null, cta: null, overflow: null, canvases: null,
      forms: null, fonts: null, featureSupport: null, payload: null,
    },
    axe: null,
    states: [],
    screenshots: [],
    hardFailures: [],
    warnings: [],
    fatalError: null,
    status: 'fail',
    pass: false,
  };
  let context = null;
  const shots = [];
  try {
    context = await engineInfo.browser.newContext(contextOptions(engineName, vp, cfg));
    const page = await context.newPage();
    page.setDefaultTimeout(cfg.timeout);
    page.setDefaultNavigationTimeout(cfg.timeout);
    cell.errors = attachCollectors(page);

    // 1. Navigate: load -> networkidle (non-fatal if it never goes idle) -> settle wait.
    const t0 = Date.now();
    let resp = null;
    try {
      resp = await page.goto(cfg.url, { waitUntil: 'load', timeout: cfg.timeout });
      cell.load.httpStatus = resp ? resp.status() : null;
      cell.load.gotoMs = Date.now() - t0;
      try {
        await page.waitForLoadState('networkidle', { timeout: Math.min(cfg.timeout, 15000) });
        cell.load.networkIdle = true;
      } catch (_) {
        cell.load.networkIdle = false;
        cell.load.networkIdleTimedOut = true;
      }
      cell.load.networkIdleMs = Date.now() - t0;
      await page.waitForTimeout(cfg.settle);
      cell.load.settledMs = Date.now() - t0;
      cell.load.ok = true;
    } catch (err) {
      cell.load.gotoError = firstLine(err);
      cell.load.gotoMs = Date.now() - t0;
      cell.load.settledMs = Date.now() - t0;
    }

    if (cell.load.ok) {
      // 2. Top-of-page measurements.
      const top = await page.evaluate(inPageCollectTop);
      const overflowTop = await page.evaluate(inPageOverflow);
      cell.pageInfo = top.pageInfo;
      cell.load.timings = top.timings;
      cell.checks.title = top.title;
      cell.checks.lang = top.lang;
      cell.checks.h1 = top.h1;
      cell.checks.overflow = overflowTop;
      cell.checks.canvases = top.canvases;
      cell.checks.forms = top.forms;
      cell.checks.fonts = top.fonts;
      cell.checks.featureSupport = top.featureSupport;
      cell.checks.payload = top.payload;
      const primary = top.ctaCandidates.top.find((c) => c.isPrimary) || null;
      cell.checks.cta = {
        pass: !!(primary && primary.clickable),
        visible: !!primary,
        clickable: !!(primary && primary.clickable),
        allCandidateCount: top.ctaCandidates.allCount,
        primary,
        candidates: top.ctaCandidates.top,
        trialClick: null,
      };

      // 3. Axe at the top (desktop top + mobile top for every engine).
      if (axeSource) {
        cell.axe = await runAxe(page, axeSource, 'top', cfg.axeTags, cfg.timeout);
      }

      // 4. Hero screenshot + scrolled states.
      const hero = await snap(page, outDir, `${engineName}-${vp.name}-00-hero`, cfg.timeout);
      shots.push(hero);
      cell.screenshots.push({ label: 'hero', file: hero.file, bytes: hero.bytes });
      for (let i = 0; i < scrollPlan.length; i++) {
        const st = scrollPlan[i];
        const idx = String(i + 1).padStart(2, '0');
        const state = {
          label: st.label,
          type: st.type,
          requestedFraction: st.type === 'fraction' ? st.fraction : null,
          selector: st.selector || null,
          ok: false,
          error: null,
          targetY: null,
          scrollY: null,
          maxScroll: null,
          effectiveFraction: null,
          overflow: null,
          screenshot: null,
        };
        let target = null;
        try {
          target = await page.evaluate(inPageScrollTo, st);
        } catch (err) {
          target = { ok: false, error: firstLine(err) };
        }
        if (target && target.ok) {
          await page.waitForTimeout(cfg.scrollWait);
          try { await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); } catch (_) {}
          const metrics = await page.evaluate(inPageScrollMetrics);
          state.ok = true;
          state.targetY = target.requestedTargetY;
          state.scrollY = metrics.scrollY;
          state.maxScroll = metrics.maxScroll;
          state.effectiveFraction = metrics.effectiveFraction;
          state.overflow = await page.evaluate(inPageOverflow);
          const s = await snap(page, outDir, `${engineName}-${vp.name}-${idx}-${st.label}`, cfg.timeout);
          state.screenshot = s.file;
          state.screenshotBytes = s.bytes;
          cell.screenshots.push({ label: st.label, file: s.file, bytes: s.bytes });
        } else {
          state.error = (target && target.error) || 'scroll failed';
        }
        cell.states.push(state);
      }

      // 5. Guarded trial click on the primary CTA (last, after all screenshots).
      if (primary && primary.clickable) {
        if (cfg.trialClick) {
          try {
            await page.evaluate(() => {
              const doc = document.documentElement;
              const prev = doc.style.scrollBehavior;
              doc.style.scrollBehavior = 'auto';
              window.scrollTo(0, 0);
              doc.style.scrollBehavior = prev;
            });
            await page.waitForTimeout(350);
            const tc = await guardedTrialClick(page, primary.clickPoint);
            primary.clickDelivered = tc.delivered;
            primary.clickEvent = tc.event;
            primary.clickError = tc.error;
            cell.checks.cta.trialClick = { attempted: true, delivered: tc.delivered, event: tc.event, error: tc.error };
            if (!tc.delivered) {
              cell.warnings.push('guarded CTA trial click did not deliver a click event' + (tc.error ? ` (${tc.error})` : ''));
            }
          } catch (err) {
            cell.checks.cta.trialClick = { attempted: true, delivered: false, event: null, error: firstLine(err) };
            cell.warnings.push(`CTA trial click failed: ${firstLine(err)}`);
          }
        } else {
          cell.checks.cta.trialClick = { attempted: false, delivered: null, event: null, error: null };
        }
      }
    }
  } catch (err) {
    cell.fatalError = firstLine(err);
    cell.hardFailures.push(`cell error: ${cell.fatalError}`);
  } finally {
    try { if (context) await context.close(); } catch (_) {}
  }
  finalizeCell(cell, cfg);
  cell.finishedAt = new Date().toISOString();
  return cell;
}

function finalizeCell(cell, cfg) {
  const hard = cell.hardFailures.slice();
  const warn = cell.warnings.slice();
  if (!cell.fatalError) {
    const L = cell.load;
    const E = cell.errors;
    const C = cell.checks;
    if (!L.ok) {
      hard.push(`navigation failed: ${L.gotoError || 'unknown error'}`);
    } else {
      if (L.httpStatus && L.httpStatus >= 400) hard.push(`HTTP ${L.httpStatus}`);
      if (E.pageErrors.length) hard.push(`pageerror x${E.pageErrors.length}`);
      if (E.console.length) hard.push(`console.error x${E.console.length}`);
      if (E.requestFailed.length) hard.push(`requestfailed x${E.requestFailed.length}`);
      if (E.httpErrors.length) hard.push(`http>=400 x${E.httpErrors.length}`);
      if (E.crashes.length) hard.push('page crashed');
      if (!C.title) hard.push('missing or empty <title>');
      if (!C.lang) hard.push('missing or empty <html lang>');
      if (!C.h1 || !C.h1.pass) hard.push('no visible non-empty <h1> in initial viewport');
      if (!C.cta || !C.cta.pass) hard.push('primary CTA missing or not clickable');
      if (C.overflow && C.overflow.hasOverflow) hard.push(`horizontal overflow at top (+${C.overflow.overflowBy}px)`);
      for (const s of cell.states) {
        if (!s.ok) hard.push(`scroll state "${s.label}" failed: ${s.error}`);
        else if (s.overflow && s.overflow.hasOverflow) hard.push(`horizontal overflow at ${s.label} (+${s.overflow.overflowBy}px)`);
      }
      if (cfg.axe) {
        if (!cell.axe || cell.axe.error || !cell.axe.injected) {
          hard.push(`axe scan failed: ${(cell.axe && cell.axe.error) || 'no result'}`);
        } else if (cell.axe.nodeCount > 0) {
          warn.push(`axe: ${cell.axe.violationCount} rule(s) / ${cell.axe.nodeCount} node(s)`);
        }
      }
    }
  }
  cell.hardFailures = Array.from(new Set(hard));
  cell.warnings = Array.from(new Set(warn));
  cell.pass = cell.hardFailures.length === 0;
  cell.status = cell.hardFailures.length ? 'fail' : (cell.warnings.length ? 'warn' : 'pass');
}

/* ----------------------------------------------------------------------------
 * Extra overflow-only width probes (fresh page per width)
 * ------------------------------------------------------------------------- */

async function runWidthProbe(engineInfo, vp, cfg) {
  const probe = {
    engine: engineInfo.name,
    width: vp.width,
    height: vp.height,
    url: cfg.url,
    load: { ok: false, httpStatus: null, gotoError: null, networkIdle: false, settledMs: null },
    errors: { consoleErrors: 0, pageErrors: 0, requestFailed: 0, httpErrors: 0 },
    overflow: null,
    pass: false,
  };
  let context = null;
  try {
    context = await engineInfo.browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(cfg.timeout);
    page.setDefaultNavigationTimeout(cfg.timeout);
    const errs = attachCollectors(page);
    const t0 = Date.now();
    try {
      const resp = await page.goto(cfg.url, { waitUntil: 'load', timeout: cfg.timeout });
      probe.load.httpStatus = resp ? resp.status() : null;
      try {
        await page.waitForLoadState('networkidle', { timeout: Math.min(cfg.timeout, 8000) });
        probe.load.networkIdle = true;
      } catch (_) { /* non-fatal */ }
      await page.waitForTimeout(Math.min(cfg.settle, 1500));
      probe.load.ok = true;
    } catch (err) {
      probe.load.gotoError = firstLine(err);
    }
    probe.load.settledMs = Date.now() - t0;
    probe.errors = {
      consoleErrors: errs.console.length,
      pageErrors: errs.pageErrors.length,
      requestFailed: errs.requestFailed.length,
      httpErrors: errs.httpErrors.length,
    };
    if (probe.load.ok) probe.overflow = await page.evaluate(inPageOverflow);
  } catch (err) {
    probe.load.gotoError = firstLine(err);
  } finally {
    try { if (context) await context.close(); } catch (_) {}
  }
  const e = probe.errors;
  probe.pass = !!(probe.load.ok && probe.overflow && !probe.overflow.hasOverflow &&
    !(probe.load.httpStatus >= 400) && !e.consoleErrors && !e.pageErrors && !e.requestFailed && !e.httpErrors);
  return probe;
}

/* ----------------------------------------------------------------------------
 * Markdown report
 * ------------------------------------------------------------------------- */

function md(text) {
  return String(text == null ? '' : text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function truncate(text, max) {
  const s = String(text == null ? '' : text);
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

function fmtKB(kb) {
  if (kb == null || !Number.isFinite(kb)) return 'n/a';
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`;
}

function statusLabel(status) {
  return status === 'pass' ? 'PASS' : status === 'warn' ? 'WARN' : 'FAIL';
}

function cellOverflowMax(cell) {
  let max = cell.checks.overflow ? cell.checks.overflow.overflowBy : 0;
  for (const s of cell.states) if (s.overflow && s.overflow.overflowBy > max) max = s.overflow.overflowBy;
  return max;
}

function buildMarkdown(report) {
  const m = report.meta;
  const L = [];
  const push = (...xs) => { for (const x of xs) L.push(x); };

  push(`# Cross-browser QA — ${m.slug}`, '');
  push(`- **URL:** ${m.url}`);
  push(`- **Evidence tier:** ${m.evidenceTier} — headless Playwright engines at a point in time; WebKit is the Safari engine (not Safari.app), mobile is viewport/DPR/touch emulation, not a physical device.`);
  push(`- **Run:** ${m.startedAt} → ${m.finishedAt} (${(m.durationMs / 1000).toFixed(1)}s)`);
  push(`- **Viewports:** ${m.viewports.map(v => `${v.name} ${v.width}×${v.height}, DPR ${v.dpr}${v.isMobile ? ', mobile emulation' : ''}${v.note ? ` (${v.note})` : ''}`).join('; ')}`);
  push(`- **Scroll plan:** ${m.scrollPlan.length ? m.scrollPlan.map(s => s.type === 'fraction' ? `${Math.round(s.fraction * 100)}% of max scroll` : `\`${s.selector}\``).join(' → ') : 'hero only'}`);
  push(`- **Axe:** ${m.axe ? (m.axe.injected ? `\`${m.axe.path}\` (tags: ${m.axe.tags.join(', ')}), run at the top of every cell` : `requested \`${m.axe.path}\` but the file could not be read`) : 'not requested (pass `--axe <axe.min.js>` to enable)'}`);
  if (m.extraWidths.length) push(`- **Extra overflow probes:** ${m.extraWidths.map(w => `${w.width}×${w.height}`).join(', ')} (fresh page per width/engine, top of page only, no mobile emulation)`);
  push(`- **Status legend:** **pass** = no hard failures and no warnings; **warn** = no hard failures, but axe violations and/or the guarded CTA trial click was not delivered; **fail** = at least one hard failure (navigation/HTTP error, console.error, pageerror, failed request, crash, missing title/lang/h1/CTA, horizontal overflow, failed scroll state, failed axe scan).`);
  push('');

  // Engines
  push('## Engines', '');
  push('| Engine | Launched | Version | Channel | Notes |', '| --- | --- | --- | --- | --- |');
  for (const e of report.engines) {
    push(`| ${e.name} | ${e.launched ? 'yes' : 'NO'} | ${md(e.version || '—')} | ${md(e.channel || '—')} | ${md(e.note || e.error || '—')} |`);
  }
  push('');

  // Matrix
  push('## QA matrix', '');
  push('| Engine | Viewport | Status | Hard failures | console.error | pageerror | requestfailed | HTTP ≥400 | Overflow top / max (px) | Axe rules / nodes | Shots |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const row of report.summary.cells) {
    push(`| ${row.engine} | ${row.viewport} ${row.width}×${row.height} | **${statusLabel(row.status)}** | ${row.hardFailures.length ? md(row.hardFailures.join('; ')) : '—'} | ${row.consoleErrors} | ${row.pageErrors} | ${row.requestFailed} | ${row.httpErrors} | ${row.overflowTop} / ${row.overflowMax} | ${row.axeRules == null ? 'n/a' : (row.axeError ? 'error' : `${row.axeRules} / ${row.axeNodes}`)} | ${row.screenshots} |`);
  }
  for (const e of report.engines) {
    if (e.launched) continue;
    push(`| ${e.name} | — | **NOT RUN** | engine launch failed | — | — | — | — | — | — | — |`);
  }
  push('');
  const tot = report.summary.totals;
  push(`**Totals:** ${tot.pass} pass · ${tot.warn} warn · ${tot.fail} fail across ${report.summary.cells.length} cell(s). Hard-failure flag for \`--fail-on-error\`: **${report.summary.failed ? 'FAILED' : 'clean'}**.`, '');

  // Axe
  push('## Axe results', '');
  if (!m.axe) {
    push('Axe was not requested for this run.', '');
  } else if (!m.axe.injected) {
    push('Axe was requested but the file could not be read; no scans ran.', '');
  } else {
    push('| Engine | Viewport | Axe version | Injected | Rules violated | Nodes | critical | serious | moderate | minor | Passes | Incomplete | Error |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const row of report.summary.cells) {
      const a = row.axe;
      if (!a) { push(`| ${row.engine} | ${row.viewport} | — | — | — | — | — | — | — | — | — | — | no result (cell did not load) |`); continue; }
      push(`| ${row.engine} | ${row.viewport} | ${md(a.axeVersion || '—')} | ${a.injected ? 'yes' : 'NO'} | ${a.error ? '—' : a.violationCount} | ${a.error ? '—' : a.nodeCount} | ${a.byImpact.critical} | ${a.byImpact.serious} | ${a.byImpact.moderate} | ${a.byImpact.minor} | ${a.error ? '—' : a.passes} | ${a.error ? '—' : a.incomplete} | ${md(a.error || '—')} |`);
    }
    push('');
    for (const e of report.engines) {
      for (const cell of e.cells) {
        const a = cell.axe;
        if (!a) continue;
        push(`### ${e.name} · ${cell.viewport} — ${a.error ? 'axe error' : `${a.violationCount} rule(s) / ${a.nodeCount} node(s)`}`, '');
        if (a.error) { push(`- **Error:** ${md(a.error)}`, ''); continue; }
        if (!a.violations.length) { push('- No violations for the selected tags.', ''); continue; }
        for (const v of a.violations) {
          const first = v.targets && v.targets.length ? ` — e.g. \`${v.targets[0].target}\`` : '';
          push(`- **${v.id}** (${v.impact}, ${v.count} node${v.count === 1 ? '' : 's'}): ${md(v.help)}${first}`);
        }
        push('');
      }
    }
  }

  // Extra width probes
  if (m.extraWidths.length) {
    push('## Extra width overflow probes', '');
    push('| Engine | Width×Height | Status | Overflow (px) | doc / body scrollWidth | innerWidth | console.error | pageerror | requestfailed | HTTP ≥400 | Culprits (first) |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const e of report.engines) {
      for (const p of e.widthProbes || []) {
        const o = p.overflow;
        const status = p.load.ok ? (p.pass ? 'PASS' : 'FAIL') : 'LOAD ERROR';
        push(`| ${e.name} | ${p.width}×${p.height} | **${status}**${p.load.gotoError ? ` (${md(p.load.gotoError)})` : ''} | ${o ? o.overflowBy : '—'} | ${o ? `${o.docScrollWidth} / ${o.bodyScrollWidth}` : '—'} | ${o ? o.innerWidth : '—'} | ${p.errors.consoleErrors} | ${p.errors.pageErrors} | ${p.errors.requestFailed} | ${p.errors.httpErrors} | ${o && o.culprits.length ? md(o.culprits.slice(0, 3).map(c => `${c.selector} (past right edge ${c.overflowRight >= 0 ? '+' : ''}${c.overflowRight}px, past left edge ${c.overflowLeft >= 0 ? '+' : ''}${c.overflowLeft}px)`).join('; ')) : '—'} |`);
      }
    }
    push('');
  }

  // Per-cell details
  push('## Cell details', '');
  for (const e of report.engines) {
    for (const cell of e.cells) {
      push(`### ${e.name} · ${cell.viewport} (${cell.viewportSize.width}×${cell.viewportSize.height}) — ${statusLabel(cell.status)}`, '');
      if (cell.emulationNote) push(`- **Emulation note:** ${cell.emulationNote}`);
      const Ld = cell.load;
      if (Ld.timings) {
        push(`- **Load:** HTTP ${Ld.httpStatus || 'n/a'}; load event ${Ld.gotoMs} ms; network idle ${Ld.networkIdle ? `${Ld.networkIdleMs} ms` : `not reached within ${m.options.networkIdleTimeoutMs} ms`}; settled at ${Ld.settledMs} ms. Navigation Timing: TTFB ${Ld.timings.ttfbMs} ms, DOMContentLoaded ${Ld.timings.domContentLoadedMs} ms, load ${Ld.timings.loadEventMs} ms.`);
      } else {
        push(`- **Load:** ${Ld.ok ? `HTTP ${Ld.httpStatus || 'n/a'}; load ${Ld.gotoMs} ms; settled at ${Ld.settledMs} ms` : `FAILED — ${md(Ld.gotoError || 'unknown')}`}`);
      }
      if (cell.pageInfo) {
        push(`- **Page:** title ${md(cell.checks.title) ? `"${md(truncate(cell.checks.title, 110))}"` : '(empty)'}; lang "${md(cell.checks.lang || '')}"; UA \`${md(cell.pageInfo.userAgent)}\`; scrollHeight ${cell.pageInfo.documentScrollHeight}px.`);
      }
      if (cell.checks.payload) {
        const p = cell.checks.payload;
        const types = Object.entries(p.byTypeKB).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${fmtKB(v)}`).join(', ');
        push(`- **Payload (lower bound):** ~${fmtKB(p.uniqueKB)} across ${p.uniqueRequests} unique request(s) / ${p.resourceCount} resource entries${types ? ` — ${types}` : ''}.`);
      }
      if (cell.checks.h1) {
        const h = cell.checks.h1;
        const sel = h.selected ? `"${md(truncate(h.selected.text, 90))}" (\`${h.selected.selector}\`, ${h.selected.fontSize}, rect ${h.selected.rect.w}×${h.selected.rect.h} at ${h.selected.rect.x},${h.selected.rect.y})` : 'none';
        push(`- **H1:** ${h.pass ? 'PASS' : 'FAIL'} — ${h.count} h1 element(s); visible non-empty in initial viewport: ${sel}${h.visibleButOffscreen ? `; ${h.visibleButOffscreen} visible h1(s) offscreen` : ''}.`);
      }
      if (cell.checks.cta) {
        const c = cell.checks.cta;
        const p = c.primary;
        if (p) {
          const tc = c.trialClick && c.trialClick.attempted ? `guarded trial click ${c.trialClick.delivered ? 'delivered' : 'NOT delivered'}${c.trialClick.event ? ` (target \`${md(c.trialClick.event.target)}\`)` : ''}` : (c.trialClick ? 'trial click skipped' : 'trial click not attempted');
          push(`- **Primary CTA:** ${c.pass ? 'PASS' : 'FAIL'} — "${md(truncate(p.text, 70))}" \`${p.selector}\`${p.href ? ` → \`${md(p.href)}\`` : ''}; score ${p.score}; hit-test ${p.hitTestOk ? 'OK' : 'FAILED'}${p.hitTestTarget ? ` (\`${p.hitTestTarget}\`)` : ''}; ${tc}. ${c.allCandidateCount} visible candidate(s) in the initial viewport.`);
        } else {
          push('- **Primary CTA:** FAIL — no visible clickable link/button candidate found in the initial viewport.');
        }
      }
      if (cell.checks.canvases) {
        const cs = cell.checks.canvases;
        push(`- **Canvases:** ${cs.count} total, ${cs.visibleCount} visible, ${cs.inViewportCount} intersecting the initial viewport.`);
        if (cs.list.length) {
          push('', '  | # | Selector | Attr W×H | Box (x,y,w×h) | Display / Vis / Opacity | Visible | In viewport | Position / PE | aria-hidden |', '  | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
          for (const c of cs.list) {
            push(`  | ${c.index} | \`${md(c.selector)}\` | ${c.widthAttr}×${c.heightAttr} | ${c.rect.x},${c.rect.y} ${c.rect.w}×${c.rect.h} | ${c.display} / ${c.visibility} / ${c.opacity} | ${c.visible ? 'yes' : 'no'} | ${c.inViewport ? 'yes' : 'no'}${c.coversViewport ? ' (covers)' : ''} | ${c.position} / ${c.pointerEvents} | ${c.ariaHidden || '—'} |`);
          }
          push('');
        }
      }
      if (cell.checks.forms) {
        const f = cell.checks.forms;
        const parts = f.list.map(x => `\`${x.selector}\` (${x.visible ? 'visible' : 'hidden'}, ${x.fields} field(s), ${x.visibleFields} visible, ${x.required} required, ${x.buttons} button(s), ${x.method}${x.action ? ` → ${x.action}` : ''})`);
        push(`- **Forms:** ${f.count} form(s); ${f.fieldsTotal} field(s) (${f.visibleFieldsTotal} visible) in document${parts.length ? ` — ${parts.map(md).join('; ')}` : ''}.`);
      }
      if (cell.checks.fonts) {
        const f = cell.checks.fonts;
        push(`- **Fonts:** document.fonts ${f.status}; ${f.declaredCount} declared face(s)${f.declared.length ? ` (${f.declared.slice(0, 6).map(d => `${d.family} ${d.weight} ${d.status}`).join(', ')}${f.declaredCount > 6 ? ', …' : ''})` : ''}; failed faces: ${f.errorFamilies.length ? f.errorFamilies.map(md).join(', ') : 'none'}; body: \`${md(f.bodyFontFamily || 'n/a')}\`; h1: \`${md(f.h1FontFamily || 'n/a')}\`.`);
      }
      if (cell.checks.featureSupport) {
        const gaps = Object.entries(cell.checks.featureSupport).filter(([, v]) => !v).map(([k]) => k);
        push(`- **Feature support gaps:** ${gaps.length ? gaps.join(', ') : 'none (all probed features supported)'}.`);
      }
      if (cell.checks.overflow) {
        const o = cell.checks.overflow;
        push(`- **Overflow (top):** ${o.hasOverflow ? `FAIL — +${o.overflowBy}px (documentElement.scrollWidth ${o.docScrollWidth}, body.scrollWidth ${o.bodyScrollWidth}, innerWidth ${o.innerWidth})` : `none (scrollWidth ${o.docScrollWidth} / body ${o.bodyScrollWidth} ≤ innerWidth ${o.innerWidth})`}.`);
        for (const c of o.culprits) push(`  - Culprit: \`${md(c.selector)}\` rect ${c.rect.x},${c.rect.y} ${c.rect.w}×${c.rect.h} (past right edge ${c.overflowRight >= 0 ? '+' : ''}${c.overflowRight}px, past left edge ${c.overflowLeft >= 0 ? '+' : ''}${c.overflowLeft}px, position ${c.position}${c.hasTransform ? ', transformed' : ''})`);
        if (cell.states.length) {
          push(`- **Scrolled states:**`);
          for (const s of cell.states) {
            if (!s.ok) { push(`  - \`${s.label}\`${s.selector ? ` (\`${s.selector}\`)` : ''}: **FAILED** — ${md(s.error)}`); continue; }
            const ov = s.overflow && s.overflow.hasOverflow ? `OVERFLOW +${s.overflow.overflowBy}px → ${s.overflow.culprits.slice(0, 3).map(c => `\`${md(c.selector)}\` (+${c.overflowRight}px)`).join(', ') || 'no culprit found'}` : 'overflow none';
            push(`  - \`${s.label}\`${s.selector ? ` (\`${s.selector}\`)` : ''}: scrollY ${s.scrollY} / max ${s.maxScroll} (fraction ${s.effectiveFraction}); ${ov}; shot \`${s.screenshot}\``);
          }
        }
      }
      if (cell.axe) {
        const a = cell.axe;
        push(`- **Axe:** ${a.error ? `ERROR — ${md(a.error)}` : `${a.violationCount} rule(s) / ${a.nodeCount} node(s) — critical ${a.byImpact.critical}, serious ${a.byImpact.serious}, moderate ${a.byImpact.moderate}, minor ${a.byImpact.minor}; passes ${a.passes}, incomplete ${a.incomplete}${a.axeVersion ? `; axe ${a.axeVersion}` : ''}`}.`);
      }
      const E = cell.errors;
      const errTotal = E.console.length + E.pageErrors.length + E.requestFailed.length + E.httpErrors.length + E.crashes.length;
      if (errTotal) {
        push(`- **Errors:** ${E.console.length} console.error, ${E.pageErrors.length} pageerror, ${E.requestFailed.length} requestfailed, ${E.httpErrors.length} HTTP ≥400, ${E.crashes.length} crash(es):`);
        for (const c of E.console.slice(0, 10)) push(`  - console.error: ${md(truncate(c.text, 220))}${c.url ? ` (${md(c.url)}${c.line ? `:${c.line}` : ''})` : ''}`);
        for (const p of E.pageErrors.slice(0, 10)) push(`  - pageerror: ${md(p.name)}: ${md(truncate(p.message, 220))}`);
        for (const r of E.requestFailed.slice(0, 10)) push(`  - requestfailed: ${md(r.method)} ${md(r.url)} (${r.resourceType}) — ${md(r.failure)}`);
        for (const h of E.httpErrors.slice(0, 10)) push(`  - HTTP ${h.status}: ${md(h.url)} (${h.resourceType})`);
        const more = errTotal - Math.min(10, E.console.length) - Math.min(10, E.pageErrors.length) - Math.min(10, E.requestFailed.length) - Math.min(10, E.httpErrors.length);
        if (more > 0) push(`  - … ${more} more (see JSON).`);
      } else if (cell.load.ok) {
        push('- **Errors:** none (console.error, pageerror, requestfailed, HTTP ≥400, crashes).');
      }
      if (cell.screenshots.length) {
        push(`- **Screenshots:** ${cell.screenshots.map(s => `\`${s.file}\` (${fmtKB(s.bytes / 1024)})`).join(', ')}.`);
      }
      push(`- **Hard failures:** ${cell.hardFailures.length ? cell.hardFailures.map(md).join('; ') : 'none'}.`);
      push(`- **Warnings:** ${cell.warnings.length ? cell.warnings.map(md).join('; ') : 'none'}.`);
      push('');
    }
  }

  // Feature support appendix
  const featureRows = new Map();
  for (const e of report.engines) {
    for (const cell of e.cells) {
      if (!cell.checks.featureSupport) continue;
      for (const [k, v] of Object.entries(cell.checks.featureSupport)) {
        if (!featureRows.has(k)) featureRows.set(k, {});
        const cur = featureRows.get(k)[e.name];
        featureRows.get(k)[e.name] = cur === undefined ? !!v : (cur && !!v);
      }
    }
  }
  if (featureRows.size) {
    const launched = report.engines.filter(e => e.cells.some(c => c.checks.featureSupport));
    push('## Feature support by engine', '');
    push(`| Feature / API | ${launched.map(e => e.name).join(' | ')} |`, `| --- | ${launched.map(() => '---').join(' | ')} |`);
    for (const [feat, row] of featureRows) {
      const cols = launched.map(e => row[e.name] === undefined ? 'n/a' : (row[e.name] ? 'yes' : '**NO**'));
      push(`| ${md(feat)} | ${cols.join(' | ')} |`);
    }
    push('');
  }

  push('## Method & limitations', '');
  push('- **Measured, single run:** each cell is one fresh browser context/page per engine and viewport, loaded once; results are a point-in-time observation and can vary with GPU/headless backend, timing and network.');
  push('- **Engine coverage:** Chromium/Chrome uses `channel: "' + (report.engines.find(e => e.name === 'chromium') ? report.engines.find(e => e.name === 'chromium').channel || 'chrome' : 'chrome') + '"` (falls back to bundled Chromium with a note when that channel is unavailable). WebKit is Playwright\'s WebKit build (Safari engine, not Safari.app). Firefox is Playwright\'s patched Firefox build. Real Safari/Firefox/Chrome on physical devices are not covered.');
  push('- **Mobile:** `--mobile` is viewport + DPR 2 + touch emulation; ' + (m.viewports.some(v => v.name === 'mobile') ? 'Firefox omits `isMobile` (unsupported there) but keeps touch + DPR 2; ' : '') + 'no real iOS/Android device, OS font stack or GPU is exercised.');
  push('- **CTA heuristic:** the primary CTA is the highest-scoring visible `a[href]`/`button`/`[role=button]`/submit control in the initial viewport (background, border, button-like class, area, lower-viewport position; skip-links excluded; controls in the top 12% of the viewport or inside `nav` penalised). Clickability = hit-test via `elementFromPoint` at up to 4 points, not disabled, pointer-events not none. When enabled, the guarded trial click prevents the default action at window capture and runs last, after screenshots and axe — site click handlers still execute.');
  push('- **Axe:** optional; runs at the top of each cell with the tags in `--axe-tags` (not the full rule set unless you pass a custom list). Violations are counted per rule and per node; they produce `warn`, not `fail`.');
  push('- **Payload:** Resource Timing `max(transferSize, encodedBodySize)` per unique URL plus the navigation document; cross-origin resources without Timing-Allow-Origin report 0, so totals are lower bounds. No cache is warmed; final network transfer can be smaller.');
  push('- **Overflow:** `max(documentElement.scrollWidth, body.scrollWidth) > innerWidth + 1px`. Culprits are candidate elements extending past the viewport without a clipping ancestor; they are hints, not an exhaustive layout diagnosis.');
  push('- **Not covered:** physical devices, real Safari app, screen readers, keyboard-only flow, reduced-motion / no-JS / blocked-WebGL variants (see `playwright_audit.js` for those), pixel-diff visual regression, multi-step form flows, performance traces/LCP/CLS.');
  push('');

  return L.join('\n');
}

/* ----------------------------------------------------------------------------
 * Main
 * ------------------------------------------------------------------------- */

function summaryRow(cell) {
  return {
    engine: cell.engine,
    viewport: cell.viewport,
    width: cell.viewportSize.width,
    height: cell.viewportSize.height,
    status: cell.status,
    pass: cell.pass,
    hardFailures: cell.hardFailures,
    warnings: cell.warnings,
    consoleErrors: cell.errors.console.length,
    pageErrors: cell.errors.pageErrors.length,
    requestFailed: cell.errors.requestFailed.length,
    httpErrors: cell.errors.httpErrors.length,
    overflowTop: cell.checks.overflow ? cell.checks.overflow.overflowBy : null,
    overflowMax: cell.checks.overflow ? cellOverflowMax(cell) : null,
    axeRules: cell.axe && !cell.axe.error ? cell.axe.violationCount : (cell.axe ? null : undefined),
    axeNodes: cell.axe && !cell.axe.error ? cell.axe.nodeCount : (cell.axe ? null : undefined),
    axeError: cell.axe && cell.axe.error ? cell.axe.error : null,
    axe: cell.axe ? { axeVersion: cell.axe.axeVersion, injected: cell.axe.injected, violationCount: cell.axe.violationCount, nodeCount: cell.axe.nodeCount, byImpact: cell.axe.byImpact, passes: cell.axe.passes, incomplete: cell.axe.incomplete, error: cell.axe.error || null } : null,
    screenshots: cell.screenshots.length,
  };
}

async function main() {
  const cfg = parseArgs(process.argv.slice(2));
  if (cfg.help) {
    process.stdout.write(HELP.trim() + '\n');
    return 0;
  }
  if (cfg.version) {
    process.stdout.write(`${TOOL} v${VERSION}\n`);
    return 0;
  }
  cfg.slug = cfg.slug || slugFromUrl(cfg.url);
  cfg.scrollPlan = buildScrollPlan(cfg);

  // Axe source is read once up front so a bad path fails fast instead of inside every cell.
  let axeSource = null;
  if (cfg.axe) {
    try {
      axeSource = fs.readFileSync(cfg.axe, 'utf8');
    } catch (err) {
      fatal(`--axe file could not be read: ${cfg.axe}\nHINT: check the --axe path exists and points to axe-core's axe.min.js (e.g. node_modules/axe-core/axe.min.js).\n${firstLine(err)}`);
    }
  }

  const started = new Date();
  const pw = loadPlaywright();

  try {
    fs.mkdirSync(path.join(cfg.out, 'screenshots'), { recursive: true });
  } catch (err) {
    fatal(`Cannot create output directory ${cfg.out}: ${firstLine(err)}\nHINT: check --out points to a writable path whose parent directories can be created (default: ./cross-browser-output).`);
  }

  // Viewports: desktop + optional mobile emulation.
  const viewports = [{
    name: 'desktop', kind: 'desktop', width: cfg.desktop.width, height: cfg.desktop.height,
    dpr: 1, isMobile: false, hasTouch: false, note: null,
  }];
  if (!cfg.noMobile && cfg.mobile) {
    viewports.push({
      name: 'mobile', kind: 'mobile', width: cfg.mobile.width, height: cfg.mobile.height,
      dpr: 2, isMobile: true, hasTouch: true, note: null,
    });
  }

  // Launch engines once each; a failed launch is recorded and the run continues with the rest.
  const engines = [];
  for (const name of cfg.browsers) {
    const info = await launchEngine(pw, name, cfg);
    engines.push({ ...info, cells: [], widthProbes: [] });
  }

  for (const engine of engines) {
    if (!engine.launched || !engine.browser) continue;
    try {
      for (const vp of viewports) {
        const cell = await runCell(engine, vp, cfg, axeSource, cfg.scrollPlan, cfg.out);
        engine.cells.push(cell);
        process.stderr.write(`[${engine.name}/${vp.name}] ${statusLabel(cell.status)}${cell.hardFailures.length ? ' — ' + cell.hardFailures.join('; ') : (cell.warnings.length ? ' — ' + cell.warnings.join('; ') : '')}\n`);
      }
      for (const w of cfg.widths) {
        const probe = await runWidthProbe(engine, w, cfg);
        engine.widthProbes.push(probe);
        process.stderr.write(`[${engine.name}/${w.width}x${w.height} probe] ${probe.load.ok ? (probe.pass ? 'PASS' : 'FAIL') : 'LOAD ERROR'}${probe.overflow ? ` — overflow ${probe.overflow.overflowBy}px` : ''}\n`);
      }
    } finally {
      // Always close the engine so the Node process can exit.
      try { await engine.browser.close(); } catch (_) {}
      delete engine.browser;
    }
  }
  const anyLaunched = engines.some(e => e.launched);

  const finished = new Date();
  const cells = [];
  for (const e of engines) for (const c of e.cells) cells.push(summaryRow(c));
  const totals = { pass: 0, warn: 0, fail: 0, axeRules: 0, axeNodes: 0, hardFailures: 0 };
  for (const c of cells) {
    totals[c.status] = (totals[c.status] || 0) + 1;
    if (c.axeRules) totals.axeRules += c.axeRules;
    if (c.axeNodes) totals.axeNodes += c.axeNodes;
    totals.hardFailures += c.hardFailures.length;
  }
  const probeFailures = engines.reduce((n, e) => n + (e.widthProbes || []).filter(p => !p.pass).length, 0);
  const failed = cells.some(c => c.status === 'fail') || probeFailures > 0 || !anyLaunched;
  const axeCells = engines.reduce((n, e) => n + e.cells.filter(c => c.axe).length, 0);
  const axeOk = engines.reduce((n, e) => n + e.cells.filter(c => c.axe && c.axe.injected && !c.axe.error).length, 0);

  const report = {
    meta: {
      tool: TOOL, version: VERSION, evidenceTier: 'Measured',
      slug: cfg.slug, url: cfg.url,
      startedAt: started.toISOString(), finishedAt: finished.toISOString(), durationMs: finished.getTime() - started.getTime(),
      viewports: viewports.map(v => ({ name: v.name, width: v.width, height: v.height, dpr: v.dpr, isMobile: v.isMobile, hasTouch: v.hasTouch, note: v.note })),
      browsersRequested: cfg.browsers,
      channelPreference: cfg.channel,
      scrollPlan: cfg.scrollPlan,
      axe: cfg.axe ? { path: cfg.axe, tags: cfg.axeTags, injected: !!axeSource } : null,
      extraWidths: cfg.widths,
      options: {
        settleMs: cfg.settle, scrollWaitMs: cfg.scrollWait, timeoutMs: cfg.timeout,
        networkIdleTimeoutMs: Math.min(cfg.timeout, 15000), trialClick: cfg.trialClick,
        headed: cfg.headed, failOnError: cfg.failOnError,
      },
      note: 'Measured evidence from headless Playwright engines at a point in time. WebKit is the Safari engine, not Safari.app; mobile is viewport/DPR/touch emulation, not a physical device.',
    },
    engines,
    summary: {
      cells,
      totals,
      failed,
      probeFailures,
      axeInjection: { requested: !!cfg.axe, cellsWithAxe: axeCells, cellsOk: axeOk },
      engineStatus: engines.map(e => ({ name: e.name, launched: e.launched, version: e.version, channel: e.channel, note: e.note, error: e.error })),
    },
  };

  try {
    fs.writeFileSync(path.join(cfg.out, 'cross-browser-report.json'), JSON.stringify(report, null, 2) + '\n');
    fs.writeFileSync(path.join(cfg.out, 'cross-browser-report.md'), buildMarkdown(report));
  } catch (err) {
    fatal(`Cannot write reports into ${cfg.out}: ${firstLine(err)}\nHINT: check --out is writable and has free space; use --out <dir> to choose another output directory.`);
  }

  // Console summary
  process.stdout.write(`\n${TOOL} v${VERSION} — ${cfg.slug} (${cfg.url})\n`);
  for (const e of engines) {
    if (!e.launched) { process.stdout.write(`  ${e.name.padEnd(8)} NOT RUN — ${String(e.error || '').split(' | ')[0]}\n`); continue; }
    const parts = e.cells.map(c => `${c.viewport}=${statusLabel(c.status)}${c.axe && !c.axe.error ? ` (axe ${c.axe.violationCount}/${c.axe.nodeCount})` : ''}${c.checks.overflow ? `, overflow max ${cellOverflowMax(c)}px` : ''}`);
    process.stdout.write(`  ${e.name.padEnd(8)} ${e.version || '?'} [${e.channel}] — ${parts.join(' · ')}${e.note ? ` — note: ${e.note}` : ''}\n`);
  }
  process.stdout.write(`  Report: ${path.join(cfg.out, 'cross-browser-report.md')}\n  JSON:   ${path.join(cfg.out, 'cross-browser-report.json')}\n`);
  process.stdout.write(`  Totals: ${totals.pass} pass, ${totals.warn} warn, ${totals.fail} fail${probeFailures ? `, ${probeFailures} width probe fail(s)` : ''}\n`);

  if (!anyLaunched) {
    const launchErr = engines.filter(e => !e.launched && e.error).map(e => `${e.name}: ${String(e.error).split(' | ')[0]}`).join('; ');
    process.stderr.write(
      `\nERROR: no browser engine could be launched${launchErr ? ` (${launchErr})` : ''}.\n` +
      'HINT: install engines with `npx playwright install chromium firefox webkit`, or pass --browsers with an installed engine (and --channel bundled to use Playwright\'s Chromium).\n'
    );
    return 2;
  }
  if (cfg.failOnError && failed) return 1;
  return 0;
}

main().then((code) => {
  process.exitCode = code;
}).catch((err) => {
  const message = err && err.message ? err.message : String(err);
  process.stderr.write(`\nERROR: ${message}\n`);
  if (!/HINT:/.test(message)) {
    process.stderr.write('HINT: run `node cross_browser_qa.js --help` for supported options, check the URL is reachable, and confirm Playwright engines are installed.\n');
  }
  process.exitCode = 2;
});
