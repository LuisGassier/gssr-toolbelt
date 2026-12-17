// Datos de MUESTRA del Módulo de Riego Tepetlapa. Todo es demostración: no hay
// cifras reales de ninguna comunidad, presa ni usuario.

export const STORAGE_KEY = "tepetlapa-riego-v1";
export const CUOTA_POR_HA = 1450;

export const CULTIVOS = ["maíz", "frijol", "alfalfa", "avena", "calabaza", "hortaliza"];
export const CULTIVO_COLOR = {
  maíz: "#d9a01e",
  frijol: "#7d3c24",
  alfalfa: "#1e6a4b",
  avena: "#b3b384",
  calabaza: "#d1782e",
  hortaliza: "#4d6b2c",
};
export const RAMAL_NOMBRE = {
  C1: "Ramal Norte",
  C2: "Ramal Sur",
  C3: "Ramal de la Loma",
};

export function initialData() {
  return {
    version: 1,
    comunidad: "San Marcos Tepetlapa",
    modulo: "Módulo de Riego 04",
    temporada: "Estiaje",
    ahoraMin: 14 * 60 + 20, // 14:20
    presa: {
      nombre: "Presa La Colorada",
      nivelBase: 4.82,
      nivel: 4.82,
      namo: 6.2,
      disponible: 310,
      lectura: "14:20",
      sensorError: false,
    },
    compuertas: [
      { id: "C1", ramal: "Ramal Norte", apertura: 55, anterior: 55, capacidad: 240, parcelas: ["P03", "P07", "P14"] },
      { id: "C2", ramal: "Ramal Sur", apertura: 35, anterior: 35, capacidad: 160, parcelas: ["P09", "P22", "P27"] },
      { id: "C3", ramal: "Ramal de la Loma", apertura: 20, anterior: 20, capacidad: 90, parcelas: ["P18", "P12"] },
    ],
    parcelas: [
      { id: "P03", nombre: "El Chapulín", usuario: "Eustorgio Santiago", ha: 1.2, cultivo: "maíz", ramal: "C1", pagado: true },
      { id: "P07", nombre: "La Joya", usuario: "Fidel Rojas", ha: 2.0, cultivo: "maíz", ramal: "C1", pagado: true },
      { id: "P14", nombre: "El Sabino", usuario: "María de Jesús Cruz", ha: 1.5, cultivo: "maíz", ramal: "C1", pagado: false },
      { id: "P09", nombre: "La Ciénega", usuario: "Rosa Elvia Martínez", ha: 1.8, cultivo: "alfalfa", ramal: "C2", pagado: true },
      { id: "P22", nombre: "Los Pinos", usuario: "Dominga Santos", ha: 1.0, cultivo: "calabaza", ramal: "C2", pagado: true },
      { id: "P27", nombre: "El Pedregal", usuario: "Genaro Bautista", ha: 1.1, cultivo: "hortaliza", ramal: "C2", pagado: false },
      { id: "P18", nombre: "La Loma", usuario: "Celso Bautista", ha: 0.8, cultivo: "avena", ramal: "C3", pagado: false },
      { id: "P12", nombre: "El Moral", usuario: "Abelardo Cruz", ha: 1.4, cultivo: "frijol", ramal: "C3", pagado: true },
    ],
    // Minutos desde las 00:00 del día de hoy; las tandas de madrugada pasan de 1440.
    tandas: [
      { id: "T2", parcela: "P14", horas: 6, inicio: 660, fin: 1020, estado: "en_curso" },
      { id: "T3", parcela: "P07", horas: 4, inicio: 1020, fin: 1260, estado: "programada" },
      { id: "T4", parcela: "P12", horas: 5, inicio: 1260, fin: 1560, estado: "programada" },
      { id: "T5", parcela: "P22", horas: 4, inicio: 1560, fin: 1800, estado: "programada" },
      { id: "T6", parcela: "P18", horas: 3, inicio: 1800, fin: 1980, estado: "programada" },
    ],
    incidencias: [
      {
        id: "INC-01",
        tipo: "fuga",
        ramal: "C2",
        descripcion: "Fuga en Ramal Sur, tramo 3, junto a la parcela 09. Pérdida estimada de 8 l/s.",
        severidad: "alta",
        estado: "abierta",
        reporta: "Rosa Elvia Martínez",
        hora: "11:40",
      },
    ],
    actas: [
      { id: "A14", folio: "Acta 14", titulo: "Cuota anual 2026", fecha: "3 nov 2026", asamblea: "Asamblea ordinaria", asistentes: 42, quorum: true, estado: "asentada", acuerdo: "Fijar la cuota anual 2026 en $1,450 por hectárea, pagadera en una sola exhibición antes del 31 de enero." },
      { id: "A15", folio: "Acta 15", titulo: "Reparación de compuerta C2", fecha: "1 dic 2026", asamblea: "Asamblea extraordinaria", asistentes: 31, quorum: true, estado: "asentada", acuerdo: "Autorizar $8,400 para cambiar el volante y la flecha de la compuerta C2 (Ramal Sur). Se ejecuta en enero." },
      { id: "A16", folio: "Acta 16", titulo: "Reparto de estiaje", fecha: "Hoy · 14:20", asamblea: "Asamblea de usuarios", asistentes: 36, quorum: true, estado: "borrador", acuerdo: "Aprueba el rol de tandas de estiaje: P14, P07, P12, P22 y P18, con 6, 4, 5, 4 y 3 horas de agua. Autoriza cerrar compuertas solo con aviso a las parcelas del ramal." },
    ],
    recibos: [
      { folio: "R-2026-0408", parcela: "P03", usuario: "Eustorgio Santiago", monto: 1740, concepto: "Cuota anual 2026 · 1.2 ha", fecha: "4 dic 2026", hora: "10:12" },
      { folio: "R-2026-0409", parcela: "P07", usuario: "Fidel Rojas", monto: 2900, concepto: "Cuota anual 2026 · 2.0 ha", fecha: "5 dic 2026", hora: "09:40" },
      { folio: "R-2026-0410", parcela: "P12", usuario: "Abelardo Cruz", monto: 2030, concepto: "Cuota anual 2026 · 1.4 ha", fecha: "9 dic 2026", hora: "12:05" },
    ],
    folios: { acta: 16, recibo: 410, incidencia: 1, tanda: 6, parcela: 27 },
  };
}

