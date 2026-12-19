#!/usr/bin/env node
// Decision page: the user chooses between directions (or comps) by looking, not by reading a chat.
// No dependencies, Node 22+. The model writes a small JSON payload; this serves it as cards on
// 127.0.0.1, waits for the click, and writes the answer to .awwwards/decision-<kind>.json,
// which `gate.py direction --from-page` / `gate.py approve --from-page` then read.
//
//   node decide.mjs --kind direction --payload .awwwards/direction.json
//   node decide.mjs --kind comp      --payload .awwwards/comps-payload.json
//
// Payload:
//   { "title": "Elige una dirección para Altura Nueve", "lead": "optional line", "lang": "es",
//     "options": [{ "id": "a", "label": "Patio de secado", "thesis": "one plain sentence",
//        "mechanism": "what the interface does differently", "first_viewport": "…", "journey": "…",
//        "material": "how it gets made", "from": "studied-site.com", "card": "site-slosh", "risk": "…",
//        "axes": { "style": "…", "realism": "…", "layout": "…", "motion": "…" },
//        "palette": ["#1b1a17", {"hex":"#e8c26a","role":"accent"}, "#f3f1ec"], "type": "Display serif + a mono for labels",
//        "image": "comps/a.png", "recommended": true }] }
// `image` is a path inside the current folder (png/jpg/webp/svg). `axes` are recorded with the pick.
// Directions need a `palette` (3 to 5 colours, each "#hex" or {hex, role}) and a `type` line: a world without colour
// is not a direction. The page also lets the person write their own direction ("own"); gate.py records it as theirs.
// Exit 0 answered · 3 still waiting (run it again) · 2 usage. The answer is also printed as ANSWER {json}.
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, extname, dirname, sep } from "node:path";
import { spawn } from "node:child_process";

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i].replace(/^--/, "");
  const next = process.argv[i + 1];
  args[key] = next === undefined || next.startsWith("--") ? true : process.argv[++i];
}
const kind = args.kind;
if (!["direction", "comp"].includes(kind) || typeof args.payload !== "string") {
  console.error("usage: decide.mjs --kind direction|comp --payload file.json [--out file] [--timeout 540] [--no-open]");
  process.exit(2);
}
let payload;
try { payload = JSON.parse(await readFile(args.payload, "utf8")); } catch (e) { console.error(`payload unreadable: ${e.message}`); process.exit(2); }
const options = payload.options;
if (!Array.isArray(options) || options.length < 2 || options.some((o) => !o.id || !o.label || !o.thesis)) {
  console.error("payload.options: at least 2 options, each with id, label and thesis");
  process.exit(2);
}
if (new Set(options.map((o) => o.id)).size !== options.length) { console.error("option ids must be unique"); process.exit(2); }
const HEX = /^#[0-9a-f]{3,8}$/i;
const swatch = (c) => (typeof c === "string" ? { hex: c } : c);
if (kind === "direction") {
  for (const o of options) {
    const pal = Array.isArray(o.palette) ? o.palette.map(swatch) : [];
    if (pal.length < 3 || pal.length > 5 || pal.some((c) => !c || !HEX.test(String(c.hex ?? "")))) {
      console.error(`option "${o.id}": a direction needs a palette of 3 to 5 colours, each "#hex" or {"hex":"#…","role":"…"} (a world with no colour is not a direction yet)`);
      process.exit(2);
    }
    if (!String(o.type ?? "").trim()) { console.error(`option "${o.id}": add a "type" line (the display and text faces, in words)`); process.exit(2); }
  }
}
const root = resolve(".");
const out = typeof args.out === "string" ? args.out : `.awwwards/decision-${kind}.json`;
const token = randomBytes(12).toString("hex");
const sha = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
const IMAGES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".gif": "image/gif", ".avif": "image/avif" };
const es = (payload.lang ?? "es") !== "en";
const T = es
  ? { pick: "Elegir esta", delegate: "Decide tú", reroll: "Ninguna: muéstrame otras", steer: "¿Algo que cambiar? (opcional)", recommended: "Recomendada",
      mechanism: "Qué hace distinto", card: "Mecánica de la biblioteca", first_viewport: "Primera pantalla", journey: "Al recorrerla", material: "Cómo se produce", from: "Crece de", risk: "Riesgo",
      style: "Estilo", realism: "Realismo", layout: "Layout", motion: "Movimiento", palette: "Paleta", type: "Tipografía",
      sketch: "Boceto de estructura para leer la composición, no el acabado: el diseño con acabado llega en los comps.",
      own_title: "O propón tu propia dirección", own_hint: "Describe el concepto, la filosofía o el mundo que quieres, con tus palabras. Puedes citar una referencia. Esto no se mezcla con las demás: se toma tal cual.",
      own_ph: "Ej.: una web como un cuaderno de campo: papel, tinta y notas al margen; lo más importante se subraya a mano…", own_ok: "Usar mi dirección", done: "Listo. Vuelve a la terminal: la elección ya quedó registrada.",
      note: "Esta página solo guarda tu elección en tu equipo; no envía nada a internet.", approve: "Aprobar este comp", comps: "Comp" }
  : { pick: "Choose this one", delegate: "You decide", reroll: "None of these: show me others", steer: "Anything to change? (optional)", recommended: "Recommended",
      mechanism: "What it does differently", card: "Library card", first_viewport: "First screen", journey: "As you go through it", material: "How it gets made", from: "Grows from", risk: "Risk",
      style: "Style", realism: "Realism", layout: "Layout", motion: "Motion", palette: "Palette", type: "Type",
      sketch: "A structure sketch to read the composition, not the finish: the finished design arrives in the comps.",
      own_title: "Or propose your own direction", own_hint: "Describe the concept, philosophy or world you want, in your own words. You can cite a reference. It is not blended with the others: it is taken as written.",
      own_ph: "E.g. a site like a field notebook: paper, ink and margin notes; the important line is underlined by hand…", own_ok: "Use my direction", done: "Done. Go back to the terminal: your choice is recorded.",
      note: "This page only saves your choice on your machine; nothing is sent to the internet.", approve: "Approve this comp", comps: "Comp" };

