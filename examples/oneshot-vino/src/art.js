// El Mandado — librería de ilustración en SVG (rotulado + imprenta popular).
// Funciones puras: devuelven cadenas SVG. Se usan en las comps, en la página
// (render de build) y en los pósters. Sin dependencias.

export const P = {
  ink: '#1c1410', ink2: '#3a2a20', cream: '#f8eed8', paper: '#f2e3c4', sand: '#e7d3ad',
  yellow: '#ffc21a', gold: '#f0a81c', red: '#e23a1e', deepred: '#8f1d10', maroon: '#6d1710',
  green: '#0f5a4e', deepgreen: '#0a3b34', leaf: '#3f8f3a', lime: '#9bc23c',
  rosa: '#e6007e', pink: '#f7a1b8', blue: '#1f3fbf', sky: '#2f8fd6', teal: '#0f8a80', orange: '#ef7a1a',
  copper: '#b85c2a', tortilla: '#e9b04a', toast: '#b96a1c', meat: '#b45a24', broth: '#b8391b'
};

// vinos: id, nombre, tipo, precio, color de etiqueta, tinta, vidrio, cápsula
export const WINES = {
  compa: { id: 'compa', name: 'El Compa Tinto', tipo: 'Tinto joven', price: 95, label: '#e23a1e', ink: '#f8eed8', strip: '#8f1d10', glass: 'tinto', cap: '#f8eed8', capInk: '#8f1d10' },
  guera: { id: 'guera', name: 'La Güera', tipo: 'Blanco joven', price: 110, label: '#ffc21a', ink: '#1f3fbf', strip: '#1f3fbf', glass: 'blanco', cap: '#1f3fbf', capInk: '#ffc21a' },
  rocio: { id: 'rocio', name: 'El Rocío', tipo: 'Rosado joven', price: 120, label: '#f7a1b8', ink: '#6d1710', strip: '#e6007e', glass: 'rosado', cap: '#e6007e', capInk: '#f8eed8' },
  consentida: { id: 'consentida', name: 'La Consentida', tipo: 'Blanco de la casa', price: 130, label: '#f8eed8', ink: '#0f5a4e', strip: '#0f5a4e', glass: 'verde', cap: '#0f5a4e', capInk: '#ffc21a' },
  prieto: { id: 'prieto', name: 'El Prieto', tipo: 'Tinto de cuerpo', price: 165, label: '#1f2f6b', ink: '#ffc21a', strip: '#0b1435', glass: 'prieto', cap: '#ffc21a', capInk: '#1c1410' },
  espumosa: { id: 'espumosa', name: 'La Espumosa', tipo: 'Espumoso blanco', price: 190, label: '#0f5a4e', ink: '#f8eed8', strip: '#ffc21a', glass: 'espumoso', cap: '#e2b13c', capInk: '#6d1710' }
};

// comidas: id, carta (nombre de lotería), nombre, unidad, capacidad por botella, paso, mín, máx, porción inicial, precio de referencia
export const FOODS = {
  tacos: { id: 'tacos', carta: 'El Taco', name: 'Tacos dorados', unidad: 'pieza', unidadPl: 'piezas', cap: 6, capTxt: '6 piezas', step: 1, min: 1, max: 30, def: 6, precio: 18, wine: 'compa', tone: '#e23a1e',
    why: 'Lo frito y la salsa piden un tinto joven, fresco y sin amargor. Tómelo un poco fresco, no helado.' },
  quesadillas: { id: 'quesadillas', carta: 'La Quesadilla', name: 'Quesadillas de comal', unidad: 'pieza', unidadPl: 'piezas', cap: 4, capTxt: '4 piezas', step: 1, min: 1, max: 20, def: 4, precio: 24, wine: 'consentida', tone: '#1f3fbf',
    why: 'La quesadilla es puritita crema y tortilla: un blanco de la casa, suave y con acidez, le quita lo empalagoso.' },
  carnitas: { id: 'carnitas', carta: 'La Carnita', name: 'Carnitas', unidad: 'kilo', unidadPl: 'kilos', cap: 0.5, capTxt: '½ kilo', step: 0.5, min: 0.5, max: 4, def: 0.5, precio: 280, wine: 'rocio', tone: '#e6007e',
    why: 'La grasa de la carnita pide algo fresco y frío. El rosado joven corta y no pelea.' },
  mariscos: { id: 'mariscos', carta: 'El Camarón', name: 'Mariscos (coctel, ceviche o aguachile)', unidad: 'orden', unidadPl: 'órdenes', cap: 1, capTxt: '1 orden', step: 1, min: 1, max: 6, def: 1, precio: 140, wine: 'guera', tone: '#0f8a80',
    why: 'Ceviche, aguachile y coctel van con blanco joven y cítrico. Bien frío, como el camarón.' },
  birria: { id: 'birria', carta: 'La Birria', name: 'Birria de res con consommé', unidad: 'plato', unidadPl: 'platos', cap: 2, capTxt: '2 platos', step: 1, min: 1, max: 12, def: 2, precio: 95, wine: 'prieto', tone: '#8f1d10',
    why: 'El consomé y la carne de res aguantan un tinto con cuerpo. Aquí sí se puede tomar a temperatura de cuarto.' },
  pozole: { id: 'pozole', carta: 'El Pozole', name: 'Pozole rojo con tostadas', unidad: 'plato', unidadPl: 'platos', cap: 2, capTxt: '2 platos', step: 1, min: 1, max: 12, def: 2, precio: 110, wine: 'espumosa', tone: '#0f5a4e',
    why: 'El pozole es de fiesta: la burbuja fría y limpia le va al caldo y al brindis.' }
};

export const WINE_ORDER = ['compa', 'guera', 'rocio', 'consentida', 'prieto', 'espumosa'];
export const WINE_PAIR = { compa: 'tacos', guera: 'mariscos', rocio: 'carnitas', consentida: 'quesadillas', prieto: 'birria', espumosa: 'pozole' };
export const WINE_NOTE = {
  compa: 'Para tacos dorados, de canasta, tortas y antojitos fritos.',
  guera: 'Para coctel, ceviche, aguachile y pescado frito.',
  rocio: 'Para carnitas, cochinita y tacos de guisado.',
  consentida: 'Para quesadillas, sopes, tlacoyos y queso.',
  prieto: 'Para birria, barbacoa, mole y comida corrida.',
  espumosa: 'Para pozole, cumpleaños y cualquier brindis.'
};

