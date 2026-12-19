#!/usr/bin/env node
/**
 * psi_field_probe.js - error-tolerant PageSpeed Insights API probe for FIELD Core Web Vitals.
 *
 * WHAT IT DOES
 *   Calls the PageSpeed Insights API (v5) for a PUBLIC http(s) URL and extracts:
 *   - FIELD (CrUX) metrics from `loadingExperience.metrics`: LCP, CLS, INP (p75 + category +
 *     distributions), plus optional FCP / TTFB when present. These are real-user field numbers.
 *   - LAB fallback from `lighthouseResult` (performance score, LCP, CLS, TBT, Speed Index,
 *     FCP, total byte weight) when the API returns it. Lighthouse lab data is NOT field data.
 *   - When field data is absent it clearly prints "FIELD UNAVAILABLE — <reason>" and records
 *     why (local/private URL, API error/rate limit, or no CrUX data for that URL/origin).
 *     This is NOT treated as a site defect: CrUX field data requires a publicly deployed URL
 *     with sufficient real-user traffic. Local URLs can never have field data.
 *
 * USAGE
 *   node psi_field_probe.js --url https://public-site.example/ [--key API_KEY]
 *                           [--strategy mobile|desktop] [--out dir] [--json]
 *   API key is optional (PSI allows low anonymous quota; --key or PSI_API_KEY / GOOGLE_API_KEY
 *   raises quota). No key is required to probe, but rate limits (HTTP 429) are likely without one.
 *
 * DEPENDENCIES
 *   Node.js 18+ (stdlib only; no npm packages).
 *
 * EXIT CODES
 *   0  probe completed and field (CrUX) metrics were extracted
 *   1  probe completed but FIELD UNAVAILABLE (API error / quota / no CrUX data / local URL);
 *      lab fallback may still be present in the JSON/Markdown. Not a site defect.
 *   2  fatal (bad arguments, cannot write output)
 *
 * NOTE
 *   This script is read-only and only contacts www.googleapis.com. It never touches the
 *   audited site. Field data is only available for publicly reachable URLs; this script does
 *   not fabricate field numbers for local URLs.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');

const TOOL = 'psi_field_probe.js';
const VERSION = '1.0.0';
const API_URL = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

const HELP = `
${TOOL} v${VERSION} - PageSpeed Insights field (CrUX) + lab fallback probe

USAGE
  node psi_field_probe.js --url <public http(s) URL> [options]

REQUIRED
  --url <url>                Public page URL. Local/private URLs are detected and reported
                             as "FIELD UNAVAILABLE" without calling the API (use --force to
                             still call the API and record its error).

OPTIONS
  --key <api key>            Optional PSI API key (or env PSI_API_KEY / GOOGLE_API_KEY)
  --strategy <mobile|desktop>  PSI strategy (default: mobile)
  --timeout <ms>             API request timeout (default: 30000)
  --out <dir>                Write <dir>/psi-field-report.json + psi-field-report.md
  --fixture <file>           Offline: parse a saved PSI JSON response instead of calling the API
  --json                     Also print the full JSON report to stdout
  --force                    Call the API even for local/private hostnames
  --help, -h                 Show this help and exit
  --version                  Show version and exit

FIELD METRICS (loadingExperience.metrics)
  LCP  <- LARGEST_CONTENTFUL_PAINT_MS     p75 in ms
  CLS  <- CUMULATIVE_LAYOUT_SHIFT_SCORE   p75 (PSI may scale CLS by 100; normalized to 0..1)
  INP  <- INTERACTION_TO_NEXT_PAINT       p75 in ms (legacy fallback: FIRST_INPUT_DELAY_MS)
  Optional: FIRST_CONTENTFUL_PAINT_MS, EXPERIMENTAL_TIME_TO_FIRST_BYTE

LAB FALLBACK (lighthouseResult, clearly labeled lab, not field)
  performance score, LCP, CLS, TBT, Speed Index, FCP, total byte weight, main-thread work

EXIT CODES
  0 field metrics extracted · 1 field unavailable (lab fallback may be present) · 2 fatal
`;

/* ----------------------------------------------------------------------------
 * Arguments
 * ------------------------------------------------------------------------- */

function fatal(message) {
  const err = new Error(message);
  err.fatal = true;
  throw err;
}

