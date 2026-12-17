import "@fontsource/young-serif";
import "@fontsource/red-hat-text/400.css";
import "@fontsource/red-hat-text/600.css";
import "@fontsource/red-hat-text/700.css";
import "./style.css";
import { cenefa, cornerImages, corner, CORNERS, COBALT, seeded, tile, zocalo } from "./tiles.js";

const root = document.documentElement;
const $ = (s) => document.querySelector(s);

/* ---- painted borders ---- */
root.style.setProperty("--cenefa", `url(${cenefa()})`);
root.style.setProperty("--zocalo", `url(${zocalo()})`);
cornerImages().forEach((url, i) => root.style.setProperty(`--corner-${i}`, `url(${url})`));

/* ---- the wall ---- */
const hero = $(".hero");
const canvas = $("#stage");
if (root.classList.contains("cine")) {
  const still = root.classList.contains("poster");
  import("./hero.js").then(async ({ createHero }) => {
    let scene = await createHero(canvas, { still });
    canvas.classList.add("ready");
    window.__ready = true;
    const progress = () => {
      const box = hero.getBoundingClientRect();
      scene.setProgress(Math.min(1, Math.max(0, -box.top / Math.max(1, (box.height - innerHeight) * 0.85))));
    };
    let visible = true;
    const run = () => scene.run(visible && !document.hidden);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(hero);
    document.addEventListener("visibilitychange", run);
    addEventListener("scroll", progress, { passive: true });
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") scene.setPointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    }, { passive: true });
    let timer;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const portrait = canvas.clientWidth / canvas.clientHeight < 0.9;
        if (portrait === scene.portrait) return scene.resize();
        scene.dispose();                         // the wall is re-laid for the new orientation
        const next = canvas.cloneNode();
        canvas.parentElement.querySelector("canvas").replaceWith(next);
        scene = await createHero(next, { still });
        progress(); run();
      }, 150);
    }).observe(canvas.parentElement);
    canvas.addEventListener("webglcontextlost", () => root.classList.remove("cine"));
    progress(); run();
  }).catch((error) => {
    console.warn("3D unavailable, keeping the poster", error);
    root.classList.remove("cine");
  });
}

/* ---- header appears once the wall is behind ---- */
const bar = $("#bar");
new IntersectionObserver(([entry]) => {
  const past = !entry.isIntersecting;
  bar.classList.toggle("on", past);
  bar.inert = !past;
}, { rootMargin: "-80px 0px 0px 0px" }).observe(hero);

const menu = $("#menu");
$(".menu-open").addEventListener("click", () => menu.showModal());
menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.close(); });

/* ---- real screenshots appear on their sign as soon as the file exists ---- */
const shots = import.meta.glob("../public/shots/*.{png,jpg,webp}", { eager: true, query: "?url", import: "default" });
for (const path of Object.keys(shots)) {
  const [file] = path.split("/").slice(-1);
  const sign = $(`[data-shot="${file.replace(/\.\w+$/, "")}"]`);
  if (!sign) continue;
  const img = new Image();
  img.src = `/shots/${file}`;
  img.alt = `Pantalla de ${sign.querySelector("h3").textContent}`;
  img.className = "shot";
  img.loading = "lazy";
  sign.prepend(img);
}

/* ---- your own tile ---- */
const yours = $("#yours").getContext("2d");
function paintYours(name) {
  const face = tile(720, 1234, (g) => {
    const rnd = seeded(8);
    for (const [x, y, from] of CORNERS) corner(g, x, y, from, rnd);
    const words = (name.trim() || "Tu negocio").split(/\s+/).slice(0, 4);
    const lines = words.length > 2 ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")] : words;
    let size = 92;
    g.font = `${size}px "Young Serif"`;
    size *= Math.min(1, 300 / Math.max(...lines.map((l) => g.measureText(l).width)));
    g.font = `${size}px "Young Serif"`;
    g.fillStyle = name.trim() ? COBALT : "rgba(6,20,92,.34)";
    g.textAlign = "center";
    g.textBaseline = "middle";
    lines.forEach((line, i) => g.fillText(line, 256, 256 + (i - (lines.length - 1) / 2) * size * 1.15));
  });
  yours.drawImage(face, 0, 0);
}
document.fonts.load('92px "Young Serif"').then(() => paintYours($("#f-name").value));

/* ---- brief -> WhatsApp ---- */
const form = $("#brief");
const fields = [
  [$("#f-name"), $("#e-name"), "Escribe tu nombre para saber con quién hablamos."],
  [$("#f-problem"), $("#e-problem"), "Cuéntanos en una frase qué quieres resolver."],
];
$("#f-name").addEventListener("input", (e) => paintYours(e.target.value));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  let first;
  for (const [field, error, message] of fields) {
    const missing = !field.value.trim();
    error.textContent = missing ? message : "";
    field.setAttribute("aria-invalid", String(missing));
    field.setAttribute("aria-describedby", error.id);
    if (missing) first ??= field;
  }
  if (first) return first.focus();
  const type = form.elements.tipo.value;
  const text = `Hola, soy ${$("#f-name").value.trim()}.${type ? ` Busco: ${type.toLowerCase()}.` : ""} ${$("#f-problem").value.trim()}`;
  const url = `https://api.whatsapp.com/send?phone=522226325668&text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener");
  const status = $("#status");
  status.textContent = "Si WhatsApp no se abrió, ";
  status.append(Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noreferrer", textContent: "abre el chat aquí" }), ".");
});
