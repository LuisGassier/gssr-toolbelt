#!/usr/bin/env node
/**
 * cwv_lab_probe.js - Playwright/CDP lab Core Web Vitals probe for any URL.
 *
 * WHAT IT DOES
 *   Loads a page in real Chrome (Playwright, Chrome channel) in fresh browser contexts and
 *   measures synthetic lab Core Web Vitals with PerformanceObserver + CDP:
 *   - LCP (largest-contentful-paint)
 *   - CLS (layout-shift, session-window definition; raw sum also reported)
 *   - TBT proxy (sum of longtask durations over 50 ms from navigation through settle window)
 *   - FCP, TTFB, DOMContentLoaded, load
 *   - main-thread work proxy (CDP Performance.getMetrics TaskDuration/ScriptDuration/...)
 *   - total byte weight (Resource Timing transferSize, unique URLs) and request count
 *   Modes:
 *   - mobile : 390x844, DPR 2, isMobile + hasTouch, 4x CPU throttle, Slow 4G network
 *   - desktop: 1440x900, DPR 1, 1x CPU, no network throttle
 *   Runs N times per mode (fresh context = no cache/storage) and reports medians.
 *   Writes <out>/cwv-report.json and <out>/cwv-report.md.
 *
 * IMPORTANT: LAB, NOT FIELD
 *   Every number from this script is a lab measurement from one machine and a synthetic
 *   throttle profile. It is NOT field CrUX p75 data, not real-device performance and not
 *   a ranking signal. Field data needs a publicly deployed URL with real traffic; use
 *   psi_field_probe.js (PageSpeed Insights API) for that. A Playwright "TBT proxy" is not
 *   Lighthouse TBT and this probe does not compute a Lighthouse performance score.
 *
 * DEPENDENCIES
 *   - Node.js 18+
 *   - playwright or playwright-core (with Chrome installed; launches channel "chrome")
 *   Resolve from this script, the cwd, or NODE_PATH:
 *     NODE_PATH=/path/to/node_modules node cwv_lab_probe.js --url http://127.0.0.1:4178/index.html \
 *       --out ./cwv-out --slug efecto-mariposa --runs 3
 *
 * EXIT CODES
 *   0  run completed (default; even when budgets fail or metrics are poor)
 *   1  run completed and --fail-on-budget was set and a median exceeded its budget
 *   2  fatal error (bad arguments, missing dependency, page never loaded, cannot write output)
 *
 * SECURITY / SCOPE
 *   - Read-only against the target: navigates and reads performance entries only.
 *   - Only writes inside --out; never modifies the audited site.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const TOOL = 'cwv_lab_probe.js';
const VERSION = '1.0.0';
const EVIDENCE_TIER = 'LAB — synthetic lab measurement, NOT field CrUX p75';

// Chrome DevTools "Slow 4G" style profile (close to Lighthouse's mobile throttling defaults).
const SLOW_4G = {
  offline: false,
  latency: 150, // ms RTT
  downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8), // 1.6 Mbps
  uploadThroughput: Math.round((750 * 1024) / 8), // 750 Kbps
  connectionType: 'cellular4g',
};

const VIEWPORTS = {
  mobile: {
    width: 390,
    height: 844,
    dpr: 2,
    isMobile: true,
    hasTouch: true,
    defaultCpuThrottle: 4,
    defaultNetwork: 'slow4g',
  },
  desktop: {
    width: 1440,
    height: 900,
    dpr: 1,
    isMobile: false,
    hasTouch: false,
    defaultCpuThrottle: 1,
    defaultNetwork: 'none',
  },
};

const BUDGETS_DEFAULT = { lcpMs: 2500, cls: 0.1, tbtProxyMs: 200 };

const HELP = `
${TOOL} v${VERSION} - Playwright/CDP lab Core Web Vitals probe (LAB, not field)

USAGE
  node cwv_lab_probe.js --url <url> [options]

REQUIRED
  --url <url>                Page to probe (http://, https:// or file://)

MODE / OUTPUT
  --mobile                   Probe mobile only (390x844 DPR2, isMobile, hasTouch)
  --desktop                  Probe desktop only (1440x900 DPR1)
  (neither flag)             Probe both mobile and desktop (default)
  --out <dir>                Output directory (default: ./cwv-output)
  --slug <name>              Site slug used in report headers (default: derived from URL)
  --runs <n>                 Runs per mode (default: 3; fresh context per run, median reported)

THROTTLE / TIMING
  --cpu-throttle <n>         CDP CPU throttle rate applied to both modes
                             (default: 4 mobile, 1 desktop; pass 1 for unthrottled)
  --network <slow4g|none>    Network emulation applied to both modes
                             (default: slow4g mobile, none desktop)
  --settle <ms>              Extra observation wait after the load event (default: 9000)
  --timeout <ms>             Navigation timeout (default: 45000)
  --channel <name>           Chrome channel for Playwright (default: chrome; "chromium" if bundled)
  --headed                   Show the browser window (default: headless)

BUDGETS (optional; thresholds are CWV "good" lab guardrails)
  --fail-on-budget           Exit 1 when any mode's median exceeds a budget below
  --budget-lcp <ms>          Median LCP budget (default: ${BUDGETS_DEFAULT.lcpMs})
  --budget-cls <n>           Median CLS budget (default: ${BUDGETS_DEFAULT.cls})
  --budget-tbt <ms>          Median TBT proxy budget (default: ${BUDGETS_DEFAULT.tbtProxyMs})

  --help, -h                 Show this help and exit
  --version                  Show version and exit

OUTPUTS (inside --out)
  cwv-report.json            Structured lab metrics, runs, medians, budget status
  cwv-report.md              Human-readable report labeled "lab, not field"

EXIT CODES
  0 completed · 1 completed and --fail-on-budget exceeded · 2 fatal error

NOTES
  - This is a synthetic lab probe, not field CrUX p75, not Lighthouse, and not a real device.
  - TBT proxy = sum(longtask duration - 50ms) through the settle window; it is not Lighthouse TBT.
  - Total byte weight = Resource Timing transferSize (headers included), unique URLs.
  - For public URLs, field LCP/CLS/INP comes from psi_field_probe.js (PageSpeed Insights API).
`;

/* ----------------------------------------------------------------------------
 * Arguments
 * ------------------------------------------------------------------------- */

