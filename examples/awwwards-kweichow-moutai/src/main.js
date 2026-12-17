// Page behaviour: active chapter, HUD, aroma picker, reservation pass, cursor, and lazy WebGL scene.
import { AROMAS } from "./chapters.js";

const html = document.documentElement;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = (n) => String(n).padStart(2, "0");

const STORE = "moutai-demo-v1";
const sections = $$(".chapter");
const LABELS = ["La mesa", "La botella", "Las copas", "El agua", "El brindis", "Vaso vacío", "La mesa está puesta"];
const railLinks = $$(".rail a");
const railFill = $("#rail-fill");
const mobileFill = $("#mobile-fill");
const nowLabel = $("#chapter-now-label");
const nowCount = $("#chapter-now-count");
const mobileLabel = $("#mobile-label");
const mobileCount = $("#mobile-count");
const reduces = html.classList.contains("reduced");

const state = { active: -1, aroma: 1, world: null, sceneOn: false, pass: null };

/* ------------------------------------------------------------- storage */

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE) || "null") || {}; } catch { return {}; }
}
function saveStore(patch) {
  try {
    const cur = loadStore();
    localStorage.setItem(STORE, JSON.stringify({ ...cur, ...patch }));
  } catch { /* private mode: the page still works */ }
}

/* -------------------------------------------------------------- chapters */

function setActive(idx) {
  if (idx === state.active) return;
  state.active = idx;
  sections.forEach((el, i) => el.classList.toggle("is-active", i === idx));
  railLinks.forEach((a, i) => {
    if (i === idx) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
  });
  const label = LABELS[idx] || sections[idx]?.getAttribute("aria-label") || "";
  const count = `${idx + 1} / ${sections.length}`;
  if (nowLabel) nowLabel.textContent = label;
  if (nowCount) nowCount.textContent = count;
  if (mobileLabel) mobileLabel.textContent = label;
  if (mobileCount) mobileCount.textContent = count;
}

let scrollQueued = false;
function updateScrollUI() {
  scrollQueued = false;
  const y = window.scrollY || 0;
  let idx = 0;
  for (let i = 0; i < sections.length; i++) if (y >= sections[i].offsetTop - 2) idx = i;
  setActive(idx);
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = clamp(y / max, 0, 1);
  if (railFill) railFill.style.height = `${(p * 100).toFixed(2)}%`;
  if (mobileFill) mobileFill.style.width = `${(p * 100).toFixed(2)}%`;
  const cursor = $("#cup-cursor");
  if (cursor) cursor.style.setProperty("--fill", `${Math.round(p * 100)}%`);
}
function onScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScrollUI);
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });

/* --------------------------------------------------------------- aromas */

const aromaButtons = $$(".aroma");
const aromaNote = $("#aroma-note");
const noteText = (i) => AROMAS[i]?.note || "";

function setAroma(idx, { persist = true, announce = true } = {}) {
  idx = clamp(Number(idx) || 0, 0, AROMAS.length - 1);
  state.aroma = idx;
  aromaButtons.forEach((b, i) => b.setAttribute("aria-pressed", i === idx ? "true" : "false"));
  if (aromaNote && announce) aromaNote.textContent = noteText(idx);
  state.world?.setAromaIndex(idx);
  if (persist) saveStore({ aroma: idx });
  if (state.pass) renderPass({ ...state.pass, aroma: idx });
}
aromaButtons.forEach((b) => b.addEventListener("click", () => setAroma(b.dataset.aroma)));

/* ----------------------------------------------------------- spin the table */

