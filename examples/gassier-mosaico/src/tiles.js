/**
 * Talavera painter. Everything is drawn in a 512 space and scaled to the requested size, so the
 * 3D wall and the flat sections share one hand.
 */
export const COBALT = "#06145c";
export const COBALT_LIGHT = "#123a9a";
export const OCHRE = "#c77a06";
const S = 512;

export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasOf(width, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function brush(g, points, width, rnd) {
  g.strokeStyle = COBALT;
  g.lineCap = g.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    g.globalAlpha = pass ? 0.45 : 0.92;
    g.lineWidth = width * (pass ? 0.45 : 1) * (0.9 + rnd() * 0.2);
    g.beginPath();
    points.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x + (rnd() - 0.5) * 5, y + (rnd() - 0.5) * 5));
    g.stroke();
  }
  g.globalAlpha = 1;
}

function petal(g, x, y, angle, length, width, color, rnd) {
  g.save();
  g.translate(x, y);
  g.rotate(angle + (rnd() - 0.5) * 0.06);
  g.fillStyle = color;
  g.globalAlpha = 0.9;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(length * 0.3, -width, length * 0.85, -width * 0.8, length, 0);
  g.bezierCurveTo(length * 0.85, width * 0.8, length * 0.3, width, 0, 0);
  g.fill();
  g.globalAlpha = 0.6;
  g.strokeStyle = "#f4efe4";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(length * 0.25, 0);
  g.lineTo(length * 0.72, 0);
  g.stroke();
  g.restore();
}

/** Quarter rosette anchored at one corner; four tiles meeting make the whole flower. */
export function corner(g, x, y, from, rnd) {
  for (let k = 0; k < 3; k++) petal(g, x, y, from + 0.26 + k * 0.52, 150 - (k === 1 ? 0 : 26), 34, COBALT, rnd);
  brush(g, Array.from({ length: 14 }, (_, i) => {
    const a = from + (i / 13) * (Math.PI / 2);
    return [x + Math.cos(a) * 190, y + Math.sin(a) * 190];
  }), 15, rnd);
}

export const CORNERS = [[0, 0, 0], [S, 0, Math.PI / 2], [S, S, Math.PI], [0, S, -Math.PI / 2]];

