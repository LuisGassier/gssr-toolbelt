// El Mandado — interacción del puesto (sin librerías)
import './style.css';
import { cardBackG, foodG, bottleG } from './art.js';

const D = JSON.parse(document.getElementById('datos').textContent);
const F = D.foods, W = D.wines;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '$' + Number(n).toLocaleString('es-MX');
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const reduce = () => RM.matches;

const CARTA_NUM = { tacos: '01', quesadillas: '02', carnitas: '03', compa: '04', mariscos: '05', birria: '06', pozole: '07', guera: '08', consentida: '09', rocio: '10', prieto: '11', espumosa: '12' };

/* ───────────── utilidades de datos ───────────── */
const shortName = (f) => f.name.replace(/ \(.*\)/, '').replace(' con consommé', '').replace(' con tostadas', '');
function fmtQty(f, q) {
  if (f.id === 'carnitas') {
    const whole = Math.floor(q + 1e-9), half = Math.abs(q - whole - 0.5) < 1e-6;
    return `${whole > 0 ? whole : ''}${half ? '½' : whole === 0 ? '0' : ''} kg`;
  }
  return `${q} ${q === 1 ? f.unidad : f.unidadPl}`;
}
const bottlesFor = (f, q) => Math.max(1, Math.ceil(q / f.cap - 1e-9));
const stripSvg = (s) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

/* ───────────── carrito (mandado) ───────────── */
const LS_KEY = 'el-mandado-bolsa-v1';
let cart = [];
try { const raw = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); if (Array.isArray(raw)) cart = raw.filter((x) => x && W[x.wine] && typeof x.bottles === 'number' && x.bottles > 0); } catch { cart = []; }
const saveCart = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(cart)); } catch { /* sin almacenamiento: la bolsa vive en esta visita */ } };
const cartCount = () => cart.reduce((n, it) => n + it.bottles, 0);
const cartTotal = () => cart.reduce((n, it) => n + it.price, 0);
const bagCount = $('#bag-count'), listaItems = $('#lista-items'), listaEmpty = $('#lista-empty'), listaTotal = $('#lista-total'), totalEl = $('#total'), vaciarBtn = $('#vaciar');

function bumpBag() {
  bagCount.classList.remove('bump');
  void bagCount.offsetWidth;
  if (!reduce()) bagCount.classList.add('bump');
  setTimeout(() => bagCount.classList.remove('bump'), 260);
}

function addItem({ key, kind, food = null, qty = null, wine, bottles, unit, title, note }) {
  const found = cart.find((x) => x.key === key);
  if (found) { found.bottles += bottles; found.price = found.unit * found.bottles; }
  else cart.push({ key, kind, food, qty, wine, bottles, unit, price: unit * bottles, title, note });
  saveCart(); renderCart(); bumpBag();
}

function renderCart(refocus) {
  const count = cartCount();
  bagCount.textContent = String(count);
  listaItems.innerHTML = cart.map((it) => `<li class="item" data-key="${it.key}">
      <span class="item__name">${it.title}</span>
      <span class="item__note">${it.note}</span>
      <span class="item__side">
        <span class="item__price">${money(it.price)}</span>
        <span class="item__ctrls">
          <button type="button" class="item__btn" data-act="dec" data-key="${it.key}" aria-label="Quitar una botella de ${it.title}" ${it.bottles <= 1 ? 'disabled' : ''}>−</button>
          <span class="item__n" aria-hidden="true">${it.bottles}</span>
          <button type="button" class="item__btn" data-act="inc" data-key="${it.key}" aria-label="Agregar una botella a ${it.title}">+</button>
        </span>
      </span>
      <button type="button" class="item__rm" data-act="rm" data-key="${it.key}">Quitar todo</button>
    </li>`).join('');
  const empty = cart.length === 0;
  listaEmpty.hidden = !empty;
  listaTotal.hidden = empty;
  vaciarBtn.hidden = empty;
  totalEl.textContent = money(cartTotal());
  if (refocus) {
    const el = listaItems.querySelector(`[data-act="${refocus.act}"][data-key="${refocus.key}"]:not(:disabled)`) || listaItems.querySelector('[data-act="inc"]') || listaItems.querySelector('.item__rm') || $('#lista-empty a');
    if (el) { if (el.tagName === 'A') el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: false }); }
  }
}

