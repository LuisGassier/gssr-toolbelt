import * as D from './data.js';
import { buildMap } from './map.js';

/* ============================================================ utilidades */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const money = (n) => '$' + Number(n).toLocaleString('es-MX');
const ha = (n) => Number(n).toLocaleString('es-MX', { maximumFractionDigits: 1 });
const pct = (n) => n.toFixed(2) + ' %';

const VISTAS = ['mesa', 'acequias', 'tandas', 'usuarios', 'libro'];
const TAB_LABEL = { mesa: 'La mesa', acequias: 'Acequias y compuertas', tandas: 'Tandas', usuarios: 'Usuarios y parcelas', libro: 'Libro de aguas' };

/* ============================================================ estado de la app */

const storage = (() => { try { return window.localStorage; } catch { return { getItem() { return null; }, setItem() { throw new Error('sin almacenamiento'); } }; } })();

let boot = D.loadState(storage);
let state = boot.state;
let past = [];
let ui = {
  view: 'mesa',
  cinta: boot.error ? { kind: 'error', text: boot.error, undo: false } : null,
  f: {
    tanda: { q: '', estado: 'activas', orden: 'cola' },
    usuario: { q: '', ramal: '', cultivo: '', cuenta: '', orden: 'nombre' },
    libro: { q: '', tipo: 'todas' },
  },
  selTanda: null,
  selUser: null,
  prevFlows: null,
  foco: null,
  scrollTop: false,
};

if (boot.restored) ui.cinta = { kind: 'info', text: 'Se retomó la libreta guardada en este navegador. Todo lo que hay adentro es de muestra.', undo: false };

function persist() {
  if (!D.saveState(storage, state) && !ui.cinta) {
    ui.cinta = { kind: 'error', text: 'No se pudo guardar en este navegador; los cambios viven solo en esta pestaña.', undo: false };
  }
}

function commit(fn, message, { foco = '#contenido', kind = 'ok', after = null } = {}) {
  const prev = JSON.parse(JSON.stringify(D.flows(state)));
  const snap = JSON.stringify(state);
  const next = JSON.parse(snap);
  let result;
  try {
    result = fn(next);
  } catch (err) {
    ui.cinta = { kind: 'error', text: err.message || 'No se pudo completar la acción.', undo: false };
    render();
    return { ok: false };
  }
  past.push(snap);
  if (past.length > 20) past.shift();
  state = next;
  if (after) after(state, result);
  persist();
  ui.prevFlows = prev;
  ui.cinta = { kind, text: typeof message === 'function' ? message(state, result) : message, undo: true };
  ui.foco = typeof foco === 'function' ? foco(state, result) : foco;
  render();
  syncSheet();
  return { ok: true, result };
}

function syncSheet() {
  const dlg = $('#hoja');
  if (!dlg.open) return;
  const dt = $('#hoja-detalle-tanda', dlg);
  if (dt) {
    const t = state.tandas.find((x) => x.folio === ui.selTanda);
    dt.innerHTML = detalleTandaHTML(t);
    const h = $('#hoja-t', dlg); if (h && t) h.textContent = 'Tanda ' + t.folio;
    return;
  }
  const du = $('#hoja-detalle-user', dlg);
  if (du) {
    const u = ui.selUser ? D.userById(state, ui.selUser) : null;
    du.innerHTML = detalleUsuarioHTML(u);
  }
}

function undo() {
  if (!past.length) return;
  const snap = past.pop();
  state = JSON.parse(snap);
  ui.prevFlows = null;
  persist();
  ui.cinta = { kind: 'info', text: 'Se deshizo el último cambio de la libreta.', undo: past.length > 0 };
  ui.foco = '#contenido';
  render();
}

/* ============================================================ firmas dibujadas */

