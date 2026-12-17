// Datos, reglas y acciones del Libro de Aguas — Módulo La Ceja.
// TODO es de muestra: el ejido, las personas, las parcelas, los cultivos y las cifras son ficticios.

export const DEMO_DATE = '17 dic 2026';
export const STORAGE_KEY = 'libro-aguas-la-ceja-v1';
export const CUOTA_POR_HA = 150;
export const RAMALES = {
  c0: { nombre: 'Obra de toma', corto: 'Toma', cap: 420 },
  c1: { nombre: 'Los Pilares', corto: 'Los Pilares', cap: 160 },
  c2: { nombre: 'La Nopalera', corto: 'La Nopalera', cap: 180 },
  c3: { nombre: 'El Aguaje', corto: 'El Aguaje', cap: 150 },
};
export const CROPS = {
  maiz: { nombre: 'Maíz', fill: '#d6ae46', ink: '#6b4f12', glifo: 'mazorca' },
  alfalfa: { nombre: 'Alfalfa', fill: '#8fae5e', ink: '#3c5522', glifo: 'hoja' },
  nopal: { nombre: 'Nopal', fill: '#6fa48c', ink: '#255447', glifo: 'nopal' },
  frijol: { nombre: 'Frijol', fill: '#c1906a', ink: '#5f3a1f', glifo: 'vaina' },
};
export const ESTADOS_TANDA = {
  en_curso: { nombre: 'En curso', sello: 'EN CURSO' },
  en_cola: { nombre: 'En cola', sello: 'EN COLA' },
  por_asentar: { nombre: 'Por asentar', sello: 'POR ASENTAR' },
  cerrada: { nombre: 'Cerrada', sello: 'CERRADA' },
};
export const TIPOS_ACTA = { tanda: 'Tanda', acuerdo: 'Acuerdo', incidencia: 'Incidencia' };
export const TIPOS_AVISO = { fuga: 'Fuga', sequia: 'Sequía', compuerta: 'Compuerta', otro: 'Otro' };