function parseIntOpt(value, flag, { min = 1, max = 600000 } = {}) {
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) fatal(`${flag} expects an integer, got "${value}"\nHINT: pass ${flag} as an integer between ${min} and ${max}.`);
  const n = Number(s);
  if (n < min || n > max) fatal(`${flag} value ${n} out of range (${min}..${max})\nHINT: pass ${flag} as an integer between ${min} and ${max}.`);
  return n;
}

function parseArgs(argv) {
  const opts = {
    url: null,
    key: process.env.PSI_API_KEY || process.env.GOOGLE_API_KEY || '',
    strategy: 'mobile',
    timeout: 30000,
    out: null,
    fixture: null,
    fixtureData: null,
    json: false,
    force: false,
    help: false,
    version: false,
  };
  const valueFlags = new Set(['--url', '--key', '--strategy', '--timeout', '--out', '--fixture']);
  const boolFlags = new Set(['--json', '--force', '--help', '-h', '--version']);
  const args = argv.slice();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--') && arg.includes('=')) {
      const idx = arg.indexOf('=');
      const name = arg.slice(0, idx);
      const value = arg.slice(idx + 1);
      if (!valueFlags.has(name)) fatal(`Unknown or non-value flag "${name}" (try --help)\nHINT: run node psi_field_probe.js --help for supported flags and options.`);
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
    fatal(`Unknown argument "${arg}" (try --help)\nHINT: run node psi_field_probe.js --help for supported flags and options.`);
  }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = () => args[++i];
    switch (arg) {
      case '--url': opts.url = next(); break;
      case '--key': opts.key = next(); break;
      case '--strategy': {
        const v = String(next()).toLowerCase();
        if (!['mobile', 'desktop'].includes(v)) fatal(`--strategy expects mobile or desktop, got "${v}"\nHINT: pass --strategy mobile or --strategy desktop (default: mobile).`);
        opts.strategy = v;
        break;
      }
      case '--timeout': opts.timeout = parseIntOpt(next(), '--timeout'); break;
      case '--out': opts.out = path.resolve(next()); break;
      case '--fixture': opts.fixture = path.resolve(next()); break;
      case '--json': opts.json = true; break;
      case '--force': opts.force = true; break;
      case '--help': case '-h': opts.help = true; break;
      case '--version': opts.version = true; break;
    }
  }
  return opts;
}

/* ----------------------------------------------------------------------------
 * URL classification
 * ------------------------------------------------------------------------- */

function isNonPublicHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!h) return true;
  if (['localhost', '0.0.0.0', '::1', '::', 'host.docker.internal'].includes(h)) return true;
  if (/\.(local|localhost|internal|test|example|invalid|home\.arpa)$/.test(h)) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (!h.includes('.') && !h.includes(':')) return true; // single-label intranet host
  return false;
}

function slugFromUrl(url) {
  try {
    const u = new URL(url);
    const seg = u.pathname.split('/').filter(Boolean);
    const last = seg.length ? seg[seg.length - 1].replace(/\.[a-z0-9]+$/i, '') : '';
    if (last && last !== 'index') return last;
    return u.hostname.replace(/[^a-z0-9]+/gi, '-') || 'site';
  } catch {
    return 'site';
  }
}

/* ----------------------------------------------------------------------------
 * HTTP
 * ------------------------------------------------------------------------- */

function httpsGetJson(urlStr, timeoutMs) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(val);
    };
    const u = new URL(urlStr);
    const req = https.get(
      u,
      {
        headers: {
          accept: 'application/json',
          'user-agent': `${TOOL}/${VERSION} (awwwards-audit)`,
        },
      },
      (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
          if (body.length > 25 * 1024 * 1024) {
            req.destroy(new Error('response exceeded 25 MB'));
          }
        });
        res.on('end', () => {
          let json = null;
          let parseError = null;
          try { json = JSON.parse(body); } catch (e) { parseError = e.message; }
          finish(resolve, {
            status: res.statusCode || 0,
            headers: res.headers,
            body,
            json,
            parseError,
          });
        });
      }
    );
    const timer = setTimeout(() => {
      req.destroy(new Error(`timeout after ${timeoutMs} ms`));
    }, timeoutMs);
    req.on('error', (err) => finish(reject, err));
  });
}

/* ----------------------------------------------------------------------------
 * PSI response parsing
 * ------------------------------------------------------------------------- */

