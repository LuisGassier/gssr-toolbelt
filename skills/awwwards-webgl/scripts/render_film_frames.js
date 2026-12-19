#!/usr/bin/env node
/**
 * render_film_frames.js - deterministic scroll-cinema frame capture (Playwright + Chrome).
 *
 * Captures frames from a page that exposes a deterministic render hook:
 *
 *     window.__renderFilmFrame(i, total)   // returns a Promise (or value) that resolves when
 *                                          // frame i of total has been rendered
 *     window.__filmReady                   // optional truthy flag once the scene is ready
 *
 * For each frame i = 0..N-1 the script calls the hook, waits two requestAnimationFrame ticks
 * (plus a small --settle delay so WebGL presents the frame), and screenshots the fixed viewport
 * (or an element clip via --selector). Frames are written as <prefix>-00.png, <prefix>-01.png...
 * and a film-capture.json manifest (frames, viewport, url, errors, hashes) is written to --out.
 *
 * DEPENDENCIES
 *   Node.js 18+, playwright with Chrome installed (channel "chrome" by default).
 *   Resolve Playwright from this script's location, the current working directory, or NODE_PATH:
 *     NODE_PATH=/path/to/node_modules node render_film_frames.js --url http://127.0.0.1:4175/film.html ...
 *     (or run from a directory that has node_modules/playwright)
 *
 * USAGE
 *   node render_film_frames.js --url <url> --out <dir> [options]
 *
 * OPTIONS
 *   --url <url>          Page exposing window.__renderFilmFrame(i, total) (required)
 *   --out <dir>          Output directory for frames + film-capture.json (default: ./film-frames)
 *   --prefix <name>      Frame filename prefix (default: frame -> frame-00.png)
 *   --frames <n>         Number of frames to capture (default: 28)
 *   --width <px>         Viewport width (default: 1280)
 *   --height <px>        Viewport height (default: 800)
 *   --ready-var <name>   window[name] to await before capture (default: __filmReady;
 *                        pass "" or "none" to skip waiting for a ready flag)
 *   --selector <sel>     Clip screenshots to this element's bounding box instead of the viewport
 *   --poster <path>      Also save frame 0 to this path (parent dirs created)
 *   --settle <ms>        Extra wait after two rAFs before each screenshot (default: 80)
 *   --dpr <n>            deviceScaleFactor (default: 1; keep 1 for deterministic pixel sizes)
 *   --timeout <ms>       Navigation / ready timeout (default: 30000)
 *   --channel <name>     Playwright browser channel (default: chrome)
 *   --headed             Show the browser window
 *   --help, -h           Show help and exit
 *   --version            Show version and exit
 *
 * EXIT CODES
 *   0  all frames captured (page console/request errors are recorded in the JSON)
 *   2  fatal error (bad args, missing Playwright, page/ready hook missing, screenshot failure);
 *      a partial film-capture.json with "fatal" is still written when --out is writable.
 *
 * TYPICAL PIPELINE
 *   1. node render_film_frames.js --url http://127.0.0.1:4175/film.html --out film-raw --frames 28
 *   2. python3 encode_film_frames.py --in film-raw --out film-assets --width 1120 --height 700 --quality 56
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TOOL = 'render_film_frames.js';
const VERSION = '1.0.0';

const HELP = `
${TOOL} v${VERSION} - deterministic scroll-cinema frame capture (Playwright + Chrome)

USAGE
  node render_film_frames.js --url <url> --out <dir> [options]

REQUIRED
  --url <url>            Page exposing window.__renderFilmFrame(i, total)
  --out <dir>            Output directory for <prefix>-NN.png + film-capture.json (default: ./film-frames)

CAPTURE
  --prefix <name>        Filename prefix (default: frame)
  --frames <n>           Number of frames, 1..600 (default: 28)
  --width <px>           Viewport width (default: 1280)
  --height <px>          Viewport height (default: 800)
  --ready-var <name>     window[name] awaited before capture (default: __filmReady; "" or "none" skips)
  --selector <sel>       Clip to this element's bounding box instead of the full viewport
  --poster <path>        Also save frame 0 to this path
  --settle <ms>          Extra wait after two rAFs before each screenshot (default: 80)
  --dpr <n>              deviceScaleFactor (default: 1)

BROWSER / TIMING
  --timeout <ms>         Navigation / ready timeout (default: 30000)
  --channel <name>       Playwright browser channel (default: chrome)
  --headed               Show the browser window
  --help, -h             Show this help and exit
  --version              Show version and exit

PAGE CONTRACT
  window.__renderFilmFrame(i, total)   required; returns a Promise (or value) when frame i is drawn
  window.__filmReady                   optional truthy flag awaited when --ready-var is set
  The scene must be deterministic (seeded / time-independent) so re-runs match frame for frame.

OUTPUTS
  <out>/<prefix>-00.png ...       captured frames
  <out>/film-capture.json         url, viewport, clip, frames (index/file/bytes/sha256), errors, poster

EXIT CODES
  0 success · 2 fatal error (partial film-capture.json written when possible)

DEPENDENCIES
  Node 18+, Playwright with Chrome. If Playwright lives elsewhere, run from that directory or set NODE_PATH.
`;

function fatal(message, hint) {
  const err = new Error(hint ? `${message}\nHINT: ${hint}` : message);
  err.fatal = true;
  throw err;
}

function parsePositiveInt(value, flag, { min = 1, max = 100000, allowZero = false } = {}) {
  if (!/^\d+$/.test(String(value).trim())) {
    fatal(`${flag} expects an integer, got "${value}"`, `pass ${flag} as an integer in the allowed range`);
  }
  const n = Number(value);
  if (n > max || n < (allowZero ? 0 : min)) {
    fatal(`${flag} out of range (${allowZero ? 0 : min}..${max}): ${value}`, `pass ${flag} as an integer from ${allowZero ? 0 : min} to ${max}`);
  }
  return n;
}

function parseArgs(argv) {
  const opts = {
    url: null,
    out: path.resolve('film-frames'),
    prefix: 'frame',
    frames: 28,
    width: 1280,
    height: 800,
    readyVar: '__filmReady',
    selector: null,
    poster: null,
    settle: 80,
    dpr: 1,
    timeout: 30000,
    channel: 'chrome',
    headed: false,
    help: false,
    version: false,
  };
  const valueFlags = new Set([
    '--url', '--out', '--prefix', '--frames', '--width', '--height', '--ready-var',
    '--selector', '--poster', '--settle', '--dpr', '--timeout', '--channel',
  ]);
  const boolFlags = new Set(['--headed', '--help', '-h', '--version']);

  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i];
    let inline = null;
    if (arg.startsWith('--') && arg.includes('=')) {
      const eq = arg.indexOf('=');
      inline = arg.slice(eq + 1);
      arg = arg.slice(0, eq);
    }
    if (boolFlags.has(arg)) {
      if (inline !== null) fatal(`${arg} does not take a value`, `pass ${arg} without a value or use --help`);
      if (arg === '--help' || arg === '-h') opts.help = true;
      else if (arg === '--version') opts.version = true;
      else if (arg === '--headed') opts.headed = true;
      continue;
    }
    if (!valueFlags.has(arg)) fatal(`Unknown argument: ${arg}`, 'run with --help to see valid options');
    let value;
    if (inline !== null) value = inline;
    else {
      if (i + 1 >= argv.length) fatal(`Missing value for ${arg}`, `pass a value after ${arg}, e.g. ${arg}=<value>`);
      value = argv[++i];
    }
    switch (arg) {
      case '--url': opts.url = value; break;
      case '--out': opts.out = path.resolve(value); break;
      case '--prefix': opts.prefix = value; break;
      case '--frames': opts.frames = parsePositiveInt(value, '--frames', { min: 1, max: 600 }); break;
      case '--width': opts.width = parsePositiveInt(value, '--width', { min: 100, max: 6000 }); break;
      case '--height': opts.height = parsePositiveInt(value, '--height', { min: 100, max: 6000 }); break;
      case '--ready-var': opts.readyVar = value; break;
      case '--selector': opts.selector = value; break;
      case '--poster': opts.poster = path.resolve(value); break;
      case '--settle': opts.settle = parsePositiveInt(value, '--settle', { min: 0, max: 10000, allowZero: true }); break;
      case '--dpr': {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0.5 || n > 4) fatal(`--dpr must be a number 0.5..4, got "${value}"`, 'pass --dpr as a number between 0.5 and 4');
        opts.dpr = n;
        break;
      }
      case '--timeout': opts.timeout = parsePositiveInt(value, '--timeout', { min: 1, max: 600000 }); break;
      case '--channel': opts.channel = value; break;
      default: fatal(`Unhandled flag ${arg}`, 'run with --help to see valid options');
    }
  }
  if (opts.help || opts.version) return opts;
  if (!opts.url) fatal('--url <url> is required.', 'pass --url <http(s)://… or file://…> exposing window.__renderFilmFrame');
  if (!/^(https?|file):\/\//i.test(opts.url)) fatal(`--url must start with http://, https:// or file:// (got "${opts.url}")`, 'pass a full URL starting with http://, https:// or file://');
  if (!opts.prefix || /[\\/]/.test(opts.prefix) || opts.prefix === '.' || opts.prefix === '..') {
    fatal(`--prefix must be a plain filename prefix without path separators (got "${opts.prefix}")`, 'use a plain name like --prefix frame (no slashes)');
  }
  if (opts.readyVar && /^(none|false|off)$/i.test(opts.readyVar)) opts.readyVar = '';
  return opts;
}

function loadPlaywright() {
  try {
    return require('playwright');
  } catch (first) {
    for (const base of [__dirname, process.cwd()]) {
      try {
        return require(require.resolve('playwright', { paths: [base] }));
      } catch (_) { /* keep trying */ }
    }
    fatal(
      'Cannot load "playwright". Install it (npm i playwright) and ensure Chrome is installed, ' +
      'run from a directory that has node_modules/playwright, or set NODE_PATH to that node_modules directory.\n' +
      `Original error: ${first.message}`,
      'run `npm i playwright` in the project or set NODE_PATH to a node_modules directory containing playwright'
    );
  }
}

