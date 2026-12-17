// 2.5D coffee renderer: instanced quads, bean shapes computed in code (height → normal),
// lit by one hard morning sun over a CC0 concrete photograph. Seen from above, like a patio.

export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- atlas: 0-3 bean crease up · 4-7 bean dome up · 8-11 parchment · 12-15 dried cherry */
const CELL = 128, GRID = 4, ROWS = 8;
export const KIND_BASE = [0, 16, 20, 24]; // first variant of: roasted/green, domed, parchment, cherry

function valueNoise(rng) {
  const P = 64, g = Array.from({ length: P * P }, rng);
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
    const at = (i, j) => g[(((j % P) + P) % P) * P + (((i % P) + P) % P)];
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

function buildAtlas() {
  const size = CELL * GRID, tall = CELL * ROWS;
  const shape = new Uint8Array(size * tall * 4); // nx, ny, height, alpha
  const skin = new Uint8Array(size * tall * 4); // shade, chaff, 0, 255
  const rng = seeded(9);
  const noise = valueNoise(rng);
  for (let v = 0; v < GRID * ROWS; v++) {
    const kind = v < 16 ? 0 : v < 20 ? 1 : v < 24 ? 2 : 3; // 0 crease, 1 dome, 2 parchment, 3 cherry
    const ax = kind === 3 ? 0.66 + rng() * 0.08 : 0.76 + rng() * 0.1;
    const by = kind === 3 ? 0.6 + rng() * 0.07 : 0.5 + rng() * 0.14;
    const off = rng() * 40, amp = 0.03 + rng() * 0.07, phase = rng() * 6.28, egg = (rng() - 0.5) * 0.22;
    const chip = kind < 2 && v % 5 === 3 ? 0.14 + rng() * 0.1 : 0, chipAt = rng() * 6.28;   // some are broken
    const height = new Float32Array(CELL * CELL), shade = new Float32Array(CELL * CELL), chaff = new Float32Array(CELL * CELL), alpha = new Float32Array(CELL * CELL);
    for (let j = 0; j < CELL; j++) {
      for (let i = 0; i < CELL; i++) {
        // cell space: -1..1 spans 80% of the cell so mip levels do not bleed
        let x = ((i + 0.5) / CELL * 2 - 1) * 1.18, y = (1 - (j + 0.5) / CELL * 2) * 1.18;
        const bx = x / ax, byy = y / (by * (1 + egg * bx));
        const wob = kind === 3 ? (noise(Math.atan2(y, x) * 5 + off, off) - 0.5) * 0.1 : (noise(Math.atan2(y, x) * 2.5 + off, off) - 0.5) * 0.04;
        const turn = Math.atan2(y, x) - chipAt;
        const bite = chip * Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / 0.7);
        const r = Math.pow(Math.pow(Math.abs(bx), 2.15) + Math.pow(Math.abs(byy), 2.15), 1 / 2.15) + wob + bite;
        const k = j * CELL + i;
        alpha[k] = Math.min(1, Math.max(0, (1 - r) * CELL * 0.22 + 0.5));
        if (r >= 1.02) continue;
        const rr = Math.min(r, 0.999);
        let h = Math.sqrt(1 - rr * rr);
        let sh = 1, ch = 0;
        const fine = noise(x * 17 + off, y * 17 - off) - 0.5, mid = noise(x * 5 - off, y * 5 + off) - 0.5;
        if (kind === 0) {
          h = Math.min(h * 1.45, 1) * 0.36 + h * 0.08;
          const yc = amp * Math.sin(bx * 3.4 + phase) + 0.015;
          const d = y - yc, fade = Math.max(0, 1 - Math.pow(Math.abs(bx) / 0.9, 4));
          const groove = Math.exp(-Math.pow(d / 0.052, 2)) * fade;
          const lip = Math.exp(-Math.pow((Math.abs(d) - 0.11) / 0.06, 2)) * fade;
          h += lip * 0.035 - groove * 0.24;
          ch = Math.exp(-Math.pow((d - 0.004) / 0.024, 2)) * fade * (0.55 + noise(x * 9 + off, 3) * 0.6);
          sh = 1 - groove * 0.45 + lip * 0.06;
        } else if (kind === 1) {
          h = h * 0.46;
          sh = 1 + mid * 0.12;
        } else if (kind === 2) {
          h = h * 0.4;
          const d = y - amp * 0.6 * Math.sin(bx * 2.6 + phase);
          const ridge = Math.exp(-Math.pow(d / 0.03, 2)) * Math.max(0, 1 - bx * bx);
          h += ridge * 0.04;
          sh = 1 + mid * 0.3 + fine * 0.14 - ridge * 0.14;
          ch = Math.max(0, noise(x * 7 + off, y * 11) - 0.66) * 1.6;
        } else {
          const w1 = Math.abs(noise(x * 4.2 + off, y * 4.2) - 0.5), w2 = Math.abs(noise(x * 9, y * 9 + off) - 0.5);
          const fold = Math.max(0, 1 - w1 * 7) + 0.6 * Math.max(0, 1 - w2 * 8);
          h = h * 0.6 - fold * 0.075 * Math.min(1, h * 2);
          sh = 1 - fold * 0.22 + mid * 0.24;
          const stem = Math.exp(-((x + ax * 0.55) ** 2 + (y - 0.06) ** 2) / 0.006);
          ch = stem * 0.9; h += stem * 0.05;
        }
        h += fine * (kind === 3 ? 0.016 : 0.01);
        height[k] = Math.max(0, h);
        shade[k] = sh * (1 + fine * 0.16 + mid * 0.1);
        chaff[k] = Math.min(1, ch);
      }
    }
    const ox = (v % GRID) * CELL, oy = Math.floor(v / GRID) * CELL, texel = (2 * 1.18) / CELL;
    for (let j = 0; j < CELL; j++) {
      for (let i = 0; i < CELL; i++) {
        const k = j * CELL + i;
        const hl = height[j * CELL + Math.max(0, i - 1)], hr = height[j * CELL + Math.min(CELL - 1, i + 1)];
        const hu = height[Math.max(0, j - 1) * CELL + i], hd = height[Math.min(CELL - 1, j + 1) * CELL + i];
        let nx = -(hr - hl) / (2 * texel), ny = -(hu - hd) / (2 * texel), nz = 1;
        const len = Math.hypot(nx, ny, nz);
        const p = ((oy + j) * size + ox + i) * 4;
        shape[p] = Math.round((nx / len * 0.5 + 0.5) * 255);
        shape[p + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
        shape[p + 2] = Math.round(Math.min(1, height[k]) * 255);
        shape[p + 3] = Math.round(alpha[k] * 255);
        skin[p] = Math.round(Math.min(1, shade[k] / 1.5) * 255);
        skin[p + 1] = Math.round(chaff[k] * 255);
        skin[p + 3] = 255;
      }
    }
  }
  return { size, tall, shape, skin };
}


/* ---------- one bean, close enough to see it break: first crack ---------- */
const MACRO = 896;
function buildMacro() {
  const rng = seeded(77), noise = valueNoise(rng);
  const n = MACRO, height = new Float32Array(n * n), alpha = new Float32Array(n * n), shade = new Float32Array(n * n), chaff = new Float32Array(n * n);
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1) * 0.3 + noise(x * 4.7, y * 4.7 + 3) * 0.15;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n * 2 - 1) * 1.18, y = (1 - (j + 0.5) / n * 2) * 1.18, k = j * n + i;
      const bx = x / 0.84, byy = y / (0.61 * (1 + 0.07 * bx));
      const r = Math.pow(Math.pow(Math.abs(bx), 2.2) + Math.pow(Math.abs(byy), 2.2), 1 / 2.2) + (fbm(Math.atan2(y, x) * 2.4 + 9, 4) - 0.5) * 0.035;
      alpha[k] = Math.min(1, Math.max(0, (1 - r) * n * 0.2 + 0.5));
      if (r >= 1.02) continue;
      const rr = Math.min(r, 0.999);
      let h = Math.min(Math.sqrt(1 - rr * rr) * 1.45, 1) * 0.36 + Math.sqrt(1 - rr * rr) * 0.08;
      const yc = 0.055 * Math.sin(bx * 3.4 + 0.9) + 0.015;
      const d = y - yc + (fbm(x * 9, y * 9) - 0.5) * 0.026, fade = Math.max(0, 1 - Math.pow(Math.abs(bx) / 0.9, 4));
      const groove = Math.exp(-Math.pow(d / 0.045, 2)) * fade, lip = Math.exp(-Math.pow((Math.abs(d) - 0.1) / 0.06, 2)) * fade;
      const skin = fbm(x * 7 + 3, y * 7), pores = fbm(x * 38, y * 38) - 0.5;
      const wr = Math.abs(fbm(x * 3.1 + 20, y * 6.4) - 0.5), wrinkle = Math.max(0, 1 - wr * 14) * Math.min(1, Math.abs(d) * 5);
      h += lip * 0.035 - groove * 0.24 + pores * 0.012 - wrinkle * 0.014 + (skin - 0.5) * 0.03;
      height[k] = Math.max(0, h);
      const mottle = fbm(x * 2.6 + 40, y * 2.6), grit = noise(x * 96, y * 96) - 0.5, pit = Math.max(0, noise(x * 54 + 5, y * 54) - 0.66) * 2.6;
      h += grit * 0.004 - pit * 0.007;
      height[k] = Math.max(0, h);
      shade[k] = (1 - groove * 0.5 + lip * 0.06) * (0.56 + skin * 0.5 + pores * 0.45 + mottle * 0.42 + grit * 0.3) * (1 - wrinkle * 0.24) * (1 - pit * 0.45);
      chaff[k] = Math.min(1, Math.exp(-Math.pow(d / 0.02, 2)) * fade * (0.3 + fbm(x * 22, y * 22) * 1.2));
    }
  }
  const shape = new Uint8Array(n * n * 4), skin = new Uint8Array(n * n * 4), texel = (2 * 1.18) / n;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i, p = k * 4;
      const nx = -(height[j * n + Math.min(n - 1, i + 1)] - height[j * n + Math.max(0, i - 1)]) / (2 * texel);
      const ny = -(height[Math.max(0, j - 1) * n + i] - height[Math.min(n - 1, j + 1) * n + i]) / (2 * texel);
      const len = Math.hypot(nx, ny, 1);
      shape[p] = (nx / len * 0.5 + 0.5) * 255; shape[p + 1] = (ny / len * 0.5 + 0.5) * 255;
      shape[p + 2] = Math.min(1, height[k]) * 255; shape[p + 3] = alpha[k] * 255;
      skin[p] = Math.min(1, shade[k] / 1.5) * 255; skin[p + 1] = chaff[k] * 255; skin[p + 3] = 255;
    }
  }
  return { size: n, shape, skin };
}

