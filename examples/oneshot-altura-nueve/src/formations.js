// One cast of coffee, ten places to stand. A formation is a Float32Array of instance data
// (x y z rot | half variant gloss alpha | r g b), plus the paint on the floor under it.
import { seeded, STRIDE, KIND_BASE } from "./beans.js";
import MEXICO from "./mexico.js";

export const HEX = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const ramp = (list) => list.map(HEX);
export const TONES = {
  tostado: ramp(["#6a3a1f", "#593019", "#4a2714", "#7a4626", "#3d200f"]),
  claro: ramp(["#8a5630", "#7a4a28", "#96603a", "#6e3f22"]),
  oscuro: ramp(["#43210f", "#361a0c", "#512a14"]),
  pergamino: ramp(["#e6cf96", "#d6bb80", "#efdcaa"]),
  miel: ramp(["#c98a2c", "#b4701f", "#dca341", "#a85f1a"]),
  cereza: ramp(["#8a242a", "#631a1f", "#a3362c", "#461114"]),
  verde: ramp(["#9aa066", "#8c925a", "#a9ab70"]),
};
const KIND = { tostado: 0, claro: 0, oscuro: 0, verde: 0, pergamino: 2, miel: 2, cereza: 3 };

export const PAGE = {
  hero: { tint: "#d0c0a4", tone: "light", floor: 0 },
  secado: { tint: "#d6c7ab", tone: "light", floor: 0 },
  tueste: { tint: "#4a3227", tone: "dark", floor: 0 },
  neblina: { tint: "#a7b7b4", tone: "light", floor: 0 },
  ladera: { tint: "#d9a449", tone: "light", floor: 2 },
  cosecha: { tint: "#dba99c", tone: "light", floor: 0 },
  envios: { tint: "#2b5f4b", tone: "dark", floor: 1 },
  suscripcion: { tint: "#cfb183", tone: "light", floor: 1 },
  sabados: { tint: "#cdbc9d", tone: "light", floor: 0 },
  pedido: { tint: "#b98a5c", tone: "light", floor: 2 },
};

/* ---------------------------------------------------------------- helpers */

const scratch = () => document.createElement("canvas");
const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Jittered hex grid inside whatever `draw` fills, with the height of the heap at each point. */
function heap(W, H, spacing, draw, rng, { jitter = 0.6, blur = 11, scale = 0.6 } = {}) {
  const cw = Math.max(2, Math.round(W * scale)), ch = Math.max(2, Math.round(H * scale));
  const paintMask = (filter) => {
    const c = scratch(); c.width = cw; c.height = ch;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.filter = filter; g.scale(scale, scale); g.fillStyle = "#000"; g.strokeStyle = "#000";
    draw(g);
    return g.getImageData(0, 0, cw, ch).data;
  };
  const hard = paintMask("none"), soft = paintMask(`blur(${Math.max(1, blur * scale)}px)`);
  const at = (data, x, y) => data[(Math.min(ch - 1, Math.max(0, Math.floor(y * scale))) * cw + Math.min(cw - 1, Math.max(0, Math.floor(x * scale)))) * 4 + 3] / 255;
  const pts = [], row = spacing * 0.866, d = blur * 0.7;
  for (let j = 0, y = row / 2; y < H; y += row, j++) {
    for (let x = (j % 2) * spacing / 2 + spacing / 4; x < W; x += spacing) {
      const px = x + (rng() - 0.5) * spacing * jitter, py = y + (rng() - 0.5) * spacing * jitter;
      if (at(hard, px, py) < 0.5) continue;
      const h = at(soft, px, py);
      const slope = at(soft, px + d, py) - at(soft, px - d, py) + at(soft, px, py + d) - at(soft, px, py - d);
      pts.push({ x: px, y: py, h, lit: 1 + Math.max(-0.34, Math.min(0.42, slope * 0.62)) });
    }
  }
  return pts;
}

