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
  console.error("HINT: pass --kind direction|comp and --payload <path/to/payload.json>");
  process.exit(2);
}
let payload;
try { payload = JSON.parse(await readFile(args.payload, "utf8")); } catch (e) {
  console.error(`payload unreadable: ${e.message}`);
  console.error(`HINT: check --payload path (${args.payload}) exists and contains valid JSON`);
  process.exit(2);
}
const options = payload.options;
if (!Array.isArray(options) || options.length < 2 || options.some((o) => !o.id || !o.label || !o.thesis)) {
  console.error("payload.options: at least 2 options, each with id, label and thesis");
  console.error("HINT: add at least 2 options to payload.options, each with id, label and thesis");
  process.exit(2);
}
if (new Set(options.map((o) => o.id)).size !== options.length) {
  console.error("option ids must be unique");
  console.error("HINT: give every option in payload.options a distinct id");
  process.exit(2);
}
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const swatch = (c) => (typeof c === "string" ? { hex: c } : c);
// A mechanism says what the interface does, never how it looks (SKILL.md step 2): colours and materials are refused.
const LOOK_WORDS = new RegExp(
  "(?<![\\p{L}])(" + [
    "rojo|roja|rojos|rojas|azul|azules|amarillo|amarilla|morado|morada|violeta|dorado|dorada|plateado|plateada|turquesa|carmes[ií]|escarlata",
    "blue|yellow|purple|violet|golden|silver|crimson|scarlet|teal|pink",
    "esmalte|enamel|lacado|lacquer|vidrio|glass|acero|steel|cobre|copper|bronce|bronze|lat[oó]n|brass|cuero|leather|madera|wood|m[aá]rmol|marble|cer[aá]mica|ceramic|terciopelo|velvet|ne[oó]n|cromo|chrome|metal|met[aá]lic[oa]s?|metallic|brillo|glossy|matte",
  ].join("|") + ")(?![\\p{L}])", "iu");
if (kind === "direction") {
  for (const o of options) {
    const pal = Array.isArray(o.palette) ? o.palette.map(swatch) : [];
    if (pal.length < 3 || pal.length > 5 || pal.some((c) => !c || !HEX.test(String(c.hex ?? "")))) {
      console.error(`option "${o.id}": a direction needs a palette of 3 to 5 colours, each "#hex" or {"hex":"#…","role":"…"} (a world with no colour is not a direction yet)`);
      console.error(`HINT: set option "${o.id}".palette to 3-5 hex colours, e.g. ["#1b1a17","#e8c26a","#f3f1ec"]`);
      process.exit(2);
    }
    const look = String(o.mechanism ?? "").match(LOOK_WORDS);
    if (look) {
      console.error(`option "${o.id}": the mechanism names a look ("${look[0]}"); say what the interface does differently for the person, with no colour, material, font or prop (those belong in material, palette and type)`);
      console.error(`HINT: rewrite option "${o.id}".mechanism as an action, e.g. "the queue becomes a bench you rearrange by hand", and move "${look[0]}" to material or palette`);
      process.exit(2);
    }
    if (!String(o.type ?? "").trim()) {
      console.error(`option "${o.id}": add a "type" line (the display and text faces, in words)`);
      console.error(`HINT: set option "${o.id}".type, e.g. "Display serif + a mono for labels"`);
      process.exit(2);
    }
  }
}
const root = resolve(".");
const out = typeof args.out === "string" ? args.out : `.awwwards/decision-${kind}.json`;
const token = randomBytes(12).toString("hex");
const sha = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
const IMAGES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".gif": "image/gif", ".avif": "image/avif" };
const es = (payload.lang ?? "es") !== "en";
const T = es
  ? { delegate: "Decide tú", reroll: "Ver otras propuestas", steer: "¿Algo que cambiar? (opcional)", recommended: "Recomendada", select: "Seleccionar", confirm: "Confirmar elección", close: "Cerrar", no_preview: "Sin vista previa",
      mechanism: "Qué hace distinto", card: "Mecánica de referencia", first_viewport: "Primera pantalla", journey: "Al recorrerla", material: "Cómo se produce", from: "Crece de", risk: "Riesgo",
      style: "Estilo", realism: "Realismo", layout: "Layout", motion: "Movimiento", palette: "Paleta", type: "Tipografía",
      sketch: "Boceto de composición. El acabado visual llega en los comps.",
      own_title: "O propón tu propia dirección", own_hint: "Describe el concepto, la filosofía o el mundo que quieres con tus palabras. Puedes citar una referencia. Tu idea se toma tal cual.",
      own_ph: "Ej.: una web como un cuaderno de campo: papel, tinta y notas al margen; lo más importante se subraya a mano…", own_ok: "Usar mi dirección",
      steps: ["Dirección", "Comp", "Web"], zoom: "Ampliar", detail: "Ver el detalle completo", sample: "Así se lee un texto de muestra.", none_yet: "Aún no has elegido ninguna",
      chosen: "Elegida", chosen_n: "Elegida", no_image: "Sin boceto", approx: "Aproximación con letras del sistema; la tipografía real llega en los comps.",
      err_save: "No se pudo guardar tu respuesta. Vuelve a intentarlo; si sigue fallando, mira la terminal.", err_done: "Ya hay una respuesta registrada. Vuelve a la terminal.", err_load: "No se pudo cargar la página. Vuelve a lanzar el comando en la terminal.", legend: "Opciones", done_title: "Registrada", done: "Listo. Vuelve a la terminal: la elección ya quedó registrada.",
      note: "Esta página solo guarda tu elección en tu equipo; no envía nada a internet.", approve: "Aprobar este comp" }
  : { delegate: "You decide", reroll: "Show other options", steer: "Anything to change? (optional)", recommended: "Recommended", select: "Select", confirm: "Confirm choice", close: "Close", no_preview: "No preview",
      mechanism: "What it does differently", card: "Reference mechanism", first_viewport: "First screen", journey: "As you go through it", material: "How it gets made", from: "Grows from", risk: "Risk",
      style: "Style", realism: "Realism", layout: "Layout", motion: "Motion", palette: "Palette", type: "Type",
      sketch: "Composition sketch. The visual finish arrives in the comps.",
      own_title: "Or propose your own direction", own_hint: "Describe the concept, philosophy or world you want in your own words. You can cite a reference. Your idea is taken as written.",
      own_ph: "E.g. a site like a field notebook: paper, ink and margin notes; the important line is underlined by hand…", own_ok: "Use my direction",
      steps: ["Direction", "Comp", "Site"], zoom: "Enlarge", detail: "See the full detail", sample: "This is how a line of sample text reads.", none_yet: "Nothing chosen yet",
      chosen: "Chosen", chosen_n: "Chosen", no_image: "No sketch", approx: "An approximation with system fonts; the real typeface arrives in the comps.",
      err_save: "Your answer could not be saved. Try again; if it keeps failing, check the terminal.", err_done: "An answer is already recorded. Go back to the terminal.", err_load: "The page could not be loaded. Run the command again in the terminal.", legend: "Options", done_title: "Recorded", done: "Done. Go back to the terminal: your choice is recorded.",
      note: "This page only saves your choice on your machine; nothing is sent to the internet.", approve: "Approve this comp" };