export function initialState() {
  return {
    v: 1,
    presa: { nivelPct: 62, bordoM: 5, nivelM: 3.1, capM3: 190000, volM3: 118400, sinLluviaDias: 23 },
    gates: {
      c0: { id: 'c0', no: 0, apertura: 60, cap: 420 },
      c1: { id: 'c1', no: 1, apertura: 100, cap: 160 },
      c2: { id: 'c2', no: 2, apertura: 50, cap: 180 },
      c3: { id: 'c3', no: 3, apertura: 0, cap: 150 },
    },
    parcels: [
      { id: 'P1', nombre: 'La Piedra', cultivo: 'maiz', userId: 'u1', ha: 1.2, ramal: 'c1', estado: 'recibiendo', trazo: true },
      { id: 'P2', nombre: 'Los Encinos', cultivo: 'alfalfa', userId: 'u2', ha: 0.8, ramal: 'c1', estado: 'recibiendo', trazo: true },
      { id: 'P3', nombre: 'El Rincón', cultivo: 'maiz', userId: 'u3', ha: 1.5, ramal: 'c1', estado: 'recibiendo', trazo: true },
      { id: 'P4', nombre: 'La Loma', cultivo: 'frijol', userId: 'u4', ha: 1.0, ramal: 'c1', estado: 'recibiendo', trazo: true },
      { id: 'P5', nombre: 'El Nopalito', cultivo: 'nopal', userId: 'u5', ha: 1.4, ramal: 'c2', estado: 'regando', trazo: true },
      { id: 'P6', nombre: 'Las Tunitas', cultivo: 'nopal', userId: 'u6', ha: 0.9, ramal: 'c2', estado: 'recibiendo', trazo: true },
      { id: 'P7', nombre: 'Santa Fe', cultivo: 'frijol', userId: 'u7', ha: 1.1, ramal: 'c2', estado: 'recibiendo', trazo: true },
      { id: 'P8', nombre: 'El Chilar', cultivo: 'maiz', userId: 'u8', ha: 1.6, ramal: 'c2', estado: 'recibiendo', trazo: true },
      { id: 'P9', nombre: 'El Aguajito', cultivo: 'alfalfa', userId: 'u9', ha: 1.0, ramal: 'c3', estado: 'seca', trazo: true },
      { id: 'P10', nombre: 'La Cañada', cultivo: 'maiz', userId: 'u10', ha: 1.3, ramal: 'c3', estado: 'regada', trazo: true },
      { id: 'P11', nombre: 'Ojo de Agua', cultivo: 'nopal', userId: 'u11', ha: 0.7, ramal: 'c3', estado: 'seca', trazo: true },
    ],
    users: [
      { id: 'u1', nombre: 'Genaro Palma', ramal: 'c1', adeudo: 0 },
      { id: 'u2', nombre: 'Elvira Cázares', ramal: 'c1', adeudo: 0 },
      { id: 'u3', nombre: 'Joaquín Rentería', ramal: 'c1', adeudo: 225 },
      { id: 'u4', nombre: 'Ofelia Márquez', ramal: 'c1', adeudo: 0 },
      { id: 'u5', nombre: 'Rosa Isidro', ramal: 'c2', adeudo: 0 },
      { id: 'u6', nombre: 'Efrén Villaseñor', ramal: 'c2', adeudo: 0 },
      { id: 'u7', nombre: 'Lucía Barajas', ramal: 'c2', adeudo: 0 },
      { id: 'u8', nombre: 'Aurelio Fuentes', ramal: 'c2', adeudo: 240 },
      { id: 'u9', nombre: 'Simón Ávalos', ramal: 'c3', adeudo: 0 },
      { id: 'u10', nombre: 'Teresa Lira', ramal: 'c3', adeudo: 0 },
      { id: 'u11', nombre: 'Manuel Paredes', ramal: 'c3', adeudo: 0 },
    ],
    tandas: [
      { folio: 'T-014', userId: 'u5', parcelId: 'P5', horas: 3, inicio: '16:00', fin: '19:00', estado: 'en_curso', prioridad: 'alta', nota: '' },
      { folio: 'T-015', userId: 'u1', parcelId: 'P1', horas: 3, inicio: '19:00', fin: '22:00', estado: 'en_cola', prioridad: 'alta', nota: 'Sigue al terminar la 014' },
      { folio: 'T-016', userId: 'u7', parcelId: 'P7', horas: 2, inicio: '22:00', fin: '00:00', estado: 'en_cola', prioridad: 'media', nota: '' },
      { folio: 'T-017', userId: 'u9', parcelId: 'P9', horas: 4, inicio: '00:00', fin: '04:00', estado: 'en_cola', prioridad: 'media', nota: 'Revisar carga de El Aguaje' },
      { folio: 'T-013', userId: 'u10', parcelId: 'P10', horas: 3, inicio: '12:00', fin: '14:20', estado: 'cerrada', prioridad: 'media', nota: 'Se cerró C3 por falta de carga' },
      { folio: 'T-012', userId: 'u2', parcelId: 'P2', horas: 3, inicio: '10:00', fin: '13:00', estado: 'cerrada', prioridad: 'media', nota: '' },
    ],
    actas: [
      {
        folio: 27, fecha: '15 dic 2026', tipo: 'tanda', titulo: 'Tanda 13 · El Aguaje',
        texto: 'Se cerró la compuerta 3 a las 14:20 porque el ramal se quedó sin carga. Queda pendiente revisar la fuga del kilómetro 2 antes del jueves.',
        firmas: [
          { nombre: 'Marisol Terán', rol: 'Regidora de aguas' },
          { nombre: 'Efraín Lozano', rol: 'Secretario' },
          { nombre: 'Teresa Lira', rol: 'Usuaria' },
        ],
      },
      {
        folio: 26, fecha: '15 dic 2026', tipo: 'tanda', titulo: 'Tanda 12 · Los Pilares',
        texto: 'Elvira Cázares regó Los Encinos durante tres horas con la compuerta 1 abierta. Sin incidentes.',
        firmas: [
          { nombre: 'Marisol Terán', rol: 'Regidora de aguas' },
          { nombre: 'Efraín Lozano', rol: 'Secretario' },
          { nombre: 'Elvira Cázares', rol: 'Usuaria' },
        ],
      },
      {
        folio: 25, fecha: '12 dic 2026', tipo: 'acuerdo', titulo: 'Acuerdo 21 · Tandeo en secas',
        texto: 'Con 23 días sin lluvia la asamblea acordó tandas de tres horas por parcela, cerrar El Aguaje mientras siga la fuga del kilómetro 2 y cobrar la cuota de $150 por hectárea.',
        firmas: [
          { nombre: 'Marisol Terán', rol: 'Regidora de aguas' },
          { nombre: 'Efraín Lozano', rol: 'Secretario' },
          { nombre: 'Genaro Palma', rol: 'Por la asamblea' },
        ],
      },
    ],
    recibos: [
      { folio: '041', userId: 'u7', ha: 1.1, monto: 165, fecha: '17 dic' },
      { folio: '042', userId: 'u9', ha: 1.0, monto: 150, fecha: '17 dic' },
      { folio: '043', userId: 'u6', ha: 0.9, monto: 135, fecha: '17 dic' },
    ],
    avisos: [
      { id: 'a1', tipo: 'fuga', ramal: 'c3', texto: 'Fuga en el km 2 de El Aguaje: se pierde agua antes de llegar a La Cañada.', fecha: '15 dic', estado: 'abierto', reporta: 'Marisol Terán' },
      { id: 'a2', tipo: 'sequia', ramal: null, texto: '23 días sin lluvia. La asamblea acordó cerrar El Aguaje hasta nuevo aviso.', fecha: '12 dic', estado: 'abierto', reporta: 'Efraín Lozano' },
      { id: 'a3', tipo: 'compuerta', ramal: 'c3', texto: 'La compuerta 3 se atora al subir el último tablón.', fecha: '15 dic', estado: 'abierto', reporta: 'Teresa Lira' },
    ],
    next: { tanda: 18, acta: 28, recibo: 44, aviso: 4, user: 12, parcel: 12 },
  };
}

