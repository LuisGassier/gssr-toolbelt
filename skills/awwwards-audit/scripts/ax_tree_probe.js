#!/usr/bin/env node
/**
 * ax_tree_probe.js - automated Accessibility Tree + keyboard-focus probe for any URL.
 *
 * WHAT IT DOES (per viewport: desktop 1440x900 and/or mobile 390x844 DPR2)
 *   - Chrome DevTools Accessibility.getFullAXTree: landmarks, heading outline (levels + names),
 *     interactive controls (role/name; unnamed controls flagged), images, form fields,
 *     live regions, focusable generic-role nodes.
 *   - DOM scan: <img> alt attribute state, form field label associations (label/aria-label/
 *     aria-labelledby/title/placeholder-only), live regions, skip link, collapsed disclosures
 *     (aria-expanded="false"), positive tabindex, aria-hidden focusable descendants,
 *     duplicate ids, meta viewport zoom, document lang/title, iframes.
 *   - Keyboard walk: presses Tab up to --tabs stops, records the active element's AX role/name,
 *     selector, :focus-visible match, and compares computed styles against a pre-focus baseline
 *     to heuristically detect whether a visible focus indicator appears.
 *   - Optional --axe <path/to/axe.min.js>: runs axe-core (WCAG 2 A/AA, 2.1, 2.2 AA, best-practice)
 *     as a cross-check.
 *   Writes <out>/ax-report.json and <out>/ax-report.md.
 *
 * EVIDENCE TIER / LIMITS
 *   Automated AX tree + keyboard-focus probe. This is NOT a manual screen-reader test
 *   (VoiceOver, NVDA, Narrator, TalkBack were not run), not a WCAG certification, and not a
 *   substitute for testing real announcements in a screen reader. Focus-indicator detection
 *   is a computed-style heuristic, not a contrast measurement.
 *
 * DEPENDENCIES
 *   Node.js 18+ · playwright or playwright-core (Chrome channel "chrome" by default)
 *   optional axe-core JS file via --axe <path>.
 *   NODE_PATH=/path/to/node_modules node ax_tree_probe.js --url http://127.0.0.1:4178/index.html \
 *     --out ./ax-out --slug efecto-mariposa --viewport both --axe /path/to/axe.min.js
 *
 * EXIT CODES
 *   0  run completed (default; even when issues are found)
 *   1  run completed and --fail-on-issues was set and at least one issue was found
 *   2  fatal error (bad args, missing dependency/target unreachable, cannot write output)
 *
 * SECURITY / SCOPE
 *   - Read-only toward the target: navigates, inspects DOM/AX tree, presses Tab, optionally runs axe.
 *   - Writes only inside --out. Nothing is injected into the site.
 *   - Does not open mobile menus or interact with forms; collapsed disclosures are only listed.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const TOOL = 'ax_tree_probe.js';
const VERSION = '1.0.0';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, dpr: 1, isMobile: false, hasTouch: false },
  mobile: { width: 390, height: 844, dpr: 2, isMobile: true, hasTouch: true },
};

const LANDMARK_ROLES = new Set([
  'banner', 'main', 'navigation', 'contentinfo', 'complementary', 'search', 'form', 'region',
]);
const CONTROL_ROLES = new Set([
  'button', 'link', 'textbox', 'searchbox', 'checkbox', 'radio', 'combobox', 'listbox', 'menuitem',
  'menuitemcheckbox', 'menuitemradio', 'option', 'slider', 'spinbutton', 'switch', 'tab',
  'treeitem', 'gridcell', 'togglebutton', 'popupbutton', 'DisclosureTriangle',
]);
const FIELD_ROLES = new Set([
  'textbox', 'searchbox', 'checkbox', 'radio', 'combobox', 'listbox', 'slider', 'spinbutton', 'switch',
]);
const IGNORED_ROLES = new Set(['StaticText', 'InlineTextBox', 'LineBreak', 'none', 'presentation']);
const DEFAULT_AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const SKIP_TEXT_RE = /(saltar|skip|ir\s+al?\s+(contenido|obra|inicio)|go\s+to\s+(content|main))/i;

const HELP = `
${TOOL} v${VERSION} - automated AX tree + keyboard-focus probe (NOT a manual SR test)

USAGE
  node ax_tree_probe.js --url <url> [options]

REQUIRED
  --url <url>                Page to probe (http://, https:// or file://)

OUTPUT
  --out <dir>                Output directory (default: ./ax-output)
  --slug <name>              Site slug used in report headers (default: derived from URL)
  --viewport <mode>          desktop | mobile | both (default: both)

BROWSER / TIMING
  --channel <name>           Chrome channel for Playwright (default: chrome; "chromium" if bundled)
  --headed                   Show the browser window (default: headless)
  --settle <ms>              Wait after load before AX/DOM scan (default: 2500)
  --timeout <ms>             Navigation timeout (default: 30000)
  --tabs <n>                 Tab stops to walk per viewport (default: 15; 0 disables walk)
  --tab-wait <ms>            Wait after each Tab press (default: 90)

AXE CROSS-CHECK (optional; runs only when --axe is supplied; settled default/top state)
  --axe <path>               Path to axe-core axe.min.js
  --axe-tags <list>          Comma-separated axe tags (default: ${DEFAULT_AXE_TAGS.join(',')})
                             Runs before the Tab walk on the initial settled state; scroll-driven
                             states are not scanned by this probe (use playwright_audit.js or a
                             separate axe pass for scrolled states/dynamic color transitions).
  --fail-on-issues           Exit 1 when any automated issue (not axe alone) is found

  --help, -h                 Show this help and exit
  --version                  Show version and exit

OUTPUTS (inside --out)
  ax-report.json             Structured AX tree, DOM checks, focus walk, issues, optional axe
  ax-report.md               Human-readable report labeled "automated AX tree, not manual SR test"

EXIT CODES
  0 completed · 1 completed with issues and --fail-on-issues · 2 fatal error

NOTES
  - Automated evidence only. VoiceOver/NVDA were NOT run; confirm real announcements manually.
  - Keyboard walk covers the first N Tab stops in the page's default state; collapsed mobile
    menus are listed but not opened.
  - Focus indicator detection compares computed styles with/without focus (:focus-visible);
    it does not measure focus-ring contrast.
`;

/* ----------------------------------------------------------------------------
 * Arguments
 * ------------------------------------------------------------------------- */

function fatal(message) {
  const err = new Error(message);
  err.fatal = true;
  throw err;
}

function parseIntOpt(value, flag, { min = 0, max = 600000 } = {}) {
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) fatal(`${flag} expects an integer, got "${value}"\nHINT: pass ${flag} as an integer between ${min} and ${max}.`);
  const n = Number(s);
  if (n < min || n > max) fatal(`${flag} value ${n} out of range (${min}..${max})\nHINT: pass ${flag} as an integer between ${min} and ${max}.`);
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
    out: path.resolve('ax-output'),
    slug: null,
    viewport: 'both',
    channel: 'chrome',
    headed: false,
    settle: 2500,
    timeout: 30000,
    tabs: 15,
    tabWait: 90,
    axe: null,
    axeTags: DEFAULT_AXE_TAGS.slice(),
    failOnIssues: false,
    help: false,
    version: false,
  };
  const valueFlags = new Set([
    '--url', '--out', '--slug', '--viewport', '--channel', '--settle', '--timeout', '--tabs',
    '--tab-wait', '--axe', '--axe-tags',
  ]);
  const boolFlags = new Set(['--headed', '--fail-on-issues', '--help', '-h', '--version']);
  const args = argv.slice();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--') && arg.includes('=')) {
      const idx = arg.indexOf('=');
      const name = arg.slice(0, idx);
      const value = arg.slice(idx + 1);
      if (!valueFlags.has(name)) fatal(`Unknown or non-value flag "${name}" (try --help)\nHINT: run node ax_tree_probe.js --help for supported flags and options.`);
      args.splice(i, 1, name, value);
      i--;
    }
  }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (boolFlags.has(arg)) continue;
    if (valueFlags.has(arg)) {
      if (i + 1 >= args.length) fatal(`${arg} requires a value\nHINT: provide a value after ${arg} (e.g. ${arg} <value>); see --help.`);
      i++;
      continue;
    }
    fatal(`Unknown argument "${arg}" (try --help)\nHINT: run node ax_tree_probe.js --help for supported flags and options.`);
  }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = () => args[++i];
    switch (arg) {
      case '--url': opts.url = next(); break;
      case '--out': opts.out = path.resolve(next()); break;
      case '--slug': opts.slug = next(); break;
      case '--viewport': {
        const v = String(next()).toLowerCase();
        if (!['desktop', 'mobile', 'both'].includes(v)) fatal(`--viewport expects desktop|mobile|both, got "${v}"\nHINT: pass --viewport desktop, mobile or both (default: both).`);
        opts.viewport = v;
        break;
      }
      case '--channel': opts.channel = next(); break;
      case '--settle': opts.settle = parseIntOpt(next(), '--settle', { min: 0, max: 60000 }); break;
      case '--timeout': opts.timeout = parseIntOpt(next(), '--timeout', { min: 1000, max: 300000 }); break;
      case '--tabs': opts.tabs = parseIntOpt(next(), '--tabs', { min: 0, max: 200 }); break;
      case '--tab-wait': opts.tabWait = parseIntOpt(next(), '--tab-wait', { min: 0, max: 2000 }); break;
      case '--axe': opts.axe = path.resolve(next()); break;
      case '--axe-tags':
        opts.axeTags = String(next()).split(',').map((s) => s.trim()).filter(Boolean);
        if (!opts.axeTags.length) fatal('--axe-tags requires at least one tag\nHINT: pass --axe-tags with comma-separated axe tags, e.g. --axe-tags wcag2a,wcag2aa.');
        break;
      case '--headed': opts.headed = true; break;
      case '--fail-on-issues': opts.failOnIssues = true; break;
      case '--help': case '-h': opts.help = true; break;
      case '--version': opts.version = true; break;
    }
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
    'HINT: install with `npm i playwright`, ensure Chrome is installed, run from a directory with ' +
    'node_modules/playwright, or set NODE_PATH=/path/to/node_modules.'
  );
}