listaItems.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const { act, key } = btn.dataset;
  const i = cart.findIndex((x) => x.key === key);
  if (i < 0) return;
  const it = cart[i];
  if (act === 'inc') { it.bottles++; it.price = it.unit * it.bottles; }
  if (act === 'dec' && it.bottles > 1) { it.bottles--; it.price = it.unit * it.bottles; }
  if (act === 'rm') cart.splice(i, 1);
  saveCart(); renderCart(act === 'rm' ? null : { act, key }); bumpBag();
});
vaciarBtn.addEventListener('click', () => {
  cart = []; saveCart(); renderCart(); bumpBag();
  const a = $('#lista-empty a'); if (a) { a.setAttribute('tabindex', '-1'); a.focus(); }
});

function addWine(id, qtyBottles = 1, quiet = false) {
  const w = W[id];
  addItem({ key: 'w:' + id, kind: 'wine', wine: id, bottles: qtyBottles, unit: w.price, title: `${w.name} × ${qtyBottles}`, note: `${w.tipo} · botella de 750 ml` });
  if (!quiet) announce(`Se agregó ${w.name} a tu mandado.`);
}
function addPairing(foodId, qtyOverride = null, quiet = false) {
  const f = F[foodId]; if (!f) return;
  const w = W[f.wine];
  const q = qtyOverride ?? f.def;
  const bottles = bottlesFor(f, q);
  addItem({ key: `p:${f.id}:${q}`, kind: 'pair', food: f.id, qty: q, wine: f.wine, bottles, unit: w.price, title: `${shortName(f)} (${fmtQty(f, q)}) → ${w.name}`, note: `${bottles} × ${w.name} · ${w.tipo}` });
  if (!quiet) announce(`Se agregó a tu mandado: ${fmtQty(f, q)} de ${shortName(f)} con ${bottles} ${bottles === 1 ? 'botella' : 'botellas'} de ${w.name}.`);
}

/* ───────────── anuncios ───────────── */
const live = $('#canto-live');
function announce(msg) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); }

/* ───────────── tarjetas traseras ───────────── */
$('#back-food').innerHTML = cardBackG({ w: 240, h: 286 });
$('#back-wine').innerHTML = cardBackG({ w: 240, h: 286 });

/* ───────────── acto 1: el canto ───────────── */
const app = $('#canto-app');
let sel = null, qty = 0;
const slotFood = $('#slot-food'), slotWine = $('#slot-wine'), stampCanto = $('#stamp-canto');
const ticket = $('#ticket'), tFolio = $('#t-folio'), tAntojo = $('#t-antojo'), tWine = $('#t-wine'), tCalc = $('#t-calc'), tWhy = $('#t-why'), tTotal = $('#t-total'), tStamp = $('#t-stamp');
const qtyMinus = $('#qty-minus'), qtyPlus = $('#qty-plus'), qtyVal = $('#qty-val'), qtyRule = $('#qty-rule'), addCanto = $('#add-canto'), resetCanto = $('#reset-canto');
const backFoodHTML = slotFood.innerHTML, backWineHTML = slotWine.innerHTML;
let folio = String(1000 + Math.floor(Math.random() * 9000));

function setFolio() {
  folio = String(1000 + Math.floor(Math.random() * 9000));
  tFolio.textContent = 'FOLIO ' + folio;
  const ff = $('#form-folio'); if (ff) ff.textContent = folio;
}
setFolio();