const PAGE = `<!doctype html><html lang="${es ? "es" : "en"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${(payload.title ?? "Decision").replace(/[<&]/g, "")}</title>
<script>
try {
  if (document.cookie.split('; ').includes('awwwards_decider_theme=dark')) document.documentElement.dataset.theme = 'dark';
} catch {}
</script>
<style>
:root {
  color-scheme: light;
  --ground: #eef0f2; --surface: #fafbfc; --canvas: #e1e5e9;
  --ink: #1d242b; --muted: #555f6a; --rule: #c9cfd6;
  --accent: #3049bc; --accent-hover: #24399b; --on-accent: #fff; --accent-soft: #e9edff;
  --error: #a62337; --focus: #3049bc;
  --sans: "Avenir Next", "Helvetica Neue", Arial, system-ui, sans-serif;
  --body: "Helvetica Neue", Arial, system-ui, sans-serif;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --gutter: clamp(20px, 3.5vw, 64px); --gap: clamp(16px, 1.8vw, 28px);
  --ease: cubic-bezier(.16, 1, .3, 1);
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --ground: #191d24; --surface: #242a33; --canvas: #303743;
  --ink: #f1f3f7; --muted: #b5bfcc; --rule: #47515f;
  --accent: #b5c2ff; --accent-hover: #d2d9ff; --on-accent: #172456; --accent-soft: #303b60;
  --error: #ffc1cc; --focus: #b5c2ff;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html { scroll-padding-top: 75px; scroll-padding-bottom: calc(var(--barh, 84px) + 20px); scrollbar-color: var(--muted) var(--ground); }
body { margin: 0; background: var(--ground); color: var(--ink); font: 15px/1.5 var(--body); caret-color: var(--accent); }
::selection { background: var(--accent); color: var(--on-accent); }
button, textarea, input { font: inherit; }
button, a, summary, input { -webkit-tap-highlight-color: transparent; }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 4px; }
.vh { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
main { min-height: 100vh; padding-bottom: calc(var(--barh, 84px) + 32px); }
button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; padding: 10px 16px; border: 1px solid var(--rule); border-radius: 8px; background: transparent; color: var(--ink); font-weight: 600; cursor: pointer; }
button:hover:not(:disabled) { background: var(--canvas); }
button:disabled { opacity: .44; cursor: default; }
button.main { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
button.main:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); }
button.main:disabled { background: var(--canvas); border-color: var(--rule); color: var(--muted); opacity: 1; }
button svg { width: 18px; height: 18px; flex: none; }

/* The gallery's frame */
.topbar { min-height: 60px; padding: 9px var(--gutter); display: flex; align-items: center; justify-content: space-between; gap: 18px; border-bottom: 1px solid var(--rule); }
.steps { list-style: none; display: flex; align-items: center; gap: 12px; margin: 0; padding: 0; color: var(--muted); font-size: 13px; }
.steps li { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
.steps li + li::before { content: ''; width: 20px; height: 1px; background: var(--rule); margin-right: 5px; }
.steps li.on { color: var(--ink); font-weight: 700; }
.steps b { display: grid; place-items: center; min-width: 24px; height: 24px; border: 1px solid var(--rule); border-radius: 50%; font-size: 11px; font-variant-numeric: tabular-nums; }
.steps li.on b { background: var(--ink); border-color: var(--ink); color: var(--surface); }
.themes { display: flex; align-items: center; gap: 3px; border: 1px solid var(--rule); border-radius: 10px; padding: 3px; flex: none; }
.themes button { border: 0; min-height: 34px; padding: 6px 11px; font-size: 12px; color: var(--muted); border-radius: 7px; }
.themes button[aria-pressed="true"] { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px #00000016; }
.themes svg { width: 16px; height: 16px; }
.intro { display: grid; grid-template-columns: minmax(0, 1.36fr) minmax(220px, .64fr); align-items: end; gap: 32px; margin: 20px var(--gutter) 14px; }
h1 { margin: 0; font: 600 clamp(30px, 3.65vw, 52px)/1.04 var(--sans); letter-spacing: -.04em; text-wrap: balance; overflow-wrap: anywhere; }
.lead { color: var(--muted); max-width: 62ch; margin: 0 0 2px; font-size: clamp(14px, 1.13vw, 16px); overflow-wrap: anywhere; }
.lead:empty { display: none; }
.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin: 0 var(--gutter); padding: 9px 0; border-top: 1px solid var(--rule); position: sticky; top: 0; z-index: 3; background: var(--ground); }
.gallery-label { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 12px; color: var(--muted); }
.gallery-label b { font: 600 16px/1.2 var(--sans); color: var(--ink); }
.gallery-label span { font-size: 13px; font-variant-numeric: tabular-nums; }
.navigation { display: flex; align-items: center; gap: 14px; }
.navigation > span { font-size: 12px; color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.arrows { display: flex; gap: 6px; }
.arrows button { min-width: 42px; width: 42px; height: 42px; padding: 0; background: var(--surface); }
.arrows button:hover:not(:disabled) { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
.text-button { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: var(--rule); border: 0; padding: 4px 0; color: var(--ink); border-radius: 0; font-size: 13px; }
.text-button:hover:not(:disabled) { color: var(--accent); background: transparent; text-decoration-color: currentColor; }

/* Every direction sits on a single horizontal rail. The next frame remains in view. */
fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.grid { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, auto); grid-auto-columns: calc((100% - 2 * var(--gap) - clamp(48px, 6.5vw, 110px)) / 2); column-gap: var(--gap); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scroll-padding-inline: var(--gutter); padding: 3px var(--gutter) 18px; scrollbar-color: var(--muted) var(--canvas); scrollbar-width: thin; align-items: stretch; }
.grid[data-n="2"] { grid-auto-columns: calc((100% - var(--gap)) / 2); }
.sheet { display: grid; grid-template-rows: subgrid; grid-row: 1 / -1; padding: 16px; min-width: 0; row-gap: 0; background: var(--surface); border: 1px solid var(--rule); border-radius: 14px; scroll-snap-align: start; position: relative; }
.sheet:has(input:checked) { border-color: var(--accent); outline: 2px solid var(--accent); outline-offset: -2px; }
.sheet:has(input:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }
.sheet input[type="radio"] { position: absolute; opacity: 0; width: 1px; height: 1px; top: 25px; right: 25px; }
.head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; padding-bottom: 14px; }
.who { min-width: 0; }
.name { margin: 0; color: var(--ink); font: 600 clamp(20px, 2vw, 30px)/1.13 var(--sans); letter-spacing: -.035em; overflow-wrap: anywhere; }
.rec { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 12px; margin: 5px 0 0; }
.rec::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.pick { display: flex; align-items: center; gap: 7px; flex: none; min-height: 36px; padding: 7px 9px; border: 1px solid var(--rule); border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; color: var(--muted); }
.pick:hover { color: var(--accent); border-color: var(--accent); }
.pick .box { display: grid; place-items: center; width: 17px; height: 17px; border: 1px solid currentColor; border-radius: 50%; }
.pick svg { width: 11px; height: 11px; stroke: currentColor; fill: none; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; opacity: 0; }
.sheet:has(input:checked) .pick { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.sheet:has(input:checked) .pick svg { opacity: 1; }
.pick .on, .sheet:has(input:checked) .pick .off { display: none; }
.sheet:has(input:checked) .pick .on { display: inline; }
.s { min-width: 0; }
.frame { margin: 0 0 12px; }
.imgbox { position: relative; border-radius: 8px; overflow: hidden; background: var(--canvas); }
.shot, .noshot { display: block; width: 100%; height: clamp(175px, 30vh, 340px); object-fit: contain; }
.noshot { display: flex; align-items: stretch; position: relative; }
.noshot i { flex: 1; }
.nolab { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); max-width: calc(100% - 24px); padding: 7px 12px; border-radius: 5px; background: var(--surface); color: var(--muted); font-size: 12px; text-align: center; }
.zoomb { position: absolute; bottom: 10px; right: 10px; min-height: 38px; width: 38px; height: 38px; padding: 0; background: #fafbfc; border-color: #bfc5cc; color: #1d242b; cursor: zoom-in; }
.zoomb:hover:not(:disabled) { background: #dce3ff; }
.cap { margin: 7px 0 0; font-size: 12px; color: var(--muted); line-height: 1.4; }
.lab { font-size: 12px; font-weight: 600; color: var(--muted); margin: 0 0 7px; }
.chips { display: flex; margin: 0 0 16px; overflow: hidden; gap: 3px; }
.chip { flex: 1 1 0; min-width: 0; }
.chip .sw { height: 34px; border-radius: 3px; border: 1px solid #00000010; }
.chip .code { display: block; font: 500 clamp(9px, .86vw, 11px)/1.3 var(--mono); overflow-wrap: anywhere; margin: 5px 0 2px; color: var(--ink); }
.chip .rl { color: var(--muted); display: block; font-size: 11px; line-height: 1.25; overflow-wrap: anywhere; }
.chip .rl:empty { display: none; }
.thesis { font-size: clamp(15px, 1.15vw, 17px); line-height: 1.45; margin: 0 0 16px; font-weight: 500; overflow-wrap: anywhere; }
.spec { display: grid; grid-template-columns: 64px 1fr; gap: 3px 14px; align-items: center; padding: 11px 0 12px; margin: 0 0 14px; border-block: 1px solid var(--rule); }
.spec .aa { grid-row: span 2; font-size: 42px; line-height: 1; letter-spacing: -.035em; }
.spec .sample { font-size: 15px; line-height: 1.3; }
.spec .decl { grid-column: 2; font-size: 13px; color: var(--muted); overflow-wrap: anywhere; }
.spec .approx { grid-column: 1 / -1; font-size: 11px; color: var(--muted); margin: 4px 0 0; }
.mech { margin: 0 0 14px; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
details { border-top: 1px solid var(--rule); }
summary { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; font-weight: 600; min-height: 42px; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: ''; width: 8px; height: 8px; border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); margin: 0 4px 4px 0; }
details[open] summary::after { transform: rotate(225deg); margin-bottom: 0; }
dl { display: grid; gap: 12px; margin: 0 0 16px; }
dt { color: var(--muted); font-size: 12px; font-weight: 600; margin-bottom: 3px; }
dd { margin: 0; font-size: 14px; overflow-wrap: anywhere; }
.axes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; border-top: 1px solid var(--rule); padding-top: 12px; }
.axes span { color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }
.axes b { display: block; color: var(--ink); }

/* Notes stay within reach of the confirmation controls. */
.writing { margin: 30px var(--gutter) 0; border-top: 1px solid var(--rule); padding-top: 24px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--gap); }
.writing:has(#own-box[hidden]) { grid-template-columns: minmax(0, 740px); }
.writing section { scroll-margin-top: 20px; min-width: 0; }
.writing h2, .note label { display: block; font: 600 21px/1.2 var(--sans); letter-spacing: -.025em; margin: 0 0 8px; }
.writing p { color: var(--muted); max-width: 62ch; margin: 0 0 12px; font-size: 14px; }
.fields { display: grid; gap: 10px; }
textarea { scroll-margin-top: 80px; width: 100%; min-height: 110px; resize: vertical; border-radius: 9px; border: 1px solid var(--rule); background: var(--surface); color: var(--ink); padding: 12px 14px; line-height: 1.5; }
textarea::placeholder { color: var(--muted); opacity: 1; }
.fine { margin: 24px var(--gutter) 0; color: var(--muted); font-size: 12px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.bar { position: fixed; inset: auto 0 0; z-index: 5; background: var(--surface); border-top: 1px solid var(--rule); padding: 12px var(--gutter) max(12px, env(safe-area-inset-bottom)); }
.bar-in { display: flex; align-items: center; justify-content: space-between; gap: 12px 24px; flex-wrap: wrap; }
.err { flex-basis: 100%; margin: 0; color: var(--error); font-size: 14px; }
.status { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 205px; font-size: 13px; color: var(--muted); }
.status strong { color: var(--ink); overflow-wrap: anywhere; }
.status .mini { display: flex; height: 20px; flex: none; overflow: hidden; border: 1px solid var(--rule); border-radius: 4px; }
.status .mini i { width: 12px; }
.bar .row { justify-content: flex-end; }
.bar .row button { font-size: 13px; }
.bar .main { min-width: 150px; }
dialog { border: 1px solid var(--rule); border-radius: 12px; padding: 10px; background: var(--surface); color: var(--ink); max-width: 96vw; max-height: 96vh; }
dialog::backdrop { background: #10151de6; }
dialog img { max-width: calc(96vw - 22px); max-height: 83vh; display: block; object-fit: contain; }
.zoom-tools { display: flex; justify-content: flex-end; margin-bottom: 6px; }
.zoom-tools button { min-height: 34px; padding: 5px 10px; }
.done { display: none; min-height: 70vh; place-content: center; justify-items: start; gap: 14px; padding: 40px var(--gutter); }
.stamp { font: 600 clamp(40px, 6vw, 84px)/1.02 var(--sans); letter-spacing: -.04em; color: var(--accent); }
.done p { margin: 0; font-size: 18px; max-width: 45ch; color: var(--muted); }
@media (prefers-reduced-motion: no-preference) {
  .sheet:has(input:checked) .pick svg { animation: select-in .32s var(--ease) both; }
  @keyframes select-in { from { opacity: 0; transform: scale(.65); } to { opacity: 1; transform: scale(1); } }
}
@media (max-width: 840px) {
  .intro { grid-template-columns: 1fr; gap: 10px; }
  .shot, .noshot { height: auto; aspect-ratio: 16/9; }
  .grid, .grid[data-n="2"] { grid-auto-columns: calc(100% - 32px); }
  .writing { grid-template-columns: 1fr; }
  .gallery-label { gap: 4px 9px; }
  .bar .row { flex: 1 1 auto; }
}
@media (max-width: 540px) {
  :root { --gutter: 16px; --gap: 12px; }
  .topbar { min-height: 60px; gap: 8px; }
  .steps { gap: 5px; font-size: 11px; }
  .steps li { gap: 4px; }
  .steps li + li::before { width: 7px; margin-right: 2px; }
  .steps b { min-width: 17px; height: 17px; font-size: 10px; }
  .themes button { min-height: 34px; padding: 6px 7px; }
  .themes button span { display: none; }
  .intro { margin-top: 18px; margin-bottom: 14px; }
  h1 { font-size: clamp(29px, 8vw, 40px); }
  .toolbar { gap: 8px; flex-wrap: wrap; padding-block: 8px; }
  .navigation { margin-left: auto; gap: 8px; }
  .navigation > span { font-size: 11px; }
  .arrows button { min-width: 36px; width: 36px; height: 36px; min-height: 36px; }
  .grid, .grid[data-n="2"] { grid-auto-columns: calc(100% - 22px); }
  .sheet { padding: 12px; }
  .name { font-size: 21px; }
  .pick { gap: 5px; padding: 6px 7px; font-size: 11px; }
  .status { flex-basis: 100%; }
  .bar { padding-top: 9px; }
  .bar-in { gap: 7px; }
  .bar .row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; }
  .bar .main { grid-column: 1 / -1; grid-row: 1; }
  .bar .row button { min-height: 36px; padding: 6px 8px; font-size: 12px; }
  .bar .row button:only-of-type { grid-column: 1 / -1; }
  .bar .row:not(:has(#delegate)) { grid-template-columns: 1fr 1fr; }
}
@media (max-height: 450px) { .bar { position: static; } main { padding-bottom: 32px; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
</style><body><main id="main">
<header class="topbar"><ol class="steps" id="steps"></ol><div class="themes" role="group" aria-label="${es ? 'Tema visual' : 'Color theme'}">
<button type="button" data-set-theme="light" aria-pressed="true" aria-label="${es ? 'Tema claro' : 'Light theme'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><span>${es ? 'Claro' : 'Light'}</span></button>
<button type="button" data-set-theme="dark" aria-pressed="false" aria-label="${es ? 'Tema oscuro' : 'Dark theme'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.7 15A8.8 8.8 0 0 1 9 3.3 9 9 0 1 0 20.7 15Z"/></svg><span>${es ? 'Oscuro' : 'Dark'}</span></button>
</div></header>
<form id="f" novalidate>
<div class="intro"><h1 id="t"></h1><p class="lead" id="lead"></p></div>
<div class="toolbar"><div class="gallery-label"><b>${es ? 'Propuestas' : 'Options'}</b><span id="total"></span><button type="button" id="own-jump" class="text-button" hidden>${es ? 'Tengo otra idea' : 'I have another idea'}</button></div><div class="navigation"><span id="position" aria-live="polite"></span><div class="arrows"><button type="button" id="prev" aria-controls="grid" aria-label="${es ? 'Propuesta anterior' : 'Previous option'}" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><button type="button" id="next" aria-controls="grid" aria-label="${es ? 'Siguiente propuesta' : 'Next option'}" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div></div></div>
<fieldset><legend class="vh" id="legend"></legend><div class="grid" id="grid" role="radiogroup" aria-labelledby="legend"></div></fieldset>
<div class="writing"><section id="own-box" hidden aria-labelledby="own-h"><h2 id="own-h"></h2><p id="own-hint"></p><div class="fields"><textarea id="own" aria-labelledby="own-h" aria-describedby="own-hint" maxlength="3000"></textarea><div class="row"><button type="button" class="main" id="own-ok" disabled></button></div></div></section>
<section class="note" id="note-box"><label for="steer" id="steer-l"></label><textarea id="steer" maxlength="1200" placeholder="${es ? 'Cuéntanos qué ajustar…' : 'Tell us what to adjust…'}"></textarea></section></div>
<p class="fine" id="fine"></p>
<div class="bar"><div class="bar-in"><p class="err" id="err" role="alert" hidden></p><div class="status" id="status" aria-live="polite"></div><div class="row"><button type="button" class="text-button" id="note-jump">${es ? 'Añadir comentario' : 'Add a note'}</button><button type="button" id="delegate" disabled></button><button type="button" id="reroll" disabled></button><button class="main" id="ok" disabled type="submit"></button></div></div></div>
</form>
<div class="done" id="done" role="status"><span class="stamp" id="stamp"></span><p id="done-p"></p></div>
<dialog id="zoom" aria-label="${es ? 'Vista ampliada' : 'Enlarged view'}"></dialog></main>
<script>
const TOKEN=${JSON.stringify(token)}, KIND=${JSON.stringify(kind)}, T=${JSON.stringify(T)};
const $=(s)=>document.querySelector(s);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const HEX=/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const ICON={zoom:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 2h4v4M6 14H2v-4M14 2l-5 5M2 14l5-5"/></svg>',
  check:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>'};
/* the type line, read as words, drawn with the faces every machine has: an approximation, and it says so */
function face(s){s=(s||'').toLowerCase();
  if(/\\bmono(espaciad[ao]|space)?\\b|c[oó]digo|typewriter|m[aá]quina de escribir/.test(s))return {f:'ui-monospace,"SF Mono",Menlo,Consolas,monospace',w:500};
  if(/script|manuscri|caligr|handwrit|brush/.test(s))return {f:'"Snell Roundhand","Segoe Script","Brush Script MT",cursive',w:400};
  if(/condens|estrech|narrow/.test(s))return {f:'"Arial Narrow","Helvetica Neue Condensed","Roboto Condensed",sans-serif',w:700};
  if(/\\bsans\\b|grotesc|grotesk|palo seco|geom[eé]tric|\\bneo-?grot/.test(s))return {f:'"Helvetica Neue",Helvetica,Arial,system-ui,sans-serif',w:700};
  if(/serif|romana|didon|slab|egipcia|antigua/.test(s))return {f:'"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif',w:600};
  return {f:'"Helvetica Neue",Helvetica,Arial,system-ui,sans-serif',w:600}}
function palette(o){return (Array.isArray(o.palette)?o.palette:[]).map(c=>typeof c==='string'?{hex:c}:c).filter(c=>c&&HEX.test(String(c.hex||'')))}
const options=[];
const grid=$('#grid');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior=()=>reducedMotion.matches?'instant':'smooth';
const themeButtons=document.querySelectorAll('[data-set-theme]');
function applyTheme(theme,remember=false){
  document.documentElement.dataset.theme=theme;
  themeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setTheme===theme)));
  if(remember){try{document.cookie='awwwards_decider_theme='+theme+'; Max-Age=31536000; Path=/; SameSite=Strict'}catch{}}
}
applyTheme(document.documentElement.dataset.theme||'light');
themeButtons.forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.setTheme,true)));
function revealField(id){
  const f=$(id);
  f.focus({preventScroll:true});
  f.scrollIntoView({behavior:scrollBehavior(),block:'center'});
}
$('#note-jump').addEventListener('click',()=>revealField('#steer'));
$('#own-jump').addEventListener('click',()=>revealField('#own'));
function updateNavigation(){
  const max=grid.scrollWidth-grid.clientWidth;
  $('#prev').disabled=grid.scrollLeft<=2;
  $('#next').disabled=grid.scrollLeft>=max-2;
  const bounds=grid.getBoundingClientRect();
  const visible=[...grid.children].map((card,i)=>({card,i})).filter(({card})=>{
    const r=card.getBoundingClientRect();
    return Math.min(r.right,bounds.right)-Math.max(r.left,bounds.left)>=r.width*.6;
  });
  if(visible.length){
    const first=visible[0].i+1,last=visible[visible.length-1].i+1;
    const range=first===last?String(first):first+'–'+last;
    $('#position').textContent=range+' / '+options.length;
  }
}
function navigate(dir){
  const card=grid.firstElementChild;
  if(!card)return;
  const step=card.getBoundingClientRect().width+parseFloat(getComputedStyle(grid).columnGap);
  grid.scrollBy({left:dir*step,behavior:scrollBehavior()});
}
$('#prev').addEventListener('click',()=>navigate(-1));
$('#next').addEventListener('click',()=>navigate(1));
grid.addEventListener('scroll',updateNavigation,{passive:true});
window.addEventListener('resize',updateNavigation);
// A standard mouse wheel moves the gallery while over a preview. Trackpads keep native scrolling.
grid.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>0||!e.target.closest('.imgbox'))return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?grid.clientWidth:1);
  const max=grid.scrollWidth-grid.clientWidth;
  if((delta>0&&grid.scrollLeft<max-2)||(delta<0&&grid.scrollLeft>2)){
    e.preventDefault();grid.scrollLeft+=delta;
  }
},{passive:false});
function openPreview(img,label){
  const z=$('#zoom');
  const big=el('img');big.src=img.src;big.alt=label;
  const tools=el('div','zoom-tools'); const close=el('button',null,T.close);close.type='button';
  close.addEventListener('click',()=>z.close());tools.append(close);
  z.setAttribute('aria-label',label);z.replaceChildren(tools,big);z.showModal();
}
$('#zoom').addEventListener('click',e=>{if(e.target===$('#zoom'))$('#zoom').close()});
fetch('/payload.json?t='+TOKEN).then(r=>{if(!r.ok)throw new Error('payload');return r.json()}).then(p=>{
  document.title=p.title||document.title;
  $('#t').textContent=p.title||T.legend; $('#lead').textContent=p.lead||''; $('#legend').textContent=T.legend;
  const order=['direction','comp','build'];
  T.steps.forEach((s,i)=>{
    const li=el('li',i===order.indexOf(KIND)?'on':'');
    const b=el('b',null,String(i+1));li.append(b,document.createTextNode(s));
    if(i===order.indexOf(KIND))li.setAttribute('aria-current','step');
    $('#steps').append(li);
  });
  grid.dataset.n=String(p.options.length);
  $('#total').textContent='('+p.options.length+')';
  p.options.forEach((o,n)=>{
    options.push(o);
    const pal=palette(o), sheet=el('article','sheet');
    const radio=el('input');radio.type='radio';radio.name='choice';radio.value=o.id;radio.id='r-'+n;
    radio.setAttribute('aria-labelledby','n-'+n);radio.setAttribute('aria-describedby','t-'+n);sheet.append(radio);
    const slot=()=>{const d=el('div','s');sheet.append(d);return d};
    const head=el('div','head'), who=el('div','who');
    const name=el('h2','name',o.label);name.id='n-'+n;who.append(name);
    if(o.recommended)who.append(el('span','rec',T.recommended));
    const pk=el('label','pick');pk.htmlFor=radio.id;
    const bx=el('span','box');bx.innerHTML=ICON.check;
    pk.append(bx,el('span','off',T.select),el('span','on',T.chosen));head.append(who,pk);slot().append(head);
    const frame=el('figure','frame'), box=el('div','imgbox');frame.append(box);
    const holder=()=>{
      const ns=el('div','noshot');pal.forEach(c=>{const i=el('i');i.style.background=c.hex;ns.append(i)});
      ns.append(el('span','nolab',KIND==='comp'?T.no_preview:T.no_image));return ns;
    };
    if(o.image){
      const img=el('img','shot');img.alt=o.label;img.loading=n<3?'eager':'lazy';
      const zb=el('button','zoomb');zb.type='button';zb.setAttribute('aria-label',T.zoom+' '+o.label);zb.innerHTML=ICON.zoom;
      zb.addEventListener('click',()=>openPreview(img,o.label));
      img.addEventListener('dblclick',e=>{e.preventDefault();openPreview(img,o.label)});
      img.addEventListener('error',()=>{zb.remove();img.replaceWith(holder());const c=frame.querySelector('.cap');if(c)c.remove()});
      box.append(img,zb);
      img.src='/f/'+String(o.image).split('/').map(encodeURIComponent).join('/')+'?t='+TOKEN;
      if(KIND==='direction')frame.append(el('figcaption','cap',T.sketch));
    }else box.append(holder());
    slot().append(frame);
    const palSlot=slot();
    if(pal.length){
      palSlot.append(el('p','lab',T.palette));const chips=el('div','chips');chips.setAttribute('role','list');
      pal.forEach(c=>{
        const ch=el('div','chip');ch.setAttribute('role','listitem');const sw=el('div','sw');sw.style.background=c.hex;
        ch.append(sw,el('span','code',c.hex.toUpperCase()),el('span','rl',c.role||''));chips.append(ch);
      });palSlot.append(chips);
    }
    slot().append(Object.assign(el('p','thesis',o.thesis),{id:'t-'+n}));
    const typeSlot=slot();
    if(o.type){
      const parts=String(o.type).split(/[+\\/,;]| y | and /).map(s=>s.trim()).filter(Boolean);
      const d=face(parts[0]), b=face(parts[1]||'sans');
      typeSlot.append(el('p','lab',T.type));const sp=el('div','spec');
      const aa=el('span','aa','Aa');aa.style.fontFamily=d.f;aa.style.fontWeight=d.w;aa.setAttribute('aria-hidden','true');
      const sm=el('span','sample',T.sample);sm.style.fontFamily=b.f;sm.setAttribute('aria-hidden','true');
      sp.append(aa,sm,el('span','decl',o.type),el('p','approx',T.approx));typeSlot.append(sp);
    }
    const mechSlot=slot();if(o.mechanism)mechSlot.append(el('p','lab',T.mechanism),el('p','mech',o.mechanism));
    const detSlot=slot(), rest=['first_viewport','journey','material','from','card','risk'].filter(k=>o[k]);
    const hasAx=o.axes&&['style','realism','layout','motion'].some(k=>o.axes[k]);
    if(rest.length||hasAx){
      const det=el('details');det.append(el('summary',null,T.detail));
      if(rest.length){const dl=el('dl');rest.forEach(k=>{const d=el('div');d.append(el('dt',null,T[k]),el('dd',null,o[k]));dl.append(d)});det.append(dl)}
      if(hasAx){const ax=el('div','axes');['style','realism','layout','motion'].forEach(k=>{if(!o.axes[k])return;const s=el('span');s.append(el('b',null,T[k]),document.createTextNode(o.axes[k]));ax.append(s)});det.append(ax)}
      detSlot.append(det);
    }
    sheet.addEventListener('click',e=>{
      if(busy||e.target.closest('details,button,label,input')||window.getSelection()?.toString())return;
      if(!radio.checked){radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}))}
    });
    grid.append(sheet);
  });
  $('#ok').textContent=KIND==='comp'?T.approve:T.confirm;
  $('#delegate').textContent=T.delegate;$('#reroll').textContent=T.reroll;
  $('#steer-l').textContent=T.steer;$('#fine').textContent=T.note;
  if(KIND==='comp')$('#delegate').remove();else{
    $('#own-box').hidden=false;$('#own-jump').hidden=false;
    $('#own-h').textContent=T.own_title;$('#own-hint').textContent=T.own_hint;$('#own').placeholder=T.own_ph;$('#own-ok').textContent=T.own_ok;
    $('#own').addEventListener('input',refresh);$('#own-ok').addEventListener('click',()=>send('own'));
  }
  refresh();setStatus(null);updateNavigation();
  if('ResizeObserver' in window){
    new ResizeObserver(()=>document.documentElement.style.setProperty('--barh',$('.bar').offsetHeight+'px')).observe($('.bar'));
    new ResizeObserver(updateNavigation).observe(grid);
  }
  grid.addEventListener('change',()=>{
    const c=document.querySelector('input[name=choice]:checked');refresh();setStatus(c?+c.id.slice(2):null);
    if(c&&document.activeElement===c)c.closest('.sheet').scrollIntoView({behavior:scrollBehavior(),block:'nearest',inline:'nearest'});
  });
}).catch(()=>{showErr(T.err_load)});
function setStatus(n){const s=$('#status'); s.textContent=''; if(n==null){s.append(el('span',null,T.none_yet)); return}
  const o=options[n], pal=palette(o); if(pal.length){const m=el('span','mini'); pal.forEach(c=>{const i=el('i'); i.style.background=c.hex; m.append(i)}); s.append(m)}
  s.append(el('span',null,T.chosen_n+':'),el('strong',null,String(n+1).padStart(2,'0')+' · '+o.label))}
let busy=false;
function refresh(){const c=document.querySelector('input[name=choice]:checked'); grid.querySelectorAll('input[type=radio]').forEach(r=>r.disabled=busy); $('#ok').disabled=busy||!c; const d=$('#delegate'); if(d)d.disabled=busy; $('#reroll').disabled=busy; const o=$('#own-ok'); if(o)o.disabled=busy||$('#own').value.trim().length<20}
function showErr(msg){const e=$('#err'); e.textContent=msg; e.hidden=false}
async function send(choice){
  if(busy)return; busy=true; refresh(); $('#err').hidden=true;
  const steer=$('#steer').value.trim(), own=choice==='own'?$('#own').value.trim():'';
  try{
    const r=await fetch('/answer?t='+TOKEN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({choice,steer,own})});
    if(r.ok){$('#f').style.display='none'; const d=$('#done'); d.style.display='grid'; $('#stamp').textContent=T.done_title; $('#done-p').textContent=T.done; d.setAttribute('tabindex','-1'); d.focus(); return}
    busy=false; refresh(); showErr(r.status===404?T.err_done:T.err_save)
  }catch(e){busy=false; refresh(); showErr(T.err_save)}
}
$('#f').addEventListener('submit',(e)=>{e.preventDefault();const c=document.querySelector('input[name=choice]:checked');if(c)send(c.value)});
$('#delegate').addEventListener('click',()=>send('delegate')); $('#reroll').addEventListener('click',()=>send('reroll'));
</script></body></html>`;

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