/* ----------------------------------------------------------------------------
 * CDP DOM index -> selector mapping (for AX nodes)
 * ------------------------------------------------------------------------- */

function getAttr(node, name) {
  const attrs = node && node.attributes;
  if (!attrs) return null;
  for (let i = 0; i < attrs.length; i += 2) {
    if (attrs[i] === name) return attrs[i + 1];
  }
  return null;
}

function tagOf(node) {
  return String((node && node.nodeName) || '').toLowerCase();
}

function cssEscapeId(id) {
  return /^[A-Za-z_][\w-]*$/.test(id) ? `#${id}` : `[id="${String(id).replace(/"/g, '\\"')}"]`;
}

function buildDomIndex(root) {
  const byBackend = new Map();
  const parentById = new Map();
  const order = new Map();
  const idCounts = new Map();
  let counter = 0;

  const visit = (node, parent) => {
    if (!node) return;
    if (node.backendNodeId) {
      byBackend.set(node.backendNodeId, node);
      if (parent && parent.backendNodeId) parentById.set(node.backendNodeId, parent.backendNodeId);
    }
    if (node.nodeType === 1) {
      if (node.backendNodeId) order.set(node.backendNodeId, counter++);
      const id = getAttr(node, 'id');
      if (id) idCounts.set(id, (idCounts.get(id) || 0) + 1);
    }
    for (const child of node.children || []) visit(child, node);
  };
  visit(root, null);

  const selectorFor = (backendNodeId) => {
    const node = byBackend.get(backendNodeId);
    if (!node || node.nodeType !== 1) return null;
    const tag = tagOf(node);
    if (tag === 'html') return 'html';
    if (tag === 'body') return 'body';
    const ownId = getAttr(node, 'id');
    if (ownId && idCounts.get(ownId) === 1) return cssEscapeId(ownId);
    const parts = [];
    let cur = node;
    let guard = 0;
    while (cur && cur.nodeType === 1 && !['html', 'body'].includes(tagOf(cur)) && guard++ < 200) {
      const id = getAttr(cur, 'id');
      if (id && idCounts.get(id) === 1) {
        parts.unshift(cssEscapeId(id));
        cur = null;
        break;
      }
      const segTag = tagOf(cur);
      const parent = cur.backendNodeId ? byBackend.get(parentById.get(cur.backendNodeId)) : null;
      let seg = segTag;
      if (parent) {
        const sameTag = (parent.children || []).filter((c) => c.nodeType === 1 && tagOf(c) === segTag);
        if (sameTag.length > 1) {
          const idx = sameTag.findIndex((c) => c.backendNodeId === cur.backendNodeId) + 1;
          seg += `:nth-of-type(${idx})`;
        }
      }
      parts.unshift(seg);
      cur = parent;
    }
    if (cur && tagOf(cur) === 'body') parts.unshift('body');
    return parts.join(' > ');
  };

  return {
    byBackend,
    order,
    selectorFor,
    tagFor: (backendNodeId) => {
      const n = byBackend.get(backendNodeId);
      return n ? tagOf(n) : null;
    },
  };
}

/* ----------------------------------------------------------------------------
 * Page-side scans (serialized into page.evaluate; must be self-contained)
 * ------------------------------------------------------------------------- */

function pageScanFn() {
  const cssPath = (el) => {
    if (!el || el.nodeType !== 1) return null;
    if (el === document.documentElement) return 'html';
    if (el === document.body) return 'body';
    const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^A-Za-z0-9_-]/g, '\\$&'));
    if (el.id) {
      try {
        if (document.querySelectorAll('#' + esc(el.id)).length === 1) return '#' + esc(el.id);
      } catch { /* ignore */ }
    }
    const parts = [];
    let cur = el;
    let guard = 0;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement && guard++ < 200) {
      if (cur === document.body) { parts.unshift('body'); break; }
      if (cur.id) {
        try {
          if (document.querySelectorAll('#' + esc(cur.id)).length === 1) {
            parts.unshift('#' + esc(cur.id));
            break;
          }
        } catch { /* ignore */ }
      }
      let seg = cur.tagName.toLowerCase();
      const parent = cur.parentElement;
      if (parent) {
        const sibs = Array.from(parent.children).filter((c) => c.tagName === cur.tagName);
        if (sibs.length > 1) seg += `:nth-of-type(${sibs.indexOf(cur) + 1})`;
      }
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  };
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  const isVisible = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const inViewport = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  };
  const focusableSel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable="true"], [role="button"], [role="link"]';
  const isFocusable = (el) => {
    if (!el || el.disabled) return false;
    const ti = el.getAttribute('tabindex');
    if (ti !== null && Number(ti) < 0) return false;
    return true;
  };

  // ---- images ----
  const images = Array.from(document.querySelectorAll('img')).map((img) => {
    const insideAriaHidden = Boolean(img.closest('[aria-hidden="true"]'));
    const roleAttr = (img.getAttribute('role') || '').toLowerCase();
    const ariaHidden = img.getAttribute('aria-hidden') === 'true';
    const altAttr = img.hasAttribute('alt') ? img.getAttribute('alt') : null;
    const ariaLabel = norm(img.getAttribute('aria-label'));
    const labelledBy = norm(
      (img.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => {
        const t = id ? document.getElementById(id) : null;
        return t ? (t.innerText || t.textContent || '') : '';
      }).join(' ')
    );
    const title = norm(img.getAttribute('title'));
    const decorative = ariaHidden || insideAriaHidden || ['presentation', 'none'].includes(roleAttr) || (altAttr === '');
    return {
      selector: cssPath(img),
      src: (img.currentSrc || img.src || '').split('/').slice(-2).join('/'),
      hasAltAttr: img.hasAttribute('alt'),
      altAttr,
      roleAttr: roleAttr || null,
      ariaHidden,
      insideAriaHidden,
      ariaLabel: ariaLabel || null,
      labelledBy: labelledBy || null,
      title: title || null,
      accessibleName: altAttr || ariaLabel || labelledBy || title || '',
      decorative,
      visible: isVisible(img),
      loading: img.getAttribute('loading') || null,
    };
  });
  const roleImages = Array.from(document.querySelectorAll('[role="img"]:not(img), svg[role="img"], input[type="image"]')).map((el) => {
    const insideAriaHidden = Boolean(el.closest('[aria-hidden="true"]'));
    const labelledBy = norm(
      (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => {
        const t = id ? document.getElementById(id) : null;
        return t ? (t.innerText || t.textContent || '') : '';
      }).join(' ')
    );
    const ariaLabel = norm(el.getAttribute('aria-label'));
    const titleAttr = norm(el.getAttribute('title'));
    const titleChild = norm(el.querySelector ? (el.querySelector('title') ? el.querySelector('title').textContent : '') : '');
    const alt = norm(el.getAttribute('alt'));
    return {
      selector: cssPath(el),
      tag: el.tagName.toLowerCase(),
      roleAttr: 'img',
      ariaLabel: ariaLabel || null,
      labelledBy: labelledBy || null,
      title: titleAttr || titleChild || null,
      alt: alt || null,
      insideAriaHidden,
      accessibleName: alt || ariaLabel || labelledBy || titleAttr || titleChild || '',
      visible: isVisible(el),
    };
  });

  // ---- form fields ----
  const formFields = Array.from(document.querySelectorAll('input, select, textarea'))
    .filter((el) => {
      if (el.tagName === 'INPUT') {
        const t = (el.getAttribute('type') || 'text').toLowerCase();
        // Button-like inputs are controls (AX role button), not labeled form fields.
        if (['hidden', 'submit', 'button', 'reset', 'image'].includes(t)) return false;
      }
      return true;
    })
    .map((el) => {
      const labels = el.labels ? Array.from(el.labels).map((l) => norm(l.innerText || l.textContent || '')).filter(Boolean) : [];
      const ariaLabel = norm(el.getAttribute('aria-label'));
      const labelledByAttr = el.getAttribute('aria-labelledby') || '';
      const labelledBy = norm(
        labelledByAttr.split(/\s+/).map((id) => {
          const t = id ? document.getElementById(id) : null;
          return t ? (t.innerText || t.textContent || '') : '';
        }).join(' ')
      );
      const title = norm(el.getAttribute('title'));
      const placeholder = norm(el.getAttribute('placeholder'));
      const accessibleName = labels[0] || ariaLabel || labelledBy || title || '';
      let labelSource = 'none';
      if (labels.length) labelSource = 'label';
      else if (ariaLabel) labelSource = 'aria-label';
      else if (labelledBy) labelSource = 'aria-labelledby';
      else if (title) labelSource = 'title';
      else if (placeholder) labelSource = 'placeholder-only';
      return {
        selector: cssPath(el),
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute('type') || (el.tagName === 'SELECT' ? 'select' : el.tagName === 'TEXTAREA' ? 'textarea' : 'text'),
        id: el.id || null,
        nameAttr: el.getAttribute('name') || null,
        roleAttr: el.getAttribute('role') || null,
        labels,
        ariaLabel: ariaLabel || null,
        labelledBy: labelledBy || null,
        title: title || null,
        placeholder: placeholder || null,
        accessibleName,
        labelSource,
        placeholderOnly: labelSource === 'placeholder-only',
        required: el.hasAttribute('required') || el.getAttribute('aria-required') === 'true',
        disabled: Boolean(el.disabled),
        readOnly: Boolean(el.readOnly),
        insideAriaHidden: Boolean(el.closest('[aria-hidden="true"]')),
        visible: isVisible(el),
        inViewport: inViewport(el),
      };
    });

  // ---- live regions ----
  const liveSeen = new Set();
  const liveRegions = [];
  document.querySelectorAll('[aria-live], [role="alert"], [role="status"], [role="log"], [role="marquee"], [role="timer"], output').forEach((el) => {
    if (liveSeen.has(el)) return;
    liveSeen.add(el);
    const roleAttr = el.getAttribute('role') || '';
    const ariaLive = el.getAttribute('aria-live');
    const tag = el.tagName.toLowerCase();
    let implicit = false;
    let live = ariaLive;
    if (!live && roleAttr === 'alert') { live = 'assertive'; implicit = true; }
    if (!live && (roleAttr === 'status' || roleAttr === 'log')) { live = 'polite'; implicit = true; }
    if (!live && tag === 'output' && !roleAttr) { live = 'polite'; implicit = true; }
    liveRegions.push({
      selector: cssPath(el),
      tag,
      roleAttr: roleAttr || null,
      ariaLive: live || null,
      implicit,
      ariaAtomic: el.getAttribute('aria-atomic') || null,
      ariaRelevant: el.getAttribute('aria-relevant') || null,
      text: norm(el.innerText || el.textContent || '').slice(0, 100),
      visible: isVisible(el),
    });
  });

  // ---- skip link candidates ----
  const skipRe = /(saltar|skip|ir\s+al?\s+(contenido|obra|inicio)|go\s+to\s+(content|main))/i;
  const skipLinks = Array.from(document.querySelectorAll('a[href]'))
    .filter((a) => {
      const txt = norm(a.innerText || a.textContent || '');
      const label = norm(a.getAttribute('aria-label') || '');
      const cls = String(a.className || '');
      return skipRe.test(txt) || skipRe.test(label) || /\bskip\b/i.test(cls);
    })
    .slice(0, 3)
    .map((a) => {
      const href = a.getAttribute('href') || '';
      const id = href.startsWith('#') ? href.slice(1) : '';
      const target = id ? document.getElementById(id) : null;
      const r = a.getBoundingClientRect();
      const cs = getComputedStyle(a);
      return {
        selector: cssPath(a),
        text: norm(a.innerText || a.textContent || ''),
        ariaLabel: norm(a.getAttribute('aria-label') || '') || null,
        href,
        targetExists: id ? Boolean(target) : null,
        targetTag: target ? target.tagName.toLowerCase() : null,
        targetText: target ? norm(target.innerText || target.textContent || '').slice(0, 60) : null,
        initiallyVisible: inViewport(a) && isVisible(a),
        initialRect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        position: cs.position,
      };
    });

  // ---- disclosures (e.g. collapsed mobile menu) ----
  const disclosures = Array.from(document.querySelectorAll('[aria-expanded]')).map((el) => ({
    selector: cssPath(el),
    tag: el.tagName.toLowerCase(),
    expanded: el.getAttribute('aria-expanded'),
    name: norm(el.getAttribute('aria-label') || el.innerText || el.textContent || '').slice(0, 80),
    controls: el.getAttribute('aria-controls') || null,
  }));

  // ---- positive tabindex ----
  const positiveTabindex = Array.from(document.querySelectorAll('[tabindex]'))
    .filter((el) => Number(el.getAttribute('tabindex')) > 0)
    .map((el) => ({ selector: cssPath(el), tabindex: Number(el.getAttribute('tabindex')), tag: el.tagName.toLowerCase() }));

  // ---- aria-hidden focusable ----
  const ariaHiddenFocusable = [];
  document.querySelectorAll('[aria-hidden="true"]').forEach((container) => {
    if (['script', 'style', 'template'].includes(container.tagName.toLowerCase())) return;
    const hits = [];
    if (isFocusable(container) && container.matches(focusableSel)) hits.push(container);
    container.querySelectorAll(focusableSel).forEach((el) => {
      if (hits.includes(el)) return;
      if (!isFocusable(el)) return;
      if (!isVisible(el)) return;
      hits.push(el);
    });
    if (hits.length) {
      ariaHiddenFocusable.push({
        container: cssPath(container),
        count: hits.length,
        samples: hits.slice(0, 5).map((el) => cssPath(el)),
      });
    }
  });

  // ---- duplicate ids ----
  const idMap = new Map();
  document.querySelectorAll('[id]').forEach((el) => {
    const id = el.id;
    if (!id) return;
    if (!idMap.has(id)) idMap.set(id, []);
    idMap.get(id).push(el);
  });
  const duplicateIds = Array.from(idMap.entries())
    .filter(([, els]) => els.length > 1)
    .map(([id, els]) => ({ id, count: els.length, selectors: els.slice(0, 4).map(cssPath) }));

  // ---- meta viewport ----
  const mv = document.querySelector('meta[name="viewport"]');
  const mvContent = mv ? mv.getAttribute('content') || '' : null;
  const maxScaleMatch = mvContent ? /maximum-scale\s*=\s*([0-9.]+)/i.exec(mvContent) : null;
  const maxScale = maxScaleMatch ? Number(maxScaleMatch[1]) : null;
  const metaViewport = {
    present: Boolean(mv),
    content: mvContent,
    zoomDisabled: mvContent ? /user-scalable\s*=\s*(no|0)/i.test(mvContent) || (maxScale !== null && maxScale <= 1) : false,
    maximumScale: maxScale,
  };

  // ---- document basics ----
  const iframes = Array.from(document.querySelectorAll('iframe')).map((f) => ({ selector: cssPath(f), src: (f.getAttribute('src') || '').slice(0, 120), title: f.getAttribute('title') || null }));
  const videoAudio = Array.from(document.querySelectorAll('video, audio')).map((m) => ({
    selector: cssPath(m), tag: m.tagName.toLowerCase(), autoplay: m.autoplay, muted: m.muted, controls: m.controls,
  }));

  return {
    title: document.title || '',
    lang: document.documentElement.getAttribute('lang') || '',
    dir: document.documentElement.getAttribute('dir') || null,
    viewport: { innerWidth, innerHeight, dpr: devicePixelRatio },
    images,
    roleImages,
    formFields,
    liveRegions,
    skipLinks,
    disclosures,
    positiveTabindex,
    ariaHiddenFocusable,
    duplicateIds,
    metaViewport,
    iframes,
    videoAudio,
    focusableCandidateCount: document.querySelectorAll(focusableSel).length,
  };
}

