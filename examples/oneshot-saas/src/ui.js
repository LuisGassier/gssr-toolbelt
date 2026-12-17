// Interfaz real del sitio: reloj de la semana, recibo + cotizador, guiones, boleta y menú.
import { SHOWS, SPONSORS, DAYS, DAY_LABEL, COLORS, WEEKS, RATE_PER_MENTION, WHATSAPP_LINK, MAIL_DEMO } from "./data.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mxn = (n) => "$" + Math.round(n).toLocaleString("es-MX");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHIP = { rosa: ["#C2006A", "#ffffff"], cobalto: ["#2146C9", "#ffffff"] };
const chipBg = (c) => (CHIP[c] ? CHIP[c][0] : COLORS[c]);
const chipFg = (c) => (CHIP[c] ? CHIP[c][1] : "#12182E");

/* ------------------------------------------------------------------ estado */
const LS_SPONSORS = "cc-demo-sponsors-v1";
const LS_BOLETA = "cc-boleta-v1";

function defaultSponsors() {
  const arr = Array(SHOWS.length).fill(null);
  for (const s of SPONSORS) arr[s.show] = { ...s, custom: false };
  return arr;
}
let sponsors = defaultSponsors();
try {
  const raw = localStorage.getItem(LS_SPONSORS);
  if (raw) {
    const saved = JSON.parse(raw);
    if (Array.isArray(saved) && saved.length === SHOWS.length) sponsors = saved;
  }
} catch { /* localStorage bloqueado: seguimos en memoria */ }
export function getSponsor(i) { return sponsors[i] || null; }

function saveSponsors() {
  try { localStorage.setItem(LS_SPONSORS, JSON.stringify(sponsors)); return true; }
  catch { return false; }
}

export function showMentions(i) {
  const sh = SHOWS[i], sp = sponsors[i];
  if (!sp) return 0;
  if (sp.custom) return sp.mentionsPerMonth;
  return sh.mentionTimes.length * sh.days.length * WEEKS;
}
export function showAmount(i) {
  const sp = sponsors[i];
  if (!sp) return 0;
  return sp.amount;
}
export function sponsorStatus(i) {
  const sp = sponsors[i];
  if (!sp) return null;
  if (sp.custom) return "acuerdo demo";
  return sp.status;
}

function daysText(days) {
  if (days.length === 7) return "todos los días";
  if (days.length === 6) return "lunes a sábado";
  if (days.length === 5 && days.every((d, k) => d === k)) return "lunes a viernes";
  const names = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
  const ns = days.map((d) => names[d]);
  return ns.length === 1 ? ns[0] : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1];
}

/* ------------------------------------------------------------------ menú móvil */
function initMenu() {
  const btn = $("#menuBtn"), sheet = $("#menuSheet"), close = $("#menuClose");
  if (!btn || !sheet) return;
  let lastFocus = null;
  const focusables = () => $$("a[href],button:not([disabled])", sheet).filter((e) => e.offsetParent !== null);
  const open = () => {
    lastFocus = document.activeElement;
    sheet.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    (focusables()[0] || close).focus();
  };
  const shut = (restore = true) => {
    if (sheet.hidden) return;
    sheet.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (restore) (lastFocus && lastFocus !== document.body ? lastFocus : btn).focus();
  };
  btn.addEventListener("click", () => (sheet.hidden ? open() : shut()));
  close.addEventListener("click", () => shut());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) shut(); });
  sheet.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); shut(); }
    if (e.key === "Tab") {
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$("a", sheet).forEach((a) => a.addEventListener("click", () => shut(false)));
}

