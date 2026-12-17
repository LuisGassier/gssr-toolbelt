// Croquis de las acequias del Módulo La Ceja (datos de muestra).
// Genera un SVG con presa, acequia madre, repartidor, tres ramales, compuertas y parcelas.
(function () {
  const CROPS = {
    maiz:    { fill: '#d6ae46', ink: '#6b4f12', name: 'maíz' },
    alfalfa: { fill: '#8fae5e', ink: '#3c5522', name: 'alfalfa' },
    nopal:   { fill: '#6fa48c', ink: '#255447', name: 'nopal' },
    frijol:  { fill: '#c1906a', ink: '#5f3a1f', name: 'frijol' },
  };

  // 11 parcelas de muestra: [id, nombre, cultivo, usuario, ha, x, y, w, h, estado, ramal]
  const PARCELS = [
    ['P1', 'La Piedra',    'maiz',    'Genaro Palma',      '1.2', 718, 186, 150, 90, 'turno', 'c1'],
    ['P2', 'Los Encinos',  'alfalfa', 'Elvira Cázares',    '0.8', 712, 298, 152, 90, 'seca',  'c1'],
    ['P3', 'El Rincón',    'maiz',    'Joaquín Rentería',  '1.5', 716, 406, 146, 90, 'seca',  'c1'],
    ['P4', 'La Loma',      'frijol',  'Ofelia Márquez',    '1.0', 720, 512, 140, 82, 'seca',  'c1'],
    ['P5', 'El Nopalito',  'nopal',   'Rosa Isidro',       '1.4', 562, 204, 120, 70, 'regando', 'c2'],
    ['P6', 'Las Tunitas',  'nopal',   'Efrén Villaseñor',  '0.9', 560, 290, 124, 68, 'seca',  'c2'],
    ['P7', 'Santa Fe',     'frijol',  'Lucía Barajas',     '1.1', 562, 374, 120, 68, 'seca',  'c2'],
    ['P8', 'El Chilar',    'maiz',    'Aurelio Fuentes',   '1.6', 560, 458, 122, 68, 'seca',  'c2'],
    ['P9', 'El Aguajito',  'alfalfa', 'Simón Ávalos',      '1.0',  56, 300, 226, 90, 'seca',  'c3'],
    ['P10','La Cañada',    'maiz',    'Teresa Lira',       '1.3',  60, 408, 224, 90, 'seca',  'c3'],
    ['P11','Ojo de Agua',  'nopal',   'Manuel Paredes',    '0.7',  58, 516, 224, 78, 'seca',  'c3'],
  ];

  function wob(x, y, w, h, s) {
    // rectángulo dibujado a mano: esquinas con pequeños desvíos deterministas
    const j = (n) => Math.sin(n * 12.9898 + s * 78.233) * 2.6;
    return `M ${x + j(1)},${y + j(2)} C ${x + w * 0.3},${y + j(3)} ${x + w * 0.7},${y + j(4)} ${x + w + j(5)},${y + j(6)} ` +
      `C ${x + w + j(7)},${y + h * 0.35} ${x + w + j(8)},${y + h * 0.7} ${x + w + j(9)},${y + h + j(10)} ` +
      `C ${x + w * 0.65},${y + h + j(11)} ${x + w * 0.3},${y + h + j(12)} ${x + j(13)},${y + h + j(14)} ` +
      `C ${x + j(15)},${y + h * 0.7} ${x + j(16)},${y + h * 0.3} ${x + j(1)},${y + j(2)} Z`;
  }

  function glyph(crop, x, y) {
    // glifos de cultivo dibujados a línea (12–16 px)
    if (crop === 'maiz') return `<g class="glyph" transform="translate(${x},${y})"><path d="M6,16 L6,2 M6,6 C2,5 1,2 1,0 C4,1 6,3 6,6 M6,8 C10,7 11,4 11,2 C8,3 6,5 6,8 M6,11 C2,10 0,8 0,5 C3,6 6,9 6,11"/></g>`;
    if (crop === 'alfalfa') return `<g class="glyph" transform="translate(${x},${y})"><path d="M5,14 L5,6 M5,6 C2,6 0,4 1,1 C4,1 5,3 5,6 M5,6 C8,6 10,4 9,1 C6,1 5,3 5,6 M1,14 L9,14"/></g>`;
    if (crop === 'nopal') return `<g class="glyph" transform="translate(${x},${y})"><path d="M4,15 C1,11 1,5 5,4 C8,4 9,7 8,10 C12,8 15,10 14,13 C13,15 10,15 8,14 L8,15 Z M3,3 L3,1 M6,3 L7,1"/></g>`;
    return `<g class="glyph" transform="translate(${x},${y})"><path d="M1,12 C3,3 10,2 15,3 C13,11 7,13 1,12 Z M4,9 L11,5 M6,10 L9,8"/></g>`;
  }

  function parcel(p, opts) {
    const [id, name, crop, user, ha, x, y, w, h, estado] = p;
    const c = CROPS[crop];
    const wet = estado === 'regando' || opts.allWet;
    const turno = estado === 'turno';
    const d = wob(x, y, w, h, Number(id.slice(1)) * 1.7);
    const cx = x + w / 2, cy = y + h / 2;
    const compact = w < 130;
    let out = `<g class="parcel ${wet ? 'is-wet' : ''} ${turno ? 'is-turno' : ''}" data-id="${id}">`;
    out += `<path class="p-base" d="${d}" fill="${c.fill}" />`;
    out += `<path class="p-wash" d="${d}" fill="${wet ? '#2f7896' : '#ffffff'}" fill-opacity="${wet ? 0.34 : 0}" />`;
    out += `<path class="p-hatch" d="${d}" fill="url(#hatch)" opacity="${wet ? 0.18 : 0.5}" />`;
    out += `<path class="p-line" d="${d}" />`;
    if (wet) out += `<path class="p-furrow" d="${d}" fill="url(#furrow)" opacity="0.55" />`;
    if (turno) out += `<path class="p-line p-line-turno" d="${d}" />`;
    if (compact) {
      out += `<text class="p-name" x="${cx}" y="${cy - 6}" text-anchor="middle">${name}</text>`;
      out += `<text class="p-meta" x="${cx}" y="${cy + 8}" text-anchor="middle">${c.name} · ${ha} ha</text>`;
      out += `<text class="p-user" x="${cx}" y="${cy + 21}" text-anchor="middle">${user}</text>`;
    } else {
      out += glyph(crop, x + 12, y + 12);
      out += `<text class="p-name" x="${x + 34}" y="${y + 30}">${name}</text>`;
      out += `<text class="p-meta" x="${x + 34}" y="${y + 46}">${c.name} · ${ha} ha</text>`;
      out += `<text class="p-user" x="${x + 34}" y="${y + 61}">${user}</text>`;
      out += `<text class="p-id" x="${x + w - 9}" y="${y + 17}" text-anchor="end">${id}</text>`;
    }
    out += `</g>`;
    return out;
  }

  function gate(id, x, y, opening, horizontal) {
    // compuerta: dos postes, tablón que sube según apertura, volante
    const lift = Math.round((opening / 100) * 12);
    const rot = horizontal ? ` transform="rotate(90 ${x} ${y})"` : '';
    return `<g class="gate" data-gate="${id}" transform="translate(${x},${y})">
      <g${rot}>
        <rect class="g-post" x="-13" y="-15" width="4" height="30" rx="1"/>
        <rect class="g-post" x="9" y="-15" width="4" height="30" rx="1"/>
        <rect class="g-plank" x="-9" y="${-10 - lift}" width="18" height="10" rx="1"/>
        <line class="g-stem" x1="0" y1="-15" x2="0" y2="${-10 - lift}"/>
        <circle class="g-wheel" cx="0" cy="-17" r="4.5"/>
      </g>
    </g>`;
  }

  function badge(n, x, y, open) {
    return `<g class="badge ${open ? 'is-open' : 'is-closed'}" transform="translate(${x},${y})">
      <circle r="14"/><text y="4.5" text-anchor="middle">${n}</text>
    </g>`;
  }

  window.buildMap = function (opts = {}) {
    const parcels = PARCELS.map((p) => parcel(p, opts)).join('');
    return `
<svg class="mapa" viewBox="0 0 1000 640" role="img" aria-label="Croquis de las acequias del módulo: presa, repartidor, tres ramales y once parcelas de muestra">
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
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#1c1408" flood-opacity="0.28"/>
    </filter>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="#2a2116" stroke-width="1.1" stroke-opacity="0.5"/>
    </pattern>
    <pattern id="furrow" width="11" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
      <path d="M1,0 C3,3 0,6 2,10" stroke="#0c3a4d" stroke-width="1.4" fill="none" stroke-opacity="0.65"/>
    </pattern>
    <pattern id="stone" width="9" height="8" patternUnits="userSpaceOnUse">
      <path d="M0,4 L9,4 M4,0 L4,4 M7,4 L7,8" stroke="#2a2116" stroke-width="1" fill="none" stroke-opacity="0.55"/>
    </pattern>
    <clipPath id="presa-clip">
      <path d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    </clipPath>
  </defs>

  <!-- manchas de terreno y curvas de nivel -->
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

  <!-- río que entra a la presa -->
  <g class="rio" filter="url(#rough)">
    <path d="M 118,6 C 122,26 136,38 146,52" fill="none" stroke="#39667c" stroke-width="4" stroke-opacity="0.55"/>
    <path d="M 128,4 C 134,22 146,34 158,50" fill="none" stroke="#39667c" stroke-width="2.2" stroke-opacity="0.45"/>
  </g>

  <!-- PRESA EL SABINO -->
  <g class="presa">
    <path class="presa-lago" d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    <g clip-path="url(#presa-clip)">
      <rect class="presa-agua" x="30" y="103" width="220" height="118"/>
      <g class="presa-olas" fill="none" stroke="#e9f3f5" stroke-opacity="0.65" stroke-width="1.6">
        <path d="M 40,116 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 52,135 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 44,160 q 10,-5 20,0 t 20,0 t 20,0 t 20,0 t 20,0 t 20,0"/>
        <path d="M 66,182 q 10,-5 20,0 t 20,0 t 20,0 t 20,0"/>
      </g>
    </g>
    <path class="presa-borde" d="M 58,74 C 92,38 186,34 222,62 C 238,84 240,150 224,186 C 190,214 96,212 56,172 C 34,136 36,96 58,74 Z"/>
    <!-- cortina / bordo -->
    <path class="presa-cortina" d="M 220,55 L 242,68 L 243,190 L 222,202 Z"/>
    <path class="presa-cortina-txt" d="M 224,58 L 240,69 L 240,188 L 224,199 Z" fill="url(#stone)"/>
    <g class="presa-nivel">
      <line x1="14" y1="103" x2="252" y2="103" stroke-dasharray="3 5"/>
    </g>
  </g>

  <!-- CANALES -->
  <g class="canales" filter="url(#rough)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <!-- madre -->
    <path class="ch-casing" d="M 240,128 C 300,124 340,108 410,114 C 440,116 462,114 486,112"/>
    <path class="ch-bed" d="M 240,128 C 300,124 340,108 410,114 C 440,116 462,114 486,112"/>
    <path class="ch-water" data-w="1" d="M 240,128 C 300,124 340,108 410,114 C 440,116 462,114 486,112"/>
    <path class="ch-shine" data-w="1" d="M 240,128 C 300,124 340,108 410,114 C 440,116 462,114 486,112"/>
    <!-- C1 Los Pilares (abierta 100%) -->
    <path class="ch-casing" d="M 522,108 C 590,100 660,92 740,100 C 800,106 852,116 872,150 C 884,176 888,230 888,300 L 890,600"/>
    <path class="ch-bed" d="M 522,108 C 590,100 660,92 740,100 C 800,106 852,116 872,150 C 884,176 888,230 888,300 L 890,600"/>
    <path class="ch-water" data-w="1" d="M 522,108 C 590,100 660,92 740,100 C 800,106 852,116 872,150 C 884,176 888,230 888,300 L 890,600"/>
    <path class="ch-shine" data-w="1" d="M 522,108 C 590,100 660,92 740,100 C 800,106 852,116 872,150 C 884,176 888,230 888,300 L 890,600"/>
    <!-- C2 La Nopalera (abierta 50%) -->
    <path class="ch-casing" d="M 506,130 C 512,160 520,196 522,240 L 524,600"/>
    <path class="ch-bed" d="M 506,130 C 512,160 520,196 522,240 L 524,600"/>
    <path class="ch-water ch-water-thin" data-w=".55" d="M 506,130 C 512,160 520,196 522,240 L 524,600"/>
    <path class="ch-shine ch-shine-thin" data-w=".55" d="M 506,130 C 512,160 520,196 522,240 L 524,600"/>
    <!-- C3 El Aguaje (cerrada) -->
    <path class="ch-casing ch-dry" d="M 490,130 C 470,152 446,178 424,210 C 392,250 356,276 342,318 C 334,342 332,380 332,420 L 330,600"/>
    <path class="ch-bed ch-bed-dry" d="M 490,130 C 470,152 446,178 424,210 C 392,250 356,276 342,318 C 334,342 332,380 332,420 L 330,600"/>
  </g>

  <!-- parcelas -->
  <g class="parcels">${parcels}</g>

  <!-- repartidor -->
  <g class="repartidor" transform="translate(486,92)">
    <rect x="0" y="0" width="38" height="38" rx="3"/>
    <path d="M 6,6 L 32,32 M 32,6 L 6,32" stroke-opacity="0.35"/>
  </g>

  <!-- compuertas -->
  ${gate('c0', 247, 127, 60, false)}
  ${gate('c1', 541, 104, 100, true)}
  ${gate('c2', 512, 170, 50, false)}
  ${gate('c3', 465, 156, 0, false)}
  ${badge(0, 272, 152, true)}
  ${badge(1, 566, 128, true)}
  ${badge(2, 540, 190, true)}
  ${badge(3, 442, 182, false)}

  <!-- rótulos -->
  <g class="map-labels">
    <text class="presa-title" x="52" y="236">PRESA EL SABINO</text>
    <text class="presa-data" x="52" y="266">3.10 m · 62 %</text>

    <text class="ch-label" x="304" y="100" text-anchor="middle">acequia madre</text>
    <text class="ch-label" x="742" y="84" text-anchor="middle">ramal Los Pilares · 160 L/s</text>
    <text class="ch-label ch-label-v" transform="translate(545,330) rotate(90)" text-anchor="middle">ramal La Nopalera · 90 L/s</text>
    <text class="ch-label ch-label-v" transform="translate(304,450) rotate(90)" text-anchor="middle">ramal El Aguaje · cerrada</text>
    <text class="gate-label" x="272" y="180" text-anchor="middle">C0 · 60 %</text>
    <text class="gate-label" x="566" y="158" text-anchor="middle">C1 · 100 %</text>
    <text class="gate-label" x="556" y="212" text-anchor="start">C2 · 50 %</text>
    <text class="gate-label" x="430" y="200" text-anchor="end">C3 · cerrada</text>

    <g class="escala" transform="translate(556,616)">
      <path d="M 0,0 L 120,0 M 0,-4 L 0,4 M 40,-4 L 40,4 M 80,-4 L 80,4 M 120,-4 L 120,4"/>
      <text x="0" y="15">0</text><text x="120" y="15" text-anchor="end">500 m</text>
      <text x="0" y="30" style="font-family:Mansalva;font-size:13px">croquis de muestra, sin escala real</text>
    </g>
    <g class="norte" transform="translate(42,64)">
      <path d="M 0,26 L 0,0 M 0,0 L -7,10 M 0,0 L 7,10"/>
      <text x="0" y="-6" text-anchor="middle">N</text>
    </g>
  </g>
</svg>`;
  };
})();
