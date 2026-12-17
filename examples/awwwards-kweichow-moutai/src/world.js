// "El servicio de porcelana": one rotating table, 53 porcelain cups and one bottle.
// Every chapter is a new formation of the same cast; scroll turns the table and moves the camera.
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import {
  canvas2d, createBottle, createCupParts, createDropletGeometry, createRiver, createWispTexture,
  makeTableMaterial, makePoolTexture, makeShadowTexture, mulberry32, paintPlate, createLiquidMaterial,
} from "./art.js";
import { BOTTLE, BOTTLE_M, CHAPTERS, YAW0, YAW_HOLD } from "./chapters.js";

const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);
const COUNT = 53;
const PLATE_TOP = 0.022;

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

/* --------------------------------------------------------------- formations */

function buildCupStates() {
  const states = [];
  const P = new Float32Array(COUNT * 3), Q = new Float32Array(COUNT * 4), S = new Float32Array(COUNT * 3);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), axis = new THREE.Vector3();
  const put = (i, x, y, z, quat, s) => {
    P.set([x, y, z], i * 3);
    Q.set([quat.x, quat.y, quat.z, quat.w], i * 4);
    S.set([s, s, s], i * 3);
  };
  const upright = (yaw = 0) => q.setFromEuler(e.set(0, yaw, 0));
  const finish = () => states.push({ P: P.slice(), Q: Q.slice(), S: S.slice() });

  /* 0 — la mesa puesta: the flat-lay arc from the approved comp */
  {
    const arc = [[-1.53, 1.55], [-0.64, 2.26], [0.47, 2.47], [1.55, 2.05], [2.35, 1.18], [2.66, -0.02], [1.88, -1.29]];
    const rnd = mulberry32(7);
    for (let i = 0; i < COUNT; i++) {
      if (i < 7) put(i, arc[i][0], PLATE_TOP, arc[i][1], upright(rnd() * Math.PI * 2), 0.9);
      else put(i, 0, -4, 0, upright(0), 0.0001);
    }
    finish();
  }

  /* 1 — la botella: seven cups in the well, two cobalt rings around the bottle */
  const rings = (yInner, offset = 0) => {
    const rnd = mulberry32(101);
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + (i / 7) * Math.PI * 2 + offset;
      put(i, Math.cos(a) * 1.96, yInner, Math.sin(a) * 1.96, upright(rnd() * 6.28), 0.94);
    }
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.1 + offset;
      put(7 + i, Math.cos(a) * 3.24, yInner, Math.sin(a) * 3.24, upright(rnd() * 6.28), 0.8);
    }
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + 0.2 + offset;
      put(25 + i, Math.cos(a) * 4.06, yInner, Math.sin(a) * 4.06, upright(rnd() * 6.28), 0.7);
    }
  };
  { rings(PLATE_TOP, 0); finish(); }

  /* 2 — las siete copas: seven large cups in a flight, a fan of 46 cups behind */
  {
    const rnd = mulberry32(202);
    for (let i = 0; i < 7; i++) {
      const x = -3.9 + i * 1.3;
      const z = 2.82 - 0.7 * Math.pow(x / 3.9, 2);
      put(i, x, PLATE_TOP, z, upright((rnd() - 0.5) * 0.22), 1.1);
    }
    const fan = [[14, 1.95, 2.0, 0.62], [16, 2.95, 2.1, 0.72], [16, 3.95, 2.05, 0.82]];
    let idx = 7;
    for (const [n, radius, span, s] of fan) {
      for (let j = 0; j < n; j++) {
        const a = -span + (j / (n - 1)) * span * 2;
        put(idx, Math.sin(a) * radius, PLATE_TOP, -Math.cos(a) * radius, upright(rnd() * 6.28), s);
        idx++;
      }
    }
    finish();
  }

  /* 3 — el agua: 53 cups become stepping stones on the Chishui river curve */
  {
    const rnd = mulberry32(303);
    for (let i = 0; i < COUNT; i++) {
      const col = Math.floor(i / 3), row = (i % 3) - 1;
      const z = -5.75 + col * 0.675 + (rnd() - 0.5) * 0.09;
      const center = 1.95 * Math.sin(z * 0.56) + 0.4 * Math.sin(z * 1.3);
      const x = center + row * 0.78 + (rnd() - 0.5) * 0.12;
      put(i, x, PLATE_TOP, z, upright(rnd() * 6.28), 0.72 + rnd() * 0.08);
    }
    finish();
  }

  /* 4 — el brindis: all 53 cups rise and lean toward the centre */
  {
    const rnd = mulberry32(404);
    const place = (i, n, radius, s, lift, tilt, phase) => {
      const a = (i / n) * Math.PI * 2 + phase;
      const y = PLATE_TOP + lift + 0.1 * Math.sin(i * 1.9);
      axis.set(-Math.sin(a), 0, Math.cos(a));
      q.setFromAxisAngle(axis, tilt).multiply(new THREE.Quaternion().setFromEuler(e.set(0, rnd() * 6.28, 0)));
      put(i, Math.cos(a) * radius, y, Math.sin(a) * radius, q, s);
    };
    for (let i = 0; i < 7; i++) place(i, 7, 1.92, 0.94, 0.28, 0.26, 0.2);
    for (let i = 0; i < 18; i++) place(7 + i, 18, 3.16, 0.8, 0.46, 0.3, 0.1);
    for (let i = 0; i < 28; i++) place(25 + i, 28, 4.02, 0.7, 0.62, 0.34, 0.2);
    finish();
  }

  /* 5 — vaso vacío: a golden-angle spiral of empty cups */
  {
    for (let i = 0; i < COUNT; i++) {
      const a = i * 2.39996323;
      const r = 0.48 * Math.sqrt(i);
      put(i, Math.cos(a) * r, PLATE_TOP, Math.sin(a) * r, upright(a * 0.37), 0.62 + 0.24 * (i / (COUNT - 1)));
    }
    finish();
  }

  /* 6 — la mesa está puesta: the service assembled again for the reservation */
  { rings(PLATE_TOP, 0.42); finish(); }

  return states;
}