export function ornament(g, rnd, variant) {
  const c = S / 2;
  for (const [x, y, from] of CORNERS) corner(g, x, y, from, rnd);
  if (variant === 0) {
    for (let k = 0; k < 8; k++) petal(g, c, c, (k * Math.PI) / 4, k % 2 ? 92 : 134, 36, k % 2 ? COBALT_LIGHT : COBALT, rnd);
    g.fillStyle = OCHRE;
    g.beginPath(); g.arc(c, c, 34, 0, 7); g.fill();
  } else {
    for (let k = 0; k < 4; k++) petal(g, c, c, (k * Math.PI) / 2 + Math.PI / 4, 150, 52, COBALT, rnd);
    for (let k = 0; k < 4; k++) petal(g, c, c, (k * Math.PI) / 2, 84, 26, OCHRE, rnd);
    g.fillStyle = "#f4efe4";
    g.beginPath(); g.arc(c, c, 26, 0, 7); g.fill();
    g.fillStyle = COBALT;
    g.beginPath(); g.arc(c, c, 13, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

/** One fired tile: uneven tin glaze, the painting, then kiln specks, thin rim and chips. */
export function tile(size, seed, paint) {
  const canvas = canvasOf(size);
  const g = canvas.getContext("2d");
  g.scale(size / S, size / S);
  const rnd = seeded(seed);
  const tone = 236 + rnd() * 9;
  g.fillStyle = `rgb(${tone},${tone - 5},${tone - 17})`;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 22; i++) {
    const x = rnd() * S, y = rnd() * S, r = 40 + rnd() * 130;
    const cloud = g.createRadialGradient(x, y, 0, x, y, r);
    cloud.addColorStop(0, rnd() > 0.5 ? "rgba(196,168,120,.09)" : "rgba(255,255,255,.12)");
    cloud.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = cloud;
    g.fillRect(0, 0, S, S);
  }
  paint?.(g, rnd);
  g.globalAlpha = 1;
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(78,52,30,${0.15 + rnd() * 0.45})`;
    g.beginPath(); g.arc(rnd() * S, rnd() * S, rnd() * rnd() * 3.2, 0, 7); g.fill();
  }
  g.lineWidth = 16;
  g.strokeStyle = "rgba(164,104,62,.20)";
  g.strokeRect(0, 0, S, S);
  for (let i = 0; i < 3; i++) {
    if (rnd() <= 0.45) continue;
    const side = rnd() > 0.5;
    g.fillStyle = "rgba(160,88,52,.85)";
    g.beginPath();
    g.ellipse(side ? rnd() * S : rnd() > 0.5 ? 0 : S, side ? (rnd() > 0.5 ? 0 : S) : rnd() * S, 4 + rnd() * 13, 3 + rnd() * 8, rnd() * 3, 0, 7);
    g.fill();
  }
  return canvas;
}

const MARK = "M32 5 50 15.8 40.28 21.63 32 16.66 18.41 24.81 8.7 18.98Z M7 21.7 17 27.7V38.34L30.4 46.38V58.04L7 44Z M33.6 46.38 47 38.34H32V28.84H57V44L33.6 58.04Z";

/** One line of sign lettering: each glyph leans a little, the edge pools darker than the fill. */
function hand(g, text, x, y, size, rnd) {
  g.lineJoin = "round";
  [...text].forEach((char, i, all) => {
    const before = g.measureText(all.slice(0, i).join("")).width;
    g.save();
    g.translate(x + before + g.measureText(char).width / 2, y - size * 0.3 + (rnd() - 0.5) * size * 0.014);
    g.rotate((rnd() - 0.5) * 0.03);
    const dx = -g.measureText(char).width / 2, dy = size * 0.3;
    g.strokeStyle = "#030a38"; g.lineWidth = size * 0.022; g.strokeText(char, dx, dy);
    g.fillStyle = "#0b2079"; g.fillText(char, dx, dy);
    g.restore();
  });
}

/** Brush streaks and pooled pigment, laid only where paint already is. */
function brushwork(g, width, height, px, rnd) {
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.lineCap = "round";
  const area = (width * height) / (px * px);
  for (let i = 0; i < area * 70; i++) {
    const x = rnd() * width, y = rnd() * height, l = px * (0.08 + rnd() * 0.22);
    g.strokeStyle = rnd() > 0.42 ? `rgba(58,104,196,${0.1 + rnd() * 0.3})` : `rgba(2,6,36,${0.12 + rnd() * 0.3})`;
    g.lineWidth = px * (0.006 + rnd() * 0.02);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.25, y - l * 0.6, x + l * 0.45, y - l); g.stroke();
  }
  g.restore();
}

/**
 * The sign, painted across cols×rows tiles. The last line is split so that `head` ends exactly on
 * a joint and `tail` belongs to a single tile: the one that is still on its way.
 */
export function lettering({ lines, tail, cols, px }) {
  const probe = canvasOf(8).getContext("2d");
  probe.font = `600px "Young Serif"`;
  const head = lines[lines.length - 1];
  const widths = lines.map((l) => probe.measureText(l).width);
  const left = px * 0.34, lastCol = cols - 1;
  const fitHead = (lastCol * px - left - px * 0.02) / widths[widths.length - 1];
  const fitTail = (px * 0.84) / probe.measureText(tail).width;
  const fitAll = (cols * px - left - px * 0.2) / Math.max(...widths);
  const size = 600 * Math.min(fitHead, fitTail, fitAll);
  const lead = size * 1.08;
  const lastRow = Math.ceil((px * 0.04 + size * 0.75 + (lines.length - 1) * lead) / px - 0.82);
  const rows = lastRow + 2;
  const base = (lastRow + 0.82) * px;

  const canvas = canvasOf(cols * px, rows * px);
  const g = canvas.getContext("2d");
  const rnd = seeded(2019);
  g.font = `${size}px "Young Serif"`;
  lines.forEach((line, i) => {
    const isLast = i === lines.length - 1;
    const x = isLast ? lastCol * px - g.measureText(line).width - px * 0.02 : left;
    hand(g, line, x, base - (lines.length - 1 - i) * lead, size, rnd);
  });
  hand(g, tail, lastCol * px + px * 0.015, base, size, rnd);

  /* Signature row: the mark and the name, as a sign painter would close the job. */
  const mark = px * 0.62, y = (rows - 1) * px + px * 0.14;
  g.save();
  g.translate(left, y);
  g.scale(mark / 54, mark / 54);
  g.translate(-7, -5);
  g.fillStyle = "#0b2079";
  g.fill(new Path2D(MARK));
  g.restore();
  g.font = `${px * 0.5}px "Young Serif"`;
  const nameX = left + mark + px * 0.14;
  hand(g, "Gassier", nameX, y + px * 0.48, px * 0.5, rnd);
  g.font = `${px * 0.27}px "Young Serif"`;
  const town = "Puebla, México";
  const townX = cols * px - left - g.measureText(town).width;
  g.font = `${px * 0.5}px "Young Serif"`;
  const nameEnd = nameX + g.measureText("Gassier").width;
  g.font = `${px * 0.27}px "Young Serif"`;
  if (townX > nameEnd + px * 0.4) hand(g, town, townX, y + px * 0.47, px * 0.27, rnd);   // only where it has room
  brushwork(g, canvas.width, canvas.height, px, rnd);
  g.strokeStyle = COBALT;
  g.lineWidth = px * 0.05; g.strokeRect(px * 0.06, px * 0.06, canvas.width - px * 0.12, canvas.height - px * 0.12);
  g.lineWidth = px * 0.016; g.strokeRect(px * 0.125, px * 0.125, canvas.width - px * 0.25, canvas.height - px * 0.25);
  return { canvas, rows, last: { col: lastCol, row: lastRow } };
}

/** Ornament tile with the accidents of a hand-painted batch: pooling, weaker or heavier cobalt. */
export function batch(size, seed, variant) {
  return tile(size, seed, (g, rnd) => {
    g.save();                                             // no hand lands a stencil twice alike
    const grow = 0.955 + rnd() * 0.075;
    g.translate(S / 2 + (rnd() - 0.5) * 14, S / 2 + (rnd() - 0.5) * 14);
    g.rotate((rnd() - 0.5) * 0.035);
    g.scale(grow, grow);
    g.translate(-S / 2, -S / 2);
    ornament(g, rnd, variant);
    g.restore();
    if (rnd() > 0.74) {                                   // a thin, watery load of cobalt
      g.fillStyle = `rgba(243,234,214,${0.1 + rnd() * 0.14})`;
      g.fillRect(0, 0, S, S);
    }
    for (let i = 0; i < 9; i++) {
      const x = rnd() * S, y = rnd() * S, r = 12 + rnd() * 46;
      const pool = g.createRadialGradient(x, y, 0, x, y, r);
      pool.addColorStop(0, `rgba(10,30,104,${0.05 + rnd() * 0.1})`);
      pool.addColorStop(1, "rgba(10,30,104,0)");
      g.fillStyle = pool;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.fillStyle = rnd() > 0.5 ? `rgba(243,234,214,${rnd() * 0.22})` : `rgba(150,104,48,${rnd() * 0.09})`;
    g.fillRect(0, 0, S, S);
  });
}

/** A strip of ornament tiles with grout, for section borders. */
export function cenefa(size = 128) {
  const canvas = canvasOf(size * 4, size);
  const g = canvas.getContext("2d");
  g.fillStyle = "#a35f3c";
  g.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 4; i++) g.drawImage(tile(size, 900 + i, (c, r) => ornament(c, r, i % 2)), i * size + 1, 1, size - 2, size - 2);
  return canvas.toDataURL("image/jpeg", 0.86);
}

/** Transparent quarter rosette per corner, for CSS backgrounds that must fit any box. */
export function cornerImages(size = 192) {
  return CORNERS.map(([x, y, from], i) => {
    const canvas = canvasOf(size);
    const g = canvas.getContext("2d");
    const span = 200;
    g.scale(size / span, size / span);
    g.translate(x ? span - S : 0, y ? span - S : 0);
    corner(g, x, y, from, seeded(70 + i));
    return canvas.toDataURL("image/png");
  });
}

/** Cobalt-glazed dado tiles for the band under the wall: the same kiln, one colour. */
export function zocalo(size = 160) {
  const canvas = canvasOf(size * 6, size);
  const g = canvas.getContext("2d");
  g.fillStyle = "#0a1540";
  g.fillRect(0, 0, canvas.width, size);
  const rnd = seeded(51);
  for (let i = 0; i < 6; i++) {
    const x = i * size + 1, w = size - 2;
    const light = 24 + rnd() * 6;
    g.fillStyle = `hsl(${224 + rnd() * 5} 66% ${light}%)`;
    g.fillRect(x, 1, w, w);
    for (let k = 0; k < 12; k++) {
      const cx = x + rnd() * w, cy = rnd() * size, r = size * (0.1 + rnd() * 0.3);
      const cloud = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      cloud.addColorStop(0, rnd() > 0.5 ? "rgba(3,9,44,.3)" : "rgba(70,108,200,.16)");
      cloud.addColorStop(1, "rgba(3,9,44,0)");
      g.save(); g.beginPath(); g.rect(x, 1, w, w); g.clip();
      g.fillStyle = cloud; g.fillRect(cx - r, cy - r, r * 2, r * 2);
      g.restore();
    }
    const shine = g.createLinearGradient(x, 0, x + w, w);
    shine.addColorStop(0, "rgba(255,240,214,.14)");
    shine.addColorStop(0.3, "rgba(255,240,214,0)");
    g.fillStyle = shine;
    g.fillRect(x, 1, w, w);
  }
  return canvas.toDataURL("image/jpeg", 0.88);
}