function metricDistributions(metric) {
  if (!metric || !Array.isArray(metric.distributions)) return [];
  return metric.distributions.map((d) => ({
    min: d.min,
    max: d.max === undefined ? null : d.max,
    proportion: d.proportion,
  }));
}

/**
 * PSI v5 loadingExperience CUMULATIVE_LAYOUT_SHIFT_SCORE is reported on a x100 scale for some
 * responses (bins ending at 10/25); the CrUX API returns 0..1. Normalize to 0..1 and keep the
 * raw value + whether scaling was applied.
 */
function normalizeClsMetric(metric) {
  if (!metric || typeof metric.percentile !== 'number') return null;
  const raw = metric.percentile;
  const dists = metricDistributions(metric);
  const maxBin = dists.reduce((m, d) => (typeof d.max === 'number' && d.max > m ? d.max : m), 0);
  const scaled = raw > 1 || maxBin >= 1;
  const value = scaled ? raw / 100 : raw;
  return {
    p75: Math.round(value * 10000) / 10000,
    rawPercentile: raw,
    normalizedFromX100: scaled,
    category: metric.category || null,
    distributions: dists,
  };
}

function extractField(data) {
  const le = data && data.loadingExperience;
  const metrics = le && le.metrics && typeof le.metrics === 'object' ? le.metrics : null;
  if (!metrics || !Object.keys(metrics).length) {
    return { available: false, reason: 'no-field-data', experience: le || null };
  }
  const pick = (key) => {
    const m = metrics[key];
    if (!m || typeof m !== 'object') return null;
    return {
      p75: typeof m.percentile === 'number' ? m.percentile : null,
      category: m.category || null,
      distributions: metricDistributions(m),
    };
  };
  const lcp = pick('LARGEST_CONTENTFUL_PAINT_MS');
  const clsRaw = normalizeClsMetric(metrics.CUMULATIVE_LAYOUT_SHIFT_SCORE);
  const inpMetric = metrics.INTERACTION_TO_NEXT_PAINT
    ? { ...pick('INTERACTION_TO_NEXT_PAINT'), metricKey: 'INTERACTION_TO_NEXT_PAINT' }
    : pick('FIRST_INPUT_DELAY_MS')
      ? { ...pick('FIRST_INPUT_DELAY_MS'), metricKey: 'FIRST_INPUT_DELAY_MS', legacyFid: true }
      : null;
  const fcp = pick('FIRST_CONTENTFUL_PAINT_MS');
  const ttfb = pick('EXPERIMENTAL_TIME_TO_FIRST_BYTE');
  const anyMetric = lcp || clsRaw || inpMetric || fcp || ttfb;
  if (!anyMetric) {
    return { available: false, reason: 'no-field-data', experience: le || null };
  }
  return {
    available: true,
    overallCategory: le.overall_category || null,
    id: le.id || null,
    metrics: {
      lcp: lcp ? { p75Ms: lcp.p75, category: lcp.category, distributions: lcp.distributions } : null,
      cls: clsRaw
        ? {
            p75: clsRaw.p75,
            rawPercentile: clsRaw.rawPercentile,
            normalizedFromX100: clsRaw.normalizedFromX100,
            category: clsRaw.category,
            distributions: clsRaw.distributions,
          }
        : null,
      inp: inpMetric
        ? {
            p75Ms: inpMetric.p75,
            category: inpMetric.category,
            metricKey: inpMetric.metricKey,
            legacyFid: Boolean(inpMetric.legacyFid),
            distributions: inpMetric.distributions,
          }
        : null,
      fcp: fcp ? { p75Ms: fcp.p75, category: fcp.category } : null,
      ttfb: ttfb ? { p75Ms: ttfb.p75, category: ttfb.category } : null,
    },
  };
}

function extractOriginField(data) {
  const origin = data && data.originLoadingExperience;
  if (!origin || !origin.metrics || !Object.keys(origin.metrics).length) return null;
  const fake = { loadingExperience: origin };
  const parsed = extractField(fake);
  return parsed.available ? { id: origin.id || null, overallCategory: origin.overall_category || null, metrics: parsed.metrics } : null;
}