function renderFoodFace() {
  const f = F[sel];
  const num = String(Object.keys(F).indexOf(sel) + 1).padStart(2, '0');
  slotFood.dataset.empty = 'false';
  slotFood.innerHTML = `<div class="facecard facecard--food" style="--tone:${f.tone}">
    <span class="facecard__band"></span><span class="facecard__num">${num}</span>
    <div class="facecard__pic"><svg viewBox="0 0 340 270" aria-hidden="true">${foodG(f.id)}</svg></div>
    <span class="facecard__cap">${f.carta.toUpperCase()}</span>
    <span class="facecard__sub" id="face-food-sub">${fmtQty(f, qty)}</span>
  </div>`;
}
function renderWineFace(animate) {
  const f = F[sel], w = W[f.wine], n = bottlesFor(f, qty);
  slotWine.dataset.empty = 'false';
  slotWine.innerHTML = `<div class="facecard facecard--wine" style="--tone:${w.label}">
    <span class="facecard__band"></span><span class="facecard__num">${CARTA_NUM[w.id]}</span>
    <div class="facecard__pic"><svg viewBox="-8 -4 156 440" aria-hidden="true">${bottleG(w.id)}</svg></div>
    <span class="facecard__cap">${w.name.toUpperCase()}</span>
    <span class="facecard__sub">${w.tipo} · ${money(w.price)}</span>
    <span class="facecard__price">×${n}</span>
  </div>`;
  slotWine.classList.remove('is-slam'); void slotWine.offsetWidth;
  if (animate && !reduce()) slotWine.classList.add('is-slam');
}

function updateTicket(animate) {
  if (!sel) return;
  const f = F[sel], w = W[f.wine], n = bottlesFor(f, qty), total = n * w.price;
  tAntojo.textContent = `${fmtQty(f, qty).toUpperCase()} DE ${shortName(f).toUpperCase()}`;
  tWine.textContent = `${w.name.toUpperCase()} · ${w.tipo.toUpperCase()}`;
  tCalc.innerHTML = `<span>${n} ${n === 1 ? 'BOTELLA' : 'BOTELLAS'} × ${money(w.price)}</span><span>${money(total)}</span>`;
  tWhy.textContent = `“${f.why}”`;
  tTotal.textContent = money(total);
  tStamp.classList.add('is-on');
  stampCanto.classList.remove('is-on'); void stampCanto.offsetWidth;
  if (animate && !reduce()) { stampCanto.classList.add('is-on'); }
  else stampCanto.style.opacity = '1';
  ticket.classList.remove('is-printing'); void ticket.offsetWidth;
  if (animate && !reduce()) ticket.classList.add('is-printing');
}

function selectFood(id, { fromHero = false } = {}) {
  if (!F[id]) return;
  sel = id; qty = F[id].def;
  $$('.pick', app).forEach((b) => b.setAttribute('aria-pressed', b.dataset.pick === id ? 'true' : 'false'));
  $$('.tabla-cantos tbody tr').forEach((tr) => { const on = tr.dataset.row === id; tr.classList.toggle('is-on', on); if (on) tr.setAttribute('aria-current', 'true'); else tr.removeAttribute('aria-current'); });
  slotFood.classList.remove('is-in'); void slotFood.offsetWidth;
  renderFoodFace();
  if (!reduce()) slotFood.classList.add('is-in');
  renderWineFace(true);
  updateTicket(true);
  refreshQtyUI();
  addCanto.disabled = false; resetCanto.hidden = false;
  addCanto.classList.remove('is-done'); addCanto.textContent = 'Agregar a mi mandado';
  const f = F[id], w = W[f.wine], n = bottlesFor(f, qty);
  announce(`Para ${fmtQty(f, qty)} de ${shortName(f)} le va ${w.name}, ${w.tipo.toLowerCase()}: ${n} ${n === 1 ? 'botella' : 'botellas'}, ${money(n * w.price)}. ${f.why}`);
  if (fromHero) setTimeout(() => { const p = app.querySelector(`[data-pick="${id}"]`); if (p) p.focus({ preventScroll: true }); }, 80);
}