function pageBaselineFn() {
  // Store pre-focus computed styles in a WeakMap for focus-indicator comparison.
  const PROPS = [
    'outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset', 'boxShadow', 'backgroundColor',
    'color', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
    'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
    'textDecorationLine', 'transform', 'filter', 'opacity', 'visibility', 'clip', 'clipPath',
    'position', 'top', 'left', 'zIndex',
  ];
  const sel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable="true"], [role="button"], [role="link"], [role="menuitem"], [role="tab"]';
  const els = Array.from(document.querySelectorAll(sel));
  const map = new WeakMap();
  for (const el of els) {
    const cs = getComputedStyle(el);
    const snap = {};
    for (const p of PROPS) snap[p] = cs[p];
    map.set(el, snap);
  }
  window.__axBaseline = map;
  window.__axProps = PROPS;
  return els.length;
}

function pageActiveFn() {
  const PROPS = window.__axProps || [];
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement || el.tagName === 'HTML') {
    return { empty: true };
  }
  const cssPath = (node) => {
    if (!node || node.nodeType !== 1) return null;
    if (node === document.documentElement) return 'html';
    if (node === document.body) return 'body';
    const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^A-Za-z0-9_-]/g, '\\$&'));
    if (node.id) {
      try {
        if (document.querySelectorAll('#' + esc(node.id)).length === 1) return '#' + esc(node.id);
      } catch { /* ignore */ }
    }
    const parts = [];
    let cur = node;
    let guard = 0;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement && guard++ < 200) {
      if (cur === document.body) { parts.unshift('body'); break; }
      if (cur.id) {
        try {
          if (document.querySelectorAll('#' + esc(cur.id)).length === 1) { parts.unshift('#' + esc(cur.id)); break; }
        } catch { /* ignore */ }
      }
      let seg = cur.tagName.toLowerCase();
      const parent = cur.parentElement;
      if (parent) {
        const sibs = Array.from(parent.children).filter((c) => c.tagName === cur.tagName);
        if (sibs.length > 1) seg += `:nth-of-type(${sibs.indexOf(cur) + 1})`;
      }
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  };
  const cs = getComputedStyle(el);
  const now = {};
  for (const p of PROPS) now[p] = cs[p];
  const base = window.__axBaseline && window.__axBaseline.get(el);
  const changedProps = [];
  const changed = {};
  if (base) {
    for (const p of PROPS) {
      if (base[p] !== now[p]) {
        changedProps.push(`${p}: ${base[p]} -> ${now[p]}`);
        changed[p] = { from: base[p], to: now[p] };
      }
    }
  }
  const outlineChanged = !base || ['outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset']
    .some((p) => base[p] !== now[p]);
  const outlineVisible = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && outlineChanged;
  const boxShadowChanged = cs.boxShadow && cs.boxShadow !== 'none' && (!base || base.boxShadow !== cs.boxShadow);
  // A changed style only counts as a visible focus indicator when the focused value itself is
  // visually meaningful (not e.g. setting background/border to transparent or merely resetting
  // the UA button look). Movement/clip/transform changes count as indication.
  const isTransparent = (v) => !v || /rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|^transparent$/i.test(String(v).trim());
  const meaningfulChanges = [];
  for (const p of Object.keys(changed)) {
    const to = changed[p].to;
    const from = changed[p].from;
    if (/^outline/.test(p)) continue; // handled by outlineVisible
    if (p === 'boxShadow') continue; // handled by boxShadowChanged
    if (/^background/.test(p)) {
      if (!isTransparent(to)) meaningfulChanges.push(p);
    } else if (/^border.*Color$/.test(p)) {
      const widthProp = p.replace('Color', 'Width');
      const w = cs[widthProp] !== undefined ? parseFloat(cs[widthProp]) : 1;
      if (!isTransparent(to) && w > 0) meaningfulChanges.push(p);
    } else if (/^border.*Width$/.test(p)) {
      if (parseFloat(to) > 0) meaningfulChanges.push(p);
    } else if (p === 'color') {
      if (to !== from) meaningfulChanges.push(p);
    } else if (/^(textDecorationLine|transform|filter|opacity|visibility|clip|clipPath|position|top|left|zIndex)$/.test(p)) {
      meaningfulChanges.push(p);
    }
  }
  const hasVisibleIndicator = outlineVisible || Boolean(boxShadowChanged) || meaningfulChanges.length > 0;
  const r = el.getBoundingClientRect();
  const inViewport = r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  const vis = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0;
  const text = String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  return {
    empty: false,
    tag: el.tagName.toLowerCase(),
    id: el.id || '',
    classes: typeof el.className === 'string' ? el.className : '',
    selector: cssPath(el),
    type: el.getAttribute('type') || '',
    href: el.getAttribute('href') || '',
    roleAttr: el.getAttribute('role') || '',
    ariaLabel: el.getAttribute('aria-label') || '',
    text: text.slice(0, 100),
    focusVisiblePseudo: el.matches(':focus-visible'),
    outlineVisible,
    outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor} offset ${cs.outlineOffset}`,
    boxShadowChanged: Boolean(boxShadowChanged),
    changedProps: changedProps.slice(0, 12),
    meaningfulChanges: meaningfulChanges.slice(0, 8),
    hasVisibleIndicator,
    baselineCaptured: Boolean(base),
    inViewport: inViewport && vis,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
  };
}

/* ----------------------------------------------------------------------------
 * AX tree extraction
 * ------------------------------------------------------------------------- */

async function getAxTree(client) {
  const [{ nodes: rawNodes }, domDoc] = await Promise.all([
    client.send('Accessibility.getFullAXTree'),
    client.send('DOM.getDocument', { depth: -1, pierce: false }),
  ]);
  const index = buildDomIndex(domDoc.root);
  const out = [];
  let ignoredCount = 0;
  for (const n of rawNodes || []) {
    if (n.ignored) { ignoredCount++; continue; }
    const role = n.role && typeof n.role.value === 'string' ? n.role.value : '';
    if (!role) continue;
    const name = n.name && typeof n.name.value === 'string' ? n.name.value : '';
    const props = {};
    for (const p of n.properties || []) {
      props[p.name] = p.value ? p.value.value : undefined;
    }
    const bid = n.backendDOMNodeId || null;
    const order = bid && index.order.has(bid) ? index.order.get(bid) : Number.MAX_SAFE_INTEGER;
    out.push({
      role,
      name: name.replace(/\s+/g, ' ').trim(),
      rawNameEmpty: name.trim() === '',
      nameSourceTypes: (n.name && Array.isArray(n.name.sources) ? n.name.sources : [])
        .map((s) => `${s.type}${s.attribute ? ':' + s.attribute : ''}`),
      description: n.description && typeof n.description.value === 'string' ? n.description.value.replace(/\s+/g, ' ').trim() : '',
      disabled: props.disabled === true,
      focusable: props.focusable === true,
      level: props.level !== undefined ? Number(props.level) : null,
      selector: bid ? index.selectorFor(bid) : null,
      tag: bid ? index.tagFor(bid) : null,
      backendDOMNodeId: bid,
      order,
    });
  }
  out.sort((a, b) => a.order - b.order);
  return { nodes: out, ignoredCount, totalRaw: (rawNodes || []).length, index };
}

/* ----------------------------------------------------------------------------
 * Keyboard walk
 * ------------------------------------------------------------------------- */

async function walkTabOrder(page, client, maxTabs, waitMs) {
  await page.evaluate(pageBaselineFn);
  const stops = [];
  const seen = new Set();
  let wrapped = false;
  let lastEmpty = false;

  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    if (waitMs > 0) await page.waitForTimeout(waitMs);
    const info = await page.evaluate(pageActiveFn);
    if (info.empty) {
      lastEmpty = true;
      stops.push({ stop: i + 1, empty: true, note: 'focus left the document (activeElement = body)' });
      break;
    }
    if (seen.has(info.selector) && stops.filter((s) => !s.empty).length > 1) {
      wrapped = true;
      break;
    }
    seen.add(info.selector);

    // AX role/name for the focused element.
    let axRole = null;
    let axName = null;
    let axNameSourceTypes = [];
    let axLookupError = null;
    try {
      const evalRes = await client.send('Runtime.evaluate', { expression: 'document.activeElement', objectGroup: 'ax-tab' });
      const objectId = evalRes && evalRes.result ? evalRes.result.objectId : null;
      if (objectId) {
        try {
          const partial = await client.send('Accessibility.getPartialAXTree', { objectId, fetchRelatives: false });
          const list = partial.nodes || [];
          const node = list.find((n) => !n.ignored) || list[0];
          if (node) {
            axRole = node.role && node.role.value ? node.role.value : null;
            axName = node.name && typeof node.name.value === 'string' ? node.name.value.replace(/\s+/g, ' ').trim() : null;
            axNameSourceTypes = (node.name && Array.isArray(node.name.sources) ? node.name.sources : [])
              .map((s) => `${s.type}${s.attribute ? ':' + s.attribute : ''}`);
          }
        } finally {
          await client.send('Runtime.releaseObject', { objectId }).catch(() => {});
        }
      }
    } catch (err) {
      axLookupError = err.message;
    }

    stops.push({
      stop: i + 1,
      ...info,
      axRole,
      axName,
      axNameSourceTypes,
      axLookupError,
      isSkipLinkCandidate: Boolean(maxTabs) && (stops.length === 0) && (
        SKIP_TEXT_RE.test(info.text || '') || SKIP_TEXT_RE.test(info.ariaLabel || '') || (info.href || '').startsWith('#') && /skip|saltar/i.test(info.classes || '')
      ),
    });
  }
  return { stops, wrapped, lastEmpty };
}

/* ----------------------------------------------------------------------------
 * Axe (optional)
 * ------------------------------------------------------------------------- */

async function runAxe(page, axeSource, tags) {
  try {
    await page.evaluate(axeSource);
    const result = await page.evaluate(async (axeTags) => {
      if (!window.axe || typeof window.axe.run !== 'function') throw new Error('axe-core did not initialize on window.axe');
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: axeTags },
      });
      const mapViolation = (v) => ({
        id: v.id,
        impact: v.impact || null,
        help: v.help,
        helpUrl: v.helpUrl,
        tags: v.tags,
        nodeCount: v.nodes.length,
        nodes: v.nodes.slice(0, 10).map((n) => ({
          target: n.target,
          html: String(n.html || '').slice(0, 300),
          failureSummary: String(n.failureSummary || '').slice(0, 400),
        })),
      });
      return {
        violations: r.violations.map(mapViolation),
        incompleteCount: r.incomplete.length,
        incomplete: r.incomplete.slice(0, 20).map((v) => ({ id: v.id, impact: v.impact || null, help: v.help, nodeCount: v.nodes.length })),
        passesCount: r.passes.length,
        testEngine: r.testEngine || null,
        timestamp: r.timestamp || null,
        url: r.url || null,
      };
    }, tags);
    return result;
  } catch (err) {
    return { error: `axe run failed (non-fatal): ${err.message}` };
  }
}

/* ----------------------------------------------------------------------------
 * Issue derivation
 * ------------------------------------------------------------------------- */

function issue(id, severity, title, detail, items) {
  const list = Array.isArray(items) ? items : [];
  const selectors = [];
  for (const it of list) {
    const s = typeof it === 'string' ? it : it && (it.selector || it.container);
    if (s && !selectors.includes(s)) selectors.push(s);
  }
  return {
    id,
    severity,
    title,
    detail,
    count: list.length,
    selectors: selectors.slice(0, 25),
    examples: list.slice(0, 8),
  };
}

function deriveIssues(scan, ax, tabWalk) {
  const issues = [];
  const nodes = ax.nodes;
  const domFieldSelectors = new Set(scan.formFields.map((f) => f.selector));

  // ---- document basics ----
  if (!scan.lang || !scan.lang.trim()) {
    issues.push(issue('html-lang-missing', 'serious', 'Document language is missing',
      '<html lang> is empty, so screen readers cannot choose the correct pronunciation/voice.', ['html']));
  }
  if (!scan.title || !scan.title.trim()) {
    issues.push(issue('document-title-missing', 'moderate', 'Document title is missing/empty',
      'An empty <title> gives screen readers and browser tabs no page name.', ['head > title']));
  }
  if (scan.metaViewport.zoomDisabled) {
    issues.push(issue('meta-viewport-disables-zoom', 'serious', 'Viewport meta disables pinch-zoom',
      `meta[name=viewport] content="${scan.metaViewport.content}" sets user-scalable=no or maximum-scale<=1, blocking pinch-zoom (WCAG 1.4.4).`, ['meta[name="viewport"]']));
  }

  // ---- landmarks ----
  const landmarks = nodes.filter((n) => LANDMARK_ROLES.has(n.role));
  const mains = landmarks.filter((l) => l.role === 'main');
  if (!mains.length) {
    issues.push(issue('landmark-main-missing', 'moderate', 'No main landmark exposed',
      'No AX node with role=main; screen-reader users cannot jump straight to the primary content.', ['body']));
  } else if (mains.length > 1) {
    issues.push(issue('landmark-main-multiple', 'moderate', 'Multiple main landmarks',
      `${mains.length} main landmarks found; only one visible main landmark is expected.`, mains.map((m) => ({ selector: m.selector }))));
  }
  const lmByRole = new Map();
  for (const lm of landmarks) {
    if (!lmByRole.has(lm.role)) lmByRole.set(lm.role, []);
    lmByRole.get(lm.role).push(lm);
  }
  for (const [role, list] of lmByRole) {
    if (list.length > 1 && list.some((l) => !l.name)) {
      const unnamed = list.filter((l) => !l.name);
      issues.push(issue(`landmark-${role}-unnamed-duplicate`, 'moderate', `Multiple ${role} landmarks, ${unnamed.length} unnamed`,
        `There are ${list.length} ${role} landmarks and ${unnamed.length} have no accessible name; repeated landmarks need distinct names so screen-reader landmark lists are distinguishable.`,
        unnamed.map((l) => ({ selector: l.selector }))));
    }
  }

  // ---- headings ----
  const headings = nodes.filter((n) => n.role === 'heading');
  const h1s = headings.filter((h) => h.level === 1);
  if (!h1s.length) {
    issues.push(issue('heading-h1-missing', 'moderate', 'No h1 / level-1 heading exposed',
      headings.length
        ? `Found ${headings.length} heading(s) but none at level 1 (first is level ${headings[0].level}).`
        : 'No heading role nodes were exposed in the AX tree.', headings.length ? [{ selector: headings[0].selector }] : ['body']));
  }
  const emptyHeadings = headings.filter((h) => !h.name);
  if (emptyHeadings.length) {
    issues.push(issue('heading-empty', 'moderate', 'Heading with no accessible name',
      'A heading exposes no text/name; screen readers announce only "heading, level N".',
      emptyHeadings.map((h) => ({ selector: h.selector, level: h.level }))));
  }
  const skips = [];
  for (let i = 1; i < headings.length; i++) {
    const prev = headings[i - 1];
    const cur = headings[i];
    if (typeof prev.level === 'number' && typeof cur.level === 'number' && cur.level > prev.level + 1) {
      skips.push({ from: prev.level, to: cur.level, selector: cur.selector, name: cur.name });
    }
  }
  if (skips.length) {
    issues.push(issue('heading-level-skip', 'moderate', 'Heading level skips in outline',
      skips.map((s) => `h${s.from} -> h${s.to} ("${s.name.slice(0, 50)}")`).join('; '),
      skips));
  }

  // ---- controls ----
  const controls = nodes.filter((n) => CONTROL_ROLES.has(n.role));
  const unnamedControls = controls.filter((c) => !c.name);
  const unnamedNonField = unnamedControls.filter((c) => !FIELD_ROLES.has(c.role) || !domFieldSelectors.has(c.selector));
  if (unnamedNonField.length) {
    issues.push(issue('unnamed-control', 'serious', 'Interactive control without accessible name',
      'AX tree exposes a focusable/actionable control with an empty name; screen readers announce only its role (e.g. "button").',
      unnamedNonField.map((c) => ({ selector: c.selector, role: c.role, tag: c.tag }))));
  }
  const genericFocusable = nodes.filter((n) => n.focusable && ['generic', 'none', ''].includes(n.role) && !CONTROL_ROLES.has(n.role));
  if (genericFocusable.length) {
    issues.push(issue('focusable-generic-role', 'minor', 'Focusable element exposed as generic/unnamed role',
      'Element is in the tab order but has no semantic role/name in the AX tree; consider a native control or an explicit role + accessible name.',
      genericFocusable.map((n) => ({ selector: n.selector, role: n.role, tag: n.tag }))));
  }

  // ---- images: DOM alt state ----
  const missingAlt = scan.images.filter((i) => !i.hasAltAttr && !i.insideAriaHidden && !i.ariaHidden && !['presentation', 'none'].includes(i.roleAttr || '') && !i.ariaLabel && !i.labelledBy);
  if (missingAlt.length) {
    issues.push(issue('image-missing-alt', 'serious', 'Image missing alt attribute (no accessible name)',
      `${missingAlt.length} visible/content <img> element(s) have no alt attribute and no aria-label/aria-labelledby; screen readers may announce the file name or nothing. Decorative images should use alt="" or aria-hidden.`,
      missingAlt.filter((i) => i.visible).map((i) => ({ selector: i.selector, src: i.src })).concat(missingAlt.some((i) => !i.visible) ? missingAlt.filter((i) => !i.visible).map((i) => ({ selector: i.selector, src: i.src, note: 'hidden/zero-size' })) : [])));
  }
  const missingAltNamed = scan.images.filter((i) => !i.hasAltAttr && (i.ariaLabel || i.labelledBy) && !i.decorative);
  if (missingAltNamed.length) {
    issues.push(issue('image-missing-alt-attr-named', 'minor', 'Image has aria-label but no alt attribute',
      'Accessible name exists via ARIA, but the <img> is missing the required alt attribute; prefer alt (or alt="" if decorative).',
      missingAltNamed.map((i) => ({ selector: i.selector, src: i.src }))));
  }
  const unnamedAxImages = nodes.filter((n) => n.role === 'image' && !n.name);
  if (unnamedAxImages.length) {
    const remaining = unnamedAxImages.filter((n) => !missingAlt.some((m) => m.selector === n.selector));
    if (remaining.length) {
      issues.push(issue('unnamed-image', 'serious', 'Image role exposed without accessible name',
        'AX tree has role=image with an empty name (e.g. inline SVG or role="img" with no label).',
        remaining.map((n) => ({ selector: n.selector, tag: n.tag }))));
    }
  }
  const unnamedRoleDom = scan.roleImages.filter((r) => !r.insideAriaHidden && !r.accessibleName);
  if (unnamedRoleDom.length) {
    const already = new Set((unnamedAxImages || []).map((n) => n.selector));
    const extra = unnamedRoleDom.filter((r) => !already.has(r.selector));
    if (extra.length) {
      issues.push(issue('role-img-unnamed', 'serious', 'role="img" element without accessible name',
        'Elements with role="img" need an accessible name (aria-label, aria-labelledby or <title>) or aria-hidden for decorative use.',
        extra.map((r) => ({ selector: r.selector, tag: r.tag }))));
    }
  }

  // ---- form fields ----
  const visibleFields = scan.formFields.filter((f) => f.visible && !f.insideAriaHidden && !f.disabled);
  const unlabeled = visibleFields.filter((f) => !f.accessibleName && !f.placeholder);
  if (unlabeled.length) {
    issues.push(issue('form-field-unlabeled', 'serious', 'Form field has no accessible label',
      'Visible form control has no associated <label>, aria-label, aria-labelledby or title; placeholder text is not a label.',
      unlabeled.map((f) => ({ selector: f.selector, tag: f.tag, type: f.type, nameAttr: f.nameAttr }))));
  }
  const placeholderOnly = visibleFields.filter((f) => f.placeholderOnly);
  if (placeholderOnly.length) {
    issues.push(issue('form-field-placeholder-only', 'moderate', 'Form field labeled only by placeholder',
      'The field\'s only name comes from placeholder text, which disappears on input; add a persistent <label> or aria-label.',
      placeholderOnly.map((f) => ({ selector: f.selector, placeholder: f.placeholder }))));
  }
  const hiddenFields = scan.formFields.filter((f) => f.visible && f.insideAriaHidden);
  if (hiddenFields.length) {
    issues.push(issue('form-field-in-aria-hidden', 'serious', 'Visible form field inside aria-hidden',
      'A visible control is inside an aria-hidden="true" subtree, so it is removed from the accessibility tree.',
      hiddenFields.map((f) => ({ selector: f.selector }))));
  }

  // ---- focus / skip link ----
  const realStops = tabWalk.stops.filter((s) => !s.empty);
  const firstStop = realStops[0] || null;
  const skipCandidates = scan.skipLinks;
  const firstStopIsSkip = Boolean(firstStop && (firstStop.isSkipLinkCandidate || skipCandidates.some((s) => s.selector === firstStop.selector || (s.text && firstStop.text && s.text === firstStop.text))));
  if (!skipCandidates.length && !firstStopIsSkip) {
    issues.push(issue('skip-link-missing', 'minor', 'No skip link found before main content',
      'No "skip to content" anchor was detected (WCAG 2.4.1 bypass blocks is best practice for keyboard users).', ['body']));
  } else if (skipCandidates.length && firstStop && !firstStopIsSkip) {
    issues.push(issue('skip-link-not-first-stop', 'minor', 'Skip link is not the first Tab stop',
      `First Tab stop is ${firstStop.selector} instead of the skip link.`,
      skipCandidates.map((s) => ({ selector: s.selector }))));
  }
  for (const s of skipCandidates) {
    if (s.targetExists === false) {
      issues.push(issue('skip-link-target-missing', 'moderate', 'Skip link target does not exist',
        `Skip link href="${s.href}" points to a missing id.`, [{ selector: s.selector }]));
    }
  }
  if (skipCandidates.length && firstStopIsSkip && firstStop && !firstStop.inViewport) {
    issues.push(issue('skip-link-not-visible-on-focus', 'serious', 'Skip link stays hidden when focused',
      'After the first Tab, the skip link still has no visible box in the viewport.', [{ selector: firstStop.selector }]));
  }
  const invisibleFocus = realStops.filter((s) => !s.hasVisibleIndicator);
  if (invisibleFocus.length) {
    issues.push(issue('focus-indicator-not-detected', 'serious', 'Tab stop with no detected visible focus indicator',
      'Computed styles before/after focus are identical (no outline/box-shadow/background/border/transform change detected); keyboard users may lose track of focus (WCAG 2.4.7 heuristic).',
      invisibleFocus.map((s) => ({ stop: s.stop, selector: s.selector, axRole: s.axRole, axName: s.axName, outline: s.outline }))));
  }
  if (scan.positiveTabindex.length) {
    issues.push(issue('positive-tabindex', 'moderate', 'Positive tabindex overrides natural focus order',
      'Positive tabindex values can make keyboard focus order diverge from visual order.',
      scan.positiveTabindex.map((t) => ({ selector: t.selector, tabindex: t.tabindex }))));
  }
  if (scan.ariaHiddenFocusable.length) {
    issues.push(issue('aria-hidden-focusable', 'serious', 'Focusable elements inside aria-hidden',
      'Focusable descendants of aria-hidden="true" are reachable by keyboard but missing from the accessibility tree (focus can disappear for screen-reader users).',
      scan.ariaHiddenFocusable.map((a) => ({ selector: a.container, count: a.count, samples: a.samples }))));
  }
  if (scan.duplicateIds.length) {
    issues.push(issue('duplicate-id', 'moderate', 'Duplicate id attributes',
      'Duplicate ids break label/aria-labelledby/aria-controls references and fragment targets.',
      scan.duplicateIds.map((d) => ({ selector: d.selectors[0], id: d.id, count: d.count }))));
  }

  return {
    issues,
    landmarks,
    headings,
    controls,
    unnamedControls,
    skipInfo: {
      candidates: skipCandidates,
      firstStopIsSkip,
      firstStop: firstStop
        ? { stop: firstStop.stop, selector: firstStop.selector, tag: firstStop.tag, axRole: firstStop.axRole, axName: firstStop.axName, visibleWhenFocused: firstStop.inViewport }
        : null,
    },
  };
}

/* ----------------------------------------------------------------------------
 * Run one viewport
 * ------------------------------------------------------------------------- */

async function probeViewport(browser, opts, vpName, axeSource) {
  const vp = VIEWPORTS[vpName];
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    screen: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    locale: 'es-ES',
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 250)); });
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message ? e.message : e).slice(0, 250)));

  try {
    await page.goto(opts.url, { waitUntil: 'load', timeout: opts.timeout });
    await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(opts.settle);

    const client = await context.newCDPSession(page);
    await client.send('Accessibility.enable');
    await client.send('DOM.enable');

    const ax = await getAxTree(client);
    const scan = await page.evaluate(pageScanFn);

    // Axe cross-check runs on the settled default (top) state, before Tab scrolling changes state.
    let axe = null;
    if (axeSource) {
      axe = await runAxe(page, axeSource, opts.axeTags);
    }

    let tabWalk = { stops: [], wrapped: false, lastEmpty: false };
    if (opts.tabs > 0) {
      tabWalk = await walkTabOrder(page, client, opts.tabs, opts.tabWait);
    }
    const derived = deriveIssues(scan, ax, tabWalk);

    const finalUrl = page.url();
    const headings = derived.headings;
    const controlsByRole = {};
    for (const c of derived.controls) controlsByRole[c.role] = (controlsByRole[c.role] || 0) + 1;
    const fieldRoles = ax.nodes.filter((n) => FIELD_ROLES.has(n.role));
    const images = {
      dom: {
        total: scan.images.length,
        withAltAttr: scan.images.filter((i) => i.hasAltAttr).length,
        missingAltAttr: scan.images.filter((i) => !i.hasAltAttr).length,
        emptyAlt: scan.images.filter((i) => i.altAttr === '').length,
        decorative: scan.images.filter((i) => i.decorative).length,
        items: scan.images,
      },
      roleImagesDom: scan.roleImages,
      ax: {
        count: ax.nodes.filter((n) => n.role === 'image').length,
        named: ax.nodes.filter((n) => n.role === 'image' && n.name).length,
        unnamed: ax.nodes.filter((n) => n.role === 'image' && !n.name).map((n) => ({ selector: n.selector, tag: n.tag })),
      },
    };
    const tabs = tabWalk.stops;
    const issues = derived.issues;

    const result = {
      viewport: {
        name: vpName,
        width: vp.width,
        height: vp.height,
        dpr: vp.dpr,
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch,
      },
      page: {
        requestedUrl: opts.url,
        finalUrl,
        title: scan.title,
        lang: scan.lang,
        dir: scan.dir,
        innerWidth: scan.viewport.innerWidth,
        innerHeight: scan.viewport.innerHeight,
      },
      ax: {
        totalRawNodes: ax.totalRaw,
        ignoredNodes: ax.ignoredCount,
        exposedNodes: ax.nodes.length,
        landmarks: derived.landmarks.map((l) => ({ role: l.role, name: l.name, named: Boolean(l.name), selector: l.selector })),
        headingOutline: headings.map((h) => ({ level: h.level, name: h.name, selector: h.selector })),
      },
      controls: {
        total: derived.controls.length,
        byRole: controlsByRole,
        unnamedCount: derived.unnamedControls.length,
        unnamed: derived.unnamedControls.map((c) => ({ role: c.role, selector: c.selector, tag: c.tag, disabled: c.disabled })),
        missingNameSource: derived.controls.filter((c) => c.name && !c.nameSourceTypes.length).length,
        items: derived.controls.map((c) => ({ role: c.role, name: c.name, selector: c.selector, tag: c.tag, disabled: c.disabled, focusable: c.focusable, nameSourceTypes: c.nameSourceTypes })),
      },
      images,
      formFields: {
        domCount: scan.formFields.length,
        visibleCount: scan.formFields.filter((f) => f.visible).length,
        axFieldControlCount: fieldRoles.length,
        unlabeledDomCount: scan.formFields.filter((f) => f.visible && !f.insideAriaHidden && !f.disabled && !f.accessibleName && !f.placeholder).length,
        placeholderOnlyDomCount: scan.formFields.filter((f) => f.visible && f.placeholderOnly).length,
        items: scan.formFields,
        axFieldControls: fieldRoles.map((n) => ({ role: n.role, name: n.name, selector: n.selector })),
      },
      liveRegions: scan.liveRegions,
      focus: {
        tabsRequested: opts.tabs,
        tabsCaptured: tabs.filter((s) => !s.empty).length,
        wrappedToStart: tabWalk.wrapped,
        focusLeftDocument: tabWalk.lastEmpty,
        stops: tabs,
        skipLink: derived.skipInfo,
        collapsedDisclosures: scan.disclosures,
        positiveTabindex: scan.positiveTabindex,
        ariaHiddenFocusable: scan.ariaHiddenFocusable,
      },
      domChecks: {
        lang: scan.lang,
        title: scan.title,
        metaViewport: scan.metaViewport,
        duplicateIds: scan.duplicateIds,
        iframes: scan.iframes,
        videoAudio: scan.videoAudio,
        focusableCandidateCount: scan.focusableCandidateCount,
      },
      axe,
      issues,
      summary: {
        issueRules: issues.length,
        issueInstances: issues.reduce((a, i) => a + i.count, 0),
        bySeverity: {
          serious: issues.filter((i) => i.severity === 'serious').reduce((a, i) => a + i.count, 0),
          moderate: issues.filter((i) => i.severity === 'moderate').reduce((a, i) => a + i.count, 0),
          minor: issues.filter((i) => i.severity === 'minor').reduce((a, i) => a + i.count, 0),
        },
        h1Count: headings.filter((h) => h.level === 1).length,
        headingCount: headings.length,
        landmarkCount: derived.landmarks.length,
        controlsTotal: derived.controls.length,
        unnamedControls: derived.unnamedControls.length,
        imagesTotal: scan.images.length,
        imagesMissingAltAttr: scan.images.filter((i) => !i.hasAltAttr).length,
        formFieldsVisible: scan.formFields.filter((f) => f.visible).length,
        formFieldsUnlabeled: scan.formFields.filter((f) => f.visible && !f.insideAriaHidden && !f.disabled && !f.accessibleName && !f.placeholder).length,
        liveRegions: scan.liveRegions.length,
        tabStopsCaptured: tabs.filter((s) => !s.empty).length,
        tabStopsNoFocusIndicator: tabs.filter((s) => !s.empty && !s.hasVisibleIndicator).length,
        skipLinkFirstStop: derived.skipInfo.firstStopIsSkip,
        axeViolations: axe && Array.isArray(axe.violations) ? axe.violations.length : null,
        axeViolationNodes: axe && Array.isArray(axe.violations) ? axe.violations.reduce((a, v) => a + v.nodeCount, 0) : null,
      },
      consoleErrors,
      pageErrors,
    };
    return result;
  } finally {
    try { await context.close(); } catch { /* ignore */ }
  }
}

/* ----------------------------------------------------------------------------
 * Markdown report
 * ------------------------------------------------------------------------- */

function mdEscape(s) {
  return String(s === null || s === undefined ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function code(s) {
  return s ? `\`${mdEscape(s)}\`` : '—';
}