export function sharedDefs() {
  return `<svg class="art-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="2.2" cy="2.2" r="1.5" fill="${P.ink}"/></pattern>
  <pattern id="dotsS" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="1.6" cy="1.6" r="1.05" fill="${P.ink}"/></pattern>
  <pattern id="dotsW" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="2.2" cy="2.2" r="1.5" fill="${P.cream}"/></pattern>
  <pattern id="dotsR" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><circle cx="2.2" cy="2.2" r="1.55" fill="${P.red}"/></pattern>
  <pattern id="dotsB" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="2.2" cy="2.2" r="1.5" fill="${P.blue}"/></pattern>
  <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 6 L6 0" stroke="${P.ink}" stroke-width="1.3"/></pattern>
  <pattern id="bubbles" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="6" r="2.2" fill="none" stroke="${P.cream}" stroke-width="1.4"/><circle cx="16" cy="15" r="3" fill="none" stroke="${P.cream}" stroke-width="1.4"/><circle cx="10" cy="19" r="1.3" fill="${P.cream}"/></pattern>
  <linearGradient id="g-tinto" x1="0" x2="1"><stop offset="0" stop-color="#0b1511"/><stop offset=".22" stop-color="#264a38"/><stop offset=".34" stop-color="#3d6b52"/><stop offset=".5" stop-color="#17301f"/><stop offset="1" stop-color="#09110d"/></linearGradient>
  <linearGradient id="g-blanco" x1="0" x2="1"><stop offset="0" stop-color="#4b6b2a"/><stop offset=".26" stop-color="#a9c96a"/><stop offset=".38" stop-color="#d7e8a0"/><stop offset=".55" stop-color="#8fb254"/><stop offset="1" stop-color="#405e24"/></linearGradient>
  <linearGradient id="g-rosado" x1="0" x2="1"><stop offset="0" stop-color="#9c3552"/><stop offset=".26" stop-color="#f3a0b5"/><stop offset=".4" stop-color="#ffd3dc"/><stop offset=".58" stop-color="#ec8aa3"/><stop offset="1" stop-color="#8a2c46"/></linearGradient>
  <linearGradient id="g-verde" x1="0" x2="1"><stop offset="0" stop-color="#22350d"/><stop offset=".24" stop-color="#5d7a2c"/><stop offset=".36" stop-color="#94aa4a"/><stop offset=".52" stop-color="#4c6522"/><stop offset="1" stop-color="#1d2c0b"/></linearGradient>
  <linearGradient id="g-prieto" x1="0" x2="1"><stop offset="0" stop-color="#0d0910"/><stop offset=".24" stop-color="#3a2238"/><stop offset=".36" stop-color="#5c3a58"/><stop offset=".52" stop-color="#2a1628"/><stop offset="1" stop-color="#0a060b"/></linearGradient>
  <linearGradient id="g-espumoso" x1="0" x2="1"><stop offset="0" stop-color="#0c2019"/><stop offset=".24" stop-color="#28503f"/><stop offset=".36" stop-color="#4b7d66"/><stop offset=".52" stop-color="#1b3a2c"/><stop offset="1" stop-color="#081711"/></linearGradient>
  <linearGradient id="g-steel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9d2c2"/><stop offset=".35" stop-color="#8f8778"/><stop offset=".6" stop-color="#5b5448"/><stop offset="1" stop-color="#2e2a24"/></linearGradient>
  <linearGradient id="g-brass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".4" stop-color="#e0a23a"/><stop offset=".7" stop-color="#a86a1c"/><stop offset="1" stop-color="#6e3f10"/></linearGradient>
  <linearGradient id="g-iron" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6a5a52"/><stop offset=".4" stop-color="#3a2d28"/><stop offset="1" stop-color="#1b1310"/></linearGradient>
  <pattern id="plyTex" patternUnits="userSpaceOnUse" width="210" height="210"><image href="/tex/plywood.jpg" width="210" height="210" preserveAspectRatio="xMidYMid slice"/></pattern>
  <filter id="rough" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="roughSm" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.04" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#140b07" flood-opacity=".45"/></filter>
  </defs></svg>`;
}