function clampQty(f, q) {
  const step = f.step;
  let v = Math.round(q / step) * step;
  v = Math.min(f.max, Math.max(f.min, v));
  return Math.round(v * 100) / 100;
}
function refreshQtyUI() {
  if (!sel) { qtyVal.textContent = '—'; qtyMinus.disabled = true; qtyPlus.disabled = true; qtyRule.textContent = 'La casa calcula una botella por cada porción base.'; return; }
  const f = F[sel], w = W[f.wine], n = bottlesFor(f, qty);
  qtyVal.textContent = fmtQty(f, qty);
  qtyMinus.disabled = qty <= f.min + 1e-9;
  qtyPlus.disabled = qty >= f.max - 1e-9;
  qtyVal.setAttribute('aria-label', `Cantidad: ${fmtQty(f, qty)}`);
  qtyRule.innerHTML = `Regla de la casa: <b>1 botella por cada ${f.capTxt}</b>. Para ${fmtQty(f, qty)} van <b>${n} ${n === 1 ? 'botella' : 'botellas'}</b> de ${w.name} (${money(n * w.price)}).`;
  const sub = $('#face-food-sub'); if (sub) sub.textContent = fmtQty(f, qty);
  const badge = slotWine.querySelector('.facecard__price'); if (badge) badge.textContent = '×' + n;
}
function changeQty(dir) {
  if (!sel) return;
  const f = F[sel];
  const next = clampQty(f, qty + dir * f.step);
  if (next === qty) return;
  qty = next;
  refreshQtyUI();
  updateTicket(false);
  const w = W[f.wine], n = bottlesFor(f, qty);
  announce(`${fmtQty(f, qty)} de ${shortName(f)}: ${n} ${n === 1 ? 'botella' : 'botellas'} de ${w.name}, ${money(n * w.price)}.`);
}

$$('.pick', app).forEach((b) => b.addEventListener('click', () => selectFood(b.dataset.pick)));
qtyMinus.addEventListener('click', () => changeQty(-1));
qtyPlus.addEventListener('click', () => changeQty(1));
addCanto.addEventListener('click', () => {
  if (!sel) return;
  const f = F[sel], w = W[f.wine], n = bottlesFor(f, qty);
  addPairing(f.id, qty, true);
  announce(`Apuntado en tu mandado: ${fmtQty(f, qty)} de ${shortName(f)} con ${n} ${n === 1 ? 'botella' : 'botellas'} de ${w.name}, ${money(n * w.price)}.`);
  addCanto.classList.add('is-done'); addCanto.textContent = '¡Apuntado en la bolsa!';
  setTimeout(() => { addCanto.classList.remove('is-done'); addCanto.textContent = 'Agregar a mi mandado'; }, 1600);
});
resetCanto.addEventListener('click', () => {
  sel = null; qty = 0;
  $$('.pick', app).forEach((b) => b.setAttribute('aria-pressed', 'false'));
  $$('.tabla-cantos tbody tr').forEach((tr) => { tr.classList.remove('is-on'); tr.removeAttribute('aria-current'); });
  slotFood.innerHTML = backFoodHTML; slotWine.innerHTML = backWineHTML;
  slotFood.dataset.empty = 'true'; slotWine.dataset.empty = 'true';
  slotFood.classList.remove('is-in'); slotWine.classList.remove('is-slam');
  stampCanto.classList.remove('is-on'); stampCanto.style.opacity = '';
  tAntojo.textContent = '— ESPERANDO CANTO —'; tWine.textContent = 'Elija una carta'; tCalc.textContent = ''; tWhy.textContent = ''; tTotal.textContent = '$0'; tStamp.classList.remove('is-on');
  addCanto.disabled = true; resetCanto.hidden = true;
  refreshQtyUI();
  announce('Canto borrado. Elija otra carta para volver a cantar.');
  const p = app.querySelector('.pick[aria-pressed="false"]'); if (p) p.focus({ preventScroll: true });
});