function extractLab(data) {
  const lh = data && data.lighthouseResult;
  if (!lh) return null;
  const a = lh.audits || {};
  const num = (id) => (a[id] && typeof a[id].numericValue === 'number' ? a[id].numericValue : null);
  const disp = (id) => (a[id] && typeof a[id].displayValue === 'string' ? a[id].displayValue : null);
  const score = lh.categories && lh.categories.performance && typeof lh.categories.performance.score === 'number'
    ? Math.round(lh.categories.performance.score * 100)
    : null;
  return {
    note: 'LAB (Lighthouse run by PageSpeed Insights) — NOT field data',
    performanceScore: score,
    lcpMs: num('largest-contentful-paint'),
    cls: num('cumulative-layout-shift'),
    tbtMs: num('total-blocking-time'),
    speedIndexMs: num('speed-index'),
    fcpMs: num('first-contentful-paint'),
    totalByteWeight: num('total-byte-weight'),
    mainThreadWorkMs: num('mainthread-work-breakdown'),
    inpMs: num('interaction-to-next-paint'),
    displayValues: {
      lcp: disp('largest-contentful-paint'),
      cls: disp('cumulative-layout-shift'),
      tbt: disp('total-blocking-time'),
      speedIndex: disp('speed-index'),
    },
    lighthouseVersion: lh.lighthouseVersion || null,
    fetchTime: lh.fetchTime || null,
    finalUrl: lh.finalDisplayedUrl || lh.finalUrl || null,
  };
}

/* ----------------------------------------------------------------------------
 * Probe
 * ------------------------------------------------------------------------- */

async function probe(opts) {
  const startedAt = new Date().toISOString();
  const report = {
    meta: {
      tool: TOOL,
      version: VERSION,
      timestamp: startedAt,
      url: opts.url,
      slug: opts.slug,
      strategy: opts.strategy,
      endpoint: API_URL,
      keySupplied: Boolean(opts.key),
      timeoutMs: opts.timeout,
      note: 'Field data = CrUX real-user p75 via PageSpeed Insights API. Lab fallback = Lighthouse lab, not field.',
    },
    field: { available: false, reason: null, message: null, metrics: null },
    originField: null,
    lab: null,
    api: { called: false, fixture: Boolean(opts.fixtureData), httpStatus: null, errorMessage: null, captchaResult: null },
  };

  let data = null;

  if (opts.fixtureData) {
    // Offline parsing mode: use a saved PSI JSON response as-is (no network).
    data = opts.fixtureData;
  } else {
    // 1. Local/private URLs cannot have CrUX field data. Do not fabricate; do not waste quota.
    if (isNonPublicHost(opts.parsed.hostname) && !opts.force) {
      report.field.reason = 'non-public-url';
      report.field.message =
        'FIELD UNAVAILABLE — URL is local/private (or not publicly reachable). ' +
        'CrUX field data requires a publicly deployed URL with real-user traffic. This is not a site defect. ' +
        'HINT: pass a public https:// URL with real-user traffic, or add --force to call the API anyway and record its response.';
      return report;
    }

    // 2. Call PSI API.
    const params = new URLSearchParams();
    params.set('url', opts.url);
    params.set('strategy', opts.strategy);
    params.append('category', 'performance');
    if (opts.key) params.set('key', opts.key);
    const requestUrl = `${API_URL}?${params.toString()}`;
    report.api.called = true;
    report.api.requestUrl = `${API_URL}?url=${encodeURIComponent(opts.url)}&strategy=${opts.strategy}&category=performance${opts.key ? '&key=<redacted>' : ''}`;

    let res;
    try {
      res = await httpsGetJson(requestUrl, opts.timeout);
    } catch (err) {
      report.api.errorMessage = `request failed: ${err.message}`;
      report.field.reason = 'network-error';
      report.field.message =
        `FIELD UNAVAILABLE — PageSpeed Insights request failed (${err.message}). ` +
        'No field numbers were retrieved; absence is not a site defect (check network/timeout/quota). ' +
        'HINT: check network connectivity and retry, increase --timeout, or pass --key <PSI_API_KEY> / set PSI_API_KEY if quota-limited.';
      return report;
    }

    report.api.httpStatus = res.status;
    report.field.responseFetched = true;

    if (res.status !== 200 || !res.json) {
      let apiMessage = res.parseError ? `invalid JSON response: ${res.parseError}` : null;
      if (res.json && res.json.error && res.json.error.message) apiMessage = res.json.error.message;
      if (!apiMessage) apiMessage = (res.body || '').slice(0, 300).replace(/\s+/g, ' ').trim() || `HTTP ${res.status}`;
      report.api.errorMessage = apiMessage;
      report.field.reason = res.status === 429 ? 'quota-or-rate-limit' : 'api-error';
      report.field.message =
        `FIELD UNAVAILABLE — PageSpeed Insights API returned HTTP ${res.status}: ${apiMessage.replace(/\.+$/, '')}. ` +
        'This is an API/quota/URL-reachability issue, not proof of a site defect. Field data needs a public URL with traffic. ' +
        (res.status === 429
          ? 'HINT: retry later or pass --key <PSI_API_KEY> (or set PSI_API_KEY / GOOGLE_API_KEY) to raise quota.'
          : res.status === 400 || res.status === 404
            ? 'HINT: check --url is a public http(s) URL reachable without login; pass --key <PSI_API_KEY> if the API is quota-limited.'
            : 'HINT: check network connectivity and that --url is publicly reachable, then retry or pass --key <PSI_API_KEY>.');
      return report;
    }
    data = res.json;
  }

  report.api.captchaResult = (data && data.captchaResult) || null;
  report.api.id = (data && data.id) || null;

  // 3. Field (CrUX).
  const field = extractField(data);
  if (field.available) {
    report.field = {
      available: true,
      reason: null,
      message: null,
      id: field.id,
      overallCategory: field.overallCategory,
      metrics: field.metrics,
    };
  } else {
    report.field.available = false;
    report.field.reason = 'no-field-data';
    report.field.message =
      'FIELD UNAVAILABLE — the API returned no loadingExperience metrics for this URL (no CrUX field data). ' +
      'CrUX requires a publicly deployed URL with sufficient real-user traffic; not a site defect. ' +
      'HINT: verify --url is public and has real-user traffic, or use the lab fallback below (cwv_lab_probe.js for local URLs).';
    report.field.experience = field.experience;
  }
  report.originField = extractOriginField(data);
  report.lab = extractLab(data);
  return report;
}