function fatal(message) {
  const err = new Error(message);
  err.fatal = true;
  throw err;
}

function parseNumber(value, flag, { min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
  const s = String(value).trim();
  if (s === '' || !(integer ? /^\d+$/.test(s) : /^\d+(\.\d+)?$/.test(s))) {
    fatal(`${flag} expects ${integer ? 'an integer' : 'a number'}, got "${value}"\nHINT: pass ${flag} as ${integer ? 'an integer' : 'a positive number'} in ${min}..${max}, e.g. ${flag} ${integer ? Math.max(1, min) : min}.`);
  }
  const n = Number(s);
  if (!Number.isFinite(n) || n < min || n > max) {
    fatal(`${flag} value ${value} out of range (${min}..${max})\nHINT: pass ${flag} within ${min}..${max}.`);
  }
  return n;
}

function slugFromUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'file:') return path.basename(path.dirname(u.pathname)) || 'site';
    const seg = u.pathname.split('/').filter(Boolean);
    const last = seg.length ? seg[seg.length - 1].replace(/\.[a-z0-9]+$/i, '') : '';
    if (last && last !== 'index') return last;
    return u.hostname.replace(/[^a-z0-9]+/gi, '-') || 'site';
  } catch {
    return 'site';
  }
}

function parseArgs(argv) {
  const opts = {
    url: null,
    out: path.resolve('cwv-output'),
    slug: null,
    runs: 3,
    modes: [],
    cpuThrottle: null,
    network: null,
    settle: 9000,
    timeout: 45000,
    channel: 'chrome',
    headed: false,
    failOnBudget: false,
    budgets: { ...BUDGETS_DEFAULT },
    help: false,
    version: false,
  };
  const valueFlags = new Set([
    '--url', '--out', '--slug', '--runs', '--cpu-throttle', '--network', '--settle',
    '--timeout', '--channel', '--budget-lcp', '--budget-cls', '--budget-tbt',
  ]);
  const boolFlags = new Set([
    '--mobile', '--desktop', '--headed', '--fail-on-budget', '--help', '-h', '--version',
  ]);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--') && arg.includes('=')) {
      const idx = arg.indexOf('=');
      const name = arg.slice(0, idx);
      const value = arg.slice(idx + 1);
      if (!valueFlags.has(name)) fatal(`Unknown or non-value flag "${name}"\nHINT: run node cwv_lab_probe.js --help for supported flags and options.`);
      argv.splice(i, 1, name, value);
      i--;
      continue;
    }
    if (boolFlags.has(arg)) continue;
    if (valueFlags.has(arg)) {
      if (i + 1 >= argv.length) fatal(`${arg} requires a value\nHINT: provide a value after ${arg} (e.g. ${arg} <value>); see --help.`);
      i++;
      continue;
    }
    fatal(`Unknown argument "${arg}" (try --help)\nHINT: run node cwv_lab_probe.js --help for supported flags and options.`);
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    switch (arg) {
      case '--url': opts.url = next(); break;
      case '--out': opts.out = path.resolve(next()); break;
      case '--slug': opts.slug = next(); break;
      case '--runs':
        opts.runs = parseNumber(next(), '--runs', { min: 1, max: 20, integer: true });
        break;
      case '--cpu-throttle':
        opts.cpuThrottle = parseNumber(next(), '--cpu-throttle', { min: 1, max: 20 });
        break;
      case '--network': {
        const v = String(next()).toLowerCase();
        if (!['slow4g', 'none'].includes(v)) fatal(`--network expects "slow4g" or "none", got "${v}"\nHINT: pass --network slow4g or --network none.`);
        opts.network = v;
        break;
      }
      case '--settle':
        opts.settle = parseNumber(next(), '--settle', { min: 500, max: 120000, integer: true });
        break;
      case '--timeout':
        opts.timeout = parseNumber(next(), '--timeout', { min: 1000, max: 300000, integer: true });
        break;
      case '--channel': opts.channel = next(); break;
      case '--headed': opts.headed = true; break;
      case '--fail-on-budget': opts.failOnBudget = true; break;
      case '--budget-lcp':
        opts.budgets.lcpMs = parseNumber(next(), '--budget-lcp', { min: 1, max: 600000 });
        break;
      case '--budget-cls':
        opts.budgets.cls = parseNumber(next(), '--budget-cls', { min: 0, max: 10 });
        break;
      case '--budget-tbt':
        opts.budgets.tbtProxyMs = parseNumber(next(), '--budget-tbt', { min: 0, max: 60000 });
        break;
      case '--help': case '-h': opts.help = true; break;
      case '--version': opts.version = true; break;
    }
  }

  // Handle flag forms where boolFlags were encountered anywhere above; --mobile/--desktop handled here.
  if (!opts.help && !opts.version) {
    const wantsMobile = argv.includes('--mobile');
    const wantsDesktop = argv.includes('--desktop');
    if (wantsMobile && wantsDesktop) opts.modes = ['mobile', 'desktop'];
    else if (wantsMobile) opts.modes = ['mobile'];
    else if (wantsDesktop) opts.modes = ['desktop'];
    else opts.modes = ['mobile', 'desktop'];
  }

  return opts;
}