/* cartas del hero → el canto */
$$('#tabla-hero .card').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.dataset.canto; if (!F[id]) return;
  e.preventDefault();
  selectFood(id, { fromHero: true });
  const target = $('#canto');
  target.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#canto');
}));

/* botones "agregar" de mesas y botellas */
$$('[data-add-pairing]').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.addPairing; const f = F[id], w = W[f.wine];
  addPairing(id);
  b.classList.add('is-done'); const old = b.textContent; b.textContent = `¡Apuntado! ${fmtQty(f, f.def)} + ${w.name}`;
  setTimeout(() => { b.classList.remove('is-done'); b.textContent = old; }, 1500);
}));
$$('[data-add-wine]').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.addWine; const w = W[id];
  addWine(id);
  b.classList.add('is-done'); const old = b.textContent; b.textContent = `¡Apuntada! ${w.name}`;
  setTimeout(() => { b.classList.remove('is-done'); b.textContent = old; }, 1500);
}));

/* ───────────── acto 2: pasillo horizontal de mesas ───────────── */
const mesasSec = $('#mesas'), mesasTrack = $('#mesas-track'), mesasCount = $('#mesas-count');
const mesasPanels = $$('.mesa', mesasTrack);
const PIN_Q = matchMedia('(min-width: 960px)');
let pinRaf = 0;
function updatePin() {
  pinRaf = 0;
  if (!mesasSec.classList.contains('mesas--pin')) return;
  const total = mesasSec.offsetHeight - innerHeight;
  const top = mesasSec.getBoundingClientRect().top;
  const p = total > 0 ? Math.min(1, Math.max(0, -top / total)) : 0;
  const max = Math.max(0, mesasTrack.scrollWidth - innerWidth);
  mesasTrack.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
  let active = 0, best = 99;
  mesasPanels.forEach((m, i) => {
    const r = m.getBoundingClientRect();
    const c = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
    m.style.setProperty('--px', c.toFixed(3));
    const d = Math.abs(c);
    if (d < best) { best = d; active = i; }
    m.classList.toggle('is-in', d < 0.42);
  });
  mesasCount.textContent = `Mesa ${active + 1} de 4`;
}
function setupPin() {
  const on = PIN_Q.matches && !reduce();
  mesasSec.classList.toggle('mesas--pin', on);
  if (!on) {
    mesasTrack.style.transform = '';
    mesasPanels.forEach((m) => { m.classList.remove('is-in'); m.style.removeProperty('--px'); });
    mesasCount.textContent = '4 mesas';
    mesasSec.style.height = '';
  }
  updatePin();
}
const requestPin = () => { if (!pinRaf) pinRaf = requestAnimationFrame(updatePin); };
addEventListener('scroll', requestPin, { passive: true });
addEventListener('resize', () => { setupPin(); }, { passive: true });
PIN_Q.addEventListener?.('change', setupPin);
RM.addEventListener?.('change', () => { setupPin(); });
setupPin();

/* ───────────── navegación activa ───────────── */
const navLinks = $$('.nav__a');
const secObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const id = en.target.id;
    navLinks.forEach((a) => { const on = a.dataset.nav === id; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  });
}, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
['inicio', 'canto', 'mesas', 'botellas', 'mandado'].forEach((id) => { const el = document.getElementById(id); if (el) secObs.observe(el); });

/* ───────────── acto 4: formulario y pedido ───────────── */
const form = $('#pedido-form'), exito = $('#exito'), eForm = $('#e-form'), eNombre = $('#e-nombre'), eNotas = $('#e-notas');
const fNombre = $('#f-nombre'), fCuando = $('#f-cuando'), fEntrega = $('#f-entrega'), fNotas = $('#f-notas'), enviarBtn = $('#enviar');
const waOpen = $('#wa-open'), exitoMsg = $('#exito-msg'), exitoDl = $('#exito-dl'), copiarBtn = $('#copiar'), otroBtn = $('#otro'), copiarStatus = $('#copiar-status');
let lastMessage = '';

