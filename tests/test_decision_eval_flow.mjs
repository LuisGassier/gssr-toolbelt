// End-to-end tests for evals/run_decision_eval.mjs (eval-harness / human-proxy only).
// Proves the deterministic answered path (runner waits for the decide.mjs URL in the captured
// log, answers through the local page endpoint, and decide.mjs saves the decision) and the
// unanswered path (eval 14: decide.mjs reaches --timeout, exits 3 "STILL WAITING", and writes
// no decision JSON).
import { spawn } from "node:child_process";
import { appendFileSync, existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { assert, DECIDE, main, ROOT, runNode, withTemp } from "./lib.mjs";

const RUNNER = "evals/run_decision_eval.mjs";
const PALETTE = ["#1b1a17", { hex: "#e8c26a", role: "accent" }, "#f3f1ec"];
const TYPE = "Display serif + a mono for labels";

function directionPayload() {
  return {
    title: "Elige una dirección",
    lang: "es",
    options: [
      {
        id: "a",
        label: "Patio de secado",
        thesis: "Una frase llana.",
        mechanism: "el café se ordena por tueste",
        palette: PALETTE,
        type: TYPE,
      },
      {
        id: "b",
        label: "Mesa de taller",
        thesis: "Otra frase llana.",
        mechanism: "the queue becomes a bench you rearrange by hand",
        palette: PALETTE,
        type: TYPE,
      },
      {
        id: "c",
        label: "Cuaderno de campo",
        thesis: "Una tercera frase llana.",
        mechanism: "las tarjetas se apilan y se abren al tocarlas",
        palette: PALETTE,
        type: TYPE,
      },
    ],
  };
}

async function startDecide(dir, { kind, payload, out, timeout = "20", log = null }) {
  const payloadFile = join(dir, `payload-${kind}.json`);
  await writeFile(payloadFile, JSON.stringify(payload));
  const child = spawn(
    process.execPath,
    [join(ROOT, DECIDE), "--kind", kind, "--payload", payloadFile, "--no-open", "--timeout", timeout, "--out", out],
    { cwd: dir, stdio: ["ignore", "pipe", "pipe"] },
  );
  let stdout = "";
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  child.stdout.on("data", (chunk) => {
    stdout += chunk;
    if (log) appendFileSync(log, chunk);
  });
  const exitP = new Promise((resolve) => child.once("exit", (code, signal) => resolve({ code, signal })));
  return { child, exitP, get stdout() { return stdout; }, get stderr() { return stderr; } };
}

async function waitExit(exitP, ms = 6000) {
  return Promise.race([
    exitP,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`decide.mjs did not exit within ${ms}ms`)), ms)),
  ]);
}

function runNodeAsync(args, { timeout = 20000, cwd = ROOT } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`node ${args.join(" ")} timed out after ${timeout}ms; stdout=${stdout} stderr=${stderr}`));
    }, timeout);
    child.once("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.once("close", (code, signal) => {
      clearTimeout(timer);
      resolve({ status: code, signal, stdout, stderr });
    });
  });
}

