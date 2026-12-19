// Shared helpers for the dependency-free Node tests under tests/.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DECIDE = "skills/awwwards-taste/scripts/decide.mjs";
export const TEARDOWN = "skills/awwwards-taste/scripts/teardown.mjs";
export const ANSWER = "evals/answer_decision.mjs";

const PREFERRED_TMP = "/private/var/folders/5t/c3g1rhkd63s9s2pgbg1nhj5w0000gn/T/opencode";

export function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((p) => p && existsSync(p)) || null;
}

export function skip(message) {
  console.log(`SKIP: ${message}`);
  process.exit(0);
}

export async function withTemp(prefix, fn) {
  const base = existsSync(PREFERRED_TMP) ? PREFERRED_TMP : tmpdir();
  mkdirSync(base, { recursive: true });
  const dir = await mkdtemp(join(base, prefix));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export function runNode(args, opts = {}) {
  const r = spawnSync(process.execPath, args, {
    cwd: ROOT,
    encoding: "utf8",
    timeout: opts.timeout ?? 120000,
    ...opts,
  });
  if (r.error) throw r.error;
  return { status: r.status, signal: r.signal, stdout: r.stdout || "", stderr: r.stderr || "" };
}

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export async function main(name, fn) {
  try {
    await fn();
    console.log(`${name}: ok`);
  } catch (err) {
    console.error(`${name}: FAIL`);
    console.error(String(err && err.stack ? err.stack : err));
    process.exitCode = 1;
  }
}