const spinBtn = $("#spin-table");
const spinStatus = $("#spin-status");
let pendingSpin = false;
function doSpin() {
  if (state.world && state.sceneOn) {
    state.world.spinTable();
    pendingSpin = false;
    if (spinStatus) spinStatus.textContent = "La mesa ha girado una vuelta completa.";
    spinBtn?.animate?.(
      [{ transform: "translateY(-2px)" }, { transform: "translateY(0)" }],
      { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" }
    );
  } else pendingSpin = true;
}
spinBtn?.addEventListener("click", doSpin);

/* ------------------------------------------------------------ cup cursor */

const cursor = $("#cup-cursor");
let cursorInit = false;
function enableCursor() {
  if (cursorInit) return;
  cursorInit = true;
  html.classList.add("has-cursor");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
  const draw = () => {
    raf = 0;
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    if (cursor) cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(x - cx) > 0.2 || Math.abs(y - cy) > 0.2) raf = requestAnimationFrame(draw);
  };
  document.addEventListener("pointermove", (ev) => {
    x = ev.clientX; y = ev.clientY;
    if (!raf) raf = requestAnimationFrame(draw);
    cursor?.classList.remove("is-out");
    const hit = ev.target.closest?.("a, button, [role='button']");
    cursor?.classList.toggle("is-link", Boolean(hit));
  }, { passive: true });
  document.addEventListener("pointerdown", () => cursor?.classList.add("is-down"), { passive: true });
  document.addEventListener("pointerup", () => cursor?.classList.remove("is-down"), { passive: true });
  document.documentElement.addEventListener("mouseleave", () => cursor?.classList.add("is-out"));
}
function disableCursor() {
  html.classList.remove("has-cursor");
  cursor?.classList.remove("is-link", "is-down", "is-out");
}

/* ----------------------------------------------------------- reservation */