/* ------------------------------------------------------------------ el reloj */
const wheelState = { day: 0, sel: 0 };
const th = (h) => (h - 12) * 15;
const pol = (r, a) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];
function arcPath(r, a0, a1) {
  const [x0, y0] = pol(r, a0), [x1, y1] = pol(r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
function showsForDay(day) {
  return SHOWS.filter((s) => s.days.includes(day)).sort((a, b) => a.start - b.start);
}
function renderArcs(day, sel, animate) {
  const g = $("#wheelArcs");
  if (!g) return;
  const list = showsForDay(day);
  let html = "";
  for (const s of list) {
    const a0 = th(s.start) + 2.2, a1 = th(s.end) - 2.2;
    const isSel = s.i === sel;
    const w = isSel ? 54 : 40;
    html += `<path d="${arcPath(190, a0, a1)}" fill="none" stroke="#12182E" stroke-width="${w + 8}" stroke-linecap="butt" opacity=".92"/>`;
    html += `<path d="${arcPath(190, a0, a1)}" fill="none" stroke="${COLORS[s.color]}" stroke-width="${w}" stroke-linecap="butt"/>`;
    html += `<path d="${arcPath(202, a0 + 2, a1 - 2)}" fill="none" stroke="#fff" stroke-width="4" opacity="${isSel ? 0.45 : 0.26}" stroke-linecap="round"/>`;
    if (isSel) {
      const [dx, dy] = pol(160, th(s.start + (s.end - s.start) / 2));
      html += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="10" fill="#12182E"/><circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="#E3F23B"/>`;
    }
  }
  g.innerHTML = html;
  if (animate && !reduceMotion() && g.animate) {
    g.animate([{ opacity: 0.15, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
  }
}

function sponsorLine(show) {
  const i = show.i, sp = sponsors[i];
  if (!sp) return `<div><dt>Patrocina</dt><dd>Espacio libre · sin patrocinio este mes</dd></div>`;
  if (sp.custom) {
    return `<div><dt>Patrocina (acuerdo demo)</dt><dd>${esc(sp.name)} · ${sp.mentionsPerMonth} menciones al mes</dd></div>
            <div><dt>Cuándo</dt><dd>${sp.perDay} ${sp.perDay === 1 ? "mención" : "menciones"} al día · ${daysText(sp.days)}</dd></div>`;
  }
  const times = show.mentionTimes.join(" y ");
  return `<div><dt>Patrocina</dt><dd>${esc(sp.name)}</dd></div>
          <div><dt>Menciones</dt><dd>${times} · ${daysText(show.days)}</dd></div>`;
}

function renderWheel(animate = true) {
  const day = wheelState.day, sel = wheelState.sel;
  $$(".day-tab").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.day === day)));
  const list = showsForDay(day);
  const listEl = $("#dayList");
  listEl.innerHTML = list.map((s) =>
    `<button type="button" class="blk" data-show="${s.i}" aria-pressed="${s.i === sel}" style="--c:${chipBg(s.color)};--t:${chipFg(s.color)}">
      <span class="bhr">${s.hr}</span><span class="bt"><b>${esc(s.title)}</b><small>${esc(s.loc)}</small></span></button>`).join("");
  const show = SHOWS[sel] || list[0];
  const ficha = $("#ficha");
  if (ficha && show) {
    ficha.innerHTML = `<div class="ficha-top"><span class="ficha-hr">${show.hr} – ${show.endHr}</span><span class="ficha-dot" style="--c:${COLORS[show.color]}"></span></div>
      <h3 class="ficha-title">${esc(show.title)}</h3>
      <p class="ficha-loc">Locuta: <b>${esc(show.loc)}</b></p>
      <p class="ficha-desc">${esc(show.desc)}</p>
      <dl class="ficha-sp">${sponsorLine(show)}</dl>`;
  }
  const d = DAYS[day];
  const wcDay = $(".wc-day"), wcDate = $(".wc-date"), wcLive = $("#wcLive");
  if (wcDay) wcDay.textContent = d.name.toUpperCase();
  if (wcDate) wcDate.textContent = `${d.date} · semana 2`;
  if (wcLive && show) wcLive.innerHTML = `<i></i>AL AIRE · ${show.hr} ${esc(show.title)}`;
  renderArcs(day, sel, animate);
  if (window.__cast && window.__cast.refresh) window.__cast.refresh();
}

function initWheel() {
  const tabs = $("#dayTabs"), listEl = $("#dayList");
  if (!tabs) return;
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest(".day-tab");
    if (!b) return;
    wheelState.day = +b.dataset.day;
    const list = showsForDay(wheelState.day);
    if (!list.some((s) => s.i === wheelState.sel)) wheelState.sel = list[0].i;
    renderWheel(true);
  });
  listEl.addEventListener("click", (e) => {
    const b = e.target.closest(".blk");
    if (!b) return;
    wheelState.sel = +b.dataset.show;
    renderWheel(false);
  });
  window.__wheelAPI = {
    getState: () => ({ ...wheelState }),
    showsForDay,
    selectShow(i) {
      const list = showsForDay(wheelState.day);
      if (!list.some((s) => s.i === i)) return;
      wheelState.sel = i;
      renderWheel(false);
    },
    isValidRay(i) { return showsForDay(wheelState.day).some((s) => s.i === i); },
  };
}

/* ------------------------------------------------------------------ patrocinios: recibo + cotizador */
function statusLabel(sp) {
  if (!sp) return null;
  if (sp.custom) return "demo";
  return sp.status;
}

function renderReceipt() {
  const rowsEl = $("#receiptRows");
  if (!rowsEl) return;
  let total = 0, mentions = 0, count = 0, canje = 0, porPagar = 0;
  rowsEl.innerHTML = SHOWS.map((s) => {
    const sp = sponsors[s.i];
    if (!sp) return `<div class="rrow none"><span class="r-main"><b>Sin patrocinio</b><small>${esc(s.title)} · ${s.hr}</small></span><span class="r-m">—</span><span class="r-a">$0</span></div>`;
    const m = showMentions(s.i), a = showAmount(s.i);
    total += a; mentions += m; count++;
    if (!sp.custom && sp.canje) canje += sp.canje;
    if (!sp.custom && sp.status === "por pagar") porPagar++;
    const st = statusLabel(sp);
    return `<div class="rrow${sp.custom ? " changed" : ""}"><span class="r-main"><b>${esc(sp.name)}</b><small>${esc(s.title)} · ${s.hr} · ${esc(st)}</small></span><span class="r-m">${m}</span><span class="r-a">${mxn(a)}</span></div>`;
  }).join("");
  const tot = $("#receiptTotals");
  if (tot) {
    tot.innerHTML = `<div><span>Patrocinadores</span><b>${count}</b></div>
      <div><span>Menciones al mes</span><b>${mentions}</b></div>
      <div class="big"><span>Al mes</span><b>${mxn(total)}</b></div>`;
  }
  const foot = $("#receipt .rc-foot");
  if (foot) {
    const parts = [];
    if (canje) parts.push(`Incluye ${mxn(canje)} en canje (Taller El Tornillo)`);
    if (porPagar) parts.push(`${porPagar} pagaré por cobrar`);
    foot.textContent = `${parts.length ? parts.join(" · ") + " · " : ""}Datos de muestra${sponsors.some((x) => x && x.custom) ? ", con cambios hechos en la demo" : ""}: este recibo no cobra nada.`;
  }
  if (window.__cast && window.__cast.refreshBacks) window.__cast.refreshBacks();
}

function initCotizador() {
  const form = $("#cotForm");
  if (!form) return;
  const nameEl = $("#cotName"), blockEl = $("#cotBlock"), perEl = $("#cotPerDay"), daysEl = $("#cotDays");
  const outM = $("#cotMentions"), outP = $("#cotPrice"), hint = $("#cotHint"), live = $("#cotLive");
  const calc = () => {
    const per = +perEl.value, days = +daysEl.value;
    const mentions = per * days * WEEKS;
    const price = mentions * RATE_PER_MENTION;
    outM.textContent = mentions;
    outP.textContent = mxn(price);
    const show = SHOWS[+blockEl.value];
    hint.textContent = `Dentro de ${show.title} (${show.hr}–${show.endHr}), ${daysText(show.days.slice(0, days))}. Tarifa de muestra: ${mxn(RATE_PER_MENTION)} por mención, ${WEEKS} semanas al mes.`;
    return { mentions, price };
  };
  form.addEventListener("input", calc);
  form.addEventListener("submit", (e) => { e.preventDefault(); $("#cotAdd").click(); });
  $("#cotAdd").addEventListener("click", () => {
    const { mentions, price } = calc();
    const show = SHOWS[+blockEl.value];
    const name = nameEl.value.trim() || "Patrocinador de muestra";
    const days = +daysEl.value;
    sponsors[show.i] = {
      show: show.i, name, rubro: "Demo", note: "Acuerdo armado en el cotizador de muestra",
      amount: price, status: "acuerdo demo", canje: 0, custom: true,
      mentionsPerMonth: mentions, perDay: +perEl.value, days: Array.from({ length: days }, (_, k) => k),
    };
    const saved = saveSponsors();
    renderReceipt();
    renderWheel(false);
    live.textContent = `Listo: ${name} entra a ${show.title} con ${mentions} menciones al mes por ${mxn(price)}.${saved ? "" : " No se pudo guardar en este navegador; el cambio vive solo en esta página."}`;
  });
  $("#cotReset").addEventListener("click", () => {
    sponsors = defaultSponsors();
    try { localStorage.removeItem(LS_SPONSORS); } catch { /* nada */ }
    renderReceipt();
    renderWheel(false);
    live.textContent = "Recibo de muestra restaurado: 7 patrocinadores, 164 menciones y $5,230 al mes.";
  });
  calc();
}

/* ------------------------------------------------------------------ guiones: pestañas */
function initTabs() {
  const list = $("#scriptTabs");
  if (!list) return;
  const tabs = $$('[role="tab"]', list);
  const select = (tab, focus = true) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, idx) => {
    t.addEventListener("click", () => select(t, false));
    t.addEventListener("keydown", (e) => {
      let n = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") n = tabs[(idx + 1) % tabs.length];
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = tabs[(idx - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
}

/* ------------------------------------------------------------------ boleta */
function initBoleta() {
  const form = $("#boletaForm"), success = $("#boletaSuccess"), savedBox = $("#boletaSaved"), restore = $("#boletaRestore");
  if (!form) return;
  const fields = {
    radio: $("#fRadio"), nombre: $("#fName"), papel: $("#fRole"), estado: $("#fState"),
    contacto: $("#fContact"), mensaje: $("#fMsg"),
  };
  const submit = $("#boletaSubmit");
  const errorsBox = $("#formErrors");
  const labelSubmit = submit.textContent;
  let lastPayload = null;

  const ERR_IDS = { radio: "eRadio", nombre: "eName", contacto: "eContact" };
  const setErr = (id, msg) => {
    const input = fields[id], err = $("#" + ERR_IDS[id]);
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg || "";
  };
  const clearErrors = () => { ["radio", "nombre", "contacto"].forEach((k) => setErr(k, "")); };

  function validate() {
    const errs = [];
    const radio = fields.radio.value.trim();
    const nombre = fields.nombre.value.trim();
    const contacto = fields.contacto.value.trim();
    if (radio.length < 2) errs.push({ id: "radio", msg: "Escribe el nombre de tu radio (mínimo 2 letras)." });
    if (nombre.length < 2) errs.push({ id: "nombre", msg: "Escribe tu nombre para saber quién pide la prueba." });
    if (!contacto) errs.push({ id: "contacto", msg: "Hace falta un WhatsApp de 10 dígitos o un correo." });
    else {
      const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contacto);
      const digits = contacto.replace(/\D/g, "");
      const isPhone = /^[\d\s+().-]+$/.test(contacto) && (digits.length === 10 || (digits.length === 12 && digits.startsWith("52")));
      if (!isMail && !isPhone) errs.push({ id: "contacto", msg: "No parece correo ni WhatsApp de 10 dígitos. Escribe algo como 55 1234 5678 o nombre@radio.mx." });
    }
    return errs;
  }

  function showErrors(errs) {
    clearErrors();
    errs.forEach((e) => {
      if (e.id in fields) setErr(e.id, e.msg);
    });
    errorsBox.innerHTML = `<b>Revisa lo que falta</b><ul>${errs.map((e) => `<li><a href="#${e.id in fields ? fields[e.id].id : ""}">${esc(e.msg)}</a></li>`).join("")}</ul>`;
    errorsBox.hidden = false;
    errorsBox.focus();
  }

  function payloadFromForm(folio) {
    const dolores = $$('input[name="dolor"]:checked', form).map((c) => c.value);
    return {
      folio, radio: fields.radio.value.trim(), nombre: fields.nombre.value.trim(), papel: fields.papel.value,
      estado: fields.estado.value || "Sin especificar", contacto: fields.contacto.value.trim(),
      dolor: dolores, mensaje: fields.mensaje.value.trim(), fecha: new Date().toISOString(),
    };
  }

  function summaryText(d) {
    const l = [
      `BOLETA CUADRO CHICO (demo) · Folio ${d.folio}`,
      `Radio: ${d.radio}`,
      `Pide: ${d.nombre} (${d.papel})`,
      `Estado: ${d.estado}`,
      `Contacto: ${d.contacto}`,
    ];
    if (d.dolor && d.dolor.length) l.push(`Le duele: ${d.dolor.join(", ")}`);
    if (d.mensaje) l.push(`Mensaje: ${d.mensaje}`);
    l.push("Quiero probar Cuadro Chico 15 días (sitio demo, datos de muestra).");
    return l.join("\n");
  }

  function showSuccess(d) {
    lastPayload = d;
    form.hidden = true;
    if ($("#boletaNext")) $("#boletaNext").hidden = true;
    savedBox.hidden = true;
    success.hidden = false;
    $("#okFolio").textContent = `folio ${d.folio}`;
    $("#okContact").textContent = d.contacto;
    $("#okWa").href = `${WHATSAPP_LINK}?text=${encodeURIComponent("Hola, soy " + d.nombre + " de " + d.radio + " (" + d.papel + "). Quiero probar Cuadro Chico 15 días. Folio " + d.folio + " (demo).")}`;
    const rows = [
      ["Radio", d.radio], ["Pide", `${d.nombre} · ${d.papel}`], ["Estado", d.estado],
      ["Contacto", d.contacto], ["Le duele", (d.dolor && d.dolor.length) ? d.dolor.join(", ") : "Todavía no sabe"],
    ];
    if (d.mensaje) rows.push(["Mensaje", d.mensaje]);
    $("#okData").innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    $("#okMsg").textContent = "";
    success.focus();
  }

  // errores inline: limpiar al corregir
  ["radio", "nombre", "contacto"].forEach((k) => {
    fields[k].addEventListener("input", () => {
      if (fields[k].getAttribute("aria-invalid") === "true") setErr(k, "");
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { showErrors(errs); return; }
    errorsBox.hidden = true;
    clearErrors();
    submit.disabled = true;
    submit.textContent = "Engrapando tu boleta…";
    form.setAttribute("aria-busy", "true");
    const folio = "CC-2026-" + String(1000 + Math.floor(Math.random() * 9000));
    const data = payloadFromForm(folio);
    const finish = () => {
      submit.disabled = false;
      submit.textContent = labelSubmit;
      form.removeAttribute("aria-busy");
      let saved = true;
      try { localStorage.setItem(LS_BOLETA, JSON.stringify(data)); } catch { saved = false; }
      showSuccess(data);
      if (!saved) $("#okMsg").textContent = "No se pudo guardar en este navegador; copia tu boleta antes de cerrar la página.";
    };
    if (reduceMotion()) finish();
    else setTimeout(finish, 900);
  });

  $("#okAgain").addEventListener("click", () => {
    form.reset();
    clearErrors();
    errorsBox.hidden = true;
    success.hidden = true;
    form.hidden = false;
    if ($("#boletaNext")) $("#boletaNext").hidden = false;
    savedBox.hidden = true;
    fields.radio.focus();
  });

  $("#okCopy").addEventListener("click", async () => {
    if (!lastPayload) return;
    const text = summaryText(lastPayload), msg = $("#okMsg");
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else throw new Error("no clipboard");
      msg.textContent = "Boleta copiada al portapapeles.";
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        msg.textContent = ok ? "Boleta copiada al portapapeles." : "No se pudo copiar sola. Tu boleta está guardada en este navegador; también puedes mandarla por WhatsApp.";
      } catch { msg.textContent = "No se pudo copiar sola. Tu boleta está guardada en este navegador; también puedes mandarla por WhatsApp."; }
    }
  });

  // boleta guardada
  let savedData = null;
  try {
    const raw = localStorage.getItem(LS_BOLETA);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.folio && d.radio) { savedData = d; savedBox.hidden = false; }
    }
  } catch { /* nada */ }
  restore.addEventListener("click", () => { if (savedData) showSuccess(savedData); });
}

/* ------------------------------------------------------------------ init */
export function initUI() {
  document.documentElement.classList.add("js");
  initMenu();
  initWheel();
  initTabs();
  renderReceipt();
  initCotizador();
  initBoleta();
  renderWheel(false);
}