/* ----------------------------------------------------------------------------
 * Reporting
 * ------------------------------------------------------------------------- */

function fmtNum(v, digits = 0) {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'n/a';
  return digits === 0 ? Math.round(v).toLocaleString('en-US') : Number(v).toFixed(digits);
}

function categoryWord(c) {
  if (!c) return 'n/a';
  return String(c).replace(/_/g, ' ');
}

function fieldStatusLine(report) {
  if (!report.field.available) return report.field.message;
  const m = report.field.metrics;
  const parts = [];
  if (m.lcp) parts.push(`LCP ${fmtNum(m.lcp.p75Ms)} ms (${categoryWord(m.lcp.category)})`);
  if (m.cls) parts.push(`CLS ${fmtNum(m.cls.p75, 3)} (${categoryWord(m.cls.category)})`);
  if (m.inp) parts.push(`${m.inp.legacyFid ? 'FID' : 'INP'} ${fmtNum(m.inp.p75Ms)} ms (${categoryWord(m.inp.category)})`);
  return `${parts.join(' · ')} [overall: ${categoryWord(report.field.overallCategory)}]`;
}

function buildFieldMarkdown(report) {
  const lines = [];
  lines.push(`# Field Core Web Vitals (CrUX) probe — ${report.meta.slug}`);
  lines.push('');
  lines.push('> **Field data source:** Google CrUX real-user p75 via the PageSpeed Insights API.');
  lines.push('> **Lab fallback** (when present) comes from the Lighthouse run embedded in the PSI response');
  lines.push('> and is explicitly lab, not field.');
  lines.push('');
  lines.push(`- **URL:** ${report.meta.url}`);
  lines.push(`- **Strategy:** ${report.meta.strategy}`);
  lines.push(`- **Timestamp:** ${report.meta.timestamp}`);
  lines.push(`- **API key supplied:** ${report.meta.keySupplied ? 'yes' : 'no'}`);
  lines.push(`- **API HTTP status:** ${report.api.httpStatus === null ? 'not called' : report.api.httpStatus}`);
  lines.push('');
  lines.push('## Field (CrUX p75, real users)');
  lines.push('');
  if (report.field.available) {
    const m = report.field.metrics;
    lines.push(`Overall category: **${categoryWord(report.field.overallCategory)}**${report.field.id ? ` · dataset: \`${report.field.id}\`` : ''}`);
    lines.push('');
    lines.push('| Metric | p75 | Rating (p75) | Distributions (good / needs improvement / poor) |');
    lines.push('| --- | ---: | --- | --- |');
    const dist = (dists) => {
      if (!dists || !dists.length) return 'n/a';
      return dists.map((d) => `${Math.round((d.proportion || 0) * 100)}%`).join(' / ');
    };
    if (m.lcp) lines.push(`| LCP | ${fmtNum(m.lcp.p75Ms)} ms | ${categoryWord(m.lcp.category)} | ${dist(m.lcp.distributions)} |`);
    if (m.cls) {
      lines.push(`| CLS | ${fmtNum(m.cls.p75, 3)} | ${categoryWord(m.cls.category)} | ${dist(m.cls.distributions)} |`);
      if (m.cls.normalizedFromX100) lines.push(`| _CLS raw PSI percentile_ | _${m.cls.rawPercentile} (x100 scale, normalized to ${m.cls.p75})_ | | |`);
    }
    if (m.inp) lines.push(`| ${m.inp.legacyFid ? 'FID (legacy fallback)' : 'INP'} | ${fmtNum(m.inp.p75Ms)} ms | ${categoryWord(m.inp.category)} | ${dist(m.inp.distributions)} |`);
    if (m.fcp) lines.push(`| FCP (optional) | ${fmtNum(m.fcp.p75Ms)} ms | ${categoryWord(m.fcp.category)} | ${dist(m.fcp.distributions)} |`);
    if (m.ttfb) lines.push(`| TTFB (optional) | ${fmtNum(m.ttfb.p75Ms)} ms | ${categoryWord(m.ttfb.category)} | ${dist(m.ttfb.distributions)} |`);
    lines.push('');
    lines.push('Field p75 is real-user data aggregated by CrUX; thresholds follow CWV ratings (LCP ≤2.5s good, ≤4s needs improvement; CLS ≤0.1 good, ≤0.25 needs improvement; INP ≤200ms good, ≤500ms needs improvement).');
  } else {
    lines.push(`**FIELD UNAVAILABLE** — reason: \`${report.field.reason}\``);
    lines.push('');
    lines.push(report.field.message || 'No field data was returned.');
    lines.push('');
    lines.push('Field CrUX data requires a publicly deployed URL with real-user traffic. Missing field data is not a site defect, and no field numbers are fabricated here.');
  }
  if (report.api.errorMessage) {
    lines.push('');
    lines.push(`API message: \`${String(report.api.errorMessage).replace(/`/g, "'")}\``);
  }
  lines.push('');
  if (report.originField) {
    lines.push('## Origin-level field data (CrUX origin)');
    lines.push('');
    const om = report.originField.metrics;
    const parts = [];
    if (om.lcp) parts.push(`LCP ${fmtNum(om.lcp.p75Ms)} ms (${categoryWord(om.lcp.category)})`);
    if (om.cls) parts.push(`CLS ${fmtNum(om.cls.p75, 3)} (${categoryWord(om.cls.category)})`);
    if (om.inp) parts.push(`INP ${fmtNum(om.inp.p75Ms)} ms (${categoryWord(om.inp.category)})`);
    lines.push(`- ${report.originField.id || 'origin'} — overall ${categoryWord(report.originField.overallCategory)}: ${parts.join(' · ') || 'n/a'}`);
    lines.push('');
  }
  lines.push('## Lab fallback (Lighthouse via PSI — LAB, not field)');
  lines.push('');
  if (report.lab) {
    const l = report.lab;
    lines.push('| Lab metric | Value |');
    lines.push('| --- | ---: |');
    lines.push(`| Performance score | ${l.performanceScore === null ? 'n/a' : l.performanceScore} |`);
    lines.push(`| LCP (lab) | ${fmtNum(l.lcpMs)} ms |`);
    lines.push(`| CLS (lab) | ${fmtNum(l.cls, 3)} |`);
    lines.push(`| TBT (lab) | ${fmtNum(l.tbtMs)} ms |`);
    lines.push(`| Speed Index (lab) | ${fmtNum(l.speedIndexMs)} ms |`);
    lines.push(`| FCP (lab) | ${fmtNum(l.fcpMs)} ms |`);
    if (l.mainThreadWorkMs !== null) lines.push(`| Main-thread work (lab) | ${fmtNum(l.mainThreadWorkMs)} ms |`);
    if (l.totalByteWeight !== null) lines.push(`| Total byte weight (lab) | ${fmtNum((l.totalByteWeight || 0) / 1024, 1)} KB |`);
    lines.push('');
    lines.push(`Lighthouse ${l.lighthouseVersion || '?'} fetchTime ${l.fetchTime || 'n/a'}; final URL ${l.finalUrl || 'n/a'}. These lab numbers are not CrUX field data.`);
  } else {
    lines.push('No Lighthouse lab fallback was returned by the API.');
  }
  lines.push('');
  lines.push('## Limits');
  lines.push('');
  lines.push('- Field data is only available for publicly reachable URLs with enough real-user traffic for CrUX; local URLs cannot produce it.');
  lines.push('- PSI field data covers the requested URL/origin dataset and may lag up to ~28 days.');
  lines.push('- INP requires the newer CrUX dataset; older responses may only include legacy FID (`FIRST_INPUT_DELAY_MS`).');
  lines.push('- An API error / quota limit / missing dataset is reported as field unavailable, not as a site defect.');
  lines.push('');
  return lines.join('\n');
}