/* ---------------------------------------------------------------- derivados */

export function flows(state) {
  const toma = (state.gates.c0.cap * state.gates.c0.apertura) / 100;
  const demanda = {};
  let total = 0;
  for (const k of ['c1', 'c2', 'c3']) {
    demanda[k] = (state.gates[k].cap * state.gates[k].apertura) / 100;
    total += demanda[k];
  }
  const factor = total > 0 ? Math.min(1, toma / total) : 0;
  const ramales = {};
  for (const k of ['c1', 'c2', 'c3']) ramales[k] = Math.round(demanda[k] * factor);
  const entregado = ramales.c1 + ramales.c2 + ramales.c3;
  return {
    toma: Math.round(toma),
    demanda: Math.round(total),
    ramales,
    sobra: Math.max(0, Math.round(toma - entregado)),
    pctHora: (toma * 3.6 * 100) / state.presa.capM3, // % de la presa por hora
    m3Hora: Math.round(toma * 3.6),
  };
}

export function pctHoraSin(state, aperturaC0) {
  const toma = (state.gates.c0.cap * aperturaC0) / 100;
  return (toma * 3.6 * 100) / state.presa.capM3;
}

export function userById(state, id) { return state.users.find((u) => u.id === id); }
export function parcelById(state, id) { return state.parcels.find((p) => p.id === id); }
export function parcelsOf(state, userId) { return state.parcels.filter((p) => p.userId === userId); }

export function tandaEnCurso(state) {
  return state.tandas.find((t) => t.estado === 'en_curso') || null;
}

export function tandaSiguiente(state) {
  return state.tandas.find((t) => t.estado === 'en_cola') || null;
}