/* ----------------------------------------------------------------------------
 * Playwright resolution
 * ------------------------------------------------------------------------- */

function loadPlaywright() {
  const names = ['playwright', 'playwright-core'];
  for (const name of names) {
    try { return require(name); } catch { /* try next */ }
  }
  const bases = [process.cwd(), __dirname, path.join(__dirname, '..')];
  if (process.env.NODE_PATH) bases.push(...process.env.NODE_PATH.split(path.delimiter).filter(Boolean));
  for (const base of bases) {
    for (const name of names) {
      try { return require(path.join(base, 'node_modules', name)); } catch { /* try next */ }
    }
  }
  fatal(
    'Cannot resolve Playwright ("playwright" or "playwright-core"). Run from a directory that has it, ' +
    'or set NODE_PATH=/path/to/node_modules.\n' +
    'HINT: install with `npm i playwright` (or `npm i -D playwright`), ensure Chrome is installed, or set ' +
    'NODE_PATH=/path/to/node_modules. Example: NODE_PATH=/path/to/research/node_modules node ' +
    `${TOOL} --url http://127.0.0.1:4178/index.html`
  );
}

/* ----------------------------------------------------------------------------
 * Init script + metric computation (browser side)
 * ------------------------------------------------------------------------- */

function pageInitScript() {
  // Executed in the page before any site script.
  const m = (window.__cwvProbe = {
    lcp: [],
    shifts: [],
    longtasks: [],
    fcp: null,
    startedAt: performance.now(),
  });
  const safeObserve = (type, cb) => {
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) cb(entry);
      });
      obs.observe({ type, buffered: true });
    } catch { /* unsupported entry type */ }
  };

  safeObserve('largest-contentful-paint', (e) => {
    let el = null;
    try {
      if (e.element) {
        const tag = (e.element.tagName || '').toLowerCase();
        const id = e.element.id ? `#${e.element.id}` : '';
        const cls = typeof e.element.className === 'string' && e.element.className.trim()
          ? '.' + e.element.className.trim().split(/\s+/).slice(0, 2).join('.')
          : '';
        el = `${tag}${id}${cls}`;
      }
    } catch { /* ignore */ }
    m.lcp.push({
      startTime: e.startTime,
      size: e.size || 0,
      element: el,
      url: e.url || null,
      id: e.id || '',
      loadTime: e.loadTime || 0,
      renderTime: e.renderTime || 0,
    });
  });

  safeObserve('layout-shift', (e) => {
    if (e.hadRecentInput) return;
    const sources = [];
    try {
      for (const s of (e.sources || []).slice(0, 3)) {
        const n = s.node;
        if (n && n.tagName) {
          const tag = n.tagName.toLowerCase();
          const id = n.id ? `#${n.id}` : '';
          sources.push(`${tag}${id}`);
        }
      }
    } catch { /* ignore */ }
    m.shifts.push({ startTime: e.startTime, value: e.value, sources });
  });

  safeObserve('longtask', (e) => {
    m.longtasks.push({ startTime: e.startTime, duration: e.duration, name: e.name });
  });

  safeObserve('paint', (e) => {
    if (e.name === 'first-contentful-paint') m.fcp = e.startTime;
  });
}

