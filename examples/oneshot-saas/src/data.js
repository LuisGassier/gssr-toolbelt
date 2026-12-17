// Datos de muestra de Cuadro Chico (demo). Todo es inventado y se etiqueta como muestra en la UI.
export const DAYS = [
  { id: 0, short: "L", name: "Lunes", date: "8 de diciembre" },
  { id: 1, short: "M", name: "Martes", date: "9 de diciembre" },
  { id: 2, short: "M", name: "Miércoles", date: "10 de diciembre" },
  { id: 3, short: "J", name: "Jueves", date: "11 de diciembre" },
  { id: 4, short: "V", name: "Viernes", date: "12 de diciembre" },
  { id: 5, short: "S", name: "Sábado", date: "13 de diciembre" },
];

export const DAY_LABEL = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export const COLORS = {
  rosa: "#E5007D",
  cobalto: "#3D6BF0",
  limon: "#DDEB32",
  naranja: "#FF8A3D",
  turq: "#3CC9BE",
  morado: "#A98BFF",
  amarillo: "#FFD43B",
  verde: "#8ED052",
};

// hours in 24h. days: 0=Lun … 5=Sáb
export const SHOWS = [
  { i: 0, start: 6, end: 8, hr: "06:00", endHr: "08:00", title: "Voces del Río", loc: "Doña Cande", desc: "Asamblea, avisos y lo que amaneció en el pueblo.", color: "rosa", days: [0, 1, 2, 3, 4], mentionTimes: ["06:40", "07:40"], guide: true },
  { i: 1, start: 8, end: 9, hr: "08:00", endHr: "09:00", title: "El Boletín de la Escuela", loc: "Tere y los chicos de sexto", desc: "Avisos de la primaria Benito Juárez y efemérides.", color: "cobalto", days: [0, 2, 4], mentionTimes: ["08:20"], guide: true },
  { i: 2, start: 9, end: 11, hr: "09:00", endHr: "11:00", title: "Cocina de Casa", loc: "Chelo", desc: "Recetas de la abuela y precios del mercado.", color: "limon", days: [0, 1, 2, 3, 4], mentionTimes: ["09:30", "10:30"], guide: true },
  { i: 3, start: 11, end: 12, hr: "11:00", endHr: "12:00", title: "Salud en la Comunidad", loc: "Rosa", desc: "Brigada de salud, herbolaria y derechos.", color: "naranja", days: [1, 3], mentionTimes: ["11:30"], guide: false },
  { i: 4, start: 12, end: 14, hr: "12:00", endHr: "14:00", title: "Recreo Musical", loc: "Kevin", desc: "Dedicatorias de la secundaria y música grabada.", color: "turq", days: [0, 1, 2, 3, 4, 5], mentionTimes: [], guide: false },
  { i: 5, start: 16, end: 18, hr: "16:00", endHr: "18:00", title: "Tardes de Barrio", loc: "Lupe", desc: "Cumpleaños, encargos y saludos a la colonia.", color: "morado", days: [0, 1, 2, 3, 4], mentionTimes: ["17:15"], guide: false },
  { i: 6, start: 18, end: 19, hr: "18:00", endHr: "19:00", title: "Palabra de Mi Tierra", loc: "Tere", desc: "Boletín en ayuujk y español, con música de la región.", color: "verde", days: [1, 3, 5], mentionTimes: ["18:30"], guide: false },
  { i: 7, start: 19, end: 21, hr: "19:00", endHr: "21:00", title: "Deportes del Pueblo", loc: "Beto", desc: "Marcador de la liga municipal y crónica desde la cancha.", color: "amarillo", days: [0, 2, 4, 5], mentionTimes: ["19:30", "20:30"], guide: false },
  { i: 8, start: 21, end: 22, hr: "21:00", endHr: "22:00", title: "Cierre y Mañana", loc: "Beto", desc: "Pendientes del día y tanda para el técnico de guardia.", color: "rosa", days: [0, 1, 2, 3, 4, 5], mentionTimes: [], guide: false },
];

// Patrocinadores de muestra. amount en pesos mexicanos al mes; canje = parte en especie.
export const SPONSORS = [
  { show: 0, name: "Abarrotes La Esquina", rubro: "Abarrotes", note: "16 años en la esquina de la plaza", amount: 1200, status: "pagado", canje: 0 },
  { show: 1, name: "Papelería El Lápiz", rubro: "Papelería", note: "Copias, engrapados y cartulinas", amount: 450, status: "pagado", canje: 0 },
  { show: 2, name: "Tortillería La Blanca", rubro: "Tortillería", note: "Maíz nixtamalizado todo el día", amount: 1000, status: "pagado", canje: 0 },
  { show: 3, name: "Farmacia San Judas", rubro: "Farmacia", note: "Genéricos y consulta los sábados", amount: 500, status: "por pagar", canje: 0 },
  { show: 5, name: "Taller El Tornillo", rubro: "Taller", note: "Afinación de la camioneta de la radio", amount: 700, status: "canje", canje: 700 },
  { show: 6, name: "Panadería La Espiga", rubro: "Panadería", note: "Pan dulce y bolillos de horno de leña", amount: 480, status: "pagado", canje: 0 },
  { show: 7, name: "Miscelánea Doña Mari", rubro: "Miscelánea", note: "Útiles, dulces y recargas", amount: 900, status: "pagado", canje: 0 },
];