function firmaPath(nombre, seed = 0) {
  let h = 7;
  for (const ch of nombre) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = (i) => { const x = Math.sin((h % 9973) * 0.137 + i * 12.9898 + seed * 3.7) * 43758.5453; return x - Math.floor(x); };
  let x = 5, y = 27 + rnd(0) * 7;
  let d = `M ${x.toFixed(1)},${y.toFixed(1)}`;
  const n = 8;
  for (let i = 1; i <= n; i++) {
    const nx = 5 + i * (112 / n) + (rnd(i * 2) - 0.5) * 9;
    const peak = 8 + rnd(i * 3) * 12;
    const c1x = x + (nx - x) * 0.3, c1y = y - peak - 6;
    const c2x = x + (nx - x) * 0.7, c2y = y + (rnd(i * 5) - 0.4) * 22;
    const ny = 23 + (rnd(i * 7) - 0.5) * 18 - (i % 3 === 0 ? 9 : 0);
    d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${nx.toFixed(1)},${ny.toFixed(1)}`;
    x = nx; y = ny;
  }
  d += ` M 9,39 C 38,32 76,44 119,33`;
  return d;
}
function firmaSVG(nombre, seed = 0) {
  return `<svg class="firma-svg" viewBox="0 0 126 44" aria-hidden="true" focusable="false"><path d="${firmaPath(nombre, seed)}"/></svg>`;
}

/* ============================================================ piezas compartidas */

function stampHTML(extraClass = '') {
  return `<div class="stamp ${extraClass}" aria-label="Sello: Módulo La Ceja, demo, datos de muestra. La Ceja es un lugar ficticio.">
    <b>MÓDULO LA CEJA</b><i>DEMO · DATOS DE MUESTRA</i><u>La Ceja es un lugar ficticio</u>
  </div>`;
}

function mastheadHTML() {
  if (ui.view === 'mesa') {
    return `<div class="letterhead"><span>Módulo de Riego La Ceja · Ejido San Bartolo de la Ceja</span><span>tomo IV</span></div>
      <h1 class="h1-grande">Libro de<br>Aguas</h1>
      ${stampHTML()}`;
  }
  return `<div class="letterhead"><span>Módulo de Riego La Ceja · Ejido San Bartolo de la Ceja</span><span>tomo IV</span></div>
    <div class="mast-mini"><h1 class="h1-mini">Libro de Aguas</h1>${stampHTML('stamp-mini')}</div>`;
}

function presaBlockHTML(compact = false) {
  const p = state.presa, f = D.flows(state);
  const fill = Math.max(4, Math.min(100, p.nivelPct));
  if (compact) {
    return `<div class="presa-mini">
      <div class="gauge gauge-mini" aria-hidden="true"><div class="fill" style="height:${fill}%"></div><div class="ticks"></div><div class="lvl" style="top:${100 - fill}%"></div></div>
      <div><div class="pm-big">${p.nivelPct}<small>%</small> <span>${p.nivelM.toFixed(2)} m de ${p.bordoM.toFixed(2)} m</span></div>
      <p class="pm-sub">${p.volM3.toLocaleString('es-MX')} m³ de ${p.capM3.toLocaleString('es-MX')} m³ · sale ${f.toma} L/s por la toma</p>
      <p class="pm-sub">Con este gasto la presa baja <b>${pct(f.pctHora)}</b> por hora · ${p.sinLluviaDias} días sin lluvia</p></div>
    </div>`;
  }
  return `<div class="section-t">La presa, ahora</div>
    <div class="presa">
      <div class="gauge" role="img" aria-label="Nivel de la presa: ${p.nivelPct} por ciento, ${p.nivelM.toFixed(2)} metros de ${p.bordoM.toFixed(2)} metros.">
        <div class="fill" style="height:${fill}%"></div><div class="ticks"></div><div class="lvl" style="top:${100 - fill}%"></div>
      </div>
      <div>
        <div class="presa-num"><div class="big">${p.nivelPct}<small>%</small></div>
          <div class="side"><b>${p.nivelM.toFixed(2)} m</b><span>de ${p.bordoM.toFixed(2)} m de bordo libre</span></div></div>
        <dl class="presa-rows">
          <dt>Presa El Sabino</dt><dd>${p.volM3.toLocaleString('es-MX')} m³ de ${p.capM3.toLocaleString('es-MX')} m³</dd>
          <dt>Salida hoy</dt><dd>${f.toma} L/s por la obra de toma (C0, ${state.gates.c0.apertura} %)</dd>
          <dt>Sin lluvia</dt><dd>${p.sinLluviaDias} días · acuerdo de asamblea 21</dd>
        </dl>
      </div>
    </div>`;
}

function tandaChitHTML(t, activa = true) {
  if (!t) {
    const sig0 = D.tandaSiguiente(state);
    const su0 = sig0 ? D.userById(state, sig0.userId) : null, sp0 = sig0 ? D.parcelById(state, sig0.parcelId) : null;
    return `<div class="tanda tanda-vacia">
      <div class="k"><b>Sin tanda en curso</b><span>Cola: ${state.tandas.filter((x) => x.estado === 'en_cola').length} en espera</span></div>
      <div class="who">${sig0 ? 'Sigue ' + esc(sig0.folio) + ' — ' + esc(sp0.nombre) : 'La cola está vacía'}</div>
      <div class="what">${sig0 ? `${esc(su0.nombre)} · ${D.CROPS[sp0.cultivo].nombre.toLowerCase()} · ${ha(sp0.ha)} ha · ${sig0.horas} h. Abre <a href="#tandas" data-go="tandas">Tandas</a> para iniciarla.` : 'Ninguna parcela espera tanda. Abre <a href="#tandas" data-go="tandas">Tandas</a> para apartar una.'}</div>
    </div>`;
  }
  const u = D.userById(state, t.userId), p = D.parcelById(state, t.parcelId);
  const sig = D.tandaSiguiente(state);
  const su = sig ? D.userById(state, sig.userId) : null, sp = sig ? D.parcelById(state, sig.parcelId) : null;
  return `<div class="tanda ${t.estado === 'por_asentar' ? 'tanda-por' : ''}">
    <div class="k"><b>${t.estado === 'por_asentar' ? 'TANDA POR ASENTAR' : 'TANDA EN CURSO'}</b><span>${ramalNombre(p.ramal)} · compuerta C${state.gates[p.ramal].no}</span></div>
    <div class="who">${esc(u.nombre)} — ${esc(p.nombre)}</div>
    <div class="folio"><small>TANDA</small>${esc(t.folio)}</div>
    <div class="what">${D.CROPS[p.cultivo].nombre} · ${ha(p.ha)} ha · ramal ${ramalNombre(p.ramal)}<br>${esc(horario(t))} · ${t.horas} h</div>
    ${sig ? `<div class="next"><b>SIGUE ${esc(sig.folio)}</b><span>${esc(su.nombre)} · ${esc(sp.nombre)} · ${D.CROPS[sp.cultivo].nombre.toLowerCase()} · ${sig.horas} h</span></div>`
      : `<div class="next"><b>SIN COLA</b><span>No hay más tandas en cola. <a href="#tandas" data-go="tandas">Apartar una</a></span></div>`}
  </div>`;
}

function ramalNombre(r) { return r === 'c0' ? 'Obra de toma' : D.RAMALES[r].corto; }
function horario(t) { return !t.inicio || t.inicio === 'por asignar' ? 'Horario por asignar' : `${t.inicio} a ${t.fin}`; }

function cintaHTML() {
  if (!ui.cinta) return '';
  const c = ui.cinta;
  const mark = c.kind === 'error' ? '!' : c.kind === 'info' ? 'i' : '✓';
  return `<div class="cinta cinta-${c.kind}" role="status" aria-live="polite">
    <span class="cinta-mark" aria-hidden="true">${mark}</span>
    <p>${esc(c.text)}</p>
    ${c.undo && past.length ? '<button type="button" class="cinta-btn" data-undo>Deshacer</button>' : ''}
    <button type="button" class="cinta-x" data-cinta-x aria-label="Cerrar aviso">×</button>
  </div>`;
}

function pieBotonesHTML() {
  return `<div class="pie-pagina">
    <button type="button" class="linkbtn" data-undo ${past.length ? '' : 'disabled'}>↶ Deshacer</button>
    <button type="button" class="linkbtn" data-reiniciar>Reiniciar demo</button>
  </div>`;
}

/* ============================================================ vista: LA MESA */

function leftMesaHTML() {
  const t = D.tandaEnCurso(state) || state.tandas.find((x) => x.estado === 'por_asentar');
  const f = D.flows(state);
  const rows = ['c1', 'c2', 'c3'].map((k) => {
    const g = state.gates[k], r = D.resumenRamal(state, k), fl = f.ramales[k];
    return `<div class="ramal">
      <div class="nm">C${g.no} · ${D.RAMALES[k].corto}<small>${fl > 0 ? (g.apertura === 100 ? 'abierta 100 %' : 'abierta ' + g.apertura + ' %') : 'cerrada'} · ${r.parcelas} parcelas, ${ha(r.ha)} ha</small></div>
      <div class="flow ${fl > 0 ? '' : 'off'}">${fl} L/s<small>${fl > 0 ? 'corriendo' : 'sin paso'}</small></div>
      <button type="button" class="btn-mini" data-gate-open="${k}" aria-label="Operar compuerta ${g.no}, ${D.RAMALES[k].corto}">Operar</button>
    </div>`;
  }).join('');
  return `${mastheadHTML()}
    ${presaBlockHTML()}
    ${tandaChitHTML(t)}
    <div class="ramales">
      <div class="section-t">Compuertas de los ramales</div>
      ${rows}
    </div>
    <p class="note-h">${f.ramales.c3 === 0 ? 'Hoy riega El Nopalito. El Aguaje queda para el jueves, si no llueve.' : 'Hoy hay agua en los tres ramales. Revisa que la presa aguante la tanda.'}</p>
    <div class="sign-row">
      <div class="who-line">Regidora de aguas: <b>Marisol Terán</b> · corte 17:00</div>
      <div class="who-extra">${state.tandas.filter((x) => x.estado === 'en_cola').length} tandas en cola</div>
    </div>
    ${pieBotonesHTML()}`;
}

function avisosListHTML() {
  const orden = [...state.avisos].sort((a, b) => (a.estado === b.estado ? 0 : a.estado === 'abierto' ? -1 : 1));
  const abiertos = state.avisos.filter((a) => a.estado === 'abierto').length;
  if (!orden.length) return `<p class="vacio">No hay avisos registrados. <button type="button" class="linkbtn" data-aviso-open>Reportar el primero</button></p>`;
  const items = orden.map((a) => `<li class="aviso ${a.estado === 'atendido' ? 'atendido' : ''}">
      <div class="aviso-top"><span class="sello-tipo tipo-${a.tipo}">${D.TIPOS_AVISO[a.tipo]}</span>${a.ramal ? `<span class="aviso-ramal">${ramalNombre(a.ramal)}</span>` : ''}<span class="aviso-fecha">${esc(a.fecha)} · ${esc(a.reporta)}</span></div>
      <p class="aviso-txt">${esc(a.texto)}</p>
      <div class="aviso-foot"><span class="aviso-estado ${a.estado}">${a.estado === 'abierto' ? 'Abierto' : 'Atendido'}</span>
        <button type="button" class="linkbtn" data-aviso-toggle="${a.id}">${a.estado === 'abierto' ? 'Marcar atendido' : 'Reabrir aviso'}</button></div>
    </li>`).join('');
  return `<p class="mini-res" role="status">${abiertos} aviso${abiertos === 1 ? '' : 's'} abierto${abiertos === 1 ? '' : 's'} · ${state.avisos.length} en total</p><ul class="avisos">${items}</ul>`;
}

function mesaParcelasHTML() {
  const rows = ['c1', 'c2', 'c3'].map((k) => {
    const ps = state.parcels.filter((p) => p.ramal === k);
    const c = { regando: 0, recibiendo: 0, regada: 0, seca: 0 };
    ps.forEach((p) => { c[p.estado]++; });
    const partes = [];
    if (c.regando) partes.push(`${c.regando} regando`);
    if (c.recibiendo) partes.push(`${c.recibiendo} recibiendo agua`);
    if (c.regada) partes.push(`${c.regada} regada${c.regada > 1 ? 's' : ''}`);
    if (c.seca) partes.push(`${c.seca} seca${c.seca > 1 ? 's' : ''}`);
    if (!partes.length) partes.push('sin parcelas');
    const r = D.resumenRamal(state, k);
    return `<li><b>${D.RAMALES[k].corto}</b><span>${r.parcelas} parcelas · ${ha(r.ha)} ha</span><em class="pr-${k}">${partes.join(' · ')}</em></li>`;
  }).join('');
  return `<section class="bloque mesa-parcelas" aria-labelledby="t-parc"><h3 id="t-parc" class="section-t">Parcelas por ramal, ahora mismo</h3><ul>${rows}</ul></section>`;
}

function rightMesaHTML() {
  const f = D.flows(state);
  const recibos = state.recibos.slice(0, 4);
  const totalCaja = state.recibos.reduce((s, r) => s + r.monto, 0);
  const actas = state.actas.slice(0, 2);
  return `<div class="view-head"><h2>Lo que hay que atender hoy</h2><span class="view-sub">La Ceja · corte de las 17:00</span></div>
  <div class="mesa-grid">
    <section class="bloque" aria-labelledby="t-avisos">
      <div class="bloque-head"><h3 id="t-avisos" class="section-t">Avisos de la asamblea</h3><button type="button" class="btn-mini" data-aviso-open>Reportar aviso</button></div>
      <div id="avisos-lista">${avisosListHTML()}</div>
    </section>
    <div class="mesa-col">
      <section class="bloque" aria-labelledby="t-caja">
        <h3 id="t-caja" class="section-t">Caja de hoy · cuota $150 por ha</h3>
        <ul class="recibos">${recibos.map((r) => { const u = D.userById(state, r.userId); return `<li class="recibo"><span>Recibo ${esc(r.folio)}</span><b>${esc(u ? u.nombre : 'Usuario')}</b><i><span>${ha(r.ha)} ha</span><span>${money(r.monto)}</span></i></li>`; }).join('') || '<li class="vacio">Aún no hay recibos hoy.</li>'}</ul>
        <p class="mini-res">${state.recibos.length} recibos · ${money(totalCaja)} en caja (muestra)</p>
      </section>
      <section class="bloque" aria-labelledby="t-ultimas">
        <div class="bloque-head"><h3 id="t-ultimas" class="section-t">Últimos asientos</h3><a class="linkbtn" href="#libro" data-go="libro">Ver el libro</a></div>
        ${actas.map((a) => `<div class="asiento-mini"><b>Acta ${a.folio} · ${esc(a.titulo)}</b><span>${esc(a.fecha)} · ${D.TIPOS_ACTA[a.tipo]}</span><p>${esc(a.texto)}</p></div>`).join('')}
      </section>
    </div>
  </div>
  ${mesaParcelasHTML()}
  <div class="mesa-cta">
    <p><b>El agua corre por ${['c1','c2','c3'].filter((k) => f.ramales[k] > 0).length} de los 3 ramales.</b> El croquis muestra qué parcelas reciben agua ahora mismo. ${f.sobra > 0 ? `Sobran ${f.sobra} L/s en la acequia madre.` : 'La acequia madre va justa.'}</p>
    <a class="btn primary" href="#acequias" data-go="acequias">Abrir el croquis y las compuertas</a>
  </div>`;
}

/* ============================================================ vista: ACEQUIAS Y COMPUERTAS */

function gateRowHTML(k) {
  const g = state.gates[k], f = D.flows(state);
  const abierta = k === 'c0' ? f.toma > 0 : f.ramales[k] > 0;
  const fl = k === 'c0' ? f.toma : f.ramales[k];
  const info = k === 'c0' ? `Alimenta a los tres ramales · ${f.sobra} L/s sobran` : `${D.resumenRamal(state, k).parcelas} parcelas · ${ha(D.resumenRamal(state, k).ha)} ha`;
  return `<li class="gate-row ${abierta ? '' : 'off'}">
    <span class="gate-no" aria-hidden="true">${g.no}</span>
    <div class="gate-info"><b>${D.RAMALES[k].nombre}</b><small>${info}</small>
      <span class="gate-state">${g.apertura === 0 ? 'cerrada' : 'abierta ' + g.apertura + ' %'} · <strong>${fl} L/s</strong></span></div>
    <button type="button" class="btn-mini" data-gate-open="${k}" aria-label="Operar compuerta ${g.no}, ${D.RAMALES[k].nombre}, ${g.apertura === 0 ? 'cerrada' : 'abierta al ' + g.apertura + ' por ciento'}">Operar</button>
  </li>`;
}

function leftAcequiasHTML() {
  const f = D.flows(state);
  return `${mastheadHTML()}
    <div class="section-t">Compuertas</div>
    ${presaBlockHTML(true)}
    <ul class="gate-list">${['c0', 'c1', 'c2', 'c3'].map(gateRowHTML).join('')}</ul>
    <p class="note-h note-sm">Al mover una compuerta el agua recorre el ramal hasta las parcelas y se recalculan los litros de cada uno.</p>
    <dl class="datos-obra">
      <dt>Obra de toma</dt><dd>${f.toma} L/s · la presa baja ${pct(f.pctHora)} por hora</dd>
      <dt>Repartidor</dt><dd>${f.ramales.c1} + ${f.ramales.c2} + ${f.ramales.c3} = ${f.ramales.c1 + f.ramales.c2 + f.ramales.c3} L/s a ramales${f.sobra ? ` · ${f.sobra} L/s sobran` : ''}</dd>
    </dl>
    ${pieBotonesHTML()}`;
}

function leyendaHTML() {
  return `<ul class="leyenda" aria-label="Leyenda del croquis">
    <li><i class="sw sw-agua"></i>agua corriendo</li>
    <li><i class="sw sw-regando"></i>regando (tanda en curso)</li>
    <li><i class="sw sw-recibiendo"></i>recibiendo agua</li>
    <li><i class="sw sw-seca"></i>seca</li>
    <li class="ley-crops">${Object.values(D.CROPS).map((c) => `<span><i class="sw" style="background:${c.fill}"></i>${c.nombre.toLowerCase()}</span>`).join('')}</li>
  </ul>`;
}

function parcelasListaHTML() {
  const orden = [...state.parcels].sort((a, b) => (a.trazo === b.trazo ? 0 : a.trazo ? -1 : 1));
  return `<ul class="parcelas-lista">${orden.map((p) => {
    const u = D.userById(state, p.userId), c = D.CROPS[p.cultivo];
    const est = { regando: 'Regando ahora', recibiendo: 'Recibiendo agua', regada: 'Regada', seca: 'Seca' }[p.estado];
    return `<li><span class="pl-id">${p.trazo ? esc(p.id) : '—'}</span>
      <div><b>${esc(p.nombre)}</b><small>${c.nombre.toLowerCase()} · ${ha(p.ha)} ha · ${ramalNombre(p.ramal)} · ${esc(u ? u.nombre : 'Sin usuario')}${p.trazo ? '' : ' · sin trazo en el croquis (se dibuja en la próxima asamblea)'}</small></div>
      <span class="pl-estado est-${p.estado}">${est}</span></li>`;
  }).join('')}</ul>`;
}

function rightAcequiasHTML() {
  const f = D.flows(state);
  return `<div class="view-head"><h2>Acequias y compuertas</h2><span class="view-sub">La Ceja · muestra</span></div>
    <div class="map-scroll" id="mapa-scroll" tabindex="0" role="group" aria-label="Croquis de las acequias, desplazable de lado a lado en pantallas angostas">
      <div id="mapa" class="mapa-wrap">${buildMap(state, ui.prevFlows)}</div>
    </div>
    <p class="map-swipe">Desliza el croquis de lado para ver los ramales y parcelas que faltan.</p>
    <p class="map-hint"><span aria-hidden="true">☞</span> Toca una compuerta del croquis —o su botón «Operar»— para abrirla o cerrarla. El agua y los litros se recalculan al confirmar.</p>
    ${leyendaHTML()}
    <div class="solo-movil">
      <h3 class="section-t">Parcelas del croquis</h3>
      ${parcelasListaHTML()}
    </div>
    <p class="sr-only" role="status">Agua en ramales: Los Pilares ${f.ramales.c1} L/s, La Nopalera ${f.ramales.c2} L/s, El Aguaje ${f.ramales.c3} L/s. Obra de toma: ${f.toma} L/s.</p>`;
}

/* ============================================================ vista: TANDAS */

function filteredTandas() {
  const f = ui.f.tanda;
  let list = [...state.tandas];
  if (f.estado === 'activas') list = list.filter((t) => t.estado !== 'cerrada');
  else if (f.estado !== 'todas') list = list.filter((t) => t.estado === f.estado);
  const q = norm(f.q.trim());
  if (q) {
    list = list.filter((t) => {
      const u = D.userById(state, t.userId), p = D.parcelById(state, t.parcelId);
      return norm([t.folio, u && u.nombre, p && p.nombre, p && D.CROPS[p.cultivo].nombre, ramalNombre(p.ramal), D.ESTADOS_TANDA[t.estado].nombre].join(' ')).includes(q);
    });
  }
  const rank = { en_curso: 0, por_asentar: 1, en_cola: 2, cerrada: 3 };
  if (f.orden === 'folio') list.sort((a, b) => b.folio.localeCompare(a.folio));
  else if (f.orden === 'horas') list.sort((a, b) => b.horas - a.horas);
  else list.sort((a, b) => (rank[a.estado] - rank[b.estado]) || (a.estado === 'en_cola' ? (a.prioridad === b.prioridad ? a.folio.localeCompare(b.folio) : a.prioridad === 'alta' ? -1 : 1) : a.folio.localeCompare(b.folio)));
  return list;
}

function tandaRowHTML(t) {
  const u = D.userById(state, t.userId), p = D.parcelById(state, t.parcelId);
  const sel = ui.selTanda === t.folio;
  return `<li><button type="button" class="fila-tanda ${sel ? 'sel' : ''}" data-tanda="${t.folio}" aria-pressed="${sel}">
    <span class="ft-folio">${esc(t.folio)}</span>
    <span class="ft-main"><b>${esc(u.nombre)}</b><small>${esc(p.nombre)} · ${D.CROPS[p.cultivo].nombre.toLowerCase()} · ${ha(p.ha)} ha · ${ramalNombre(p.ramal)}</small>
      <small>${t.horas} h · ${esc(horario(t))}${t.prioridad === 'alta' ? ' · prioridad alta' : ''}</small></span>
    <span class="ft-estado est-${t.estado}">${D.ESTADOS_TANDA[t.estado].sello}</span>
  </button></li>`;
}

function tandasListaHTML() {
  const list = filteredTandas();
  if (!list.length) {
    return `<div class="vacio-box"><b>No hay tandas con ese filtro.</b><p>Prueba con otro estado o limpia la búsqueda.</p><button type="button" class="btn-mini" data-limpiar="tanda">Limpiar filtros</button></div>`;
  }
  return `<p class="mini-res" role="status">${list.length} tanda${list.length === 1 ? '' : 's'} · ${state.tandas.filter((t) => t.estado === 'en_curso').length} en curso · ${state.tandas.filter((t) => t.estado === 'en_cola').length} en cola</p><ul class="lista-tandas">${list.map(tandaRowHTML).join('')}</ul>`;
}

function detalleTandaHTML(t) {
  if (!t) return `<div class="detalle-vacio"><p><b>Elige una tanda</b> de la lista para ver su boleta, iniciarla o cerrarla y asentarla en el libro.</p></div>`;
  const u = D.userById(state, t.userId), p = D.parcelById(state, t.parcelId);
  const g = p.ramal === 'c0' ? null : state.gates[p.ramal];
  const enCurso = D.tandaEnCurso(state);
  const acta = state.actas.find((a) => a.tanda === t.folio);
  let acciones = '';
  if (t.estado === 'en_cola') {
    const bloqueada = !!enCurso;
    acciones = `<button type="button" class="btn primary" data-tanda-iniciar="${t.folio}" ${bloqueada ? 'disabled aria-describedby="motivo-bloqueo"' : ''}>Iniciar tanda</button>
      ${bloqueada ? `<p class="motivo" id="motivo-bloqueo">Primero hay que cerrar la tanda ${enCurso.folio}, que está en curso.</p>` : ''}
      ${!bloqueada && p.estado === 'seca' && g && g.apertura === 0 ? `<p class="warn">La compuerta C${g.no} (${ramalNombre(p.ramal)}) está cerrada: la tanda se puede iniciar, pero el agua no llegará hasta abrirla. <button type="button" class="linkbtn" data-gate-open="${p.ramal}">Operar C${g.no}</button></p>` : ''}
      <button type="button" class="btn ghost" data-tanda-adelantar="${t.folio}">Adelantar como siguiente</button>`;
  } else if (t.estado === 'en_curso' || t.estado === 'por_asentar') {
    acciones = `<button type="button" class="btn primary" data-tanda-cerrar="${t.folio}">${t.estado === 'en_curso' ? 'Cerrar tanda y asentar acta' : 'Asentar acta pendiente'}</button>
      <p class="motivo">Al cerrar la tanda se marca la parcela como regada y se escribe el acta en el Libro de Aguas.</p>
      ${g ? `<button type="button" class="btn ghost" data-gate-open="${p.ramal}">Operar compuerta C${g.no}</button>` : ''}`;
  } else {
    acciones = `<p class="motivo">Tanda cerrada el ${esc(t.fin && t.fin !== 'por asignar' ? 'día de hoy' : '—')}.${acta ? ` Asentada en el acta ${acta.folio}.` : ''}</p>${acta ? `<a class="btn ghost" href="#libro" data-go="libro" data-ver-acta="${acta.folio}">Ver acta ${acta.folio} en el libro</a>` : ''}`;
  }
  const ramalEstado = g ? (g.apertura === 0 ? `C${g.no} cerrada` : `C${g.no} abierta ${g.apertura} %`) : '';
  return `<div class="detalle-cab"><span class="det-folio">${esc(t.folio)}</span><span class="ft-estado est-${t.estado}">${D.ESTADOS_TANDA[t.estado].sello}</span></div>
    <h3 class="det-nombre">${esc(u.nombre)}</h3>
    <p class="det-parcela">${esc(p.nombre)} · ${D.CROPS[p.cultivo].nombre.toLowerCase()} · ${ha(p.ha)} ha</p>
    <dl class="det-dl">
      <dt>Ramal</dt><dd>${ramalNombre(p.ramal)}${g ? ` <span class="det-gate">${ramalEstado}</span>` : ''}</dd>
      <dt>Horario</dt><dd>${esc(horario(t))} · ${t.horas} h</dd>
      <dt>Prioridad</dt><dd>${t.prioridad === 'alta' ? 'Alta' : 'Media'}</dd>
      ${t.nota ? `<dt>Nota</dt><dd>${esc(t.nota)}</dd>` : ''}
    </dl>
    <div class="det-acciones">${acciones}</div>`;
}

function leftTandasHTML() {
  const f = ui.f.tanda;
  const nCurso = state.tandas.filter((t) => t.estado === 'en_curso').length;
  const nCola = state.tandas.filter((t) => t.estado === 'en_cola').length;
  const nPor = state.tandas.filter((t) => t.estado === 'por_asentar').length;
  return `${mastheadHTML()}
    <div class="section-t">Cola de tandas</div>
    <div class="resumen-tandas"><div><b>${nCurso}</b><span>en curso</span></div><div><b>${nCola}</b><span>en cola</span></div><div><b>${nPor}</b><span>por asentar</span></div></div>
    <button type="button" class="btn primary btn-block" data-tanda-nueva>Nueva tanda</button>
    <div class="filtros">
      <div class="campo"><label for="tq">Buscar tanda</label><input id="tq" type="search" data-filtro="tanda.q" value="${esc(f.q)}" placeholder="Folio, persona, parcela, cultivo…" autocomplete="off"></div>
      <div class="campo-2">
        <div class="campo"><label for="te">Estado</label><select id="te" data-filtro="tanda.estado">
          ${[['activas', 'Activas'], ['en_curso', 'En curso'], ['en_cola', 'En cola'], ['por_asentar', 'Por asentar'], ['cerrada', 'Cerradas'], ['todas', 'Todas']].map(([v, l]) => `<option value="${v}" ${f.estado === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select></div>
        <div class="campo"><label for="to">Orden</label><select id="to" data-filtro="tanda.orden">
          ${[['cola', 'Como en la cola'], ['folio', 'Folio, más reciente'], ['horas', 'Horas, más larga']].map(([v, l]) => `<option value="${v}" ${f.orden === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select></div>
      </div>
    </div>
    <p class="note-h note-sm">Solo hay una tanda en curso a la vez. Al cerrarla se asienta su acta en el libro y se libera la parcela.</p>
    ${pieBotonesHTML()}`;
}

function rightTandasHTML() {
  const t = ui.selTanda ? state.tandas.find((x) => x.folio === ui.selTanda) : null;
  return `<div class="view-head"><h2>Tandas de riego</h2><span class="view-sub">${state.tandas.length} en el cuaderno</span></div>
    <div class="split ${t ? 'con-detalle' : ''}">
      <div id="lista-tandas" class="split-lista">${tandasListaHTML()}</div>
      <aside class="detalle" id="detalle-tanda" tabindex="-1" aria-label="Detalle de la tanda">${detalleTandaHTML(t)}</aside>
    </div>`;
}

/* ============================================================ vista: USUARIOS Y PARCELAS */

function usuariosFiltrados() {
  const f = ui.f.usuario;
  let rows = state.users.map((u) => {
    const ps = D.parcelsOf(state, u.id);
    return { u, ps };
  });
  if (f.ramal) rows = rows.filter(({ u }) => u.ramal === f.ramal);
  if (f.cultivo) rows = rows.filter(({ ps }) => ps.some((p) => p.cultivo === f.cultivo));
  if (f.cuenta === 'corriente') rows = rows.filter(({ u }) => u.adeudo <= 0);
  if (f.cuenta === 'debe') rows = rows.filter(({ u }) => u.adeudo > 0);
  const q = norm(f.q.trim());
  if (q) rows = rows.filter(({ u, ps }) => norm([u.nombre, ...ps.map((p) => p.nombre + ' ' + D.CROPS[p.cultivo].nombre + ' ' + ramalNombre(p.ramal))].join(' ')).includes(q));
  const first = (ps) => ps[0];
  if (f.orden === 'parcela') rows.sort((a, b) => norm(first(a.ps)?.nombre || '').localeCompare(norm(first(b.ps)?.nombre || '')));
  else if (f.orden === 'ha') rows.sort((a, b) => b.ps.reduce((s, p) => s + p.ha, 0) - a.ps.reduce((s, p) => s + p.ha, 0));
  else if (f.orden === 'deuda') rows.sort((a, b) => b.u.adeudo - a.u.adeudo);
  else rows.sort((a, b) => norm(a.u.nombre).localeCompare(norm(b.u.nombre)));
  return rows;
}

function usuarioRowHTML({ u, ps }) {
  const sel = ui.selUser === u.id;
  const p0 = ps[0];
  const detalle = ps.map((p) => `${D.CROPS[p.cultivo].nombre.toLowerCase()} · ${ha(p.ha)} ha`).join(' + ');
  return `<li><button type="button" class="fila-usuario ${sel ? 'sel' : ''}" data-user="${u.id}" aria-pressed="${sel}">
    <span class="fu-nombre"><b>${esc(u.nombre)}</b><small>${ps.map((p) => esc(p.nombre)).join(', ') || 'Sin parcela'} · ${ramalNombre(u.ramal)}</small></span>
    <span class="fu-parcela"><b>${detalle || '—'}</b><small>${ps.length} parcela${ps.length === 1 ? '' : 's'}${p0 && p0.estado ? ' · ' + ({ regando: 'regando', recibiendo: 'recibiendo agua', regada: 'regada', seca: 'seca' }[p0.estado]) : ''}</small></span>
    <span class="fu-cuenta ${u.adeudo > 0 ? 'debe' : 'ok'}">${u.adeudo > 0 ? 'Debe ' + money(u.adeudo) : 'Al corriente'}</span>
  </button></li>`;
}

function usuariosListaHTML() {
  const rows = usuariosFiltrados();
  if (!rows.length) {
    return `<div class="vacio-box"><b>Nadie coincide con ese filtro.</b><p>Cambia el ramal, el cultivo o la búsqueda.</p><button type="button" class="btn-mini" data-limpiar="usuario">Limpiar filtros</button></div>`;
  }
  return `<p class="mini-res" role="status">${rows.length} usuario${rows.length === 1 ? '' : 's'} de ${state.users.length}</p>
    <div class="tabla-cab" aria-hidden="true"><span>Usuario y parcela</span><span>Cultivo y superficie</span><span>Cuenta</span></div>
    <ul class="lista-usuarios">${rows.map(usuarioRowHTML).join('')}</ul>`;
}

function detalleUsuarioHTML(u) {
  if (!u) return `<div class="detalle-vacio"><p><b>Elige un usuario</b> para ver sus parcelas, su estado de cuenta y sus recibos.</p></div>`;
  const ps = D.parcelsOf(state, u.id);
  const recibos = state.recibos.filter((r) => r.userId === u.id);
  const tandas = state.tandas.filter((t) => t.userId === u.id && t.estado !== 'cerrada');
  return `<div class="detalle-cab"><span class="acta-folio">USUARIO DEL PADRÓN</span><span class="fu-cuenta ${u.adeudo > 0 ? 'debe' : 'ok'}">${u.adeudo > 0 ? 'Debe ' + money(u.adeudo) : 'Al corriente'}</span></div>
    <h3 class="det-nombre">${esc(u.nombre)}</h3>
    <p class="det-parcela">Ramal ${ramalNombre(u.ramal)} · ${ps.length} parcela${ps.length === 1 ? '' : 's'}</p>
    <ul class="det-parcelas">${ps.map((p) => `<li><b>${esc(p.nombre)}</b><span>${D.CROPS[p.cultivo].nombre.toLowerCase()} · ${ha(p.ha)} ha · ${p.trazo ? 'en el croquis' : 'sin trazo todavía'}</span></li>`).join('') || '<li class="vacio">Sin parcelas registradas.</li>'}</ul>
    <dl class="det-dl">
      <dt>Cuota</dt><dd>$150 por ha · ${u.adeudo > 0 ? 'adeudo ' + money(u.adeudo) : 'sin adeudo'}</dd>
      ${tandas.length ? `<dt>Tandas activas</dt><dd>${tandas.map((t) => esc(t.folio) + ' (' + D.ESTADOS_TANDA[t.estado].nombre.toLowerCase() + ')').join(', ')}</dd>` : ''}
      ${recibos.length ? `<dt>Recibos</dt><dd>${recibos.map((r) => '#' + esc(r.folio) + ' ' + money(r.monto)).join(' · ')}</dd>` : ''}
    </dl>
    <div class="det-acciones">
      ${u.adeudo > 0 ? `<button type="button" class="btn primary" data-pago="${u.id}">Registrar pago de ${money(u.adeudo)}</button>` : ''}
      <button type="button" class="btn ghost" data-tanda-nueva="${u.id}">Apartar tanda</button>
    </div>`;
}

function leftUsuariosHTML() {
  const f = ui.f.usuario;
  const totalHa = state.parcels.reduce((s, p) => s + p.ha, 0);
  const deuda = state.users.reduce((s, u) => s + u.adeudo, 0);
  const deudores = state.users.filter((u) => u.adeudo > 0).length;
  return `${mastheadHTML()}
    <div class="section-t">Usuarios y parcelas</div>
    <div class="resumen-tandas resumen-3"><div><b>${state.users.length}</b><span>usuarios</span></div><div><b>${state.parcels.length}</b><span>parcelas</span></div><div><b>${ha(totalHa)}</b><span>hectáreas</span></div></div>
    <p class="mini-res">${deudores} con adeudo · ${money(deuda)} por cobrar · cuota $150/ha</p>
    <button type="button" class="btn primary btn-block" data-usuario-nuevo>Registrar usuario y parcela</button>
    <div class="filtros">
      <div class="campo"><label for="uq">Buscar usuario o parcela</label><input id="uq" type="search" data-filtro="usuario.q" value="${esc(f.q)}" placeholder="Nombre, parcela, cultivo…" autocomplete="off"></div>
      <div class="campo-2">
        <div class="campo"><label for="ur">Ramal</label><select id="ur" data-filtro="usuario.ramal"><option value="">Todos</option>${['c1', 'c2', 'c3'].map((k) => `<option value="${k}" ${f.ramal === k ? 'selected' : ''}>${D.RAMALES[k].corto}</option>`).join('')}</select></div>
        <div class="campo"><label for="uc">Cultivo</label><select id="uc" data-filtro="usuario.cultivo"><option value="">Todos</option>${Object.entries(D.CROPS).map(([k, c]) => `<option value="${k}" ${f.cultivo === k ? 'selected' : ''}>${c.nombre}</option>`).join('')}</select></div>
      </div>
      <div class="campo-2">
        <div class="campo"><label for="uz">Cuenta</label><select id="uz" data-filtro="usuario.cuenta"><option value="">Todos</option><option value="corriente" ${f.cuenta === 'corriente' ? 'selected' : ''}>Al corriente</option><option value="debe" ${f.cuenta === 'debe' ? 'selected' : ''}>Con adeudo</option></select></div>
        <div class="campo"><label for="uo">Orden</label><select id="uo" data-filtro="usuario.orden"><option value="nombre" ${f.orden === 'nombre' ? 'selected' : ''}>Nombre</option><option value="parcela" ${f.orden === 'parcela' ? 'selected' : ''}>Parcela</option><option value="ha" ${f.orden === 'ha' ? 'selected' : ''}>Hectáreas</option><option value="deuda" ${f.orden === 'deuda' ? 'selected' : ''}>Adeudo</option></select></div>
      </div>
    </div>
    <p class="note-h note-sm">El que paga queda al corriente y recibe su recibo. La parcela nueva se dibuja en el croquis hasta la próxima asamblea.</p>
    ${pieBotonesHTML()}`;
}

function rightUsuariosHTML() {
  const u = ui.selUser ? D.userById(state, ui.selUser) : null;
  return `<div class="view-head"><h2>Usuarios y parcelas</h2><span class="view-sub">Cuaderno de la asamblea</span></div>
    <div class="split ${u ? 'con-detalle' : ''}">
      <div id="lista-usuarios" class="split-lista">${usuariosListaHTML()}</div>
      <aside class="detalle" id="detalle-usuario" tabindex="-1" aria-label="Detalle del usuario">${detalleUsuarioHTML(u)}</aside>
    </div>`;
}

/* ============================================================ vista: LIBRO DE AGUAS */

function actasFiltradas() {
  const f = ui.f.libro;
  let list = state.actas.filter((a) => f.tipo === 'todas' || a.tipo === f.tipo);
  const q = norm(f.q.trim());
  if (q) list = list.filter((a) => norm([String(a.folio), a.titulo, a.texto, a.fecha, ...a.firmas.map((x) => x.nombre + ' ' + x.rol)].join(' ')).includes(q));
  return list;
}

function actaHTML(a) {
  const esNueva = a.folio === ui.actaNueva;
  return `<article class="acta ${esNueva ? 'acta-nueva' : ''}" data-acta="${a.folio}" aria-labelledby="acta-t-${a.folio}">
    <header class="acta-head">
      <div><span class="acta-folio">ACTA ${a.folio}</span><h3 id="acta-t-${a.folio}">${esc(a.titulo)}</h3></div>
      <div class="acta-meta"><span class="sello-tipo tipo-${a.tipo}">${D.TIPOS_ACTA[a.tipo]}</span><span>${esc(a.fecha)}</span></div>
    </header>
    <p class="acta-texto">${esc(a.texto)}</p>
    <div class="acta-firmas">${a.firmas.map((f, i) => `<div class="firma"><div class="firma-trazo">${firmaSVG(f.nombre, a.folio + i)}</div><small><b>${esc(f.nombre)}</b><span>${esc(f.rol)}</span></small></div>`).join('')}
      <div class="acta-sello" aria-label="Sello: asentado"><span class="sello-asentado">ASENTADO</span><button type="button" class="linkbtn" data-imprimir="${a.folio}">Imprimir acta</button></div>
    </div>
  </article>`;
}

function actasListaHTML() {
  const list = actasFiltradas();
  if (!list.length) {
    return `<div class="vacio-box"><b>No hay actas con ese filtro.</b><p>Busca por folio, nombre o palabra del acuerdo.</p><button type="button" class="btn-mini" data-limpiar="libro">Limpiar filtros</button></div>`;
  }
  return `<p class="mini-res" role="status">${list.length} acta${list.length === 1 ? '' : 's'} de ${state.actas.length} en el libro</p>${list.map(actaHTML).join('')}`;
}

function leftLibroHTML() {
  const f = ui.f.libro;
  const ultima = state.actas[0];
  return `${mastheadHTML()}
    <div class="section-t">Libro de actas</div>
    <div class="resumen-libro"><div><b>${state.actas.length}</b><span>actas asentadas</span></div><div><b>${ultima ? ultima.folio : '—'}</b><span>último folio</span></div></div>
    <button type="button" class="btn primary btn-block" data-acta-nueva>Asentar acta nueva</button>
    <div class="filtros">
      <div class="campo"><label for="lq">Buscar en el libro</label><input id="lq" type="search" data-filtro="libro.q" value="${esc(f.q)}" placeholder="Folio, nombre, acuerdo…" autocomplete="off"></div>
      <div class="campo"><label for="lt">Tipo de acta</label><select id="lt" data-filtro="libro.tipo"><option value="todas" ${f.tipo === 'todas' ? 'selected' : ''}>Todas</option>${Object.entries(D.TIPOS_ACTA).map(([k, n]) => `<option value="${k}" ${f.tipo === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    </div>
    <p class="note-h note-sm">Cada acta lleva folio, acuerdo y las firmas de la regidora, el secretario y el usuario. Se puede imprimir para la carpeta de la asamblea.</p>
    <div class="libro-reglas" aria-hidden="true"></div>
    ${pieBotonesHTML()}`;
}

function rightLibroHTML() {
  return `<div class="view-head"><h2>Libro de actas</h2><span class="view-sub">Cuaderno de la asamblea · tomo IV</span></div>
    <div id="lista-actas" class="lista-actas">${actasListaHTML()}</div>`;
}

/* ============================================================ shell y render */

function leftHTML() {
  switch (ui.view) {
    case 'acequias': return leftAcequiasHTML();
    case 'tandas': return leftTandasHTML();
    case 'usuarios': return leftUsuariosHTML();
    case 'libro': return leftLibroHTML();
    default: return leftMesaHTML();
  }
}
function rightHTML() {
  switch (ui.view) {
    case 'acequias': return rightAcequiasHTML();
    case 'tandas': return rightTandasHTML();
    case 'usuarios': return rightUsuariosHTML();
    case 'libro': return rightLibroHTML();
    default: return rightMesaHTML();
  }
}

function renderShell() {
  $('#app').innerHTML = `<div class="table">
    <div class="desk">
      <div class="book" id="libro">
        <section class="page left" id="pagina-izq" aria-label="Masthead y controles"></section>
        <main class="page right" id="contenido" tabindex="-1"></main>
        <div class="spine" aria-hidden="true"></div>
        <div class="ribbon" aria-hidden="true"></div>
      </div>
      <nav class="tabs" aria-label="Secciones del libro">
        ${VISTAS.map((v, i) => `<a class="tab" href="#${v}"><span class="tab-n" aria-hidden="true">${i + 1}</span>${TAB_LABEL[v]}</a>`).join('')}
      </nav>
      <p class="corner-note">demo · todo lo que ves es de muestra</p>
    </div>
  </div>`;
}

function render() {
  const L = $('#pagina-izq'), R = $('#contenido');
  if (!L || !R) return;
  document.body.dataset.view = ui.view;
  $$('.tabs .tab').forEach((a) => { if (a.getAttribute('href') === '#' + ui.view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  L.innerHTML = leftHTML();
  R.innerHTML = cintaHTML() + rightHTML();
  ui.prevFlows = null;
  const foco = ui.foco; ui.foco = null;
  if (foco) { const el = $(foco); if (el) { try { el.focus({ preventScroll: false }); } catch { el.focus(); } } }
  R.scrollTop = 0;
  if (ui.view !== 'mesa') L.scrollTop = 0;
  if (ui.anuncio) { const a = $('#anuncio'); if (a) a.textContent = ui.anuncio; ui.anuncio = ''; }
}

function refreshList() {
  if (ui.view === 'tandas') { const el = $('#lista-tandas'); if (el) el.innerHTML = tandasListaHTML(); }
  if (ui.view === 'usuarios') { const el = $('#lista-usuarios'); if (el) el.innerHTML = usuariosListaHTML(); }
  if (ui.view === 'libro') { const el = $('#lista-actas'); if (el) el.innerHTML = actasListaHTML(); }
  if (ui.view === 'mesa') { const el = $('#avisos-lista'); if (el) el.innerHTML = avisosListHTML(); }
}

function setView(v, { push = false } = {}) {
  if (!VISTAS.includes(v)) v = 'mesa';
  ui.view = v;
  ui.selTanda = null; ui.selUser = null;
  if (v === 'tandas') { const cur = D.tandaEnCurso(state); ui.selTanda = cur ? cur.folio : null; }
  if (v === 'acequias') ui.anuncio = 'Acequias y compuertas. Usa las compuertas numeradas del croquis o los botones Operar.';
  render();
  if (push && location.hash !== '#' + v) history.pushState(null, '', '#' + v);
}

/* ============================================================ hojas (diálogos) */

let sheetTrigger = null;

function openSheet(html, onMount) {
  const dlg = $('#hoja');
  const yaAbierto = dlg.open;
  dlg.innerHTML = html;
  if (!yaAbierto) { sheetTrigger = document.activeElement; dlg.showModal(); }
  const first = dlg.querySelector('[data-autofocus]') || dlg.querySelector('input:not([type=hidden]), select, textarea, button');
  if (first) first.focus();
  if (onMount) onMount(dlg);
}
function closeSheet() {
  const dlg = $('#hoja');
  if (dlg.open) dlg.close();
}

/* ---------- Hoja de maniobra de compuerta ---------- */

function gateConsecuencia(gateId, apertura, baseState = state) {
  const sim = JSON.parse(JSON.stringify(baseState));
  const prev = D.flows(baseState);
  sim.gates[gateId].apertura = apertura;
  const f = D.flows(sim);
  const partes = [];
  if (gateId === 'c0') {
    partes.push(`La obra de toma dejará pasar ${f.toma} L/s (${f.toma > 0 ? 'la presa bajaría ' + pct(f.pctHora) + ' por hora' : 'no baja: no sale agua'}).`);
    for (const k of ['c1', 'c2', 'c3']) {
      if (sim.gates[k].apertura > 0) partes.push(`${D.RAMALES[k].corto} pasaría de ${prev.ramales[k]} a ${f.ramales[k]} L/s.`);
    }
  } else {
    const r = D.resumenRamal(sim, gateId);
    const ps = sim.parcels.filter((p) => p.ramal === gateId);
    const antes = prev.ramales[gateId];
    if (f.ramales[gateId] > 0) {
      const conAgua = ps.filter((p) => p.estado === 'regando' || p.estado === 'recibiendo' || f.ramales[gateId] > 0).map((p) => p.nombre);
      partes.push(`El ramal ${D.RAMALES[gateId].corto} pasará de ${antes} a ${f.ramales[gateId]} L/s.`);
      partes.push(`El agua correrá hasta ${conAgua.join(', ')} (${r.parcelas} parcelas, ${ha(r.ha)} ha).`);
    } else {
      partes.push(`El ramal ${D.RAMALES[gateId].corto} se queda en 0 L/s: ${ps.map((p) => p.nombre).join(', ')} dejan de recibir agua.`);
    }
    partes.push(`La presa bajaría ${pct(f.pctHora)} por hora con la obra de toma en ${sim.gates.c0.apertura} %.`);
  }
  return { f, texto: partes.join(' ') };
}

function openGateSheet(gateId) {
  const g = state.gates[gateId];
  const nm = D.RAMALES[gateId].nombre;
  const prev = D.flows(state);
  const cerrando = g.apertura > 0 && false;
  openSheet(`<form class="hoja-body" id="form-gate" novalidate>
    <header class="hoja-head">
      <div><span class="hoja-k">Maniobra de compuerta</span><h2 id="hoja-t">Compuerta ${g.no} · ${nm}</h2></div>
      <button type="button" class="hoja-x" data-close aria-label="Cerrar maniobra">×</button>
    </header>
    <p class="hoja-intro">${gateId === 'c0' ? 'La obra de toma reparte el agua de la presa hacia la acequia madre y los tres ramales.' : `Este ramal abastece a ${D.resumenRamal(state, gateId).parcelas} parcelas (${ha(D.resumenRamal(state, gateId).ha)} ha) por la compuerta C${g.no}.`}</p>
    <div class="maniobra-visual" aria-hidden="true">
      <div class="slot"><div class="slot-water" id="slot-water" style="height:${g.apertura}%"></div><div class="slot-plank" id="slot-plank" style="bottom:${g.apertura === 0 ? 0 : Math.max(0, 100 - g.apertura - 18)}%"></div></div>
      <div class="maniobra-num"><b id="out-apertura">${g.apertura} %</b><span id="out-tablones">${g.apertura === 0 ? 'cerrada, sin paso' : g.apertura === 100 ? 'abierta, 4 tablones' : 'abierta, ' + (g.apertura === 50 ? '2' : g.apertura === 25 ? '1' : '3') + ' tablón' + (g.apertura === 25 ? '' : 'es')}</span>
      <small>Estado actual: ${g.apertura === 0 ? 'cerrada' : 'abierta al ' + g.apertura + ' %'} · ${gateId === 'c0' ? prev.toma + ' L/s' : prev.ramales[gateId] + ' L/s'}</small></div>
    </div>
    <div class="campo rango">
      <label for="rango">Apertura de la compuerta (de 0 a 100 %, en cuartos de tablón)</label>
      <input id="rango" type="range" min="0" max="100" step="25" value="${g.apertura}" data-autofocus aria-describedby="consec">
      <div class="rango-marcas" aria-hidden="true"><span>0 cerrada</span><span>25</span><span>50</span><span>75</span><span>100 abierta</span></div>
    </div>
    <p class="consec" id="consec" aria-live="polite"></p>
    <p class="warn" id="warn-gate" hidden></p>
    <footer class="hoja-pie">
      ${gateId !== 'c0' ? `<button type="button" class="linkbtn" data-fuga="${gateId}">Avisar de una fuga en este ramal</button>` : '<span></span>'}
      <div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary" id="gate-ok">Confirmar</button></div>
    </footer>
  </form>`, (dlg) => {
    const range = $('#rango', dlg), outA = $('#out-apertura', dlg), outT = $('#out-tablones', dlg), consec = $('#consec', dlg), warn = $('#warn-gate', dlg), ok = $('#gate-ok', dlg);
    const water = $('#slot-water', dlg), plank = $('#slot-plank', dlg);
    const update = () => {
      const val = Number(range.value);
      const sim = gateConsecuencia(gateId, val);
      outA.textContent = val + ' %';
      outT.textContent = val === 0 ? 'cerrada, sin paso' : val === 100 ? 'abierta, 4 tablones' : `abierta, ${val === 50 ? '2' : val === 25 ? '1' : '3'} tablón${val === 25 ? '' : 'es'}`;
      water.style.height = val + '%';
      plank.style.bottom = (val === 0 ? 0 : Math.max(0, 100 - val - 18)) + '%';
      consec.textContent = sim.texto;
      let aviso = '';
      if (gateId !== 'c0' && val === 0) {
        const enCurso = D.tandaEnCurso(baseAtOpen);
        const p = enCurso && D.parcelById(baseAtOpen, enCurso.parcelId);
        if (p && p.ramal === gateId) aviso = `Ojo: la tanda ${enCurso.folio} (${p.nombre}) está en curso; si cierras esta compuerta se queda sin agua.`;
      }
      if (gateId !== 'c0' && val > 0 && state.gates.c0.apertura === 0) aviso = 'La obra de toma (C0) está cerrada: aunque abras este ramal, no llegará agua.';
      warn.hidden = !aviso; warn.textContent = aviso;
      const cambio = val !== g.apertura;
      ok.disabled = !cambio;
      ok.textContent = !cambio ? 'Sin cambios' : val === 0 ? `Cerrar compuerta ${g.no}` : (g.apertura === 0 ? `Abrir compuerta ${g.no} al ${val} %` : `Dejar compuerta ${g.no} al ${val} %`);
    };
    const baseAtOpen = JSON.parse(JSON.stringify(state));
    range.addEventListener('input', update);
    update();
    dlg.querySelector('#form-gate').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Number(range.value);
      if (val === g.apertura) return;
      closeSheet();
      commit((s) => D.actSetGate(s, gateId, val), (st) => {
        const f = D.flows(st);
        const fl = gateId === 'c0' ? f.toma : f.ramales[gateId];
        if (val === 0) return `Compuerta ${g.no} (${nm}) cerrada. El ramal se queda en 0 L/s y sus parcelas pasan a «regada» o «seca».`;
        if (gateId === 'c0') return `Obra de toma al ${val} %. Ahora salen ${fl} L/s de la presa y la presa baja ${pct(f.pctHora)} por hora.`;
        return `Compuerta ${g.no} (${nm}) abierta al ${val} %. Corren ${fl} L/s por el ramal y el agua ya baja hacia ${D.resumenRamal(st, gateId).parcelas} parcelas.`;
      }, { foco: `[data-gate-open="${gateId}"]` });
    });
  });
}

/* ---------- Hoja de nueva tanda ---------- */

function openTandaSheet(preselectUser = '', preselectParcel = '') {
  const users = [...state.users].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  openSheet(`<form class="hoja-body" id="form-tanda" novalidate>
    <header class="hoja-head"><div><span class="hoja-k">Boleta de tanda</span><h2 id="hoja-t">Nueva tanda de riego</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">Se aparta al final de la cola. El folio se asigna solo. Todo lo que capture aquí es de muestra y se queda en este navegador.</p>
    <div class="form-err" id="tanda-err" role="alert" hidden></div>
    <div class="campo"><label for="nt-user">Usuario</label><select id="nt-user" name="userId" data-autofocus><option value="">Elige un usuario…</option>${users.map((u) => `<option value="${u.id}" ${u.id === preselectUser ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('')}</select></div>
    <div class="campo-2">
      <div class="campo"><label for="nt-parcel">Parcela</label><select id="nt-parcel" name="parcelId" disabled><option value="">Primero elige usuario</option></select></div>
      <div class="campo"><label for="nt-ramal">Ramal</label><input id="nt-ramal" type="text" readonly tabindex="-1" placeholder="—"></div>
    </div>
    <div class="campo-2">
      <div class="campo"><label for="nt-horas">Horas de riego (1 a 8)</label><input id="nt-horas" name="horas" type="number" inputmode="numeric" min="1" max="8" step="1" value="3" aria-describedby="nt-horas-ayuda"><small id="nt-horas-ayuda">Una tanda normal es de 3 horas.</small></div>
      <div class="campo"><label for="nt-prio">Prioridad</label><select id="nt-prio" name="prioridad"><option value="media">Media</option><option value="alta">Alta</option></select></div>
    </div>
    <div class="campo"><label for="nt-nota">Nota para la regidora (opcional)</label><input id="nt-nota" name="nota" type="text" maxlength="90" placeholder="Ej. entro a las 6, antes del calor"></div>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary">Apartar tanda</button></div></footer>
  </form>`, (dlg) => {
    const selU = $('#nt-user', dlg), selP = $('#nt-parcel', dlg), txtR = $('#nt-ramal', dlg), err = $('#tanda-err', dlg);
    const fillParcels = (uid, preselect) => {
      const ps = D.parcelsOf(state, uid);
      selP.innerHTML = ps.length ? ps.map((p) => `<option value="${p.id}" ${p.id === preselect ? 'selected' : ''}>${esc(p.nombre)} · ${D.CROPS[p.cultivo].nombre.toLowerCase()} · ${ha(p.ha)} ha</option>`).join('') : '<option value="">Sin parcela registrada</option>';
      selP.disabled = !ps.length;
      const p = ps.find((x) => x.id === selP.value) || ps[0];
      txtR.value = p ? ramalNombre(p.ramal) : '—';
    };
    selU.addEventListener('change', () => fillParcels(selU.value, preselectParcel));
    selP.addEventListener('change', () => { const p = D.parcelById(state, selP.value); txtR.value = p ? ramalNombre(p.ramal) : '—'; });
    if (preselectUser) fillParcels(preselectUser, preselectParcel); else { selP.disabled = true; }
    const showErr = (msg) => { err.hidden = false; err.textContent = msg; };
    dlg.querySelector('#form-tanda').addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      const userId = selU.value, parcelId = selP.value, horas = Number($('#nt-horas', dlg).value);
      if (!userId) { showErr('Falta elegir al usuario. Elige uno de la lista para continuar.'); selU.focus(); return; }
      if (!parcelId) { showErr('Ese usuario no tiene parcela registrada. Registra primero su parcela en Usuarios y parcelas.'); return; }
      if (!Number.isInteger(horas) || horas < 1 || horas > 8) { showErr('Las horas deben ser un número entero entre 1 y 8. Corrige el campo para continuar.'); $('#nt-horas', dlg).focus(); return; }
      const activa = state.tandas.find((t) => t.parcelId === parcelId && (t.estado === 'en_curso' || t.estado === 'en_cola' || t.estado === 'por_asentar'));
      if (activa) { showErr(`Esa parcela ya tiene la tanda ${activa.folio} (${D.ESTADOS_TANDA[activa.estado].nombre.toLowerCase()}). Ciérrala o elige otra parcela.`); return; }
      const prioridad = $('#nt-prio', dlg).value, nota = $('#nt-nota', dlg).value;
      closeSheet();
      ui.view = 'tandas'; ui.f.tanda.estado = 'activas'; ui.f.tanda.q = '';
      commit((s) => D.actAddTanda(s, { userId, parcelId, horas, prioridad, nota }), (st, t) => {
        const u = D.userById(st, userId), p = D.parcelById(st, parcelId);
        return `Se apartó la tanda ${t.folio} para ${u.nombre} (${p.nombre}, ${horas} h). Queda al final de la cola.`;
      }, { after: (st, t) => { ui.selTanda = t.folio; }, foco: (st, t) => `[data-tanda="${t.folio}"]` });
    });
  });
}

/* ---------- Hoja de acta de tanda (al cerrar) ---------- */

function openCerrarTandaSheet(folio) {
  const t = state.tandas.find((x) => x.folio === folio);
  if (!t) return;
  const u = D.userById(state, t.userId), p = D.parcelById(state, t.parcelId);
  const f = D.flows(state);
  const sugerido = `${u.nombre.split(' ')[0]} regó ${p.nombre} (${D.CROPS[p.cultivo].nombre.toLowerCase()}, ${ha(p.ha)} ha) durante ${t.horas} horas con la compuerta C${state.gates[p.ramal].no} abierta al ${state.gates[p.ramal].apertura} %. Sin incidentes.`;
  openSheet(`<form class="hoja-body" id="form-cierre" novalidate>
    <header class="hoja-head"><div><span class="hoja-k">Cierre de tanda · Acta ${state.next.acta}</span><h2 id="hoja-t">Asentar ${esc(folio)} en el Libro de Aguas</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">Al asentar, la tanda ${esc(folio)} queda cerrada, ${esc(p.nombre)} pasa a «regada» y el acta se escribe con folio ${state.next.acta}. La compuerta no se mueve sola: si quieres cortar el agua, ciérrala aparte.</p>
    <div class="form-err" id="cierre-err" role="alert" hidden></div>
    <div class="campo"><label for="ct-texto">Acuerdo del acta</label><textarea id="ct-texto" rows="4" maxlength="420" data-autofocus aria-describedby="ct-ayuda">${esc(sugerido)}</textarea><small id="ct-ayuda">De 20 a 420 caracteres. Escribe como habla la asamblea.</small></div>
    <div class="campo"><label for="ct-firma">Firma del usuario</label><input id="ct-firma" type="text" maxlength="60" value="${esc(u.nombre)}"></div>
    <p class="mini-res">Firman también Marisol Terán (regidora de aguas) y Efraín Lozano (secretario).</p>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary">Firmar y asentar acta</button></div></footer>
  </form>`, (dlg) => {
    const err = $('#cierre-err', dlg);
    dlg.querySelector('#form-cierre').addEventListener('submit', (e) => {
      e.preventDefault();
      const texto = $('#ct-texto', dlg).value.trim(), firma = $('#ct-firma', dlg).value.trim();
      if (texto.length < 20) { err.hidden = false; err.textContent = 'El acuerdo es muy corto (mínimo 20 caracteres). Explica qué pasó en la tanda para que sirva de constancia.'; $('#ct-texto', dlg).focus(); return; }
      if (!firma) { err.hidden = false; err.textContent = 'Falta la firma del usuario. Escribe su nombre o el de quien firma de conformidad.'; $('#ct-firma', dlg).focus(); return; }
      closeSheet();
      commit((s) => D.actAsentarTanda(s, folio, { texto, firmaUsuario: firma }), (st, r) =>
        `Tanda ${folio} cerrada. Se asentó el acta ${r.acta.folio} en el Libro de Aguas con las firmas de la regidora, el secretario y ${firma}.`,
        { after: (st, r) => { ui.actaNueva = r.acta.folio; ui.selTanda = folio; }, foco: `[data-tanda="${folio}"]` });
    });
  });
}

/* ---------- Hoja de acta nueva ---------- */

function openActaSheet() {
  openSheet(`<form class="hoja-body" id="form-acta" novalidate>
    <header class="hoja-head"><div><span class="hoja-k">Libro de Aguas · Acta ${state.next.acta}</span><h2 id="hoja-t">Asentar acta nueva</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">El acta se numera sola y se firma con la regidora y el secretario. Puedes añadir la firma de un usuario o de un asistente a la asamblea.</p>
    <div class="form-err" id="acta-err" role="alert" hidden></div>
    <div class="campo-2">
      <div class="campo"><label for="ac-tipo">Tipo de acta</label><select id="ac-tipo" data-autofocus>${Object.entries(D.TIPOS_ACTA).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
      <div class="campo"><label for="ac-usuario">Firma adicional (opcional)</label><input id="ac-usuario" type="text" maxlength="60" placeholder="Nombre de quien firma"></div>
    </div>
    <div class="campo"><label for="ac-titulo">Título del acta</label><input id="ac-titulo" type="text" maxlength="80" placeholder="Ej. Acuerdo 22 · Reparto de la toma" aria-describedby="ac-titulo-ayuda"><small id="ac-titulo-ayuda">De 5 a 80 caracteres.</small></div>
    <div class="campo"><label for="ac-texto">Acuerdo</label><textarea id="ac-texto" rows="4" maxlength="420" placeholder="Lo que se acordó o lo que pasó, con fechas y horas." aria-describedby="ac-texto-ayuda"></textarea><small id="ac-texto-ayuda">De 20 a 420 caracteres.</small></div>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary">Firmar y asentar</button></div></footer>
  </form>`, (dlg) => {
    const err = $('#acta-err', dlg);
    dlg.querySelector('#form-acta').addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      const tipo = $('#ac-tipo', dlg).value, titulo = $('#ac-titulo', dlg).value.trim(), texto = $('#ac-texto', dlg).value.trim(), usuario = $('#ac-usuario', dlg).value.trim();
      if (titulo.length < 5) { err.hidden = false; err.textContent = 'Falta el título del acta (mínimo 5 caracteres). Ejemplo: «Acuerdo 22 · Reparto de la toma».'; $('#ac-titulo', dlg).focus(); return; }
      if (texto.length < 20) { err.hidden = false; err.textContent = 'El acuerdo es muy corto (mínimo 20 caracteres). Escribe qué se acordó o qué pasó para que sirva de constancia.'; $('#ac-texto', dlg).focus(); return; }
      closeSheet();
      ui.view = 'libro'; ui.f.libro.tipo = 'todas'; ui.f.libro.q = '';
      commit((s) => D.actAddActa(s, { tipo, titulo, texto, usuario }), (st, a) =>
        `Acta ${a.folio} asentada en el Libro de Aguas: «${titulo}». Firmada por la regidora, el secretario${usuario ? ' y ' + usuario : ''}.`,
        { after: (st, a) => { ui.actaNueva = a.folio; }, foco: (st, a) => `[data-acta="${a.folio}"] .sello-asentado` });
    });
  });
}

/* ---------- Hoja de nuevo usuario y parcela ---------- */

function openUsuarioSheet() {
  openSheet(`<form class="hoja-body" id="form-usuario" novalidate>
    <header class="hoja-head"><div><span class="hoja-k">Padrón de usuarios</span><h2 id="hoja-t">Registrar usuario y parcela</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">Se anota en el padrón con su cuota inicial de $150 por hectárea. La parcela queda «sin trazo» en el croquis hasta que la asamblea la dibuje.</p>
    <div class="form-err" id="usuario-err" role="alert" hidden></div>
    <div class="campo"><label for="nu-nombre">Nombre completo del usuario</label><input id="nu-nombre" type="text" maxlength="60" data-autofocus autocomplete="off" placeholder="Ej. Petra Salgado"></div>
    <div class="campo"><label for="nu-parcela">Nombre de la parcela</label><input id="nu-parcela" type="text" maxlength="40" autocomplete="off" placeholder="Ej. El Sauz"></div>
    <div class="campo-3">
      <div class="campo"><label for="nu-cultivo">Cultivo</label><select id="nu-cultivo">${Object.entries(D.CROPS).map(([k, c]) => `<option value="${k}">${c.nombre}</option>`).join('')}</select></div>
      <div class="campo"><label for="nu-ha">Hectáreas</label><input id="nu-ha" type="number" inputmode="decimal" min="0.1" max="20" step="0.1" value="1" ></div>
      <div class="campo"><label for="nu-ramal">Ramal</label><select id="nu-ramal">${['c1', 'c2', 'c3'].map((k) => `<option value="${k}">${D.RAMALES[k].corto}</option>`).join('')}</select></div>
    </div>
    <p class="mini-res" id="nu-cuota">Cuota inicial estimada: $150</p>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary">Registrar</button></div></footer>
  </form>`, (dlg) => {
    const err = $('#usuario-err', dlg);
    const haInput = $('#nu-ha', dlg), cuota = $('#nu-cuota', dlg);
    haInput.addEventListener('input', () => { const n = Number(haInput.value); cuota.textContent = 'Cuota inicial estimada: ' + (n > 0 ? money(Math.round(n * D.CUOTA_POR_HA)) : '$0'); });
    dlg.querySelector('#form-usuario').addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      const nombre = $('#nu-nombre', dlg).value.trim(), parcela = $('#nu-parcela', dlg).value.trim();
      const cultivo = $('#nu-cultivo', dlg).value, ramal = $('#nu-ramal', dlg).value, h = Number(haInput.value);
      if (nombre.length < 3) { err.hidden = false; err.textContent = 'Escribe el nombre completo del usuario (mínimo 3 letras).'; $('#nu-nombre', dlg).focus(); return; }
      if (parcela.length < 2) { err.hidden = false; err.textContent = 'Falta el nombre de la parcela (mínimo 2 letras). Ejemplo: «El Sauz».'; $('#nu-parcela', dlg).focus(); return; }
      if (!(h >= 0.1 && h <= 20)) { err.hidden = false; err.textContent = 'Las hectáreas deben estar entre 0.1 y 20. Corrige el dato para continuar.'; haInput.focus(); return; }
      const dup = state.parcels.find((p) => norm(p.nombre) === norm(parcela));
      if (dup) { err.hidden = false; err.textContent = `Ya existe una parcela llamada «${dup.nombre}». Usa otro nombre para distinguirla en el croquis.`; $('#nu-parcela', dlg).focus(); return; }
      closeSheet();
      ui.view = 'usuarios'; ui.f.usuario = { q: '', ramal: '', cultivo: '', cuenta: '', orden: 'nombre' };
      commit((s) => D.actAddUsuario(s, { nombre, parcela, cultivo, ha: Math.round(h * 10) / 10, ramal }), (st, r) =>
        `Se registró a ${r.user.nombre} con la parcela ${r.parcel.nombre} (${D.CROPS[cultivo].nombre.toLowerCase()}, ${ha(r.parcel.ha)} ha) en ${D.RAMALES[ramal].corto}. Cuota inicial: ${money(r.user.adeudo)}.`,
        { after: (st, r) => { ui.selUser = r.user.id; }, foco: (st, r) => `[data-user="${r.user.id}"]` });
    });
  });
}

/* ---------- Hoja de aviso / incidencia ---------- */

function openAvisoSheet(ramal = '') {
  openSheet(`<form class="hoja-body" id="form-aviso" novalidate>
    <header class="hoja-head"><div><span class="hoja-k">Avisos de la asamblea</span><h2 id="hoja-t">Reportar aviso o incidencia</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">Queda a la vista de todos en La mesa. Una fuga o una compuerta trabada se pueden marcar como atendidas cuando se resuelvan.</p>
    <div class="form-err" id="aviso-err" role="alert" hidden></div>
    <div class="campo-2">
      <div class="campo"><label for="av-tipo">Tipo</label><select id="av-tipo" data-autofocus>${Object.entries(D.TIPOS_AVISO).map(([k, n]) => `<option value="${k}" ${(ramal && k === 'fuga') ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="campo"><label for="av-ramal">Ramal (opcional)</label><select id="av-ramal"><option value="">Todo el módulo</option>${['c1', 'c2', 'c3'].map((k) => `<option value="${k}" ${ramal === k ? 'selected' : ''}>${D.RAMALES[k].corto}</option>`).join('')}</select></div>
    </div>
    <div class="campo"><label for="av-texto">¿Qué pasa y dónde?</label><textarea id="av-texto" rows="3" maxlength="240" aria-describedby="av-ayuda" placeholder="Ej. Fuga en el km 2 de El Aguaje, junto al poste de la brecha."></textarea><small id="av-ayuda">De 10 a 240 caracteres. Di el lugar para que quien vaya lo encuentre.</small></div>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="submit" class="btn primary">Publicar aviso</button></div></footer>
  </form>`, (dlg) => {
    const err = $('#aviso-err', dlg);
    dlg.querySelector('#form-aviso').addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      const tipo = $('#av-tipo', dlg).value, r = $('#av-ramal', dlg).value, texto = $('#av-texto', dlg).value.trim();
      if (texto.length < 10) { err.hidden = false; err.textContent = 'El aviso es muy corto (mínimo 10 caracteres). Di qué pasa y en qué lugar para que se pueda atender.'; $('#av-texto', dlg).focus(); return; }
      closeSheet();
      ui.view = 'mesa';
      commit((s) => D.actAddAviso(s, { tipo, ramal: r, texto }), () =>
        `Aviso de ${D.TIPOS_AVISO[tipo].toLowerCase()} publicado${r ? ' para ' + ramalNombre(r) : ''}. Ya aparece en La mesa de la asamblea.`,
        { foco: '#avisos-lista' });
    });
  });
}

/* ---------- Hoja de confirmación (reiniciar) ---------- */

function openReiniciarSheet() {
  openSheet(`<div class="hoja-body">
    <header class="hoja-head"><div><span class="hoja-k">Reiniciar demo</span><h2 id="hoja-t">¿Volver a la libreta de muestra?</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header>
    <p class="hoja-intro">Se borran los cambios de esta sesión: compuertas, tandas, actas, recibos, usuarios y avisos vuelven a como estaban al empezar. No se puede deshacer.</p>
    <footer class="hoja-pie"><span></span><div class="hoja-btns"><button type="button" class="btn ghost" data-close data-autofocus>Mejor no</button><button type="button" class="btn primary btn-peligro" id="btn-reiniciar-ok">Sí, reiniciar demo</button></div></footer>
  </div>`, (dlg) => {
    $('#btn-reiniciar-ok', dlg).addEventListener('click', () => {
      const btn = $('#btn-reiniciar-ok', dlg);
      btn.disabled = true; btn.textContent = 'Reiniciando la libreta…';
      $('#anuncio').textContent = 'Reiniciando la libreta de muestra.';
      setTimeout(() => {
        state = D.initialState(); past = []; boot = { restored: false, error: null };
        ui.selTanda = null; ui.selUser = null; ui.f = { tanda: { q: '', estado: 'activas', orden: 'cola' }, usuario: { q: '', ramal: '', cultivo: '', cuenta: '', orden: 'nombre' }, libro: { q: '', tipo: 'todas' } };
        persist();
        ui.cinta = { kind: 'ok', text: 'Demo reiniciada: la libreta volvió a los datos de muestra.', undo: false };
        ui.foco = '#contenido';
        closeSheet();
        render();
      }, 420);
    });
  });
}

/* ============================================================ eventos */

function bindGlobal() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, [data-gate]');
    if (!t) return;
    if (t.matches('[data-close]')) { closeSheet(); return; }
    if (t.matches('[data-undo]')) { undo(); return; }
    if (t.matches('[data-cinta-x]')) { ui.cinta = null; const c = $('.cinta'); if (c) c.remove(); return; }
    if (t.matches('[data-reiniciar]')) { openReiniciarSheet(); return; }
    if (t.matches('[data-gate-open]')) { openGateSheet(t.getAttribute('data-gate-open')); return; }
    if (t.matches('[data-fuga]')) { const r = t.getAttribute('data-fuga'); closeSheet(); setTimeout(() => openAvisoSheet(r), 30); return; }
    if (t.matches('[data-tanda-nueva]')) { const u = t.getAttribute('data-tanda-nueva') || ''; openTandaSheet(u); return; }
    if (t.matches('[data-usuario-nuevo]')) { openUsuarioSheet(); return; }
    if (t.matches('[data-acta-nueva]')) { openActaSheet(); return; }
    if (t.matches('[data-aviso-open]')) { openAvisoSheet(); return; }
    if (t.matches('[data-tanda]')) {
      const folio = t.getAttribute('data-tanda');
      ui.selTanda = folio;
      if (window.matchMedia('(max-width: 1024px)').matches) {
        const tanda = state.tandas.find((x) => x.folio === folio);
        openSheet(`<div class="hoja-body"><header class="hoja-head"><div><span class="hoja-k">Boleta de tanda</span><h2 id="hoja-t">Tanda ${esc(folio)}</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header><div id="hoja-detalle-tanda">${detalleTandaHTML(tanda).replace(/<div class="detalle-cab">.*?<\/div>/, '')}</div></div>`);
        return;
      }
      ui.foco = '#detalle-tanda';
      render();
      return;
    }
    if (t.matches('[data-user]')) {
      const uid = t.getAttribute('data-user');
      ui.selUser = uid;
      if (window.matchMedia('(max-width: 1024px)').matches) {
        const u = D.userById(state, uid);
        openSheet(`<div class="hoja-body"><header class="hoja-head"><div><span class="hoja-k">Padrón de usuarios</span><h2 id="hoja-t">${esc(u.nombre)}</h2></div><button type="button" class="hoja-x" data-close aria-label="Cerrar">×</button></header><div id="hoja-detalle-user">${detalleUsuarioHTML(u)}</div></div>`);
        return;
      }
      ui.foco = '#detalle-usuario';
      render();
      return;
    }
    if (t.matches('[data-tanda-iniciar]')) {
      const folio = t.getAttribute('data-tanda-iniciar');
      ui.selTanda = folio;
      commit((s) => D.actStartTanda(s, folio), (st) => {
        const tn = st.tandas.find((x) => x.folio === folio);
        const p = D.parcelById(st, tn.parcelId), u = D.userById(st, tn.userId);
        const g = st.gates[p.ramal];
        const extra = g.apertura === 0 ? ` La compuerta C${g.no} está cerrada; ábrela para que llegue el agua.` : ` El agua ya corre por ${ramalNombre(p.ramal)} (${D.flows(st).ramales[p.ramal]} L/s).`;
        return `Tanda ${folio} iniciada: ${u.nombre} riega ${p.nombre}.${extra}`;
      }, { foco: `[data-tanda-cerrar="${folio}"]` });
      return;
    }
    if (t.matches('[data-tanda-adelantar]')) {
      const folio = t.getAttribute('data-tanda-adelantar');
      commit((s) => D.actBumpTanda(s, folio), `La tanda ${folio} quedó como la siguiente de la cola.`, { foco: `[data-tanda-adelantar="${folio}"]` });
      return;
    }
    if (t.matches('[data-tanda-cerrar]')) { openCerrarTandaSheet(t.getAttribute('data-tanda-cerrar')); return; }
    if (t.matches('[data-pago]')) {
      const uid = t.getAttribute('data-pago');
      const u = D.userById(state, uid);
      const monto = u.adeudo;
      ui.selUser = uid;
      commit((s) => D.actRegistrarPago(s, uid), (st, recibo) => `${u.nombre} pagó ${money(monto)} y quedó al corriente. Se emitió el recibo ${recibo.folio}.`, { foco: '#contenido' });
      return;
    }
    if (t.matches('[data-aviso-toggle]')) {
      const id = t.getAttribute('data-aviso-toggle');
      commit((s) => D.actToggleAviso(s, id), (st, a) => `El aviso quedó ${a.estado === 'atendido' ? 'marcado como atendido' : 'abierto de nuevo'}.`, { foco: `[data-aviso-toggle="${id}"]` });
      return;
    }
    if (t.matches('[data-limpiar]')) {
      const k = t.getAttribute('data-limpiar');
      if (k === 'tanda') ui.f.tanda = { q: '', estado: 'activas', orden: 'cola' };
      if (k === 'usuario') ui.f.usuario = { q: '', ramal: '', cultivo: '', cuenta: '', orden: 'nombre' };
      if (k === 'libro') ui.f.libro = { q: '', tipo: 'todas' };
      render(); return;
    }
    if (t.matches('[data-imprimir]')) {
      const folio = Number(t.getAttribute('data-imprimir'));
      imprimirActa(folio); return;
    }
    if (t.matches('[data-ver-acta]')) {
      ui.view = 'libro'; const f = Number(t.getAttribute('data-ver-acta')); ui.actaNueva = f; render(); const el = document.querySelector('[data-acta="' + f + '"]'); if (el) el.scrollIntoView({ block: 'center' });
      return;
    }
    if (t.matches('[data-go]')) {
      // los enlaces con hash los maneja hashchange; esto solo da foco al contenido
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && t.matches && t.matches('.gate-hit') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); openGateSheet(t.getAttribute('data-gate')); return;
    }
    if (e.key === 'Escape' && $('#hoja').open) { closeSheet(); }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches && t.matches('[data-filtro]')) {
      const [grupo, campo] = t.getAttribute('data-filtro').split('.');
      ui.f[grupo][campo] = t.value;
      ui.selTanda = grupo === 'tanda' ? null : ui.selTanda;
      refreshList();
      if (ui.view === 'tandas' || ui.view === 'usuarios') {
        const det = ui.view === 'tandas' ? $('#detalle-tanda') : $('#detalle-usuario');
        if (det) det.innerHTML = ui.view === 'tandas' ? detalleTandaHTML(null) : detalleUsuarioHTML(null);
        const split = document.querySelector('.split'); if (split) split.classList.remove('con-detalle');
        if (ui.view === 'tandas') ui.selTanda = null; else ui.selUser = null;
      }
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches && t.matches('select[data-filtro]')) {
      const [grupo, campo] = t.getAttribute('data-filtro').split('.');
      ui.f[grupo][campo] = t.value;
      if (ui.view === 'mesa') { refreshList(); return; }
      render();
      const sel = '#' + t.id; const el = $(sel); if (el) el.focus();
    }
  });

  window.addEventListener('hashchange', () => { const v = location.hash.replace('#', ''); if (VISTAS.includes(v) && v !== ui.view) setView(v); });

  const dlg = $('#hoja');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(); });
  dlg.addEventListener('close', () => { if (sheetTrigger && document.contains(sheetTrigger)) { try { sheetTrigger.focus({ preventScroll: true }); } catch { /* noop */ } } sheetTrigger = null; });
}

/* ---------- impresión de un acta ---------- */

function imprimirActa(folio) {
  const a = state.actas.find((x) => x.folio === folio);
  if (!a) return;
  const prev = $('#hoja-impresion');
  if (prev) prev.remove();
  const el = document.createElement('div');
  el.id = 'hoja-impresion';
  el.className = 'hoja-impresion';
  el.innerHTML = `<div class="imp-cab"><b>Libro de Aguas · Módulo La Ceja (demo)</b><span>Acta ${a.folio} · ${esc(a.fecha)}</span></div>
    <h2>${esc(a.titulo)}</h2><p class="imp-tipo">${D.TIPOS_ACTA[a.tipo]}</p><p class="imp-texto">${esc(a.texto)}</p>
    <div class="imp-firmas">${a.firmas.map((f) => `<div><span class="imp-linea"></span><b>${esc(f.nombre)}</b><small>${esc(f.rol)}</small></div>`).join('')}</div>
    <p class="imp-pie">Documento de muestra. El ejido, las personas y las cifras son ficticios.</p>`;
  document.body.append(el);
  document.body.classList.add('imprimiendo');
  $('#anuncio').textContent = `Preparando la impresión del acta ${folio}.`;
  setTimeout(() => {
    window.print();
    setTimeout(() => { document.body.classList.remove('imprimiendo'); el.remove(); $('#anuncio').textContent = `Vista de impresión del acta ${folio} cerrada.`; }, 400);
  }, 60);
}

/* ============================================================ arranque */

function bootApp() {
  renderShell();
  bindGlobal();
  const v = location.hash.replace('#', '');
  ui.view = VISTAS.includes(v) ? v : 'mesa';
  render();
  document.documentElement.dataset.app = 'lista';
  // señales para capturas y pruebas
  window.__libro = {
    get state() { return JSON.parse(JSON.stringify(state)); },
    get view() { return ui.view; },
    flows: () => D.flows(state),
    setView: (v) => setView(v),
  };
  Promise.all([document.fonts.ready]).then(() => { window.__ready = true; });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootApp); else bootApp();
