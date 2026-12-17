/** Every chapter is a painting across the same tiles. Art is painted once, over fired glaze. */
import { COBALT, OCHRE, batch, seeded, tile } from "./tiles.js";

export const PROJECTS = ["leaxio", "puebla", "gravio", "dashelect", "arquicore", "teclado"];
const CREAM = "#f1e7d2";
const MARK = "M32 5 50 15.8 40.28 21.63 32 16.66 18.41 24.81 8.7 18.98Z M7 21.7 17 27.7V38.34L30.4 46.38V58.04L7 44Z M33.6 46.38 47 38.34H32V28.84H57V44L33.6 58.04Z";

export function createPainter({ cols, rows, px }) {
  const W = cols * px, H = rows * px, portrait = cols < rows;
  const variants = Array.from({ length: 10 }, (_, i) => tile(px, 700 + i));
  const ornaments = Array.from({ length: 8 }, (_, i) => batch(px, 800 + i, i % 2));
  /* The part of the wall every screen shows, in tiles. */
  const safe = portrait ? { x: 1, y: 3, w: cols - 2, h: rows - 8 } : { x: 3, y: 2, w: cols - 6, h: rows - 4 };

  const blank = () => {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    return [c, c.getContext("2d")];
  };
  const each = (fn) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) fn(c, r, c * px, r * px); };
  const pick = seeded(99);
  const order = Array.from({ length: cols * rows }, () => pick());
  const glaze = (g) => each((c, r, x, y) => g.drawImage(variants[Math.floor(order[r * cols + c] * variants.length)], x, y));
  const flowers = (g) => each((c, r, x, y) => g.drawImage(ornaments[(((c + r) % 2) + 2 * Math.floor(order[r * cols + c] * 4)) % 8], x, y));
  /* Coloured glaze keeps the accidents of the clay: colour is multiplied, never flat. */
  const flood = (g, color, alpha = 1) => {
    g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore();
  };
  const serif = (size) => `${size}px "Young Serif"`;
  const fit = (g, text, width, max) => { g.font = serif(100); const s = Math.min(max, (100 * width) / g.measureText(text).width); g.font = serif(s); return s; };
  const mark = (g, x, y, size, color) => {
    g.save(); g.translate(x, y); g.scale(size / 54, size / 54); g.translate(-7, -5); g.fillStyle = color; g.fill(new Path2D(MARK)); g.restore();
  };
  const stroke = (g, width, color, draw) => {
    g.strokeStyle = color; g.lineWidth = width * px; g.lineCap = g.lineJoin = "round"; g.beginPath(); draw(); g.stroke();
  };
  const petals = (g, cx, cy, r, n, color) => {
    g.fillStyle = color;
    for (let k = 0; k < n; k++) {
      g.save(); g.translate(cx, cy); g.rotate((k / n) * Math.PI * 2);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.3, -r * 0.3, r * 0.85, -r * 0.24, r, 0); g.bezierCurveTo(r * 0.85, r * 0.24, r * 0.3, r * 0.3, 0, 0); g.fill();
      g.restore();
    }
  };

  /* ------------------------------------------------------------ 0: the sentence */
  let piece = { col: 0, row: 0 };
  function hero() {
    const [c, g] = blank();
    glaze(g); flowers(g);
    const lines = portrait ? ["El", "software", "se adapta", "a tu", "operació"] : ["El software", "se adapta a", "tu operació"];
    const box = { x: safe.x * px, y: (safe.y - (portrait ? 0 : 0.5)) * px, w: safe.w * px, h: (safe.h + (portrait ? 0 : 1)) * px };
    g.drawImage((() => { const [p, pg] = blank(); glaze(pg); return p; })(), box.x, box.y, box.w, box.h, box.x, box.y, box.w, box.h);
    g.strokeStyle = COBALT; g.lineWidth = px * 0.14; g.strokeRect(box.x + px * 0.14, box.y + px * 0.14, box.w - px * 0.28, box.h - px * 0.28);
    g.lineWidth = px * 0.04; g.strokeRect(box.x + px * 0.34, box.y + px * 0.34, box.w - px * 0.68, box.h - px * 0.68);
    g.font = serif(100);
    const last = lines.at(-1);
    const size = Math.min((100 * (box.w - px * 2)) / Math.max(...lines.map((l) => g.measureText(l).width), g.measureText(last + "n.").width), (box.h - px * 2) / (lines.length * 1.06));
    g.font = serif(size);
    const lead = size * 1.04;
    /* The last line ends on a joint, so its tail lives on a single tile. */
    const tailCol = Math.round((box.x + px * 0.8 + g.measureText(last).width) / px);
    const row = Math.floor((box.y + px * 0.9 + size * 0.74 + (lines.length - 1) * lead) / px);
    const base = (row + 0.8) * px;
    piece = { col: tailCol, row };
    g.fillStyle = "#081766";
    lines.forEach((line, i) => {
      const x = i === lines.length - 1 ? tailCol * px - g.measureText(line).width - px * 0.02 : box.x + px * 0.75;
      g.fillText(line, x, base - (lines.length - 1 - i) * lead);
    });
    g.font = serif(Math.min(size, px * 0.92 * 100 / (g.measureText("n.").width / size * 100)));
    g.fillText("n.", tailCol * px + px * 0.03, base);
    const sy = base + px * 0.45;
    mark(g, box.x + px * 0.75, sy, px * 0.7, OCHRE);
    g.font = serif(px * 0.56); g.fillStyle = OCHRE; g.fillText("Gassier", box.x + px * 1.65, sy + px * 0.54);
    return c;
  }

  /* ------------------------------------------------------------ 1: deep cobalt */
  function night() {
    const [c, g] = blank();
    glaze(g); flood(g, "#10247a");
    each((col, row, x, y) => {
      const cx = x + px / 2, cy = y + px / 2;
      if ((col + row) % 2) { petals(g, cx, cy, px * 0.4, 8, "rgba(241,231,210,.85)"); g.fillStyle = OCHRE; g.beginPath(); g.arc(cx, cy, px * 0.09, 0, 7); g.fill(); }
      else { stroke(g, 0.045, "rgba(241,231,210,.7)", () => g.arc(cx, cy, px * 0.34, 0, 7)); petals(g, cx, cy, px * 0.22, 4, "#d8901c"); }
    });
    return c;
  }

  /* ------------------------------------------------------------ 2: the tunnel, ring by ring */
  function rings() {
    const [c, g] = blank();
    glaze(g); flowers(g);
    for (let r = 1; r < rows; r += 2) {
      g.save(); g.beginPath(); g.rect(0, r * px, W, px); g.clip(); flood(g, r % 4 === 1 ? "#1a3fae" : "#c9820f"); g.restore();
    }
    return c;
  }

  /* ------------------------------------------------------------ 3: one mural per project */
  const art = {
    leaxio(g, u) {                                   // stacked rental boxes and the key
      for (const [x, y] of [[0, 2], [2.1, 2], [1.05, 0]]) {
        stroke(g, 0.2, CREAM, () => g.rect(x * u, y * u, 1.9 * u, 1.85 * u));
        stroke(g, 0.1, OCHRE, () => { g.moveTo(x * u, (y + 0.55) * u); g.lineTo((x + 1.9) * u, (y + 0.55) * u); g.moveTo((x + 0.7) * u, (y + 1.1) * u); g.lineTo((x + 1.2) * u, (y + 1.1) * u); });
      }
      stroke(g, 0.22, "#f0b23c", () => { g.arc(4.7 * u, 0.8 * u, 0.55 * u, 0, 7); g.moveTo(4.7 * u, 1.35 * u); g.lineTo(4.7 * u, 3.8 * u); g.lineTo(5.3 * u, 3.8 * u); g.moveTo(4.7 * u, 3.15 * u); g.lineTo(5.2 * u, 3.15 * u); });
    },
    puebla(g, u) {                                   // a tiled dome over arches
      g.fillStyle = "#e0a02a"; g.beginPath(); g.arc(2.6 * u, 1.9 * u, 1.7 * u, Math.PI, 0); g.fill();
      for (let k = -3; k <= 3; k++) stroke(g, 0.08, CREAM, () => { g.moveTo(2.6 * u, 0.2 * u); g.quadraticCurveTo((2.6 + k * 0.62) * u, 0.7 * u, (2.6 + k * 0.56) * u, 1.9 * u); });
      stroke(g, 0.18, CREAM, () => { g.moveTo(2.6 * u, -0.45 * u); g.lineTo(2.6 * u, 0.2 * u); g.moveTo(2.35 * u, -0.2 * u); g.lineTo(2.85 * u, -0.2 * u); g.rect(0.5 * u, 1.9 * u, 4.2 * u, 0.45 * u); g.rect(0.2 * u, 2.35 * u, 4.8 * u, 1.8 * u); });
      for (let k = 0; k < 3; k++) stroke(g, 0.16, CREAM, () => { const x = (0.95 + k * 1.65) * u; g.moveTo(x - 0.45 * u, 4.15 * u); g.lineTo(x - 0.45 * u, 3.2 * u); g.arc(x, 3.2 * u, 0.45 * u, Math.PI, 0); g.lineTo(x + 0.45 * u, 4.15 * u); });
    },
    gravio(g, u) {                                   // the scale
      stroke(g, 0.22, CREAM, () => { g.moveTo(2.8 * u, 0.2 * u); g.lineTo(2.8 * u, 4 * u); g.moveTo(1.6 * u, 4 * u); g.lineTo(4 * u, 4 * u); g.moveTo(0.6 * u, 1 * u); g.lineTo(5 * u, 0.5 * u); });
      for (const [x, y] of [[0.6, 1], [5, 0.5]]) {
        stroke(g, 0.08, CREAM, () => { g.moveTo(x * u, y * u); g.lineTo((x - 0.8) * u, (y + 1.6) * u); g.moveTo(x * u, y * u); g.lineTo((x + 0.8) * u, (y + 1.6) * u); });
        g.fillStyle = "#e0a02a"; g.beginPath(); g.arc(x * u, (y + 1.6) * u, 0.85 * u, 0, Math.PI); g.fill();
      }
      petals(g, 2.8 * u, 0.75 * u, 0.5 * u, 8, "#e0a02a");
    },
    dashelect(g, u) {                                // territory, routes, field points
      stroke(g, 0.2, CREAM, () => { g.moveTo(0.3 * u, 0.9 * u); for (const [x, y] of [[1.9, 0.1], [3.4, 0.8], [5.2, 0.3], [5.5, 2.4], [4.4, 4], [2.6, 3.5], [0.8, 4.1], [0.2, 2.5]]) g.lineTo(x * u, y * u); g.closePath(); });
      g.setLineDash([0.22 * u, 0.2 * u]);
      stroke(g, 0.1, "#f0b23c", () => { g.moveTo(1.2 * u, 3.2 * u); g.bezierCurveTo(1.6 * u, 1 * u, 3.4 * u, 3 * u, 4.5 * u, 1.2 * u); });
      g.setLineDash([]);
      for (const [x, y] of [[1.2, 3.2], [2.9, 2.1], [4.5, 1.2]]) {
        g.fillStyle = "#f0b23c"; g.beginPath(); g.arc(x * u, (y - 0.55) * u, 0.34 * u, Math.PI * 0.82, Math.PI * 0.18); g.lineTo(x * u, y * u); g.fill();
        g.fillStyle = CREAM; g.beginPath(); g.arc(x * u, (y - 0.57) * u, 0.12 * u, 0, 7); g.fill();
      }
    },
    arquicore(g, u) {                                // the works: frame, crane, load
      for (let f = 0; f < 4; f++) for (let b = 0; b < 3; b++) stroke(g, 0.13, CREAM, () => g.rect((0.2 + b * 1.05) * u, (1.1 + f * 0.75) * u, 1.05 * u, 0.75 * u));
      stroke(g, 0.2, "#2a1205", () => { g.moveTo(4.4 * u, 4.1 * u); g.lineTo(4.4 * u, 0 * u); g.moveTo(1.2 * u, 0.15 * u); g.lineTo(5.5 * u, 0.15 * u); g.moveTo(2 * u, 0.15 * u); g.lineTo(2 * u, 0.75 * u); });
      g.fillStyle = "#2a1205"; g.fillRect(1.7 * u, 0.75 * u, 0.6 * u, 0.3 * u);
    },
    teclado(g, u) {                                  // keys, one of them thinks
      const rowsOfKeys = [["q", "w", "e", "r", "t"], ["a", "s", "d", "f"], ["z", "x", "c"]];
      rowsOfKeys.forEach((keys, r) => keys.forEach((k, i) => {
        const x = (i + r * 0.45) * 1.1 * u, y = (0.3 + r * 1.2) * u;
        stroke(g, 0.1, CREAM, () => g.roundRect(x, y, 0.92 * u, 1 * u, 0.16 * u));
        g.fillStyle = CREAM; g.font = serif(0.52 * u); g.textAlign = "center"; g.fillText(k, x + 0.46 * u, y + 0.66 * u); g.textAlign = "left";
      }));
      g.fillStyle = "#f0b23c"; g.beginPath(); g.roundRect(4.45 * u, 2.7 * u, 1.3 * u, 1 * u, 0.16 * u); g.fill();
      g.fillStyle = "#2b1260"; g.font = serif(0.62 * u); g.fillText("IA", 4.72 * u, 3.42 * u);
    },
  };
  const FIELDS = { leaxio: "#17704a", puebla: "#86203f", gravio: "#0e6f7a", dashelect: "#a63a1e", arquicore: "#cc7a0c", teclado: "#3f2390" };
  const NAMES = { leaxio: ["Leaxio"], puebla: ["Gobierno", "de Puebla"], gravio: ["Gravio"], dashelect: ["DashElect"], arquicore: ["Arquicore"], teclado: ["Teclado", "con IA"] };

  function project(slug) {
    const [c, g] = blank();
    glaze(g); flood(g, FIELDS[slug]);
    each((col, row, x, y) => {                       // a quiet ornament stays in the ground
      g.save(); g.globalAlpha = 0.13; petals(g, x + px / 2, y + px / 2, px * 0.42, 8, CREAM); g.restore();
    });
    const names = NAMES[slug], x0 = safe.x * px, y0 = safe.y * px;
    g.fillStyle = CREAM;
    const wide = portrait ? safe.w * px : safe.w * px * 0.56;
    g.font = serif(100);
    const size = Math.min(...names.map((n) => (100 * wide) / g.measureText(n).width), px * 2.3);
    g.font = serif(size);
    names.forEach((n, i) => g.fillText(n, x0, y0 + size * (0.85 + i * 0.98)));
    g.save();
    const u = portrait ? (safe.w * px) / 6 : Math.min((safe.w * 0.4 * px) / 5.8, (safe.h * px) / 5);
    g.translate(portrait ? x0 : x0 + safe.w * px * 0.6, portrait ? y0 + size * (names.length + 0.6) : y0 + u * 0.6);
    art[slug](g, u);
    g.restore();
    return c;
  }

  /* ------------------------------------------------------------ 4..6 */
  function vase() {
    const [c, g] = blank();
    glaze(g); flowers(g);
    for (const r of [0, 3, rows - 3]) { g.save(); g.beginPath(); g.rect(0, r * px, W, px); g.clip(); flood(g, "#14309c"); g.restore(); }
    for (const r of [1, rows - 2]) { g.save(); g.beginPath(); g.rect(0, r * px, W, px); g.clip(); flood(g, "#e8a11e"); g.restore(); }
    return c;
  }
  function floor() {
    const [c, g] = blank();
    glaze(g);
    each((col, row, x, y) => {
      if ((col + row) % 2) { g.save(); g.beginPath(); g.rect(x, y, px, px); g.clip(); flood(g, "#a8481f"); g.restore(); petals(g, x + px / 2, y + px / 2, px * 0.3, 4, "rgba(241,231,210,.8)"); }
      else g.drawImage(ornaments[(col + row * 3) % 8], x, y);
    });
    return c;
  }
  function calm() {
    const [c, g] = blank();
    glaze(g); flowers(g); flood(g, "#3a4f9e", 0.72);
    return c;
  }

  const recipes = { hero, night, rings, vase, floor, calm };
  for (const slug of PROJECTS) recipes[slug] = () => project(slug);
  return { recipes, piece: () => piece };
}
