import * as THREE from "three";

export const R = 3;
export const THICK = 0.44;
const rad = THREE.MathUtils.degToRad;

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise3(x: number, y: number, z: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = THREE.MathUtils.lerp;
  return l(
    l(l(hash(ix, iy, iz), hash(ix + 1, iy, iz), u), l(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), u), v),
    l(l(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), u), l(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), u), v),
    w,
  );
}
export const fbm2 = (x: number, z: number) => noise3(x, 0, z) * 0.55 + noise3(x * 2.1, 3, z * 2.1) * 0.3 + noise3(x * 4.3, 7, z * 4.3) * 0.15;

/** Posiciones a lo largo de un eje, con un anillo extra junto a cada canto para el bisel. */
function axis(size: number, bevel: number, inner: number) {
  const h = size / 2;
  const b = Math.min(bevel, size * 0.3);
  const out = [-h, -h + b * 0.45, -h + b * 1.25];
  for (let i = 1; i < inner; i++) out.push(-h + b * 1.25 + ((size - 2.5 * b) * i) / inner);
  out.push(h - b * 1.25, h - b * 0.45, h);
  return out;
}

/**
 * Bloque tallado: caja biselada e irregular en unidades reales, que `map` curva hasta su sitio.
 * Guarda `aEdge` para que la luz atraviese los cantos.
 */
export function carvedBlock(
  w: number,
  h: number,
  d: number,
  seed: number,
  map?: (p: THREE.Vector3, u: number, v: number) => THREE.Vector3,
  bevel = 0.07,
) {
  const xs = axis(w, bevel, 6), ys = axis(h, bevel, 4), zs = axis(d, bevel, 2);
  const g = new THREE.BoxGeometry(w, h, d, xs.length - 1, ys.length - 1, zs.length - 1);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const edge = new Float32Array(pos.count);
  const p = new THREE.Vector3(), inner = new THREE.Vector3();
  const snap = (c: number, size: number, table: number[]) => table[Math.round((c / size + 0.5) * (table.length - 1))];

  for (let i = 0; i < pos.count; i++) {
    p.set(snap(pos.getX(i), w, xs), snap(pos.getY(i), h, ys), snap(pos.getZ(i), d, zs));
    const dist = [w / 2 - Math.abs(p.x), h / 2 - Math.abs(p.y), d / 2 - Math.abs(p.z)].sort((a, b) => a - b);
    edge[i] = 1 - THREE.MathUtils.smoothstep(dist[1], 0, 0.2);

    const b = Math.min(bevel, w * 0.3, h * 0.3, d * 0.3);
    inner.set(
      THREE.MathUtils.clamp(p.x, -w / 2 + b, w / 2 - b),
      THREE.MathUtils.clamp(p.y, -h / 2 + b, h / 2 - b),
      THREE.MathUtils.clamp(p.z, -d / 2 + b, d / 2 - b),
    );
    const out = p.clone().sub(inner);
    if (out.lengthSq() > 1e-9) p.copy(inner).add(out.normalize().multiplyScalar(b));

    const k = seed * 13.7;
    const amp = Math.min(0.05, h * 0.07);
    p.x += (noise3(p.x * 3 + k, p.y * 3, p.z * 3) - 0.5) * amp;
    p.y += (noise3(p.x * 3, p.y * 3 + k, p.z * 3) - 0.5) * amp;
    p.z += (noise3(p.x * 2.4, p.y * 2.4, p.z * 2.4 + k) - 0.5) * amp * 1.7;

    const q = map ? map(p, p.x / w + 0.5, p.y / h + 0.5) : p;
    pos.setXYZ(i, q.x, q.y, q.z);
  }
  g.setAttribute("aEdge", new THREE.BufferAttribute(edge, 1));
  g.computeVertexNormals();
  return g;
}

export type BlockSpec = { geometry: THREE.BufferGeometry; position: THREE.Vector3; order: number };

const center = (geometry: THREE.BufferGeometry, order: number): BlockSpec => {
  geometry.computeBoundingBox();
  const c = geometry.boundingBox!.getCenter(new THREE.Vector3());
  geometry.translate(-c.x, -c.y, -c.z);
  return { geometry, position: c, order };
};