export const WEEKS = 4;
export const RATE_PER_MENTION = 30; // tarifa de muestra para el cotizador

export function mentionsPerMonth(show, sponsor) {
  // si el patrocinador fue agregado en la demo, respeta su propia configuración
  if (sponsor && sponsor.custom) return sponsor.mentionsPerMonth;
  return show.mentionTimes.length * show.days.length * WEEKS;
}

// ---- guiones de muestra (3 bloques) ----
export const SCRIPTS = [
  {
    show: 0, tab: "06:00 Voces del Río", head: "Voces del Río", loc: "Doña Cande", dur: "120 min",
    note: "Si no llegó el boletín del agua, léelo tú de la hoja de la asamblea.",
    rows: [
      { t: "06:00:00", who: "CABINA", kind: "cabina", text: "Cortinilla de entrada. Música: son jarocho, 20 segundos. Sube volumen de cabina." },
      { t: "06:00:20", who: "DOÑA CANDE", kind: "loc", text: "Buenos días, Santa María del Monte. Son las seis de la mañana en Radio Huizache, 92.5. Ya está el pan en la panadería y ya abrió la tortillería. Les habla Candelaria Ríos." },
      { t: "06:02:00", who: "BOLETÍN", kind: "boletin", text: "Aviso de la asamblea: el jueves no hay agua de 9 a 1 por la reparación de la tubería. Que se prevengan las colonias de arriba." },
      { t: "06:40:00", who: "MENCIÓN", kind: "mencion", text: "Voces del Río les trae lo nuevo de Abarrotes La Esquina: despensa surtida los martes y jueves. En la esquina de la plaza, como siempre." },
      { t: "07:10:00", who: "DOÑA CANDE", kind: "loc", text: "Entrevista con la doctora Rosa sobre la brigada de salud del viernes. Las preguntas van apuntadas al reverso de esta hoja." },
      { t: "07:40:00", who: "MENCIÓN", kind: "mencion", text: "Otra vez Abarrotes La Esquina: hoy tienen frijol a 24 pesos el kilo. Abarrotes La Esquina, en la esquina de la plaza." },
      { t: "07:55:00", who: "CABINA", kind: "cabina", text: "Pase a Cocina de Casa con Chelo. No se despidan todavía." },
    ],
  },
  {
    show: 1, tab: "08:00 El Boletín", head: "El Boletín de la Escuela", loc: "Tere y los chicos de sexto", dur: "60 min",
    note: "Los chicos leen por turnos; apunta quién falta para la próxima.",
    rows: [
      { t: "08:00:00", who: "CABINA", kind: "cabina", text: "Cortinilla: timbre escolar y porra de la primaria. Entra Tere con dos alumnos." },
      { t: "08:00:30", who: "TERE", kind: "loc", text: "Muy buenos días a la comunidad escolar. Hoy es lunes 8 de diciembre y esta es la semana de la feria de ciencias de la Benito Juárez." },
      { t: "08:05:00", who: "ALUMNOS", kind: "boletin", text: "Efeméride: hoy se recuerda la creación de la Organización de las Naciones Unidas. Lo investigamos en el libro de texto." },
      { t: "08:20:00", who: "MENCIÓN", kind: "mencion", text: "Papelería El Lápiz te espera con cartulinas, pegamento y copias para tu proyecto. Está junto a la presidencia municipal." },
      { t: "08:40:00", who: "TERE", kind: "loc", text: "Aviso para mamás y papás: la junta de entrega de boletas es el viernes a las 9:00 en el patio techado." },
      { t: "08:55:00", who: "CABINA", kind: "cabina", text: "Cierre con la porra de la escuela. Pase a Cocina de Casa." },
    ],
  },
  {
    show: 2, tab: "09:00 Cocina de Casa", head: "Cocina de Casa", loc: "Chelo", dur: "120 min",
    note: "Pregunta en cabina el precio del jitomate antes de leer la lista.",
    rows: [
      { t: "09:00:00", who: "CABINA", kind: "cabina", text: "Cortinilla de entrada: cumbia suave, 15 segundos." },
      { t: "09:00:15", who: "CHELO", kind: "loc", text: "Buenos días, cocineras y cocineros. Hoy vamos a hacer caldo de res con lo que alcanza: papa, zanahoria, ejote y un hueso de cañada." },
      { t: "09:12:00", who: "CHELO", kind: "loc", text: "Primero se tuesta la cebolla y el ajo en la olla, sin aceite, hasta que amarilleen. Así queda más sabroso y no se requiere tanto." },
      { t: "09:30:00", who: "MENCIÓN", kind: "mencion", text: "Y para acompañar, Tortillería La Blanca: tortillas hechas a mano, calientitas desde las seis de la mañana." },
      { t: "09:48:00", who: "BOLETÍN", kind: "boletin", text: "Precios del mercado de muestra: jitomate a 22 pesos, cebolla a 18, papa a 26 el kilo." },
      { t: "10:30:00", who: "MENCIÓN", kind: "mencion", text: "Recuerden a Tortillería La Blanca para la comida: un kilo de tortillas de muestra y le regalan el boleto para el sorteo de la posada." },
      { t: "10:55:00", who: "CABINA", kind: "cabina", text: "Cierre: pase a Salud en la Comunidad. Música de salida, 30 segundos." },
    ],
  },
];