export function flowOf(gate) {
  return Math.round((gate.apertura / 100) * gate.capacidad);
}

export function totalFlow(data) {
  return data.compuertas.reduce((sum, g) => sum + flowOf(g), 0);
}

export function nivelCalculado(data) {
  const extra = totalFlow(data) - 206;
  return Math.max(0, +(data.presa.nivelBase - extra * 0.0015).toFixed(2));
}

export function fmtHora(min) {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function fmtDuracion(min) {
  const m = Math.max(0, Math.round(min));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h === 0) return `${mm} min`;
  if (mm === 0) return `${h} h`;
  return `${h}:${String(mm).padStart(2, "0")} h`;
}

export function money(n) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);
}

export function parcela(data, id) {
  return data.parcelas.find((p) => p.id === id);
}

export function compuerta(data, id) {
  return data.compuertas.find((g) => g.id === id);
}

export function tandaActual(data) {
  return data.tandas.find((t) => t.estado === "en_curso") || null;
}

export function tandaEnRiesgo(data, tanda) {
  if (!tanda) return null;
  const p = parcela(data, tanda.parcela);
  const g = p ? compuerta(data, p.ramal) : null;
  return g && flowOf(g) === 0 ? g : null;
}

export function tandasOrdenadas(data) {
  return [...data.tandas].sort((a, b) => a.inicio - b.inicio);
}

export function reflowTandas(data, startMin) {
  const ordered = tandasOrdenadas(data);
  let cursor = startMin;
  for (const t of ordered) {
    if (t.estado === "en_curso") {
      cursor = Math.max(cursor, t.fin);
      continue;
    }
    t.inicio = cursor;
    t.fin = cursor + t.horas * 60;
    cursor = t.fin;
  }
  return data;
}