export function colaOrdenada(state) {
  const cola = state.tandas.filter((t) => t.estado === 'en_cola');
  return cola.sort((a, b) => (a.prioridad === b.prioridad ? a.folio.localeCompare(b.folio) : a.prioridad === 'alta' ? -1 : 1));
}

export function camionesHora(state) {
  return (flows(state).toma * 3.6) / 1000; // miles de m³ por hora, por si se necesita
}

export function parcelasRegadas(state) {
  return state.parcels.filter((p) => p.estado === 'regando' || p.estado === 'recibiendo' || p.estado === 'regada').length;
}

/** Recalcula el estado de las parcelas según el agua que de verdad llega a cada ramal. */
export function syncParcels(state) {
  const f = flows(state);
  const activa = tandaEnCurso(state);
  for (const p of state.parcels) {
    const llega = f.ramales[p.ramal] > 0;
    const esActiva = activa && activa.parcelId === p.id;
    if (llega && esActiva) p.estado = 'regando';
    else if (llega) { if (p.estado === 'seca') p.estado = 'recibiendo'; } // la que ya se regó sigue «regada»
    else if (p.estado === 'regando' || p.estado === 'recibiendo') p.estado = 'regada';
  }
  return f;
}

export function resumenRamal(state, ramal) {
  const ps = state.parcels.filter((p) => p.ramal === ramal);
  const ha = ps.reduce((s, p) => s + p.ha, 0);
  return { parcelas: ps.length, ha: Math.round(ha * 10) / 10 };
}

/* ---------------------------------------------------------------- validaciones / guardado */

export function migrate(raw) {
  const base = initialState();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) throw new Error('versión desconocida');
  for (const key of ['presa', 'gates', 'parcels', 'users', 'tandas', 'actas', 'recibos', 'avisos', 'next']) {
    if (!(key in raw)) throw new Error('faltan datos: ' + key);
  }
  if (!Array.isArray(raw.parcels) || !Array.isArray(raw.tandas) || typeof raw.presa.nivelPct !== 'number') throw new Error('datos incompletos');
  return { ...base, ...raw, presa: { ...base.presa, ...raw.presa }, gates: { ...base.gates, ...raw.gates }, next: { ...base.next, ...raw.next } };
}

export function loadState(storage) {
  try {
    const txt = storage.getItem(STORAGE_KEY);
    if (!txt) return { state: initialState(), restored: false, error: null };
    return { state: migrate(JSON.parse(txt)), restored: true, error: null };
  } catch (err) {
    return { state: initialState(), restored: false, error: 'No se pudo leer la libreta guardada en este navegador; se abrió la copia de muestra.' };
  }
}

export function saveState(storage, state) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}

/* ---------------------------------------------------------------- acciones (mutan un clon) */

export function actSetGate(state, gateId, apertura) {
  const g = state.gates[gateId];
  const antes = g.apertura;
  g.apertura = Math.max(0, Math.min(100, Math.round(apertura / 25) * 25));
  syncParcels(state);
  return { gateId, antes, ahora: g.apertura };
}

export function actStartTanda(state, folio) {
  if (tandaEnCurso(state)) throw new Error('Ya hay una tanda en curso. Ciérrala antes de iniciar otra.');
  const t = state.tandas.find((x) => x.folio === folio);
  if (!t || t.estado !== 'en_cola') throw new Error('Esa tanda no está en cola.');
  t.estado = 'en_curso';
  syncParcels(state);
  return t;
}

export function actBumpTanda(state, folio) {
  const t = state.tandas.find((x) => x.folio === folio);
  if (!t || t.estado !== 'en_cola') throw new Error('Solo se puede adelantar una tanda en cola.');
  const cola = colaOrdenada(state).filter((x) => x.folio !== folio);
  t.prioridad = 'alta';
  for (const other of cola) if (other.prioridad === 'alta') other.prioridad = 'media';
  // reordenar el arreglo para que la cola respete el nuevo orden
  const idx = state.tandas.indexOf(t);
  state.tandas.splice(idx, 1);
  const pos = state.tandas.findIndex((x) => x.estado === 'en_cola');
  state.tandas.splice(pos < 0 ? state.tandas.length : pos, 0, t);
  return t;
}