function buildMarkdown(report) {
  const lines = [];
  const { meta, results } = report;
  const vpNames = Object.keys(results);
  lines.push(`# Accessibility tree / screen-reader semantics audit — ${meta.slug}`);
  lines.push('');
  lines.push('> **Evidence tier: automated AX tree + keyboard-focus probe — NOT a manual screen-reader test.**');
  lines.push('> Chrome\'s accessibility tree (CDP `Accessibility.getFullAXTree`), DOM label/alt checks, a Tab-order');
  lines.push('> walk and an optional axe-core pass were run. **VoiceOver, NVDA, Narrator and TalkBack were NOT run.**');
  lines.push('> Automated results are candidates for human verification, not a WCAG certification; focus-indicator');
  lines.push('> detection compares computed styles and does not measure focus-ring contrast.');
  lines.push('');
  lines.push(`- **URL:** ${meta.url}`);
  lines.push(`- **Timestamp:** ${meta.timestamp}`);
  lines.push(`- **Viewports:** ${vpNames.join(', ')} (desktop 1440×900 DPR1; mobile 390×844 DPR2 touch)`);
  lines.push(`- **Keyboard walk:** first ${meta.tabs} Tab stop(s) per viewport in default state (menus not expanded)`);
  lines.push(`- **Axe cross-check:** ${meta.axeUsed ? `yes (${meta.axeTags.join(', ')})` : 'not run (pass --axe <axe.min.js> to enable)'}`);
  lines.push(`- **Tool:** ${TOOL} v${VERSION}`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(`| Check | ${vpNames.map((v) => v).join(' | ')} |`);
  lines.push(`| --- | ${vpNames.map(() => '---').join(' | ')} |`);
  const srow = (label, fn) => {
    lines.push(`| ${label} | ${vpNames.map((v) => { const val = fn(results[v].summary, results[v]); return val === null || val === undefined ? 'n/a' : val; }).join(' | ')} |`);
  };
  srow('Automated issue rules / instances', (s) => `${s.issueRules} / ${s.issueInstances}`);
  srow('Instances by severity (serious / moderate / minor)', (s) => `${s.bySeverity.serious} / ${s.bySeverity.moderate} / ${s.bySeverity.minor}`);
  srow('h1 count / headings total', (s) => `${s.h1Count} / ${s.headingCount}`);
  srow('Landmarks in AX tree', (s) => s.landmarkCount);
  srow('Interactive controls / unnamed', (s) => `${s.controlsTotal} / ${s.unnamedControls}`);
  srow('Images total / missing alt attribute', (s) => `${s.imagesTotal} / ${s.imagesMissingAltAttr}`);
  srow('Visible form fields / unlabeled', (s) => `${s.formFieldsVisible} / ${s.formFieldsUnlabeled}`);
  srow('Live regions', (s) => s.liveRegions);
  srow('Tab stops captured / no focus indicator detected', (s) => `${s.tabStopsCaptured} / ${s.tabStopsNoFocusIndicator}`);
  srow('Skip link is first Tab stop', (s) => (s.skipLinkFirstStop ? 'yes' : 'no'));
  srow('Axe violations / nodes', (s) => (s.axeViolations === null ? 'not run' : `${s.axeViolations} / ${s.axeViolationNodes}`));
  lines.push('');

  for (const vpName of vpNames) {
    const r = results[vpName];
    lines.push(`## ${vpName} — ${r.viewport.width}×${r.viewport.height}${r.viewport.dpr !== 1 ? ` @${r.viewport.dpr}x` : ''}`);
    lines.push('');
    lines.push(`Page: "${r.page.title}" · \`lang="${r.page.lang}"\` · AX nodes: ${r.ax.exposedNodes} exposed / ${r.ax.totalRawNodes} raw · final URL ${r.page.finalUrl}`);
    lines.push('');

    lines.push(`### Automated issues (${r.issues.length} rule(s), ${r.summary.issueInstances} instance(s))`);
    lines.push('');
    if (!r.issues.length) {
      lines.push('No automated issues detected by this probe.');
      lines.push('');
    } else {
      lines.push('| Severity | Rule | Count | What / evidence |');
      lines.push('| --- | --- | ---: | --- |');
      for (const it of r.issues) {
        const ev = it.selectors.slice(0, 4).map((s) => `\`${mdEscape(s)}\``).join(', ');
        lines.push(`| ${it.severity} | **${it.id}** — ${mdEscape(it.title)} | ${it.count} | ${mdEscape(it.detail)}${ev ? ` Selectors: ${ev}` : ''} |`);
      }
      lines.push('');
    }

    lines.push('### Landmarks (AX tree)');
    lines.push('');
    if (!r.ax.landmarks.length) {
      lines.push('No landmark roles exposed.');
    } else {
      lines.push('| Role | Accessible name | Named | Selector |');
      lines.push('| --- | --- | --- | --- |');
      for (const l of r.ax.landmarks) lines.push(`| ${l.role} | ${mdEscape(l.name) || '—'} | ${l.named ? 'yes' : 'no'} | ${code(l.selector)} |`);
    }
    lines.push('');

    lines.push('### Heading outline');
    lines.push('');
    if (!r.ax.headingOutline.length) {
      lines.push('No headings exposed.');
    } else {
      for (const h of r.ax.headingOutline) {
        const indent = '  '.repeat(Math.max(0, Math.min((h.level || 1) - 1, 6)));
        lines.push(`- ${indent}**h${h.level || '?'}** ${mdEscape(h.name) || '_(empty name)_'} — ${code(h.selector)}`);
      }
    }
    lines.push('');

    lines.push('### Interactive controls (AX tree)');
    lines.push('');
    const roleBreak = Object.entries(r.controls.byRole).map(([k, v]) => `${k}: ${v}`).join(' · ') || 'none';
    lines.push(`Total ${r.controls.total} (${roleBreak}); unnamed: **${r.controls.unnamedCount}**.`);
    lines.push('');
    if (r.controls.unnamedCount) {
      lines.push('Unnamed controls:');
      for (const c of r.controls.unnamed) lines.push(`- ${code(c.selector)} — role \`${c.role}\`${c.tag ? `, <${c.tag}>` : ''}${c.disabled ? ' (disabled)' : ''}`);
      lines.push('');
    }
    const namedPreview = r.controls.items.slice(0, 40);
    if (namedPreview.length) {
      lines.push('Control sample (first 40):');
      lines.push('');
      lines.push('| Role | Name | Selector | Name source |');
      lines.push('| --- | --- | --- | --- |');
      for (const c of namedPreview) lines.push(`| ${c.role} | ${mdEscape(c.name) || '_(empty)_'} | ${code(c.selector)} | ${mdEscape((c.nameSourceTypes || []).join(', ')) || '—'} |`);
      lines.push('');
    }

    lines.push('### Images');
    lines.push('');
    lines.push(`DOM \`<img>\`: ${r.images.dom.total} total; ${r.images.dom.withAltAttr} with alt attr; ${r.images.dom.missingAltAttr} missing alt attr; ${r.images.dom.emptyAlt} alt=""; ${r.images.dom.decorative} decorative. AX role=image: ${r.images.ax.count} (${r.images.ax.named} named, ${r.images.ax.unnamed.length} unnamed).`);
    lines.push('');
    if (r.images.dom.missingAltAttr) {
      lines.push('Images missing the alt attribute:');
      for (const i of r.images.dom.items.filter((x) => !x.hasAltAttr)) {
        lines.push(`- ${code(i.selector)} — src \`${mdEscape(i.src)}\`${i.ariaLabel ? ` (aria-label: "${mdEscape(i.ariaLabel)}")` : ''}${i.decorative ? ' [treated decorative]' : ''}${i.visible ? '' : ' [not visible]'}`);
      }
      lines.push('');
    }
    if (r.images.roleImagesDom.length) {
      lines.push('Non-img role="img" elements:');
      for (const ri of r.images.roleImagesDom) lines.push(`- ${code(ri.selector)} (<${ri.tag}>) — name: ${mdEscape(ri.accessibleName) || '_(none)_'}${ri.insideAriaHidden ? ' [inside aria-hidden]' : ''}`);
      lines.push('');
    }

    lines.push('### Form fields');
    lines.push('');
    lines.push(`DOM fields: ${r.formFields.domCount} (${r.formFields.visibleCount} visible); AX field controls: ${r.formFields.axFieldControlCount}; unlabeled visible fields: **${r.formFields.unlabeledDomCount}**; placeholder-only: ${r.formFields.placeholderOnlyDomCount}.`);
    lines.push('');
    if (r.formFields.items.length) {
      lines.push('| Field | Type | AX-visible label | Label source | Visible |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const f of r.formFields.items) {
        lines.push(`| ${code(f.selector)} | ${mdEscape(f.type)}${f.nameAttr ? ` (name=${mdEscape(f.nameAttr)})` : ''} | ${mdEscape(f.accessibleName) || (f.placeholder ? `_(placeholder only: "${mdEscape(f.placeholder)}")_` : '_(none)_')} | ${f.labelSource} | ${f.visible ? 'yes' : 'no'} |`);
      }
      lines.push('');
    }

    lines.push('### Live regions');
    lines.push('');
    if (!r.liveRegions.length) {
      lines.push('No live regions detected (`aria-live`, `role=alert/status/log`, `<output>`).');
    } else {
      lines.push('| Selector | Role | aria-live | Implicit | Atomic | Text |');
      lines.push('| --- | --- | --- | --- | --- | --- |');
      for (const l of r.liveRegions) lines.push(`| ${code(l.selector)} | ${l.roleAttr || l.tag} | ${l.ariaLive || '—'} | ${l.implicit ? 'yes' : 'no'} | ${l.ariaAtomic || '—'} | ${mdEscape(l.text) || '—'} |`);
    }
    lines.push('');

    lines.push('### Keyboard walk / focus order');
    lines.push('');
    const sk = r.focus.skipLink;
    if (sk.candidates.length) {
      const c = sk.candidates[0];
      lines.push(`- Skip link candidate: ${code(c.selector)} "${mdEscape(c.text || c.ariaLabel || '')}" → \`${c.href}\` (target exists: ${c.targetExists === null ? 'n/a' : c.targetExists ? 'yes' : 'NO'}; initially visible: ${c.initiallyVisible ? 'yes' : 'no'}; first Tab stop: ${sk.firstStopIsSkip ? 'yes' : 'no'}${sk.firstStop ? `; visible when focused: ${sk.firstStop.visibleWhenFocused ? 'yes' : 'no'}` : ''}).`);
    } else {
      lines.push(`- No skip link candidate detected; first Tab stop is ${sk.firstStop ? code(sk.firstStop.selector) : 'n/a'} (first-stop-is-skip: ${sk.firstStopIsSkip ? 'yes' : 'no'}).`);
    }
    if (r.focus.collapsedDisclosures.length) {
      lines.push(`- Collapsed disclosures in default state (not expanded by this probe): ${r.focus.collapsedDisclosures.map((d) => `${code(d.selector)} (${d.name || 'unnamed'})`).join(', ')}`);
    }
    if (r.focus.positiveTabindex.length) {
      lines.push(`- Positive tabindex: ${r.focus.positiveTabindex.map((t) => `${code(t.selector)} tabindex=${t.tabindex}`).join(', ')}`);
    }
    if (r.focus.ariaHiddenFocusable.length) {
      lines.push(`- aria-hidden containers with focusable descendants: ${r.focus.ariaHiddenFocusable.map((a) => `${code(a.container)} (${a.count})`).join(', ')}`);
    }
    if (r.domChecks.duplicateIds.length) {
      lines.push(`- Duplicate ids: ${r.domChecks.duplicateIds.map((d) => `\`${d.id}\` ×${d.count}`).join(', ')}`);
    }
    if (r.domChecks.metaViewport.content) {
      lines.push(`- Viewport meta: \`${mdEscape(r.domChecks.metaViewport.content)}\` (zoomDisabled: ${r.domChecks.metaViewport.zoomDisabled ? 'YES' : 'no'})`);
    }
    if (r.domChecks.iframes.length) {
      lines.push(`- Iframes present (${r.domChecks.iframes.length}); AX collection may not cover cross-origin iframe content.`);
    }
    lines.push('');
    if (r.focus.stops.length) {
      lines.push('| # | Element | AX role / name | Focus indicator | Outline | In viewport |');
      lines.push('| ---: | --- | --- | --- | --- | --- |');
      for (const s of r.focus.stops) {
        if (s.empty) {
          lines.push(`| ${s.stop} | — | — | ${mdEscape(s.note)} | — | — |`);
          continue;
        }
        const el = `${code(s.selector)}${s.text ? ` "${mdEscape(s.text.slice(0, 40))}"` : ''}`;
        const axLabel = `${s.axRole || '?'}${s.axName ? ` / "${mdEscape(s.axName.slice(0, 50))}"` : ' / _(empty)_'}`;
      const ind = s.hasVisibleIndicator
        ? `yes${s.outlineVisible ? ' (outline)' : ''}${s.changedProps.length && !s.outlineVisible && !s.boxShadowChanged ? ` (style: ${mdEscape((s.meaningfulChanges || []).join(', ') || 'change')})` : ''}${s.boxShadowChanged && !s.outlineVisible ? ' (box-shadow)' : ''}`
        : '**NO**';
        lines.push(`| ${s.stop} | ${el} | ${axLabel} | ${ind} | ${mdEscape(s.outline)} | ${s.inViewport ? 'yes' : 'no'} |`);
      }
      lines.push('');
      if (r.focus.wrappedToStart) lines.push('_Tab walk stopped after focus wrapped to an already-seen element._');
      if (r.focus.focusLeftDocument) lines.push('_Tab walk reached the end of the document (focus returned to body)._');
      if (r.focus.stops.length > r.focus.tabsCaptured) lines.push('');
    } else {
      lines.push('Keyboard walk skipped or captured no Tab stops.');
      lines.push('');
    }

    lines.push('### Axe cross-check (automated, default/top state, not manual)');
    lines.push('');
    lines.push('_Axe ran on the settled default (top) state before the Tab walk; scroll-driven states are not included here._');
    lines.push('');
    if (!r.axe) {
      lines.push('Axe not run for this viewport (pass `--axe <axe.min.js>`).');
    } else if (r.axe.error) {
      lines.push(mdEscape(r.axe.error));
    } else if (!r.axe.violations.length) {
      lines.push(`Axe reported 0 violations (${r.axe.passesCount} rules passed, ${r.axe.incompleteCount} incomplete needing manual review).`);
    } else {
      lines.push(`Axe reported **${r.axe.violations.length} violation rule(s) / ${r.summary.axeViolationNodes} node(s)**:`);
      lines.push('');
      lines.push('| Rule | Impact | Nodes | Help | Target(s) |');
      lines.push('| --- | --- | ---: | --- | --- |');
      for (const v of r.axe.violations) {
        const targets = v.nodes.map((n) => `\`${mdEscape((n.target || []).join(' '))}\``).join(', ');
        lines.push(`| ${v.id} | ${v.impact || 'n/a'} | ${v.nodeCount} | ${mdEscape(v.help)} | ${targets} |`);
      }
      lines.push('');
    }
    lines.push('');

    if (r.consoleErrors.length || r.pageErrors.length) {
      lines.push(`Diagnostics: ${r.consoleErrors.length} console error(s), ${r.pageErrors.length} page error(s) during probe.`);
      lines.push('');
    }
  }

  lines.push('## Limits / unverified');
  lines.push('');
  lines.push('- **Not a manual screen-reader test:** VoiceOver, NVDA, Narrator and TalkBack were not run; actual announcements, verbosity, reading order and live-region behavior were not verified with a human or SR.');
  lines.push('- **AX tree is Chrome-specific:** names/roles come from headless Chrome\'s accessibility tree; other browsers and screen readers may compute names differently.');
  lines.push('- **Default state only:** keyboard walk covers the first N Tab stops without opening menus, tabs, dialogs or submitting forms. Collapsed disclosures (`aria-expanded="false"`) are listed but not expanded, so controls inside a collapsed mobile menu are not in the walk or AX snapshot.');
  lines.push('- **Focus visibility is a heuristic:** computed styles before/after focus plus `:focus-visible` are compared; focus-ring contrast, thickness against backgrounds and OS high-contrast behavior are not measured.');
  lines.push('- **Automated rules ≠ WCAG compliance:** missing `aria-describedby`, reading-order oddities, confusing labels, error handling and motion/accessibility preferences need manual testing; axe (when supplied) is a cross-check, not a certification.');
  lines.push('- **VoiceOver automation:** not performed (macOS VoiceOver requires interactive session/permissions; unreliable to drive headlessly without prompts). Treat all screen-reader behavior as unverified until manually tested.');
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
  if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) fatal(`--url must be http://, https:// or file://, got "${parsed.protocol}"\nHINT: pass a URL starting with http://, https:// or file://, e.g. --url http://127.0.0.1:4178/index.html.`);
  opts.slug = opts.slug || slugFromUrl(opts.url);

  let axeSource = null;
  if (opts.axe) {
    try {
      axeSource = fs.readFileSync(opts.axe, 'utf8');
    } catch (err) {
      fatal(`Cannot read --axe file "${opts.axe}": ${err.message}\nHINT: check the --axe path exists and points to axe-core's axe.min.js (e.g. node_modules/axe-core/axe.min.js).`);
    }
    if (!/axe/i.test(axeSource.slice(0, 5000))) fatal(`--axe file "${opts.axe}" does not look like axe-core source\nHINT: pass --axe with axe-core's axe.min.js file (e.g. node_modules/axe-core/axe.min.js), not another script.`);
  }

  const pw = loadPlaywright();
  const { chromium } = pw;

  try {
    fs.mkdirSync(opts.out, { recursive: true });
  } catch (err) {
    fatal(`Cannot create output directory ${opts.out}: ${err.message}\nHINT: check --out points to a writable path whose parent directories can be created (default: ./ax-output).`);
  }
  const jsonPath = path.join(opts.out, 'ax-report.json');
  const mdPath = path.join(opts.out, 'ax-report.md');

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

  const viewports = opts.viewport === 'both' ? ['desktop', 'mobile'] : [opts.viewport];
  const results = {};
  try {
    for (const vpName of viewports) {
      process.stderr.write(`[${opts.slug}] ${vpName} AX tree + keyboard walk ...\n`);
      try {
        results[vpName] = await probeViewport(browser, opts, vpName, axeSource);
      } catch (err) {
        throw new Error(`Viewport ${vpName} failed: ${err.message}\nHINT: check --url is reachable (timeout ${opts.timeout} ms), try increasing --timeout/--settle, or run with --headed to inspect.`);
      }
    }
  } finally {
    try { await browser.close(); } catch { /* ignore */ }
  }

  const report = {
    meta: {
      tool: TOOL,
      version: VERSION,
      evidenceTier: 'automated AX tree + keyboard-focus probe — NOT a manual screen-reader test',
      manualScreenReaderTested: false,
      slug: opts.slug,
      url: opts.url,
      timestamp: new Date().toISOString(),
      viewports,
      tabs: opts.tabs,
      tabWaitMs: opts.tabWait,
      settleMs: opts.settle,
      channel: opts.channel,
      axeUsed: Boolean(axeSource),
      axeTags: axeSource ? opts.axeTags : [],
      platform: process.platform,
      nodeVersion: process.version,
      notes: [
        'Automated AX tree from headless Chrome + DOM checks + Tab-order walk; NOT VoiceOver/NVDA.',
        'Focus-indicator detection is a computed-style heuristic; not a contrast measurement.',
        'Default page state only; collapsed menus were not opened.',
      ],
    },
    results,
  };
  try {
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n');
    fs.writeFileSync(mdPath, buildMarkdown(report) + '\n');
  } catch (err) {
    fatal(`Cannot write reports in ${opts.out}: ${err.message}\nHINT: check --out is writable and has free space, or pass another --out directory.`);
  }

  process.stdout.write(`\n${TOOL} — ${opts.slug} (automated AX tree, NOT a manual screen-reader test)\n`);
  let totalIssues = 0;
  for (const vpName of viewports) {
    const r = results[vpName];
    totalIssues += r.summary.issueInstances;
    process.stdout.write(
      `  ${vpName.padEnd(7)}: issues ${r.summary.issueInstances} (${r.summary.issueRules} rules; serious ${r.summary.bySeverity.serious}, moderate ${r.summary.bySeverity.moderate}, minor ${r.summary.bySeverity.minor}) · ` +
      `h1=${r.summary.h1Count} · controls ${r.summary.controlsTotal} (unnamed ${r.summary.unnamedControls}) · fields unlabeled ${r.summary.formFieldsUnlabeled} · ` +
      `tab stops ${r.summary.tabStopsCaptured} (no indicator ${r.summary.tabStopsNoFocusIndicator}) · skip-first ${r.summary.skipLinkFirstStop ? 'yes' : 'no'}` +
      `${r.axe && !r.axe.error ? ` · axe ${r.axe.violations.length} rules/${r.summary.axeViolationNodes} nodes` : ''}\n`
    );
  }
  process.stdout.write(`  json: ${jsonPath} | md: ${mdPath}\n`);
  if (opts.failOnIssues && totalIssues > 0) return 1;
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
        process.stderr.write('HINT: run `node ax_tree_probe.js --help` for supported options, check the URL is reachable, and confirm Playwright/Chrome are installed.\n');
      }
    }
    process.exitCode = 2;
  });