function collectPageData() {
  // Executed in the page at the end of the settle window.
  const probe = window.__cwvProbe || { lcp: [], shifts: [], longtasks: [], fcp: null };
  const navEntries = performance.getEntriesByType('navigation');
  const nav = navEntries.length ? navEntries[0] : null;
  const navTiming = nav
    ? {
        domContentLoadedMs: nav.domContentLoadedEventEnd,
        loadMs: nav.loadEventEnd,
        domInteractiveMs: nav.domInteractive,
        responseStartMs: nav.responseStart,
        responseEndMs: nav.responseEnd,
        transferSize: nav.transferSize || 0,
        encodedBodySize: nav.encodedBodySize || 0,
        decodedBodySize: nav.decodedBodySize || 0,
        nextHopProtocol: nav.nextHopProtocol || '',
      }
    : null;

  const resources = performance.getEntriesByType('resource').map((r) => ({
    name: r.name,
    initiatorType: r.initiatorType || 'other',
    transferSize: r.transferSize || 0,
    encodedBodySize: r.encodedBodySize || 0,
    decodedBodySize: r.decodedBodySize || 0,
    duration: r.duration || 0,
    responseStatus: r.responseStatus || 0,
  }));

  return {
    href: location.href,
    title: document.title,
    probe,
    navTiming,
    resources,
    now: performance.now(),
    visibilityState: document.visibilityState,
  };
}

function round(n, digits = 1) {
  if (n === null || n === undefined || !Number.isFinite(n)) return null;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

function clsSessionWindow(shifts) {
  // Web-vitals CLS session-window definition: max sum in a window with <1s gap and <5s cap.
  const list = shifts
    .filter((s) => s && s.value > 0)
    .slice()
    .sort((a, b) => a.startTime - b.startTime);
  let max = 0;
  let cur = 0;
  let first = 0;
  let last = 0;
  for (const s of list) {
    const newSession = cur === 0 || s.startTime - last >= 1000 || s.startTime - first >= 5000;
    if (newSession) {
      cur = s.value;
      first = s.startTime;
    } else {
      cur += s.value;
    }
    last = s.startTime;
    if (cur > max) max = cur;
  }
  return max;
}

function computeRun(pageData, cdpPerf, runMeta) {
  const probe = pageData.probe || {};
  const shifts = probe.shifts || [];
  const longtasks = probe.longtasks || [];
  const lcpEntries = (probe.lcp || []).slice().sort((a, b) => a.startTime - b.startTime);
  const lastLcp = lcpEntries.length ? lcpEntries[lcpEntries.length - 1] : null;

  const lcpMs = lastLcp ? lastLcp.startTime : null;
  const cls = clsSessionWindow(shifts);
  const clsRawSum = shifts.reduce((a, s) => a + (s.value || 0), 0);
  const longTaskTotalMs = longtasks.reduce((a, t) => a + (t.duration || 0), 0);
  const tbtProxyMs = longtasks.reduce((a, t) => a + Math.max(0, (t.duration || 0) - 50), 0);

  // Total byte weight: unique URLs, max(transferSize, encodedBodySize) to avoid double counting.
  const unique = new Map();
  for (const r of pageData.resources || []) {
    const bytes = Math.max(r.transferSize || 0, r.encodedBodySize || 0);
    if (!bytes) continue;
    unique.set(r.name, Math.max(unique.get(r.name) || 0, bytes));
  }
  const navTiming = pageData.navTiming || {};
  const navBytes = Math.max(navTiming.transferSize || 0, navTiming.encodedBodySize || 0);
  let resourceBytes = 0;
  for (const v of unique.values()) resourceBytes += v;
  const totalByteWeight = navBytes + resourceBytes;

  const topResources = Array.from(unique.entries())
    .map(([name, bytes]) => ({ name, kb: round(bytes / 1024, 1) }))
    .sort((a, b) => b.kb - a.kb)
    .slice(0, 8)
    .map((r) => ({ name: r.name.split('/').slice(-2).join('/'), kb: r.kb }));

  const perf = cdpPerf || {};
  const metric = (name) => (typeof perf[name] === 'number' ? perf[name] : null);
  const ms = (name) => {
    const v = metric(name);
    return v === null ? null : v * 1000;
  };

  return {
    run: runMeta.run,
    mode: runMeta.mode,
    url: pageData.href,
    title: pageData.title,
    wallMs: runMeta.wallMs,
    observedMs: pageData.now,
    lcpMs: round(lcpMs, 1),
    lcpElement: lastLcp ? lastLcp.element : null,
    lcpUrl: lastLcp && lastLcp.url ? lastLcp.url : null,
    lcpEntryCount: lcpEntries.length,
    cls: round(cls, 4),
    clsRawSum: round(clsRawSum, 4),
    shiftCount: shifts.length,
    fcpMs: round(probe.fcp, 1),
    ttfbMs: round(navTiming.responseStartMs, 1),
    domContentLoadedMs: round(navTiming.domContentLoadedMs, 1),
    loadMs: round(navTiming.loadMs, 1),
    tbtProxyMs: round(tbtProxyMs, 1),
    longTaskCount: longtasks.length,
    longTaskTotalMs: round(longTaskTotalMs, 1),
    mainThread: {
      taskDurationMs: round(ms('TaskDuration'), 1),
      scriptDurationMs: round(ms('ScriptDuration'), 1),
      layoutDurationMs: round(ms('LayoutDuration'), 1),
      recalcStyleDurationMs: round(ms('RecalcStyleDuration'), 1),
    },
    totalByteWeight,
    totalKB: round(totalByteWeight / 1024, 1),
    navBytes,
    resourceBytes,
    requestCount: (pageData.resources || []).length + 1,
    topResources,
    nextHopProtocol: navTiming.nextHopProtocol || '',
    consoleErrors: runMeta.consoleErrors,
    pageErrors: runMeta.pageErrors,
    failedRequests: runMeta.failedRequests,
    httpErrors: runMeta.httpErrors,
  };
}

/* ----------------------------------------------------------------------------
 * One run
 * ------------------------------------------------------------------------- */

async function runOnce(browser, opts, mode, runIndex) {
  const vp = VIEWPORTS[mode];
  const cpuRate = opts.cpuThrottle !== null ? opts.cpuThrottle : vp.defaultCpuThrottle;
  const network = opts.network !== null ? opts.network : vp.defaultNetwork;

  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    screen: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    locale: 'es-ES',
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const httpErrors = [];
  let client = null;

  try {
    client = await context.newCDPSession(page);
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    await client.send('Performance.enable');

    if (cpuRate > 1) {
      await client.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    }
    if (network === 'slow4g') {
      await client.send('Network.emulateNetworkConditions', SLOW_4G);
    }

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 300));
    });
    page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err).slice(0, 300)));
    page.on('requestfailed', (req) => {
      failedRequests.push({
        url: req.url(),
        error: req.failure() ? req.failure().errorText : 'failed',
      });
    });
    page.on('response', (res) => {
      if (res.status() >= 400) httpErrors.push({ url: res.url(), status: res.status() });
    });

    await page.addInitScript(pageInitScript);

    const wallStart = Date.now();
    let navError = null;
    try {
      await page.goto(opts.url, { waitUntil: 'load', timeout: opts.timeout });
    } catch (err) {
      navError = err && err.message ? err.message : String(err);
    }
    const loadedUrl = page.url();
    if (loadedUrl === 'about:blank') {
      throw new Error(`Navigation failed before loading the page: ${navError || 'unknown error'}`);
    }
    // Always spend the settle window observing after the load event (or after a load timeout).
    await page.waitForTimeout(opts.settle);
    const wallMs = Date.now() - wallStart;

    const pageData = await page.evaluate(collectPageData);
    let cdpPerf = {};
    try {
      const perfResult = await client.send('Performance.getMetrics');
      for (const item of perfResult.metrics || []) cdpPerf[item.name] = item.value;
    } catch { /* optional */ }

    const result = computeRun(pageData, cdpPerf, {
      run: runIndex + 1,
      mode,
      wallMs,
      consoleErrors,
      pageErrors,
      failedRequests,
      httpErrors,
    });
    result.navError = navError;
    result.settings = {
      viewport: `${vp.width}x${vp.height}`,
      dpr: vp.dpr,
      isMobile: vp.isMobile,
      cpuThrottle: cpuRate,
      network,
      networkProfile: network === 'slow4g' ? SLOW_4G : null,
      settleMs: opts.settle,
    };
    return result;
  } finally {
    try { await context.close(); } catch { /* ignore */ }
  }
}

