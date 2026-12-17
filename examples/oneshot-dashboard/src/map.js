// Croquis de las acequias del Módulo La Ceja (datos de muestra).
// El dibujo se genera desde el estado: el agua, las compuertas y las parcelas cambian con él.
import { CROPS, RAMALES, flows, tandaEnCurso } from './data.js';

const PARCEL_GEOM = {
  P1: [718, 186, 150, 90], P2: [712, 298, 152, 90], P3: [716, 406, 146, 90], P4: [720, 512, 140, 82],
  P5: [562, 204, 120, 70], P6: [560, 290, 124, 68], P7: [562, 374, 120, 68], P8: [560, 458, 122, 68],
  P9: [56, 300, 226, 90], P10: [60, 408, 224, 90], P11: [58, 516, 224, 78],
};

export const CHANNELS = {
  madre: 'M 240,128 C 300,124 340,108 410,114 C 440,116 462,114 486,112',
  c1: 'M 522,108 C 590,100 660,92 740,100 C 800,106 852,116 872,150 C 884,176 888,230 888,300 L 890,600',
  c2: 'M 506,130 C 512,160 520,196 522,240 L 524,600',
  c3: 'M 490,130 C 470,152 446,178 424,210 C 392,250 356,276 342,318 C 334,342 332,380 332,420 L 330,600',
};

const GATE_POS = { c0: [247, 127, false], c1: [541, 104, true], c2: [512, 170, false], c3: [465, 156, false] };
const BADGE_POS = { c0: [273, 154], c1: [566, 126], c2: [540, 192], c3: [440, 182] };

function wob(x, y, w, h, s) {
  const j = (n) => Math.sin(n * 12.9898 + s * 78.233) * 2.4;
  return `M ${x + j(1)},${y + j(2)} C ${x + w * 0.3},${y + j(3)} ${x + w * 0.7},${y + j(4)} ${x + w + j(5)},${y + j(6)} ` +
    `C ${x + w + j(7)},${y + h * 0.35} ${x + w + j(8)},${y + h * 0.7} ${x + w + j(9)},${y + h + j(9)} ` +
    `C ${x + w * 0.65},${y + h + j(11)} ${x + w * 0.3},${y + h + j(12)} ${x + j(13)},${y + h + j(14)} ` +
    `C ${x + j(15)},${y + h * 0.7} ${x + j(16)},${y + h * 0.3} ${x + j(1)},${y + j(2)} Z`;
}

function glyph(crop) {
  if (crop === 'maiz') return '<g class="glyph" transform="translate(12,13)"><path d="M6,16 L6,2 M6,6 C2,5 1,2 1,0 C4,1 6,3 6,6 M6,8 C10,7 11,4 11,2 C8,3 6,5 6,8 M6,11 C2,10 0,8 0,5 C3,6 6,9 6,11"/></g>';
  if (crop === 'alfalfa') return '<g class="glyph" transform="translate(12,13)"><path d="M5,14 L5,6 M5,6 C2,6 0,4 1,1 C4,1 5,3 5,6 M5,6 C8,6 10,4 9,1 C6,1 5,3 5,6 M1,14 L9,14"/></g>';
  if (crop === 'nopal') return '<g class="glyph" transform="translate(12,13)"><path d="M4,15 C1,11 1,5 5,4 C8,4 9,7 8,10 C12,8 15,10 14,13 C13,15 10,15 8,14 L8,15 Z M3,3 L3,1 M6,3 L7,1"/></g>';
  return '<g class="glyph" transform="translate(12,13)"><path d="M1,12 C3,3 10,2 15,3 C13,11 7,13 1,12 Z M4,9 L11,5 M6,10 L9,8"/></g>';
}

