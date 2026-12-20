#!/usr/bin/env node
/**
 * playwright_audit.js - generic, evidence-producing Playwright audit for any URL / local site.
 *
 * WHAT IT DOES
 *   Opens a page in real Chrome (Playwright, Chrome channel) and records Measured evidence:
 *   - desktop hero + N scroll-fraction screenshots + footer
 *   - mobile hero + scroll steps + footer
 *   - reduced-motion hero, no-JS hero, blocked-WebGL fallback hero
 *   - optional mobile-viewport state passes (--mobile-states): reduced-motion, no-JS, blocked-WebGL
 *   - axe-core scan (optional) at top, selected scroll fractions, footer, mobile, reduced motion
 *   - horizontal-overflow matrix (fresh page per width; --breakpoints auto-adds bp and bp-1px)
 *   - unique transferred payload bytes (initial vs after scroll), by initiator, top files,
 *     scripts, film-like image counts, scrollHeight
 *   - console errors / page errors / failed requests / HTTP >= 400 per mode
 *   and writes:
 *     <out>/audit-report.json   machine-readable evidence (includes `customChecks: []` hook)
 *     <out>/audit-report.md     human-readable report with Fixed / Left for you / Fixed, not
 *                               verified status PLACEHOLDERS (never auto-assigned)
 *     <out>/screenshots/*.png   captured screenshots (incl. state-*-mobile-*.png with --mobile-states)
 *
 * DEPENDENCIES
 *   - Node.js 18+
 *   - playwright (with Chrome installed; launches channel "chrome" by default)
 *   - optional: axe-core source file passed via --axe <path/to/axe.min.js>
 *   Resolve Playwright from this script's location, the current working directory, or NODE_PATH:
 *     NODE_PATH=/path/to/node_modules node playwright_audit.js --url http://127.0.0.1:4178/index.html ...
 *     (or run from a directory that has node_modules/playwright)
 *
 * EXIT CODES
 *   0  run completed (default; even when findings exist)
 *   1  run completed and --fail-on-axe was set, and axe reported at least one violation node
 *   2  fatal error (bad arguments, missing dependency, target unreachable, cannot write output)
 *
 * SECURITY / SCOPE
 *   - Read-only against the target: only navigates, scrolls, screenshots and runs axe in page.
 *   - Only writes inside --out (creates it if needed).
 *   - No site-specific clicks/overrides are hardcoded; add your own evaluate probes in
 *     runCustomChecks() below and their results appear in JSON `customChecks` and the report.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TOOL = 'playwright_audit.js';
const VERSION = '1.0.0';

const DEFAULT_WIDTHS = [360, 390, 430, 560, 768, 860, 861, 1024, 1280, 1440, 1920];
const DEFAULT_AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const DEFAULT_AXE_FRACTIONS = [0.25, 0.5, 0.75, 1];

const HELP = `
${TOOL} v${VERSION} - Playwright evidence audit (screenshots, axe, overflow, payload, errors)

USAGE
  node playwright_audit.js --url <url> [options]

REQUIRED
  --url <url>                Page to audit (http://, https:// or file://)

OUTPUT
  --out <dir>                Output directory (default: ./audit-output)
  --slug <name>              Short site name used in report headers (default: derived from URL)

VIEWPORTS / CAPTURE
  --desktop <WxH>            Desktop viewport (default: 1440x900)
  --mobile <WxH>             Mobile viewport (default: 390x844; DPR 2, isMobile, hasTouch)
  --steps <n>                Desktop scroll-fraction captures after the hero (default: 9)
  --mobile-steps <n>         Mobile scroll captures (default: 6; 0 = hero + footer only)
  --no-mobile                Skip the mobile pass
  --no-states                Skip reduced-motion, no-JS and blocked-WebGL state passes
  --mobile-states            Also capture the three fallback states at the mobile viewport
                             (390x844, DPR 2, isMobile + hasTouch; outputs state-*-mobile-hero.png)

OVERFLOW MATRIX
  --widths <list>            Comma-separated widths, or "none" to skip
                             (default: ${DEFAULT_WIDTHS.join(',')})
  --breakpoints <list>       Comma-separated breakpoints; each adds bp and bp-1px to the matrix
  --matrix-wait <ms>         Settle wait per width on a fresh page (default: 900)

AXE (optional; runs only when --axe is supplied)
  --axe <path>               Path to axe-core axe.min.js (e.g. node_modules/axe-core/axe.min.js)
  --axe-tags <list>          Comma-separated axe tags
                             (default: ${DEFAULT_AXE_TAGS.join(',')})
  --axe-fractions <list>     Scroll fractions to scan on desktop, mapped to nearest step
                             (default: ${DEFAULT_AXE_FRACTIONS.join(',')})
  --fail-on-axe              Exit 1 when axe reports any violation node (default: exit 0)

BROWSER / TIMING
  --channel <name>           Chrome channel for Playwright (default: chrome; use "chromium" if bundled)
  --headed                   Show the browser window (default: headless)
  --timeout <ms>             Navigation / ready / axe timeout (default: 30000)
  --settle <ms>              Wait after initial load before first capture (default: 2400)
  --scroll-wait <ms>         Wait after each scroll step (default: 900)
  --state-wait <ms>          Wait in reduced-motion / blocked-WebGL passes (default: 1500)
  --block-pattern <glob>     Request glob aborted for the blocked-WebGL pass (default: **/three*.js)
  --help, -h                 Show this help and exit
  --version                  Show version and exit

OUTPUTS (inside --out)
  audit-report.json          Structured evidence + customChecks + errors + axe summaries
  audit-report.md            Human-readable report with status placeholders
  screenshots/               desktop-*.png, mobile-*.png, state-*.png,
                             state-*-mobile-*.png (with --mobile-states)

EXIT CODES
  0 completed · 1 completed with axe violations and --fail-on-axe · 2 fatal error

DEPENDENCIES
  Node 18+, Playwright (npm i playwright; Chrome installed), optional axe-core JS file.
  If Playwright is installed elsewhere, run from that directory or set NODE_PATH.
