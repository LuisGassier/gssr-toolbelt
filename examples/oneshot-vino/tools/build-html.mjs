// Ensambla index.html: plantilla + ilustraciones SVG + datos de muestra.
// Uso: node tools/build-html.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { sharedDefs, foodSVG, bottleSVG, bottleG, bagSVG, limesG, WINES, FOODS, WINE_ORDER, WINE_PAIR, WINE_NOTE, P } from '../src/art.js';

const money = (n) => '$' + n.toLocaleString('es-MX');
const strip = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

function cardNum(n) { return String(n).padStart(2, '0'); }

// ---------- hero: 10 cartas (6 antojos + 4 botellas)
function heroCards() {
  const list = [];
  let n = 1;
  const foodOrder = ['tacos', 'quesadillas', 'carnitas'];
  for (const id of foodOrder) {
    const f = FOODS[id], w = WINES[f.wine];
    list.push({ kind: 'food', id, n: n++, cap: f.carta.toUpperCase(), tone: f.tone, r: n % 2 ? -2.2 : 1.6 });
  }
  list.push({ kind: 'bottle', id: 'compa', n: n++, cap: 'EL COMPA TINTO', tone: WINES.compa.label, r: 2.2 });
  list.push({ kind: 'food', id: 'mariscos', n: n++, cap: 'EL CAMARÓN', tone: FOODS.mariscos.tone, r: 1.8, captionFood: true });
  for (const id of ['birria', 'pozole']) list.push({ kind: 'food', id, n: n++, cap: FOODS[id].carta.toUpperCase(), tone: FOODS[id].tone, r: id === 'birria' ? -1.8 : 1.4, captionFood: true });
  list.push({ kind: 'bottle', id: 'guera', n: n++, cap: 'LA GÜERA', tone: '#ffc21a', r: -2.2 });
  list.push({ kind: 'bottle', id: 'consentida', n: n++, cap: 'LA CONSENTIDA', tone: '#0f5a4e', r: 2.4 });
  list.push({ kind: 'bottle', id: 'rocio', n: n++, cap: 'EL ROCÍO', tone: '#e6007e', r: -1.4 });

  return list.map((c, i) => {
    const rot = [-2.4, 1.6, -1.2, 2.2, 1.8, -1.8, 1.4, -2.2, 2.4, -1.4][i];
    if (c.kind === 'food') {
      const f = FOODS[c.id], w = WINES[f.wine];
      const pic = `<svg viewBox="0 0 340 270" width="204" height="162" role="img" aria-label="${f.name}">${strip(foodSVG(f.id, { w: 340, h: 270 }))}</svg>`;
      return `<a class="card card--food" href="#canto" data-canto="${f.id}" style="--tone:${c.tone};--r:${rot}deg;--i:${i}" aria-label="${c.cap}: ${f.name}. Va con ${w.name}. Tocar para cantar esta carta.">
        <span class="card__band"></span><span class="card__num">${cardNum(c.n)}</span>
        <span class="card__pic">${pic}</span>
        <span class="card__cap">${c.cap}</span><span class="card__tint"></span>
      </a>`;
    }
    const w = WINES[c.id];
    const pic = `<svg viewBox="-10 -6 160 330" width="138" height="174" role="img" aria-label="Botella ${w.name}, ${w.tipo}">${bottleG(c.id, { x: 10, y: 6, scale: 0.74 })}</svg>`;
    return `<a class="card card--bottle" href="#canto" data-canto="${WINE_PAIR[c.id]}" style="--tone:${c.tone};--r:${rot}deg;--i:${i}" aria-label="${c.cap}, ${w.tipo}, ${money(w.price)}. Va con ${FOODS[WINE_PAIR[c.id]].name}. Tocar para cantar.">
      <span class="card__band"></span><span class="card__num">${cardNum(c.n)}</span>
      <span class="card__pic">${pic}<i class="card__price">${money(w.price)}</i></span>
      <span class="card__cap card__cap--sm">${c.cap}</span><span class="card__tint"></span>
    </a>`;
  }).join('\n');
}

// ---------- acto 1: cartas pequeñas para cantar (botones)
function cantoFoodCards() {
  return Object.values(FOODS).map((f) => `<button type="button" class="pick" data-pick="${f.id}" aria-pressed="false" style="--tone:${f.tone}">
    <span class="pick__band"></span>
    <span class="pick__pic"><svg viewBox="0 0 340 270" width="150" height="119" aria-hidden="true">${strip(foodSVG(f.id, { w: 340, h: 270 }))}</svg></span>
    <span class="pick__cap">${f.carta}</span>
    <span class="pick__foot">${money(f.precio)} / ${f.unidad}</span>
  </button>`).join('\n');
}