function parcelSVG(state, p, tandaActiva) {
  const g = PARCEL_GEOM[p.id];
  if (!g || !p.trazo) return '';
  const [x, y, w, h] = g;
  const c = CROPS[p.cultivo];
  const u = state.users.find((n) => n.id === p.userId);
  const d = wob(x, y, w, h, Number(p.id.slice(1)) * 1.7);
  const cx = x + w / 2;
  const compact = w < 130;
  const wet = p.estado !== 'seca';
  const cls = ['parcel', `is-${p.estado}`, compact ? 'is-compact' : 'is-big'].join(' ');
  let out = `<g class="${cls}" data-parcel="${p.id}">`;
  out += `<path class="p-base" d="${d}" fill="${c.fill}"/>`;
  out += `<path class="p-wash" d="${d}" fill="#2f7896" style="opacity:${p.estado === 'regando' ? 0.4 : p.estado === 'recibiendo' ? 0.26 : p.estado === 'regada' ? 0.14 : 0}"/>`;
  out += `<path class="p-hatch" d="${d}" fill="url(#hatch)" style="opacity:${wet ? 0.16 : 0.5}"/>`;
  out += `<path class="p-line" d="${d}"/>`;
  if (wet) out += `<path class="p-furrow" d="${d}" fill="url(#furrow)" style="opacity:${p.estado === 'regada' ? 0.25 : 0.58}"/>`;
  if (p.estado === 'regando') out += `<path class="p-line p-line-activa" d="${d}"/>`;
  const nombre = (u && u.nombre.split(' ')[0]) || '';
  if (compact) {
    const activa = p.estado === 'regando';
    out += `<text class="p-name" x="${cx}" y="${y + h / 2 - 10}" text-anchor="middle">${p.nombre}</text>`;
    out += `<text class="p-meta" x="${cx}" y="${y + h / 2 + 4}" text-anchor="middle">${c.nombre.toLowerCase()} · ${p.ha} ha</text>`;
    if (activa) {
      out += `<text class="p-state" x="${cx}" y="${y + h / 2 + 18}" text-anchor="middle">regando${tandaActiva ? ' · ' + tandaActiva.folio : ''}</text>`;
    } else {
      out += `<text class="p-user" x="${cx}" y="${y + h / 2 + 18}" text-anchor="middle">${u ? u.nombre : 'Sin usuario'}</text>`;
    }
  } else {
    out += glyph(p.cultivo);
    out += `<text class="p-name" x="${x + 34}" y="${y + 30}">${p.nombre}</text>`;
    out += `<text class="p-meta" x="${x + 34}" y="${y + 46}">${c.nombre.toLowerCase()} · ${p.ha} ha</text>`;
    out += `<text class="p-user" x="${x + 34}" y="${y + 61}">${u ? u.nombre : 'Sin usuario'}</text>`;
    out += `<text class="p-id" x="${x + w - 9}" y="${y + 17}" text-anchor="end">${p.id}</text>`;
    if (p.estado === 'regando') out += `<text class="p-state" x="${x + w - 10}" y="${y + h - 10}" text-anchor="end">regando</text>`;
    if (p.estado === 'recibiendo') out += `<text class="p-state p-state-soft" x="${x + w - 10}" y="${y + h - 10}" text-anchor="end">recibiendo agua</text>`;
    if (p.estado === 'regada') out += `<text class="p-state p-state-ok" x="${x + w - 10}" y="${y + h - 10}" text-anchor="end">regada</text>`;
  }
  out += '</g>';
  return out;
}
function cy_(y, h, off) { return y + h / 2 + off; }

function gateSVG(state, id, f) {
  const [x, y, horizontal] = GATE_POS[id];
  const g = state.gates[id];
  const abierta = f.ramales[id] !== undefined ? f.ramales[id] > 0 : f.toma > 0;
  const lift = Math.round((g.apertura / 100) * 12);
  const rot = horizontal ? ' transform="rotate(90)"' : '';
  const nm = id === 'c0' ? 'Obra de toma' : RAMALES[id].nombre;
  const etiqueta = id === 'c0'
    ? `Compuerta 0, ${nm}, ${g.apertura > 0 ? 'abierta al ' + g.apertura + ' por ciento' : 'cerrada'}. Operar compuerta.`
    : `Compuerta ${g.no}, ${nm}, ${g.apertura === 0 ? 'cerrada' : 'abierta al ' + g.apertura + ' por ciento'}, ${f.ramales[id]} litros por segundo. Operar compuerta.`;
  const [bx, by] = BADGE_POS[id];
  return `<g class="gate-hit ${abierta ? 'is-open' : 'is-closed'}" data-gate="${id}" tabindex="0" role="button" aria-label="${etiqueta}">
    <title>${etiqueta}</title>
    <circle class="hit" cx="${bx}" cy="${by}" r="27"/>
    <g transform="translate(${x},${y})">
      <g${rot}>
        <rect class="g-post" x="-13" y="-15" width="4" height="30" rx="1"/>
        <rect class="g-post" x="9" y="-15" width="4" height="30" rx="1"/>
        <rect class="g-plank" x="-9" y="${-10 - lift}" width="18" height="10" rx="1"/>
        <line class="g-stem" x1="0" y1="-15" x2="0" y2="${-10 - lift}"/>
        <circle class="g-wheel" cx="0" cy="-17" r="4.5"/>
      </g>
    </g>
    <g class="badge ${abierta ? 'is-open' : 'is-closed'}" transform="translate(${bx},${by})">
      <circle r="16"/><text y="5.5" text-anchor="middle">${g.no}</text>
    </g>
  </g>`;
}