/** Collects beans, then fills the whole cast: whoever has no part waits just outside the frame. */
function cast(N, W, H, rng) {
  const list = [];
  const add = (x, y, { z = 0, half = 8, tone = "tostado", color, rot = rng() * 6.283, gloss, lit = 1, kind, v, alpha = 1 } = {}) => {
    const palette = TONES[tone];
    const c = color ?? palette[Math.floor(rng() * palette.length)];
    const k = kind ?? (tone in KIND ? KIND[tone] : 0);
    const variant = v ?? (k === 0 ? (rng() < 0.28 ? 16 + Math.floor(rng() * 4) : Math.floor(rng() * 16)) : KIND_BASE[k] + Math.floor(rng() * (k === 3 ? 8 : 4)));
    const odd = rng();                                   // no roast is even: a few pale, a few nearly black
    const roast = lit * (odd < 0.045 ? 1.38 : odd > 0.94 ? 0.66 : 0.9 + rng() * 0.2);
    list.push([x, y, z, rot, half * (0.8 + rng() * 0.4), variant, gloss ?? (tone === "verde" || tone === "pergamino" ? 0.18 : 0.3 + rng() * 0.55), alpha, c[0] * roast, c[1] * roast, c[2] * roast]);
  };
  const pack = (keep = [], sortKey = (b) => b[0] + b[1] * 0.35) => {
    // swept by hand: the edge of a clearing wanders, with a few stragglers
    const edge = (b) => Math.max(5, 14 + Math.sin(b[0] / 41 + b[1] / 23) * 11 + Math.sin(b[1] / 17 - b[0] / 67) * 9 + rng() * rng() * 22);
    let used = keep.length ? list.filter((b) => !keep.some((r) => { const m = edge(b); return Math.hypot(Math.max(r.x - b[0], 0, b[0] - r.x - r.w), Math.max(r.y - b[1], 0, b[1] - r.y - r.h)) < m; })) : list;
    if (used.length > N) {                       // thin evenly rather than cutting a corner off
      const step = used.length / N, thin = [];
      for (let i = 0; i < N; i++) thin.push(used[Math.floor(i * step)]);
      used = thin;
    }
    while (used.length < N) {                    // the rest of the harvest, just off the patio
      const side = rng(), t = rng();
      const x = side < 0.5 ? (side < 0.25 ? -60 - t * 160 : W + 60 + t * 160) : rng() * W;
      const y = side < 0.5 ? rng() * H : side < 0.75 ? -60 - t * 160 : H + 60 + t * 160;
      used.push([x, y, 0, rng() * 6.28, 7, Math.floor(rng() * 16), 0.5, 1, ...TONES.tostado[Math.floor(rng() * 5)]]);
    }
    used = used.map((b) => [sortKey(b) + (rng() - 0.5) * 190, b]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    const data = new Float32Array(N * STRIDE);
    used.forEach((b, i) => data.set(b, i * STRIDE));
    return data;
  };
  return { add, pack, list };
}

const paintCanvas = (W, H, draw, ratio = 1) => {
  const c = scratch(); c.width = Math.round(W * ratio); c.height = Math.round(H * ratio);
  const g = c.getContext("2d"); g.scale(ratio, ratio);
  draw(g);
  return c;
};

/* ---------------------------------------------------------------- drawings, all in a 100 x 100 box */

const fill = (g, d) => g.fill(new Path2D(d));
const stroke = (g, d, w) => { g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(new Path2D(d)); };
const disc = (g, x, y, rx, ry = rx) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
/* a layer is [colour, coffee kind, height, draw] · kinds: 0 roasted or green bean, 2 parchment, 3 cherry */
const CACAO = "M50 3 C66 9 82 30 82 55 C82 78 66 94 50 97 C34 94 18 78 18 55 C18 30 34 9 50 3Z";
const PLUM = "M50 24 C70 12 95 30 92 58 C89 84 68 98 50 95 C32 98 11 84 8 58 C5 30 30 12 50 24Z";
const HONEY = "M48 2 C58 24 84 46 84 67 C84 86 68 98 48 98 C28 98 12 86 12 67 C12 46 38 24 48 2Z";
const ALMOND = "M84 8 C90 44 74 84 36 95 C16 99 4 84 9 64 C18 32 52 12 84 8Z";
const BERRY = "M50 97 C30 88 6 62 8 40 C10 22 30 18 50 28 C70 18 90 22 92 40 C94 62 70 88 50 97Z";
const GLASS = "M22 3 L78 3 C84 34 74 56 55 60 L55 88 L76 93 L76 99 L24 99 L24 93 L45 88 L45 60 C26 56 16 34 22 3Z";
const squares = (g, pad, skip) => {
  g.save(); g.translate(50, 50); g.rotate(-0.16); g.translate(-50, -50);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    if (i === 2 && j === 0) continue;
    g.beginPath(); g.roundRect(14 + i * 25 + pad, 2 + j * 24.5 + pad, 22 - pad * skip, 21.5 - pad * skip, 3); g.fill();
  }
  g.translate(91, 9); g.rotate(0.42); g.beginPath(); g.roundRect(-9 + pad, -9 + pad, 21 - pad * skip, 20 - pad * skip, 3); g.fill();
  g.restore();
};