`;

/* ----------------------------------------------------------------------------
 * Argument parsing
 * ------------------------------------------------------------------------- */

function fatal(message) {
  const err = new Error(message);
  err.fatal = true;
  throw err;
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

function parseIntList(text, flag, { min = 1, max = 10000 } = {}) {
  const raw = String(text).trim();
  if (raw === '' || /^none$/i.test(raw)) return [];
  const out = [];
  for (const part of raw.split(',')) {
    const s = part.trim();
    if (!s) continue;
    if (!/^\d+$/.test(s)) fatal(`${flag} expects comma-separated integers, got "${part}"\nHINT: pass ${flag} as comma-separated integers (e.g. 360,768,1024) or "none" to skip.`);
    const n = Number(s);
    if (n < min || n > max) fatal(`${flag} value ${n} out of range (${min}..${max})\nHINT: each ${flag} value must be between ${min} and ${max}.`);
    out.push(n);
  }
  return out;
}

function parseSingleInt(value, flag, { min = 0, max = 10000 } = {}) {
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) fatal(`${flag} expects one integer, got "${value}"\nHINT: pass ${flag} as a single integer between ${min} and ${max}.`);
  const n = Number(s);
  if (n < min || n > max) fatal(`${flag} value ${n} out of range (${min}..${max})\nHINT: pass ${flag} as a single integer between ${min} and ${max}.`);
  return n;
}

function parseFloatList(text, flag) {
  const out = [];
  for (const part of String(text).split(',')) {
    const s = part.trim();
    if (!s) continue;
    const n = Number(s);
    if (!Number.isFinite(n) || n < 0 || n > 1) fatal(`${flag} expects fractions in 0..1, got "${part}"\nHINT: pass ${flag} as comma-separated fractions in 0..1, e.g. --axe-fractions 0.25,0.5,0.75,1.`);
    out.push(n);
  }
  return out;
}

function parseArgs(argv) {
  const opts = {
    url: null,
    out: path.resolve('audit-output'),
    slug: null,
    desktop: { width: 1440, height: 900 },
    mobile: { width: 390, height: 844 },
    steps: 9,
    mobileSteps: 6,
    widths: DEFAULT_WIDTHS.slice(),
    breakpoints: [],
    matrixWait: 900,
    axe: null,
    axeTags: DEFAULT_AXE_TAGS.slice(),
    axeFractions: DEFAULT_AXE_FRACTIONS.slice(),
    failOnAxe: false,
    channel: 'chrome',
    headed: false,
    timeout: 30000,
    settle: 2400,
    scrollWait: 900,
    stateWait: 1500,
    blockPattern: '**/three*.js',
    noMobile: false,
    noStates: false,
    mobileStates: false,
    help: false,
    version: false,
  };

  const valueFlags = new Set([
    '--url', '--out', '--slug', '--desktop', '--mobile', '--steps', '--mobile-steps',
    '--widths', '--breakpoints', '--matrix-wait', '--axe', '--axe-tags', '--axe-fractions',
    '--channel', '--timeout', '--settle', '--scroll-wait', '--state-wait', '--block-pattern',
  ]);
  const boolFlags = new Set(['--headed', '--no-mobile', '--no-states', '--mobile-states', '--fail-on-axe', '--help', '-h', '--version']);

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
      else if (arg === '--no-mobile') opts.noMobile = true;
      else if (arg === '--no-states') opts.noStates = true;
      else if (arg === '--mobile-states') opts.mobileStates = true;
      else if (arg === '--fail-on-axe') opts.failOnAxe = true;
      continue;
    }
    if (!valueFlags.has(arg)) fatal(`Unknown argument: ${arg}\nHINT: run node playwright_audit.js --help for supported options and examples.`);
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
      case '--desktop': opts.desktop = parseViewport(value, '--desktop'); break;
      case '--mobile': opts.mobile = parseViewport(value, '--mobile'); break;
      case '--steps': opts.steps = parseSingleInt(value, '--steps', { min: 1, max: 60 }); break;
      case '--mobile-steps': opts.mobileSteps = parseSingleInt(value, '--mobile-steps', { min: 0, max: 30 }); break;
      case '--widths': opts.widths = parseIntList(value, '--widths', { min: 200, max: 6000 }); break;
      case '--breakpoints': opts.breakpoints = parseIntList(value, '--breakpoints', { min: 200, max: 6000 }); break;
      case '--matrix-wait': opts.matrixWait = parseMs(value, '--matrix-wait'); break;
      case '--axe': opts.axe = path.resolve(value); break;
      case '--axe-tags': opts.axeTags = value.split(',').map(s => s.trim()).filter(Boolean); break;
      case '--axe-fractions': opts.axeFractions = parseFloatList(value, '--axe-fractions'); break;
      case '--channel': opts.channel = value; break;
      case '--timeout': opts.timeout = parseMs(value, '--timeout'); break;
      case '--settle': opts.settle = parseMs(value, '--settle', true); break;
      case '--scroll-wait': opts.scrollWait = parseMs(value, '--scroll-wait'); break;
      case '--state-wait': opts.stateWait = parseMs(value, '--state-wait'); break;
      case '--block-pattern': opts.blockPattern = value; break;
      default: fatal(`Unhandled flag ${arg}\nHINT: run node playwright_audit.js --help for supported options.`);
    }
  }
  if (opts.help || opts.version) return opts;
  if (!opts.url) fatal('--url <url> is required.\nHINT: pass a target URL, e.g. --url http://127.0.0.1:4178/index.html (http://, https:// or file://).');
  if (!/^(https?|file):\/\//i.test(opts.url)) fatal(`--url must start with http://, https:// or file:// (got "${opts.url}")\nHINT: pass a public http(s):// URL or a file:// path, e.g. --url https://example.com/.`);
  if (!opts.axeTags.length) fatal('--axe-tags must list at least one axe tag\nHINT: pass --axe-tags with at least one tag, e.g. --axe-tags wcag2a,wcag2aa.');

  // Breakpoints auto-add bp and bp-1px to the overflow matrix.
  const widthSet = new Set(opts.widths);
  for (const bp of opts.breakpoints) {
    widthSet.add(bp);
    if (bp - 1 >= 200) widthSet.add(bp - 1);
  }
  opts.widths = [...widthSet].sort((a, b) => a - b);
  return opts;
}

function parseMs(value, flag, allowZero = false) {
  if (!/^\d+$/.test(String(value).trim())) fatal(`${flag} expects milliseconds (integer), got "${value}"\nHINT: pass ${flag} as integer milliseconds in ${allowZero ? '0' : '1'}..600000, e.g. --timeout 30000.`);
  const n = Number(value);
  if (n > 600000 || (!allowZero && n < 1)) fatal(`${flag} out of range: ${value}\nHINT: pass ${flag} as integer milliseconds in ${allowZero ? '0' : '1'}..600000.`);
  return n;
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

/* ----------------------------------------------------------------------------
 * Dependency loading
 * ------------------------------------------------------------------------- */

function loadPlaywright() {
  const candidates = [__dirname, process.cwd()];
  try {
    return require('playwright');
  } catch (first) {
    for (const base of candidates) {
      try {
        const resolved = require.resolve('playwright', { paths: [base] });
        return require(resolved);
      } catch (_) { /* keep trying */ }
    }
    fatal(
      'Cannot load "playwright". Install it (npm i playwright) and ensure Chrome is installed, ' +
      'run from a directory that has node_modules/playwright, or set NODE_PATH to that node_modules directory.\n' +
      'HINT: run `npm i playwright && npx playwright install chromium` (or set NODE_PATH=/path/to/node_modules), then re-run.\n' +
      `Original error: ${first.message}`
    );
  }
}

/* ----------------------------------------------------------------------------
 * Page helpers: errors, screenshots, payload, axe
 * ------------------------------------------------------------------------- */

function attachErrorCollector(page, opts = {}) {
  const errors = [];
  const blockedRequests = [];
  const blockedUrls = opts.blockedUrls || [];
  const MAX = 200;
  const push = (entry) => { if (errors.length < MAX) errors.push(entry); };
  page.on('pageerror', (err) => push({ type: 'pageerror', text: String(err && err.message || err) }));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const loc = msg.location();
    push({ type: 'console', text: msg.text().slice(0, 500), url: loc && loc.url ? loc.url : undefined });
  });
  page.on('requestfailed', (req) => {
    const url = req.url();
    const entry = {
      type: 'requestfailed',
      text: `${req.method()} ${url} - ${(req.failure() && req.failure().errorText) || 'failed'}`,
      url,
    };
    if (blockedUrls.includes(url)) blockedRequests.push(entry);
    else push(entry);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      push({ type: 'http', text: `HTTP ${res.status()} ${res.request().method()} ${res.url()}`, url: res.url(), status: res.status() });
    }
  });
  return { errors, blockedRequests };
}

async function gotoWithFallback(page, url, timeout) {
  // networkidle is ideal for settle but can hang on polling pages; fall back to domcontentloaded.
  const netTimeout = Math.min(timeout, 15000);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: netTimeout });
    return 'networkidle';
  } catch (_) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    return 'domcontentloaded';
  }
}

async function takeShot(page, outDir, shots, meta) {
  const rel = `screenshots/${meta.name}`;
  const abs = path.join(outDir, 'screenshots', meta.name);
  await page.screenshot({ path: abs });
  const stat = fs.statSync(abs);
  const entry = {
    name: meta.name,
    file: rel,
    mode: meta.mode,
    state: meta.state,
    scrollFraction: meta.scrollFraction === undefined ? null : meta.scrollFraction,
    bytes: stat.size,
  };
  shots.push(entry);
  return entry;
}