// ---------- acto 1: tabla de cantos estática (sin JS)
function tablaCantos() {
  const rows = Object.values(FOODS).map((f) => {
    const w = WINES[f.wine];
    return `<tr data-row="${f.id}">
      <th scope="row"><span class="tc-carta"><svg viewBox="0 0 340 270" width="66" height="52" aria-hidden="true">${strip(foodSVG(f.id, { w: 340, h: 270 }))}</svg><span><b>${f.carta}</b><small>${f.name}</small></span></span></th>
      <td data-label="Le va"><b>${w.name}</b><small>${w.tipo} · ${money(w.price)}</small></td>
      <td data-label="Por qué">${f.why}</td>
      <td class="tc-num" data-label="Rinde">1 botella<br>por cada ${f.capTxt}</td>
    </tr>`;
  }).join('\n');
  return `<table class="tabla-cantos">
    <caption>La tabla de cantos: qué botella le va a cada antojo, por qué, y cuánto rinde una botella.</caption>
    <thead><tr><th scope="col">Carta</th><th scope="col">Le va</th><th scope="col">Por qué</th><th scope="col">Rinde</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// ---------- acto 2: cuatro mesas
const MESAS = [
  { id: 1, tone: '#f7a1b8', ink: '#1c1410', cloth: '#b81764', titleId: 'mesa-t1', title: 'Con los tacos<br>y antojitos', cls: 'mesa--rosa',
    lede: 'Lo que sale del comal y de la freidora se lleva con vinos jóvenes que no se ponen serios. Aquí no hay carta de tres páginas: hay dos cartas, y las dos pegan.',
    pairs: [
      { food: 'tacos', btn: 'Agregar tacos + El Compa Tinto · $95' },
      { food: 'quesadillas', btn: 'Agregar quesadillas + La Consentida · $130' }
    ] },
  { id: 2, tone: '#ffc21a', ink: '#f8eed8', cloth: '#0f5a4e', titleId: 'mesa-t2', title: 'Con las<br>carnitas', cls: 'mesa--verde',
    lede: 'Un kilo de carnitas es para compartir. La grasa pide algo fresco y frío; por eso la casa manda rosado joven bien helado. Si usted es de tinto, El Compa Tinto también aguanta.',
    pairs: [{ food: 'carnitas', btn: 'Agregar ½ kg carnitas + El Rocío · $120' }] },
  { id: 3, tone: '#ffc21a', ink: '#f8eed8', cloth: '#1b36a8', titleId: 'mesa-t3', title: 'Con los<br>mariscos', cls: 'mesa--azul',
    lede: 'Coctel, ceviche, aguachile: limón, jitomate y camarón. Un blanco joven y cítrico es lo que se toma de pie, junto al puesto, con el vaso bien frío.',
    pairs: [{ food: 'mariscos', btn: 'Agregar mariscos + La Güera · $110' }] },
  { id: 4, tone: '#1c1410', ink: '#1c1410', cloth: '#e2a512', titleId: 'mesa-t4', title: 'Para la comida<br>corrida', cls: 'mesa--mostaza',
    lede: 'Birria con consomé y pozole de los domingos: a esta hora ya vale un tinto con cuerpo, y una burbuja fría para el brindis.',
    pairs: [
      { food: 'birria', btn: 'Agregar birria + El Prieto · $165' },
      { food: 'pozole', btn: 'Agregar pozole + La Espumosa · $190' }
    ] }
];

function mesaScene(m) {
  const pairs = m.pairs;
  if (pairs.length === 2) {
    return pairs.map((p, i) => {
      const f = FOODS[p.food], w = WINES[f.wine];
      return `<div class="still still--${i === 0 ? 'a' : 'b'}">
        <div class="still__card" style="--r:${i === 0 ? -5 : 4}deg;--tone:${f.tone}">
          <span class="card__band"></span>
          <svg viewBox="0 0 340 270" width="250" height="198" aria-hidden="true">${strip(foodSVG(f.id, { w: 340, h: 270 }))}</svg>
          <span class="card__cap card__cap--sm">${f.carta.toUpperCase()}</span>
        </div>
        <div class="still__bottle" style="--r:${i === 0 ? 7 : -5}deg">
          <svg viewBox="-6 -4 152 440" width="112" height="324" aria-hidden="true">${bottleG(w.id)}</svg>
        </div>
        <span class="still__tag">${money(w.price)}</span>
      </div>`;
    }).join('\n');
  }
  const p = pairs[0], f = FOODS[p.food], w = WINES[f.wine];
  return `<div class="still still--solo">
    <div class="still__card" style="--r:-4deg;--tone:${f.tone}">
      <span class="card__band"></span>
      <svg viewBox="0 0 340 270" width="330" height="262" aria-hidden="true">${strip(foodSVG(f.id, { w: 340, h: 270 }))}</svg>
      <span class="card__cap card__cap--sm">${f.carta.toUpperCase()}</span>
    </div>
    <div class="still__bottle" style="--r:6deg">
      <svg viewBox="-6 -4 152 440" width="150" height="434" aria-hidden="true">${bottleG(w.id)}</svg>
    </div>
    <div class="still__bottle still__bottle--back" style="--r:-9deg" aria-hidden="true">
      <svg viewBox="-6 -4 152 440" width="124" height="360">${bottleG(w.id)}</svg>
    </div>
    <span class="still__tag">${money(w.price)}</span>
  </div>`;
}

function mesasTrack() {
  return MESAS.map((m) => {
    const pairsHtml = m.pairs.map((p) => {
      const f = FOODS[p.food], w = WINES[f.wine];
      return `<div class="pair" data-pair="${f.id}">
        <p class="pair__why"><b>${f.carta} → ${w.name}.</b> ${f.why}</p>
        <button type="button" class="btn btn--add js-only" data-add-pairing="${f.id}">${p.btn}</button>
      </div>`;
    }).join('\n');
    return `<article class="mesa ${m.cls}" data-mesa="${m.id}" aria-labelledby="${m.titleId}" style="--cloth:${m.cloth}">
      <div class="mesa__cloth" aria-hidden="true"></div>
      <div class="mesa__inner">
        <div class="mesa__copy">
          <h3 id="${m.titleId}">${m.title}</h3>
          <p class="mesa__lede">${m.lede}</p>
          <div class="mesa__pairs">${pairsHtml}</div>
        </div>
        <div class="mesa__scene" aria-hidden="true">${mesaScene(m)}
          <span class="stamp stamp--mesa">${m.id === 4 ? 'VA BIEN' : '¡LOTERÍA!'}</span>
          <div class="mesa__limes"><svg viewBox="0 0 200 100" width="200" height="100" aria-hidden="true">${limesG({ x: 30, y: 50, scale: 0.8 })}</svg></div>
        </div>
      </div>
    </article>`;
  }).join('\n');
}

// ---------- acto 3: seis cartas de botella
function bottleCards() {
  return WINE_ORDER.map((id, i) => {
    const w = WINES[id];
    const food = FOODS[WINE_PAIR[id]];
    return `<article class="bcarta" style="--tone:${w.label};--r:${[-1.4, 1.2, -0.8, 1.4, -1.2, 1][i]}deg">
      <div class="bcarta__pic">
        <svg viewBox="-6 -4 152 440" width="118" height="342" role="img" aria-label="Botella ${w.name}, ${w.tipo}">${bottleG(id)}</svg>
      </div>
      <div class="bcarta__info">
        <h3>${w.name}</h3>
        <p class="bcarta__tipo">${w.tipo}</p>
        <p class="bcarta__precio"><b>${money(w.price)}</b><span>botella de 750 ml</span></p>
        <p class="bcarta__va"><b>Va con:</b> ${WINE_NOTE[id]}</p>
        <p class="bcarta__rinde">Una botella alcanza para <b>${food.capTxt.replace('½ ', '½ ') === food.capTxt ? food.capTxt : food.capTxt}</b> de ${food.name.toLowerCase().replace(/ \(.*\)/, '')}.</p>
        <button type="button" class="btn btn--add js-only" data-add-wine="${id}" aria-label="Agregar una botella de ${w.name} al mandado">Agregar al mandado</button>
      </div>
      <span class="bcarta__tape" aria-hidden="true"></span>
    </article>`;
  }).join('\n');
}

function heroOverlays() {
  return `<div class="hero__bottle hero__bottle--espumosa" aria-hidden="true"><svg viewBox="-6 -4 152 440" width="96" height="292">${bottleG('espumosa')}</svg></div>
  <div class="hero__bottle hero__bottle--rocio" aria-hidden="true"><svg viewBox="-6 -4 152 440" width="132" height="404">${bottleG('rocio')}</svg></div>
  <div class="hero__limes" aria-hidden="true"><svg viewBox="0 0 200 100" width="216" height="108">${limesG({ x: 36, y: 52, scale: 0.86 })}</svg></div>`;
}

const data = {
  foods: FOODS, wines: WINES, order: WINE_ORDER, pair: WINE_PAIR, note: WINE_NOTE,
  wa: '525500000000', lugar: 'Pasillo 3, local 14 · Mercado de la Explanada (de muestra)'
};

let html = readFileSync(new URL('../src/page.html', import.meta.url), 'utf8');
const tokens = {
  '{{defs}}': sharedDefs(),
  '{{hero-cards}}': heroCards(),
  '{{hero-overlays}}': heroOverlays(),
  '{{canto-picks}}': cantoFoodCards(),
  '{{tabla-cantos}}': tablaCantos(),
  '{{mesas}}': mesasTrack(),
  '{{botellas}}': bottleCards(),
  '{{bag}}': bagSVG(250),
  '{{data}}': `<script type="application/json" id="datos">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
};
for (const [k, v] of Object.entries(tokens)) {
  if (!html.includes(k)) throw new Error('token no encontrado en la plantilla: ' + k);
  html = html.split(k).join(v);
}
writeFileSync(new URL('../index.html', import.meta.url), html);
console.log('index.html escrito:', html.length, 'bytes');