/* ------------------------------------------------------------------- world */

export class PorcelainWorld {
  constructor({ canvas, hdriUrl, quality = "high", aroma = "vainilla" }) {
    this.canvas = canvas;
    this.hdriUrl = hdriUrl;
    this.high = quality === "high";
    this.sections = null;
    this.debugState = null;
    this.scroll = { state: 0, t: 0, hold: 0 };
    this.now = 0;
    this.time = 0;
    this.running = false;
    this.last = 0;
    this.visible = true;
    this.hidden = false;
    this.portrait = window.innerWidth / window.innerHeight < 0.82;
    this.pointer = new THREE.Vector2();
    this.pointerSmooth = new THREE.Vector2();
    this.aromaYawTarget = 0;
    this.aromaYaw = 0;
    this.spinExtra = 0;
    this.spinAnim = null;
    this._onPointer = (ev) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1);
    };
    this._onVisibility = () => { this.hidden = document.hidden; this.last = 0; };
    this._tick = this._tick.bind(this);
  }

  async init() {
    await (document.fonts?.ready ?? Promise.resolve());
    const { canvas } = this;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.shadowMap.enabled = this.high;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.high ? 1.75 : 1.3);
    this.renderer.setPixelRatio(this.dpr);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#06152c");
    this.scene.fog = new THREE.Fog(0x06152c, 30, 95);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 160);

    const hdr = await new HDRLoader().loadAsync(this.hdriUrl);
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(hdr).texture;
    this.scene.environmentIntensity = 0.24;
    hdr.dispose(); pmrem.dispose();

    // lights: warm key from upper-left casts the shadows; a cool cobalt rim separates porcelain from glaze
    this.key = new THREE.DirectionalLight(0xfff0da, 1.45);
    this.key.position.set(-7, 16, 8);
    if (this.high) {
      this.key.castShadow = true;
      this.key.shadow.mapSize.set(2048, 2048);
      Object.assign(this.key.shadow.camera, { left: -8, right: 8, top: 9, bottom: -8, near: 1, far: 42 });
      this.key.shadow.bias = -0.00035;
      this.key.shadow.normalBias = 0.025;
      this.key.shadow.radius = 3.5;
      this.key.shadow.camera.updateProjectionMatrix();
    }
    this.scene.add(this.key, this.key.target);
    this.fill = new THREE.DirectionalLight(0xfff4e4, 0.35);
    this.fill.position.set(3, 7, 10);
    this.scene.add(this.fill);
    this.rim = new THREE.DirectionalLight(0x7fb4ff, 0.45);
    this.rim.position.set(7, 6, -7);
    this.scene.add(this.rim);
    this.hemi = new THREE.HemisphereLight(0xe7f0ff, 0x0a1932, 0.12);
    this.scene.add(this.hemi);
    this.spot = new THREE.SpotLight(0xffd6a0, 0, 36, 0.66, 0.9, 1.3);
    this.spot.position.set(0.5, 12, 2.5);
    this.spot.target.position.set(0, 0.6, 0);
    this.scene.add(this.spot, this.spot.target);
    this.amberLight = new THREE.PointLight(0xffb056, 0, 14, 1.6);
    this.amberLight.position.set(0, 2.6, 0.4);
    this.scene.add(this.amberLight);

    // cobalt glaze table: matte velvet-blue cloth of glaze, a big pool of light around the plate
    const tableMat = makeTableMaterial(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
    this.tablePlane = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), tableMat);
    this.tablePlane.rotation.x = -Math.PI / 2;
    this.tablePlane.position.y = 0;
    this.tablePlane.receiveShadow = true;
    this.scene.add(this.tablePlane);
    this.pool = new THREE.Mesh(
      new THREE.CircleGeometry(13, 72),
      new THREE.MeshBasicMaterial({ map: makePoolTexture(), transparent: true, depthWrite: false, toneMapped: true, opacity: 0.95 })
    );
    this.pool.rotation.x = -Math.PI / 2;
    this.pool.position.set(1.6, 0.004, 0.25);
    this.scene.add(this.pool);

    // everything on the table turns together: the lazy Susan
    this.tableGroup = new THREE.Group();
    this.scene.add(this.tableGroup);

    // the giant charger plate
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const plateTex = new THREE.CanvasTexture(paintPlate(2048));
    plateTex.colorSpace = THREE.SRGBColorSpace;
    plateTex.anisotropy = aniso;
    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: "#f4f0e7", roughness: 0.26, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.2,
      sheen: 0.2, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.5, envMapIntensity: 0.3,
    });
    this.plateMat = porcelainMat;
    this.plateTop = new THREE.Mesh(
      new THREE.CircleGeometry(4.65, 160),
      new THREE.MeshPhysicalMaterial({ map: plateTex, roughness: 0.19, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.14, envMapIntensity: 0.36 })
    );
    this.plateTop.rotation.x = -Math.PI / 2;
    this.plateTop.position.y = PLATE_TOP;
    this.plateTop.receiveShadow = true;
    this.tableGroup.add(this.plateTop);
    const plateBase = new THREE.Mesh(new THREE.CylinderGeometry(4.64, 4.5, PLATE_TOP - 0.005, 120), porcelainMat);
    plateBase.position.y = (PLATE_TOP - 0.005) / 2;
    plateBase.castShadow = true;
    this.tableGroup.add(plateBase);
    const plateLip = new THREE.Mesh(new THREE.TorusGeometry(4.63, 0.035, 8, 160), porcelainMat);
    plateLip.rotation.x = Math.PI / 2;
    plateLip.position.y = PLATE_TOP;
    this.tableGroup.add(plateLip);

    // the bottle
    this.bottle = createBottle({ anisotropy: aniso });
    this.tableGroup.add(this.bottle);

    // 53 cups: four small instanced systems sharing one set of matrices
    const parts = createCupParts();
    this.cupMat = new THREE.MeshPhysicalMaterial({ color: "#f7f3ea", roughness: 0.17, metalness: 0, clearcoat: 0.72, clearcoatRoughness: 0.14, envMapIntensity: 0.42 });
    this.cobaltMat = new THREE.MeshPhysicalMaterial({ color: "#163a74", roughness: 0.25, metalness: 0.04, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.3 });
    this.liquidMat = createLiquidMaterial(aniso);
    const mkCups = (geo, mat, cast = false) => {
      const m = new THREE.InstancedMesh(geo, mat, COUNT);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = cast; m.receiveShadow = false; m.frustumCulled = false;
      this.tableGroup.add(m);
      return m;
    };
    this.cupBody = mkCups(parts.body, this.cupMat, true);
    this.cupSaucer = mkCups(parts.saucer, this.cupMat, true);
    this.cupRim = mkCups(parts.rim, this.cobaltMat, false);
    this.cupRing = mkCups(parts.saucerRing, this.cobaltMat, false);
    this.cupBand = mkCups(parts.band, this.cobaltMat, false);
    this.cupLiquid = mkCups(parts.liquid, this.liquidMat, false);
    const shadowTex = makeShadowTexture();
    this.cupShadow = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.86, 1.86).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.62 }),
      COUNT
    );
    this.cupShadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cupShadow.frustumCulled = false;
    this.cupShadow.renderOrder = 1;
    this.tableGroup.add(this.cupShadow);
    this.bottleBlob = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 5.5).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 })
    );
    this.bottleBlob.renderOrder = 1;
    this.tableGroup.add(this.bottleBlob);

    // amber droplets for the toast
    this.drops = new THREE.InstancedMesh(
      createDropletGeometry(),
      new THREE.MeshPhysicalMaterial({ color: "#e0a044", roughness: 0.05, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03, emissive: new THREE.Color("#6a3b08"), emissiveIntensity: 0.45, envMapIntensity: 1.3 }),
      COUNT
    );
    this.drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.drops.frustumCulled = false;
    this.tableGroup.add(this.drops);

    // the Chishui river ribbon
    this.river = createRiver();
    this.tableGroup.add(this.river);

    // aroma / dust particles drifting over the table
    this._makeDust();

    // steam wisps (camera-facing planes; mostly visible in the 3/4 chapters)
    this.wisps = [];
    const wispTex = createWispTexture();
    const wispMat = () => new THREE.MeshBasicMaterial({ map: wispTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false, side: THREE.DoubleSide });
    const wispPos = [[-1.9, 1.8, -0.4], [1.5, 2.0, -0.9], [0.3, 2.2, 1.0], [2.9, 1.7, 0.5]];
    for (const p of wispPos) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 3.3), wispMat());
      m.position.set(...p);
      m.renderOrder = 4;
      this.scene.add(m);
      this.wisps.push(m);
    }

    // scratch objects
    this.dummy = new THREE.Object3D();
    this.qa = new THREE.Quaternion(); this.qb = new THREE.Quaternion();
    this.va = new THREE.Vector3(); this.vb = new THREE.Vector3();
    this.camPos = new THREE.Vector3(); this.camTarget = new THREE.Vector3();
    this.flatQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    this.uprightQ = new THREE.Quaternion();
    this.axisV = new THREE.Vector3(0, 1, 0);

    this.states = buildCupStates();
    this.resize();
    this._bind();
    this.pose(0, true);
    this.render();
    await new Promise((r) => requestAnimationFrame(() => r()));
  }

  _makeDust() {
    const n = this.high ? 150 : 70;
    const rnd = mulberry32(2026);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = 1.4 + rnd() * 5.4;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.3 + rnd() * 3.6;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const [c, g] = canvas2d(64, 64);
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(255,245,224,1)");
    rg.addColorStop(0.35, "rgba(255,214,150,0.5)");
    rg.addColorStop(1, "rgba(255,190,110,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.PointsMaterial({ map: tex, size: 0.11, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    this.dust = new THREE.Points(geo, mat);
    this.tableGroup.add(this.dust);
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
      this._io.observe(this.canvas);
    }
  }

  setSections(sections) { this.sections = sections; }
  setAromaIndex(index) {
    const yaw = [-0.09, 0.0, 0.09][clamp(index, 0, 2)];
    this.aromaYawTarget = yaw;
  }
  setDebugState(state, hold = 0.45) { this.debugState = state == null ? null : { state, hold }; }

  /** "Girar la mesa": one full, eased revolution of the lazy Susan. */
  spinTable() {
    const base = this.spinAnim ? this.spinAnim.to : this.spinExtra;
    this.spinAnim = { from: this.spinExtra, to: base + Math.PI * 2, start: performance.now(), dur: 2600 };
    return this.spinAnim.to;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.portrait = w / h < 0.82;
    this.camera.aspect = w / h;
    const nextDpr = Math.min(window.devicePixelRatio || 1, this.high ? 1.75 : 1.3);
    if (nextDpr !== this.dpr) { this.dpr = nextDpr; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); }
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.running) return;
    this.running = true; this.last = 0;
    this.renderer.setAnimationLoop(this._tick);
  }
  stop() { this.running = false; this.renderer.setAnimationLoop(null); }

  _tick(ms) {
    if (!this.running || this.hidden || !this.visible) return;
    const t = ms / 1000;
    const dt = this.last ? clamp(t - this.last, 0.001, 0.05) : 0.016;
    this.last = t;
    this.time += dt;
    if (this.debugState != null) this.scroll = { state: this.debugState.state, t: 0, hold: this.debugState.hold };
    else if (this.sections?.length) this.scroll = readJourney(this.sections);
    else this.scroll = { state: 0, t: 0, hold: 0.1 };
    const k = Math.min(1, dt * 4);
    this.pointerSmooth.x += (this.pointer.x - this.pointerSmooth.x) * k;
    this.pointerSmooth.y += (this.pointer.y - this.pointerSmooth.y) * k;
    this.aromaYaw += (this.aromaYawTarget - this.aromaYaw) * Math.min(1, dt * 2.6);
    if (this.spinAnim) {
      const p = clamp((performance.now() - this.spinAnim.start) / this.spinAnim.dur, 0, 1);
      const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      this.spinExtra = lerp(this.spinAnim.from, this.spinAnim.to, e);
      if (p >= 1) { const to = this.spinAnim.to; this.spinExtra = to - Math.PI * 2 * Math.round(to / (Math.PI * 2)); this.spinAnim = null; }
    }
    this.pose(dt, false);
    this.render();
  }

  render() { this.renderer.render(this.scene, this.camera); }

  pose(dt, instant) {
    const { state, t, hold } = this.scroll;
    const N = CHAPTERS.length;
    const from = clamp(state, 0, N - 1), to = Math.min(from + 1, N - 1);
    const et = ease(clamp(t, 0, 1));
    const goal = from + clamp(t, 0, 1);
    if (instant) this.now = goal;
    else {
      const k = 1 - Math.exp(-dt * 8.5);
      if (Math.abs(goal - this.now) > 2.2) this.now = goal;
      else this.now += (goal - this.now) * k;
    }
    const now = clamp(this.now, 0, N - 1);
    const cf = Math.min(Math.floor(now + 1e-4), N - 1), ct = Math.min(cf + 1, N - 1);
    let trans = clamp(now - cf, 0, 1);
    if (trans < 0.0005) trans = 0;
    const holdF = cf === from ? hold : 1;

    // ---------- lazy Susan yaw: hold turns within a chapter, trans bridges to the next start
    let yaw;
    if (cf < N - 1) {
      const duringHold = YAW_HOLD[cf] * (cf === from ? hold : 1);
      const gap = YAW0[ct] - (YAW0[cf] + YAW_HOLD[cf]);
      yaw = YAW0[cf] + duringHold + gap * et;
    } else yaw = YAW0[cf] + YAW_HOLD[cf] * holdF;
    const aroma = (cf === 2 ? this.aromaYaw * (1 - et) : ct === 2 ? this.aromaYaw * et : 0);
    // on phones the seven foreground cups would hide behind the caption card, so the table turns
    // half a revolution for that chapter and brings the flight to the top of the screen
    const flipGoal = this.portrait ? (from === 2 || (now >= 2 && now < 3) ? 1 : 0) : 0;
    if (this.flipNow === undefined || instant) this.flipNow = flipGoal;
    else this.flipNow += (flipGoal - this.flipNow) * Math.min(1, (dt || 0.016) * 5);
    this.tableGroup.rotation.y = yaw + aroma + this.spinExtra + this.flipNow * Math.PI;

    // ---------- camera
    const cfc = CHAPTERS[cf][this.portrait ? "camM" : "cam"];
    const ctc = CHAPTERS[ct][this.portrait ? "camM" : "cam"];
    const pos = this.camPos, tgt = this.camTarget;
    const h = cf === from ? hold : 1;
    const p0x = cfc.pos[0] + (cfc.hold?.dx ?? 0) * h;
    const p0y = cfc.pos[1] + (cfc.hold?.dy ?? 0) * h;
    const p0z = cfc.pos[2] + (cfc.hold?.dz ?? 0) * h;
    const t0x = cfc.target[0] + (cfc.hold?.dtx ?? 0) * h;
    const t0y = cfc.target[1] + (cfc.hold?.dty ?? 0) * h;
    const t0z = cfc.target[2] + (cfc.hold?.dtz ?? 0) * h;
    pos.set(lerp(p0x, ctc.pos[0], et), lerp(p0y, ctc.pos[1], et), lerp(p0z, ctc.pos[2], et));
    tgt.set(lerp(t0x, ctc.target[0], et), lerp(t0y, ctc.target[1], et), lerp(t0z, ctc.target[2], et));
    const fov = lerp(cfc.fov, ctc.fov, et);
    // orbit on hold + pointer
    let orbit = (cfc.orbit ?? 0) + (cfc.hold?.orbit ?? 0) * h * (cf === from ? 1 : 1);
    if (cf === 2) orbit += aroma * 1.2;
    // when transitioning, fade the hold-orbit contribution out with et so the next chapter starts clean
    if (trans > 0) orbit = (cfc.orbit ?? 0) + (cfc.hold?.orbit ?? 0) * h * (1 - et);
    orbit += this.pointerSmooth.x * (cfc.parallax ?? 0.04);
    const ox = pos.x - tgt.x, oz = pos.z - tgt.z;
    const co = Math.cos(orbit), so = Math.sin(orbit);
    pos.x = tgt.x + ox * co - oz * so;
    pos.z = tgt.z + ox * so + oz * co;
    pos.y += -this.pointerSmooth.y * (cfc.parallax ?? 0.04) * 0.6 + Math.sin(this.time * 0.43) * 0.025;
    this.camera.position.copy(pos);
    this.camera.fov = fov;
    this.camera.lookAt(tgt);
    this.camera.updateProjectionMatrix();

    // ---------- the 53 cups
    const src = this.states[cf], dst = this.states[ct];
    const sd = this.dummy, qa = this.qa, qb = this.qb, va = this.va, vb = this.vb;
    const spread = 0.38, lift = 1.55;
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3, i4 = i * 4;
      va.set(src.P[i3], src.P[i3 + 1], src.P[i3 + 2]);
      const s0 = src.S[i3];
      qa.set(src.Q[i4], src.Q[i4 + 1], src.Q[i4 + 2], src.Q[i4 + 3]);
      let s = s0;
      if (trans > 0) {
        const n1 = (Math.sin(i * 12.9898 + cf * 3.1) * 0.5 + 0.5);
        const delay = clamp(n1 * 0.75 + (i / COUNT) * 0.25, 0, 1);
        const k = ease(clamp((trans - delay * spread) / (1 - spread), 0, 1));
        if (k > 0) {
          vb.set(dst.P[i3], dst.P[i3 + 1], dst.P[i3 + 2]);
          const arc = Math.sin(k * Math.PI);
          va.lerp(vb, k);
          va.y += arc * (0.45 + n1 * 0.75) * lift;
          va.x += arc * (Math.sin(i * 4.7 + cf) * 0.35);
          va.z += arc * (Math.cos(i * 3.3 + cf) * 0.35);
          qb.set(dst.Q[i4], dst.Q[i4 + 1], dst.Q[i4 + 2], dst.Q[i4 + 3]);
          qa.slerp(qb, k);
          s = lerp(s0, dst.S[i3], k);
        }
      }
      sd.position.copy(va);
      sd.quaternion.copy(qa);
      const sc = Math.max(0.0001, s);
      sd.scale.set(sc, sc, sc);
      sd.updateMatrix();
      this.cupBody.setMatrixAt(i, sd.matrix);
      this.cupSaucer.setMatrixAt(i, sd.matrix);
      this.cupRim.setMatrixAt(i, sd.matrix);
      this.cupRing.setMatrixAt(i, sd.matrix);
      this.cupBand.setMatrixAt(i, sd.matrix);
      // flat contact shadow under every cup (keeps them grounded even when lifted in the toast)
      const shY = va.y > 0.5 ? 0.034 : va.y + 0.011;
      const shs = Math.max(0.0001, s * 0.98);
      sd.position.set(va.x, shY, va.z);
      sd.quaternion.identity();
      sd.scale.set(shs, 1, shs);
      sd.updateMatrix();
      this.cupShadow.setMatrixAt(i, sd.matrix);
      // liquid: empty in the "vaso vacío" chapter, and inside hidden cups stays hidden
      const emptyW = cf === 5 ? 1 - et : cf === 4 ? 0 : ct === 5 ? et : 0;
      const lq = sc * (1 - emptyW);
      // every pour is a little different: vary the diameter of the amber surface per cup
      const pour = 1 - 0.075 * (0.5 + 0.5 * Math.sin(i * 2.31 + cf * 1.7));
      if (lq > 0.003) { sd.scale.set(sc * pour, sc * Math.max(0.05, 1 - emptyW * 0.9), sc * pour); sd.updateMatrix(); this.cupLiquid.setMatrixAt(i, sd.matrix); }
      else { sd.scale.set(0.0001, 0.0001, 0.0001); sd.updateMatrix(); this.cupLiquid.setMatrixAt(i, sd.matrix); }
    }
    for (const m of [this.cupBody, this.cupSaucer, this.cupRim, this.cupRing, this.cupBand, this.cupLiquid, this.cupShadow]) m.instanceMatrix.needsUpdate = true;

    // ---------- the bottle
    const bfc = (this.portrait ? BOTTLE_M : BOTTLE)[cf], btc = (this.portrait ? BOTTLE_M : BOTTLE)[ct];
    const bk = smooth(clamp(trans, 0, 1));
    const bx = lerp(bfc.c[0], btc.c[0], bk), by = lerp(bfc.c[1], btc.c[1], bk) + Math.sin(bk * Math.PI) * 0.45, bz = lerp(bfc.c[2], btc.c[2], bk);
    const bs = lerp(bfc.s, btc.s, bk);
    const lay = lerp(bfc.lay, btc.lay, bk);
    const hiddenW = (s) => (s === 5 ? 1 : 0);
    const hf = hiddenW(cf), ht = hiddenW(ct);
    const visScale = Math.max(0.0001, bs * lerp(1 - hf, 1 - ht, bk));
    // orientation: lying on its back in hero (label to camera), standing after chapter 1.
    // Once upright, the bottle counter-turns against the lazy Susan and keeps its label on the guest.
    const FACE = [0, -0.16, -0.12, -0.12, -0.1, 0, -0.24];
    const faceF = lerp(FACE[cf], FACE[ct], bk);
    const localYaw = (1 - lay) * (-(yaw + aroma + this.flipNow * Math.PI) + faceF);
    this.qa.setFromAxisAngle(this.axisV, localYaw);
    this.qb.copy(this.uprightQ);
    if (lay > 0.0001) this.qb.copy(this.flatQ).slerp(this.uprightQ, 1 - lay);
    this.qa.multiply(this.qb);
    if (this.qs === undefined) this.qs = new THREE.Quaternion();
    this.qs.setFromAxisAngle(UP, (Math.sin(this.time * 0.22) * 0.03 + this.pointerSmooth.x * 0.04) * lay);
    this.qa.premultiply(this.qs);
    this.va.set(0, 1.30 * bs, 0).applyQuaternion(this.qa);
    this.bottle.position.set(bx - this.va.x, by - this.va.y, bz - this.va.z);
    this.bottle.quaternion.copy(this.qa);
    this.bottle.scale.setScalar(visScale);
    this.bottle.visible = visScale > 0.02;
    // soft contact shadow under the lying bottle (hero flat-lay); real shadows add on top
    const blobO = clamp((lay - 0.6) / 0.35, 0, 1) * 0.85 * (visScale > 0.02 ? 1 : 0);
    this.bottleBlob.material.opacity = blobO;
    this.bottleBlob.visible = blobO > 0.01;
    if (this.bottleBlob.visible) {
      this.bottleBlob.position.set(bx + 0.16, PLATE_TOP + 0.003, bz + 0.18);
      const bsc = bs / 1.74;
      this.bottleBlob.scale.set(bsc, 1, bsc);
    }

    // ---------- river ribbon (chapter 3)
    let rw = cf === 3 ? 1 - clamp(et / 0.45, 0, 1) : ct === 3 ? clamp((trans - 0.5) / 0.4, 0, 1) : 0;
    if (cf === 3 && trans === 0) rw = 1;
    this.river.visible = rw > 0.01;
    this.river.material.uniforms.uOpacity.value = rw;
    this.river.material.uniforms.uTime.value = this.time;

    // ---------- droplets for the toast (chapter 4)
    const dw = cf === 4 ? (ct === 4 ? 1 : 1 - clamp(et / 0.45, 0, 1)) : ct === 4 ? clamp((trans - 0.45) / 0.45, 0, 1) : 0;
    const dd = this.dummy;
    const dropSrc = cf === 4 ? src : dst;
    for (let i = 0; i < COUNT; i++) {
      if (dw < 0.01) { dd.position.set(0, -20, 0); dd.scale.setScalar(0.0001); dd.updateMatrix(); this.drops.setMatrixAt(i, dd.matrix); continue; }
      const i3 = i * 3;
      const px = dropSrc.P[i3], py = dropSrc.P[i3 + 1], pz = dropSrc.P[i3 + 2];
      const r = Math.hypot(px, pz) || 1;
      const ang = Math.atan2(pz, px) + this.time * 0.55 + i * 0.2;
      const rad = Math.max(0.25, r * (0.46 + 0.14 * Math.sin(this.time * 1.6 + i)));
      const liftY = py + 1.15 + 0.46 * Math.sin(this.time * 1.8 + i * 0.7);
      dd.position.set(Math.cos(ang) * rad, liftY, Math.sin(ang) * rad);
      const ds = dw * (0.95 + 0.3 * Math.sin(this.time * 2.1 + i * 1.3));
      dd.scale.setScalar(Math.max(0.0001, ds));
      dd.rotation.set(this.time * 0.5 + i, i, 0.3);
      dd.updateMatrix();
      this.drops.setMatrixAt(i, dd.matrix);
    }
    this.drops.instanceMatrix.needsUpdate = true;

    // ---------- dust + steam wisps
    this.dust.rotation.y = this.time * 0.02;
    this.dust.material.opacity = 0.42;
    const WISP = [0, 0.22, 0, 0, 0.25, 0, 0.2];
    const wo = lerp(WISP[cf], WISP[ct], et);
    for (let i = 0; i < this.wisps.length; i++) {
      const w = this.wisps[i];
      w.material.opacity = wo * (0.8 + 0.2 * Math.sin(this.time * 0.7 + i * 1.9));
      w.position.y += Math.sin(this.time * 0.4 + i * 1.7) * 0.0012;
      w.quaternion.copy(this.camera.quaternion);
    }

    // ---------- light blend
    const KEY = [1.55, 1.5, 1.45, 1.5, 1.65, 1.5, 1.55];
    const RIM = [0.45, 0.45, 0.4, 0.45, 0.6, 0.38, 0.48];
    const SPOT = [4, 5, 6, 4, 14, 5, 7];
    const KEYPOS = [[-8, 15, -5.5], [-6.5, 12, 8.5], [-8, 15, -5.5], [-8, 15, -5.5], [-6.5, 12, 8.5], [-8, 15, -5.5], [-6.5, 12, 8.5]];
    const FILL = [0.08, 0.34, 0.08, 0.08, 0.36, 0.1, 0.32];
    const mix = (a) => lerp(a[cf], a[ct], et);
    const AMBER = [0, 0, 0, 0, 26, 0, 4];
    this.key.position.set(lerp(KEYPOS[cf][0], KEYPOS[ct][0], et), lerp(KEYPOS[cf][1], KEYPOS[ct][1], et), lerp(KEYPOS[cf][2], KEYPOS[ct][2], et));
    this.amberLight.intensity = mix(AMBER);
    this.fill.intensity = mix(FILL);
    this.key.intensity = mix(KEY);
    this.rim.intensity = mix(RIM);
    this.spot.intensity = mix(SPOT);
    this.scene.environmentIntensity = lerp(0.24, 0.2, clamp(cf / 6, 0, 1));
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