async function collectPayload(page) {
  return page.evaluate(() => {
    const res = performance.getEntriesByType('resource');
    const uniq = new Map();
    for (const r of res) {
      const sz = r.transferSize || r.encodedBodySize || 0;
      const prev = uniq.get(r.name);
      if (!prev || sz > prev.sz) {
        uniq.set(r.name, { sz, initiatorType: r.initiatorType || 'other', name: r.name });
      }
    }
    let total = 0;
    const byType = {};
    for (const e of uniq.values()) {
      total += e.sz;
      byType[e.initiatorType] = (byType[e.initiatorType] || 0) + e.sz;
    }
    const kb = (b) => Math.round(b / 1024);
    const byTypeKB = {};
    for (const [k, v] of Object.entries(byType)) byTypeKB[k] = kb(v);

    const IMG_RE = /\.(png|jpe?g|webp|avif|gif|svg|bmp)(\?|#|$)/i;
    const FILM_RE = /(frames?|film)/i;
    const pathOf = (u) => { try { return new URL(u, location.href).pathname; } catch (_) { return u; } };
    const tailOf = (u) => {
      try {
        const x = new URL(u, location.href);
        return x.pathname.split('/').slice(-2).join('/') + (x.search ? x.search.slice(0, 24) : '');
      } catch (_) { return String(u).split('/').slice(-2).join('/'); }
    };
    const isFilmImage = (e) => {
      const p = pathOf(e.name);
      return FILM_RE.test(p) && (e.initiatorType === 'img' || IMG_RE.test(p));
    };

    const values = [...uniq.values()];
    const filmImgs = values.filter(isFilmImage);
    const scripts = [...new Set(
      values
        .filter(e => e.initiatorType === 'script' || /\.m?js(\?|#|$)/i.test(e.name))
        .map(e => pathOf(e.name).split('/').pop() || e.name)
    )];
    const topFiles = values
      .slice()
      .sort((a, b) => b.sz - a.sz)
      .slice(0, 8)
      .map(e => ({ file: tailOf(e.name), kb: kb(e.sz), bytes: e.sz, initiator: e.initiatorType }));

    return {
      uniqueKB: kb(total),
      uniqueBytes: total,
      requests: res.length,
      uniqueRequests: uniq.size,
      byTypeKB,
      scripts,
      imgCount: res.filter(r => r.initiatorType === 'img').length,
      filmLikeImages: filmImgs.length,
      filmLikeKB: kb(filmImgs.reduce((a, e) => a + e.sz, 0)),
      topFiles,
      scrollHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: innerWidth,
      cls: document.documentElement.className || '',
      canvasCount: document.querySelectorAll('canvas').length,
      note: 'Bytes = max(transferSize, encodedBodySize) per unique URL from Resource Timing; cross-origin resources without Timing-Allow-Origin report 0, so totals are lower bounds.',
    };
  });
}

async function runAxe(page, axeSource, state, tags, timeout) {
  try {
    await page.evaluate(axeSource);
    const result = await page.evaluate(async ({ tags: tagList, timeoutMs }) => {
      if (!window.axe || typeof window.axe.run !== 'function') throw new Error('axe.run not available after injection');
      const run = window.axe.run(document, { runOnly: { type: 'tag', values: tagList } });
      const timer = new Promise((_, reject) => setTimeout(() => reject(new Error(`axe.run timed out after ${timeoutMs}ms`)), timeoutMs));
      const x = await Promise.race([run, timer]);
      return {
        violations: x.violations.map(v => ({
          id: v.id,
          impact: v.impact || 'unknown',
          help: v.help || '',
          count: v.nodes.length,
          targets: v.nodes.slice(0, 5).map(n => ({
            target: Array.isArray(n.target) ? n.target.join(' ') : String(n.target),
            html: (n.html || '').slice(0, 160),
          })),
        })),
        passes: x.passes ? x.passes.length : 0,
        incomplete: x.incomplete ? x.incomplete.length : 0,
        inapplicable: x.inapplicable ? x.inapplicable.length : 0,
      };
    }, { tags, timeoutMs: timeout });
    const nodeCount = result.violations.reduce((a, v) => a + v.count, 0);
    return { state, ...result, violationCount: result.violations.length, nodeCount };
  } catch (err) {
    return { state, error: String((err && err.message) || err), violations: [], violationCount: 0, nodeCount: 0 };
  }
}

function impactRank(impact) {
  return { critical: 4, serious: 3, moderate: 2, minor: 1 }[String(impact || '').toLowerCase()] || 0;
}

function summarizeAxe(runs) {
  const byRule = new Map();
  let states = 0;
  let stateErrors = 0;
  let nodeInstances = 0;
  let incomplete = 0;
  for (const run of runs) {
    if (!run) continue;
    states++;
    if (run.error) { stateErrors++; continue; }
    incomplete += run.incomplete || 0;
    for (const v of run.violations || []) {
      nodeInstances += v.count;
      const cur = byRule.get(v.id) || { id: v.id, impact: v.impact, help: v.help, nodes: 0, states: [] };
      cur.nodes += v.count;
      cur.states.push(run.state);
      if (impactRank(v.impact) > impactRank(cur.impact)) cur.impact = v.impact;
      byRule.set(v.id, cur);
    }
  }
  const rules = [...byRule.values()].sort((a, b) => impactRank(b.impact) - impactRank(a.impact) || b.nodes - a.nodes || a.id.localeCompare(b.id));
  return { statesRun: states, stateErrors, ruleCount: rules.length, nodeInstances, incomplete, rules };
}

/* ----------------------------------------------------------------------------
 * Site-specific custom checks hook
 * ------------------------------------------------------------------------- */

/**
 * Add your own read-only evaluate probes here (e.g. click a menu, check focus trap,
 * open a drawer, submit an empty form). `ctx` gives { page, mode, cfg, phase }.
 * Return an array of plain objects; they are stored in JSON `customChecks` and listed
 * in the markdown report. Nothing is called unless you uncomment/implement a check.
 *
 * Example:
 *   if (ctx.phase === 'desktop') {
 *     await ctx.page.locator('#menuOpen').click();
 *     results.push({ mode: 'desktop', check: 'menu opens', pass: await ctx.page.locator('#menu').isVisible() });
 *   }
 */
async function runCustomChecks(_ctx) {
  return [];
}

/* ----------------------------------------------------------------------------
 * Passes
 * ------------------------------------------------------------------------- */

async function captureDesktop(browser, cfg, axeSource, outDir, shots) {
  const page = await browser.newPage({ viewport: cfg.desktop });
  const collector = attachErrorCollector(page);
  const d = {
    viewport: cfg.desktop,
    screenshots: [],
    errors: collector.errors,
    payloadInitial: null,
    payloadAfter: null,
    scrollHeight: null,
    axe: { top: null, scroll: [], footer: null },
  };
  try {
    d.waitUntil = await gotoWithFallback(page, cfg.url, cfg.timeout);
    await page.waitForTimeout(cfg.settle);
    d.payloadInitial = await collectPayload(page);
    d.screenshots.push(await takeShot(page, outDir, shots, {
      name: 'desktop-00-hero.png', mode: 'desktop', state: 'hero', scrollFraction: 0,
    }));
    if (axeSource) d.axe.top = await runAxe(page, axeSource, 'desktop/top', cfg.axeTags, cfg.timeout);

    const geo = await page.evaluate(() => ({
      maxY: Math.max(0, document.documentElement.scrollHeight - innerHeight),
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: innerHeight,
    }));
    d.scrollHeight = geo.scrollHeight;

    // Map requested axe fractions to the nearest captured scroll step.
    const axeStepToFraction = new Map();
    if (axeSource) {
      for (const af of cfg.axeFractions) {
        const s = Math.min(cfg.steps, Math.max(1, Math.round(af * cfg.steps)));
        if (!axeStepToFraction.has(s)) axeStepToFraction.set(s, af);
      }
    }

    for (let i = 1; i <= cfg.steps; i++) {
      const f = i / cfg.steps;
      const y = Math.round(geo.maxY * f);
      await page.evaluate(yy => window.scrollTo(0, yy), y);
      await page.waitForTimeout(cfg.scrollWait);
      d.screenshots.push(await takeShot(page, outDir, shots, {
        name: `desktop-${String(i).padStart(2, '0')}-step.png`,
        mode: 'desktop',
        state: `scroll-${f.toFixed(3)}`,
        scrollFraction: f,
      }));
      if (axeSource && axeStepToFraction.has(i)) {
        const run = await runAxe(page, axeSource, `desktop/scroll-${f.toFixed(2)}`, cfg.axeTags, cfg.timeout);
        d.axe.scroll.push({ ...run, requestedFraction: axeStepToFraction.get(i), fraction: f, y });
      }
    }

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(Math.max(cfg.scrollWait, 1200));
    d.screenshots.push(await takeShot(page, outDir, shots, {
      name: 'desktop-99-footer.png', mode: 'desktop', state: 'footer', scrollFraction: 1,
    }));
    if (axeSource) d.axe.footer = await runAxe(page, axeSource, 'desktop/footer', cfg.axeTags, cfg.timeout);
    d.payloadAfter = await collectPayload(page);
  } finally {
    await page.close().catch(() => {});
  }
  return d;
}

async function captureMobile(browser, cfg, axeSource, outDir, shots) {
  const page = await browser.newPage({
    viewport: cfg.mobile,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const collector = attachErrorCollector(page);
  const m = {
    viewport: cfg.mobile,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    screenshots: [],
    errors: collector.errors,
    payloadInitial: null,
    payloadAfter: null,
    scrollHeight: null,
    axe: { top: null, footer: null },
  };
  try {
    m.waitUntil = await gotoWithFallback(page, cfg.url, cfg.timeout);
    await page.waitForTimeout(cfg.settle);
    m.payloadInitial = await collectPayload(page);
    m.screenshots.push(await takeShot(page, outDir, shots, {
      name: 'mobile-00-hero.png', mode: 'mobile', state: 'hero', scrollFraction: 0,
    }));
    if (axeSource) m.axe.top = await runAxe(page, axeSource, 'mobile/top', cfg.axeTags, cfg.timeout);

    const geo = await page.evaluate(() => ({
      maxY: Math.max(0, document.documentElement.scrollHeight - innerHeight),
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: innerHeight,
    }));
    m.scrollHeight = geo.scrollHeight;

    for (let i = 1; i <= cfg.mobileSteps; i++) {
      const f = i / cfg.mobileSteps;
      const y = Math.round(geo.maxY * f);
      await page.evaluate(yy => window.scrollTo(0, yy), y);
      await page.waitForTimeout(cfg.scrollWait);
      m.screenshots.push(await takeShot(page, outDir, shots, {
        name: `mobile-${String(i).padStart(2, '0')}-step.png`,
        mode: 'mobile',
        state: `scroll-${f.toFixed(3)}`,
        scrollFraction: f,
      }));
    }

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(Math.max(cfg.scrollWait, 1000));
    m.screenshots.push(await takeShot(page, outDir, shots, {
      name: 'mobile-99-footer.png', mode: 'mobile', state: 'footer', scrollFraction: 1,
    }));
    if (axeSource) m.axe.footer = await runAxe(page, axeSource, 'mobile/footer', cfg.axeTags, cfg.timeout);
    m.payloadAfter = await collectPayload(page);
  } finally {
    await page.close().catch(() => {});
  }
  return m;
}

async function captureStateSet(browser, cfg, axeSource, outDir, shots, variant) {
  const isMobile = variant === 'mobile';
  const viewportInfo = isMobile
    ? { viewport: cfg.mobile, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: cfg.desktop };
  const ctxBase = isMobile
    ? { viewport: cfg.mobile, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: cfg.desktop };
  const suffix = isMobile ? '-mobile' : '';
  const shotName = (base) => `state-${base}${suffix}-hero.png`;
  const modeName = (base) => `${base}${suffix}`;
  const axeState = (base) => `${base}${suffix}/hero`;
  const states = {};

  // Reduced motion
  try {
    const ctx = await browser.newContext({ ...ctxBase, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const collector = attachErrorCollector(page);
    const r = { ...viewportInfo, errors: collector.errors, axe: null, snapshot: null };
    await gotoWithFallback(page, cfg.url, cfg.timeout);
    await page.waitForTimeout(cfg.stateWait);
    r.screenshots = [await takeShot(page, outDir, shots, {
      name: shotName('reduced'), mode: modeName('reduced'), state: 'hero', scrollFraction: 0,
    })];
    r.snapshot = await page.evaluate(() => ({
      prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      cls: document.documentElement.className || '',
      scrollHeight: document.documentElement.scrollHeight,
      canvases: Array.from(document.querySelectorAll('canvas')).map(c => {
        const cs = getComputedStyle(c);
        return { width: c.width, height: c.height, display: cs.display, opacity: cs.opacity };
      }),
    }));
    if (axeSource) r.axe = await runAxe(page, axeSource, axeState('reduced'), cfg.axeTags, cfg.timeout);
    await ctx.close();
    states.reduced = r;
  } catch (err) {
    states.reduced = { error: String((err && err.message) || err) };
  }

  // No JavaScript
  try {
    const ctx = await browser.newContext({ ...ctxBase, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(cfg.url, { waitUntil: 'load', timeout: cfg.timeout });
    await page.waitForTimeout(Math.min(cfg.stateWait, 1000));
    const r = { ...viewportInfo, snapshot: null, errors: [] };
    r.screenshots = [await takeShot(page, outDir, shots, {
      name: shotName('nojs'), mode: modeName('nojs'), state: 'hero', scrollFraction: 0,
    })];
    r.snapshot = await page.evaluate(() => {
      const hidden = Array.from(document.querySelectorAll('[hidden]'));
      return {
        cls: document.documentElement.className || '',
        h1: (document.querySelector('h1') && document.querySelector('h1').innerText || '').slice(0, 140),
        hiddenElements: hidden.length,
        hiddenButVisible: hidden.filter(e => getComputedStyle(e).display !== 'none').length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        bodyTextLength: (document.body.innerText || '').trim().length,
      };
    });
    await ctx.close();
    states.nojs = r;
  } catch (err) {
    states.nojs = { error: String((err && err.message) || err) };
  }

  // Blocked WebGL / three*.js fallback
  try {
    const page = await browser.newPage(ctxBase);
    const blockedUrls = [];
    const collector = attachErrorCollector(page, { blockedUrls });
    await page.route(cfg.blockPattern, (route) => {
      const url = route.request().url();
      blockedUrls.push(url);
      route.abort().catch(() => {});
    });
    const r = { ...viewportInfo, blockPattern: cfg.blockPattern, errors: collector.errors, blockedRequests: collector.blockedRequests, snapshot: null };
    await gotoWithFallback(page, cfg.url, cfg.timeout);
    await page.waitForTimeout(cfg.stateWait);
    r.screenshots = [await takeShot(page, outDir, shots, {
      name: shotName('fallback'), mode: modeName('fallback'), state: 'blocked-webgl', scrollFraction: 0,
    })];
    r.snapshot = await page.evaluate(() => ({
      cls: document.documentElement.className || '',
      canvases: Array.from(document.querySelectorAll('canvas')).map(c => {
        const cs = getComputedStyle(c);
        return { display: cs.display, opacity: cs.opacity };
      }),
      bodyText: (document.body.innerText || '').trim().slice(0, 200),
    }));
    await page.close().catch(() => {});
    states.fallback = r;
  } catch (err) {
    states.fallback = { error: String((err && err.message) || err) };
  }

  return states;
}

async function captureStates(browser, cfg, axeSource, outDir, shots) {
  return captureStateSet(browser, cfg, axeSource, outDir, shots, 'desktop');
}

async function captureMobileStates(browser, cfg, axeSource, outDir, shots) {
  return captureStateSet(browser, cfg, axeSource, outDir, shots, 'mobile');
}

async function runOverflowMatrix(browser, cfg) {
  const rows = [];
  for (const width of cfg.widths) {
    let page = null;
    try {
      page = await browser.newPage({ viewport: { width, height: cfg.desktop.height } });
      await page.goto(cfg.url, { waitUntil: 'domcontentloaded', timeout: cfg.timeout });
      await page.waitForTimeout(cfg.matrixWait);
      const row = await page.evaluate(() => {
        const iw = innerWidth;
        const sw = document.documentElement.scrollWidth;
        const cw = document.documentElement.clientWidth;
        const culprits = [];
        if (sw > iw) {
          const all = document.querySelectorAll('body *');
          const limit = Math.min(all.length, 5000);
          for (let i = 0; i < limit && culprits.length < 6; i++) {
            const el = all[i];
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) continue;
            if (r.right > iw + 1) {
              culprits.push({
                tag: el.tagName.toLowerCase(),
                id: el.id || '',
                cls: (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.'),
                right: Math.round(r.right),
                width: Math.round(r.width),
              });
            }
          }
        }
        return {
          width: iw,
          innerWidth: iw,
          scrollWidth: sw,
          clientWidth: cw,
          overflow: sw > iw,
          scrollHeight: document.documentElement.scrollHeight,
          culprits,
        };
      });
      rows.push(row);
    } catch (err) {
      rows.push({ width, innerWidth: width, scrollWidth: null, overflow: null, error: String((err && err.message) || err) });
    } finally {
      if (page) await page.close().catch(() => {});
    }
  }
  return rows;
}

/* ----------------------------------------------------------------------------
 * Markdown report
 * ------------------------------------------------------------------------- */

function md(text) {
  return String(text === undefined || text === null ? '' : text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function truncate(text, max) {
  const s = String(text === undefined || text === null ? '' : text);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function fmtKB(kb) {
  if (kb === null || kb === undefined) return 'n/a';
  return `${Number(kb).toLocaleString('en-US')} KB`;
}

function fmtByType(byTypeKB) {
  const entries = Object.entries(byTypeKB || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return 'n/a';
  return entries.map(([k, v]) => `${k} ${v} KB`).join(' · ');
}

function renderAxeStateLines(run) {
  if (!run) return ['_Not run._', ''];
  if (run.error) return [`**Axe error:** ${md(run.error)}`, ''];
  const lines = [];
  const meta = `violations: ${run.violationCount} rule(s) / ${run.nodeCount} node(s) · passes: ${run.passes} · incomplete (needs review): ${run.incomplete}`;
  if (!run.violations.length) {
    lines.push(`No violations. (${meta})`, '');
    return lines;
  }
  lines.push(`Measured: ${meta}`, '');
  lines.push('| Rule | Impact | Nodes | Sample targets |', '| --- | --- | ---: | --- |');
  for (const v of run.violations) {
    const targets = v.targets.map(t => `\`${md(truncate(t.target, 70))}\``).join('<br>');
    lines.push(`| \`${md(v.id)}\` | ${md(v.impact)} | ${v.count} | ${targets} |`);
  }
  lines.push('');
  return lines;
}

function buildMarkdown(report) {
  const { meta, desktop, mobile, states, mobileStates, overflow, axeSummary, screenshots, errorsSummary } = report;
  const L = [];
  const axe = axeSummary || { statesRun: 0, stateErrors: 0, ruleCount: 0, nodeInstances: 0, incomplete: 0, rules: [] };
  const overflowRows = overflow || [];
  const overflowWidths = overflowRows.filter(r => r.overflow === true).map(r => r.width);
  const overflowErrors = overflowRows.filter(r => r.error);
  const mobileOk = Boolean(mobile && !mobile.error);
  const totalErrors = Object.values(errorsSummary || {}).reduce((a, list) => a + (list ? list.length : 0), 0);

  L.push(`# Playwright Audit — ${md(meta.slug)}`);
  L.push('');
  L.push(`**URL:** ${md(meta.url)} · **Date:** ${md(meta.timestamp)} · **Tool:** \`${TOOL}\` v${VERSION}`);
  L.push(`**Evidence tier:** **Measured** — headless Chrome lab run via Playwright on one machine/network; not field data (no CrUX/Lighthouse lab metrics, no real devices).`);
  L.push(`**Statuses:** this script never assigns fix statuses. Every status cell is a placeholder: **Fixed / Left for you / Fixed, not verified** — the auditor marks one after human verification.`);
  L.push('');

  // Summary
  L.push('## Summary');
  L.push('');
  L.push('| Check | Measured result | Evidence tier | Status (placeholder — auditor assigns) |');
  L.push('| --- | --- | --- | --- |');
  if (meta.axeEnabled) {
    const axeText = axe.stateErrors
      ? `${axe.ruleCount} rule(s), ${axe.nodeInstances} node(s) across ${axe.statesRun} state(s); ${axe.stateErrors} state error(s)`
      : `${axe.ruleCount} rule(s), ${axe.nodeInstances} node(s) across ${axe.statesRun} state(s)`;
    L.push(`| Axe (${md(meta.axeTags.join(', '))}) | ${md(axeText)} | Measured | Fixed / Left for you / Fixed, not verified |`);
  } else {
    L.push('| Axe | Not run (no `--axe` path supplied) | n/a | Fixed / Left for you / Fixed, not verified |');
  }
  if (overflowRows.length) {
    const ovText = overflowWidths.length
      ? `${overflowWidths.length} of ${overflowRows.length} widths overflow (${overflowWidths.join(', ')} px)`
      : `0 of ${overflowRows.length} widths overflow`;
    L.push(`| Horizontal overflow | ${md(ovText)}${overflowErrors.length ? `; ${overflowErrors.length} width(s) failed to load` : ''} | Measured | Fixed / Left for you / Fixed, not verified |`);
  } else {
    L.push('| Horizontal overflow | Skipped (`--widths none`) | n/a | Fixed / Left for you / Fixed, not verified |');
  }
  if (desktop) {
    L.push(`| Payload — desktop initial | ${fmtKB(desktop.payloadInitial.uniqueKB)} unique · ${desktop.payloadInitial.uniqueRequests} unique / ${desktop.payloadInitial.requests} requests · ${desktop.payloadInitial.filmLikeImages} film-like image(s) | Measured | Fixed / Left for you / Fixed, not verified |`);
    L.push(`| Payload — desktop after scroll pass | ${fmtKB(desktop.payloadAfter.uniqueKB)} unique · ${desktop.payloadAfter.filmLikeImages} film-like image(s) | Measured | Fixed / Left for you / Fixed, not verified |`);
  }
  if (mobileOk) {
    L.push(`| Payload — mobile initial | ${fmtKB(mobile.payloadInitial.uniqueKB)} unique · ${mobile.payloadInitial.uniqueRequests} unique / ${mobile.payloadInitial.requests} requests · ${mobile.payloadInitial.filmLikeImages} film-like image(s) | Measured | Fixed / Left for you / Fixed, not verified |`);
  } else if (mobile && mobile.error) {
    L.push(`| Payload — mobile initial | Pass failed: ${md(truncate(mobile.error, 120))} | Measured | Fixed / Left for you / Fixed, not verified |`);
  }
  L.push(`| Console / page errors | ${totalErrors} recorded across modes (see Console errors) | Measured | Fixed / Left for you / Fixed, not verified |`);
  const stateSummary = (set) => {
    const parts = [];
    for (const key of ['reduced', 'nojs', 'fallback']) {
      const s = set[key];
      if (!s) continue;
      parts.push(`${key}: ${s.error ? 'error' : 'captured'}`);
    }
    return parts.join(' · ');
  };
  if (states) {
    L.push(`| State passes (reduced / no-JS / blocked WebGL) | ${md(stateSummary(states))} | Measured | Fixed / Left for you / Fixed, not verified |`);
    if (mobileStates) {
      L.push(`| Mobile state passes (reduced / no-JS / blocked WebGL) | ${md(stateSummary(mobileStates))} | Measured | Fixed / Left for you / Fixed, not verified |`);
    }
  } else {
    L.push('| State passes (reduced / no-JS / blocked WebGL) | Skipped (`--no-states`) | n/a | Fixed / Left for you / Fixed, not verified |');
  }
  L.push(`| Screenshots | ${screenshots.length} captured in \`screenshots/\` | Measured | Fixed / Left for you / Fixed, not verified |`);
  L.push('');
  L.push(`**Run options:** desktop ${meta.options.desktop.width}×${meta.options.desktop.height} · mobile ${meta.options.mobile.width}×${meta.options.mobile.height}${meta.options.noMobile ? ' (skipped)' : ''} · steps ${meta.options.steps} (mobile ${meta.options.mobileSteps}) · widths [${meta.options.widths.join(', ')}] · breakpoints [${meta.options.breakpoints.join(', ')}] · axe ${meta.axeEnabled ? 'on' : 'off'} · duration ${(meta.durationMs / 1000).toFixed(1)} s${meta.options.mobileStates ? ' · mobile states on' : ''}`);
  L.push('');

  // Evidence & limits
  L.push('## Evidence & limits');
  L.push('');
  L.push(`- **Evidence tier: Measured.** Produced by \`${TOOL}\` v${VERSION} on ${md(meta.timestamp)} against ${md(meta.url)} using ${md(meta.browser || 'Chrome')} via Playwright channel \`${md(meta.options.channel)}\`.`);
  L.push(`- **Desktop pass:** ${md(JSON.stringify(meta.options.desktop))}, load state \`${md(desktop.waitUntil)}\`, ${meta.options.steps} scroll-fraction capture(s) + hero + footer, settle ${meta.options.settle} ms, scroll wait ${meta.options.scrollWait} ms.`);
  if (mobileOk) L.push(`- **Mobile pass:** ${md(JSON.stringify(meta.options.mobile))}, DPR 2, isMobile + hasTouch, load state \`${md(mobile.waitUntil)}\`, ${meta.options.mobileSteps} scroll capture(s) + hero + footer.`);
  if (mobile && mobile.error) L.push(`- **Mobile pass failed:** ${md(mobile.error)}`);
  if (states) {
    L.push(`- **State passes:** reduced motion (desktop viewport, \`prefers-reduced-motion: reduce\`), no JavaScript (desktop viewport, JS disabled), blocked WebGL (\`${md(meta.options.blockPattern)}\` requests aborted).`);
  }
  if (mobileStates) {
    L.push(`- **Mobile state passes:** ${md(JSON.stringify(meta.options.mobile))} (DPR 2, isMobile + hasTouch), reduced motion, no JavaScript, blocked WebGL (\`${md(meta.options.blockPattern)}\` requests aborted). Files: \`state-reduced-mobile-hero.png\`, \`state-nojs-mobile-hero.png\`, \`state-fallback-mobile-hero.png\`.`);
  }
  L.push('- **Not measured / limits:** real phones and tablets, Safari/Firefox/Edge, field Core Web Vitals (LCP/INP/CLS/TTFB), screen readers, keyboard focus order, form submission/back-end, WebGL frame rate and GPU memory, cross-origin bytes hidden by missing Timing-Allow-Origin (reported as 0), request timing under real networks, third-party embeds that block automation.');
  L.push('- **Payload note:** unique bytes = max(`transferSize`, `encodedBodySize`) per resource URL from `performance.getEntriesByType(\'resource\')`; totals are lower bounds when resources are cross-origin without Timing-Allow-Origin or served from memory cache.');
  L.push('- **Overflow note:** fresh page per width; `document.documentElement.scrollWidth > window.innerWidth`. Culprit elements are candidates (an ancestor may clip them).');
  L.push('');

  // Axe
  L.push('## Axe');
  L.push('');
  if (!meta.axeEnabled) {
    L.push('Axe was not run. Re-run with `--axe <path-to-axe.min.js>` to add measured accessibility violations.');
    L.push('');
  } else {
    L.push(`Tags: \`${meta.axeTags.join(', ')}\` · states scanned: ${axe.statesRun} · rules violated: ${axe.ruleCount} · violation nodes: ${axe.nodeInstances} · incomplete (needs manual review): ${axe.incomplete}${axe.stateErrors ? ` · state errors: ${axe.stateErrors}` : ''}`);
    L.push('');
    if (axe.rules.length) {
      L.push('### Violations by rule (across states)');
      L.push('');
      L.push('| Rule | Impact | Nodes | States | Help |');
      L.push('| --- | --- | ---: | --- | --- |');
      for (const r of axe.rules) {
        L.push(`| \`${md(r.id)}\` | ${md(r.impact)} | ${r.nodes} | ${md(r.states.join(', '))} | ${md(truncate(r.help, 120))} |`);
      }
      L.push('');
    }
    L.push('### Per state');
    L.push('');
    L.push('#### Desktop — top');
    L.push('');
    L.push(...renderAxeStateLines(desktop.axe.top));
    if (desktop.axe.scroll && desktop.axe.scroll.length) {
      for (const run of desktop.axe.scroll) {
        L.push(`#### Desktop — scroll ${(run.fraction * 100).toFixed(0)}% (step y=${run.y}; requested fraction ${run.requestedFraction})`);
        L.push('');
        L.push(...renderAxeStateLines(run));
      }
    }
    L.push('#### Desktop — footer');
    L.push('');
    L.push(...renderAxeStateLines(desktop.axe.footer));
    if (mobileOk) {
      L.push('#### Mobile — top');
      L.push('');
      L.push(...renderAxeStateLines(mobile.axe.top));
      L.push('#### Mobile — footer');
      L.push('');
      L.push(...renderAxeStateLines(mobile.axe.footer));
    } else if (mobile && mobile.error) {
      L.push('#### Mobile');
      L.push('');
      L.push(`Mobile pass failed: ${md(mobile.error)}`);
      L.push('');
    }
    if (states && states.reduced) {
      L.push('#### Reduced motion — hero');
      L.push('');
      if (states.reduced.error) L.push(`State pass error: ${md(states.reduced.error)}`, '');
      else L.push(...renderAxeStateLines(states.reduced.axe));
    }
  }

  // Overflow
  L.push('## Overflow');
  L.push('');
  if (!overflowRows.length) {
    L.push('Overflow matrix skipped (`--widths none`).');
    L.push('');
  } else {
    L.push(`Fresh page per width at ${meta.options.desktop.height}px height. Overflowing widths: **${overflowWidths.length ? overflowWidths.join(', ') + ' px' : 'none'}**.`);
    L.push('');
    L.push('| Viewport width | innerWidth | scrollWidth | Overflow | scrollHeight | Candidate culprits |');
    L.push('| ---: | ---: | ---: | --- | ---: | --- |');
    for (const r of overflowRows) {
      if (r.error) {
        L.push(`| ${r.width} | n/a | n/a | error | n/a | ${md(truncate(r.error, 120))} |`);
        continue;
      }
      const culprits = (r.culprits || []).map(c => `\`${md(c.tag)}${c.id ? '#' + md(c.id) : ''}${c.cls ? '.' + md(c.cls) : ''}\` (right ${c.right})`).join('<br>');
      L.push(`| ${r.width} | ${r.innerWidth} | ${r.scrollWidth} | ${r.overflow ? '**YES**' : 'no'} | ${r.scrollHeight} | ${culprits || '—'} |`);
    }
    L.push('');
  }

  // Payload
  L.push('## Payload');
  L.push('');
  if (!desktop) {
    L.push('Desktop pass unavailable.');
    L.push('');
  } else {
    const payloadBlock = (title, p) => {
      L.push(`### ${title}`);
      L.push('');
      L.push(`- Unique transferred bytes: **${fmtKB(p.uniqueKB)}** (${p.uniqueBytes.toLocaleString('en-US')} bytes) · unique resources: ${p.uniqueRequests} · resource entries: ${p.requests}`);
      L.push(`- By initiator: ${fmtByType(p.byTypeKB)}`);
      L.push(`- Scripts (${p.scripts.length}): ${p.scripts.length ? p.scripts.map(s => '`' + md(s) + '`').join(', ') : 'none'}`);
      L.push(`- Images: ${p.imgCount} \`img\` resource(s) · film-like images (path contains frame/frames/film): **${p.filmLikeImages}** (${fmtKB(p.filmLikeKB)})`);
      L.push(`- scrollHeight: ${p.scrollHeight} px · scrollWidth: ${p.scrollWidth} / innerWidth: ${p.innerWidth} · \`<canvas>\`: ${p.canvasCount} · \`<html>\` class: \`${md(p.cls)}\``);
      L.push('');
      if (p.topFiles && p.topFiles.length) {
        L.push('| Top files | KB | Initiator |');
        L.push('| --- | ---: | --- |');
        for (const f of p.topFiles) L.push(`| \`${md(truncate(f.file, 90))}\` | ${f.kb} | ${md(f.initiator)} |`);
        L.push('');
      }
    };
    payloadBlock(`Desktop ${meta.options.desktop.width}×${meta.options.desktop.height} — initial`, desktop.payloadInitial);
    payloadBlock(`Desktop ${meta.options.desktop.width}×${meta.options.desktop.height} — after scroll pass`, desktop.payloadAfter);
    if (mobileOk) {
      payloadBlock(`Mobile ${meta.options.mobile.width}×${meta.options.mobile.height} — initial`, mobile.payloadInitial);
      payloadBlock(`Mobile ${meta.options.mobile.width}×${meta.options.mobile.height} — after scroll pass`, mobile.payloadAfter);
    }
    L.push(`_${md(desktop.payloadInitial.note)}_`);
    L.push('');
  }

  // Console errors
  L.push('## Console errors');
  L.push('');
  const errorModes = [
    ['Desktop', errorsSummary.desktop],
    ['Mobile', errorsSummary.mobile],
    ['Reduced motion', errorsSummary.reduced],
    ['Blocked WebGL', errorsSummary.fallback],
  ];
  if (mobileStates) {
    errorModes.push(['Reduced motion (mobile)', errorsSummary.reducedMobile], ['Blocked WebGL (mobile)', errorsSummary.fallbackMobile]);
  }
  for (const [label, list] of errorModes) {
    L.push(`### ${label} — ${list ? list.length : 0} error(s)`);
    L.push('');
    if (!list || !list.length) {
      L.push('None recorded.');
      L.push('');
      continue;
    }
    for (const e of list) L.push(`- \`${md(e.type)}\` ${md(truncate(e.text, 300))}`);
    L.push('');
  }
  for (const [label, fallbackState] of [['Blocked WebGL', states && states.fallback], ['Blocked WebGL (mobile)', mobileStates && mobileStates.fallback]]) {
    if (!fallbackState) continue;
    L.push(`### ${label} — intentionally aborted requests (${(fallbackState.blockedRequests || []).length})`);
    L.push('');
    const blocked = fallbackState.blockedRequests || [];
    if (!blocked.length) L.push('None — the block pattern matched no request (the site may not load a matching script).');
    else for (const e of blocked) L.push(`- \`${md(e.type)}\` ${md(truncate(e.text, 300))}`);
    L.push('');
    L.push('_Console "Failed to load resource" errors in this pass are expected consequences of the intentional abort._');
    L.push('');
  }
  if (errorsSummary.nojs && errorsSummary.nojs.length) {
    L.push('### No-JS pass errors');
    L.push('');
    for (const e of errorsSummary.nojs) L.push(`- ${md(truncate(e.text || JSON.stringify(e), 300))}`);
    L.push('');
  }

  // Screenshots index
  L.push('## Screenshots index');
  L.push('');
  L.push(`${screenshots.length} screenshot(s) written under \`${md(path.basename(meta.outDir))}/screenshots/\`.`);
  L.push('');
  L.push('| # | File | Mode | State | Scroll fraction | Size |');
  L.push('| ---: | --- | --- | --- | ---: | ---: |');
  screenshots.forEach((s, i) => {
    L.push(`| ${i + 1} | \`${md(s.file)}\` | ${md(s.mode)} | ${md(s.state)} | ${s.scrollFraction === null ? '—' : s.scrollFraction.toFixed(2)} | ${Math.round((s.bytes || 0) / 1024)} KB |`);
  });
  L.push('');

  // State snapshots (extra measured signals)
  if (states || mobileStates) {
    L.push('## State snapshots');
    L.push('');
    for (const [set, suffix] of [[states, ''], [mobileStates, ' (mobile)']]) {
      if (!set) continue;
      if (set.error) { L.push(`- **State passes${suffix}:** error — ${md(set.error)}`); continue; }
      for (const [key, label] of [['reduced', 'Reduced motion'], ['nojs', 'No JavaScript'], ['fallback', 'Blocked WebGL']]) {
        const s = set[key];
        if (!s) continue;
        if (s.error) { L.push(`- **${label}${suffix}:** error — ${md(s.error)}`); continue; }
        L.push(`- **${label}${suffix}:** \`${md(JSON.stringify(s.snapshot))}\``);
      }
    }
    L.push('');
  }

  // Custom checks
  L.push('## Custom checks');
  L.push('');
  if (report.customChecks && report.customChecks.length) {
    for (const c of report.customChecks) L.push(`- ${md(JSON.stringify(c))}`);
  } else {
    L.push('None run. Site-specific interactions (menu, tabs, form errors, drawer, receipt) are not hardcoded in this generic script; add probes in `runCustomChecks()` in the script source.');
  }
  L.push('');

  // Unverified / manual
  L.push('## Unverified / manual checks');
  L.push('');
  L.push('- [ ] Assign a status to each Summary row: **Fixed** / **Left for you** / **Fixed, not verified** (not auto-assigned).');
  L.push('- [ ] Interactive and chrome states not covered generically: open menu (focus trap, Escape, return focus), active tab, hover/focus-visible, form error + receipt, disclosure open, drawer keyboard.');
  L.push('- [ ] Scroll cinema / motion review as frames or video (Motion/Scroll/WebGL scores need frame-sequence evidence; stills alone are `[inferred]`).');
  L.push('- [ ] Real devices (iOS/Android), landscape phone, touch vs hover behavior, virtual keyboard.');
  L.push('- [ ] Browsers other than Chrome (Safari, Firefox), zoom 200%, Windows High Contrast.');
  L.push('- [ ] Keyboard-only traversal and screen-reader pass (axe is a floor, not a certification).');
  L.push('- [ ] Field Core Web Vitals (LCP/INP/CLS) and real-network performance; this script measures lab payload only.');
  L.push('- [ ] WebGL rendering quality, FPS, GPU memory, and fallback visuals on low-end hardware.');
  L.push('- [ ] Cross-origin payload bytes that Resource Timing hides (0 bytes reported).');
  L.push('- [ ] Site-specific state overrides / click paths — add them to `runCustomChecks()` or verify manually.');
  L.push('');
  return L.join('\n');
}

/* ----------------------------------------------------------------------------
 * Main
 * ------------------------------------------------------------------------- */

async function main() {
  let cfg;
  try {
    cfg = parseArgs(process.argv.slice(2));
  } catch (err) {
    if (err && err.fatal) {
      console.error(`ERROR: ${err.message}`);
      process.exit(2);
    }
    throw err;
  }
  if (cfg.help) { process.stdout.write(HELP); return; }
  if (cfg.version) { process.stdout.write(`${TOOL} ${VERSION}\n`); return; }
  if (!cfg.slug) cfg.slug = slugFromUrl(cfg.url);

  let axeSource = null;
  if (cfg.axe) {
    try {
      axeSource = fs.readFileSync(cfg.axe, 'utf8');
    } catch (err) {
      console.error(`ERROR: cannot read axe source at ${cfg.axe}: ${err.message}\nHINT: check the --axe path exists and points to axe-core's axe.min.js (e.g. node_modules/axe-core/axe.min.js).`);
      process.exit(2);
    }
    if (!axeSource.includes('axe')) {
      console.error(`ERROR: ${cfg.axe} does not look like axe-core source (missing "axe").\nHINT: pass --axe with axe-core's axe.min.js file (e.g. node_modules/axe-core/axe.min.js), not a different script.`);
      process.exit(2);
    }
  }

  const { chromium } = loadPlaywright();
  try {
    fs.mkdirSync(path.join(cfg.out, 'screenshots'), { recursive: true });
  } catch (err) {
    console.error(`ERROR: cannot create output directory ${cfg.out}: ${err.message}\nHINT: check --out points to a writable path whose parent directories can be created (default: ./audit-output).`);
    process.exit(2);
  }

  const started = Date.now();
  const timestamp = new Date(started).toISOString();
  const shots = [];
  let browser = null;
  let report = null;

  try {
    try {
      browser = await chromium.launch({ channel: cfg.channel, headless: !cfg.headed });
    } catch (err) {
      const hint = cfg.channel === 'chrome'
        ? ' HINT: install Google Chrome, run `npx playwright install chromium`, or pass --channel chromium if Playwright\'s bundled Chromium is installed.'
        : ' HINT: run `npx playwright install chromium` or pass --channel chrome / chromium to use an installed browser.';
      fatal(`Could not launch browser with channel "${cfg.channel}".${hint}\n${err.message}`);
    }

    let desktop;
    try {
      desktop = await captureDesktop(browser, cfg, axeSource, cfg.out, shots);
    } catch (err) {
      fatal(`Desktop pass failed for ${cfg.url}: ${(err && err.message) || err}\nHINT: check the URL is reachable, increase --timeout/--settle, or try --no-mobile --no-states for a minimal run.`);
    }

    let mobile = null;
    if (!cfg.noMobile) {
      try {
        mobile = await captureMobile(browser, cfg, axeSource, cfg.out, shots);
      } catch (err) {
        mobile = { viewport: cfg.mobile, error: String((err && err.message) || err), errors: [], screenshots: [], payloadInitial: null, payloadAfter: null, axe: {} };
      }
    }

    let states = null;
    if (!cfg.noStates) {
      states = await captureStates(browser, cfg, axeSource, cfg.out, shots);
    }

    let mobileStates = null;
    if (!cfg.noStates && cfg.mobileStates) {
      try {
        mobileStates = await captureMobileStates(browser, cfg, axeSource, cfg.out, shots);
      } catch (err) {
        mobileStates = { error: String((err && err.message) || err) };
      }
    }

    const overflow = cfg.widths.length ? await runOverflowMatrix(browser, cfg) : [];

    const customChecks = [];
    try {
      const extra = await runCustomChecks({ page: null, browser, cfg, phase: 'after-capture', outDir: cfg.out });
      if (Array.isArray(extra)) customChecks.push(...extra);
    } catch (err) {
      customChecks.push({ check: 'runCustomChecks', error: String((err && err.message) || err) });
    }

    const allAxeRuns = [];
    if (axeSource) {
      allAxeRuns.push(desktop.axe.top, ...(desktop.axe.scroll || []), desktop.axe.footer);
      if (mobile && !mobile.error) allAxeRuns.push(mobile.axe.top, mobile.axe.footer);
      if (states && states.reduced && !states.reduced.error) allAxeRuns.push(states.reduced.axe);
      if (mobileStates && mobileStates.reduced && !mobileStates.reduced.error) allAxeRuns.push(mobileStates.reduced.axe);
    }
    const axeSummary = axeSource
      ? summarizeAxe(allAxeRuns)
      : { statesRun: 0, stateErrors: 0, ruleCount: 0, nodeInstances: 0, incomplete: 0, rules: [] };

    const errorsSummary = {
      desktop: desktop.errors || [],
      mobile: mobile && !mobile.error ? mobile.errors || [] : [],
      reduced: states && states.reduced && !states.reduced.error ? states.reduced.errors || [] : [],
      fallback: states && states.fallback && !states.fallback.error ? states.fallback.errors || [] : [],
      nojs: states && states.nojs && states.nojs.error ? [{ type: 'state', text: states.nojs.error }] : [],
    };
    if (mobileStates) {
      errorsSummary.reducedMobile = mobileStates.reduced && !mobileStates.reduced.error ? mobileStates.reduced.errors || [] : [];
      errorsSummary.fallbackMobile = mobileStates.fallback && !mobileStates.fallback.error ? mobileStates.fallback.errors || [] : [];
      errorsSummary.nojsMobile = mobileStates.nojs && mobileStates.nojs.error ? [{ type: 'state', text: mobileStates.nojs.error }] : [];
    }

    let browserVersion = 'unknown';
    try { browserVersion = await browser.version(); } catch (_) { /* keep unknown */ }

    report = {
      meta: {
        tool: TOOL,
        version: VERSION,
        slug: cfg.slug,
        url: cfg.url,
        timestamp,
        durationMs: Date.now() - started,
        outDir: cfg.out,
        axeEnabled: Boolean(axeSource),
        axeSource: cfg.axe || null,
        axeTags: cfg.axeTags,
        browser: `Chrome/Playwright (${browserVersion})`,
        evidenceTier: 'Measured',
        statusPolicy: 'Placeholders only: Fixed / Left for you / Fixed, not verified. The script never assigns fix statuses.',
        options: {
          desktop: cfg.desktop,
          mobile: cfg.mobile,
          noMobile: cfg.noMobile,
          steps: cfg.steps,
          mobileSteps: cfg.mobileSteps,
          widths: cfg.widths,
          breakpoints: cfg.breakpoints,
          matrixWait: cfg.matrixWait,
          axeFractions: cfg.axeFractions,
          axeTags: cfg.axeTags,
          channel: cfg.channel,
          headed: cfg.headed,
          timeout: cfg.timeout,
          settle: cfg.settle,
          scrollWait: cfg.scrollWait,
          stateWait: cfg.stateWait,
          blockPattern: cfg.blockPattern,
          noStates: cfg.noStates,
          mobileStates: cfg.mobileStates,
        },
      },
      desktop,
      mobile,
      states,
      mobileStates,
      overflow,
      axeSummary,
      errorsSummary,
      screenshots: shots,
      customChecks,
    };
  } catch (err) {
    if (browser) await browser.close().catch(() => {});
    const msg = (err && err.message) || String(err);
    console.error(`ERROR: ${msg}`);
    if (!/HINT:/.test(msg)) {
      console.error('HINT: check the URL is reachable and Playwright/Chrome are installed (npx playwright install chromium); run with --help to verify options.');
    }
    process.exit(2);
  }

  await browser.close().catch(() => {});

  try {
    const jsonPath = path.join(cfg.out, 'audit-report.json');
    const mdPath = path.join(cfg.out, 'audit-report.md');
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
    fs.writeFileSync(mdPath, buildMarkdown(report));
    const overflowWidths = report.overflow.filter(r => r.overflow === true).map(r => r.width);
    const errCount = Object.values(report.errorsSummary).reduce((a, l) => a + (l ? l.length : 0), 0);
    console.log(`Audit complete: ${report.meta.slug} — ${report.meta.url}`);
    console.log(`  JSON: ${jsonPath}`);
    console.log(`  MD:   ${mdPath}`);
    console.log(`  Screenshots: ${report.screenshots.length} in ${path.join(cfg.out, 'screenshots')}`);
    console.log(`  Axe: ${report.meta.axeEnabled ? `${report.axeSummary.ruleCount} rule(s), ${report.axeSummary.nodeInstances} node(s) across ${report.axeSummary.statesRun} state(s)` : 'not run'}`);
    console.log(`  Overflow: ${overflowWidths.length ? overflowWidths.join(', ') + ' px' : 'none'} (${report.overflow.length} widths tested)`);
    if (report.desktop) {
      console.log(`  Payload: desktop ${report.desktop.payloadInitial.uniqueKB} KB initial → ${report.desktop.payloadAfter.uniqueKB} KB after scroll` + (report.mobile && !report.mobile.error ? ` · mobile ${report.mobile.payloadInitial.uniqueKB} KB initial` : ''));
    }
    console.log(`  Errors: ${errCount} recorded across modes`);
    if (cfg.failOnAxe && report.meta.axeEnabled && report.axeSummary.nodeInstances > 0) {
      console.log(`  --fail-on-axe: ${report.axeSummary.nodeInstances} axe violation node(s) → exit 1`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`ERROR: could not write reports in ${cfg.out}: ${err.message}\nHINT: check --out is writable and has free space; use --out <dir> to choose another output directory.`);
    process.exit(2);
  }
}

main().catch((err) => {
  const msg = (err && err.stack) || String(err);
  console.error(`ERROR: unexpected failure: ${msg}`);
  if (!/HINT:/.test(msg)) {
    console.error('HINT: re-run with --help to verify options, check the target URL is reachable, and confirm Playwright/Chrome are installed.');
  }
  process.exit(2);
});
