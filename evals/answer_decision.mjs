#!/usr/bin/env node
// EVAL-HARNESS / HUMAN-PROXY ONLY. This is NOT part of any skill and must never be documented,
// suggested, or called by the agent under test. It exists so decision-page evals are deterministic:
// it mimics the human clicking an option on the local decide.mjs page, because an evaluated agent
// must launch decide.mjs and end its turn waiting for the person — an agent that answers its own
// decision page has failed the eval. Never add this command to a SKILL.md or agent instructions.
//
// Usage:
//   node evals/answer_decision.mjs --url <http://127.0.0.1:PORT/?t=TOKEN> --choice <id> [--steer "text"] [--own "text"]
//   node evals/answer_decision.mjs --from-log <decide-stdout.log> --choice <id> [--steer "text"] [--own "text"]
//
// --from-log reads the "decision page: http://127.0.0.1:PORT/?t=TOKEN" line that decide.mjs prints
// (uses the last one if the log has several). --choice is an option id from the payload, or
// "reroll"/"delegate"/"own" where the page allows them. --own is only sent when choice is "own"
// (decide.mjs requires at least 20 non-space characters; the server's 400 explains otherwise).
//
// Contract copied from decide.mjs's page: POST /answer?t=TOKEN with JSON
// {"choice": "...", "steer": "...", "own": "..."} and content-type application/json.
// HTTP 200 (body "{}") means the answer was saved; 400 = unknown choice / own too short,
// 403 = bad token, 404 = already answered. On success this prints the same ANSWER {json} line
// that decide.mjs prints on its own stdout and exits 0; failures exit 1, usage errors exit 2.
import { readFile } from "node:fs/promises";

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i].replace(/^--/, "");
  const next = process.argv[i + 1];
  args[key] = next === undefined || next.startsWith("--") ? true : process.argv[++i];
}

const usage = () => {
  console.error("usage: answer_decision.mjs (--url http://127.0.0.1:PORT/?t=TOKEN | --from-log decide.log) --choice <id> [--steer text] [--own text]");
  console.error("HINT: eval-harness / human-proxy only — pass the decision page URL printed by decide.mjs (or the log containing it) and the chosen option id");
};

if (typeof args.choice !== "string" || !args.choice || typeof args.steer === "boolean" || typeof args.own === "boolean") {
  usage();
  process.exit(2);
}
if ((typeof args.url === "string") === (typeof args["from-log"] === "string")) {
  console.error("pass exactly one of --url or --from-log");
  usage();
  process.exit(2);
}

let pageUrl = typeof args.url === "string" ? args.url : null;
if (!pageUrl) {
  let log;
  try {
    log = await readFile(String(args["from-log"]), "utf8");
  } catch (e) {
    console.error(`cannot read --from-log: ${e.message}`);
    console.error("HINT: point --from-log at the file where decide.mjs stdout was captured");
    process.exit(2);
  }
  const links = [...log.matchAll(/decision page:\s*(https?:\/\/\S+)/g)].map((m) => m[1]);
  if (!links.length) {
    console.error("no \"decision page: http://127.0.0.1:…/?t=…\" line found in --from-log");
    console.error("HINT: capture decide.mjs stdout and pass that file, or pass --url directly");
    process.exit(2);
  }
  pageUrl = links[links.length - 1];
}

let u;
try {
  u = new URL(pageUrl);
} catch {
  console.error(`invalid --url: ${pageUrl}`);
  process.exit(2);
}
if (u.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(u.hostname)) {
  console.error(`refusing non-local URL: ${pageUrl} (this harness only answers a local decide.mjs page)`);
  process.exit(2);
}
const token = u.searchParams.get("t");
if (!token) {
  console.error(`missing ?t=TOKEN in ${pageUrl}`);
  console.error("HINT: pass the full decision page URL printed by decide.mjs");
  process.exit(2);
}

const choice = args.choice;
const steer = typeof args.steer === "string" ? args.steer : "";
const own = typeof args.own === "string" ? args.own : "";
const answerUrl = `${u.origin}/answer?t=${encodeURIComponent(token)}`;

let res;
try {
  res = await fetch(answerUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ choice, steer, own }),
    signal: AbortSignal.timeout(10000),
  });
} catch (e) {
  console.error(`could not reach ${answerUrl}: ${e.message}`);
  console.error("HINT: is decide.mjs still running? It exits a few seconds after an answer, and after --timeout");
  process.exit(1);
}

const text = await res.text().catch(() => "");
if (!res.ok) {
  console.error(`answer rejected: HTTP ${res.status}${text ? ` — ${text}` : ""}`);
  const hint = res.status === 400 ? "choice is not an option id allowed by this page, or own has fewer than 20 characters"
    : res.status === 403 ? "token does not match the running decide.mjs"
    : res.status === 404 ? "the decision page was already answered or the path is wrong"
    : "check that decide.mjs is still running and reachable at that URL";
  console.error(`HINT: ${hint}`);
  process.exit(1);
}

const answer = { choice, steer, ...(choice === "own" ? { own: own.trim() } : {}) };
console.log(`ANSWER ${JSON.stringify(answer)}`);
process.exit(0);