const MACRO_VS = `#version 300 es
layout(location=0) in vec2 corner;
uniform vec2 uView; uniform vec4 uBean; // x, y, half length, rotation (screen px)
out vec2 vP;
void main(){
  vP = corner * 1.9;
  vec2 screen = uBean.xy + vP * uBean.z;
  gl_Position = vec4(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0, 0.0, 1.0);
}`;
const MACRO_FS = `#version 300 es
precision highp float;
in vec2 vP; out vec4 o;
uniform sampler2D uShape, uSkin;
uniform vec4 uBean; uniform vec3 uSun, uColor; uniform float uCrack, uAlpha, uGloss;
vec2 local(vec2 p){ float c = cos(uBean.w), s = sin(uBean.w); return vec2(c*p.x + s*p.y, -s*p.x + c*p.y); }
void main(){
  vec2 q = local(vP);
  float bx = q.x / 0.84;
  float yc = -(0.055 * sin(bx * 3.4 + 0.9) + 0.015);             // the crease, y down
  float ends = max(0.0, 1.0 - pow(abs(bx) / 0.93, 2.0));
  float cx = q.x * 17.0, ci = floor(cx);                        // a torn edge: value noise along the crease
  float j0 = fract(sin(ci * 91.7) * 4375.85), j1 = fract(sin((ci + 1.0) * 91.7) * 4375.85);
  float jx = q.x * 61.0, k0 = fract(sin(floor(jx) * 47.3) * 912.4), k1 = fract(sin((floor(jx) + 1.0) * 47.3) * 912.4);
  float jag = (mix(j0, j1, fract(cx)) - 0.5) * 0.8 + (mix(k0, k1, fract(jx)) - 0.5) * 0.35;
  float gap = uCrack * 0.085 * ends;                             // the two halves part
  float d = q.y - yc;
  float side = sign(d);
  vec2 src = vec2(q.x, q.y - side * gap);
  float torn = gap * (1.0 + jag * 0.75);
  float inGap = 1.0 - smoothstep(torn * 0.86, torn * 1.06 + 0.002, abs(d));
  vec2 uv = src / 1.18 * 0.5 + 0.5;
  vec4 sh = texture(uShape, uv);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  float a = sh.a * inside;
  vec2 sp = local(vP - vec2(0.26, 0.3)) / 1.18 * 0.5 + 0.5;
  float shadow = textureLod(uShape, sp, 4.6).a * step(0.0, sp.x) * step(sp.x, 1.0) * step(0.0, sp.y) * step(sp.y, 1.0) * 0.55 * (1.0 - a);
  vec3 col = vec3(0.0);
  if (a > 0.003) {
    float c = cos(uBean.w), s = sin(uBean.w);
    vec2 nq = vec2(sh.r * 2.0 - 1.0, -(sh.g * 2.0 - 1.0));
    vec2 ns = vec2(c*nq.x - s*nq.y, s*nq.x + c*nq.y);
    vec3 nrm = normalize(vec3(ns, sqrt(max(0.04, 1.0 - dot(ns, ns)))));
    vec4 sk = texture(uSkin, uv);
    float shade = sk.r * 1.5;
    vec3 base = pow(uColor, vec3(2.2)) * shade;
    base = mix(base, pow(vec3(0.82, 0.64, 0.42), vec3(2.2)), sk.g * 0.82);
    float ndl = max(dot(nrm, uSun), 0.0), wrap = max(dot(nrm, uSun) * 0.6 + 0.4, 0.0);
    col = base * (vec3(1.0, 0.92, 0.8) * (ndl * 2.0 + wrap * 0.25) + vec3(0.34, 0.4, 0.52) * (0.34 + 0.3 * nrm.z));
    vec3 H = normalize(uSun + vec3(0.0, 0.0, 1.0));
    float nh = max(dot(nrm, H), 0.0);
    col += vec3(1.0, 0.92, 0.8) * (pow(nh, 34.0) * 0.3 + pow(nh, 8.0) * 0.06) * uGloss * shade * shade * smoothstep(0.35, 0.75, sk.r * 1.5);
    col *= mix(0.7, 1.0, smoothstep(0.0, 0.22, sh.b));
    if (inGap > 0.0) {                                             // the pale, torn inside
      float fibre = fract(sin(dot(floor(q * vec2(160.0, 60.0)), vec2(12.9, 78.2))) * 43758.5);
      float deep = 1.0 - smoothstep(0.0, torn + 0.001, abs(d));
      vec3 inner = mix(vec3(0.34, 0.16, 0.06), vec3(0.03, 0.012, 0.004), deep) * (0.75 + fibre * 0.5);
      col = mix(col, inner, inGap);
    }
    col = col / (1.0 + col * 0.18);
    col = pow(col, vec3(1.0 / 2.2));
  }
  float outA = a + shadow;
  if (outA < 0.004) discard;
  o = vec4(col * a + vec3(0.08, 0.04, 0.02) * shadow, outA) * uAlpha;
}`;