const PAGE = `<!doctype html><html lang="${es ? "es" : "en"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${(payload.title ?? "Decision").replace(/[<&]/g, "")}</title>
<style>
:root{color-scheme:dark;--bg:#0f0f10;--card:#18181a;--line:#2b2b2f;--ink:#f3f1ec;--soft:#a9a59c;--acc:#e8c26a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}
main{max-width:1280px;margin:0 auto;padding:40px 24px 120px}h1{font-size:clamp(26px,3.4vw,40px);line-height:1.1;margin:0 0 8px;letter-spacing:-.02em}
.lead{color:var(--soft);max-width:70ch;margin:0 0 32px}.grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(340px,1fr))}
label.card{display:flex;flex-direction:column;background:var(--card);border:2px solid var(--line);border-radius:14px;overflow:hidden;cursor:pointer;position:relative}
label.card:has(input:checked){border-color:var(--acc)}label.card:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:3px}
input[type=radio]{position:absolute;opacity:0}.shot{aspect-ratio:16/10;background:#222;width:100%;object-fit:cover;display:block}.noshot{aspect-ratio:16/10;display:grid;place-items:center;color:var(--soft);background:repeating-linear-gradient(135deg,#1d1d20 0 12px,#18181a 12px 24px)}
.body{padding:18px 18px 20px}.name{font-size:22px;font-weight:650;margin:0 0 4px}.rec{display:inline-block;font-size:12px;color:#111;background:var(--acc);border-radius:99px;padding:2px 10px;margin-left:8px;vertical-align:middle;font-weight:600}
.thesis{margin:0 0 14px;color:#e4e0d6}dl{margin:0;display:grid;gap:10px}dt{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--soft)}dd{margin:2px 0 0;font-size:14.5px}
.axes{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}.axes span{font-size:12.5px;border:1px solid var(--line);border-radius:8px;padding:3px 9px;color:var(--soft)}.axes b{color:var(--ink);font-weight:600}
form{margin-top:8px;display:grid;gap:28px}#actions{max-width:760px}textarea{width:100%;min-height:84px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:12px;font:inherit}
.row{display:flex;gap:12px;flex-wrap:wrap}button{font:inherit;font-weight:600;border-radius:10px;padding:12px 20px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button.main{background:var(--acc);color:#111;border-color:var(--acc)}button:disabled{opacity:.45;cursor:not-allowed}button:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.note{color:var(--soft);font-size:13px}#done{display:none;font-size:20px;padding:40px 0}
.sw{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.sw span{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--soft)}.sw i{width:26px;height:26px;border-radius:7px;border:1px solid #fff3;display:block}
.cap{margin:0;padding:6px 14px;font-size:12px;color:var(--soft);background:#141416;border-bottom:1px solid var(--line)}
#own-box{max-width:760px;display:grid;gap:10px;border-top:1px solid var(--line);padding-top:24px}#own-box h2{margin:0;font-size:20px}#own{min-height:120px}
dialog{border:0;background:transparent;max-width:96vw;max-height:96vh;padding:0}dialog::backdrop{background:#000c}dialog img{max-width:96vw;max-height:92vh;display:block;border-radius:8px}
</style><main><h1 id="t"></h1><p class="lead" id="lead"></p><form id="f"><div class="grid" id="grid" role="radiogroup"></div>
<div id="own-box" hidden><h2>${T.own_title}</h2><p class="note">${T.own_hint}</p><textarea id="own" maxlength="3000" placeholder="${T.own_ph.replace(/"/g, "&quot;")}"></textarea><div class="row"><button type="button" id="own-ok" disabled>${T.own_ok}</button></div></div>
<div id="actions" style="display:grid;gap:14px"><label for="steer" class="note">${T.steer}</label><textarea id="steer" maxlength="1200"></textarea>
<div class="row"><button class="main" id="ok" disabled type="submit"></button><button type="button" id="delegate"></button><button type="button" id="reroll"></button></div><p class="note">${T.note}</p></div></form>
<p id="done"></p><dialog id="zoom"><img alt=""></dialog></main>
<script>
const TOKEN=${JSON.stringify(token)}, KIND=${JSON.stringify(kind)}, T=${JSON.stringify(T)};
const $=(s)=>document.querySelector(s);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
fetch("/payload.json?t="+TOKEN).then(r=>r.json()).then((p)=>{
  $("#t").textContent=p.title||""; $("#lead").textContent=p.lead||"";
  document.title=p.title||document.title;
  p.options.forEach((o)=>{
    const card=el("label","card"); const radio=el("input"); radio.type="radio"; radio.name="choice"; radio.value=o.id; card.append(radio);
    if(o.image){const img=el("img","shot"); img.src="/f/"+encodeURI(o.image)+"?t="+TOKEN; img.alt=o.label; img.addEventListener("dblclick",(e)=>{e.preventDefault();$("#zoom img").src=img.src;$("#zoom").showModal()}); card.append(img); if(KIND==="direction") card.append(el("p","cap",T.sketch))}
    else card.append(el("div","noshot","—"));
    const body=el("div","body"); const name=el("h2","name",o.label); if(o.recommended){name.append(el("span","rec",T.recommended))}
    body.append(name, el("p","thesis",o.thesis));
    if(Array.isArray(o.palette)&&o.palette.length){const sw=el("div","sw"); sw.setAttribute("aria-label",T.palette);
      for(const c of o.palette){const col=typeof c==="string"?{hex:c}:c; if(!/^#[0-9a-f]{3,8}$/i.test(String(col.hex||""))) continue; const w=el("span"); const chip=el("i"); chip.style.background=col.hex; w.append(chip, document.createTextNode(col.hex+(col.role?" · "+col.role:""))); sw.append(w)}
      body.append(sw)}
    const dl=el("dl"); for(const k of ["mechanism","first_viewport","journey","type","material","from","card","risk"]){ if(!o[k]) continue; const d=el("div"); d.append(el("dt",null,T[k]), el("dd",null,o[k])); dl.append(d) }
    body.append(dl);
    if(o.axes){const ax=el("div","axes"); for(const k of ["style","realism","layout","motion"]){ if(!o.axes[k]) continue; const s=el("span"); s.append(el("b",null,T[k]+": "), document.createTextNode(o.axes[k])); ax.append(s)} body.append(ax)}
    card.append(body); $("#grid").append(card);
  });
  $("#ok").textContent = KIND==="comp" ? T.approve : T.pick;
  $("#delegate").textContent=T.delegate; $("#reroll").textContent=T.reroll;
  if(KIND==="comp") $("#delegate").remove(); else $("#own-box").hidden=false;
  $("#own").addEventListener("input",()=>{$("#own-ok").disabled=$("#own").value.trim().length<20});
  $("#own-ok").addEventListener("click",()=>send("own"));
  $("#grid").addEventListener("change",()=>{$("#ok").disabled=false});
  $("#zoom").addEventListener("click",()=>$("#zoom").close());
});
async function send(choice){
  const steer=$("#steer").value.trim(), own=choice==="own"?$("#own").value.trim():"";
  const r=await fetch("/answer?t="+TOKEN,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({choice,steer,own})});
  if(r.ok){$("#f").style.display="none";$("#done").style.display="block";$("#done").textContent=T.done}
}
$("#f").addEventListener("submit",(e)=>{e.preventDefault();const c=document.querySelector("input[name=choice]:checked");if(c)send(c.value)});
$("#delegate").addEventListener("click",()=>send("delegate")); $("#reroll").addEventListener("click",()=>send("reroll"));
</script></html>`;