export const DRAWINGS = {
  cacao: [
    ["#8a3f22", 0, 0, (g) => fill(g, CACAO)],
    ["#cf7a36", 2, 5, (g) => { stroke(g, "M50 9 C36 28 31 66 41 90", 6); stroke(g, "M50 9 C64 28 69 66 59 90", 6); }],
    ["#4a1d10", 0, 1, (g) => { stroke(g, "M50 6 C50 36 50 66 50 95", 5); stroke(g, "M47 7 C24 28 20 68 36 93", 4); stroke(g, "M53 7 C76 28 80 68 64 93", 4); }],
  ],
  panela: [
    ["#a85f1c", 2, 0, (g) => fill(g, "M28 16 Q50 6 72 16 L92 84 Q50 102 8 84Z")],
    ["#d9952f", 2, 6, (g) => disc(g, 50, 16, 22, 8)],
    ["#6e3812", 0, 1, (g) => { stroke(g, "M21 46 Q50 59 79 46", 5); stroke(g, "M14 66 Q50 82 86 66", 5); }],
  ],
  naranja: [
    ["#d65a14", 2, 3, (g) => disc(g, 50, 50, 48)],
    ["#f0dfb4", 2, 0, (g) => disc(g, 50, 50, 40)],
    ["#eb9a22", 2, 4, (g) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g.beginPath(); g.moveTo(50 + Math.cos(a + 0.39) * 7, 50 + Math.sin(a + 0.39) * 7); g.arc(50, 50, 36, a + 0.09, a + 0.695); g.closePath(); g.fill(); } }],
  ],
  ciruela: [
    ["#56102f", 3, 0, (g) => fill(g, PLUM)],
    ["#9a2f52", 3, 6, (g) => fill(g, "M30 34 C40 26 46 30 40 40 C32 50 26 62 24 70 C14 58 18 42 30 34Z")],
    ["#2a0618", 3, 1, (g) => stroke(g, "M50 26 C37 46 39 72 52 93", 4.5)],
    ["#5a3218", 0, 2, (g) => stroke(g, "M50 25 Q50 9 60 3", 7)],
    ["#7f9448", 0, 3, (g) => fill(g, "M56 13 C66 -1 84 2 92 9 C82 21 66 22 56 13Z")],
  ],
  miel: [
    ["#b86a10", 2, 0, (g) => { fill(g, HONEY); fill(g, "M84 8 C89 18 97 24 97 31 C97 37 92 41 85 41 C78 41 73 37 73 31 C73 24 80 18 84 8Z"); }],
    ["#e8a92c", 2, 6, (g) => fill(g, "M48 24 C58 42 74 54 74 68 C74 80 62 88 48 88 C34 88 22 80 22 68 C22 54 38 42 48 24Z")],
    ["#fbeec4", 2, 8, (g) => stroke(g, "M31 66 C31 75 37 80 45 82", 7)],
  ],
  almendra: [
    ["#a4642c", 0, 0, (g) => fill(g, ALMOND)],
    ["#e0c087", 2, 4, (g) => { g.save(); g.globalAlpha = 1; stroke(g, "M84 9 C90 44 74 84 36 94 C16 98 5 84 10 64", 4.5); g.restore(); }],
    ["#4d2410", 0, 1, (g) => { stroke(g, "M70 24 C52 40 34 60 24 80", 4); stroke(g, "M68 40 C58 56 46 70 34 84", 4); stroke(g, "M54 27 C40 40 27 54 19 68", 4); }],
  ],
  fresa: [
    ["#a5181f", 3, 0, (g) => fill(g, BERRY)],
    ["#d8432e", 3, 6, (g) => fill(g, "M20 38 C28 30 40 34 36 46 C32 58 34 68 40 76 C26 68 14 52 20 38Z")],
    ["#eed9a0", 2, 3, (g) => { for (const [x, y] of [[30, 48], [50, 45], [70, 48], [40, 62], [60, 62], [50, 78], [23, 62], [77, 62]]) disc(g, x, y, 2.8, 4); }],
    ["#6f8a3c", 0, 7, (g) => fill(g, "M50 31 L28 33 L39 20 L20 8 L45 13 L50 0 L55 13 L80 8 L61 20 L72 33Z")],
  ],
  vino: [
    ["#efe2c2", 2, 0, (g) => fill(g, GLASS)],
    ["#560b19", 3, 4, (g) => fill(g, "M24 24 Q37 31 50 25 Q65 19 77 24 C79 43 68 54 50 55 C32 54 22 43 24 24Z")],
    ["#a01d30", 3, 7, (g) => stroke(g, "M26 25 Q38 31 50 25 Q64 19 75 25", 5)],
  ],
  chocolate: [
    ["#2e1509", 0, 0, (g) => squares(g, 0, 0)],
    ["#6b3418", 0, 7, (g) => squares(g, 4.5, 2)],
  ],
};