function clearErrors() {
  [eForm, eNombre, eNotas].forEach((e) => { e.hidden = true; e.innerHTML = ''; });
  fNombre.removeAttribute('aria-invalid'); fNotas.removeAttribute('aria-invalid');
}
function showError(el, msg) { el.innerHTML = msg; el.hidden = false; }

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  clearErrors();
  let firstBad = null;
  if (cart.length === 0) {
    showError(eForm, 'Su bolsa está vacía. <a href="#canto">Cante su antojo</a> o <a href="#botellas">agregue una botella</a> y luego mande el pedido.');
    eForm.setAttribute('tabindex', '-1'); eForm.focus({ preventScroll: false });
    return;
  }
  const nombre = fNombre.value.trim();
  if (nombre.length < 2) {
    showError(eNombre, 'Escriba un nombre para apuntar el pedido (mínimo 2 letras). Así le decimos quién lo recoge.');
    fNombre.setAttribute('aria-invalid', 'true');
    firstBad = firstBad || fNombre;
  } else if (nombre.length > 40) {
    showError(eNombre, 'El nombre está muy largo: use 40 letras o menos.');
    fNombre.setAttribute('aria-invalid', 'true');
    firstBad = firstBad || fNombre;
  }
  const notas = fNotas.value.trim();
  if (notas.length > 200) {
    showError(eNotas, 'La nota pasa de 200 letras: recórtela un poco.');
    fNotas.setAttribute('aria-invalid', 'true');
    firstBad = firstBad || fNotas;
  }
  if (firstBad) { firstBad.focus({ preventScroll: false }); return; }

  // estado de carga breve (se anuncia en el botón)
  enviarBtn.disabled = true; enviarBtn.textContent = 'Acomodando la bolsa…';
  setTimeout(() => {
    enviarBtn.disabled = false; enviarBtn.textContent = 'Mandar pedido por WhatsApp';
    const cuando = fCuando.value, entrega = fEntrega.value;
    const lineas = cart.map((it) => `• ${it.title} — ${money(it.price)}`).join('\n');
    lastMessage = `¡Hola, El Mandado! (Pedido de muestra)\nSoy ${nombre}. Quiero:\n${lineas}\nTotal aproximado: ${money(cartTotal())}\nPara: ${cuando}\nEntrega: ${entrega}${notas ? `\nNotas: ${notas}` : ''}\nFolio ${folio}. Sitio de demostración: este número no recibe mensajes.`;
    exitoMsg.textContent = lastMessage;
    exitoDl.innerHTML = `<dt>Folio</dt><dd>${folio}</dd><dt>A nombre de</dt><dd>${nombre.replace(/</g, '&lt;')}</dd><dt>Para cuándo</dt><dd>${cuando}</dd><dt>Entrega</dt><dd>${entrega}</dd><dt>Total de la bolsa</dt><dd>${money(cartTotal())} (${cartCount()} ${cartCount() === 1 ? 'botella' : 'botellas'})</dd>`;
    waOpen.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(lastMessage)}`;
    copiarStatus.textContent = '';
    form.hidden = true; exito.hidden = false;
    exito.focus({ preventScroll: true });
    exito.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' });
  }, reduce() ? 60 : 650);
});

copiarBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastMessage); copiarStatus.textContent = 'Mensaje copiado al portapapeles.'; }
  catch { copiarStatus.textContent = 'No se pudo copiar solo: seleccione el texto del recuadro y cópielo a mano.'; }
});
otroBtn.addEventListener('click', () => {
  exito.hidden = true; form.hidden = false;
  clearErrors(); fNombre.value = ''; fNotas.value = ''; fNombre.focus({ preventScroll: true });
  setFolio();
});

/* init */
renderCart();
refreshQtyUI();