const form = $("#reserve-form");
const passEl = $("#pass");
const fields = {
  name: $("#f-name"), email: $("#f-email"), city: $("#f-city"), date: $("#f-date"), guests: $("#f-guests"),
};
const DATE_FMT = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function isoDate(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function todayISO() { return isoDate(new Date()); }
function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const s = DATE_FMT.format(dt);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function initialDate() {
  const d = new Date(); d.setDate(d.getDate() + 21);
  return isoDate(d);
}
if (fields.date) {
  fields.date.min = todayISO();
  fields.date.value = initialDate();
}
if (fields.name) fields.name.maxLength = 60;
if (fields.email) fields.email.maxLength = 120;

const validators = {
  name: (v) => (v.trim().length >= 2 ? "" : "Escribe tu nombre (mínimo 2 letras)."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Escribe un correo válido, como nombre@dominio.com."),
  city: (v) => (v.trim().length >= 2 ? "" : "Indica tu ciudad."),
  date: (v) => (!v ? "Elige una fecha." : v < todayISO() ? "Elige una fecha de hoy en adelante." : ""),
  guests: (v) => (Number(v) >= 2 && Number(v) <= 8 ? "" : "Elige entre 2 y 8 comensales."),
};
function setError(key, msg) {
  const input = fields[key], err = $(`#err-${key}`);
  if (err) err.textContent = msg;
  if (input) {
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
}
function readForm() {
  return {
    name: fields.name.value.trim(), email: fields.email.value.trim(), city: fields.city.value.trim(),
    date: fields.date.value, guests: Number(fields.guests.value),
  };
}
function validateAll() {
  const data = readForm();
  let firstBad = null;
  for (const key of Object.keys(validators)) {
    const msg = validators[key](String(data[key] ?? ""));
    setError(key, msg);
    if (msg && !firstBad) firstBad = fields[key];
  }
  return { data, firstBad };
}
function folioFor(name, date) {
  let h = 2166136261;
  const src = `${name}|${date}|${state.aroma}|${Date.now()}|${Math.random()}`;
  for (let i = 0; i < src.length; i++) { h ^= src.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `MT-${(h >>> 0).toString(36).toUpperCase().padStart(5, "0").slice(-5)}`;
}

function renderPass(pass) {
  if (!passEl) return;
  state.pass = pass;
  const aroma = AROMAS[clamp(pass.aroma, 0, AROMAS.length - 1)];
  $("#pass-folio").textContent = pass.folio;
  $("#pass-name").textContent = pass.name;
  $("#pass-date").textContent = prettyDate(pass.date);
  $("#pass-city").textContent = pass.city;
  $("#pass-guests").textContent = `${pass.guests} ${pass.guests === 1 ? "comensal" : "comensales"}`;
  $("#pass-aroma").textContent = `${aroma.label} — ${aroma.note}`;
  passEl.hidden = false;
  form.hidden = true;
}

function showForm({ focus = false } = {}) {
  if (passEl) passEl.hidden = true;
  form.hidden = false;
  if (focus) fields.name?.focus({ preventScroll: true });
}

form?.addEventListener("input", (ev) => {
  const key = ev.target?.name;
  if (key && validators[key]) {
    const msg = validators[key](fields[key].value);
    setError(key, msg);
  }
  saveStore({ form: readForm() });
});
form?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const { data, firstBad } = validateAll();
  if (firstBad) { firstBad.focus({ preventScroll: true }); return; }
  const pass = { ...data, aroma: state.aroma, folio: folioFor(data.name, data.date) };
  saveStore({ form: data, pass });
  renderPass(pass);
  passEl?.focus({ preventScroll: true });
  passEl?.scrollIntoView({ block: "nearest", behavior: reduces ? "auto" : "smooth" });
});
$("#edit-pass")?.addEventListener("click", () => {
  saveStore({ pass: null });
  state.pass = null;
  showForm({ focus: true });
});

/* calendar file (.ics), generated in the browser */
function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
$("#ics-pass")?.addEventListener("click", () => {
  const p = state.pass; if (!p) return;
  const aroma = AROMAS[clamp(p.aroma, 0, AROMAS.length - 1)];
  const day = p.date.replaceAll("-", "");
  const start = `${day}T190000`, end = `${day}T203000`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Moutai Porcelana Demo//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${p.folio}@moutai-demo.example`, `DTSTAMP:${stamp}`, `DTSTART:${start}`, `DTEND:${end}`,
    `SUMMARY:${icsEscape("Cata privada Kweichow Moutai (demo) — " + p.name)}`,
    `LOCATION:${icsEscape(p.city)}`,
    `DESCRIPTION:${icsEscape(`Pase ${p.folio}. ${p.guests} comensales. Aroma elegido: ${aroma.label}. ${aroma.note} Ejercicio de demostración: no es una reserva real.`)}`,
    "END:VEVENT", "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${p.folio}-cata-moutai.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
});

/* restore a previous session (aroma + form + pass if still valid) */
function restore() {
  const saved = loadStore();
  if (Number.isInteger(saved.aroma) && saved.aroma >= 0 && saved.aroma < AROMAS.length) state.aroma = saved.aroma;
  setAroma(state.aroma, { persist: false, announce: true });
  if (saved.form && typeof saved.form === "object") {
    for (const k of Object.keys(fields)) {
      if (saved.form[k] != null && k in fields) fields[k].value = String(saved.form[k]);
    }
    if (!fields.date.value || fields.date.value < todayISO()) fields.date.value = initialDate();
  }
  if (saved.pass && saved.pass.folio && saved.pass.date >= todayISO()) {
    // only restore a pass whose data still validates
    let ok = true;
    for (const key of ["name", "email", "city", "date", "guests"]) if (validators[key](String(saved.pass[key] ?? ""))) ok = false;
    if (ok) renderPass(saved.pass);
  }
}

/* ------------------------------------------------------------ WebGL scene */

function fallback(reason) {
  if (reason && reason !== "reduced") console.warn("Escena no disponible:", reason);
  html.classList.remove("stage-mode", "booting", "scene-on");
  html.classList.add("no-webgl");
  disableCursor();
  window.__ready = true;
}

async function initScene() {
  if (reduces) { window.__ready = true; return; }
  try {
    const mod = await import("./world.js");
    const coarse = window.matchMedia("(pointer: coarse)").matches || innerWidth < 900;
    const world = new mod.PorcelainWorld({
      canvas: $("#stage"),
      hdriUrl: "/assets/studio_small_03/studio_small_03_1k.hdr",
      quality: coarse ? "low" : "high",
      aroma: AROMAS[state.aroma]?.id ?? "vainilla",
    });
    world.setSections(sections);
    world.setAromaIndex(state.aroma);
    await world.init();
    state.world = world;
    state.sceneOn = true;
    window.__world = world;
    html.classList.remove("booting");
    html.classList.add("scene-on");
    world.start();
    enableCursor();
    if (pendingSpin) setTimeout(doSpin, 650);
    // wait two painted frames before telling capture tools the frame is final
    requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
  } catch (err) {
    fallback(err?.message || "webgl");
  }
}

/* ------------------------------------------------------------------ boot */

restore();
updateScrollUI();
window.addEventListener("load", () => { updateScrollUI(); }, { once: true });
initScene();