/** the outline of a whole drawing, for its shadow on the floor */
const silhouette = (g, note) => { for (const [, , , draw] of DRAWINGS[note]) { g.fillStyle = g.strokeStyle = "#000"; draw(g); } };
const inBox = (box, paint) => (g) => {
  g.save(); g.translate(box.x, box.y); g.scale(box.s / 100, box.s / 100);
  paint(g);
  g.restore();
};

/* ---------------------------------------------------------------- chapters */

/** Text of the painted headline, taken from the real DOM so both line up. */
export function headlineDraw(spans) {
  return (g) => {
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    for (const s of spans) {
      g.font = `${s.size}px "Alfa Slab One"`;
      const m = g.measureText(s.text);
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      g.fillText(s.text, s.x, s.y + (s.h - asc - desc) / 2 + asc);
    }
  };
}

/** Built one chapter per task, so the page keeps answering while the patio is laid out. */
const breathe = () => new Promise((done) => setTimeout(done, 0));

export async function buildFormations(ctx) {
  const { W, H, N, half, boxes, keep, spans, mobile } = ctx;
  const sp = half * 1.2;
  const out = {};
  const nav = { x: 0, y: H - (mobile ? 58 : 92), w: W, h: 120 };
  const clear = (name) => [...(keep[name] ?? []), nav, { x: 0, y: 0, w: mobile ? 130 : 270, h: mobile ? 58 : 82 }, { x: W - (mobile ? 130 : 240), y: 0, w: 260, h: mobile ? 58 : 82 }];

  /* hero: the sentence, heaped; the rake combing a fresh pile */
  {
    const rng = seeded(7), c = cast(N, W, H, rng);
    const words = headlineDraw(spans);
    const body = heap(W, H, sp * (mobile ? 0.92 : 1.02), words, rng, { jitter: 0.55, blur: mobile ? 8 : 15, scale: 0.75 });
    for (const p of body) c.add(p.x, p.y, { z: (p.h - 0.55) * (mobile ? 4 : 9), half: half * 0.94, lit: p.lit });
    for (const p of body) if (p.h > 0.72 && rng() < 0.55) c.add(p.x + (rng() - 0.5) * sp, p.y + (rng() - 0.5) * sp, { z: (p.h - 0.55) * 26 * (0.6 + rng() * 0.6), half: half * 0.96, lit: p.lit * 1.08 });
    for (const p of body) if (p.h < 0.62 && rng() < 0.035) {            // the ones that rolled off a letter
      const a = rng() * 6.283, far = sp * (1.2 + rng() * rng() * 4);
      c.add(p.x + Math.cos(a) * far, p.y + Math.abs(Math.sin(a)) * far, { half: half * 0.94 });
    }
    const rake = ctx.heroRake;
    const dir = [Math.cos(rake.angle), Math.sin(rake.angle)], side = [-dir[1], dir[0]];
    const at = (u, v) => [rake.x + dir[0] * u + side[0] * v, rake.y + dir[1] * u + side[1] * v];
    const tooth = rake.tooth, reach = mobile ? 260 : 700;
    for (let k = -4; k <= 3; k++) {
      const phase = rng() * 6, fat = 0.7 + rng() * 0.6, stop = reach * (0.75 + rng() * 0.35);
      for (let u = 16; u < stop; u += sp * 0.3) {
        const swing = -Math.pow(u / reach, 2) * tooth * 2.6;               // the pull came round in an arc
        const clump = 0.55 + 0.45 * Math.sin(u / 23 + phase * 3) * Math.sin(u / 57 + phase);
        for (let n = 0; n < 3; n++) {
          if (rng() > clump * fat * 0.92) continue;
          const stray = rng() < 0.07 ? (rng() - 0.5) * tooth * 1.3 : 0;
          const v = (k + 0.5) * tooth + (rng() - 0.5) * tooth * 0.5 * fat + Math.sin(u / 64 + phase) * tooth * 0.16 + swing + stray;
          const [x, y] = at(u + rng() * 6, v);
          c.add(x, y, { z: n * 4 * clump + rng() * 3, half: half * 0.94 });
        }
      }
    }
    const berm = Math.round(560 * (mobile ? 0.3 : 1));
    for (let i = 0; i < berm; i++) {
      const t = rng(), v = (rng() - 0.5) * tooth * 8.4;
      const [x, y] = at(-12 - t * t * tooth * 2, v);
      c.add(x, y, { z: (1 - t) * 24 * rng() * (1 - Math.abs(v) / (tooth * 5)), half });
    }
    for (let i = 0; i < (mobile ? 3 : 7); i++) c.add(rng() * W, 80 + rng() * (H - 200), { half: half * 0.94 });
    out.hero = {
      data: c.pack(clear("hero")),
      paint: paintCanvas(W, H, (g) => {
        g.save(); g.globalAlpha = 0.42; g.filter = "blur(9px)"; g.translate(9, 12); g.fillStyle = "#2c1408"; words(g); g.restore();
        const stain = scratch(); stain.width = W; stain.height = H;
        const s = stain.getContext("2d");
        s.fillStyle = "#4e2612"; words(s);
        s.globalCompositeOperation = "destination-out"; s.filter = "blur(2.5px)"; s.lineWidth = sp * 0.9; s.strokeStyle = "#000";
        for (const span of spans) { s.font = `${span.size}px "Alfa Slab One"`; const m = s.measureText(span.text); s.strokeText(span.text, span.x, span.y + (span.h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }
        if (mobile) { g.fillStyle = "#4e2612"; words(g); } else { g.globalAlpha = 0.78; g.drawImage(stain, 0, 0); }
      }),
    };
  }

  await breathe();

  /* secado: three raked fields, three ways of drying */
  {
    const rng = seeded(11), c = cast(N, W, H, rng);
    const f = boxes.fields, big = half * (mobile ? 1.05 : 1.32);   // closer than the rest: these are the fruit
    // washed: thin straight rows, raked every hour
    {
      const box = f[0], pitch = big * 3, rows = Math.floor(box.w / pitch);
      for (let r = 0; r < rows; r++) for (let y = box.y + (rng() - 0.5) * big * 3; y < box.y + box.h; y += big * 0.6) {
        const off = (rng() - 0.5) * pitch * 0.42;
        c.add(box.x + (box.w - rows * pitch) / 2 + pitch * (r + 0.5) + off, y + (rng() - 0.5) * 3, { tone: "pergamino", half: big * 0.9, z: rng() * 5, lit: 1 - off / pitch * 0.5 });
      }
    }
    // honey: it sticks, so it dries in clots
    {
      const box = f[1], step = big * 5.2;
      for (let gy = box.y; gy < box.y + box.h; gy += step * 0.86) for (let gx = box.x; gx < box.x + box.w; gx += step) {
        const cx = gx + (rng() - 0.5) * step * 0.7 + step / 2, cy = gy + (rng() - 0.5) * step * 0.6 + step / 2, n = 9 + Math.floor(rng() * 22), R = big * (1.4 + rng() * 1.5);
        for (let i = 0; i < n; i++) { const a = rng() * 6.283, r = Math.sqrt(rng()) * R; c.add(cx + Math.cos(a) * r, cy + Math.sin(a) * r, { tone: "miel", half: big, z: (1 - r / R) * 16 * rng(), gloss: 0.9, lit: 1.14 - (Math.cos(a) + Math.sin(a)) * r / R * 0.24 }); }
      }
    }
    // natural: whole cherries, turned in rings
    {
      const box = f[2], ox = box.x + box.w * 0.62, oy = box.y + box.h * 0.78;
      for (let R = big * 3; R < Math.hypot(box.w, box.h); R += big * 4.1) for (let a = 0; a < 6.283; a += (big * 1.25) / R) {
        const x = ox + Math.cos(a) * (R + (rng() - 0.5) * big * 1.5), y = oy + Math.sin(a) * (R + (rng() - 0.5) * big * 1.5);
        if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) continue;
        c.add(x, y, { tone: "cereza", half: big * 1.22, z: rng() * 8 });
      }
    }
    out.secado = { data: c.pack(clear("secado"), (b) => b[0]) };
  }

  await breathe();

  /* tueste: the drum, seen from above. Beans are stored in polar form so it can turn */
  {
    const rng = seeded(13), box = boxes.tueste, cx = box.x + box.s / 2, cy = box.y + box.s / 2, R = box.s / 2;
    const c = cast(N, W, H, rng);
    const area = Math.PI * R * R * 0.82, count = Math.min(N, Math.round(area / (sp * sp * 0.62)));
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const r0 = Math.sqrt((i + 0.5) / count) * R * 0.89, a0 = i * golden;
      const x = Math.cos(a0) * r0 + (rng() - 0.5) * sp * 1.7, y = Math.sin(a0) * r0 + (rng() - 0.5) * sp * 1.7;
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (r > R * 0.92) continue;
      const fold = Math.sin(a * 2 + r / 34);                 // the wave the paddles leave
      const wall = clamp01((r / R - 0.66) / 0.26);           // it is a deep pan: dark against the wall
      c.add(cx + x, cy + y, { tone: "verde", half: half * 1.08, z: Math.max(0, fold) * 22 * rng() + rng() * 5 + (1 - wall) * 10, lit: (1 + fold * 0.26) * (1 - wall * 0.5) });
    }
    out.tueste = {
      data: c.pack(clear("tueste"), (b) => Math.atan2(b[1] - cy, b[0] - cx) * 200),
      drum: { cx, cy, R },
      paint: paintCanvas(W, H, (g) => {
        g.save(); g.globalAlpha = 0.55; g.filter = "blur(26px)"; g.fillStyle = "#0d0603"; g.beginPath(); g.arc(cx + R * 0.05, cy + R * 0.07, R * 1.08, 0, 7); g.fill(); g.restore();
        g.fillStyle = "#1c120d"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      }),
    };
  }

  /* the three coffees: each tasting note drawn with the coffee itself */
  const coffee = async (name, notes, seedN, box) => {
    const shapes = [];
    for (const [n, note] of notes.entries()) {
      await breathe();
      const rng = seeded(seedN + n), c = cast(N, W, H, rng);
      const draw = inBox(box, (g) => silhouette(g, note));
      const layers = DRAWINGS[note];
      const masks = layers.map(([, , , paint]) => {
        const m = scratch(); m.width = m.height = 400;
        const g = m.getContext("2d", { willReadFrequently: true });
        g.scale(4, 4); g.fillStyle = g.strokeStyle = "#000";
        paint(g);
        return g.getImageData(0, 0, 400, 400).data;
      });
      const layerAt = (x, y) => {
        const u = Math.floor((x - box.x) / box.s * 400), v = Math.floor((y - box.y) / box.s * 400);
        if (u < 0 || v < 0 || u > 399 || v > 399) return 0;
        for (let i = masks.length - 1; i >= 0; i--) if (masks[i][(v * 400 + u) * 4 + 3] > 127) return i;
        return 0;
      };
      const put = (x, y, p, extra = 0, gain = 1) => {
        const [hex, kind, lift] = layers[layerAt(x, y)];
        c.add(x, y, { color: HEX(hex), kind, half: half * (kind === 3 ? 1.06 : 1), z: (p.h - 0.55) * 14 + lift * box.s / 320 + extra, lit: p.lit * gain, gloss: note === "miel" || note === "vino" ? 0.85 : undefined });
      };
      const pts = heap(W, H, sp * 0.98, draw, rng, { blur: mobile ? 9 : 18 });
      for (const p of pts) put(p.x, p.y, p);
      for (const p of pts) if (p.h > 0.8 && rng() < 0.3) put(p.x + (rng() - 0.5) * sp, p.y + (rng() - 0.5) * sp, p, 8 + rng() * 12, 1.06);
      for (let i = 0; i < (mobile ? 40 : 130); i++) {           // a few that missed the drawing
        const a = rng() * 6.283, r = box.s * (0.56 + rng() * rng() * 0.3), [hex, kind] = layers[Math.floor(rng() * layers.length)];
        c.add(box.x + box.s / 2 + Math.cos(a) * r, box.y + box.s / 2 + Math.sin(a) * r, { color: HEX(hex), kind, half: half * 0.9 });
      }
      shapes.push({
        data: c.pack(clear(name)),
        paint: paintCanvas(W, H, (g) => {
          g.save(); g.globalAlpha = 0.34; g.filter = "blur(16px)"; g.translate(box.s * 0.022, box.s * 0.03); inBox(box, (x) => silhouette(x, note))(g); g.restore();
        }),
      });
    }
    out[name] = { notes, shapes, data: shapes[0].data, paint: shapes[0].paint };
  };
  await coffee("neblina", ["cacao", "panela", "naranja"], 101, boxes.drawing);
  await coffee("ladera", ["ciruela", "miel", "almendra"], 201, boxes.drawingLeft);
  await coffee("cosecha", ["fresa", "vino", "chocolate"], 301, boxes.drawingBig);

  await breathe();

  /* envios: the country, in parchment-pale coffee, with Coatepec in red */
  {
    const rng = seeded(17), c = cast(N, W, H, rng), box = boxes.map;
    let minX = 180, maxX = -180, minY = 90, maxY = -90;
    for (const ring of MEXICO) for (const [lon, lat] of ring) { minX = Math.min(minX, lon); maxX = Math.max(maxX, lon); minY = Math.min(minY, lat); maxY = Math.max(maxY, lat); }
    const kx = Math.cos(23 * Math.PI / 180), scale = Math.min(box.w / ((maxX - minX) * kx), box.h / (maxY - minY));
    const ox = box.x + (box.w - (maxX - minX) * kx * scale) / 2, oy = box.y + (box.h - (maxY - minY) * scale) / 2;
    const project = (lon, lat) => [ox + (lon - minX) * kx * scale, oy + (maxY - lat) * scale];
    const draw = (g) => { g.beginPath(); for (const ring of MEXICO) { ring.forEach(([lon, lat], i) => { const [x, y] = project(lon, lat); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fill(); };
    const home = project(-96.96, 19.45);
    const small = half * (mobile ? 0.72 : 0.82);
    for (const p of heap(W, H, small * 1.18, draw, rng, { blur: 10 })) {
      if (Math.hypot(p.x - home[0], p.y - home[1]) < small * 5) continue;
      c.add(p.x, p.y, { tone: "pergamino", half: small, z: (p.h - 0.5) * 7, lit: p.lit });
    }
    for (let i = 0; i < 90; i++) { const a = rng() * 6.283, r = Math.sqrt(rng()) * small * 3.4; c.add(home[0] + Math.cos(a) * r, home[1] + Math.sin(a) * r, { tone: "cereza", half: small * 1.3, z: 20 - r * 0.5, lit: 1.15 }); }
    out.envios = {
      data: c.pack(clear("envios")), home,
      paint: paintCanvas(W, H, (g) => {
        g.save(); g.globalAlpha = 0.35; g.filter = "blur(10px)"; g.translate(10, 14); g.fillStyle = "#04150f"; draw(g); g.restore();
        g.fillStyle = "#f9efdc"; g.beginPath(); g.arc(home[0], home[1], small * 5, 0, 7); g.fill();
        g.strokeStyle = "rgba(247,236,216,.55)"; g.lineWidth = 1.5;
        for (let r = 60; r < W; r += 78) { g.globalAlpha = Math.max(0.12, 0.8 - r / W); g.beginPath(); g.arc(home[0], home[1], r, 0, 7); g.stroke(); }
      }),
    };
  }

  await breathe();

  /* suscripcion: the price, written in coffee */
  {
    const rng = seeded(19), c = cast(N, W, H, rng), box = boxes.price;
    const measure = scratch().getContext("2d");
    measure.font = '200px "Alfa Slab One"';
    const size = Math.min(200 * box.w / measure.measureText("$240").width, box.h * 1.3);
    const draw = (g) => { g.font = `${size}px "Alfa Slab One"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$240", box.x + box.w / 2, box.y + box.h / 2); };
    const pts = heap(W, H, sp, draw, rng, { blur: mobile ? 8 : 16 });
    for (const p of pts) c.add(p.x, p.y, { half, z: (p.h - 0.55) * 11, lit: p.lit });
    for (const p of pts) if (p.h > 0.72 && rng() < 0.5) c.add(p.x + (rng() - 0.5) * sp, p.y + (rng() - 0.5) * sp, { half, z: 8 + rng() * 14, lit: p.lit * 1.08 });
    out.suscripcion = {
      data: c.pack(clear("suscripcion")),
      paint: paintCanvas(W, H, (g) => { g.save(); g.globalAlpha = 0.4; g.filter = "blur(9px)"; g.translate(10, 13); g.fillStyle = "#2c1408"; draw(g); g.restore(); g.globalAlpha = 0.7; g.fillStyle = "#7a2a17"; draw(g); }),
    };
  }

  await breathe();

  /* sabados: the whole patio covered; raking it uncovers the invitation */
  {
    const rng = seeded(23), c = cast(N, W, H, rng), band = boxes.invite;
    const size = sp * 1.12 * Math.max(1, Math.sqrt((W * H) / (N * sp * sp * 1.1)));
    for (let y = 0; y < H - 40; y += size * 0.86) {
      for (let x = ((y / size) % 2) * size / 2 - 20; x < W + 20; x += size) {
        const wave = Math.sin((x + Math.sin(y / 130) * 90) / (half * 3.6));
        c.add(x + (rng() - 0.5) * size * 0.7, y + (rng() - 0.5) * size * 0.7, { half: half * 1.06, z: Math.max(0, wave) * 8 * rng(), lit: 1 + wave * 0.16 });
      }
    }
    const lines = mobile ? ["Ven el", "sábado"] : ["Ven el sábado"];
    out.sabados = {
      data: c.pack(clear("sabados"), (b) => b[0]), band,
      paint: paintCanvas(W, H, (g) => {
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#7a2a17";
        g.font = '200px "Alfa Slab One"';
        const widest = Math.max(...lines.map((l) => g.measureText(l).width));
        const fs = Math.min(200 * band.w / widest, band.h / lines.length * 1.05);
        g.font = `${fs}px "Alfa Slab One"`;
        lines.forEach((l, i) => g.fillText(l, band.x + band.w / 2, band.y + band.h / 2 + (i - (lines.length - 1) / 2) * fs * 0.98));
      }, 1.5),
    };
  }

  await breathe();

  /* pedido: nine */
  {
    const rng = seeded(29), c = cast(N, W, H, rng), box = boxes.nine;
    const draw = (g) => { g.font = `${box.h * 1.3}px "Alfa Slab One"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("9", box.x + box.w / 2, box.y + box.h / 2); };
    const pts = heap(W, H, sp * 1.02, draw, rng, { blur: mobile ? 8 : 20 });
    for (const p of pts) c.add(p.x, p.y, { half, z: (p.h - 0.55) * 14, lit: p.lit });
    for (const p of pts) if (p.h > 0.75 && rng() < 0.6) c.add(p.x + (rng() - 0.5) * sp, p.y + (rng() - 0.5) * sp, { half, z: 9 + rng() * 18, lit: p.lit * 1.08 });
    out.pedido = {
      data: c.pack(clear("pedido")),
      paint: paintCanvas(W, H, (g) => { g.save(); g.globalAlpha = 0.4; g.filter = "blur(12px)"; g.translate(14, 18); g.fillStyle = "#2c1408"; draw(g); g.restore(); }),
    };
  }
  return out;
}