export const BITACORA = [
  { day: "Lun 8", hours: 16, ads: 14, content: 9, inc: "—", sign: "C. Ríos" },
  { day: "Mar 9", hours: 16, ads: 13, content: 10, inc: "Falla de luz 11:05–11:20; se repuso grabado", sign: "B. Núñez" },
  { day: "Mié 10", hours: 16, ads: 14, content: 9, inc: "—", sign: "C. Ríos" },
  { day: "Jue 11", hours: 15.67, ads: 12, content: 10, inc: "Se cortó la línea durante la entrevista", sign: "R. Jiménez" },
  { day: "Vie 12", hours: 16, ads: 14, content: 11, inc: "—", sign: "L. Tapia" },
  { day: "Sáb 13", hours: 13, ads: 9, content: 6, inc: "Barras de la estación y música grabada", sign: "B. Núñez" },
  { day: "Dom 14", hours: 6, ads: 2, content: 2, inc: "Repetición de Palabra de Mi Tierra", sign: "B. Núñez" },
];

export function bitacoraTotals() {
  const hours = BITACORA.reduce((a, r) => a + r.hours, 0);
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return {
    hours: `${h} h ${String(m).padStart(2, "0")} min`,
    ads: BITACORA.reduce((a, r) => a + r.ads, 0),
    content: BITACORA.reduce((a, r) => a + r.content, 0),
  };
}

export function fmtHours(h) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return mm ? `${hh} h ${String(mm).padStart(2, "0")} min` : `${hh} h`;
}

export const PLANS = [
  {
    id: "cuaderno", name: "Cuaderno", price: "$0", period: "para siempre", tag: null, cta: "Empezar gratis", href: "#boleta",
    pitch: "Para la radio que apenas se está organizando.",
    items: ["1 estación y 1 cabina", "Hasta 5 locutores", "Reloj semanal en cuadrícula", "1 recibo de patrocinios", "Bitácora del mes y CSV"],
  },
  {
    id: "cabina", name: "Cabina", price: "$349", period: "al mes, por estación", tag: "La más pedida", cta: "Pedir prueba de 15 días", href: "#boleta",
    pitch: "Para la radio que ya transmite todos los días.",
    items: ["1 estación, locutores ilimitados", "Reloj por día con aviso de choques", "Patrocinios y menciones al día", "Guiones y boletines por bloque", "Bitácora, reportes y 3 dispositivos"],
  },
  {
    id: "red", name: "Red", price: "$799", period: "al mes, hasta 6 estaciones", tag: null, cta: "Hablar con nosotros", href: "#boleta",
    pitch: "Para redes, colectivos y radios escolares.",
    items: ["Hasta 6 estaciones", "Todo lo del plan Cabina", "Panel de red y comparativo", "Informes por estación para tu convocatoria", "Capacitación remota: 2 h al mes"],
  },
];

export const ESTADOS = ["Aguascalientes","Baja California","Baja California Sur","Campeche","Chiapas","Chihuahua","Ciudad de México","Coahuila","Colima","Durango","Estado de México","Guanajuato","Guerrero","Hidalgo","Jalisco","Michoacán","Morelos","Nayarit","Nuevo León","Oaxaca","Puebla","Querétaro","Quintana Roo","San Luis Potosí","Sinaloa","Sonora","Tabasco","Tamaulipas","Tlaxcala","Veracruz","Yucatán","Zacatecas"];

export const WHATSAPP_DEMO = "+52 55 0000 0000";
export const WHATSAPP_LINK = "https://wa.me/525500000000";
export const MAIL_DEMO = "hola@cuadrochico.mx";
