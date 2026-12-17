// El recorrido: una sola capa de 9 tiras que se re-forma entre actos (solo escritorio, sin reduced-motion).
import { SHOWS, COLORS, DAYS } from "./data.js";
import { getSponsor, showMentions, showAmount, sponsorStatus } from "./ui.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const $ = (s) => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const RAD = Math.PI / 180;
const th = (h) => (h - 12) * 15;

function boxIn(el, root) {
  let x = 0, y = 0, n = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent;
    if (!n || n === document.body) break;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

const showById = (i) => SHOWS[i];
const selColor = (c) => COLORS[c] || "#E5007D";
const CHIP = { rosa: ["#C2006A", "#ffffff"], cobalto: ["#2146C9", "#ffffff"] };
const chipBg = (c) => (CHIP[c] ? CHIP[c][0] : selColor(c));
const chipFg = (c) => (CHIP[c] ? CHIP[c][1] : "#12182E");

function frontHTML(i) {
  const s = SHOWS[i], sp = getSponsor(i);
  const sponsorName = sp ? sp.name : "espacio libre";
  const spCls = sp ? "" : " none";
  return `<span class="hr" style="--c:${chipBg(s.color)};--t:${chipFg(s.color)}">${s.hr}</span>
    <span class="mid"><b>${s.title}</b><span class="loc">${s.loc}</span></span>
    <span class="sp${spCls}"><small>${sp ? "patrocina" : "sin patrocinio"}</small><i>${sponsorName}</i></span>`;
}

function backHTML(i) {
  const s = SHOWS[i], sp = getSponsor(i);
  if (!sp) {
    return `<span class="bk-main"><b>Espacio libre</b><small>${s.title} · ${s.hr}–${s.endHr}</small></span>
      <span class="bk-num"><b>—</b><small>menciones</small></span>
      <span class="bk-amt"><b>$0</b><small class="canje">sin patrocinio</small></span>`;
  }
  const m = showMentions(i), a = showAmount(i), st = sponsorStatus(i);
  const stClass = st === "por pagar" ? "porpagar" : st === "canje" ? "canje" : st === "acuerdo demo" ? "demo" : "";
  return `<span class="bk-main"><b>${sp.name}</b><small>${s.title} · ${s.hr}${sp.custom ? " · cambio demo" : ""}</small></span>
    <span class="bk-num"><b>${m}</b><small>menciones/mes</small></span>
    <span class="bk-amt"><b>$${Math.round(a).toLocaleString("es-MX")}</b><small class="${stClass}">${st}</small></span>`;
}

export function initJourney() {
  const doc = document.documentElement;
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mqNarrow = matchMedia("(max-width: 1099px)");
  const cast = $("#cast");
  let active = false, strips = [], sections = [], geo = {}, lastY = -1, raf = 0, built = false;

  function buildCast() {
    if (built) return;
    built = true;
    SHOWS.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.className = "strip";
      b.dataset.show = i;
      b.innerHTML = `<span class="face front">${frontHTML(i)}</span><span class="face back">${backHTML(i)}</span>`;
      b.addEventListener("click", () => {
        if (b.classList.contains("ray-on") && window.__wheelAPI) window.__wheelAPI.selectShow(i);
      });
      cast.appendChild(b);
      strips.push(b);
    });
  }

  window.__cast = {
    refreshBacks() {
      if (!built) return;
      strips.forEach((b, i) => { b.querySelector(".back").innerHTML = backHTML(i); b.querySelector(".front").innerHTML = frontHTML(i); });
      lastY = -1; requestFrame();
    },
    refresh() { lastY = -1; requestFrame(); },
  };

  function toggleFlip(i, flip) { strips[i].classList.toggle("flip", !!flip); }

  /* ---------- geometría medida ---------- */
  function measure() {
    sections = $$(".act").map((el) => {
      const r = el.getBoundingClientRect();
      return { el, pin: el.querySelector(".pin"), top: r.top + window.scrollY, h: el.offsetHeight, len: +el.dataset.len || 1.9 };
    });
    const W = window.innerWidth, H = window.innerHeight;
    const heroPin = sections[0].pin;
    const slot = boxIn($("#slotHero"), heroPin);
    const relojPin = sections[2].pin;
    const wheelW = Math.min(W * 0.41, 600);
    const wheel = { cx: W * 0.705, cy: H * 0.62, R: wheelW / 2, w: wheelW };
    const rcPin = sections[3].pin;
    const rrows = $$("#receiptRows .rrow").map((r) => boxIn(r, rcPin));
    const guiPin = sections[4].pin;
    const stackEl = $(".stack");
    const stack = boxIn(stackEl, guiPin);
    const bitPin = sections[5].pin;
    const bitSheet = boxIn($(".bit-sheet-wrap"), bitPin);
    const airePin = sections[6].pin;
    const tower = boxIn($(".aire-tower"), airePin);
    const copyEl = $(".aire-copy");
    const aireCopy = boxIn(copyEl, airePin);
    geo = { W, H, slot, wheel, rrows, stack, bitSheet, tower, aireCopy };
  }

  /* ---------- formaciones ---------- */
  const T = (o) => ({ rot: 0, ry: 0, s: 1, z: 20, o: 1, flip: false, lift: 0, spin: 0, ...o });

  function fHero() {
    const { slot, H } = geo;
    const cx = slot.x + slot.w / 2, cy = slot.y + slot.h / 2;
    return SHOWS.map((s, k) => {
      if (k === 0) return T({ x: cx, y: cy, rot: -2.4, z: 34, s: 1 });
      // las demás tiras esperan fuera de cuadro (abajo) y entran volando en la transición al acto 1
      return T({ x: cx - 40 + k * 22, y: H + 96 + k * 7, rot: -6 + k * 1.6, z: 20 + k, s: 0.94 });
    });
  }

  function fPain() {
    const { W, H } = geo;
    const lay = [
      [0.03, 0.62, 78, 0.6, 0], [0.975, 0.64, -76, 0.6, 0],
      [0.10, 0.885, 9, 0.86, 0], [0.36, 0.90, -7, 0.84, 1], [0.63, 0.885, 13, 0.86, 0],
      [0.875, 0.90, -16, 0.84, 0], [0.20, 0.975, -4, 0.8, 0], [0.50, 0.985, 6, 0.8, 1], [0.80, 0.972, -9, 0.8, 0],
    ];
    return lay.map(([fx, fy, rot, s, back], k) => T({ x: W * fx, y: H * fy, rot, s, ry: back ? 180 : 0, z: 14 + k }));
  }

  function fReloj() {
    const { wheel, W, H } = geo;
    const st = window.__wheelAPI ? window.__wheelAPI.getState() : { day: 0, sel: 0 };
    const factor = { 16: 1.04, 18: 1.0, 19: 1.03, 21: 0.9, 11: 1.08, 12: 1.08, 9: 1.26 };
    const S = 0.78;
    let parked = 0;
    return SHOWS.map((s) => {
      const on = s.days.includes(st.day);
      if (!on) {
        // tiras guardadas: pila ordenada al pie, bajo la rueda
        const p = parked++;
        return T({ x: W * 0.40 + p * 26, y: H * 0.76 + p * 44, rot: -7 + p * 9, s: 0.6, z: 10 + p, o: 0.94 });
      }
      const a = th(s.start + (s.end - s.start) / 2);
      const rm = (factor[s.start] ?? 1.45) * wheel.R;
      const dx = rm * Math.sin(a * RAD), dy = -rm * Math.cos(a * RAD);
      let rot = a - 90;
      while (rot <= -180) rot += 360;
      while (rot > 180) rot -= 360;
      let flip = false;
      if (rot > 90) { rot -= 180; flip = true; }
      if (rot < -90) { rot += 180; flip = true; }
      const sel = s.i === st.sel;
      return T({ x: wheel.cx + dx, y: wheel.cy + dy, rot, s: sel ? S * 1.05 : S, ry: 0, z: sel ? 34 : 24, o: 1, flip });
    });
  }

  function fRecibo() {
    const { rrows } = geo;
    return SHOWS.map((s, k) => {
      const r = rrows[k] || { x: 0, y: 0, w: 320, h: 54 };
      return T({ x: r.x + r.w / 2, y: r.y + r.h / 2, rot: 0, ry: 180, s: r.w / 360, z: 20 + k, o: 1 });
    });
  }

  function fGuiones() {
    const { stack } = geo;
    return SHOWS.map((s, k) => {
      const y = stack.y + 120 + k * Math.min(64, (stack.h - 170) / 9);
      return T({ x: stack.x + stack.w - 4, y, rot: 90, s: 0.68, ry: 0, z: 20 + k, o: 1, flip: true });
    });
  }

  function fBitacora() {
    const { bitSheet } = geo;
    const n = 9;
    const span = Math.max(120, bitSheet.w - 250);
    return SHOWS.map((s, k) => {
      const x = bitSheet.x + 100 + (k * span) / (n - 1);
      const y = bitSheet.y - 10 + (k % 2 ? 5 : 0);
      return T({ x, y, rot: -5 + k * 1.1, s: 0.6, ry: 0, z: 20 + k, o: 1 });
    });
  }

  function aireGeometry() {
    const { H, tower } = geo;
    const k = H / 900;
    const apex = { x: tower.x + tower.w * 0.5, y: tower.y + tower.h * 0.085 };
    const upperR = [560, 680, 800, 930].map((r) => r * k);
    const upperA = [-43, -35, -29, -23];
    const lowerR = [360, 480, 600, 730, 860].map((r) => r * k);
    const lowerA = [40, 32, 27, 22, 18];
    const pts = [];
    for (let j = 0; j < 4; j++) {
      const a = upperA[j] * RAD, R = upperR[j];
      pts.push({ x: apex.x + R * Math.cos(a), y: apex.y + R * Math.sin(a), rot: upperA[j] + 90, R, a: upperA[j] });
    }
    for (let j = 0; j < 5; j++) {
      const a = lowerA[j] * RAD, R = lowerR[j];
      pts.push({ x: apex.x + R * Math.cos(a), y: apex.y + R * Math.sin(a), rot: lowerA[j] - 90, R, a: lowerA[j] });
    }
    return { apex, upperR, upperA, lowerR, lowerA, pts, k };
  }

  function fAire() {
    const { W, H } = geo;
    const lay = [
      [0.417, 0.198, 26, 0.8], [0.535, 0.147, 20, 0.8], [0.656, 0.131, 12, 0.8], [0.778, 0.167, -12, 0.8],
      [0.316, 0.856, -40, 0.76], [0.465, 0.886, -26, 0.76], [0.618, 0.892, -16, 0.76], [0.729, 0.888, -10, 0.76], [0.858, 0.878, -7, 0.76],
    ];
    return SHOWS.map((s, k) => {
      const [fx, fy, rot, sc] = lay[k];
      return T({ x: W * fx, y: H * fy, rot, s: sc, ry: 0, z: 22 + k, o: 1 });
    });
  }

  function fPlanes() {
    const { W, H } = geo;
    return SHOWS.map((s, k) => T({ x: W * 0.5 + (k - 4) * 14, y: H + 70 + k * 4, rot: (k - 4) * 5, s: 0.62, ry: 0, z: 10 + k, o: 0 }));
  }

  const formations = [fHero, fPain, fReloj, fRecibo, fGuiones, fBitacora, fAire, fPlanes];

  /* ---------- dibujo de arcos de AL AIRE ---------- */
  function drawAireArcs() {
    const host = $("#aireArcs");
    if (!host) return;
    const { W, H, tower } = geo;
    const k = H / 900;
    const apex = { x: tower.x + tower.w * 0.5, y: tower.y + tower.h * 0.085 };
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">`;
    const arc = (R, a0, a1) => {
      const p0 = [apex.x + R * Math.cos(a0 * RAD), apex.y + R * Math.sin(a0 * RAD)];
      const p1 = [apex.x + R * Math.cos(a1 * RAD), apex.y + R * Math.sin(a1 * RAD)];
      return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
    };
    [[300, -66, -12], [440, -62, -10], [580, -56, -10], [720, -48, -10], [860, -40, -10]].forEach(([r, a0, a1], j) => {
      s += `<path d="${arc(r * k, a0, a1)}" fill="none" stroke="${j % 2 ? "#FBF6EA" : "#E5007D"}" stroke-width="${9 - j * 0.7}" stroke-linecap="round" opacity="${0.62 - j * 0.07}"/>`;
    });
    [[300, 14, 64], [430, 12, 58], [560, 12, 52], [690, 12, 44]].forEach(([r, a0, a1], j) => {
      s += `<path d="${arc(r * k, a0, a1)}" fill="none" stroke="${j % 2 ? "#E5007D" : "#FBF6EA"}" stroke-width="${8.5 - j * 0.7}" stroke-linecap="round" opacity="${0.5 - j * 0.07}"/>`;
    });
    s += "</svg>";
    host.innerHTML = s;
  }

  /* ---------- transformaciones ---------- */
  function apply(i, t) {
    const el = strips[i];
    el.style.transform = `translate3d(${t.x.toFixed(2)}px, ${t.y.toFixed(2)}px, 0) rotateY(${t.ry.toFixed(1)}deg) rotateZ(${t.rot.toFixed(2)}deg) scale(${t.s.toFixed(3)})`;
    el.style.zIndex = String(Math.round(t.z));
    el.style.opacity = t.o >= 0.995 ? "1" : t.o.toFixed(3);
    el.style.visibility = t.o <= 0.01 ? "hidden" : "visible";
    toggleFlip(i, t.flip);
  }

  function mix(a, b, t, k) {
    const dRot = ((b.rot - a.rot + 540) % 360) - 180;
    const lift = Math.sin(Math.PI * t) * (a.lift || 0);
    // arco perpendicular al vector de movimiento para que el vuelo no sea en línea recta
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const side = k % 2 ? 1 : -1;
    const curve = Math.sin(Math.PI * t) * side * Math.min(180, len * 0.16);
    return {
      x: lerp(a.x, b.x, t) + (-dy / len) * curve,
      y: lerp(a.y, b.y, t) + lift + (dx / len) * curve,
      rot: a.rot + dRot * t,
      ry: lerp(a.ry, b.ry, t),
      s: lerp(a.s, b.s, t),
      z: lerp(a.z, b.z, t),
      o: lerp(a.o, b.o, t),
      flip: t < 0.5 ? a.flip : b.flip,
    };
  }

  function setBgs(a, b, t) {
    $$("#stageBgs .bg").forEach((el, i) => {
      const o = i === a ? 1 - t : i === b ? t : 0;
      el.style.opacity = o.toFixed(3);
    });
  }

  /* ---------- bucle ---------- */
  function frame() {
    raf = 0;
    if (!active) return;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const n = sections.length;
    // ¿en qué acto estamos?
    let i = 0;
    for (let k = 0; k < n; k++) {
      const s = sections[k];
      if (y >= s.top - 1) i = k;
    }
    const s = sections[i];
    const D = Math.max(0, s.h - vh);
    const end = s.top + D;
    // el acto 7 no tiene morph: al salir su pin, se apaga el cast
    if (i === n - 1) {
      const out = clamp(1 - (y - end) / (vh * 0.45), 0, 1);
      const f = formations[7]();
      f.forEach((t, k) => apply(k, { ...t, o: t.o * out }));
      setBgs(7, 7, 0);
      $$(".pin").forEach((p, k) => { if (k !== 7) p.style.opacity = ""; });
      return;
    }
    const T = Math.min(D * 0.52, vh * 0.62);
    const startM = end - T;
    const p = clamp((y - startM) / T, 0, 1);
    const fa = formations[i]();
    const pin = s.pin;
    // rayos interactivos y selección (solo cuando el acto 2 está en reposo)
    const inReloj = i === 2;
    const wheelAPI = window.__wheelAPI;
    const wst = wheelAPI ? wheelAPI.getState() : null;

    if (p <= 0.001) {
      fa.forEach((t, k) => {
        const el = strips[k];
        let o = t.o, sel = false, ray = false;
        if (inReloj && wst) {
          ray = SHOWS[k].days.includes(wst.day);
          sel = ray && k === wst.sel;
        }
        apply(k, t);
        el.classList.toggle("ray-on", ray && p < 0.02);
        el.classList.toggle("is-sel", sel);
        el.setAttribute("aria-hidden", "true");
      });
      setBgs(i, i, 0);
      $$(".pin").forEach((pp, k) => { pp.style.opacity = k === i ? "1" : k > i ? "" : "0"; });
      if (inReloj) {
        // pequeño asentamiento según avance dentro del hold
        const hold = Math.max(1, D - T);
        const hp = clamp((y - s.top) / hold, 0, 1);
        fa.forEach((t, k) => {
          if (!strips[k].classList.contains("ray-on")) return;
          const a = (wst && SHOWS[k].days.includes(wst.day)) ? th(SHOWS[k].start + (SHOWS[k].end - SHOWS[k].start) / 2) : 0;
          const wig = 2.2 * Math.sin(hp * Math.PI * 2 + k);
          const el = strips[k];
          el.style.transform = `translate3d(${t.x.toFixed(2)}px, ${t.y.toFixed(2)}px, 0) rotateY(0deg) rotateZ(${(t.rot + wig).toFixed(2)}deg) scale(${t.s.toFixed(3)})`;
        });
      }
      return;
    }

    // morph i -> i+1
    strips.forEach((el) => { el.classList.remove("ray-on", "is-sel"); });
    const fb = formations[i + 1]();
    // lifts especiales para el salto a AL AIRE
    if (i + 1 === 6) fa.forEach((t, k) => { t.lift = (k < 4 ? -1 : 1) * (40 + 9 * k); });
    const stag = 0.045;
    for (let k = 0; k < strips.length; k++) {
      const pk = smooth(clamp((p - k * stag) / (1 - 8 * stag), 0, 1));
      apply(k, mix(fa[k], fb[k], pk, k));
    }
    const bgT = smooth(clamp((p - 0.24) / 0.52, 0, 1));
    setBgs(i, i + 1, bgT);
    pin.style.opacity = String(1 - smooth(clamp((p - 0.18) / 0.7, 0, 1)));
    sections[i + 1].pin.style.opacity = "";
    sections[i].pin.style.pointerEvents = p > 0.25 ? "none" : "";
    lastY = y;
  }

  function requestFrame() {
    if (!active || raf) return;
    raf = requestAnimationFrame(frame);
  }

  function onScroll() {
    if (!active) return;
    requestFrame();
  }
  function onResize() {
    if (!active) return;
    measure();
    drawAireArcs();
    lastY = -1;
    requestFrame();
  }
  function onVis() { if (!document.hidden) { lastY = -1; requestFrame(); } }

  function enable() {
    if (active) return;
    buildCast();
    active = true;
    doc.classList.add("journey");
    $$(".act").forEach((el) => el.style.setProperty("--len", el.dataset.len || "1.9"));
    measure();
    drawAireArcs();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    // recalcular cuando cargan fuentes (cambian alturas)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (active) { measure(); drawAireArcs(); frame(); } });
    const ro = new ResizeObserver(() => { if (active) onResize(); });
    ro.observe($("#inicio"));
    measure();
    lastY = -1;
    frame();
  }
  function disable() {
    if (!active) return;
    active = false;
    doc.classList.remove("journey");
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVis);
    strips.forEach((el) => { el.classList.remove("ray-on", "is-sel", "flip"); el.style.cssText = ""; });
    $$(".pin").forEach((p) => { p.style.opacity = ""; p.style.pointerEvents = ""; });
    $$("#stageBgs .bg").forEach((el) => { el.style.opacity = ""; });
    $$(".act").forEach((el) => el.style.removeProperty("--len"));
    raf && cancelAnimationFrame(raf); raf = 0;
  }
  function evaluate() {
    const ok = !mqReduce.matches && !mqNarrow.matches && !document.documentElement.classList.contains("no-journey");
    if (ok) enable(); else disable();
  }
  const soft = (fn) => () => { evaluate(); if (active) { measure(); drawAireArcs(); lastY = -1; requestFrame(); } };
  if (mqReduce.addEventListener) { mqReduce.addEventListener("change", soft()); mqNarrow.addEventListener("change", soft()); }
  else if (mqReduce.addListener) { mqReduce.addListener(soft()); mqNarrow.addListener(soft()); }
  window.addEventListener("load", () => { if (active) { measure(); drawAireArcs(); lastY = -1; frame(); } });
  evaluate();
}