function printSummary(report) {
  const out = [];
  out.push(`${TOOL} — ${report.meta.slug} (${report.meta.url})`);
  if (report.field.available) {
    out.push(`  FIELD (CrUX p75, real-user, strategy=${report.meta.strategy}): ${fieldStatusLine(report)}`);
  } else {
    out.push(`  FIELD UNAVAILABLE — ${report.field.reason}`);
    out.push(`  ${report.field.message}`);
  }
  if (report.lab) {
    const l = report.lab;
    out.push(
      `  LAB fallback (Lighthouse via PSI, NOT field): score ${l.performanceScore ?? 'n/a'}, LCP ${fmtNum(l.lcpMs)} ms, CLS ${fmtNum(l.cls, 3)}, ` +
      `TBT ${fmtNum(l.tbtMs)} ms, SI ${fmtNum(l.speedIndexMs)} ms`
    );
  }
  process.stdout.write(out.join('\n') + '\n');
}

/* ----------------------------------------------------------------------------
 * Main
 * ------------------------------------------------------------------------- */

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { process.stdout.write(HELP); return 0; }
  if (opts.version) { process.stdout.write(`${TOOL} ${VERSION}\n`); return 0; }
  if (!opts.url) fatal('Missing required --url <url> (try --help)\nHINT: pass a public http(s) URL, e.g. --url https://example.com/ (local URLs can be probed with --force or cwv_lab_probe.js).');
  let parsed;
  try { parsed = new URL(opts.url); } catch { fatal(`Invalid --url "${opts.url}"\nHINT: pass a valid URL such as --url https://example.com/.`); }
  if (!['http:', 'https:'].includes(parsed.protocol)) fatal(`--url must be http:// or https://, got "${parsed.protocol}"\nHINT: pass a public http:// or https:// URL, e.g. --url https://example.com/.`);
  opts.parsed = parsed;
  opts.slug = slugFromUrl(opts.url);
  if (opts.fixture) {
    try {
      opts.fixtureData = JSON.parse(fs.readFileSync(opts.fixture, 'utf8'));
    } catch (err) {
      fatal(`Cannot read/parse --fixture "${opts.fixture}": ${err.message}\nHINT: check the --fixture path exists and contains a saved PageSpeed Insights JSON response.`);
    }
  }

  const report = await probe(opts);

  if (opts.out) {
    try {
      fs.mkdirSync(opts.out, { recursive: true });
      fs.writeFileSync(path.join(opts.out, 'psi-field-report.json'), JSON.stringify(report, null, 2) + '\n');
      fs.writeFileSync(path.join(opts.out, 'psi-field-report.md'), buildFieldMarkdown(report) + '\n');
    } catch (err) {
      fatal(`Cannot write output to ${opts.out}: ${err.message}\nHINT: check --out points to a writable path whose parent directories can be created and has free space.`);
    }
  }

  printSummary(report);
  if (opts.out) process.stdout.write(`  outputs: ${path.join(opts.out, 'psi-field-report.json')} · ${path.join(opts.out, 'psi-field-report.md')}\n`);
  if (opts.json) process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  return report.field.available ? 0 : 1;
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
        process.stderr.write('HINT: run `node psi_field_probe.js --help` for supported options, check --url is a public URL, and pass --key <PSI_API_KEY> if quota-limited.\n');
      }
    }
    process.exitCode = 2;
  });