export function buildMap(state, prevFlows = null) {
  const f = flows(state);
  const activa = tandaEnCurso(state);
  const parcels = state.parcels.map((p) => parcelSVG(state, p, activa)).join('');

  const chan = (key, d, flow, maxFlow, extra = '') => {
    if (flow <= 0) {
      return `<path class="ch-casing ch-dry ${extra}" d="${d}"/><path class="ch-bed ch-bed-dry" d="${d}"/>`;
    }
    const w = 2.4 + Math.min(1, flow / maxFlow) * 4.4;
    const antes = prevFlows ? (key === 'madre' ? prevFlows.toma : prevFlows.ramales[key]) : flow;
    const nueva = antes <= 0;
    const cambio = prevFlows && antes !== flow;
    return `<path class="ch-casing" d="${d}"/><path class="ch-bed" d="${d}"/>
      <path class="ch-water ${nueva ? 'is-new' : ''} ${cambio ? 'is-pulse' : ''}" d="${d}" style="stroke-width:${w.toFixed(2)}px" pathLength="1"/>
      <path class="ch-shine" d="${d}" style="stroke-dasharray:${(5 + w).toFixed(1)} ${(9 + w).toFixed(1)}"/>`;
  };

  const abierta1 = f.ramales.c1 > 0, abierta2 = f.ramales.c2 > 0, abierta3 = f.ramales.c3 > 0;

  return `<svg class="mapa" viewBox="0 0 1000 640" role="group" aria-label="Croquis de las acequias: presa, repartidor, tres ramales con compuertas y once parcelas. Las compuertas se pueden operar con clic o con Enter.">
  <defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="wash" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="0.5"/>
    </filter>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="#2a2116" stroke-width="1.1" stroke-opacity="0.5"/>
    </pattern>
    <pattern id="furrow" width="11" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
      <path d="M1,0 C3,3 0,6 2,10" stroke="#0c3a4d" stroke-width="1.4" fill="none" stroke-opacity="0.65"/>
    </pattern>
    <pattern id="stone" width="9" height="8" patternUnits="userSpaceOnUse">
      <path d="M0,4 L9,4 M4,0 L4,4 M7,4 L7,8" stroke="#f1e4c8" stroke-width="1" fill="none" stroke-opacity="0.5"/>
    </pattern>
    <clipPath id="presa-clip">
      <path d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    </clipPath>
  </defs>

  <g class="terrain" filter="url(#wash)" opacity="0.5">
    <path d="M 300,210 C 420,170 560,180 680,160 C 760,150 900,170 980,150 L 990,30 C 880,10 720,30 600,30 C 470,30 350,20 280,60 Z" fill="#c9b582" fill-opacity="0.45"/>
    <path d="M 20,250 C 150,230 260,260 330,250 C 300,330 290,430 300,610 L 20,620 Z" fill="#b9c29a" fill-opacity="0.4"/>
    <path d="M 540,180 C 660,170 700,180 710,180 L 710,610 L 540,610 Z" fill="#d2b98f" fill-opacity="0.35"/>
  </g>
  <g class="contours" filter="url(#rough)" fill="none" stroke="#4d4632" stroke-opacity="0.22" stroke-width="1.3">
    <path d="M 330,640 C 320,520 360,470 410,440 C 450,410 430,360 470,330"/>
    <path d="M 950,180 C 930,260 950,330 975,380"/>
    <path d="M 20,292 C 60,276 120,282 180,270"/>
  </g>

  <g class="rio" filter="url(#rough)">
    <path d="M 118,6 C 122,26 136,38 146,52" fill="none" stroke="#39667c" stroke-width="4" stroke-opacity="${f.toma > 0 ? 0.55 : 0.25}"/>
    <path d="M 128,4 C 134,22 146,34 158,50" fill="none" stroke="#39667c" stroke-width="2.2" stroke-opacity="${f.toma > 0 ? 0.45 : 0.2}"/>
  </g>

  <g class="presa">
    <path class="presa-lago" d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    <g clip-path="url(#presa-clip)">
      <rect class="presa-agua" x="30" y="${(200 - (state.presa.nivelPct / 100) * 156).toFixed(1)}" width="220" height="${(30 + (state.presa.nivelPct / 100) * 156).toFixed(1)}"/>
      <g class="presa-olas" fill="none" stroke="#e9f3f5" stroke-opacity="0.62" stroke-width="1.6">
        <path d="M 40,116 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 52,135 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 44,160 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 66,182 q 10,-5 20,0 t 20,0 t 20,0 t 20,0"/>
      </g>
    </g>
    <path class="presa-borde" d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    <path class="presa-cortina" d="M 220,55 L 242,68 L 243,190 L 222,202 Z"/>
    <path d="M 224,58 L 240,69 L 240,188 L 224,199 Z" fill="url(#stone)"/>
    <line x1="14" y1="${(200 - (state.presa.nivelPct / 100) * 156).toFixed(1)}" x2="252" y2="${(200 - (state.presa.nivelPct / 100) * 156).toFixed(1)}" class="presa-nivel"/>
  </g>

  <g class="canales" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${chan('madre', CHANNELS.madre, f.toma, 260)}
    ${chan('c1', CHANNELS.c1, f.ramales.c1, 160)}
    ${chan('c2', CHANNELS.c2, f.ramales.c2, 160)}
    ${chan('c3', CHANNELS.c3, f.ramales.c3, 150)}
  </g>

  <g class="parcels">${parcels}</g>

  <g class="repartidor" transform="translate(486,92)">
    <rect x="0" y="0" width="38" height="38" rx="3"/>
    <path d="M 6,6 L 32,32 M 32,6 L 6,32" stroke-opacity="0.35"/>
  </g>

  ${gateSVG(state, 'c0', f)}
  ${gateSVG(state, 'c1', f)}
  ${gateSVG(state, 'c2', f)}
  ${gateSVG(state, 'c3', f)}

  <g class="map-labels" aria-hidden="true">
    <text class="presa-title" x="52" y="236">PRESA EL SABINO</text>
    <text class="presa-data" x="52" y="266">${state.presa.nivelM.toFixed(2)} m · ${state.presa.nivelPct} %</text>
    <text class="ch-label" x="304" y="100" text-anchor="middle">acequia madre</text>
    <text class="ch-label" x="742" y="84" text-anchor="middle">ramal Los Pilares · ${f.ramales.c1 > 0 ? f.ramales.c1 + ' L/s' : 'cerrada'}</text>
    <text class="ch-label ch-label-v" transform="translate(546,336) rotate(90)" text-anchor="middle">ramal La Nopalera · ${f.ramales.c2 > 0 ? f.ramales.c2 + ' L/s' : 'cerrada'}</text>
    <text class="ch-label ch-label-v" transform="translate(302,450) rotate(90)" text-anchor="middle">ramal El Aguaje · ${f.ramales.c3 > 0 ? f.ramales.c3 + ' L/s' : 'cerrada'}</text>
    <g class="escala" transform="translate(556,612)">
      <path d="M 0,0 L 120,0 M 0,-4 L 0,4 M 40,-4 L 40,4 M 80,-4 L 80,4 M 120,-4 L 120,4"/>
      <text x="0" y="15">0</text><text x="120" y="15" text-anchor="end">500 m</text>
      <text class="escala-nota" x="0" y="31">croquis de muestra, sin escala real</text>
    </g>
    <g class="norte" transform="translate(42,64)">
      <path d="M 0,26 L 0,0 M 0,0 L -7,10 M 0,0 L 7,10"/>
      <text x="0" y="-6" text-anchor="middle">N</text>
    </g>
  </g>
</svg>`;
}