// rng determinista para "desorden" reproducible
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ---------------------------------------------------------------- botellas
// viewBox local: 0 0 140 430. Devuelve <g>. Estilo de imprenta: color plano,
// banda de sombra, brillos en barra y contorno grueso (nada de vidrio "foto").
export const GLASS = {
  compa: ['#1a4031', '#0c2018', '#4f8a6a', '#f8eed8'],
  guera: ['#a6c866', '#6c8e3c', '#eef7c4', '#4a6a24'],
  rocio: ['#f29db4', '#c05a7c', '#ffe0e7', '#8a2c46'],
  consentida: ['#556e20', '#30430f', '#a3bb52', '#26360c'],
  prieto: ['#1e1526', '#0b0810', '#6a4a66', '#f8eed8'],
  espumosa: ['#15392c', '#081812', '#4b7d66', '#f8eed8']
};
export function bottleG(id, o = {}) {
  const w = WINES[id];
  const { x = 0, y = 0, scale = 1, rot = 0, label = true, tag = '' } = o;
  const [base, dark, light, hi] = GLASS[id];
  const spark = id === 'espumosa';
  const shape = spark
    ? 'M36 430 L36 250 Q36 214 52 196 Q58 160 56 126 L56 96 L50 92 L50 70 L90 70 L90 92 L84 96 L84 126 Q82 160 88 196 Q104 214 104 250 L104 430 Z'
    : 'M30 430 L30 236 Q30 186 56 162 L58 108 L56 104 L56 64 L84 64 L84 104 L82 108 L84 162 Q110 186 110 236 L110 430 Z';
  const capTop = 56, capBot = 102;
  let labelSvg = '';
  if (label) {
    const y0 = spark ? 262 : 232, h = spark ? 118 : 128;
    labelSvg = `<g transform="rotate(-1.5 70 ${y0 + h / 2})">
      <path d="M${spark ? 40 : 34} ${y0 + 3} Q70 ${y0 - 3} ${spark ? 100 : 106} ${y0 + 2} L${spark ? 100 : 106} ${y0 + h - 2} Q70 ${y0 + h + 4} ${spark ? 40 : 34} ${y0 + h - 3} Z" fill="${w.label}" stroke="${P.ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M${spark ? 40 : 34} ${y0 + h - 26} L${spark ? 100 : 106} ${y0 + h - 26} L${spark ? 100 : 106} ${y0 + h - 2} Q70 ${y0 + h + 4} ${spark ? 40 : 34} ${y0 + h - 3} Z" fill="${w.strip}"/>
      ${labelArt(id, w, y0, h)}
    </g>`;
  }
  const tagSvg = tag ? `<g transform="translate(96 150)"><line x1="0" y1="0" x2="16" y2="-16" stroke="${P.ink}" stroke-width="2"/><g transform="rotate(8 16 -16)"><rect x="2" y="-42" width="48" height="30" rx="3" fill="${P.cream}" stroke="${P.ink}" stroke-width="2.4"/><path d="M10 -32 h32 M10 -24 h22" stroke="${P.ink}" stroke-width="2.2"/></g></g>` : '';
  return `<g class="bottle bottle-${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <ellipse cx="70" cy="428" rx="48" ry="8" fill="#120a06" opacity=".32"/>
    <path d="${shape}" fill="${base}" stroke="${P.ink}" stroke-width="5.5" stroke-linejoin="round"/>
    ${spark
      ? `<path d="M88 426 L88 254 Q86 224 78 206 L94 214 Q100 236 100 260 L100 426 Z" fill="${dark}" opacity=".7"/>
         <rect x="43" y="262" width="10" height="132" rx="5" fill="${light}" opacity=".85"/>
         <rect x="57" y="110" width="5" height="38" rx="2.5" fill="${light}" opacity=".8"/>
         <path d="M42 250 Q44 228 56 208" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round" opacity=".85"/>`
      : `<path d="M90 426 L90 240 Q90 214 100 198 L104 206 Q98 224 98 252 L98 426 Z" fill="${dark}" opacity=".75"/>
         <rect x="39" y="250" width="10" height="150" rx="5" fill="${light}" opacity=".85"/>
         <rect x="53" y="276" width="4.5" height="92" rx="2.2" fill="${hi}" opacity=".45"/>
         <rect x="64" y="114" width="5" height="36" rx="2.5" fill="${light}" opacity=".8"/>
         <path d="M39 246 Q42 204 62 184" fill="none" stroke="${light}" stroke-width="6.5" stroke-linecap="round" opacity=".85"/>`}
    <path d="M${spark ? 54 : 58} 104 Q70 110 ${spark ? 86 : 82} 104" fill="none" stroke="${P.ink}" stroke-width="3" opacity=".6"/>
    <path d="M${spark ? 50 : 55} ${capTop} L${spark ? 90 : 85} ${capTop} L${spark ? 88 : 83} ${capBot} Q70 ${capBot + 5} ${spark ? 52 : 57} ${capBot} Z" fill="${w.cap}" stroke="${P.ink}" stroke-width="4.4" stroke-linejoin="round"/>
    <rect x="${spark ? 58 : 62}" y="${capTop + 8}" width="5" height="${capBot - capTop - 16}" rx="2.5" fill="${hi}" opacity=".5"/>
    ${spark ? `<path d="M50 76 h40 M50 84 h40" stroke="${P.ink}" stroke-width="2" opacity=".5"/><circle cx="70" cy="146" r="10" fill="${w.cap}" stroke="${P.ink}" stroke-width="3"/><path d="M62 146 q8 -8 16 0" fill="none" stroke="${P.ink}" stroke-width="2.4"/>` : ''}
    ${labelSvg}${tagSvg}
  </g>`;
}

function labelArt(id, w, y0, h) {
  const cx = 70;
  const t = (txt, y, size, fam = 'Bowlby One', ls = 0) => `<text x="${cx}" y="${y}" text-anchor="middle" font-family="${fam}, sans-serif" font-size="${size}" fill="${w.ink}" letter-spacing="${ls}">${txt}</text>`;
  const stripInk = w.strip === '#ffc21a' ? P.ink : (w.strip === '#f8eed8' ? P.ink : P.cream);
  const stripTxt = `<text x="${cx}" y="${y0 + h - 9}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="7.2" letter-spacing=".7" fill="${stripInk}">${w.tipo.toUpperCase()}</text>`;
  let art = '';
  if (id === 'compa') {
    art = `${t('EL', y0 + 22, 12)}${t('COMPA', y0 + 41, 17)}${t('TINTO', y0 + 58, 17)}
      <g transform="translate(${cx} ${y0 + 68})"><path d="M-22 6 Q-22 -14 0 -14 Q22 -14 22 6 Z" fill="${P.yellow}" stroke="${P.ink}" stroke-width="2.4"/><path d="M-18 2 q6 -6 12 0 t12 0" fill="none" stroke="${P.ink}" stroke-width="2"/><circle cx="-8" cy="-8" r="2" fill="${P.leaf}"/><circle cx="6" cy="-9" r="2" fill="${P.leaf}"/></g>`;
  } else if (id === 'guera') {
    art = `${t('LA', y0 + 24, 12)}${t('GÜERA', y0 + 43, 17)}
      <g transform="translate(${cx} ${y0 + 68})"><circle r="12" fill="${P.cream}" stroke="${P.ink}" stroke-width="2.4"/><path d="M-12 0 h24 M0 -12 v24 M-8 -8 l16 16 M8 -8 l-16 16" stroke="${P.yellow}" stroke-width="3"/></g>`;
  } else if (id === 'rocio') {
    art = `${t('EL', y0 + 22, 11)}${t('ROCÍO', y0 + 40, 16)}
      <g transform="translate(${cx} ${y0 + 60})"><path d="M-24 0 A24 24 0 0 1 24 0 Z" fill="${P.yellow}" stroke="${P.ink}" stroke-width="2.4"/><path d="M-30 -4 l-5 -5 M-22 -15 l-4 -7 M0 -25 v-7 M22 -15 l4 -7 M30 -4 l5 -5" stroke="${P.yellow}" stroke-width="3.4" stroke-linecap="round"/></g>`;
  } else if (id === 'consentida') {
    art = `${t('LA', y0 + 21, 11)}${t('CONSEN-', y0 + 37, 13)}${t('TIDA', y0 + 53, 16)}
      <path d="M52 ${y0 + 68} q18 -14 36 0" fill="none" stroke="${P.yellow}" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="${y0 + 66}" r="3" fill="${P.red}"/><circle cx="82" cy="${y0 + 66}" r="3" fill="${P.red}"/>`;
  } else if (id === 'prieto') {
    art = `${t('EL', y0 + 22, 11)}${t('PRIETO', y0 + 40, 16)}
      <circle cx="${cx}" cy="${y0 + 66}" r="14" fill="none" stroke="${P.yellow}" stroke-width="2.6"/><path d="M-9 0 l6 -8 l6 8 l6 -8 l6 8" transform="translate(${cx - 9} ${y0 + 69})" fill="none" stroke="${P.yellow}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (id === 'espumosa') {
    art = `${t('LA', y0 + 21, 11)}${t('ESPU-', y0 + 37, 14)}${t('MOSA', y0 + 54, 16)}
      <circle cx="50" cy="${y0 + 72}" r="5" fill="none" stroke="${P.yellow}" stroke-width="2.2"/><circle cx="88" cy="${y0 + 80}" r="4" fill="none" stroke="${P.yellow}" stroke-width="2.2"/><circle cx="80" cy="${y0 + 66}" r="2.4" fill="${P.yellow}"/>`;
  }
  return `${art}${stripTxt}`;
}

export function bottleSVG(id, o = {}) {
  const { w = 140, h = 430, cls = '', g = {} } = o;
  return `<svg class="art-bottle ${cls}" viewBox="-6 -4 152 440" width="${w}" height="${h}" role="img" aria-label="${WINES[id].name}, ${WINES[id].tipo}">${bottleG(id, g)}</svg>`;
}

// ---------------------------------------------------------------- platos y antojos
const ST = `stroke="${P.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

function plate(rx = 140, ry = 56, rim = P.green, cx = 170, cy = 196) {
  const k = rx / 140;
  return `<ellipse cx="${cx}" cy="${cy + ry * 0.62}" rx="${rx * 0.9}" ry="${ry * 0.34}" fill="#120a06" opacity=".3"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${rim}" ${ST}/>
  <ellipse cx="${cx}" cy="${cy - 5}" rx="${rx * 0.86}" ry="${ry * 0.8}" fill="${P.cream}" stroke="${P.ink}" stroke-width="3"/>
  <ellipse cx="${cx}" cy="${cy + 2}" rx="${rx * 0.6}" ry="${ry * 0.46}" fill="#e4d2b2" opacity=".8"/>
  <path d="M${cx - rx * 0.86} ${cy - 5} A${rx * 0.86} ${ry * 0.8} 0 0 1 ${cx + rx * 0.86} ${cy - 5}" fill="none" stroke="${P.ink}" stroke-width="2.4" opacity=".5"/>`;
}

function lime(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-24 4 A24 24 0 0 1 24 4 Z" fill="${P.leaf}" ${ST.replace('5','4')}/>
    <path d="M-18 2 A18 18 0 0 1 18 2 Z" fill="${P.lime}"/>
    <path d="M0 2 L0 -15 M0 2 L-12 -8 M0 2 L12 -8 M-7 2 L-15 0 M7 2 L15 0" stroke="${P.cream}" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}
function radish(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="15" ry="13" fill="${P.cream}" ${ST.replace('5','3.4')}/><ellipse rx="15" ry="13" fill="none" stroke="${P.rosa}" stroke-width="5" opacity=".85"/><path d="M-6 -3 q6 5 12 0 M-4 4 q4 3 8 0" stroke="${P.pink}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
}
function tostadaDisc(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse rx="40" ry="40" fill="${P.gold}" stroke="${P.ink}" stroke-width="4"/><ellipse rx="31" ry="31" fill="none" stroke="${P.toast}" stroke-width="3" stroke-dasharray="5 7"/><circle cx="-10" cy="-12" r="2.4" fill="${P.toast}"/><circle cx="14" cy="6" r="2.4" fill="${P.toast}"/><circle cx="-4" cy="18" r="2.4" fill="${P.toast}"/><circle cx="8" cy="-20" r="2.4" fill="${P.toast}"/></g>`;
}

// taco dorado: domo frito con borde ondulado, relleno y topping
function tacoDorado(x, y, s = 1, rot = 0, o = {}) {
  const { shell = '#e9a83c', edge = '#b6661a', fill = P.deepred, fill2 = P.yellow, flat = false } = o;
  const top = flat
    ? `M-64 2 Q-62 -44 -20 -52 Q20 -58 62 -40 Q68 -22 62 2 Q0 12 -64 2 Z`
    : `M-66 2 Q-74 -34 -44 -52 Q-10 -70 30 -56 Q62 -44 64 2 Q0 12 -66 2 Z`;
  const crimp = flat
    ? `M-56 -34 q10 -10 20 -12 q10 6 20 2 q10 -8 22 -8 q12 4 22 0 q14 6 22 22`
    : `M-60 -30 q8 -14 20 -18 q10 8 20 2 q10 -12 22 -10 q12 8 24 2 q14 2 22 24`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="${top}" fill="${shell}" ${ST}/>
    <path d="M-58 -14 Q-30 -20 0 -16 Q32 -20 58 -12" fill="none" stroke="${edge}" stroke-width="9" opacity=".55" stroke-linecap="round"/>
    <path d="${crimp}" fill="none" stroke="${edge}" stroke-width="8" stroke-linecap="round"/>
    <path d="${crimp}" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 9"/>
    <g transform="translate(0 -34)"><path d="M-34 8 q6 -14 16 -8 q8 -14 18 -4 q10 -12 20 -2 q10 -4 14 8 q-34 10 -68 6 Z" fill="${fill}" stroke="${P.ink}" stroke-width="3.4" stroke-linejoin="round"/><circle cx="-14" cy="2" r="4" fill="${fill2}"/><circle cx="10" cy="-1" r="4" fill="${fill2}"/></g>
    <path d="M-34 -44 q8 -12 20 -6 q6 -12 18 -6" fill="none" stroke="${P.leaf}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-26 -50 q10 10 22 0 q10 10 22 0" fill="none" stroke="${P.cream}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="-42" cy="-36" r="3.4" fill="${P.cream}"/><circle cx="34" cy="-42" r="3.4" fill="${P.cream}"/><circle cx="6" cy="-52" r="3" fill="${P.red}"/><circle cx="-12" cy="-18" r="3" fill="${P.toast}" opacity=".8"/><circle cx="28" cy="-22" r="3.6" fill="${P.toast}" opacity=".8"/>
  </g>`;
}

const FOOD_ART = {
  tacos() {
    return `<g>
      ${plate(146, 58, P.green, 170, 196)}
      ${tacoDorado(122, 156, 0.9, -9)}
      ${tacoDorado(222, 156, 0.9, 9)}
      ${tacoDorado(172, 190, 1.04, 0)}
      ${lime(292, 180, 0.92, 14)}
      ${radish(50, 192, 0.85)}
      <path d="M296 196 q10 -4 18 2" fill="none" stroke="${P.leaf}" stroke-width="5" stroke-linecap="round"/>
    </g>`;
  },
  quesadillas() {
    return `<g>
      ${plate(146, 58, P.blue, 170, 196)}
      ${tacoDorado(128, 160, 0.98, -10, { shell: '#efb54a', edge: '#c07a22', fill: P.cream, fill2: P.leaf, flat: true })}
      ${tacoDorado(214, 164, 1.02, 8, { shell: '#efb54a', edge: '#c07a22', fill: P.cream, fill2: P.leaf, flat: true })}
      <path d="M150 196 q-6 18 4 26 q10 8 16 -6 q4 -10 14 -4 q10 6 18 -2" fill="none" stroke="${P.cream}" stroke-width="9" stroke-linecap="round"/>
      <path d="M150 196 q-6 18 4 26 q10 8 16 -6 q4 -10 14 -4 q10 6 18 -2" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>
      <path d="M56 180 q10 -22 40 -14 q10 8 -2 16 q-20 8 -38 -2 Z" fill="${P.leaf}" ${ST.replace('5','4')}/>
      <path d="M60 178 q14 -10 30 -4" stroke="${P.lime}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M292 176 q-4 -26 -28 -30 q-10 16 8 26 q8 6 20 4 Z" fill="${P.green}" ${ST.replace('5','4')}/>
      <path d="M280 164 q-10 -8 -14 -2 M270 172 q-10 -4 -14 2" stroke="${P.lime}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      ${radish(268, 200, 0.78)}
    </g>`;
  },
  carnitas() {
    const r = rng(11);
    const cols = ['#e0964a', '#c9762e', '#f0b46a', '#a9551f', '#d4863a'];
    let chunks = '';
    // montón: filas de abajo hacia arriba
    const rows = [[70, 250, 9, 198], [92, 232, 8, 176], [112, 204, 7, 158], [140, 168, 5, 150]];
    rows.forEach(([x0, x1, n, y], ri) => {
      for (let i = 0; i < n; i++) {
        const cx = x0 + (x1 - x0) * (i + 0.5) / n + (r() - 0.5) * 10;
        const cy = y + (r() - 0.5) * 14 + (ri === 3 ? -6 : 0);
        const w = 20 + r() * 12, h = 15 + r() * 9;
        const c = cols[Math.floor(r() * cols.length)];
        chunks += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${((r() - 0.5) * 50).toFixed(1)})"><rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="7" fill="${c}" stroke="${P.ink}" stroke-width="4"/><path d="M${(-w / 4).toFixed(1)} ${(-h / 4).toFixed(1)} q${(w / 4).toFixed(1)} -4 ${(w / 2).toFixed(1)} 2" fill="none" stroke="${P.cream}" stroke-width="2.6" opacity=".5" stroke-linecap="round"/></g>`;
      }
    });
    return `<g>
      ${plate(150, 60, P.red, 170, 198)}
      ${chunks}
      <path d="M96 142 q10 -10 24 -8 M120 130 q12 -8 24 -2 M188 128 q12 -6 22 2" fill="none" stroke="${P.leaf}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="112" cy="150" r="3.6" fill="${P.cream}"/><circle cx="206" cy="142" r="3.6" fill="${P.cream}"/><circle cx="160" cy="132" r="3.6" fill="${P.cream}"/>
      ${lime(298, 184, 0.95, 18)}
      ${radish(44, 190, 0.8)}
      <g transform="translate(262 206)"><ellipse rx="34" ry="10" fill="${P.tortilla}" ${ST.replace('5','3.6')}/><path d="M-28 -4 q28 -10 56 0" fill="none" stroke="${P.toast}" stroke-width="3"/><ellipse cy="-9" rx="30" ry="9" fill="${P.tortilla}" ${ST.replace('5','3.6')}/><path d="M-22 -12 q22 -8 44 0" fill="none" stroke="${P.toast}" stroke-width="3"/><circle cx="-8" cy="-10" r="2.2" fill="${P.toast}"/><circle cx="10" cy="-12" r="2.2" fill="${P.toast}"/></g>
    </g>`;
  },
  mariscos() {
    const shrimp = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M0 0 C-34 -2 -44 -34 -24 -54 C-8 -68 18 -62 26 -46 C10 -52 -8 -48 -14 -34 C-20 -20 -8 -12 4 -14 Z" fill="#f28a45" ${ST}/>
      <path d="M-30 -44 l8 6 M-36 -30 l10 4 M-30 -16 l9 5 M-16 -58 l4 8 M-2 -58 l4 10" stroke="${P.deepred}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M24 -48 q16 -8 26 -2 q-8 10 -22 10 q12 6 16 16 q-14 4 -24 -8 Z" fill="${P.red}" ${ST.replace('5','4')}/>
    </g>`;
    return `<g>
      ${plate(132, 52, P.yellow, 168, 202)}
      <g transform="translate(150 0)">
        <ellipse cx="0" cy="236" rx="56" ry="12" fill="${P.cream}" ${ST.replace('5','4')}/>
        <path d="M-10 234 L-7 160 L7 160 L10 234 Z" fill="${P.cream}" ${ST.replace('5','4')}/>
        <path d="M-62 92 Q-56 164 0 168 Q56 164 62 92 Z" fill="#e9dcc6" ${ST}/>
        <path d="M-54 100 Q-48 158 0 161 Q48 158 54 100 Z" fill="#e8553a"/>
        <path d="M-46 118 q22 10 44 2 q22 -8 44 -2 M-40 138 q20 12 40 4 q22 -8 40 -2" fill="none" stroke="${P.cream}" stroke-width="3" opacity=".55" stroke-linecap="round"/>
        <rect x="-28" y="112" width="13" height="11" rx="3" fill="${P.leaf}" transform="rotate(-12 -22 117)"/>
        <rect x="10" y="126" width="16" height="13" rx="4" fill="${P.lime}" stroke="${P.leaf}" stroke-width="2.6" transform="rotate(10 18 132)"/>
        <rect x="-8" y="138" width="14" height="10" rx="3" fill="${P.leaf}" transform="rotate(6 -1 143)"/>
        <circle cx="-22" cy="132" r="3.6" fill="${P.cream}"/><circle cx="28" cy="108" r="3.6" fill="${P.cream}"/><circle cx="4" cy="118" r="3.2" fill="${P.cream}"/><circle cx="-34" cy="110" r="3" fill="${P.cream}"/>
        <ellipse cx="0" cy="92" rx="62" ry="17" fill="none" stroke="${P.ink}" stroke-width="5"/>
        <ellipse cx="0" cy="92" rx="62" ry="17" fill="#f8eed8" opacity=".25"/>
        ${shrimp(-52, 94, 0.9, 8)}
        ${shrimp(52, 92, 0.86, 196)}
        ${shrimp(-20, 86, 0.8, -24)}
        ${lime(50, 78, 0.8, -24)}
      </g>
      ${tostadaDisc(292, 176, 0.72, 14)}
      ${tostadaDisc(276, 200, 0.68, -8)}
      <g transform="translate(38 196)"><path d="M-26 4 Q-26 -16 0 -16 Q26 -16 26 4 Z" fill="${P.red}" ${ST.replace('5','4')}/><circle cx="-8" cy="-6" r="2.6" fill="${P.cream}"/><circle cx="8" cy="-8" r="2.6" fill="${P.cream}"/><path d="M-14 -1 q6 4 12 0" stroke="${P.leaf}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
    </g>`;
  },
  birria() {
    return `<g>
      ${plate(146, 58, P.ink2, 170, 198)}
      ${tacoDorado(126, 162, 0.96, -10, { shell: '#a3241b', edge: '#6b140e', fill: '#5a2210', fill2: P.cream, flat: true })}
      ${tacoDorado(218, 162, 0.96, 10, { shell: '#a3241b', edge: '#6b140e', fill: '#5a2210', fill2: P.cream, flat: true })}
      ${tacoDorado(170, 194, 1.06, 0, { shell: '#b02c1e', edge: '#6b140e', fill: '#5a2210', fill2: P.cream, flat: true })}
      <path d="M148 210 q10 16 26 8 q6 -6 14 4 q8 10 20 0" fill="none" stroke="${P.cream}" stroke-width="8" stroke-linecap="round"/>
      <g transform="translate(292 176)">
        <path d="M-26 -14 L-20 18 Q0 26 20 18 L26 -14 Z" fill="${P.cream}" ${ST.replace('5','4')}/>
        <ellipse cx="0" cy="-14" rx="26" ry="9" fill="${P.broth}" ${ST.replace('5','4')}/>
        <ellipse cx="0" cy="-14" rx="19" ry="6" fill="#d9552c"/>
        <path d="M-10 -15 q4 -4 8 0 M6 -12 q4 -3 8 0" stroke="${P.cream}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="-2" cy="-17" r="2.4" fill="${P.leaf}"/>
      </g>
      ${lime(50, 184, 0.9, -12)}
      ${radish(104, 204, 0.72)}
    </g>`;
  },
  pozole() {
    const r = rng(5);
    let top = '';
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 70;
      const x = 165 + Math.cos(a) * d, y = 118 + Math.sin(a) * d * 0.3;
      top += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(7 + r() * 3).toFixed(1)}" ry="${(5 + r() * 2).toFixed(1)}" fill="${r() < 0.5 ? '#f5df9c' : '#f0cf7c'}" stroke="${P.ink}" stroke-width="2.4"/>`;
    }
    return `<g>
      <ellipse cx="168" cy="238" rx="120" ry="16" fill="#120a06" opacity=".3"/>
      <path d="M62 108 Q66 214 168 222 Q270 214 274 108 Z" fill="${P.cream}" ${ST}/>
      <path d="M68 152 Q168 176 268 152 L266 172 Q168 198 70 172 Z" fill="${P.red}" stroke="${P.ink}" stroke-width="3"/>
      <path d="M84 162 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" fill="none" stroke="${P.yellow}" stroke-width="3.4" stroke-linejoin="round" transform="translate(-4 8)"/>
      <g transform="translate(0 6)">
        <path d="M86 100 Q84 74 96 62" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>
        <path d="M250 104 Q250 76 236 64" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>
        ${tostadaDisc(66, 76, 0.86, -18)}
        <ellipse cx="168" cy="110" rx="104" ry="32" fill="${P.cream}" ${ST}/>
        <ellipse cx="168" cy="112" rx="90" ry="25" fill="${P.broth}" stroke="${P.ink}" stroke-width="3"/>
        ${top}
        <path d="M96 108 q14 -12 26 -2 q12 -10 24 0 q10 -8 22 2" fill="none" stroke="${P.leaf}" stroke-width="7" stroke-linecap="round"/>
        <path d="M190 100 q10 -10 22 -2 q10 -8 20 2 q10 -6 18 4" fill="none" stroke="${P.leaf}" stroke-width="7" stroke-linecap="round"/>
        <g fill="${P.cream}" stroke="${P.rosa}" stroke-width="4"><circle cx="118" cy="104" r="9"/><circle cx="206" cy="104" r="8.6"/><circle cx="160" cy="96" r="9"/></g>
        <g fill="${P.pink}"><circle cx="118" cy="104" r="3"/><circle cx="206" cy="104" r="3"/><circle cx="160" cy="96" r="3"/></g>
        ${lime(262, 96, 0.86, 26)}
      </g>
    </g>`;
  }
};

