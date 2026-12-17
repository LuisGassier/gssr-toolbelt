// The living stage: one InstancedMesh of 720 terracotta jars re-forms through seven
// formations, a porcelain Moutai bottle travels with it, and giant type floats in depth.
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import {
  createBackword, createBottle, createJarGeometry, makeEarthMaterial, makeJarMaterial,
  makeLacquerMaterial, mulberry32, canvas2d,
} from "./art.js";
import { CHAPTERS } from "./chapters.js";

const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);

export function readJourney(sections, y = scrollY, viewport = innerHeight) {
  let state = 0;
  sections.forEach((el, i) => { if (y >= el.offsetTop - 1) state = i; });
  state = Math.min(state, sections.length - 1);
  const el = sections[state], next = sections[state + 1];
  return {
    state,
    t: next ? clamp(1 - (next.offsetTop - y) / viewport, 0, 1) : 0,
    hold: clamp((y - el.offsetTop) / Math.max(1, el.offsetHeight - (next ? viewport : 0)), 0, 1),
  };
}

/* ------------------------------------------------------------- formations */

function buildStates(count, portrait) {
  const states = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const dir = new THREE.Vector3();
  const P = new Float32Array(count * 3);
  const Q = new Float32Array(count * 4);
  const S = new Float32Array(count * 3);
  const qStore = (k, quat, sx, sy, sz) => {
    Q.set([quat.x, quat.y, quat.z, quat.w], k * 4);
    S.set([sx, sy ?? sx, sz ?? sx], k * 3);
  };
  const pStore = (k, x, y, z) => P.set([x, y, z], k * 3);
  const yawQ = (yaw, tx = 0, tz = 0) => q.setFromEuler(e.set(tx, yaw, tz));
  const finish = (state, k, fallbackY = -0.05) => {
    const rng = mulberry32(1000 + state * 17);
    while (k < count) {
      pStore(k, (rng() - 0.5) * 16, fallbackY, -24 - rng() * 10);
      qStore(k, yawQ(rng() * 6.28), 1.2);
      k++;
    }
    states.push({ P: P.slice(), Q: Q.slice(), S: S.slice() });
  };

  /* 0 — el descenso: a river of jars opens around the bottle */
  {
    let k = 0; const rnd = mulberry32(11);
    // jars that frame the first viewport at the far left and right edges
    const frame = Math.floor(count * 0.085), perSideFrame = Math.floor(frame / 2);
    for (const side of [-1, 1]) {
      for (let i = 0; i < perSideFrame; i++) {
        const z = 6.6 - (i / Math.max(1, perSideFrame - 1)) * 6.0 + (rnd() - 0.5) * 0.3;
        const x = side * (5.15 + (i % 3) * 1.25 + rnd() * 0.45);
        const s = 0.9 + rnd() * 0.42;
        pStore(k, x, -0.06 + rnd() * 0.03, z);
        qStore(k, yawQ(rnd() * 6.28), s);
        k++;
      }
    }
    // the river banks: three rows of jars on each side, behind the bottle from z = -0.3 back
    const bank = Math.floor(count * 0.69), perSide = Math.floor(bank / 2), cols = Math.floor(perSide / 3);
    for (const side of [-1, 1]) {
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < 3; r++) {
          const z0 = side > 0 ? 0.2 : 2.4;
          const z = z0 - (c / Math.max(1, cols - 1)) * 25.0 + (rnd() - 0.5) * 0.4;
          const x = side * (3.55 + r * 1.06 + (rnd() - 0.5) * 0.34 + Math.sin(c * 0.31 + r) * 0.16);
          const s = 0.8 + rnd() * 0.46;
          pStore(k, x, -0.06 + rnd() * 0.03, z);
          qStore(k, yawQ(rnd() * Math.PI * 2), s);
          k++;
        }
      }
    }
    // distant field to the horizon
    while (k < count) {
      const x = (rnd() - 0.5) * 30, z = -24 - rnd() * 16;
      pStore(k, x, -0.05, z);
      qStore(k, yawQ(rnd() * 6.28), 1.15 + rnd() * 1.0);
      k++;
    }
    states.push({ P: P.slice(), Q: Q.slice(), S: S.slice() });
  }

  /* 1 — origen: 720 grains of red sorghum in furrows */
  {
    const rnd = mulberry32(99);
    const cols = Math.ceil(Math.sqrt(count * 1.72)), rows = Math.ceil(count / cols);
    const sx = 14.4 / cols, sz = 10.4 / rows;
    let k = 0;
    for (let r = 0; r < rows && k < count; r++) {
      for (let c = 0; c < cols && k < count; c++) {
        const x = -7.2 + c * sx + (r % 2) * sx * 0.5 + (rnd() - 0.5) * sx * 0.55 + Math.sin(r * 0.7) * 0.2;
        const z = -7.4 + r * sz + (rnd() - 0.5) * sz * 0.42;
        const s = 0.15 + rnd() * 0.1;
        pStore(k, x, 0.03 + rnd() * 0.05, z);
        qStore(k, yawQ(rnd() * 6.28, (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7), s);
        k++;
      }
    }
    finish(1, k, 0.03);
  }

  /* 2 — fuego: nine rings of jars become a still tunnel */
  {
    const rnd = mulberry32(207);
    const rings = 9, per = Math.floor(count / rings);
    let k = 0;
    for (let ring = 0; ring < rings; ring++) {
      const z = 4.6 - ring * 1.92;
      const radius = 2.64 + Math.sin(ring * 1.35) * 0.17;
      for (let j = 0; j < per; j++) {
        const a = (j / per) * Math.PI * 2 + ring * 0.37;
        const cx = Math.cos(a), sy = Math.sin(a);
        dir.set(-cx, -sy, 0).normalize();
        q.setFromUnitVectors(UP, dir);
        pStore(k, cx * radius, 1.85 + sy * radius, z);
        qStore(k, q, 0.62 + 0.025 * Math.sin(j * 2.1 + ring));
        k++;
      }
    }
    finish(2, k, 1.85);
  }

  /* 3 — tiempo: two walls of stacked jars become the cellar corridor */
  {
    const rnd = mulberry32(305);
    const perSide = Math.floor(count / 2), rowsHigh = 6, cols = Math.floor(perSide / rowsHigh);
    let k = 0;
    for (const side of [-1, 1]) {
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rowsHigh; r++) {
          const z = 5.6 - (c / Math.max(1, cols - 1)) * 29.5 + (rnd() - 0.5) * 0.1;
          const x = side * (4.25 + (r % 2) * 0.22 + (rnd() - 0.5) * 0.12);
          const s = 0.8 + rnd() * 0.06;
          pStore(k, x, 0.0 + r * 1.06, z);
          qStore(k, yawQ(rnd() * 6.28), s);
          k++;
        }
      }
    }
    finish(3, k, 0);
  }

  /* 4 y 6 — la mesa: 53 cups on the round table, a ring of jars around it */
  const tableState = (seed, frontGap, seedMesa) => {
    const rnd = mulberry32(seed);
    let k = 0;
    const rings = [[8, 1.52, 0.2], [15, 2.44, 0.6], [30, 3.44, 0.15]];
    for (const [n, radius, off] of rings) {
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + off;
        const s = 0.105 + rnd() * 0.008;
        pStore(k, Math.cos(a) * radius, 0.04, Math.sin(a) * radius);
        qStore(k, yawQ(rnd() * 6.28), s);
        k++;
      }
    }
    let guard = 0;
    while (k < count && guard < count * 30) {
      guard++;
      const a = rnd() * Math.PI * 2;
      const rad = 6.15 + rnd() * 2.9;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      if (z > 0 && Math.abs(x) < frontGap) continue;
      const s = 0.8 + rnd() * 0.36;
      pStore(k, x, -0.05, z);
      qStore(k, yawQ(a + Math.PI / 2 + (rnd() - 0.5) * 0.45), s);
      k++;
    }
    finish(seedMesa, k, -0.05);
  };
  tableState(404, 3.05, 404);
  // note: tableState pushed directly; we need empty at index 5, so pop and reorder
  const mesa = states.pop();

  /* 5 — vaso vacío: one big empty jar, aroma ripples in clay */
  {
    const rnd = mulberry32(505);
    let k = 0;
    pStore(k, 0, -0.05, 0); qStore(k, yawQ(0.35), 2.55); k++;
    const rings = 13, per = Math.floor((count - 1) / rings);
    for (let ring = 0; ring < rings; ring++) {
      const radius = 3.05 + ring * 0.5;
      for (let j = 0; j < per; j++) {
        const a = (j / per) * Math.PI * 2 + ring * 0.39;
        const tx = -Math.sin(a), tz = Math.cos(a);
        dir.set(tx, 0.04 * Math.sin(j * 2.3 + ring), tz).normalize();
        q.setFromUnitVectors(UP, dir);
        const s = 0.235 + rnd() * 0.045;
        pStore(k, Math.cos(a) * radius, 0.03 + rnd() * 0.05, Math.sin(a) * radius);
        qStore(k, q, s);
        k++;
      }
    }
    finish(5, k, 0.05);
  }
  states.push(mesa);

  return states;
}