/* ----------------------------------------------------------------------------
 * Aggregation
 * ------------------------------------------------------------------------- */

function median(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!nums.length) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
}

function aggregateMode(mode, runs, opts) {
  const pick = (fn) => runs.map(fn);
  const summarize = (values, digits = 1) => {
    const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
    const med = median(nums);
    return {
      median: round(med, digits),
      min: nums.length ? round(Math.min(...nums), digits) : null,
      max: nums.length ? round(Math.max(...nums), digits) : null,
    };
  };

  const stats = {
    lcpMs: summarize(pick((r) => r.lcpMs), 1),
    cls: summarize(pick((r) => r.cls), 4),
    tbtProxyMs: summarize(pick((r) => r.tbtProxyMs), 1),
    fcpMs: summarize(pick((r) => r.fcpMs), 1),
    ttfbMs: summarize(pick((r) => r.ttfbMs), 1),
    domContentLoadedMs: summarize(pick((r) => r.domContentLoadedMs), 1),
    loadMs: summarize(pick((r) => r.loadMs), 1),
    longTaskTotalMs: summarize(pick((r) => r.longTaskTotalMs), 1),
    mainThreadTaskMs: summarize(pick((r) => r.mainThread && r.mainThread.taskDurationMs), 1),
    mainThreadScriptMs: summarize(pick((r) => r.mainThread && r.mainThread.scriptDurationMs), 1),
    totalByteWeight: summarize(pick((r) => r.totalByteWeight), 0),
    totalKB: summarize(pick((r) => r.totalKB), 1),
    requestCount: summarize(pick((r) => r.requestCount), 1),
  };

  // Flat median object for easy consumption.
  const medianFlat = {};
  for (const [key, value] of Object.entries(stats)) medianFlat[key] = value.median;

  const vp = VIEWPORTS[mode];
  const settings = runs[0] ? runs[0].settings : {
    viewport: `${vp.width}x${vp.height}`,
    dpr: vp.dpr,
    isMobile: vp.isMobile,
    cpuThrottle: opts.cpuThrottle !== null ? opts.cpuThrottle : vp.defaultCpuThrottle,
    network: opts.network !== null ? opts.network : vp.defaultNetwork,
    settleMs: opts.settle,
  };

  return {
    mode,
    evidenceTier: 'lab',
    runCount: runs.length,
    settings,
    median: medianFlat,
    stats,
    runs,
  };
}