export function foodG(id) { return `<g class="food food-${id}">${FOOD_ART[id]()}</g>`; }
export function foodSVG(id, o = {}) {
  const { w = 340, h = 270, cls = '', label = '' } = o;
  return `<svg class="art-food ${cls}" viewBox="0 0 340 270" width="${w}" height="${h}" role="img" aria-label="${label || FOODS[id]?.name || id}">${foodG(id)}</svg>`;
}

// ---------------------------------------------------------------- la báscula
// viewBox 0 0 720 840. Grupos con id para animar: sc-beam, sc-dial-needle, sc-pan-l, sc-pan-r.
export function scaleSVG(o = {}) {
  const { tilt = -6, needle = 12, food = 'tacos', bottles = ['compa', 'rocio'], cls = '', idp = 'sc' } = o;
  const rod = `stroke="${P.ink}" stroke-width="7" stroke-linecap="round"`;
  const rodHi = `stroke="#b9ad9a" stroke-width="2" stroke-linecap="round" opacity=".55"`;
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const a = (-60 + i * 10) * Math.PI / 180;
    const r1 = i % 3 === 0 ? 66 : 74, r2 = 84;
    return `<line x1="${(360 + Math.sin(a) * r1).toFixed(1)}" y1="${(300 - Math.cos(a) * r1).toFixed(1)}" x2="${(360 + Math.sin(a) * r2).toFixed(1)}" y2="${(300 - Math.cos(a) * r2).toFixed(1)}" stroke="${P.ink}" stroke-width="${i % 3 === 0 ? 4 : 2.4}" stroke-linecap="round"/>`;
  }).join('');
  const sec = (a1, a2, r, fill) => {
    const p = (a) => [(360 + Math.sin(a * Math.PI / 180) * r).toFixed(1), (300 - Math.cos(a * Math.PI / 180) * r).toFixed(1)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}" fill="none" stroke="${fill}" stroke-width="11" stroke-linecap="butt"/>`;
  };
  const bols = bottles.map((b, i) => bottleG(b, { x: i === 0 ? 414 : 508, y: 282, scale: 0.62, rot: i === 0 ? -3 : 4 })).join('');
  return `<svg class="art-scale ${cls}" viewBox="0 0 720 840" role="img" aria-label="Báscula de platos del puesto: de un lado la comida, del otro el vino">
    <!-- riel del techo y cadenas -->
    <g>
      <rect x="-12" y="-16" width="744" height="38" rx="6" fill="url(#g-iron)" stroke="${P.ink}" stroke-width="6"/>
      <path d="M0 -6 H720" stroke="${P.cream}" stroke-width="3" opacity=".28"/>
      <circle cx="70" cy="3" r="5" fill="${P.ink}"/><circle cx="220" cy="3" r="5" fill="${P.ink}"/><circle cx="360" cy="3" r="5" fill="${P.ink}"/><circle cx="500" cy="3" r="5" fill="${P.ink}"/><circle cx="650" cy="3" r="5" fill="${P.ink}"/>
      <line x1="300" y1="20" x2="356" y2="112" ${rod}/><line x1="300" y1="20" x2="356" y2="112" stroke="${P.cream}" stroke-width="3" stroke-dasharray="4 9" opacity=".6"/>
      <line x1="420" y1="20" x2="364" y2="112" ${rod}/><line x1="420" y1="20" x2="364" y2="112" stroke="${P.cream}" stroke-width="3" stroke-dasharray="4 9" opacity=".6"/>
      <circle cx="360" cy="116" r="14" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="4"/>
    </g>
    <!-- dial -->
    <g class="sc-dial" transform="translate(-42 -4)">
      <circle cx="360" cy="300" r="104" fill="url(#g-iron)" stroke="${P.ink}" stroke-width="7"/>
      <circle cx="360" cy="300" r="104" fill="none" stroke="${P.cream}" stroke-width="2.4" opacity=".3"/>
      <circle cx="360" cy="300" r="88" fill="${P.cream}" stroke="${P.ink}" stroke-width="4"/>
      ${sec(-64, -14, 78, P.red)}${sec(-12, 24, 78, P.green)}${sec(26, 64, 78, P.red)}
      ${ticks}
      <text x="360" y="352" text-anchor="middle" font-family="Bowlby One, sans-serif" font-size="17" fill="${P.green}">VA BIEN</text>
      <text x="294" y="330" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="9.5" fill="${P.ink}">POCO</text>
      <text x="426" y="330" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="9.5" fill="${P.ink}">MUCHO</text>
      <g class="sc-needle" transform="rotate(${needle} 360 300)">
        <path d="M360 300 L352 300 L353 230 L360 206 L367 230 L368 300 Z" fill="${P.red}" stroke="${P.ink}" stroke-width="4" stroke-linejoin="round"/>
      </g>
      <circle cx="360" cy="300" r="15" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="4"/>
      <circle cx="357" cy="296" r="4" fill="${P.cream}" opacity=".8"/>
      <path d="M292 246 A84 84 0 0 1 404 224" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>
    </g>
    <!-- pan izquierdo: la comida -->
    <g class="sc-left">
      <circle cx="72" cy="180" r="10" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="4"/>
      <line x1="72" y1="180" x2="52" y2="632" ${rod}/><line x1="72" y1="180" x2="52" y2="632" ${rodHi}/>
      <line x1="72" y1="180" x2="196" y2="620" ${rod}/><line x1="72" y1="180" x2="196" y2="620" ${rodHi}/>
      <line x1="72" y1="180" x2="340" y2="632" ${rod}/><line x1="72" y1="180" x2="340" y2="632" ${rodHi}/>
      <g class="sc-pan-l">
        <path d="M50 636 Q56 706 196 712 Q336 706 342 636 Z" fill="url(#g-iron)" stroke="${P.ink}" stroke-width="7"/>
        <ellipse cx="196" cy="636" rx="146" ry="34" fill="#2c211c" stroke="${P.ink}" stroke-width="6"/>
        <path d="M60 646 Q196 680 332 646" fill="none" stroke="${P.cream}" stroke-width="3.4" opacity=".25"/>
        <g transform="translate(26 446)">${foodG(food)}</g>
      </g>
    </g>
    <!-- pan derecho: el vino -->
    <g class="sc-right">
      <circle cx="648" cy="120" r="10" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="4"/>
      <line x1="648" y1="120" x2="388" y2="549" ${rod}/><line x1="648" y1="120" x2="388" y2="549" ${rodHi}/>
      <line x1="648" y1="120" x2="524" y2="538" ${rod}/><line x1="648" y1="120" x2="524" y2="538" ${rodHi}/>
      <line x1="648" y1="120" x2="660" y2="549" ${rod}/><line x1="648" y1="120" x2="660" y2="549" ${rodHi}/>
      <g class="sc-pan-r">
        <path d="M388 552 Q392 616 524 622 Q656 616 660 552 Z" fill="url(#g-iron)" stroke="${P.ink}" stroke-width="7"/>
        <ellipse cx="524" cy="552" rx="136" ry="32" fill="#2c211c" stroke="${P.ink}" stroke-width="6"/>
        ${bols}
        <path d="M420 546 q30 22 66 6 q30 16 58 -2 l14 16 q-40 16 -78 4 q-34 14 -70 -8 Z" fill="${P.cream}" stroke="${P.ink}" stroke-width="3.4"/>
        <path d="M446 552 q22 8 44 2 M506 554 q18 4 34 0" stroke="${P.blue}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    <!-- viga -->
    <g class="sc-beam" transform="rotate(${tilt} 360 140)">
      <rect x="34" y="122" width="652" height="36" rx="16" fill="url(#g-iron)" stroke="${P.ink}" stroke-width="6"/>
      <path d="M60 130 H660" stroke="${P.cream}" stroke-width="3" opacity=".35" stroke-linecap="round"/>
      <rect x="30" y="116" width="46" height="48" rx="12" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="5"/>
      <rect x="644" y="116" width="46" height="48" rx="12" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="5"/>
      <circle cx="360" cy="140" r="32" fill="url(#g-brass)" stroke="${P.ink}" stroke-width="5"/>
      <circle cx="360" cy="140" r="13" fill="${P.deepred}" stroke="${P.ink}" stroke-width="4"/>
      <circle cx="355" cy="134" r="4" fill="${P.cream}" opacity=".7"/>
      <circle cx="150" cy="140" r="3.4" fill="${P.cream}" opacity=".45"/><circle cx="240" cy="140" r="3.4" fill="${P.cream}" opacity=".45"/><circle cx="480" cy="140" r="3.4" fill="${P.cream}" opacity=".45"/><circle cx="570" cy="140" r="3.4" fill="${P.cream}" opacity=".45"/>
    </g>
  </svg>`;
}