async function gotoWithFallback(page, url, timeout) {
  const netTimeout = Math.min(timeout, 15000);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: netTimeout });
    return 'networkidle';
  } catch (_) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    return 'domcontentloaded';
  }
}

async function main() {
  let cfg;
  try {
    cfg = parseArgs(process.argv.slice(2));
  } catch (err) {
    if (err && err.fatal) {
      console.error(`Error: ${err.message}`);
      if (!String(err.message).includes('HINT:')) console.error('HINT: run with --help to see valid usage and options');
      process.exit(2);
    }
    throw err;
  }
  if (cfg.help) { process.stdout.write(HELP); return; }
  if (cfg.version) { process.stdout.write(`${TOOL} ${VERSION}\n`); return; }

  const { chromium } = loadPlaywright();
  try {
    fs.mkdirSync(cfg.out, { recursive: true });
  } catch (err) {
    console.error(`Fatal: cannot create output directory ${cfg.out}: ${err.message}`);
    console.error('HINT: pass --out to a writable directory or check permissions');
    process.exit(2);
  }

  const started = Date.now();
  const timestamp = new Date(started).toISOString();
  const pad = Math.max(2, String(cfg.frames - 1).length);
  const manifest = {
    tool: TOOL,
    version: VERSION,
    url: cfg.url,
    timestamp,
    durationMs: 0,
    viewport: { width: cfg.width, height: cfg.height },
    dpr: cfg.dpr,
    prefix: cfg.prefix,
    framesRequested: cfg.frames,
    framesCaptured: 0,
    frames: [],
    poster: null,
    selector: cfg.selector,
    clip: null,
    readyVar: cfg.readyVar || null,
    settleMs: cfg.settle,
    waitUntil: null,
    errors: [],
    duplicateFrames: [],
    complete: false,
    fatal: null,
  };

  let browser = null;
  let exitCode = 0;
  try {
    try {
      browser = await chromium.launch({ channel: cfg.channel, headless: !cfg.headed });
    } catch (err) {
      fatal(
        `Could not launch browser with channel "${cfg.channel}": ${err.message}`,
        cfg.channel === 'chrome'
          ? 'install Google Chrome or pass --channel chromium if Playwright\'s bundled Chromium is installed'
          : `install the "${cfg.channel}" browser or pass --channel chrome`
      );
    }

    const context = await browser.newContext({
      viewport: { width: cfg.width, height: cfg.height },
      deviceScaleFactor: cfg.dpr,
    });
    const page = await context.newPage();
    page.on('pageerror', (err) => {
      if (manifest.errors.length < 100) manifest.errors.push({ type: 'pageerror', text: String((err && err.message) || err) });
    });
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      if (manifest.errors.length < 100) {
        const loc = msg.location();
        manifest.errors.push({ type: 'console', text: msg.text().slice(0, 500), url: loc && loc.url ? loc.url : undefined });
      }
    });
    page.on('requestfailed', (req) => {
      if (manifest.errors.length < 100) {
        manifest.errors.push({
          type: 'requestfailed',
          text: `${req.method()} ${req.url()} - ${(req.failure() && req.failure().errorText) || 'failed'}`,
          url: req.url(),
        });
      }
    });

    manifest.waitUntil = await gotoWithFallback(page, cfg.url, cfg.timeout);

    if (cfg.readyVar) {
      try {
        await page.waitForFunction((name) => Boolean(window[name]), cfg.readyVar, { timeout: cfg.timeout });
      } catch (_) {
        fatal(
          `Timed out after ${cfg.timeout} ms waiting for window.${cfg.readyVar} to become truthy at ${cfg.url}`,
          `set window.${cfg.readyVar} when the scene is ready, pick another --ready-var, raise --timeout, or pass --ready-var none to skip waiting`
        );
      }
    }

    const hasHook = await page.evaluate(() => typeof window.__renderFilmFrame === 'function');
    if (!hasHook) {
      fatal(
        `Page does not expose window.__renderFilmFrame(i, total) as a function: ${cfg.url}`,
        'define window.__renderFilmFrame(i, total) on the page (see --help for the page contract)'
      );
    }

    // Determine screenshot clip (viewport or element box, clamped to the viewport).
    let clip = { x: 0, y: 0, width: cfg.width, height: cfg.height };
    if (cfg.selector) {
      const box = await page.locator(cfg.selector).first().boundingBox();
      if (!box || box.width < 1 || box.height < 1) {
        fatal(
          `--selector "${cfg.selector}" matched no visible element with a bounding box`,
          'check --selector matches a visible element in the page DOM, or omit --selector to capture the viewport'
        );
      }
      const x = Math.max(0, Math.min(cfg.width - 1, Math.floor(box.x)));
      const y = Math.max(0, Math.min(cfg.height - 1, Math.floor(box.y)));
      const right = Math.max(x + 1, Math.min(cfg.width, Math.ceil(box.x + box.width)));
      const bottom = Math.max(y + 1, Math.min(cfg.height, Math.ceil(box.y + box.height)));
      clip = { x, y, width: right - x, height: bottom - y };
    }
    manifest.clip = clip;

    const seenHashes = new Map();
    for (let i = 0; i < cfg.frames; i++) {
      await page.evaluate(([idx, total]) => window.__renderFilmFrame(idx, total), [i, cfg.frames]);
      await page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }));
      if (cfg.settle > 0) await page.waitForTimeout(cfg.settle);

      const file = `${cfg.prefix}-${String(i).padStart(pad, '0')}.png`;
      const abs = path.join(cfg.out, file);
      await page.screenshot({ path: abs, clip });
      const buf = fs.readFileSync(abs);
      const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
      if (seenHashes.has(sha256)) manifest.duplicateFrames.push({ index: i, sameAs: seenHashes.get(sha256) });
      else seenHashes.set(sha256, i);

      manifest.frames.push({ index: i, file, bytes: buf.length, sha256 });
      manifest.framesCaptured = manifest.frames.length;

      if (i === 0 && cfg.poster) {
        try {
          fs.mkdirSync(path.dirname(cfg.poster), { recursive: true });
          fs.copyFileSync(abs, cfg.poster);
          manifest.poster = cfg.poster;
        } catch (err) {
          fatal(
            `Frame 0 was captured but copying it to --poster ${cfg.poster} failed: ${err.message}`,
            'pass --poster to a writable path or check directory permissions'
          );
        }
      }
      console.log(`  frame ${String(i + 1).padStart(String(cfg.frames).length)}/${cfg.frames} -> ${file} (${(buf.length / 1024).toFixed(0)} KB)`);
    }

    manifest.complete = manifest.framesCaptured === cfg.frames;
  } catch (err) {
    exitCode = 2;
    manifest.fatal = String((err && err.message) || err);
    console.error(`Fatal: ${manifest.fatal}`);
    if (!manifest.fatal.includes('HINT:')) {
      console.error('HINT: check the page URL loads, exposes window.__renderFilmFrame, and Chrome/Playwright are installed');
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
  }

  manifest.durationMs = Date.now() - started;
  const jsonPath = path.join(cfg.out, 'film-capture.json');
  try {
    fs.writeFileSync(jsonPath, JSON.stringify(manifest, null, 2));
  } catch (err) {
    console.error(`Fatal: could not write ${jsonPath}: ${err.message}`);
    console.error('HINT: pass --out to a writable directory or check permissions and free space');
    process.exit(2);
  }

  if (exitCode === 0) {
    const totalKB = Math.round(manifest.frames.reduce((a, f) => a + f.bytes, 0) / 1024);
    const c = manifest.clip || { x: 0, y: 0, width: cfg.width, height: cfg.height };
    console.log(`Captured ${manifest.framesCaptured}/${cfg.frames} frame(s), ${totalKB} KB PNG total, clip ${c.width}x${c.height} at (${c.x},${c.y})`);
    console.log(`  Manifest: ${jsonPath}`);
    if (manifest.poster) console.log(`  Poster (frame 0 copy): ${manifest.poster}`);
    if (manifest.duplicateFrames.length) console.log(`  Warning: ${manifest.duplicateFrames.length} duplicate frame(s) detected by sha256: ${manifest.duplicateFrames.map(d => `${d.index}=${d.sameAs}`).join(', ')}`);
    console.log(`  Page errors: ${manifest.errors.length}`);
    if (manifest.errors.length) for (const e of manifest.errors.slice(0, 5)) console.log(`    [${e.type}] ${e.text}`);
  } else {
    console.error(`Partial manifest written: ${jsonPath}`);
  }
  process.exit(exitCode);
}

main().catch((err) => {
  const message = (err && err.stack) || String(err);
  console.error(`Fatal: ${message}`);
  if (!String(message).includes('HINT:')) console.error('HINT: check the arguments and environment, then rerun with --help');
  process.exit(2);
});