export function actAsentarTanda(state, folio, { texto, firmaUsuario }) {
  const t = state.tandas.find((x) => x.folio === folio);
  if (!t) throw new Error('No existe la tanda.');
  if (t.estado === 'cerrada') throw new Error('La tanda ya está cerrada.');
  const u = userById(state, t.userId);
  const p = parcelById(state, t.parcelId);
  const folioActa = state.next.acta++;
  const acta = {
    folio: folioActa, fecha: DEMO_DATE, tipo: 'tanda',
    titulo: `Tanda ${Number(t.folio.slice(2))} · ${RAMALES[p.ramal].corto}`,
    texto: texto.trim(),
    firmas: [
      { nombre: 'Marisol Terán', rol: 'Regidora de aguas' },
      { nombre: 'Efraín Lozano', rol: 'Secretario' },
      { nombre: firmaUsuario || u.nombre, rol: 'Usuario' },
    ],
    tanda: t.folio,
  };
  t.estado = 'cerrada';
  p.estado = 'regada';
  state.actas.unshift(acta);
  syncParcels(state);
  return { acta, tanda: t };
}

export function actAddTanda(state, { userId, parcelId, horas, prioridad, nota }) {
  const folio = 'T-' + String(state.next.tanda++).padStart(3, '0');
  const t = { folio, userId, parcelId, horas, inicio: 'por asignar', fin: 'por asignar', estado: 'en_cola', prioridad, nota: (nota || '').trim() };
  state.tandas.push(t);
  return t;
}

export function actAddActa(state, { tipo, titulo, texto, usuario }) {
  const folio = state.next.acta++;
  const firmas = [
    { nombre: 'Marisol Terán', rol: 'Regidora de aguas' },
    { nombre: 'Efraín Lozano', rol: 'Secretario' },
  ];
  if (usuario) firmas.push({ nombre: usuario, rol: tipo === 'tanda' ? 'Usuario' : 'Asistente' });
  const acta = { folio, fecha: DEMO_DATE, tipo, titulo: titulo.trim(), texto: texto.trim(), firmas };
  state.actas.unshift(acta);
  return acta;
}

export function actRegistrarPago(state, userId) {
  const u = userById(state, userId);
  if (!u) throw new Error('No existe el usuario.');
  if (u.adeudo <= 0) throw new Error('Este usuario no tiene adeudo.');
  const ps = parcelsOf(state, userId);
  const ha = Math.round(ps.reduce((s, p) => s + p.ha, 0) * 10) / 10;
  const recibo = { folio: String(state.next.recibo++).padStart(3, '0'), userId, ha, monto: u.adeudo, fecha: '17 dic' };
  u.adeudo = 0;
  state.recibos.unshift(recibo);
  return recibo;
}

export function actAddUsuario(state, { nombre, parcela, cultivo, ha, ramal }) {
  const uid = 'u' + state.next.user++;
  const pid = 'P' + state.next.parcel++;
  state.users.push({ id: uid, nombre: nombre.trim(), ramal, adeudo: Math.round(ha * CUOTA_POR_HA) });
  state.parcels.push({ id: pid, nombre: parcela.trim(), cultivo, userId: uid, ha, ramal, estado: flows(state).ramales[ramal] > 0 ? 'recibiendo' : 'seca', trazo: false });
  return { user: userById(state, uid), parcel: parcelById(state, pid) };
}

export function actAddAviso(state, { tipo, ramal, texto }) {
  const aviso = { id: 'a' + state.next.aviso++, tipo, ramal: ramal || null, texto: texto.trim(), fecha: '17 dic', estado: 'abierto', reporta: 'Marisol Terán' };
  state.avisos.unshift(aviso);
  return aviso;
}

export function actToggleAviso(state, id) {
  const a = state.avisos.find((x) => x.id === id);
  if (!a) throw new Error('No existe el aviso.');
  a.estado = a.estado === 'abierto' ? 'atendido' : 'abierto';
  return a;
}
