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
const CELL = 160, GRID = 4;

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
  const size = CELL * GRID;
  const shape = new Uint8Array(size * size * 4); // nx, ny, height, alpha
  const skin = new Uint8Array(size * size * 4); // shade, chaff, 0, 255
  const rng = seeded(9);
  const noise = valueNoise(rng);
  for (let v = 0; v < 16; v++) {
    const kind = v >> 2; // 0 crease, 1 dome, 2 parchment, 3 cherry
    const ax = kind === 3 ? 0.66 + rng() * 0.08 : 0.8 + rng() * 0.05;
    const by = kind === 3 ? 0.6 + rng() * 0.07 : 0.55 + rng() * 0.07;
    const off = rng() * 40, amp = 0.035 + rng() * 0.04, phase = rng() * 6.28, egg = (rng() - 0.5) * 0.14;
    const height = new Float32Array(CELL * CELL), shade = new Float32Array(CELL * CELL), chaff = new Float32Array(CELL * CELL), alpha = new Float32Array(CELL * CELL);
    for (let j = 0; j < CELL; j++) {
      for (let i = 0; i < CELL; i++) {
        // cell space: -1..1 spans 80% of the cell so mip levels do not bleed
        let x = ((i + 0.5) / CELL * 2 - 1) * 1.18, y = (1 - (j + 0.5) / CELL * 2) * 1.18;
        const bx = x / ax, byy = y / (by * (1 + egg * bx));
        const wob = kind === 3 ? (noise(Math.atan2(y, x) * 5 + off, off) - 0.5) * 0.1 : (noise(Math.atan2(y, x) * 2.5 + off, off) - 0.5) * 0.04;
        const r = Math.pow(Math.pow(Math.abs(bx), 2.15) + Math.pow(Math.abs(byy), 2.15), 1 / 2.15) + wob;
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
  return { size, shape, skin };
}

const BEAN_VS = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec4 aPos;    // x, y, z, rotation
layout(location=2) in vec4 aLook;   // half length px, variant, gloss, alpha
layout(location=3) in vec3 aColor;
uniform vec2 uView; uniform vec3 uCam; // cx, cy, zoom
out vec2 vP; out float vZ; flat out float vRot; flat out float vVar; flat out float vGloss; flat out float vAlpha; flat out vec3 vColor;
void main(){
  float persp = 1.0 + aPos.z / 420.0;               // things in the air come closer to the eye
  float lift = (aPos.z + aLook.x * 0.45) / aLook.x; // shadow offset in bean units
  float ext = 1.3 + lift * 0.75;
  vP = corner * ext;
  vZ = aPos.z / aLook.x;
  vRot = aPos.w; vVar = aLook.y; vGloss = aLook.z; vAlpha = aLook.w; vColor = aColor;
  vec2 world = aPos.xy + vP * aLook.x * persp;
  vec2 screen = (world - uCam.xy) * uCam.z + uView * 0.5;
  gl_Position = vec4(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0, 0.0, 1.0);
}`;

const BEAN_FS = `#version 300 es
precision highp float;
in vec2 vP; in float vZ; flat in float vRot; flat in float vVar; flat in float vGloss; flat in float vAlpha; flat in vec3 vColor;
uniform sampler2D uShape, uSkin;
uniform vec3 uSun, uSunColor, uSky;
out vec4 o;
vec2 cellUV(vec2 p, float c, float s){
  vec2 q = vec2(c*p.x + s*p.y, -s*p.x + c*p.y);      // p: screen space, y down
  vec2 uv = vec2(q.x, q.y) / 1.18 * 0.5 + 0.5;
  return uv;
}
void main(){
  float c = cos(vRot), s = sin(vRot);
  vec2 cell = vec2(mod(vVar, 4.0), floor(vVar / 4.0));
  vec2 dx = dFdx(vP), dy = dFdy(vP);
  vec2 gx = cellUV(dx, c, s) - 0.5, gy = cellUV(dy, c, s) - 0.5;
  vec2 uv = cellUV(vP, c, s);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec4 sh = textureGrad(uShape, (cell + clamp(uv, 0.0, 1.0)) * 0.25, gx * 0.25, gy * 0.25);
  float a = sh.a * inside;
  // cast shadow: the sun sits up and to the left, so it falls down and to the right
  float lift = 0.34 + max(vZ, 0.0);
  vec2 sp = vP - vec2(-uSun.x, -uSun.y) / uSun.z * lift * 0.62;
  vec2 suv = cellUV(sp, c, s);
  float sin_ = step(0.02, suv.x) * step(suv.x, 0.98) * step(0.02, suv.y) * step(suv.y, 0.98);
  float soft = 1.6 + lift * 1.5;
  float sa = textureGrad(uShape, (cell + clamp(suv, 0.0, 1.0)) * 0.25, gx * 0.25 * soft * 2.2, gy * 0.25 * soft * 2.2).a * sin_;
  float contact = smoothstep(1.3, 0.7, length(vP * vec2(1.0, 1.15))) * 0.16 * step(vZ, 0.3);
  float shadow = clamp(sa * 0.62 / (1.0 + max(vZ, 0.0) * 0.35) + contact, 0.0, 0.8) * (1.0 - a) * vAlpha;

  vec3 col = vec3(0.0);
  if (a > 0.003) {
    vec2 n2 = sh.rg * 2.0 - 1.0;                     // atlas normal: x right, y up (cell)
    vec2 nq = vec2(n2.x, -n2.y);                     // to y-down
    vec2 ns = vec2(c*nq.x - s*nq.y, s*nq.x + c*nq.y);
    vec3 n = normalize(vec3(ns, sqrt(max(0.04, 1.0 - dot(ns, ns)))));
    vec4 sk = textureGrad(uSkin, (cell + clamp(uv, 0.0, 1.0)) * 0.25, gx * 0.25, gy * 0.25);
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
uniform sampler2D uColor, uNormal, uPaint;
uniform vec2 uView; uniform vec3 uCam, uTint, uSun, uSunColor, uSky; uniform float uDpr, uPaintA; uniform vec4 uPaintRect;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 world = (screen - uView * 0.5) / uCam.z + uCam.xy;
  vec2 uv = world / 1250.0;
  vec3 tex = texture(uColor, uv).rgb;
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 big = texture(uColor, uv * 0.23 + 0.37).rgb;
  float blotch = noise(world / 260.0) * 0.6 + noise(world / 70.0) * 0.4;
  vec3 base = pow(uTint, vec3(2.2)) * pow(max(lum, 0.02) / 0.42, 0.72) * (0.86 + 0.28 * dot(big, vec3(0.333))) * (0.9 + 0.2 * blotch);
  if (uPaintA > 0.0) {
    vec2 puv = (world - uPaintRect.xy) / uPaintRect.zw;
    if (puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0) {
      vec4 p = texture(uPaint, puv);
      float wear = smoothstep(0.18, 0.62, noise(world / 9.0) * 0.5 + noise(world / 37.0) * 0.5 + lum * 0.45);
      base = mix(base, pow(p.rgb / max(p.a, 0.001), vec3(2.2)) * (0.8 + lum * 0.5), p.a * (0.55 + 0.45 * wear) * uPaintA);
    }
  }
  vec3 nm = texture(uNormal, uv).rgb * 2.0 - 1.0;
  vec3 n = normalize(vec3(nm.x * 0.85, -nm.y * 0.85, nm.z));
  vec3 light = uSunColor * max(dot(n, uSun), 0.0) * 1.75 + uSky * 0.62;
  vec3 col = base * light;
  vec2 q = screen / uView;
  col *= 1.08 - 0.3 * pow(length((q - vec2(0.3, 0.2)) * vec2(0.9, 0.8)), 1.7); // the sun pools up left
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

export async function createRenderer(canvas, { color, normal }) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) throw new Error("no webgl2");
  const [colorImg, normalImg] = await Promise.all([loadImage(color), loadImage(normal)]);
  const atlas = buildAtlas();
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
      shape: tex(atlas.shape, { w: atlas.size, h: atlas.size }),
      skin: tex(atlas.skin, { w: atlas.size, h: atlas.size }),
      color: tex(colorImg, { repeat: true }),
      normal: tex(normalImg, { repeat: true }),
      paint: gl.createTexture(),
      sprites: new Map(),
      tex,
    };
    for (const [name, source] of sprites) res.sprites.set(name, tex(source));
    if (paintSource) uploadPaint();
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
    resize(w, h, ratio) {
      vw = w; vh = h; dpr = ratio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    },
    setPaint(source, rect) { paintSource = source; paintRect = rect; uploadPaint(); },
    setSprite(name, source) { sprites.set(name, source); res.sprites.set(name, res.tex(source)); },
    draw({ data, count, cam, tint, paintAlpha = 0, sun = [1.0, 0.92, 0.8], sky = [0.34, 0.4, 0.52], things = [] }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      const G = res.ground;
      gl.useProgram(G.p);
      gl.bindVertexArray(res.quadVao);
      [res.color, res.normal, res.paint].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform1i(G.u.uColor, 0); gl.uniform1i(G.u.uNormal, 1); gl.uniform1i(G.u.uPaint, 2);
      gl.uniform2f(G.u.uView, vw, vh); gl.uniform3fv(G.u.uCam, cam); gl.uniform3fv(G.u.uTint, tint);
      gl.uniform3fv(G.u.uSun, [L[0], L[1], L[2]]); gl.uniform3fv(G.u.uSunColor, sun); gl.uniform3fv(G.u.uSky, sky);
      gl.uniform1f(G.u.uDpr, dpr); gl.uniform1f(G.u.uPaintA, paintSource ? paintAlpha : 0); gl.uniform4fv(G.u.uPaintRect, paintRect);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const B = res.bean;
      gl.useProgram(B.p);
      gl.bindVertexArray(res.beanVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, res.inst);
      if (count > res.capacity) { gl.bufferData(gl.ARRAY_BUFFER, count * STRIDE * 4, gl.DYNAMIC_DRAW); res.capacity = count; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.shape);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, res.skin);
      gl.uniform1i(B.u.uShape, 0); gl.uniform1i(B.u.uSkin, 1);
      gl.uniform2f(B.u.uView, vw, vh); gl.uniform3fv(B.u.uCam, cam);
      gl.uniform3fv(B.u.uSun, L); gl.uniform3fv(B.u.uSunColor, sun); gl.uniform3fv(B.u.uSky, sky);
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
      gl.bindVertexArray(null);
    },
  };
}