let answered = false;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.searchParams.get("t") !== token) { res.writeHead(403).end("forbidden"); return; }
  if (req.method === "GET" && url.pathname === "/") { res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(PAGE); return; }
  if (req.method === "GET" && url.pathname === "/payload.json") { res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(payload)); return; }
  if (req.method === "GET" && url.pathname.startsWith("/f/")) {
    const file = resolve(root, decodeURIComponent(url.pathname.slice(3)));
    const type = IMAGES[extname(file).toLowerCase()];
    if (!type || !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    let body; try { body = await readFile(file); } catch { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": type }).end(body);
    return;
  }
  if (req.method === "POST" && url.pathname === "/answer" && !answered) {
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 20000) { res.writeHead(413).end(); return; } }
    let data;
    try { data = JSON.parse(body); } catch { res.writeHead(400).end(); return; }
    const valid = new Set([...options.map((o) => o.id), "reroll", ...(kind === "direction" ? ["delegate", "own"] : [])]);
    if (!valid.has(data.choice)) { res.writeHead(400).end("unknown choice"); return; }
    if (data.choice === "own" && String(data.own ?? "").trim().length < 20) { res.writeHead(400).end("write your own direction first"); return; }
    answered = true;
    const answer = {
      by: "page", kind, choice: data.choice, steer: String(data.steer ?? "").slice(0, 1200), ...(data.choice === "own" ? { own: String(data.own).trim().slice(0, 3000) } : {}), at: new Date().toISOString(), payload_sha256: sha,
      options: options.map(({ id, label, thesis, mechanism, from, axes, recommended, card }) => ({ id, label, thesis, mechanism, from, axes, recommended, card })),
    };
    await mkdir(dirname(resolve(out)), { recursive: true });
    await writeFile(out, JSON.stringify(answer, null, 2) + "\n");
    res.writeHead(200, { "content-type": "application/json" }).end("{}");
    console.log(`ANSWER ${JSON.stringify({ choice: answer.choice, steer: answer.steer, ...(answer.own ? { own: answer.own } : {}) })}`);
    console.log(`saved ${out}`);
    setTimeout(() => process.exit(0), 300);
    return;
  }
  res.writeHead(404).end();
});
await new Promise((done) => server.listen(Number(args.port ?? 0), "127.0.0.1", done));
const link = `http://127.0.0.1:${server.address().port}/?t=${token}`;
console.log(`decision page: ${link}`);
if (!args["no-open"]) {
  const [cmd, ...rest] = process.platform === "darwin" ? ["open", link] : process.platform === "win32" ? ["cmd", "/c", "start", "", link] : ["xdg-open", link];
  try { spawn(cmd, rest, { stdio: "ignore", detached: true }).on("error", () => console.log("could not open a browser: open the link above")).unref(); } catch { /* the link is printed */ }
}
console.log(`waiting for the user's answer (up to ${Number(args.timeout ?? 540)}s)…`);
setTimeout(() => { console.log("STILL WAITING: nobody answered yet. Run the same command again; do not choose for them."); process.exit(3); }, Number(args.timeout ?? 540) * 1000);