const BEAN_VS = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec4 aPos;    // x, y, z, rotation
layout(location=2) in vec4 aLook;   // half length px, variant, gloss, alpha
layout(location=3) in vec3 aColor;
uniform vec2 uView; uniform vec3 uCam; // cx, cy, zoom
out vec2 vP; out vec2 vWorld; out float vZ; flat out float vRot; flat out float vVar; flat out float vGloss; flat out float vAlpha; flat out vec3 vColor;
void main(){
  float persp = 1.0 + aPos.z / 420.0;               // things in the air come closer to the eye
  float lift = (aPos.z + aLook.x * 0.45) / aLook.x; // shadow offset in bean units
  float ext = 1.3 + lift * 0.75;
  vP = corner * ext;
  vZ = aPos.z / aLook.x;
  vRot = aPos.w; vVar = aLook.y; vGloss = aLook.z; vAlpha = aLook.w; vColor = aColor;
  vec2 world = aPos.xy + vP * aLook.x * persp;
  vWorld = world;
  vec2 screen = (world - uCam.xy) * uCam.z + uView * 0.5;
  gl_Position = vec4(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0, 0.0, 1.0);
}`;

const BEAN_FS = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vWorld; in float vZ; flat in float vRot; flat in float vVar; flat in float vGloss; flat in float vAlpha; flat in vec3 vColor;
uniform sampler2D uShape, uSkin;
uniform vec3 uSun, uSunColor, uSky;
uniform vec2 uViewF;
uniform float uTime, uDapple;
float dh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float dn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(dh(i), dh(i+vec2(1,0)), f.x), mix(dh(i+vec2(0,1)), dh(i+vec2(1,1)), f.x), f.y); }
float dapple(vec2 w, vec2 vw){
  vec2 q = w / 105.0 + vec2(sin(uTime * 0.21), cos(uTime * 0.17)) * 0.3;
  float leaves = dn(q * vec2(1.0, 1.5)) * 0.62 + dn(q * 2.6 + 7.1) * 0.38;
  float along = (w.x / vw.x) * 0.72 + (w.y / vw.y) * 0.55 + (dn(w / 420.0) - 0.5) * 0.45;   // the tree is down right
  float canopy = smoothstep(0.5, 0.92, along);
  float shade = canopy * (1.0 - 0.72 * smoothstep(0.56, 0.7, leaves));                     // holes let coins of sun in
  float ramp = 1.07 - 0.14 * clamp((w.x / vw.x + w.y / vw.y) * 0.5, 0.0, 1.0);
  return mix(1.0, ramp, step(0.001, uDapple)) * (1.0 - uDapple * shade);
}
out vec4 o;
vec2 cellUV(vec2 p, float c, float s){
  vec2 q = vec2(c*p.x + s*p.y, -s*p.x + c*p.y);      // p: screen space, y down
  vec2 uv = vec2(q.x, q.y) / 1.18 * 0.5 + 0.5;
  return uv;
}
void main(){
  float c = cos(vRot), s = sin(vRot);
  vec2 cell = vec2(mod(vVar, 4.0), floor(vVar / 4.0));
  const vec2 ATLAS = vec2(0.25, 0.125);
  vec2 dx = dFdx(vP), dy = dFdy(vP);
  vec2 gx = cellUV(dx, c, s) - 0.5, gy = cellUV(dy, c, s) - 0.5;
  vec2 uv = cellUV(vP, c, s);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec4 sh = textureGrad(uShape, (cell + clamp(uv, 0.0, 1.0)) * ATLAS, gx * ATLAS, gy * ATLAS);
  float a = sh.a * inside;
  // cast shadow: the sun sits up and to the left, so it falls down and to the right
  float lift = 0.34 + max(vZ, 0.0);
  vec2 sp = vP - vec2(-uSun.x, -uSun.y) / uSun.z * lift * 0.62;
  vec2 suv = cellUV(sp, c, s);
  float sin_ = step(0.02, suv.x) * step(suv.x, 0.98) * step(0.02, suv.y) * step(suv.y, 0.98);
  float soft = 1.6 + lift * 1.5;
  float sa = textureGrad(uShape, (cell + clamp(suv, 0.0, 1.0)) * ATLAS, gx * ATLAS * soft * 2.2, gy * ATLAS * soft * 2.2).a * sin_;
  float contact = smoothstep(1.3, 0.7, length(vP * vec2(1.0, 1.15))) * 0.16 * step(vZ, 0.3);
  float shadow = clamp(sa * 0.62 / (1.0 + max(vZ, 0.0) * 0.35) + contact, 0.0, 0.8) * (1.0 - a) * vAlpha;

  vec3 col = vec3(0.0);
  if (a > 0.003) {
    vec2 n2 = sh.rg * 2.0 - 1.0;                     // atlas normal: x right, y up (cell)
    vec2 nq = vec2(n2.x, -n2.y);                     // to y-down
    vec2 ns = vec2(c*nq.x - s*nq.y, s*nq.x + c*nq.y);
    vec3 n = normalize(vec3(ns, sqrt(max(0.04, 1.0 - dot(ns, ns)))));
    vec4 sk = textureGrad(uSkin, (cell + clamp(uv, 0.0, 1.0)) * ATLAS, gx * ATLAS, gy * ATLAS);
    float shade = sk.r * 1.5;
    vec3 base = pow(vColor, vec3(2.2)) * shade;
    base = mix(base, pow(vec3(0.80, 0.62, 0.40), vec3(2.2)), sk.g * 0.78);
    float ndl = max(dot(n, uSun), 0.0);
    float wrap = max(dot(n, uSun) * 0.6 + 0.4, 0.0);
    vec3 light = uSunColor * (ndl * 1.9 + wrap * 0.25) + uSky * (0.34 + 0.3 * n.z) + vec3(0.11, 0.08, 0.05) * max(n.y, 0.0);
    col = base * light;
    vec3 H = normalize(uSun + vec3(0.0, 0.0, 1.0));
    float nh = max(dot(n, H), 0.0);
    col += uSunColor * (pow(nh, 42.0) * 0.42 * vGloss + pow(nh, 9.0) * 0.045 * (0.3 + vGloss)) * shade;
    float rim = pow(1.0 - n.z, 2.0);
    col += uSky * rim * 0.09 * vGloss;
    col *= mix(0.72, 1.0, smoothstep(0.0, 0.22, sh.b));
    col *= dapple(vWorld, uViewF);
    col = col / (1.0 + col * 0.18);
    col = pow(col, vec3(1.0 / 2.2));
  }
  a *= vAlpha;
  float outA = a + shadow;
  if (outA < 0.004) discard;
  o = vec4(col * a + vec3(0.11, 0.065, 0.04) * shadow, outA);
}`;