/* ---------- the patio rake, painted from a CC0 wood photograph ---------- */
export async function paintRake(woodURL) {
  const wood = await loadImage(woodURL);
  const W = 1600, H = 560;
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
    g.globalCompositeOperation = "screen"; g.fillStyle = "rgba(96,66,36,.34)"; g.fillRect(-W, -W, W * 2, W * 2);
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
  // head: a plank across, with teeth showing ahead of it. Pivot sits at the middle of the head.
  const hx = 52, hy = 24, hw = 92, hh = H - 48;
  for (let i = 0; i < 9; i++) {
    const ty = hy + 12 + i * ((hh - 24 - 34) / 8);
    const tooth = () => g.roundRect(hx - 46, ty, 72, 34, [15, 4, 4, 15]);
    grain(tooth, { tint: "#d9ab72", sy: i * 90 });
    bevel(hx - 46, ty, 72, 34, 14);
    g.fillStyle = "rgba(60,30,8,.45)"; g.fillRect(hx - 6, ty, 8, 34);
  }
  grain(() => g.roundRect(hx, hy, hw, hh, 14), { angle: Math.PI / 2, tint: "#d8ac74", sx: 200 });
  bevel(hx, hy, hw, hh, 14);
  // handle, long enough to leave the frame
  grain(() => g.roundRect(hx + 40, H / 2 - 25, W - hx - 40, 50, 24), { tint: "#dbb27c", sy: 40 });
  bevel(hx + 40, H / 2 - 25, W - hx - 40, 50, 24);
  for (const sign of [-1, 1]) {                                  // two thin braces
    g.save(); g.translate(hx + 74, H / 2 + sign * 96); g.rotate(-sign * 0.5);
    g.fillStyle = "#8a5f34"; g.beginPath(); g.roundRect(0, -9, 190, 18, 8); g.fill();
    bevel(0, -9, 190, 18, 8); g.restore();
  }
  // wooden pegs and wear
  for (const py of [H / 2 - 96, H / 2 + 96]) {
    g.fillStyle = "#4a2c14"; g.beginPath(); g.arc(hx + 62, py, 9, 0, 7); g.fill();
    g.fillStyle = "rgba(255,220,170,.35)"; g.beginPath(); g.arc(hx + 59, py - 3, 3, 0, 7); g.fill();
  }
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 700; i++) {
    g.fillStyle = rng() > 0.5 ? "rgba(255,236,200,.14)" : "rgba(50,22,6,.18)";
    g.fillRect(rng() * W, rng() * H, rng() * 18, 1 + rng() * 2);
  }
  return c;
}

/* ---------- sampling shapes into resting places ---------- */
export function maskPoints(width, height, spacing, draw, rng, { jitter = 0.7, scale = 0.5 } = {}) {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(width * scale)); c.height = Math.max(2, Math.round(height * scale));
  const g = c.getContext("2d", { willReadFrequently: true });
  g.scale(scale, scale);
  g.fillStyle = "#000"; g.strokeStyle = "#000";
  draw(g);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const pts = [];
  const row = spacing * 0.866;
  for (let j = 0, y = row / 2; y < height; y += row, j++) {
    for (let x = (j % 2) * spacing / 2 + spacing / 4; x < width; x += spacing) {
      const px = x + (rng() - 0.5) * spacing * jitter, py = y + (rng() - 0.5) * spacing * jitter;
      const i = (Math.floor(py * scale) * c.width + Math.floor(px * scale)) * 4 + 3;
      if (data[i] > 128) pts.push([px, py]);
    }
  }
  return pts;
}
