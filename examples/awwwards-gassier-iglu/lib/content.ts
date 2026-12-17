/** Todo el texto verificable de la página. Fuente: PRODUCT.md y lib/ del sitio actual de Gassier (2026-12-17). */

export const WHATSAPP_PHONE = "522226325668";
export const CALENDLY_URL = "https://calendly.com/luisgassier-lg/30min";
export const EMAIL = "luisgassier.lg@gmail.com";
export const whatsappUrl = (message: string) =>
  `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(message)}`;

export const chapters = [
  { id: "noche", label: "Inicio" },
  { id: "congelado", label: "Lo que está congelado" },
  { id: "construccion", label: "Cómo lo construimos" },
  { id: "adentro", label: "Proyectos" },
  { id: "capacidades", label: "Qué hacemos" },
  { id: "paquetes", label: "Paquetes" },
  { id: "alba", label: "Hablemos" },
] as const;

export const frozen = [
  {
    symptom: "Todo vive en papel, hojas de cálculo y correos.",
    outcome: "Un solo sistema donde cada proceso queda registrado, con roles y permisos.",
  },
  {
    symptom: "Tus sistemas no se hablan y alguien captura dos veces.",
    outcome: "Se captura una sola vez y la información viaja sola a donde se necesita.",
  },
  {
    symptom: "El reporte se arma a mano cada semana.",
    outcome: "Reportes que se generan y se envían solos, con datos al día.",
  },
] as const;

export const steps = [
  { name: "Evaluación inicial", note: "Sin costo y sin compromiso. Nos cuentas el problema con tus palabras." },
  { name: "Diagnóstico", note: "Una llamada gratuita de 30 a 45 minutos para entender cómo trabaja tu equipo." },
  { name: "Propuesta", note: "Técnica y comercial. Se cobra, y su costo se descuenta si avanzas." },
  { name: "Arranque", note: "Alcance acotado y confirmado por escrito antes de escribir código." },
  { name: "Sprints", note: "Entregas de 1 a 2 semanas. Ves avances, no promesas." },
  { name: "Pruebas", note: "Se revisa y se prueba antes de que llegue a tu gente." },
  { name: "Lanzamiento", note: "Puesta en marcha sin detener tu operación, con capacitación." },
  { name: "Estabilización", note: "30 días de acompañamiento. Después, iguala mensual si la quieres." },
] as const;

export type Project = {
  name: string;
  kind: string;
  summary: string;
  stack?: string;
  logo?: string;
  accent: string;
  link?: { href: string; label: string };
};

export const projects: readonly Project[] = [
  { name: "Leaxio", kind: "Producto propio, en producción", summary: "Software para negocios de renta: inventario, contratos, cobros y facturación.", stack: "Next.js, PostgreSQL, Stripe", logo: "/projects/leaxio.svg", accent: "#2f9e57", link: { href: "https://leaxio.com", label: "Ver leaxio.com" } },
  { name: "Gobierno de Puebla", kind: "Sector público", summary: "Sistemas a la medida para el gobierno municipal.", logo: "/projects/puebla.webp", accent: "#8a2f55" },
  { name: "Gravio", kind: "Control de pesaje en escritorio", summary: "Lee la báscula por puerto serial, imprime el ticket y sigue trabajando sin internet.", stack: "Electron, React, puerto serial", accent: "#0f8f82" },
  { name: "DashElect", kind: "Operación territorial, en producción", summary: "Mapas, metas y captura en campo, aun sin conexión.", stack: "React, Flutter, mapas GIS", logo: "/projects/dashelect.svg", accent: "#a3364a" },
  { name: "Arquicore", kind: "Producto propio, web y móvil", summary: "Bitácora y control de obra, en la web y en el teléfono.", stack: "Next.js, Flutter, Supabase", logo: "/projects/arquicore.svg", accent: "#bb5a32" },
  { name: "Teclado con IA", kind: "Proyecto propio, en desarrollo", summary: "Teclado de iPhone que corrige y traduce con IA en el propio teléfono.", stack: "Swift, iOS, Apple Intelligence", accent: "#5b3fd0" },
];

export const services = [
  { title: "Software a la medida", description: "Sistemas internos, plataformas de gestión y portales sobre cómo ya trabaja tu equipo, con continuidad y trazabilidad.", sign: "El software que usas te obliga a cambiar tu forma de trabajar." },
  { title: "Automatización de procesos", description: "Tareas, aprobaciones y reportes automáticos para reducir capturas repetidas y dar seguimiento claro.", sign: "Los avisos y las aprobaciones se hacen por mensaje." },
  { title: "Aplicaciones web", description: "Portales y herramientas desde el navegador, diseñados para tus usuarios, permisos y procesos.", sign: "Tus clientes piden avances y documentos por mensaje." },
  { title: "Aplicaciones móviles", description: "Para clientes y equipos en campo, conectadas con tu operación.", sign: "La información capturada fuera de la oficina llega tarde o incompleta." },
  { title: "Datos e IA aplicada", description: "Ordenamos los datos que ya tienes para decidir con información confiable. IA solo cuando de verdad conviene.", sign: "Las decisiones se toman con cifras que nadie puede comprobar." },
  { title: "Integraciones y APIs", description: "Conectamos sistemas nuevos y heredados para que dejen de ser islas.", sign: "Tienes un sistema heredado que nadie se atreve a tocar." },
  { title: "Migración a la nube", description: "Por etapas y sin detener el servicio que hoy da tu empresa.", sign: "Tu sistema vive en un servidor viejo que nadie quiere mover." },
  { title: "Ciberseguridad", description: "Revisamos dónde está expuesta tu información y cerramos las brechas.", sign: "No sabes con certeza quién tiene acceso a qué." },
] as const;

export const packageBands = [
  {
    title: "Ordenar mi operación",
    items: [
      { name: "Diagnóstico Rápido", price: 1500, line: "Sesión de 60 a 90 minutos con un consultor senior y un reporte por escrito." },
      { name: "Automatiza YA", price: 3500, line: "Elimina una tarea manual repetitiva con un flujo automatizado." },
    ],
  },
  {
    title: "Estar en línea",
    items: [
      { name: "Landing Express", price: 4500, line: "Página de una sola hoja para validar tu oferta. Entrega en 5 a 7 días hábiles." },
      { name: "Asistente IA", price: 5500, line: "Chatbot para las preguntas frecuentes de tus clientes, en tu sitio o WhatsApp Business." },
      { name: "Combo Negocio Digital", price: 7000, line: "Landing, una automatización básica, analítica y capacitación." },
    ],
  },
  {
    title: "Construir un sistema o app",
    items: [
      { name: "Web App a la Medida", price: 9000, line: "Hasta 2 módulos, con base de datos, panel de administración y accesos." },
      { name: "App Móvil Básica", price: 14000, line: "iOS o Android, hasta 4 pantallas principales, lista para publicarse." },
    ],
  },
  {
    title: "Startups y con IA",
    items: [
      { name: "Combo Startup MVP", price: 18000, line: "Primera versión funcional para validar con usuarios e inversionistas." },
      { name: "App con IA", price: 20000, line: "Una función de inteligencia artificial integrada a tu operación." },
    ],
  },
] as const;