await withTemp("decision-eval-flow-", async (dir) => {
  await main("answered path: runner waits for decide.log URL, answers, and decide saves JSON", async () => {
    const log = join(dir, ".awwwards", "decide.log");
    const out = join(dir, ".awwwards", "decision-direction.json");
    await mkdir(dirname(log), { recursive: true });
    const d = await startDecide(dir, { kind: "direction", payload: directionPayload(), out, log, timeout: "20" });
    try {
      const r = await runNodeAsync([RUNNER, "--log", log, "--choice", "a", "--timeout", "15"], { timeout: 15000 });
      assert(r.status === 0, `runner failed: status=${r.status} stdout=${r.stdout} stderr=${r.stderr}`);
      assert(r.stdout.includes('ANSWER {"choice":"a","steer":""}'), `unexpected ANSWER line: ${r.stdout}`);

      const { code } = await waitExit(d.exitP);
      assert(code === 0, `decide.mjs expected exit 0, got ${code}; stdout=${d.stdout} stderr=${d.stderr}`);

      const saved = JSON.parse(await readFile(out, "utf8"));
      assert(saved.by === "page" && saved.kind === "direction", `saved metadata wrong: ${JSON.stringify({ by: saved.by, kind: saved.kind })}`);
      assert(saved.choice === "a", `saved choice wrong: ${saved.choice}`);
      assert(saved.steer === "", `saved steer wrong: ${saved.steer}`);
      assert(!("own" in saved), "own must be absent unless choice is own");
      assert(/^[0-9a-f]{64}$/.test(saved.payload_sha256), "payload_sha256 missing");
      assert(Array.isArray(saved.options) && saved.options.length === 3, `saved options wrong: ${JSON.stringify(saved.options)}`);
      assert(saved.options.map((o) => o.id).join(",") === "a,b,c", `saved option ids wrong: ${saved.options.map((o) => o.id)}`);
      assert(saved.options.every((o) => o.label && o.thesis && o.mechanism), "saved options missing fields");

      const logText = await readFile(log, "utf8");
      assert(/decision page: http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]+/.test(logText), `log missing decision URL: ${logText}`);
      assert(logText.includes('ANSWER {"choice":"a","steer":""}'), `log missing ANSWER line: ${logText}`);
    } finally {
      if (d.child.exitCode === null) d.child.kill("SIGKILL");
    }
  });

  await main("runner rejects usage errors with exit 2 and times out missing logs with a HINT", async () => {
    const log = join(dir, "runner-usage.log");
    let r = runNode([RUNNER, "--log", log], { timeout: 5000 });
    assert(r.status === 2, `missing --choice should exit 2, got ${r.status}; stderr=${r.stderr}`);
    assert(r.stderr.includes("HINT:"), `missing --choice should print HINT; stderr=${r.stderr}`);

    r = runNode([RUNNER, "--log", log, "--dir", dir, "--choice", "a"], { timeout: 5000 });
    assert(r.status === 2, `--log with --dir should exit 2, got ${r.status}; stderr=${r.stderr}`);

    r = runNode([RUNNER, "--log", log, "--choice", "a", "--timeout", "0"], { timeout: 5000 });
    assert(r.status === 2, `invalid --timeout should exit 2, got ${r.status}; stderr=${r.stderr}`);

    r = runNode([RUNNER, "--unknown", "x", "--choice", "a"], { timeout: 5000 });
    assert(r.status === 2, `unknown option should exit 2, got ${r.status}; stderr=${r.stderr}`);

    r = runNode([RUNNER, "--log", join(dir, "missing.log"), "--choice", "a", "--timeout", "0.3"], { timeout: 5000 });
    assert(r.status === 1, `missing log should time out with exit 1, got ${r.status}; stderr=${r.stderr}`);
    assert(r.stderr.includes("timed out after") && r.stderr.includes("HINT:"), `missing log timeout should explain itself and print HINT; stderr=${r.stderr}`);
  });

  await main("eval 14 unanswered path: decide.mjs exits 3 STILL WAITING and writes no decision file", async () => {
    const out = join(dir, "decision-unanswered.json");
    const d = await startDecide(dir, { kind: "direction", payload: directionPayload(), out, timeout: "0.5" });
    try {
      const { code } = await waitExit(d.exitP, 5000);
      assert(code === 3, `expected decide.mjs exit 3, got ${code}; stdout=${d.stdout} stderr=${d.stderr}`);
      assert(d.stdout.includes("STILL WAITING"), `missing STILL WAITING message; stdout=${d.stdout}`);
      assert(/decision page: http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]+/.test(d.stdout), `missing decision page URL; stdout=${d.stdout}`);
      assert(!d.stdout.includes("ANSWER "), `unanswered decide.mjs must not print ANSWER; stdout=${d.stdout}`);
      assert(!existsSync(out), `unanswered decide.mjs must not create ${out}`);
    } finally {
      if (d.child.exitCode === null) d.child.kill("SIGKILL");
    }
  });
});