function buildDelays(states, count) {
  const rnd = mulberry32(777);
  const delays = [];
  for (let s = 0; s < states.length - 1; s++) {
    const d = new Float32Array(count);
    const src = states[s];
    for (let i = 0; i < count; i++) {
      const x = src.P[i * 3], z = src.P[i * 3 + 2];
      if (s === 0) d[i] = rnd();
      else if (s === 1) d[i] = clamp((z + 7.5) / 11, 0, 1) * 0.7 + rnd() * 0.3;
      else if (s === 2) d[i] = clamp((z + 11) / 16, 0, 1) * 0.75 + rnd() * 0.25;
      else if (s === 3) d[i] = clamp((z + 6) / 12, 0, 1) * 0.6 + rnd() * 0.4;
      else if (s === 4) d[i] = clamp((Math.atan2(z, x) + Math.PI) / (Math.PI * 2), 0, 1) * 0.55 + rnd() * 0.45;
      else d[i] = rnd();
    }
    delays.push(d);
  }
  return delays;
}

/* -------------------------------------------------------------- the world */

export class MoutaiWorld {
  constructor({ canvas, hdriUrl, assetBase = "/assets/", quality = "high", aroma = "vainilla" }) {
    this.canvas = canvas;
    this.hdriUrl = hdriUrl;
    this.assetBase = assetBase;
    this.quality = quality;
    this.high = quality === "high";
    this.count = this.high ? 720 : 360;
    this.sections = null;
    this.aroma = aroma;
    this.aromaOrbit = 0;
    this.targetOrbit = 0;
    this.pointer = new THREE.Vector2(0, 0);
    this.pointerSmooth = new THREE.Vector2(0, 0);
    this.scroll = { state: 0, t: 0, hold: 0 };
    this.debugState = null;
    this.now = 0;
    this.time = 0;
    this.running = false;
    this.last = 0;
    this.visible = true;
    this._onPointer = (ev) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1);
    };
    this._onVisibility = () => { this.hidden = document.hidden; this.last = 0; };
    this._tick = this._tick.bind(this);
  }

  async init() {
    const { canvas } = this;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.shadowMap.enabled = this.high;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.high ? 1.75 : 1.3);
    this.renderer.setPixelRatio(this.dpr);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x24110a, 0.034);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 160);

    // image-based light: a real studio HDRI (CC0, Poly Haven) captured through PMREM
    const hdr = await new HDRLoader().loadAsync(this.hdriUrl);
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(hdr).texture;
    this.scene.environmentIntensity = 0.44;
    hdr.dispose();
    pmrem.dispose();

    // lights
    this.key = new THREE.DirectionalLight(0xffd6a6, 3.4);
    this.key.position.set(-6.5, 9.5, 7.5);
    if (this.high) {
      this.key.castShadow = true;
      this.key.shadow.mapSize.set(2048, 2048);
      this.key.shadow.camera.left = -8; this.key.shadow.camera.right = 8;
      this.key.shadow.camera.top = 9; this.key.shadow.camera.bottom = -5;
      this.key.shadow.camera.near = 1; this.key.shadow.camera.far = 34;
      this.key.shadow.bias = -0.0004;
      this.key.shadow.normalBias = 0.03;
      this.key.shadow.radius = 4;
    }
    this.scene.add(this.key);
    this.rim = new THREE.DirectionalLight(0xff6f3f, 2.0);
    this.rim.position.set(6, 5, -6);
    this.scene.add(this.rim);
    this.hemi = new THREE.HemisphereLight(0xffd7ad, 0x160a06, 0.46);
    this.scene.add(this.hemi);
    this.spot = new THREE.SpotLight(0xffd8a8, 0, 34, 0.62, 0.88, 1.3);
    this.spot.position.set(0, 9.5, 2.4);
    this.spot.target.position.set(0, 0.8, 0);
    this.scene.add(this.spot, this.spot.target);
    this.tunnelLight = new THREE.PointLight(0xff9a45, 0, 30, 1.5);
    this.tunnelLight.position.set(0, 1.85, -12.5);
    this.scene.add(this.tunnelLight);

    // floor and table
    const earth = makeEarthMaterial(8);
    earth.color.set("#573625");
    earth.envMapIntensity = 0.05;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), earth);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.06;
    this.scene.add(this.ground);

    // sunrise glow plates: two soft additive veils behind the cast so depth reads as air, not black
    const glowTex = (stops) => {
      const [gc, gg] = canvas2d(512, 512);
      const rg = gg.createRadialGradient(256, 256, 0, 256, 256, 256);
      stops.forEach(([at, color]) => rg.addColorStop(at, color));
      gg.fillStyle = rg; gg.fillRect(0, 0, 512, 512);
      const t = new THREE.CanvasTexture(gc); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const haloMat = new THREE.MeshBasicMaterial({
      map: glowTex([[0, "rgba(255,160,82,0.72)"], [0.28, "rgba(214,94,38,0.34)"], [0.62, "rgba(110,32,14,0.09)"], [1, "rgba(0,0,0,0)"]]),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, opacity: 0.9,
    });
    const coreMat = haloMat.clone();
    coreMat.map = glowTex([[0, "rgba(255,204,136,0.6)"], [0.3, "rgba(255,118,48,0.28)"], [0.7, "rgba(140,38,16,0.05)"], [1, "rgba(0,0,0,0)"]]);
    this.glowHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMat);
    this.glowCore = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), coreMat);
    this.glowHalo.renderOrder = -2;
    this.glowCore.renderOrder = -1;
    this.scene.add(this.glowHalo, this.glowCore);

    this.table = new THREE.Group();
    const tableMat = makeLacquerMaterial({ color: "#2b0b08" });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, 0.18, 120), tableMat);
    disc.position.y = -0.09;
    disc.receiveShadow = true;
    this.table.add(disc);
    const lazyMat = makeLacquerMaterial({ color: "#3a0d09" });
    const lazy = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.07, 120), lazyMat);
    lazy.position.y = 0.0;
    lazy.receiveShadow = true;
    this.table.add(lazy);
    const gold = new THREE.MeshStandardMaterial({ color: "#caa055", roughness: 0.32, metalness: 0.92, envMapIntensity: 1.0 });
    const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.022, 8, 120), gold);
    rimTorus.rotation.x = Math.PI / 2;
    rimTorus.position.y = 0.036;
    this.table.add(rimTorus);
    const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(5.22, 0.03, 8, 140), gold);
    outerTorus.rotation.x = Math.PI / 2;
    outerTorus.position.y = 0.006;
    this.table.add(outerTorus);
    this.scene.add(this.table);

    // the bottle
    this.bottle = createBottle({ anisotropy: Math.min(8, this.renderer.capabilities.getMaxAnisotropy()) });
    this.scene.add(this.bottle);

    // the cast
    this.jarGeo = createJarGeometry();
    this.jarMat = makeJarMaterial(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
    this.cast = new THREE.InstancedMesh(this.jarGeo, this.jarMat, this.count);
    this.cast.frustumCulled = false;
    this.cast.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.cast);
    // subtle per-jar tone variation
    const rnd = mulberry32(42);
    const col = new THREE.Color();
    for (let i = 0; i < this.count; i++) {
      const v = 0.82 + rnd() * 0.3;
      col.setRGB(v, v * (0.94 + rnd() * 0.08), v * (0.88 + rnd() * 0.1));
      this.cast.setColorAt(i, col);
    }
    this.cast.instanceColor.needsUpdate = true;

    // drifting dust / grain
    this._makeDust();

    // giant chapter word
    this.backword = createBackword();
    this.scene.add(this.backword.mesh);
    this.wordShown = null;

    // motion scratch
    this.dummy = new THREE.Object3D();
    this.qa = new THREE.Quaternion(); this.qb = new THREE.Quaternion();
    this.va = new THREE.Vector3(); this.vb = new THREE.Vector3();
    this.ta = new THREE.Vector3(); this.tb = new THREE.Vector3();
    this.camPos = new THREE.Vector3(); this.camTarget = new THREE.Vector3();
    this.tmp = new THREE.Vector3();

    this._layout(true);
    this.resize();
    this._bind();
    this.pose(0, true);
    this.render();
    await new Promise((r) => requestAnimationFrame(() => r()));
  }

  _layout(rebuild = false) {
    const w = window.innerWidth, h = window.innerHeight;
    this.portrait = w / h < 0.82;
    this.states = buildStates(this.count, this.portrait);
    this.delays = buildDelays(this.states, this.count);
    if (rebuild) this.pointerSmooth.set(0, 0);
  }

  _makeDust() {
    const n = this.high ? 320 : 160;
    const rnd = mulberry32(2026);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rnd() - 0.5) * 22;
      pos[i * 3 + 1] = 0.2 + rnd() * 7;
      pos[i * 3 + 2] = -14 + rnd() * 22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const [c, g] = canvas2d(64, 64);
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(255,224,170,1)");
    rg.addColorStop(0.35, "rgba(255,190,110,0.55)");
    rg.addColorStop(1, "rgba(255,170,80,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.PointsMaterial({ map: tex, size: 0.085, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  _bind() {
    window.addEventListener("pointermove", this._onPointer, { passive: true });
    document.addEventListener("visibilitychange", this._onVisibility);
    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize, { passive: true });
    if ("IntersectionObserver" in window) {
      this._io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
        this.last = 0;
      }, { threshold: 0.01 });
      this._io.observe(this.canvas.parentElement || this.canvas);
    }
  }

  setSections(sections) { this.sections = sections; }
  setAroma(orbit) { this.targetOrbit = orbit; }

  /** Lock to a chapter for poster captures: `?state=3&hold=0.5`. */
  setDebugState(state, hold = 0.45) {
    this.debugState = state == null ? null : { state, hold };
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const wasPortrait = this.portrait;
    this.portrait = w / h < 0.82;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const nextDpr = Math.min(window.devicePixelRatio || 1, this.high ? 1.75 : 1.3);
    if (nextDpr !== this.dpr) { this.dpr = nextDpr; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); }
    this.camera.updateProjectionMatrix();
    if (wasPortrait !== this.portrait && this.states) {
      this._layout();
      this.now = this.scroll.state + this.scroll.t;
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = 0;
    this.renderer.setAnimationLoop(this._tick);
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  _tick(ms) {
    if (!this.running) return;
    if (this.hidden || !this.visible) return;
    const t = ms / 1000;
    const dt = this.last ? clamp(t - this.last, 0.001, 0.05) : 0.016;
    this.last = t;
    this.time += dt;
    // reading scroll each frame is cheap and avoids stale offsets after resize
    if (this.debugState != null) {
      this.scroll = { state: this.debugState.state, t: 0, hold: this.debugState.hold };
    } else if (this.sections && this.sections.length) {
      this.scroll = readJourney(this.sections);
    } else {
      this.scroll = { state: 0, t: 0, hold: 0.2 };
    }
    this.pointerSmooth.x += (this.pointer.x - this.pointerSmooth.x) * Math.min(1, dt * 3.2);
    this.pointerSmooth.y += (this.pointer.y - this.pointerSmooth.y) * Math.min(1, dt * 3.2);
    this.aromaOrbit += (this.targetOrbit - this.aromaOrbit) * Math.min(1, dt * 2.2);
    this.pose(dt, false);
    this.scene.updateMatrixWorld();
    this.render();
  }

  render() { this.renderer.render(this.scene, this.camera); }

  /** Advance camera, cast, bottle, type and lights for the current scroll state. */
  pose(dt, instant) {
    const { state, t, hold } = this.scroll;
    const N = CHAPTERS.length;
    const from = clamp(state, 0, N - 1);
    const to = Math.min(from + 1, N - 1);
    const et = ease(clamp(t, 0, 1));
    const goal = from + clamp(t, 0, 1);
    if (instant) this.now = goal;
    else {
      const k = 1 - Math.exp(-dt * 8.5);
      if (Math.abs(goal - this.now) > 2.2) this.now = goal;
      else this.now += (goal - this.now) * k;
    }
    const now = clamp(this.now, 0, N - 1);
    const cf = Math.min(Math.floor(now + 1e-4), N - 1);
    const ct = Math.min(cf + 1, N - 1);
    let trans = clamp(now - cf, 0, 1);
    if (trans < 0.0005) trans = 0;

    // ---------- cast
    const src = this.states[cf], dst = this.states[ct];
    const delay = this.delays[Math.min(cf, this.delays.length - 1)];
    const spread = 0.4;
    const lift = 1.9;
    const sd = this.dummy, qa = this.qa, qb = this.qb, va = this.va, vb = this.vb;
    const sx = src.P, sy = src.S, sq = src.Q, dx = dst.P, dy = dst.S, dq = dst.Q;
    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3, i4 = i * 4;
      va.set(sx[i3], sx[i3 + 1], sx[i3 + 2]);
      sd.scale.set(sy[i3], sy[i3 + 1], sy[i3 + 2]);
      qa.set(sq[i4], sq[i4 + 1], sq[i4 + 2], sq[i4 + 3]);
      if (trans > 0) {
        const d = delay[i];
        const k = ease(clamp((trans - d * spread) / (1 - spread), 0, 1));
        if (k > 0) {
          vb.set(dx[i3], dx[i3 + 1], dx[i3 + 2]);
          va.lerp(vb, k);
          const arc = Math.sin(k * Math.PI);
          const n1 = Math.sin(i * 12.9898) * 0.5 + 0.5;
          const n2 = Math.sin(i * 78.233) * 0.5 + 0.5;
          va.x += arc * (n1 - 0.35) * lift;
          va.y += arc * (0.3 + n2 * 0.8) * lift * 0.75;
          va.z += arc * (Math.abs(Math.sin(i * 39.346)) * 0.7 + 0.25) * lift;
          qb.set(dq[i4], dq[i4 + 1], dq[i4 + 2], dq[i4 + 3]);
          qa.slerp(qb, k);
          sd.scale.set(
            lerp(sy[i3], dy[i3], k),
            lerp(sy[i3 + 1], dy[i3 + 1], k),
            lerp(sy[i3 + 2], dy[i3 + 2], k)
          );
        }
      }
      sd.position.copy(va);
      sd.quaternion.copy(qa);
      sd.updateMatrix();
      this.cast.setMatrixAt(i, sd.matrix);
    }
    this.cast.instanceMatrix.needsUpdate = true;

    // ---------- table appears only for the two table formations
    const tableK = (s) => (s === 4 || s === 6 ? 1 : 0);
    let tk;
    if (trans === 0) tk = tableK(cf);
    else if (tableK(cf) !== tableK(ct)) {
      const rising = tableK(cf) < tableK(ct);
      const a = rising ? (trans - 0.26) / 0.62 : trans / 0.5;
      tk = tableK(cf) + (tableK(ct) - tableK(cf)) * ease(clamp(a, 0, 1));
    } else tk = tableK(cf);
    this.table.visible = tk > 0.02;
    if (this.table.visible) {
      const s = 0.02 + 0.98 * tk;
      this.table.scale.set(s, 1, s);
    }

    // ---------- bottle keyframes
    const bf = CHAPTERS[cf][this.portrait && CHAPTERS[cf].bottleM ? "bottleM" : "bottle"];
    const btCfg = CHAPTERS[ct][this.portrait && CHAPTERS[ct].bottleM ? "bottleM" : "bottle"];
    const bk = smooth(clamp(trans, 0, 1));
    const bpos = this.camPos; // reuse scratch (careful: overwritten below)
    const bx = lerp(bf.pos[0], btCfg.pos[0], bk);
    const by = lerp(bf.pos[1], btCfg.pos[1], bk) + Math.sin(bk * Math.PI) * 0.55;
    const bz = lerp(bf.pos[2], btCfg.pos[2], bk);
    const bs = lerp(bf.scale, btCfg.scale, bk);
    const brot = lerp(bf.rotY, btCfg.rotY, bk);
    this.bottle.position.set(bx, by, bz);
    this.bottle.scale.setScalar(Math.max(0.0001, bs));
    this.bottle.visible = bs > 0.02;
    const idleTurn = (cf === 4 || cf === 6 ? Math.sin(this.time * 0.22) * 0.09 : cf === 0 ? Math.sin(this.time * 0.3) * 0.035 : 0);
    this.bottle.rotation.y = brot + idleTurn + this.pointerSmooth.x * (cf === 0 ? 0.1 : 0.04);
    this.bottle.rotation.z = Math.sin(this.time * 0.35) * 0.006 + this.pointerSmooth.x * 0.012;
    if (this.bottle.userData.blob) {
      const onTable = (cf === 4 || cf === 6 || cf === 3) && bs > 0.5;
      this.bottle.userData.blob.material.opacity = onTable ? 0.72 : 0.55;
    }

    // ---------- word plane
    const wf = CHAPTERS[cf][this.portrait && CHAPTERS[cf].wpM ? "wpM" : "wp"];
    const wtCfg = CHAPTERS[ct][this.portrait && CHAPTERS[ct].wpM ? "wpM" : "wp"];
    const wk = smooth(clamp(trans * 1.35, 0, 1));
    // the word switches at the visual midpoint of the cut
    const shown = (cf === 6 || trans < 0.42) ? cf : ct;
    if (this.wordShown !== shown) {
      const ch = CHAPTERS[shown];
      this.backword.paint({ word: ch.word, font: ch.wordFont });
      this.wordShown = shown;
    }
    this.tmp.set(lerp(wf.x, wtCfg.x, wk), lerp(wf.y, wtCfg.y, wk), lerp(wf.z, wtCfg.z, wk));
    this.backword.mesh.position.copy(this.tmp);
    this.backword.mesh.scale.set(lerp(wf.w, wtCfg.w, wk), lerp(wf.w, wtCfg.w, wk) / 2, 1);
    this.backword.mesh.quaternion.copy(this.camera.quaternion);
    const WORDO = [0.66, 0.7, 0.72, 0.68, 0.52, 0.58, 0.58];
    this.backword.mat.opacity = lerp(WORDO[cf], WORDO[ct], et);

    // ---------- glow veils
    const HX = [1.15, 0.0, 0.0, 0.0, 0.0, 0.0, 0.5], HY = [3.2, 2.5, 1.85, 2.7, 2.4, 2.8, 2.6], HZ = [-20, -16, -15, -12.2, -7.5, -8, -7.5], HW = [30, 28, 15, 14, 21, 21, 21], HH = [18, 14, 11, 11, 12, 13, 13], HO = [0.82, 0.8, 0.7, 0.68, 0.36, 0.58, 0.46];
    const CX = [1.4, 0.0, 0.0, 0.0, 0.0, 0.0, 0.4], CY = [2.35, 1.25, 1.85, 1.85, 1.8, 1.6, 1.9], CZ = [-19, -15, -14.2, -12, -7.2, -7.8, -7.2], CW = [10, 14, 8, 8, 11, 11, 11], CH = [10, 9, 8, 8.5, 7.5, 8, 8], CO = [0.52, 0.52, 0.5, 0.55, 0.34, 0.46, 0.36];
    this.tmp.set(lerp(HX[cf], HX[ct], et), lerp(HY[cf], HY[ct], et), lerp(HZ[cf], HZ[ct], et));
    this.glowHalo.position.copy(this.tmp);
    const hw = lerp(HW[cf], HW[ct], et), hh = lerp(HH[cf], HH[ct], et);
    this.glowHalo.scale.set(hw, hh, 1);
    this.glowHalo.quaternion.copy(this.camera.quaternion);
    this.glowHalo.material.opacity = lerp(HO[cf], HO[ct], et);
    this.tmp.set(lerp(CX[cf], CX[ct], et), lerp(CY[cf], CY[ct], et), lerp(CZ[cf], CZ[ct], et));
    this.glowCore.position.copy(this.tmp);
    this.glowCore.scale.set(lerp(CW[cf], CW[ct], et), lerp(CH[cf], CH[ct], et), 1);
    this.glowCore.quaternion.copy(this.camera.quaternion);
    this.glowCore.material.opacity = lerp(CO[cf], CO[ct], et);

    // ---------- camera
    const cfc = CHAPTERS[cf][this.portrait ? "camM" : "cam"];
    const ctc = CHAPTERS[ct][this.portrait ? "camM" : "cam"];
    // camera base for a chapter: blend config, then apply this chapter's hold motion
    const holdF = cf === from ? hold : 1;
    const pos = this.camPos, tgt = this.camTarget;
    const hf = cf === 4 || cf === 6 ? 0 : holdF;
    const baseX = cfc.pos[0] + (cfc.hold?.dx ?? 0) * hf * (cf === 1 ? 1 : 1);
    const baseY = cfc.pos[1] + (cfc.hold?.dy ?? 0) * hf;
    const baseZ = cfc.pos[2] + (cfc.hold?.dz ?? 0) * hf;
    const tx = cfc.target[0] + (cfc.hold?.dtx ?? 0) * hf;
    const tz = cfc.target[2] + (cfc.hold?.dtz ?? 0) * hf;
    // transition base (without hold) vs next
    const p0x = cfc.pos[0], p0y = cfc.pos[1], p0z = cfc.pos[2], t0x = cfc.target[0], t0z = cfc.target[2];
    const p1x = ctc.pos[0], p1y = ctc.pos[1], p1z = ctc.pos[2], t1x = ctc.target[0], t1z = ctc.target[2];
    pos.set(lerp(baseX, p1x, et), lerp(baseY, p1y, et), lerp(baseZ, p1z, et));
    tgt.set(lerp(tx, t1x, et), lerp(cfc.target[1], ctc.target[1], et), lerp(tz, t1z, et));
    const fov = lerp(cfc.fov, ctc.fov, et);

    // orbit (table / aroma / pointer)
    const orbitBase = cfc.orbit ?? 0;
    const orbitHold = (cfc.hold?.orbit ?? 0) * holdF;
    const aromaO = (cf === 4 ? this.aromaOrbit : cf === 6 ? this.aromaOrbit * 0.35 : 0) * (1 - et);
    const angle = orbitBase + orbitHold * et * 0 + orbitHold + aromaO + this.pointerSmooth.x * (cfc.parallax ?? 0.06);
    if (cf === 4 || cf === 6 || trans > 0) {
      const ox = pos.x - tgt.x, oz = pos.z - tgt.z;
      const c = Math.cos(angle), s = Math.sin(angle);
      pos.x = tgt.x + ox * c - oz * s;
      pos.z = tgt.z + ox * s + oz * c;
    }
    // pointer parallax (gentle, clamped)
    const par = cfc.parallax ?? 0.28;
    pos.x += this.pointerSmooth.x * par * (this.portrait ? 0.35 : 1);
    pos.y += -this.pointerSmooth.y * par * 0.45;
    tgt.x += this.pointerSmooth.x * par * 0.22;
    // idle breath
    pos.y += Math.sin(this.time * 0.42) * 0.035;
    this.camera.position.copy(pos);
    this.camera.fov = fov;
    this.camera.lookAt(tgt);
    this.camera.updateProjectionMatrix();

    // ---------- lights, fog, exposure (blended per state)
    const KEY = [3.5, 4.2, 2.5, 2.9, 3.2, 3.5, 3.1];
    const RIM = [2.0, 1.35, 3.0, 2.3, 2.1, 1.6, 2.3];
    const SPOT = [0, 0, 0, 0, 320, 260, 210];
    const FOG = [0.033, 0.043, 0.030, 0.037, 0.023, 0.027, 0.022];
    const TUN = [0, 0, 55, 0, 0, 0, 0];
    const mix = (arr) => lerp(arr[cf], arr[ct], et);
    this.key.intensity = mix(KEY);
    this.rim.intensity = mix(RIM);
    this.spot.intensity = mix(SPOT);
    this.tunnelLight.intensity = mix(TUN);
    this.scene.fog.density = mix(FOG);
    this.scene.environmentIntensity = lerp(0.44, 0.38, clamp((cf - 3) / 3, 0, 1));
    this.rim.color.setHSL(lerp(0.035, 0.028, et), 0.95, 0.56);
    this.dust.material.opacity = lerp(0.5, 0.3, clamp((cf - 3) / 3, 0, 1));
    this.dust.position.y = Math.sin(this.time * 0.12) * 0.15;
    this.dust.rotation.y = this.time * 0.008;

    // the table spotlight should follow the bottle a little
    this.spot.position.x = this.pointerSmooth.x * 0.8;
  }

  dispose() {
    this.stop();
    window.removeEventListener("pointermove", this._onPointer);
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("visibilitychange", this._onVisibility);
    this._io?.disconnect();
    this.renderer?.dispose();
  }
}