// ---------------------------------------------------------------- props del puesto
export function bagG(o = {}) {
  const { x = 0, y = 0, scale = 1, rot = 0 } = o;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <path d="M22 74 Q8 44 34 40 Q54 38 62 66" fill="none" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 74 Q8 44 34 40 Q54 38 62 66" fill="none" stroke="${P.cream}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M196 66 Q214 34 186 34 Q166 36 160 64" fill="none" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M196 66 Q214 34 186 34 Q166 36 160 64" fill="none" stroke="${P.cream}" stroke-width="4.5" stroke-linecap="round"/>
    <g transform="rotate(8 120 60)">
      <rect x="96" y="2" width="40" height="88" rx="10" fill="url(#g-rosado)" stroke="${P.ink}" stroke-width="5"/>
      <rect x="102" y="-6" width="28" height="18" rx="4" fill="${P.wines ? '#e6007e' : '#e6007e'}" stroke="${P.ink}" stroke-width="4"/>
    </g>
    <path d="M12 76 L60 64 L84 58 L100 70 L150 56 L180 64 L210 70 L218 190 Q216 232 176 236 L52 236 Q16 232 14 196 Z" fill="#fbf4e4" stroke="${P.ink}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="none" stroke-width="9" stroke-linecap="round" opacity=".95">
      <path d="M44 72 Q34 150 46 232" stroke="#e23a1e"/><path d="M64 68 Q54 150 66 232" stroke="#1f3fbf"/><path d="M84 66 Q76 150 86 232" stroke="#0f8a80"/>
      <path d="M146 62 Q154 150 142 232" stroke="#e23a1e"/><path d="M166 64 Q174 150 162 232" stroke="#1f3fbf"/><path d="M186 68 Q196 150 184 232" stroke="#0f8a80"/>
    </g>
    <path d="M104 74 Q98 150 106 228" fill="none" stroke="#ffc21a" stroke-width="12" stroke-linecap="round"/>
    <path d="M28 96 Q40 140 30 196 M198 92 Q206 140 200 190" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M40 118 q30 12 62 4 M132 112 q28 12 56 2" fill="none" stroke="${P.ink}" stroke-width="3.4" opacity=".35" stroke-linecap="round"/>
  </g>`;
}
export function bagSVG(w = 240, cls = '') {
  return `<svg class="art-bag ${cls}" viewBox="-6 20 236 226" width="${w}" height="${Math.round(w * 226 / 236)}" aria-hidden="true">${bagG()}</svg>`;
}

export function limesG(o = {}) {
  const { x = 0, y = 0, scale = 1, rot = 0 } = o;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <g transform="translate(0 0)"><path d="M-40 20 A40 40 0 0 1 40 20 Z" fill="${P.leaf}" stroke="${P.ink}" stroke-width="7"/><path d="M-30 16 A30 30 0 0 1 30 16 Z" fill="${P.lime}"/><path d="M0 16 L0 -12 M0 16 L-19 -4 M0 16 L19 -4 M-11 16 L-25 10 M11 16 L25 10" stroke="${P.cream}" stroke-width="4.5" stroke-linecap="round"/></g>
    <g transform="translate(82 -18) rotate(18)"><path d="M-30 15 A30 30 0 0 1 30 15 Z" fill="${P.leaf}" stroke="${P.ink}" stroke-width="6"/><path d="M-22 12 A22 22 0 0 1 22 12 Z" fill="${P.lime}"/><path d="M0 12 L0 -10 M0 12 L-14 -3 M0 12 L14 -3" stroke="${P.cream}" stroke-width="4" stroke-linecap="round"/></g>
    <g transform="translate(142 14)"><circle r="20" fill="${P.cream}" stroke="${P.ink}" stroke-width="5"/><circle r="20" fill="none" stroke="${P.rosa}" stroke-width="6" opacity=".8"/><path d="M-7 -3 q7 5 14 0" stroke="${P.pink}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </g>`;
}

export function cardBackG(o = {}) {
  const { x = 0, y = 0, w = 240, h = 286 } = o;
  return `<g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="14" fill="#1f3fbf" stroke="${P.ink}" stroke-width="6"/>
    <rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="8" fill="none" stroke="${P.cream}" stroke-width="4"/>
    <rect x="20" y="20" width="${w - 40}" height="${h - 40}" rx="4" fill="#e23a1e"/>
    ${Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => `<circle cx="${38 + i * ((w - 76) / 4)}" cy="${40 + j * ((h - 80) / 5)}" r="5" fill="${(i + j) % 2 ? '#ffc21a' : '#f8eed8'}"/>`).join('')).join('')}
    <rect x="${w / 2 - 84}" y="${h / 2 - 30}" width="168" height="60" rx="10" fill="#f8eed8" stroke="${P.ink}" stroke-width="5" transform="rotate(-5 ${w / 2} ${h / 2})"/>
    <text x="${w / 2}" y="${h / 2 + 7}" text-anchor="middle" font-family="Bowlby One, sans-serif" font-size="19" fill="#e23a1e" transform="rotate(-5 ${w / 2} ${h / 2})">EL MANDADO</text>
  </g>`;
}