/** Cúpula en espiral con hueco de puerta (mira a +z) y túnel de entrada. */
export function iglooBlocks(): BlockSpec[] {
  const out: BlockSpec[] = [];
  const step = 12.8, top = 74, door = 0.25, gap = 0.008;
  let order = 0, seed = 1;

  for (let c = 0; c < 6; c++) {
    const mid = rad(Math.min(c * step + step, top));
    const n = Math.max(6, Math.round((2 * Math.PI * R * Math.cos(mid)) / 1.22));
    const span = (Math.PI * 2) / n;
    for (let k = 0; k < n; k++) {
      const frac = k / n;
      const lo = c === 0 ? 0 : Math.min(c * step + frac * step, top);
      const hi = Math.min((c + 1) * step + frac * step, top);
      if (hi - lo < 3) continue;
      let t0 = -Math.PI + k * span + c * 0.21;
      let t1 = t0 + span;
      const wrap = Math.atan2(Math.sin((t0 + t1) / 2), Math.cos((t0 + t1) / 2));
      t0 = wrap - span / 2;
      t1 = wrap + span / 2;
      // recorta o descarta lo que invade la puerta
      const parts: [number, number][] = [];
      if (lo < 27 && t0 < door && t1 > -door) {
        if (-door - t0 > 0.09) parts.push([t0, -door]);
        if (t1 - door > 0.09) parts.push([door, t1]);
      } else parts.push([t0, t1]);

      for (const [a, b] of parts) {
        const phiLo = rad(lo), phiHi = rad(hi);
        const arc = (b - a) * R * Math.cos((phiLo + phiHi) / 2);
        const g = carvedBlock(arc, (phiHi - phiLo) * R, THICK, seed++, (p, u, v) => {
          const theta = THREE.MathUtils.lerp(a + gap, b - gap, u);
          const phi = THREE.MathUtils.lerp(phiLo + 0.003, phiHi - 0.003, v);
          const r = R + p.z;
          return new THREE.Vector3(r * Math.cos(phi) * Math.sin(theta), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(theta));
        });
        out.push(center(g, order++));
      }
    }
  }

  // túnel: dos arcos de dovelas con sus jambas, después de la segunda hilada
  const cy = 0.6, ri = 0.74, depth = 0.6;
  let tunnelOrder = 26;
  for (let ring = 0; ring < 2; ring++) {
    const z = R - 0.02 + ring * (depth + 0.02) + depth / 2;
    for (const side of [-1, 1]) {
      const g = carvedBlock(0.3, cy, depth, seed++, undefined, 0.06);
      g.translate(side * (ri + 0.15), cy / 2, z);
      out.push(center(g, tunnelOrder));
      tunnelOrder += 0.1;
    }
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI;
      const g = carvedBlock(((a1 - a0) * (ri + 0.15)), 0.3, depth, seed++, (p, u) => {
        const a = THREE.MathUtils.lerp(a0 + 0.012, a1 - 0.012, u);
        const r = ri + 0.15 + p.y;
        return new THREE.Vector3(-Math.cos(a) * r, cy + Math.sin(a) * r, z + p.z);
      }, 0.06);
      out.push(center(g, tunnelOrder));
      tunnelOrder += 0.1;
    }
  }
  return out.sort((a, b) => a.order - b.order);
}

/** La clave: un hexágono, la forma de la marca. */
export function keystone() {
  const r = R * Math.cos(rad(74)) + 0.14;
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: THICK * 0.72, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -THICK * 0.36, 0);
  const pos = g.attributes.position;
  const edge = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) edge[i] = THREE.MathUtils.smoothstep(Math.hypot(pos.getX(i), pos.getZ(i)), r * 0.55, r);
  g.setAttribute("aEdge", new THREE.BufferAttribute(edge, 1));
  g.computeVertexNormals();
  return { geometry: g, y: R * Math.sin(rad(74)) + THICK * 0.42, radius: r };
}

/** Terreno de nieve: dunas suaves, plano donde pasan las cosas. */
export function snowField() {
  const g = new THREE.PlaneGeometry(520, 520, 300, 300);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), z = pos.getZ(i);
    // concentra los vértices cerca de la acción
    x = Math.sign(x) * Math.pow(Math.abs(x) / 260, 1.7) * 260;
    z = Math.sign(z) * Math.pow(Math.abs(z) / 260, 1.7) * 260;
    const flat = Math.min(
      THREE.MathUtils.smoothstep(Math.hypot(x, z), 7, 20),
      THREE.MathUtils.smoothstep(Math.hypot((x + 29) * 0.55, z - 2), 7, 16),
    );
    const far = THREE.MathUtils.smoothstep(Math.hypot(x, z), 30, 110);
    const y = (fbm2(x * 0.08 + 4, z * 0.08) - 0.5) * 3.2 * flat + (fbm2(x * 0.025, z * 0.025 + 9) - 0.42) * 9 * far + (fbm2(x * 0.7, z * 0.7) - 0.5) * 0.09;
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Cono volcánico con cráter y barrancas. `stretch` da la silueta alargada del Iztaccíhuatl. */
export function volcano(radius: number, height: number, stretch: number, crater: number, seed: number) {
  const g = new THREE.PlaneGeometry(radius * 2, radius * 2, 190, 190);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const a = Math.atan2(z, x);
    let h = Math.pow(Math.max(0, 1 - r), 1.55);
    const gully = noise3(a * 9 + seed, r * 3, 0) - 0.5 + (noise3(a * 27, r * 8, seed) - 0.5) * 0.5;
    h *= 1 + gully * 0.3 * Math.min(1, r * 3);
    h += (fbm2(x * 0.09 + seed, z * 0.09) - 0.5) * 0.16 * Math.max(0, 1 - r);
    if (crater > 0 && r < crater) h -= (crater - r) * 1.5 - (noise3(a * 5, seed, 1) - 0.5) * 0.02;
    if (crater === 0) h += (noise3(x * 0.07 + seed, 2, 0) - 0.45) * 0.34 * Math.max(0, 1 - r * 1.5);
    pos.setXYZ(i, x * stretch, r >= 1 ? -2 : h * height - 1, z);
  }
  g.computeVertexNormals();
  return g;
}
