import "./style.css";
import { createRenderer, paintRake, paintPaddle, paintDrum, seeded, STRIDE } from "./beans.js";
import { buildFormations, PAGE, HEX } from "./formations.js";
import { createOrder } from "./order.js";
import { createSound } from "./sound.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);

const sections = $$(".ch");
const names = sections.map((s) => s.dataset.ch);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(pointer: fine)");
const sound = createSound($("#sound"));
createOrder();

/* which chapter is on screen (state), how far into the cut to the next (t), how far through itself (hold).
   Same mapping as awwwards-3d/assets/cast/journey.js, without its three.js dependency. */
function readJourney(y = scrollY, viewport = innerHeight) {
  let state = 0;
  sections.forEach((el, i) => { if (y >= el.offsetTop - 1) state = i; });
  const el = sections[state], next = sections[state + 1];
  return {
    state,
    t: next ? clamp(1 - (next.offsetTop - y) / viewport) : 0,
    hold: clamp((y - el.offsetTop) / Math.max(1, el.offsetHeight - (next ? viewport : 0))),
  };
}

async function start() {
  await Promise.all([document.fonts.load('200px "Alfa Slab One"'), document.fonts.load('600 20px "Familjen"')]);
  const canvas = $("#patio");
  const renderer = await createRenderer(canvas, { color: "/tex/concrete.jpg", normal: "/tex/concrete-normal.jpg", burlap: "/tex/burlap.jpg", wood: "/tex/wood.jpg" });
  renderer.setSprite("rake", await paintRake("/tex/wood.jpg"));
  renderer.setSprite("paddle", paintPaddle());
  renderer.setSprite("drum", paintDrum());
  document.body.classList.add("gl");
  $("#sound").hidden = false;

  let W, H, N, half, mobile, F, offsets, buffer, delays, noise, boxes, heroRake;
  let now = null, paintKey = "", lastChapter = -1;
  const notes = {};   // per coffee: which drawing is on the floor and the tween toward it
  const rake = { x: 0, y: 0, tx: 0, ty: 0, angle: 0.6, live: false, seen: 0, shown: 0 };

  let building = false;
  async function layout() {
    building = true;
    W = canvas.clientWidth; H = canvas.clientHeight;
    mobile = W < 900;
    renderer.resize(W, H, Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.75));
    half = mobile ? clamp(W / 122, 3, 6.2) : clamp(Math.sqrt(W * H) / 154, 6, 9.4);
    N = mobile ? 3800 : Math.round(clamp((W * H) / 148, 6200, 9200));
    const vh = sections[0].firstElementChild.clientHeight;   // what the sticky child actually gets

    // the headline is real text in the page; its painted and heaped versions copy it exactly
    const stage = $("#inicio .stick").getBoundingClientRect();
    const spans = $$("h1 span").map((el) => {
      const r = el.getBoundingClientRect();
      return { text: el.textContent, x: r.left - stage.left, y: r.top - stage.top, h: r.height, w: r.width, size: parseFloat(getComputedStyle(el).fontSize) };
    });

    // where text sits, the patio is swept clean
    const keep = {};
    sections.forEach((section, i) => {
      const stick = section.firstElementChild.getBoundingClientRect();
      keep[names[i]] = $$(".copy", section).filter((el) => el.offsetParent !== null).map((el) => {
        const boxesOf = names[i] === "secado" || names[i] === "hero" ? [el] : [...el.children].filter((c) => !c.matches(".notes, .roast, ul") ).concat($$(".notes, .roast, ul", el));
        return (boxesOf.length ? boxesOf : [el]).map((child) => {
          const range = document.createRange(); range.selectNodeContents(child);
          const r = child.matches("p, h2, h3") ? range.getBoundingClientRect() : child.getBoundingClientRect();
          return { x: r.left - stick.left - 16, y: r.top - stick.top - 10, w: r.width + 32, h: r.height + 20 };
        });
      }).flat();
    });

    const s = mobile ? Math.min(W * 0.82, vh * 0.4) : Math.min(vh * 0.74, W * 0.46);
    const big = Math.min(vh * 0.94, W * 0.6);
    const drum = mobile ? Math.min(W * 0.96, vh * 0.46) : Math.min(vh * 0.98, W * 0.55);
    boxes = mobile
      ? {
          fields: [0.29, 0.48, 0.67].map((y) => ({ x: W * 0.57, y: vh * y, w: W * 0.52, h: vh * 0.165 })),
          tueste: { x: (W - drum) / 2, y: 66, s: drum },
          drawing: { x: (W - s) / 2, y: 80, s },
          drawingLeft: { x: (W - s) / 2, y: 80, s },
          drawingBig: { x: (W - s) / 2, y: 80, s },
          map: { x: W * 0.02, y: vh * 0.13, w: W * 0.96, h: vh * 0.34 },
          price: { x: W * 0.05, y: vh * 0.46, w: W * 0.9, h: vh * 0.24 },
          invite: { x: W * 0.07, y: vh * 0.42, w: W * 0.86, h: vh * 0.32 },
          nine: { x: W * 0.3, y: 92, w: W * 0.4, h: vh * 0.21 },
        }
      : {
          fields: [0.015, 0.345, 0.675].map((x) => ({ x: W * x, y: vh * 0.53, w: W * 0.31, h: vh * 0.55 })),
          tueste: { x: W - drum * 1.02, y: (vh - 60 - drum) / 2, s: drum },
          drawing: { x: W * 0.72 - s / 2, y: (vh - 80 - s) / 2 + 18, s },
          drawingLeft: { x: W * 0.29 - s / 2, y: (vh - 80 - s) / 2 + 18, s },
          drawingBig: { x: W * 0.69 - big / 2, y: (vh - big) / 2 - 8, s: big },
          map: { x: W * 0.36, y: vh * 0.11, w: W * 0.61, h: vh * 0.7 },
          price: { x: W * 0.09, y: vh * 0.52, w: W * 0.82, h: vh * 0.32 },
          invite: { x: W * 0.11, y: vh * 0.5, w: W * 0.78, h: vh * 0.27 },
          nine: { x: W * 0.58, y: vh * 0.17, w: W * 0.34, h: vh * 0.6 },
        };

    const scale = mobile ? 0.5 : 0.55 * clamp(W / 1440, 0.75, 1.25);
    heroRake = mobile
      ? { x: W * 0.46, y: vh * 0.66, angle: 0.34, scale, tooth: 59.75 * scale }
      : { x: W * 0.752, y: vh * 0.788, angle: 0.19, scale, tooth: 59.75 * scale };

    F = await buildFormations({ W, H: vh, N, half, boxes, keep, spans, mobile, heroRake });
    offsets = new Float32Array(N * 2);
    buffer = new Float32Array(N * STRIDE);
    for (const name of ["neblina", "ladera", "cosecha"]) {
      notes[name] = { from: notes[name]?.to ?? 0, to: notes[name]?.to ?? 0, m: 1, forced: null, data: new Float32Array(F[name].shapes[notes[name]?.to ?? 0].data) };
    }
    const rng = seeded(41);
    noise = Float32Array.from({ length: N * 3 }, () => rng() * 2 - 1);
    // who leaves first: from the rake, from the middle, in waves, at random
    const order = [
      (x, y) => 1 - x / W, (x, y) => Math.hypot(x - W * 0.5, y - H * 0.5) / W, (x, y, a) => (Math.atan2(y - H / 2, x - W * 0.7) + 3.15) / 6.3,
      (x) => x / W, (x, y) => y / H, (x, y) => Math.hypot(x - W * 0.72, y - H * 0.45) / W,
    ];
    delays = names.map((name, i) => {
      const data = F[name].data, fn = order[i % order.length], d = new Float32Array(N);
      for (let j = 0; j < N; j++) d[j] = clamp(fn(data[j * STRIDE], data[j * STRIDE + 1]) * 0.75 + (noise[j * 3] * 0.5 + 0.5) * 0.25);
      return d;
    });
    if (!rake.live) Object.assign(rake, { x: heroRake.x, y: heroRake.y, tx: heroRake.x, ty: heroRake.y, angle: heroRake.angle });
    paintKey = "";
    dirty = true;
    building = false;
  }

  /* ------------------------------------------------------------ what each chapter does while you are in it */
  const ROAST = [HEX("#98a063"), HEX("#c9ad5c"), HEX("#a5642c"), HEX("#54290f")];
  const live = {};
  function alive(name, hold, time, dt) {
    const still = reduced.matches;
    if (notes[name]) {
      const n = notes[name], set = F[name].shapes;
      const want = n.forced ?? Math.min(2, Math.floor(hold * 3.05));
      if (want !== n.to) { n.from = n.to; n.to = want; n.m = 0; n.start = new Float32Array(n.data); press(name, want); }
      if (n.m < 1) {
        n.m = still ? 1 : Math.min(1, n.m + dt / 1.0);
        const goal = set[n.to].data;
        for (let i = 0; i < N; i++) {
          const k = ease(clamp((n.m - (noise[i * 3] * 0.5 + 0.5) * 0.3) / 0.7)), o = i * STRIDE, arc = Math.sin(k * Math.PI);
          for (let j = 0; j < STRIDE; j++) n.data[o + j] = n.start[o + j] + (goal[o + j] - n.start[o + j]) * k;
          n.data[o + 2] += arc * 46 * Math.abs(noise[i * 3 + 1]);
          n.data[o] += arc * 26 * noise[i * 3 + 2];
          n.data[o + 3] += arc * 3 * noise[i * 3];
          n.data[o + 5] = goal[o + 5];
        }
        dirty = true;
      }
      return n.data;
    }
    const base = F[name].data;
    if (name !== "tueste" && name !== "envios" && name !== "sabados") return base;
    const out = (live[name] ??= new Float32Array(N * STRIDE));
    if (out.length !== base.length) return (live[name] = new Float32Array(base), live[name]);
    out.set(base);
    if (name === "tueste") {
      const { cx, cy, R } = F.tueste.drum;
      const stage = clamp(hold * 1.42) * 3, a = Math.min(2, Math.floor(stage)), k = smooth(clamp(stage - a));
      const c = [0, 1, 2].map((j) => ROAST[a][j] + (ROAST[a + 1][j] - ROAST[a][j]) * k);
      const crack = clamp((hold - 0.9) / 0.08);
      const spin = still ? 0 : time;
      for (let i = 0; i < N; i++) {
        const o = i * STRIDE, dx = base[o] - cx, dy = base[o + 1] - cy, r = Math.hypot(dx, dy);
        if (r > R) continue;
        const turn = spin * (0.16 + 0.2 * (1 - r / R)) + hold * 3.4;
        const s = Math.sin(turn), co = Math.cos(turn);
        out[o] = cx + dx * co - dy * s;
        out[o + 1] = cy + dx * s + dy * co;
        out[o + 3] = base[o + 3] + turn * 1.7;
        const lit = base[o + 9] / 0.6;                       // keep the light and shade of the heap
        const tone = 0.86 + 0.28 * (noise[i * 3 + 1] * 0.5 + 0.5);
        out[o + 8] = c[0] * tone * lit; out[o + 9] = c[1] * tone * lit; out[o + 10] = c[2] * tone * lit;
        out[o + 6] = 0.2 + 0.6 * clamp(stage / 3);
        if (noise[i * 3 + 2] > 0.55 && crack > 0 && crack < 1) out[o + 2] += Math.sin(crack * Math.PI) * 90 * (noise[i * 3 + 2] - 0.55);
      }
      if (hold > 0.9 && !live.cracked) { live.cracked = true; sound.crack(); }
      if (hold < 0.85) live.cracked = false;
      roast(Math.round(stage));
    } else if (name === "envios") {
      if (!still) {
        const [hx, hy] = F.envios.home, front = (time * 260) % (W * 1.1);
        for (let i = 0; i < N; i++) {
          const o = i * STRIDE, d = Math.hypot(base[o] - hx, base[o + 1] - hy) - front;
          if (d > -70 && d < 70) { const w = Math.cos(d / 70 * Math.PI / 2); out[o + 2] += w * w * 15; out[o + 8] *= 1 + w * 0.12; out[o + 9] *= 1 + w * 0.12; }
        }
      }
    } else {                                                  // the sweep that uncovers the invitation
      const { band } = F.sabados, k = still ? 1 : smooth(clamp((hold - 0.04) / 0.62));
      const front = -60 + (W + 200) * k, mid = band.y + band.h / 2, reach = band.h / 2 + half * 3;
      for (let i = 0; i < N; i++) {
        const o = i * STRIDE, x = base[o], y = base[o + 1], dy = y - mid;
        if (Math.abs(dy) > reach || x > front) continue;
        const gone = clamp((front - x) / 90);
        const edge = (dy < 0 ? -1 : 1) * (reach + Math.abs(noise[i * 3]) * half * 7);
        out[o + 1] = y + (mid + edge - y) * ease(gone);
        out[o] = x + (1 - gone) * half * 5;
        out[o + 2] += (Math.sin(gone * Math.PI) * 26 + 6 * Math.abs(noise[i * 3 + 1])) * gone;
        out[o + 3] += gone * 2 * noise[i * 3 + 2];
      }
      sweep = k > 0.001 && k < 0.999 ? { x: front, y: mid, angle: 0 } : null;
    }
    return out;
  }

  const chaffData = new Float32Array(260 * STRIDE);
  const chaffRng = seeded(61);
  const flakes = Array.from({ length: 260 }, () => ({ a: chaffRng() * 6.283, far: 0.35 + chaffRng() * chaffRng() * 1.5, size: 3 + chaffRng() * chaffRng() * 11, spin: (chaffRng() - 0.5) * 9, v: 20 + Math.floor(chaffRng() * 4), z: chaffRng() }));
  function closeUp(hold, time, out) {
    const dive = ease(clamp((hold - 0.7) / 0.18)), crack = ease(clamp((hold - 0.9) / 0.07));
    if (dive <= 0 || out >= 0.4) return {};
    const { cx, cy } = F.tueste.drum, gone = clamp(out * 2.6);
    const tx = mobile ? W * 0.5 : W * 0.67, ty = mobile ? H * 0.3 : H * 0.47;
    const full = mobile ? W * 0.5 : Math.min(W * 0.31, H * 0.52);
    const bean = {
      x: cx + (tx - cx) * dive, y: cy + (ty - cy) * dive,
      half: (half * 3 + (full - half * 3) * dive) * (1 - gone * 0.6),
      rot: -0.62 + dive * 0.3 + (reduced.matches ? 0 : Math.sin(time * 0.6) * 0.025),
      color: HEX("#63300f"), gloss: 0.7, crack, alpha: clamp(dive * 5) * (1 - gone),
    };
    let n = 0;
    if (crack > 0) for (const f of flakes) {
      const reach = full * f.far * crack, c = HEX("#e2c48c");
      chaffData.set([bean.x + Math.cos(f.a) * reach * 1.15, bean.y + Math.sin(f.a) * reach * 0.8 + crack * crack * 26, f.z * 90 * Math.sin(crack * 2.4), f.a + f.spin * crack, f.size, f.v, 0.1, bean.alpha, c[0], c[1], c[2]], n++ * STRIDE);
    }
    return { close: bean, chaff: { data: chaffData, count: n }, dive, crack };
  }

  let sweep = null, roasted = -1;
  function roast(step) {
    if (step === roasted) return;
    roasted = step;
    $$(".roast li").forEach((li, i) => (i === step ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
  }
  function press(name, index) {
    $$(`#${name} .notes button`).forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
  }
  $$(".notes button").forEach((button) => button.addEventListener("click", () => {
    const name = button.closest(".ch").dataset.ch;
    notes[name].forced = Number(button.dataset.note);
    press(name, notes[name].forced);
    sound.rustle(1);
    dirty = true;
  }));

  /* ------------------------------------------------------------ navigation heaps */
  const piles = $$(".heaps .pile"), links = $$(".heaps a");
  const hudData = new Float32Array(9 * 40 * STRIDE);
  const hudRng = seeded(5);
  const ring = (n, rx, ry) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.283) * rx, Math.sin((i / n) * 6.283) * ry]);
  const mound = (n, rx, ry, ox = 0, oy = 0) => Array.from({ length: n }, (_, i) => [ox + Math.cos(i * 2.4) * Math.sqrt((i + 0.5) / n) * rx, oy + Math.sin(i * 2.4) * Math.sqrt((i + 0.5) / n) * ry]);
  const bar = (x, n, h) => Array.from({ length: n }, (_, i) => [x, -h + (2 * h * i) / (n - 1)]);
  // secado: three rows · tueste: the drum · neblina: cacao · ladera: honey drop · cosecha: cherries
  // envíos: the country · cada mes: three heaps · sábados: a door · pedido: a nine
  const ICONS = [
    { pts: [...bar(-13, 5, 12), ...bar(0, 5, 12), ...bar(13, 5, 12)], color: (j) => ["#e6cf96", "#c98a2c", "#8a242a"][Math.floor(j / 5)], kind: (j) => [20, 20, 24][Math.floor(j / 5)] },
    { pts: [...ring(13, 17, 13), ...mound(5, 7, 5)], color: () => "#a5642c" },
    { pts: [...ring(10, 10, 14), ...bar(0, 4, 9)], color: () => "#8a5630" },
    { pts: [[0, -15], [-3, -9], [3, -8], ...mound(11, 10, 8, 0, 4)], color: () => "#c98a2c" },
    { pts: [...mound(6, 6, 5, -9, 5), ...mound(6, 6, 5, 9, 5), ...mound(6, 6, 5, 0, -7)], color: () => "#8a242a", kind: () => 24 },
    { pts: [[-18, -10], [-12, -7], [-9, 0], [-2, -2], [3, 3], [9, 6], [16, 5], [19, -1], [-4, -8], [2, -5], [6, -1], [-14, -12]], color: () => "#e6cf96", kind: () => 20 },
    { pts: [...mound(5, 5, 4, -14, 4), ...mound(5, 5, 4, 0, 4), ...mound(5, 5, 4, 14, 4)], color: () => "#593019" },
    { pts: [...bar(-13, 4, 11), ...bar(13, 4, 11), [-6, -11], [1, -12], [7, -11]], color: () => "#6a3a1f" },
    { pts: [...ring(9, 9, 7).map(([x, y]) => [x, y - 6]), [9, 0], [8, 6], [4, 11], [-3, 13]], color: () => "#4a2714" },
  ];
  const hudSeed = Array.from({ length: 40 }, () => ({ rot: hudRng() * 6.28, v: Math.floor(hudRng() * 16), tone: 0.88 + hudRng() * 0.3 }));
  let pileRects = [];
  const measurePiles = () => (pileRects = piles.map((p) => p.getBoundingClientRect()));
  function hud(state, hold) {
    let n = 0;
    const size = mobile ? 2.9 : 5.1;
    piles.forEach((_, i) => {
      const chapter = i + 1, r = pileRects[i];
      const fill = state > chapter ? 1 : state === chapter ? 0.3 + hold * 0.7 : 0;
      const current = state === chapter;
      const icon = ICONS[i], k = (current ? 1.24 : 1.08) * (mobile ? 0.6 : 1);
      icon.pts.forEach(([dx, dy], j) => {
        const seed = hudSeed[(i * 7 + j) % 40], done = state > chapter || j / icon.pts.length < fill;
        const c = HEX(icon.color(j)), dim = current && !done ? 0.66 : 1;
        hudData.set([r.left + r.width / 2 + dx * k, r.top + r.height / 2 + 3 + dy * k, current && done ? 3 : 0, seed.rot, size * (current ? 1.05 : 0.92), icon.kind?.(j) ?? seed.v, 0.45, 1, c[0] * seed.tone * dim, c[1] * seed.tone * dim, c[2] * seed.tone * dim], n * STRIDE);
        n++;
      });
      links[i].toggleAttribute("aria-current", current);
      if (current) links[i].setAttribute("aria-current", "true");
    });
    return { data: hudData, count: n };
  }

  /* ------------------------------------------------------------ the rake */
  let overUI = false;
  const interactive = "a, button, .order, .side, nav";
  function aim(x, y) {
    if (!rake.live) { rake.live = true; rake.x = x; rake.y = y; }
    rake.tx = x; rake.ty = y;
    rake.seen = performance.now();
    dirty = true;
  }
  addEventListener("pointermove", (e) => {
    overUI = !!e.target.closest?.(interactive);
    if (reduced.matches) return;
    if (e.pointerType === "mouse" || e.pressure > 0) aim(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener("touchmove", (e) => { if (!reduced.matches) aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  addEventListener("touchend", () => (rake.live = false), { passive: true });
  if (finePointer.matches && !reduced.matches) $(".rake-hint").hidden = false;

  function rakeThrough(data, dt) {
    const dx = rake.tx - rake.x, dy = rake.ty - rake.y, dist = Math.hypot(dx, dy);
    if (dist < 0.6) return;
    const step = Math.min(1, dt * 14);
    rake.x += dx * step; rake.y += dy * step;
    if (dist > 2) {                              // the handle trails behind the head
      const want = Math.atan2(-dy, -dx);
      let turn = want - rake.angle;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      rake.angle += turn * Math.min(1, dt * 7);
    }
    const cos = Math.cos(rake.angle), sin = Math.sin(rake.angle);
    const scale = mobile ? 0.2 : 0.26, reach = 262 * scale, tooth = 59.75 * scale;
    let touched = 0;
    for (let i = 0; i < N; i++) {
      const o = i * STRIDE;
      const x = data[o] + offsets[i * 2] - rake.x, y = data[o + 1] + offsets[i * 2 + 1] - rake.y;
      const u = x * cos + y * sin, v = -x * sin + y * cos;
      if (Math.abs(v) > reach || u < -16 || u > 12) continue;
      const lane = (Math.round(v / tooth - 0.5) + 0.5) * tooth + noise[i * 3 + 1] * tooth * 0.2;
      let nu = u, nv = v + (lane - v) * 0.8;
      if (u < 6 && noise[i * 3 + 2] > -0.35) nu = -14 - Math.abs(noise[i * 3]) * 14;   // carried ahead
      offsets[i * 2] += (nu - u) * cos - (nv - v) * sin;
      offsets[i * 2 + 1] += (nu - u) * sin + (nv - v) * cos;
      touched++;
    }
    if (touched > 4) sound.rustle(Math.min(1, touched / 40));
  }

  /* ------------------------------------------------------------ the frame */
  let dirty = true, last = performance.now(), lastAmbient = 0, prepared = false;
  const copies = sections.map((s) => $$(".copy", s));
  const crackWord = $(".crackword");
  function frame(stamp) {
    requestAnimationFrame(frame);
    if (building) return;
    const dt = Math.min(0.05, (stamp - last) / 1000 || 0.016);
    last = stamp;
    const still = reduced.matches, time = stamp / 1000;
    const where = readJourney();
    const goal = still ? where.state + (where.t > 0.5 ? 1 : 0) : where.state + where.t;
    if (now === null || Math.abs(goal - now) > 1.4 || still) now = goal;
    else now += (goal - now) * Math.min(1, dt * 10);
    const moving = Math.abs(goal - now) > 0.0004;
    if (!moving) now = goal;
    const ambient = !still && stamp - lastAmbient > 32;       // the leaves move at 30 fps
    if (!dirty && !moving && !ambient && Math.abs(rake.tx - rake.x) < 0.6) return;
    // the hand-rake is only there while the hand moves
    const wanted = rake.live && !overUI && !still && stamp - rake.seen < 900 ? 1 : 0;
    rake.shown += (wanted - rake.shown) * Math.min(1, dt * (wanted ? 14 : 5));
    if (ambient) lastAmbient = stamp;
    dirty = false;

    const state = Math.min(names.length - 1, Math.floor(now + 1e-4)), t = clamp(now - state);
    const next = Math.min(names.length - 1, state + 1);
    const hold = state === where.state ? where.hold : state < where.state ? 1 : 0;
    if (state !== lastChapter) {
      offsets.fill(0);
      for (const n of Object.keys(notes)) if (names[state] !== n) notes[n].forced = null;
      lastChapter = state;
    }
    sweep = null;
    const A = alive(names[state], hold, time, dt);
    const saved = sweep;
    if (t > 0.001) {
      const B = alive(names[next], 0, time, dt), d = delays[state], lift = mobile ? 90 : 170;
      for (let i = 0; i < N; i++) {
        const o = i * STRIDE, k = ease(clamp((t - d[i] * 0.42) / 0.58));
        if (k <= 0) { for (let j = 0; j < STRIDE; j++) buffer[o + j] = A[o + j]; continue; }
        const arc = Math.sin(k * Math.PI);
        buffer[o] = A[o] + (B[o] - A[o]) * k + arc * noise[i * 3 + 1] * lift * 0.5;
        buffer[o + 1] = A[o + 1] + (B[o + 1] - A[o + 1]) * k + arc * noise[i * 3 + 2] * lift * 0.4;
        buffer[o + 2] = A[o + 2] + (B[o + 2] - A[o + 2]) * k + arc * lift * (0.25 + 0.75 * Math.abs(noise[i * 3]));
        buffer[o + 3] = A[o + 3] + (B[o + 3] - A[o + 3]) * k + arc * noise[i * 3] * 5;
        buffer[o + 4] = A[o + 4] + (B[o + 4] - A[o + 4]) * k;
        buffer[o + 5] = k < 0.5 ? A[o + 5] : B[o + 5];
        for (let j = 6; j < STRIDE; j++) buffer[o + j] = A[o + j] + (B[o + j] - A[o + j]) * k;
      }
    } else buffer.set(A);
    sweep = saved;

    rakeThrough(buffer, dt);
    const keepOffsets = 1 - clamp(t * 3);
    if (keepOffsets > 0) for (let i = 0; i < N; i++) { buffer[i * STRIDE] += offsets[i * 2] * keepOffsets; buffer[i * STRIDE + 1] += offsets[i * 2 + 1] * keepOffsets; }

    // the floor changes colour with the chapter, and its paint is swapped at the middle of the cut
    const from = PAGE[names[state]], to = PAGE[names[next]], mix = smooth(t);
    const tint = HEX(from.tint).map((c, i) => c + (HEX(to.tint)[i] - c) * mix);
    const on = t < 0.5 ? names[state] : names[next];
    const paint = notes[on] ? F[on].shapes[notes[on].to].paint : F[on].paint;
    const key = `${on}:${notes[on]?.to ?? 0}`;
    const vh = sections[0].firstElementChild.clientHeight;
    if (paint && key !== paintKey) { renderer.setPaint(paint, [0, 0, W, vh]); paintKey = key; }
    const noteFade = notes[on] && notes[on].m < 1 ? clamp(Math.abs(notes[on].m - 0.5) * 2) : 1;
    document.body.dataset.tone = PAGE[on].tone;
    document.body.classList.toggle("tally", mobile && state === names.length - 1 && scrollY - sections[state].offsetTop > 24);

    // the last chapter is a page you keep scrolling, so its floor goes with it
    const past = state === names.length - 1 ? Math.max(0, scrollY - sections[state].offsetTop) : 0;
    const zoom = still ? 1 : 1 - (mobile ? 0.06 : 0.11) * Math.sin(Math.PI * t);
    const cam = [W / 2, H / 2 + past, zoom];

    const things = [];
    const heroOut = state === 0 ? clamp(1 - t * 2.6) : 0;
    if (saved && state === names.indexOf("sabados")) things.push({ name: "rake", x: saved.x + 26, y: saved.y, scale: clamp((boxes.invite.h * 0.78) / 500, 0.3, 0.75), angle: 0.06, alpha: 1 - clamp(t * 3) });
    else if (heroOut > 0) things.push({ name: "rake", x: heroRake.x, y: heroRake.y, scale: heroRake.scale, angle: heroRake.angle, alpha: heroOut });
    if (finePointer.matches && rake.shown > 0.02) things.push({ name: "rake", x: rake.x, y: rake.y, scale: 0.26, angle: rake.angle, alpha: rake.shown });

    // the drum's paddles belong to the roast only, and turn with it
    const drumOn = state === names.indexOf("tueste") ? clamp(1 - t * 3) : next === names.indexOf("tueste") ? clamp(t * 3 - 2) : 0;
    const paddles = [];
    if (drumOn > 0) {
      const { cx, cy, R } = F.tueste.drum;
      paddles.push({ name: "drum", x: cx, y: cy, w: R * 1400 / 606, h: R * 1400 / 606, angle: 0, pivot: [0.5, 0.5], lift: 0, alpha: drumOn });
      for (let i = 0; i < 3; i++) paddles.push({ name: "paddle", x: cx, y: cy, w: R * 1.0, h: R * 0.13, angle: i * 2.094 + (still ? 0.5 : time * 0.5) + hold * 3.4, pivot: [0.04, 0.5], lift: 16, alpha: drumOn * (1 - (state === names.indexOf("tueste") ? clamp((hold - 0.7) * 8) : 0)) });
    }

    const roasting = names.indexOf("tueste");
    if (state >= roasting - 1 && state <= roasting && !prepared) { prepared = true; (window.requestIdleCallback ?? setTimeout)(() => renderer.prepareClose()); }
    const near = state === roasting ? closeUp(hold, time, t) : {};
    crackWord.style.opacity = near.crack ? near.crack * clamp(1 - t * 5) : 0;

    renderer.draw({
      data: buffer, count: N, cam, tint,
      paintAlpha: paint ? Math.min(noteFade, Math.abs(1 - 2 * t)) : 0,
      floor: [from.floor, to.floor, mix], close: near.close, chaff: near.chaff,
      things: paddles.concat(things.map((r) => ({ name: r.name, x: r.x, y: r.y + past, w: 1600 * r.scale, h: 560 * r.scale, angle: r.angle, pivot: [108 / 1600, 0.5], lift: 30 * r.scale / 0.72, alpha: r.alpha }))),
      hud: mobile && past > 24 ? null : hud(state, hold), time: still ? 0 : time, dapple: PAGE[on].tone === "dark" ? 0.3 : 0.4,
    });

    // text leaves as the cast leaves, and the next arrives once it has landed
    copies.forEach((list, i) => {
      const o = still ? 1 : i === where.state ? clamp(1 - where.t * 12) : i === where.state + 1 ? clamp((where.t - 0.86) * 8) : i < where.state ? 0 : 1;
      for (const el of list) if (el.__o !== o) { el.style.opacity = o; el.__o = o; }
    });
    if (!window.__ready) window.__ready = true;
  }

  // the browser only scrolls far enough to show the control; take the reader to its chapter
  addEventListener("focusin", (e) => {
    const section = e.target.closest?.(".ch");
    if (!section || !e.target.matches(":focus-visible")) return;
    if (sections[readJourney().state] !== section) scrollTo({ top: section.offsetTop, behavior: "instant" });
    dirty = true;
  });

  await layout();
  measurePiles();
  let lastW = W, lastH = H, timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (building) return;
      measurePiles();
      if (canvas.clientWidth !== lastW || Math.abs(canvas.clientHeight - lastH) > 90) {
        for (const list of copies) for (const el of list) { el.style.opacity = ""; el.__o = undefined; }
        await layout(); measurePiles(); lastW = W; lastH = H; lastChapter = -1;
      }
      dirty = true;
    }, 180);
  });
  addEventListener("scroll", () => (dirty = true), { passive: true });
  reduced.addEventListener("change", () => (dirty = true));
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); document.body.classList.remove("gl"); });
  canvas.addEventListener("webglcontextrestored", () => { renderer.rebuild(); paintKey = ""; document.body.classList.add("gl"); dirty = true; });
  requestAnimationFrame(frame);
}

start().catch((error) => {
  console.warn("patio sin canvas:", error.message);
  document.body.classList.remove("gl");
});
