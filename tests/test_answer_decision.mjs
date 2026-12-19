// Integration tests for evals/answer_decision.mjs (eval-harness / human-proxy only).
// Starts a real decide.mjs with --no-open, reads its local URL, answers through the helper
// and checks the saved decision-<kind>.json + process exit.
import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ANSWER, assert, DECIDE, main, ROOT, runNode, withTemp } from "./lib.mjs";

const PALETTE = ["#1b1a17", { hex: "#e8c26a", role: "accent" }, "#f3f1ec"];

function directionPayload() {
  return {
    title: "Elige una dirección",
    lang: "es",
    options: [
      { id: "a", label: "Patio de secado", thesis: "Una frase llana.", mechanism: "el café se ordena por tueste", palette: PALETTE, type: "Display serif + a mono for labels" },
      { id: "b", label: "Mesa de taller", thesis: "Otra frase llana.", mechanism: "the queue becomes a bench you rearrange by hand", palette: PALETTE, type: "Display serif + a mono for labels" },
    ],
  };
}

function compPayload() {
  return {
    title: "Elige un comp",
    lang: "en",
    options: [
      { id: "x", label: "Comp X", thesis: "First comp.", mechanism: "a stack of cards that unfolds" },
      { id: "y", label: "Comp Y", thesis: "Second comp.", mechanism: "the page turns like a pocket notebook" },
    ],
  };
}

async function startDecide(dir, kind, payload, outFile) {
  const payloadFile = join(dir, `payload-${kind}.json`);
  await writeFile(payloadFile, JSON.stringify(payload));
  const child = spawn(process.execPath, [join(ROOT, DECIDE), "--kind", kind, "--payload", payloadFile, "--no-open", "--timeout", "20", "--out", outFile], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stderr.on("data", (c) => (stderr += c));
  const exitP = new Promise((resolve) => child.once("exit", (code, signal) => resolve({ code, signal })));
  const linkP = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`decide.mjs did not print a decision URL; stdout=${stdout} stderr=${stderr}`)), 8000);
    child.stdout.on("data", (c) => {
      stdout += c;
      const m = stdout.match(/decision page: (http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    child.once("exit", (code) => {
      if (!/decision page:/.test(stdout)) {
        clearTimeout(timer);
        reject(new Error(`decide.mjs exited early (${code}); stdout=${stdout} stderr=${stderr}`));
      }
    });
  });
  return { child, linkP, exitP, get stdout() { return stdout; }, get stderr() { return stderr; } };
}

async function waitExit(exitP, ms = 6000) {
  return Promise.race([
    exitP,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`decide.mjs did not exit within ${ms}ms`)), ms)),
  ]);
}

await withTemp("answer-decision-", async (dir) => {
  await main("--from-log answers a direction choice and saves JSON", async () => {
    const out = join(dir, "decision-direction.json");
    const d = await startDecide(dir, "direction", directionPayload(), out);
    try {
      const link = await d.linkP;
      assert(/^http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]+$/.test(link), `unexpected decision URL: ${link}`);
      const log = join(dir, "decide.log");
      await writeFile(log, d.stdout);
      const r = runNode([ANSWER, "--from-log", log, "--choice", "a", "--steer", "hazlo más lento"], { timeout: 15000 });
      assert(r.status === 0, `answer helper failed: status=${r.status} stdout=${r.stdout} stderr=${r.stderr}`);
      assert(r.stdout.includes('ANSWER {"choice":"a","steer":"hazlo más lento"}'), `unexpected ANSWER line: ${r.stdout}`);
      const { code } = await waitExit(d.exitP);
      assert(code === 0, `decide.mjs expected exit 0, got ${code}; stdout=${d.stdout} stderr=${d.stderr}`);
      const saved = JSON.parse(await readFile(out, "utf8"));
      assert(saved.by === "page" && saved.kind === "direction", `saved metadata wrong: ${JSON.stringify({ by: saved.by, kind: saved.kind })}`);
      assert(saved.choice === "a", `saved choice wrong: ${saved.choice}`);
      assert(saved.steer === "hazlo más lento", `saved steer wrong: ${saved.steer}`);
      assert(!("own" in saved), "own must be absent unless choice is own");
      assert(/^[0-9a-f]{64}$/.test(saved.payload_sha256), "payload_sha256 missing");
      assert(Array.isArray(saved.options) && saved.options.length === 2, "saved options missing");
      assert(d.stdout.includes('ANSWER {"choice":"a","steer":"hazlo más lento"}'), `decide.mjs did not log ANSWER: ${d.stdout}`);
    } finally {
      if (d.child.exitCode === null) d.child.kill("SIGKILL");
    }
  });

  await main("--url answers a comp choice", async () => {
    const out = join(dir, "decision-comp.json");
    const d = await startDecide(dir, "comp", compPayload(), out);
    try {
      const link = await d.linkP;
      const r = runNode([ANSWER, "--url", link, "--choice", "y"], { timeout: 15000 });
      assert(r.status === 0, `answer helper failed: status=${r.status} stdout=${r.stdout} stderr=${r.stderr}`);
      assert(r.stdout.includes('ANSWER {"choice":"y","steer":""}'), `unexpected ANSWER line: ${r.stdout}`);
      const { code } = await waitExit(d.exitP);
      assert(code === 0, `decide.mjs expected exit 0, got ${code}`);
      const saved = JSON.parse(await readFile(out, "utf8"));
      assert(saved.kind === "comp" && saved.choice === "y" && saved.steer === "", `saved answer wrong: ${JSON.stringify({ kind: saved.kind, choice: saved.choice, steer: saved.steer })}`);
    } finally {
      if (d.child.exitCode === null) d.child.kill("SIGKILL");
    }
  });

  await main("rejects usage errors and non-local URLs", async () => {
    let r = runNode([ANSWER, "--url", "http://127.0.0.1:9/?t=abc"], { timeout: 5000 });
    assert(r.status === 2, `missing --choice should exit 2, got ${r.status}`);
    r = runNode([ANSWER, "--url", "http://127.0.0.1:9/?t=abc", "--from-log", join(dir, "nope.log"), "--choice", "a"], { timeout: 5000 });
    assert(r.status === 2, `both --url and --from-log should exit 2, got ${r.status}`);
    r = runNode([ANSWER, "--url", "https://example.com/?t=abc", "--choice", "a"], { timeout: 5000 });
    assert(r.status === 2, `non-local URL should exit 2, got ${r.status}`);
    assert(r.stderr.includes("refusing non-local URL"), `expected refusal message, got ${r.stderr}`);
    r = runNode([ANSWER, "--from-log", join(dir, "missing.log"), "--choice", "a"], { timeout: 5000 });
    assert(r.status === 2, `missing --from-log should exit 2, got ${r.status}`);
  });
});
