import "@fontsource/young-serif";
import "@fontsource/red-hat-text/400.css";
import "@fontsource/red-hat-text/700.css";
import "./style.css";
import { readJourney, shown } from "./journey.js";

const root = document.documentElement;
const sections = [...document.querySelectorAll("section[data-state]")];
const rail = [...document.querySelectorAll(".rail a")];
const form = document.querySelector("#brief");
const nameField = document.querySelector("#f-name");
let mosaic;

/* ---- scroll: which formation, how far into the cut, how far through the chapter ---- */
function read() {
  const where = readJourney(sections);
  const { state, t, hold } = where;
  mosaic?.set(where);
  root.dataset.state = t > 0.5 ? state + 1 : state;
  sections.forEach((section, i) => {
    const local = i === state ? hold : i < state ? 1 : 0, visible = shown(i, where);
    section.style.setProperty("--shown", visible.toFixed(3));
    section.style.setProperty("--p", local.toFixed(3));
    section.classList.toggle("on", visible > 0.02);
    const beats = section.querySelectorAll(".beats > li");
    const active = Math.min(beats.length - 1, Math.floor(local * beats.length * 0.999));
    beats.forEach((li, k) => li.classList.toggle("now", k === active));
  });
  const at = Number(root.dataset.state);
  rail.forEach((a, i) => {
    const from = Number(a.dataset.from), to = Number(rail[i + 1]?.dataset.from ?? 99);
    a.toggleAttribute("aria-current", at >= from && at < to);
    a.classList.toggle("done", at >= from);
  });
}

/* ---- a brush follows the cursor ---- */
const trail = document.querySelector("#trail");
const tg = trail.getContext("2d");
let last = null, ink = 0;
function fade() {
  tg.globalCompositeOperation = "destination-out";
  tg.fillStyle = "rgba(0,0,0,.09)";
  tg.fillRect(0, 0, trail.width, trail.height);
  tg.globalCompositeOperation = "source-over";
  if (--ink > 0) requestAnimationFrame(fade); else tg.clearRect(0, 0, trail.width, trail.height);
}
function stroke(e) {
  if (e.pointerType !== "mouse" || !root.classList.contains("cine")) return;
  if (last) {
    const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    tg.strokeStyle = Number(root.dataset.state) === 0 || Number(root.dataset.state) === 10 ? "rgba(12,30,120,.75)" : "rgba(240,178,60,.85)";
    tg.lineWidth = Math.max(3, 18 - speed * 0.22);
    tg.lineCap = "round";
    tg.beginPath(); tg.moveTo(last.x, last.y); tg.lineTo(e.clientX, e.clientY); tg.stroke();
    if (ink <= 0) requestAnimationFrame(fade);
    ink = 60;
  }
  last = { x: e.clientX, y: e.clientY };
}

let painting = false;
function point(e) {
  if (!mosaic) return;
  const onForm = e.target.closest?.("form, a, button, .plate, .board");
  const over = mosaic.pointer((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, painting && !onForm);
  root.classList.toggle("brush", over && !onForm);
  if (!over || onForm) stroke(e); else last = null;
}
addEventListener("pointermove", point, { passive: true });
addEventListener("pointerdown", (e) => { painting = true; point(e); });
addEventListener("pointerup", () => { painting = false; point({ clientX: 0, clientY: 0, target: document.body }); });

/* ---- contact ---- */
nameField.addEventListener("input", () => mosaic?.name(nameField.value));
document.querySelector("#wipe").addEventListener("click", () => mosaic?.wipe());
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const problem = document.querySelector("#f-problem");
  const missing = !nameField.value.trim() ? nameField : !problem.value.trim() ? problem : null;
  document.querySelector("#error").textContent = missing ? "Escribe tu nombre y en una frase qué está atorado." : "";
  if (missing) return missing.focus();
  const url = `https://api.whatsapp.com/send?phone=522226325668&text=${encodeURIComponent(`Hola, soy ${nameField.value.trim()}. ${problem.value.trim()}`)}`;
  const open = () => {
    window.open(url, "_blank", "noopener");
    const status = document.querySelector("#status");
    status.textContent = "Tu pieza quedó puesta. Si WhatsApp no se abrió, ";
    status.append(Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noreferrer", textContent: "abre el chat aquí" }), ".");
  };
  mosaic ? mosaic.place(open) : open();
});

if (root.classList.contains("cine")) {
  const trim = () => { trail.width = innerWidth; trail.height = innerHeight; };
  trim();
  import("./mosaic.js").then(async ({ createMosaic }) => {
    mosaic = await createMosaic(document.querySelector("#stage"));
    read();
    mosaic.start();
    window.__ready = true;
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", () => { trim(); mosaic.resize(); read(); });
    document.addEventListener("visibilitychange", () => (document.hidden ? mosaic.stop() : mosaic.start()));
    mosaic.name(nameField.value);
  }).catch((error) => { console.error(error); root.classList.remove("cine"); });
}