function evaluateBudgets(aggregate, budgets) {
  const exceed = [];
  for (const [mode, data] of Object.entries(aggregate)) {
    const m = data.median;
    if (m.lcpMs !== null && m.lcpMs > budgets.lcpMs) {
      exceed.push({ mode, metric: 'lcpMs', median: m.lcpMs, budget: budgets.lcpMs });
    }
    if (m.cls !== null && m.cls > budgets.cls) {
      exceed.push({ mode, metric: 'cls', median: m.cls, budget: budgets.cls });
    }
    if (m.tbtProxyMs !== null && m.tbtProxyMs > budgets.tbtProxyMs) {
      exceed.push({ mode, metric: 'tbtProxyMs', median: m.tbtProxyMs, budget: budgets.tbtProxyMs });
    }
  }
  return { pass: exceed.length === 0, budgets, exceed };
}

/* ----------------------------------------------------------------------------
 * Markdown report
 * ------------------------------------------------------------------------- */

function fmt(v, digits = 0, suffix = '') {
  if (v === null || v === undefined) return 'n/a';
  if (typeof v !== 'number') return String(v);
  const n = digits === 0 ? Math.round(v).toLocaleString('en-US') : Number(v).toFixed(digits);
  return `${n}${suffix}`;
}

function buildMarkdown(report) {
  const { meta, results, budgets } = report;
  const lines = [];
  lines.push(`# Lab Core Web Vitals report — ${meta.slug}`);
  lines.push('');
  lines.push('> **Evidence tier: LAB — synthetic lab measurement, NOT field CrUX p75.**');
  lines.push('> These numbers come from headless Chrome on a single machine with synthetic CPU/network');
  lines.push('> throttling. They are useful for comparing builds and catching regressions, but they are not');
  lines.push('> field data, not real-device results, and not a ranking signal. Field LCP/CLS/INP requires a');
  lines.push('> publicly deployed URL with real traffic (see `psi_field_probe.js`).');
  lines.push('');
  lines.push(`- **URL:** ${meta.url}`);
  lines.push(`- **Timestamp:** ${meta.timestamp}`);
  lines.push(`- **Runs per mode:** ${meta.runs} (fresh browser context per run; cache disabled; median reported)`);
  lines.push(`- **Tool:** ${TOOL} v${VERSION}`);
  lines.push(`- **Modes:** ${Object.keys(results).join(', ')}`);
  lines.push('');
  lines.push('## Medians');
  lines.push('');

  const modes = Object.keys(results);
  lines.push(`| Metric | ${modes.map((m) => `${m} median`).join(' | ')} | Good lab guardrail |`);
  lines.push(`| --- | ${modes.map(() => '---').join(' | ')} | --- |`);
  const med = (m, k) => results[m].median[k];
  const row = (label, key, digits, suffix = '', guard = '') => {
    lines.push(`| ${label} | ${modes.map((m) => fmt(med(m, key), digits, suffix)).join(' | ')} | ${guard} |`);
  };
  row('LCP', 'lcpMs', 0, ' ms', '≤ 2500 ms');
  row('CLS (session window)', 'cls', 4, '', '≤ 0.10');
  row('TBT proxy', 'tbtProxyMs', 0, ' ms', '≤ 200 ms');
  row('FCP', 'fcpMs', 0, ' ms', '≤ 1800 ms');
  row('TTFB', 'ttfbMs', 0, ' ms', '≤ 800 ms');
  row('DOMContentLoaded', 'domContentLoadedMs', 0, ' ms');
  row('Load event', 'loadMs', 0, ' ms');
  row('Long-task blocking total', 'longTaskTotalMs', 0, ' ms');
  row('Main-thread work (TaskDuration)', 'mainThreadTaskMs', 0, ' ms');
  row('Script duration', 'mainThreadScriptMs', 0, ' ms');
  row('Total byte weight', 'totalKB', 1, ' KB');
  row('Requests', 'requestCount', 0);
  lines.push('');

  for (const mode of modes) {
    const data = results[mode];
    const s = data.settings;
    lines.push(`## ${mode} — ${s.viewport}${s.dpr !== 1 ? ` @${s.dpr}x` : ''}`);
    lines.push('');
    lines.push(`- **Throttle:** CPU ${s.cpuThrottle}x; network \`${s.network}\`${s.network === 'slow4g' ? ' (150 ms RTT, 1.6 Mbps down, 750 Kbps up)' : ' (unthrottled)'}; settle ${s.settleMs} ms after load.`);
    lines.push(`- **Runs:** ${data.runCount}; median values below; per-run values in \`cwv-report.json\`.`);
    lines.push('');
    lines.push(`| Run | LCP (ms) | LCP element | CLS | TBT proxy (ms) | Long tasks | FCP (ms) | Load (ms) | Main thread (ms) | Bytes (KB) | Requests |`);
    lines.push('| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const r of data.runs) {
      lines.push(
        `| ${r.run} | ${fmt(r.lcpMs, 0)} | ${r.lcpElement || 'n/a'}${r.lcpUrl ? ` (${path.basename(r.lcpUrl)})` : ''} | ${fmt(r.cls, 4)} | ${fmt(r.tbtProxyMs, 0)} | ${r.longTaskCount} | ${fmt(r.fcpMs, 0)} | ${fmt(r.loadMs, 0)} | ${fmt(r.mainThread.taskDurationMs, 0)} | ${fmt(r.totalKB, 1)} | ${r.requestCount} |`
      );
    }
    lines.push('');
    const errRuns = data.runs.filter((r) => r.consoleErrors.length || r.pageErrors.length || r.failedRequests.length || (r.httpErrors && r.httpErrors.length));
    if (errRuns.length) {
      lines.push('Diagnostics (not part of CWV):');
      for (const r of errRuns) {
        const parts = [];
        if (r.consoleErrors.length) parts.push(`${r.consoleErrors.length} console error(s)`);
        if (r.pageErrors.length) parts.push(`${r.pageErrors.length} page error(s)`);
        if (r.failedRequests.length) parts.push(`${r.failedRequests.length} failed request(s)`);
        if (r.httpErrors && r.httpErrors.length) parts.push(`${r.httpErrors.length} HTTP >=400`);
        lines.push(`- Run ${r.run}: ${parts.join(', ')}`);
      }
      lines.push('');
    }
    const top = data.runs[0] && data.runs[0].topResources;
    if (top && top.length) {
      lines.push(`Top resources (run 1): ${top.map((t) => `\`${t.name}\` ${fmt(t.kb, 1)} KB`).join(' · ')}`);
      lines.push('');
    }
  }

  lines.push('## Budget status');
  lines.push('');
  lines.push(`- ` + (budgets.pass ? '**Pass**' : '**Exceeded**') + ` — budgets: LCP ≤ ${budgets.budgets.lcpMs} ms, CLS ≤ ${budgets.budgets.cls}, TBT proxy ≤ ${budgets.budgets.tbtProxyMs} ms${meta.failOnBudget ? ' (--fail-on-budget active)' : ' (informational; --fail-on-budget not set)'}`);
  for (const e of budgets.exceed) {
    lines.push(`  - ${e.mode} ${e.metric} median ${e.median} > budget ${e.budget}`);
  }
  lines.push('');

  lines.push('## Limits / unverified');
  lines.push('');
  lines.push('- **Lab, not field:** no CrUX field p75 LCP/CLS/INP is measured here. Local/private URLs cannot have field data; public URLs need `psi_field_probe.js` (PSI API) or CrUX.');
  lines.push('- **TBT proxy is not Lighthouse TBT** and this probe does not compute a Lighthouse performance score; run Lighthouse separately if a score is required.');
  lines.push('- **Total byte weight** uses Resource Timing `transferSize` (headers included) for unique URLs; cross-origin resources without Timing-Allow-Origin and memory-cache hits can be undercounted.');
  lines.push('- **CLS** uses the session-window definition (1 s gap, 5 s cap); `clsRawSum` (sum of all shifts) is preserved per run in JSON.');
  lines.push('- **Synthetic environment:** headless Chrome, one machine, emulated CPU/network; no real mobile hardware, no thermal/battery/GPU variance, no interaction (INP is not measured).');
  lines.push('- **No manual screen-reader testing** is part of this report; see `ax_tree_probe.js` for automated AX evidence.');
  lines.push('');
  return lines.join('\n');
}

/* ----------------------------------------------------------------------------
 * Main
 * ------------------------------------------------------------------------- */

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { process.stdout.write(HELP); return 0; }
  if (opts.version) { process.stdout.write(`${TOOL} ${VERSION}\n`); return 0; }
  if (!opts.url) fatal('Missing required --url <url> (try --help)\nHINT: pass a page URL, e.g. --url http://127.0.0.1:4178/index.html (http://, https:// or file://).');
  let parsed;
  try { parsed = new URL(opts.url); } catch { fatal(`Invalid --url "${opts.url}"\nHINT: pass a valid URL such as --url http://127.0.0.1:4178/index.html or --url https://example.com/.`); }
  if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) {
    fatal(`--url must be http://, https:// or file://, got "${parsed.protocol}"\nHINT: pass a URL starting with http://, https:// or file://, e.g. --url http://127.0.0.1:4178/index.html.`);
  }
  opts.slug = opts.slug || slugFromUrl(opts.url);

  let pw;
  try { pw = loadPlaywright(); } catch (err) {
    if (err.fatal) throw err;
    fatal(`Playwright failed to load: ${err.message}\nHINT: install with \`npm i playwright\`, ensure Chrome is available, or set NODE_PATH=/path/to/node_modules.`);
  }
  const { chromium } = pw;

  try {
    fs.mkdirSync(opts.out, { recursive: true });
  } catch (err) {
    fatal(`Cannot create output directory ${opts.out}: ${err.message}\nHINT: check --out points to a writable path whose parent directories can be created (default: ./cwv-output).`);
  }
  const jsonPath = path.join(opts.out, 'cwv-report.json');
  const mdPath = path.join(opts.out, 'cwv-report.md');

  let browser;
  try {
    browser = await chromium.launch({
      channel: opts.channel,
      headless: !opts.headed,
      args: ['--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
    });
  } catch (err) {
    fatal(`Could not launch Chrome (channel "${opts.channel}"): ${err.message}\nHINT: install Google Chrome, run \`npx playwright install chromium\`, or pass --channel chromium to use Playwright's bundled Chromium.`);
  }

  const results = {};
  try {
    for (const mode of opts.modes) {
      const runs = [];
      let lastError = null;
      for (let i = 0; i < opts.runs; i++) {
        process.stderr.write(`[${opts.slug}] ${mode} run ${i + 1}/${opts.runs} ...\n`);
        try {
          const r = await runOnce(browser, opts, mode, i);
          runs.push(r);
        } catch (err) {
          lastError = err;
          process.stderr.write(`[${opts.slug}] ${mode} run ${i + 1} failed: ${err.message}\n`);
        }
      }
      if (!runs.length) {
        throw new Error(`All ${mode} runs failed for ${opts.url}: ${lastError ? lastError.message : 'unknown error'}\nHINT: check --url is reachable, increase --timeout/--settle, or run with --headed to inspect the page.`);
      }
      results[mode] = aggregateMode(mode, runs, opts);
    }
  } finally {
    try { await browser.close(); } catch { /* ignore */ }
  }

  const budgets = evaluateBudgets(results, opts.budgets);
  const report = {
    meta: {
      tool: TOOL,
      version: VERSION,
      evidenceTier: EVIDENCE_TIER,
      labNotField: true,
      slug: opts.slug,
      url: opts.url,
      timestamp: new Date().toISOString(),
      runs: opts.runs,
      requestedRuns: opts.runs,
      modes: opts.modes,
      settleMs: opts.settle,
      timeoutMs: opts.timeout,
      channel: opts.channel,
      platform: process.platform,
      nodeVersion: process.version,
    },
    results,
    budgets,
    failOnBudget: opts.failOnBudget,
    notes: [
      'LAB measurement from headless Chrome on one machine with synthetic throttling; NOT field CrUX p75.',
      'TBT proxy = sum(longtask duration - 50 ms) through settle window; not Lighthouse TBT.',
      'No Lighthouse performance score is computed by this probe.',
      'Field LCP/CLS/INP for public URLs: psi_field_probe.js (PageSpeed Insights API).',
    ],
  };

  try {
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n');
    fs.writeFileSync(mdPath, buildMarkdown(report) + '\n');
  } catch (err) {
    fatal(`Cannot write reports in ${opts.out}: ${err.message}\nHINT: check --out is writable and has free space, or pass another --out directory.`);
  }

  // Concise stdout summary.
  process.stdout.write(`\n${TOOL} — ${opts.slug} (LAB, not field)\n`);
  for (const [mode, data] of Object.entries(results)) {
    const m = data.median;
    process.stdout.write(
      `  ${mode.padEnd(7)} (median of ${data.runCount}): LCP ${fmt(m.lcpMs, 0, ' ms')}, CLS ${fmt(m.cls, 4)}, ` +
      `TBT proxy ${fmt(m.tbtProxyMs, 0, ' ms')}, FCP ${fmt(m.fcpMs, 0, ' ms')}, load ${fmt(m.loadMs, 0, ' ms')}, ` +
      `${fmt(m.totalKB, 1, ' KB')}, ${fmt(m.requestCount, 0)} req\n`
    );
  }
  process.stdout.write(`  budgets: ${budgets.pass ? 'pass' : 'EXCEEDED'} | json: ${jsonPath} | md: ${mdPath}\n`);

  if (opts.failOnBudget && !budgets.pass) return 1;
  return 0;
}

main()
  .then((code) => { process.exitCode = code; })
  .catch((err) => {
    if (err && err.fatal) {
      process.stderr.write(`ERROR: ${err.message}\n`);
    } else {
      const msg = (err && err.message) || String(err);
      process.stderr.write(`ERROR: ${msg}\n`);
      if (err && err.stack) process.stderr.write(`${err.stack}\n`);
      if (!/HINT:/.test(msg)) {
        process.stderr.write('HINT: run `node cwv_lab_probe.js --help` for supported options, check the URL is reachable, and confirm Playwright/Chrome are installed.\n');
      }
    }
    process.exitCode = 2;
  });