const GROUND_VS = `#version 300 es
layout(location=0) in vec2 corner;
void main(){ gl_Position = vec4(corner, 0.0, 1.0); }`;

const GROUND_FS = `#version 300 es
precision highp float;
uniform sampler2D uColor, uNormal, uPaint, uBurlap, uWood;
uniform int uFloorA, uFloorB; uniform float uMix;
uniform vec2 uView; uniform vec3 uCam, uTint, uSun, uSunColor, uSky; uniform float uDpr, uPaintA; uniform vec4 uPaintRect;
uniform float uTime, uDapple;
float dh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float dn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(dh(i), dh(i+vec2(1,0)), f.x), mix(dh(i+vec2(0,1)), dh(i+vec2(1,1)), f.x), f.y); }
float dapple(vec2 w, vec2 vw){
  vec2 q = w / 105.0 + vec2(sin(uTime * 0.21), cos(uTime * 0.17)) * 0.3;
  float leaves = dn(q * vec2(1.0, 1.5)) * 0.62 + dn(q * 2.6 + 7.1) * 0.38;
  float along = (w.x / vw.x) * 0.72 + (w.y / vw.y) * 0.55 + (dn(w / 420.0) - 0.5) * 0.45;   // the tree is down right
  float canopy = smoothstep(0.5, 0.92, along);
  float shade = canopy * (1.0 - 0.72 * smoothstep(0.56, 0.7, leaves));                     // holes let coins of sun in
  float ramp = 1.07 - 0.14 * clamp((w.x / vw.x + w.y / vw.y) * 0.5, 0.0, 1.0);
  return mix(1.0, ramp, step(0.001, uDapple)) * (1.0 - uDapple * shade);
}
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
// each floor gives back a grey relief, so the chapter colour can dye it
float relief(int kind, vec2 world){
  if (kind == 1) return pow(max(dot(texture(uBurlap, world / 560.0).rgb, vec3(0.333)), 0.02) / 0.42, 1.15);
  if (kind == 2) return pow(max(dot(texture(uWood, world.yx / 900.0).rgb, vec3(0.333)), 0.02) / 0.24, 0.85);
  return pow(max(dot(texture(uColor, world / 1250.0).rgb, vec3(0.299, 0.587, 0.114)), 0.02) / 0.42, 0.72);
}
void main(){
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 world = (screen - uView * 0.5) / uCam.z + uCam.xy;
  vec2 uv = world / 1250.0;
  vec3 tex = texture(uColor, uv).rgb;
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 big = texture(uColor, uv * 0.23 + 0.37).rgb;
  float blotch = noise(world / 260.0) * 0.6 + noise(world / 70.0) * 0.4;
  float grain = mix(relief(uFloorA, world), relief(uFloorB, world), uMix);
  float poured = (uFloorA == 0 ? 1.0 - uMix : 0.0) + (uFloorB == 0 ? uMix : 0.0);   // joints belong to concrete
  vec3 base = pow(uTint, vec3(2.2)) * grain * (0.86 + 0.28 * dot(big, vec3(0.333))) * (0.9 + 0.2 * blotch);
  if (uPaintA > 0.0) {
    vec2 puv = (world - uPaintRect.xy) / uPaintRect.zw;
    if (puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0) {
      vec4 p = texture(uPaint, puv);
      float wear = smoothstep(0.18, 0.62, noise(world / 9.0) * 0.5 + noise(world / 37.0) * 0.5 + lum * 0.45);
      base = mix(base, pow(p.rgb / max(p.a, 0.001), vec3(2.2)) * (0.8 + lum * 0.5), p.a * (0.55 + 0.45 * wear) * uPaintA);
    }
  }
  vec2 slab = vec2(690.0, 560.0);
  vec2 jp = world + vec2(230.0, 205.0) + vec2(noise(world / 31.0) - 0.5, noise(world / 37.0 + 9.0) - 0.5) * 3.0;
  vec2 e = 0.5 * slab - abs(mod(jp, slab) - 0.5 * slab);         // distance to the nearest joint
  float groove = max(1.0 - smoothstep(0.8, 2.6, e.x), 1.0 - smoothstep(0.8, 2.6, e.y));
  float lip = max(smoothstep(2.4, 3.4, e.x) * (1.0 - smoothstep(4.0, 7.0, e.x)), smoothstep(2.4, 3.4, e.y) * (1.0 - smoothstep(4.0, 7.0, e.y)));
  base *= mix(1.0, 0.93 + 0.14 * hash(floor(jp / slab)), poured); // every pour set a little differently
  base *= 1.0 - groove * 0.34 * poured;
  base *= 1.0 + lip * 0.09 * poured;
  if (uFloorB == 2 || uFloorA == 2) {                            // plank seams
    float seam = 1.0 - smoothstep(1.0, 3.0, abs(mod(world.y + 60.0, 190.0) - 95.0));
    base *= 1.0 - seam * 0.5 * ((uFloorA == 2 ? 1.0 - uMix : 0.0) + (uFloorB == 2 ? uMix : 0.0));
  }
  vec3 nm = texture(uNormal, uv).rgb * 2.0 - 1.0;
  vec3 n = normalize(vec3(nm.x * 0.85 * poured, -nm.y * 0.85 * poured, nm.z));
  vec3 light = uSunColor * max(dot(n, uSun), 0.0) * 1.75 + uSky * 0.62;
  vec3 col = base * light;
  vec2 q = screen / uView;
  col *= 1.08 - 0.3 * pow(length((q - vec2(0.3, 0.2)) * vec2(0.9, 0.8)), 1.7); // the sun pools up left
  col *= dapple(world, uView);
  col = col / (1.0 + col * 0.18);
  o = vec4(pow(col, vec3(1.0 / 2.2)) + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;

const SPRITE_VS = `#version 300 es
layout(location=0) in vec2 corner;
uniform vec2 uView; uniform vec3 uCam; uniform vec4 uRect; uniform float uAng; uniform vec2 uPivot, uOff;
out vec2 vUv;
void main(){
  vUv = corner * 0.5 + 0.5;
  vec2 p = (vUv - uPivot) * uRect.zw;
  float c = cos(uAng), s = sin(uAng);
  vec2 world = uRect.xy + vec2(c*p.x - s*p.y, s*p.x + c*p.y) + uOff;
  vec2 screen = (world - uCam.xy) * uCam.z + uView * 0.5;
  gl_Position = vec4(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0, 0.0, 1.0);
}`;
const SPRITE_FS = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTex; uniform float uShadow, uAlpha; out vec4 o;
void main(){
  if (uShadow > 0.5) {
    float a = textureLod(uTex, vUv, 3.2).a;
    o = vec4(vec3(0.09, 0.05, 0.03) * a * 0.5, a * 0.5) * uAlpha;
  } else {
    vec4 t = texture(uTex, vUv);
    o = vec4(t.rgb, t.a) * uAlpha;
  }
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    uniforms[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u: uniforms };
}

export const STRIDE = 11; // x y z rot | halfLen variant gloss alpha | r g b

export const loadImage = (src) => new Promise((done, fail) => {
  const i = new Image();
  i.onload = () => done(i);
  i.onerror = fail;
  i.src = src;
});

export async function createRenderer(canvas, { color, normal, burlap = color, wood = color }) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) throw new Error("no webgl2");
  const [colorImg, normalImg, burlapImg, woodImg] = await Promise.all([color, normal, burlap, wood].map(loadImage));
  await new Promise((done) => setTimeout(done, 0));
  const atlas = buildAtlas();
  await new Promise((done) => setTimeout(done, 0));
  let res = null;

  function build() {
    const bean = program(gl, BEAN_VS, BEAN_FS), ground = program(gl, GROUND_VS, GROUND_FS), sprite = program(gl, SPRITE_VS, SPRITE_FS);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const tex = (source, { repeat = false, w, h } = {}) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    };
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const inst = gl.createBuffer();
    const beanVao = gl.createVertexArray();
    gl.bindVertexArray(beanVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    for (const [loc, size, offset] of [[1, 4, 0], [2, 4, 16], [3, 3, 32]]) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset);
      gl.vertexAttribDivisor(loc, 1);
    }
    const quadVao = gl.createVertexArray();
    gl.bindVertexArray(quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    res = {
      bean, ground, sprite, beanVao, quadVao, inst, capacity: 0,
      shape: tex(atlas.shape, { w: atlas.size, h: atlas.tall }),
      skin: tex(atlas.skin, { w: atlas.size, h: atlas.tall }),
      color: tex(colorImg, { repeat: true }),
      normal: tex(normalImg, { repeat: true }),
      burlap: tex(burlapImg, { repeat: true }),
      wood: tex(woodImg, { repeat: true }),
      macro: program(gl, MACRO_VS, MACRO_FS),
      paint: gl.createTexture(),
      sprites: new Map(),
      tex,
    };
    for (const [name, source] of sprites) res.sprites.set(name, tex(source));
    if (paintSource) uploadPaint();
  }

  let macro = null;
  function prepareClose() {
    if (res.macroShape) return;
    macro ??= buildMacro();
    res.macroShape = res.tex(macro.shape, { w: macro.size, h: macro.size });
    res.macroSkin = res.tex(macro.skin, { w: macro.size, h: macro.size });
  }

  const sprites = new Map();
  let paintSource = null, paintRect = [0, 0, 1, 1];
  function uploadPaint() {
    gl.bindTexture(gl.TEXTURE_2D, res.paint);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintSource);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  build();

  let dpr = 1, vw = 1, vh = 1;
  const L = (() => { const v = [-0.56, -0.56, 0.61]; const n = Math.hypot(...v); return v.map((x) => x / n); })();

  return {
    gl,
    rebuild: build,
    prepareClose,
    resize(w, h, ratio) {
      vw = w; vh = h; dpr = ratio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    },
    setPaint(source, rect) { paintSource = source; paintRect = rect; uploadPaint(); },
    setSprite(name, source) { sprites.set(name, source); res.sprites.set(name, res.tex(source)); },
    draw({ data, count, cam, tint, paintAlpha = 0, sun = [1.0, 0.92, 0.8], sky = [0.34, 0.4, 0.52], things = [], hud = null, time = 0, dapple = 0, floor = [0, 0, 0], close = null, chaff = null }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      const G = res.ground;
      gl.useProgram(G.p);
      gl.bindVertexArray(res.quadVao);
      [res.color, res.normal, res.paint, res.burlap, res.wood].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform1i(G.u.uColor, 0); gl.uniform1i(G.u.uNormal, 1); gl.uniform1i(G.u.uPaint, 2); gl.uniform1i(G.u.uBurlap, 3); gl.uniform1i(G.u.uWood, 4);
      gl.uniform1i(G.u.uFloorA, floor[0]); gl.uniform1i(G.u.uFloorB, floor[1]); gl.uniform1f(G.u.uMix, floor[2]);
      gl.uniform2f(G.u.uView, vw, vh); gl.uniform3fv(G.u.uCam, cam); gl.uniform3fv(G.u.uTint, tint);
      gl.uniform3fv(G.u.uSun, [L[0], L[1], L[2]]); gl.uniform3fv(G.u.uSunColor, sun); gl.uniform3fv(G.u.uSky, sky);
      gl.uniform1f(G.u.uDpr, dpr); gl.uniform1f(G.u.uTime, time); gl.uniform1f(G.u.uDapple, dapple); gl.uniform1f(G.u.uPaintA, paintSource ? paintAlpha : 0); gl.uniform4fv(G.u.uPaintRect, paintRect);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const B = res.bean;
      gl.useProgram(B.p);
      gl.bindVertexArray(res.beanVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, res.inst);
      const need = Math.max(count, hud ? hud.count : 0);
      if (need > res.capacity) { gl.bufferData(gl.ARRAY_BUFFER, need * STRIDE * 4, gl.DYNAMIC_DRAW); res.capacity = need; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.shape);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, res.skin);
      gl.uniform1i(B.u.uShape, 0); gl.uniform1i(B.u.uSkin, 1);
      gl.uniform2f(B.u.uView, vw, vh); gl.uniform3fv(B.u.uCam, cam);
      gl.uniform3fv(B.u.uSun, L); gl.uniform3fv(B.u.uSunColor, sun); gl.uniform3fv(B.u.uSky, sky);
      gl.uniform2f(B.u.uViewF, vw, vh); gl.uniform1f(B.u.uTime, time); gl.uniform1f(B.u.uDapple, dapple);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

      // loose objects lying over the patio (the rake): shadow first, then the thing
      const S = res.sprite;
      gl.useProgram(S.p);
      gl.bindVertexArray(res.quadVao);
      gl.activeTexture(gl.TEXTURE0);
      for (const t of things) {
        const tex = res.sprites.get(t.name);
        if (!tex) continue;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(S.u.uTex, 0);
        gl.uniform2f(S.u.uView, vw, vh); gl.uniform3fv(S.u.uCam, cam);
        gl.uniform4f(S.u.uRect, t.x, t.y, t.w, t.h); gl.uniform1f(S.u.uAng, t.angle);
        gl.uniform2fv(S.u.uPivot, t.pivot); gl.uniform1f(S.u.uAlpha, t.alpha ?? 1);
        gl.uniform2f(S.u.uOff, t.lift * 0.9, t.lift * 0.9); gl.uniform1f(S.u.uShadow, 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.uniform2f(S.u.uOff, 0, 0); gl.uniform1f(S.u.uShadow, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      // the nine little heaps of the navigation: same beans, pinned to the screen
      if (hud && hud.count) {
        gl.useProgram(B.p);
        gl.bindVertexArray(res.beanVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, res.inst);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, hud.data, 0, hud.count * STRIDE);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.shape);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, res.skin);
        gl.uniform3f(B.u.uCam, vw / 2, vh / 2, 1); gl.uniform1f(B.u.uDapple, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, hud.count);
      }
      if (close && close.alpha > 0.002) {
        prepareClose();
        const M = res.macro;
        gl.useProgram(M.p);
        gl.bindVertexArray(res.quadVao);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.macroShape);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, res.macroSkin);
        gl.uniform1i(M.u.uShape, 0); gl.uniform1i(M.u.uSkin, 1);
        gl.uniform2f(M.u.uView, vw, vh); gl.uniform4f(M.u.uBean, close.x, close.y, close.half, close.rot);
        gl.uniform3fv(M.u.uSun, L); gl.uniform3fv(M.u.uColor, close.color);
        gl.uniform1f(M.u.uCrack, close.crack); gl.uniform1f(M.u.uAlpha, close.alpha); gl.uniform1f(M.u.uGloss, close.gloss);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (chaff && chaff.count) {                       // silverskin thrown off by the crack
        gl.useProgram(B.p);
        gl.bindVertexArray(res.beanVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, res.inst);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, chaff.data, 0, chaff.count * STRIDE);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.shape);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, res.skin);
        gl.uniform1i(B.u.uShape, 0); gl.uniform1i(B.u.uSkin, 1);
        gl.uniform3f(B.u.uCam, vw / 2, vh / 2, 1); gl.uniform1f(B.u.uDapple, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, chaff.count);
      }
      gl.bindVertexArray(null);
    },
  };
}

/* ---------- the patio rake, painted from a CC0 wood photograph ---------- */
export async function paintRake(woodURL) {
  const wood = await loadImage(woodURL);
  const W = 1600, H = 560, LIFT = "rgba(150,116,76,.42)";
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const rng = seeded(31);
  const grain = (path, { angle = 0, tint = "#b98a55", sx = 0, sy = 0 } = {}) => {
    g.save();
    g.beginPath(); path(); g.clip();
    g.translate(W / 2, H / 2); g.rotate(angle);
    const pat = g.createPattern(wood, "repeat");
    pat.setTransform(new DOMMatrix().translate(sx, sy).scale(0.55));
    g.fillStyle = pat; g.fillRect(-W, -W, W * 2, W * 2);
    g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(-W, -W, W * 2, W * 2);
    g.globalCompositeOperation = "screen"; g.fillStyle = LIFT; g.fillRect(-W, -W, W * 2, W * 2);
    g.restore();
  };
  const bevel = (x, y, w, h, r) => {
    const top = g.createLinearGradient(x, y, x, y + h);
    top.addColorStop(0, "rgba(255,232,190,.55)"); top.addColorStop(0.18, "rgba(255,232,190,0)");
    top.addColorStop(0.72, "rgba(40,16,4,0)"); top.addColorStop(1, "rgba(40,16,4,.6)");
    g.fillStyle = top; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
    const side = g.createLinearGradient(x, y, x + w, y);
    side.addColorStop(0, "rgba(255,232,190,.35)"); side.addColorStop(0.2, "rgba(255,232,190,0)");
    side.addColorStop(0.8, "rgba(40,16,4,0)"); side.addColorStop(1, "rgba(40,16,4,.45)");
    g.fillStyle = side; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  };
  // head: a weathered plank across, with hand-cut teeth ahead of it. Pivot sits at the middle of the head.
  const hx = 62, hy = 24, hw = 92, hh = H - 48;
  const rough = (x, y, w, h, wob) => {             // an edge planed by hand is never straight
    const pts = [];
    const n = 9;
    for (let i = 0; i <= n; i++) pts.push([x + (w * i) / n, y + (rng() - 0.5) * wob]);
    for (let i = 1; i <= n; i++) pts.push([x + w + (rng() - 0.5) * wob, y + (h * i) / n]);
    for (let i = 1; i <= n; i++) pts.push([x + w - (w * i) / n, y + h + (rng() - 0.5) * wob]);
    for (let i = 1; i < n; i++) pts.push([x + (rng() - 0.5) * wob, y + h - (h * i) / n]);
    g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath();
  };
  const split = (x, y, len, angle) => {
    g.save(); g.translate(x, y); g.rotate(angle); g.lineCap = "round";
    for (const [dy, col, w] of [[1.6, "rgba(255,226,180,.35)", 1.2], [0, "rgba(46,20,6,.75)", 2.2]]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, dy);
      for (let i = 1; i <= 7; i++) g.lineTo((len * i) / 7, dy + Math.sin(i * 2.3 + x) * 2.4);
      g.stroke();
    }
    g.restore();
  };
  for (let i = 0; i < 9; i++) {
    const ty = hy + 12 + i * ((hh - 24 - 34) / 8) + (rng() - 0.5) * 4, len = 92 + rng() * 14;
    const tooth = () => { g.moveTo(hx + 26, ty); g.lineTo(hx - len + 56, ty + 2 + rng() * 3); g.quadraticCurveTo(hx - len + 26, ty + 17, hx - len + 56, ty + 32 - rng() * 3); g.lineTo(hx + 26, ty + 34); g.closePath(); };
    grain(tooth, { tint: rng() > 0.5 ? "#f2cf98" : "#e2b880", sy: i * 90 + rng() * 40 });
    g.save(); g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.4; bevel(hx - len + 40, ty + 2, len - 14, 30, 13); g.restore();
    g.fillStyle = "rgba(50,24,6,.55)"; g.fillRect(hx - 5, ty, 7, 34);
  }
  grain(() => rough(hx, hy, hw, hh, 5), { angle: Math.PI / 2, tint: "#dcb37c", sx: 200 });
  bevel(hx + 2, hy + 2, hw - 4, hh - 4, 6);
  for (let i = 0; i < 6; i++) split(hx + 12 + rng() * 60, hy + 20 + rng() * (hh - 130), 40 + rng() * 80, Math.PI / 2 + (rng() - 0.5) * 0.12);
  // handle, long enough to leave the frame, polished where the hands go
  grain(() => rough(hx + 40, H / 2 - 25, W - hx - 40, 50, 3), { tint: "#e3b983", sy: 40 });
  bevel(hx + 40, H / 2 - 25, W - hx - 40, 50, 22);
  const hands = g.createLinearGradient(700, 0, 1250, 0);
  hands.addColorStop(0, "rgba(80,40,12,0)"); hands.addColorStop(0.5, "rgba(80,40,12,.34)"); hands.addColorStop(1, "rgba(80,40,12,0)");
  g.fillStyle = hands; g.fillRect(700, H / 2 - 24, 550, 48);
  for (let i = 0; i < 4; i++) split(260 + i * 300 + rng() * 100, H / 2 - 10 + rng() * 22, 60 + rng() * 90, (rng() - 0.5) * 0.03);
  // a forged strap holds head to handle
  const iron = g.createLinearGradient(0, H / 2 - 40, 0, H / 2 + 40);
  iron.addColorStop(0, "#8b8078"); iron.addColorStop(0.25, "#4b423d"); iron.addColorStop(1, "#1f1a17");
  g.fillStyle = iron;
  g.beginPath(); g.moveTo(hx + 10, H / 2 - 44); g.lineTo(hx + 100, H / 2 - 36); g.lineTo(hx + 196, H / 2 - 27); g.lineTo(hx + 196, H / 2 + 27); g.lineTo(hx + 100, H / 2 + 36); g.lineTo(hx + 10, H / 2 + 44); g.closePath(); g.fill();
  for (const [px, py] of [[34, -24], [34, 24], [130, -14], [130, 14], [172, 0]]) {
    g.fillStyle = "#14100e"; g.beginPath(); g.arc(hx + px, H / 2 + py, 8, 0, 7); g.fill();
    g.fillStyle = "#a89c91"; g.beginPath(); g.arc(hx + px - 2, H / 2 + py - 2, 4, 0, 7); g.fill();
  }
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rng() > 0.55 ? "rgba(255,236,200,.13)" : "rgba(50,22,6,.2)";
    g.fillRect(rng() * W, rng() * H, rng() * 14, 1 + rng() * 2);
  }
  for (let i = 0; i < 90; i++) {                               // grey where the sun has had it for years
    const x = rng() * W, y = rng() * H, r = 12 + rng() * 40;
    const worn = g.createRadialGradient(x, y, 0, x, y, r);
    worn.addColorStop(0, "rgba(186,170,150,.22)"); worn.addColorStop(1, "rgba(186,170,150,0)");
    g.fillStyle = worn; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/* ---------- the drum's wall, laid over the beans: its own shadow falls inside ---------- */
export function paintDrum() {
  const c = document.createElement("canvas");
  c.width = c.height = 1400;
  const g = c.getContext("2d"), m = 700, R = 606;       // R is the radius of the pan in sprite pixels
  const rng = seeded(4);
  const annulus = (r0, r1, style) => { g.fillStyle = style; g.beginPath(); g.arc(m, m, r1, 0, 7); g.arc(m, m, r0, 0, 7, true); g.fill(); };
  const inner = g.createRadialGradient(m + 46, m + 58, R * 0.74, m + 14, m + 18, R);
  inner.addColorStop(0, "rgba(14,7,3,0)"); inner.addColorStop(0.55, "rgba(14,7,3,.34)"); inner.addColorStop(1, "rgba(14,7,3,.94)");
  annulus(R * 0.7, R, inner);
  const steel = g.createConicGradient(-2.4, m, m);
  ["#e9dfd0", "#9a8d80", "#4d423a", "#7c7066", "#c4b8a8", "#6a5e54", "#3c332d", "#8d8175", "#e9dfd0"].forEach((col, i, a) => steel.addColorStop(i / (a.length - 1), col));
  annulus(R, R + 62, steel);
  const bevel = g.createRadialGradient(m, m, R, m, m, R + 62);
  bevel.addColorStop(0, "rgba(10,5,2,.85)"); bevel.addColorStop(0.18, "rgba(255,244,225,.5)"); bevel.addColorStop(0.4, "rgba(0,0,0,0)"); bevel.addColorStop(0.82, "rgba(255,244,225,.22)"); bevel.addColorStop(1, "rgba(10,5,2,.75)");
  annulus(R, R + 62, bevel);
  for (let i = 0; i < 2600; i++) {                        // turned on a lathe, scratched by use
    const r = R + 4 + rng() * 54, a = rng() * 6.283;
    g.strokeStyle = rng() > 0.5 ? "rgba(255,246,230,.16)" : "rgba(30,14,4,.24)"; g.lineWidth = 0.8 + rng() * 1.4;
    g.beginPath(); g.arc(m, m, r, a, a + 0.02 + rng() * 0.12); g.stroke();
  }
  for (let i = 0; i < 40; i++) {                          // scorch
    const a = rng() * 6.283, x = m + Math.cos(a) * (R + 16), y = m + Math.sin(a) * (R + 16), r = 14 + rng() * 40;
    const burn = g.createRadialGradient(x, y, 0, x, y, r);
    burn.addColorStop(0, "rgba(70,30,6,.4)"); burn.addColorStop(1, "rgba(70,30,6,0)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = burn; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over";
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + 0.1, x = m + Math.cos(a) * (R + 33), y = m + Math.sin(a) * (R + 33);
    g.fillStyle = "rgba(10,5,2,.6)"; g.beginPath(); g.arc(x + 3, y + 4, 13, 0, 7); g.fill();
    const head = g.createRadialGradient(x - 4, y - 5, 1, x, y, 12);
    head.addColorStop(0, "#f4ebdc"); head.addColorStop(0.5, "#8b7e71"); head.addColorStop(1, "#3a312b");
    g.fillStyle = head; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
  }
  return c;
}

/* ---------- a steel paddle of the drum, seen from above ---------- */
export function paintPaddle() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 128;
  const g = c.getContext("2d");
  const steel = g.createLinearGradient(0, 34, 0, 94);
  steel.addColorStop(0, "#e6ddd0"); steel.addColorStop(0.22, "#9d9084"); steel.addColorStop(0.6, "#584c44"); steel.addColorStop(1, "#2a211c");
  g.fillStyle = steel; g.beginPath(); g.roundRect(60, 34, 950, 60, [6, 28, 28, 6]); g.fill();
  g.fillStyle = "rgba(255,245,230,.35)"; g.fillRect(70, 40, 920, 5);
  for (let x = 150; x < 990; x += 190) {
    g.fillStyle = "#2b221d"; g.beginPath(); g.arc(x, 66, 13, 0, 7); g.fill();
    g.fillStyle = "#d9cfc0"; g.beginPath(); g.arc(x - 3, 63, 8, 0, 7); g.fill();
  }
  const rng = seeded(8);
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 1400; i++) { g.fillStyle = rng() > 0.5 ? "rgba(255,240,220,.10)" : "rgba(60,30,10,.16)"; g.fillRect(rng() * 1024, rng() * 128, 2 + rng() * 26, 1); }
  return c;
}
