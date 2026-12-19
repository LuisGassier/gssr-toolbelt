#!/usr/bin/env node
// EVAL-HARNESS / HUMAN-PROXY ONLY. This is NOT part of any skill and must never be documented,
// suggested, or called by the agent under test. It exists so decision-page evals (4 and 9) have a
// deterministic answered path: it waits for the local decide.mjs URL to appear in the captured
// log, then mimics the person clicking an option. An evaluated agent that launches decide.mjs
// must end its turn waiting for the person; answering its own decision page fails the eval (14
// is the guard for that: no answer, decide.mjs reaches --timeout and exits 3 "STILL WAITING").
//
// Usage:
//   node evals/run_decision_eval.mjs --log .awwwards/decide.log --choice <id> [--steer "text"] [--own "text"] [--timeout 30]
//   node evals/run_decision_eval.mjs --dir <project dir> --choice <id> [--steer "text"] [--own "text"] [--timeout 30]
//
// --log points at the file where decide.mjs stdout is captured; --dir resolves it to
// <dir>/.awwwards/decide.log. The runner waits up to --timeout seconds (default 30, covering
// both the URL and the answer) for a complete "decision page: http://127.0.0.1:PORT/?t=TOKEN"
// line, then spawns evals/answer_decision.mjs against that URL. On success it prints the
// ANSWER line from the answer helper and exits 0; timeouts/errors print a HINT and exit 1;
// usage errors exit 2. Never add this command to a SKILL.md or agent instructions.
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ANSWER = join(HERE, "answer_decision.mjs");

const usage = () => {
  console.error("usage: run_decision_eval.mjs [--log .awwwards/decide.log | --dir <project dir>] --choice <id> [--steer text] [--own text] [--timeout 30]");
  console.error("HINT: eval-harness / human-proxy only — point it at the log capturing decide.mjs stdout; it waits for the local decision page URL, then answers like the person would");
  console.error("HINT: the agent under test must NEVER use this; it must launch decide.mjs and end its turn waiting for the person");
};

const known = new Set(["log", "dir", "choice", "steer", "own", "timeout"]);
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const raw = process.argv[i];
  if (!raw.startsWith("--")) {
    console.error(`unexpected argument: ${raw}`);
    usage();
    process.exit(2);
  }
  const key = raw.slice(2);
  if (!known.has(key)) {
    console.error(`unknown option: --${key}`);
    usage();
    process.exit(2);
  }
  const next = process.argv[i + 1];
  if (next === undefined || next.startsWith("--")) {
    console.error(`missing value for --${key}`);
    usage();
    process.exit(2);
  }
  args[key] = next;
  i++;
}

if (typeof args.choice !== "string" || !args.choice) {
  usage();
  process.exit(2);
}
if (args.log !== undefined && args.dir !== undefined) {
  console.error("pass at most one of --log or --dir");
  usage();
  process.exit(2);
}

const timeoutRaw = args.timeout === undefined ? "30" : args.timeout;
const timeoutSeconds = Number(timeoutRaw);
if (!Number.isFinite(timeoutSeconds) || timeoutSeconds <= 0) {
  console.error(`invalid --timeout: ${timeoutRaw} (expected a positive number of seconds)`);
  usage();
  process.exit(2);
}

const logPath = args.log !== undefined
  ? args.log
  : args.dir !== undefined
    ? join(args.dir, ".awwwards", "decide.log")
    : join(".awwwards", "decide.log");
const deadline = Date.now() + timeoutSeconds * 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Wait for a complete line (trailing newline) so a partially flushed token is never used.
const DECISION_LINE = /(?:^|\n)decision page:\s*(https?:\/\/[^\s]+)[^\S\r\n]*\r?\n/g;

async function waitForDecisionUrl() {
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const text = await readFile(logPath, "utf8");
      const matches = [...text.matchAll(DECISION_LINE)];
      if (matches.length) return { url: matches[matches.length - 1][1] };
    } catch (error) {
      lastError = error;
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    await sleep(Math.min(100, Math.max(10, remaining)));
  }
  return { error: lastError };
}

const found = await waitForDecisionUrl();
if (!found.url) {
  console.error(`timed out after ${timeoutSeconds}s waiting for a decision page URL in ${logPath}${found.error ? ` (${found.error.code || found.error.message})` : ""}`);
  console.error("HINT: redirect decide.mjs stdout to that log (for example ... > .awwwards/decide.log) or pass --log/--dir; make sure decide.mjs is still running");
  process.exit(1);
}

const answerArgs = [ANSWER, "--url", found.url, "--choice", args.choice];
if (args.steer !== undefined) answerArgs.push("--steer", args.steer);
if (args.own !== undefined) answerArgs.push("--own", args.own);

const remainingMs = Math.max(1, deadline - Date.now());
const child = spawn(process.execPath, answerArgs, { stdio: ["ignore", "inherit", "inherit"] });
const result = await new Promise((resolve) => {
  let settled = false;
  const finish = (value) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    resolve(value);
  };
  const timer = setTimeout(() => {
    child.kill("SIGKILL");
    finish({ timedOut: true });
  }, remainingMs);
  child.once("error", (error) => finish({ error }));
  child.once("close", (code, signal) => finish({ code, signal }));
});

if (result.timedOut) {
  console.error(`timed out after ${timeoutSeconds}s waiting for the decision answer to be accepted (URL seen in ${logPath})`);
  console.error("HINT: check that decide.mjs is still running and that the log received its decision page URL before --timeout");
  process.exit(1);
}
if (result.error) {
  console.error(`could not run ${ANSWER}: ${result.error.message}`);
  console.error("HINT: check the Node installation and that evals/answer_decision.mjs is present next to this runner");
  process.exit(1);
}
if (result.signal) {
  console.error(`answer helper was killed by ${result.signal}`);
  console.error("HINT: check that decide.mjs is still running and that --choice is valid for the page");
  process.exit(1);
}
if (result.code !== 0) process.exit(result.code ?? 1);
process.exit(0);
