/** One cast of tiles, many formations. Scroll re-forms them; nothing is a new section. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createCast, ease, sliceAcross } from "./journey.js";
import { createStage } from "./stage.js";
import { seeded, tile } from "./tiles.js";
import { createPainter, PROJECTS } from "./murals.js";

const STEP = 1.02;
const clamp = THREE.MathUtils.clamp;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* state -> formation and painting. Order matches the [data-state] sections in the page. */
export const STATES = [
  { form: "wall", mural: "hero", ground: "#7a6446" },
  { form: "cloud", mural: "night", ground: "#060c33" },
  { form: "tunnel", mural: "rings", ground: "#0a0f2a" },
  ...PROJECTS.map((slug) => ({ form: "wall", mural: slug, ground: "#1a120c" })),
  { form: "vase", mural: "vase", ground: "#0d1c5e" },
  { form: "floor", mural: "floor", ground: "#e9c58a" },
  { form: "far", mural: "calm", ground: "#101a4a" },
];

export async function createMosaic(canvas) {
  await document.fonts.load('200px "Young Serif"');
  const portrait = canvas.clientWidth / canvas.clientHeight < 0.9;
  const light = portrait || matchMedia("(pointer: coarse)").matches;
  const cols = portrait ? 9 : 18, rows = portrait ? 18 : 11, count = cols * rows, px = light ? 112 : 168;
  const stage = await createStage({
    canvas, hdri: `${import.meta.env.BASE_URL}studio/studio_small_08_1k.hdr`, fov: 30, environment: 0.42, exposure: 0.98,
    ao: null, pixelRatio: Math.min(devicePixelRatio || 1, light ? 1.25 : 1.6), shadowSize: light ? 1024 : 2048, background: STATES[0].ground,
  });
  const { scene, camera, renderer } = stage;
  renderer.toneMapping = THREE.NeutralToneMapping;
  scene.fog = new THREE.Fog(STATES[0].ground, 30, 70);

  const painter = createPainter({ cols, rows, px });
  const cache = new Map();
  const mural = (name) => {
    if (!cache.has(name)) {
      const texture = new THREE.CanvasTexture(painter.recipes[name]());
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      cache.set(name, texture);
      if (cache.size > 5) { const [old] = cache.keys(); cache.get(old).dispose(); cache.delete(old); }
    } else { const t = cache.get(name); cache.delete(name); cache.set(name, t); }
    return cache.get(name);
  };
  mural("hero");

  /* ---- the cast: an instanced slab whose two faces can carry two paintings ---- */
  const geometry = new RoundedBoxGeometry(1, 1, 0.16, 3, 0.03);
  const faceMaterial = (map) => sliceAcross(new THREE.MeshPhysicalMaterial({ map, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12 }), geometry, cols, rows);
  const edge = new THREE.MeshStandardMaterial({ color: "#c8a27c", roughness: 0.8 });
  const faces = [faceMaterial(mural("hero")), faceMaterial(mural("hero"))];   // +z and -z
  const tiles = new THREE.InstancedMesh(geometry, [edge, edge, edge, edge, faces[0], faces[1]], count);
  tiles.castShadow = tiles.receiveShadow = true;
  tiles.frustumCulled = false;
  scene.add(tiles);

  /* ---- the visitor's own tile ---- */
  const paintCanvas = document.createElement("canvas");
  paintCanvas.width = paintCanvas.height = 768;
  const ink = paintCanvas.getContext("2d");
  const fired = tile(768, 4242);
  const strokes = document.createElement("canvas");
  strokes.width = strokes.height = 768;
  const sg = strokes.getContext("2d");
  let label = "";
  const own = new THREE.CanvasTexture(paintCanvas);
  own.colorSpace = THREE.SRGBColorSpace;
  const redraw = () => {
    ink.drawImage(fired, 0, 0);
    ink.save(); ink.globalCompositeOperation = "multiply"; ink.drawImage(strokes, 0, 0); ink.restore();
    ink.strokeStyle = "#0b1e78"; ink.lineWidth = 16; ink.strokeRect(34, 34, 700, 700); ink.lineWidth = 5; ink.strokeRect(58, 58, 652, 652);
    if (label) {
      ink.font = `100px "Young Serif"`;
      const size = Math.min(100, (100 * 580) / ink.measureText(label).width);
      ink.font = `${size}px "Young Serif"`;
      ink.fillStyle = "#0b1e78"; ink.textAlign = "center"; ink.fillText(label, 384, 660); ink.textAlign = "left";
    }
    own.needsUpdate = true;
  };
  redraw();
  const yours = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 0.08, 3, 0.02),
    [edge, edge, edge, edge, new THREE.MeshPhysicalMaterial({ map: own, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12 }), edge]);
  yours.castShadow = true;
  scene.add(yours);

  const key = stage.key({ position: [-8, 9, 11], intensity: 2.4, color: "#ffe4bd", area: 14, softness: 4 });
  const fill = new THREE.PointLight("#ffd9a0", 0, 0, 0);
  scene.add(fill);

  /* ---- formations ---- */
  const rand = Array.from({ length: count }, (_, i) => { const r = seeded(i * 131 + 7); return [r(), r(), r(), r(), r(), r()]; });
  const dummy = new THREE.Object3D();
  const lens = 2 * Math.tan(THREE.MathUtils.degToRad(15));
  const visibleTiles = portrait ? 7.6 : 14.4;                       // tiles across the screen on a wall
  const wallDistance = () => (visibleTiles * STEP) / (lens * camera.aspect);

  const wallSpot = (i, out) => {
    out.position.set(((i % cols) - (cols - 1) / 2) * STEP, -(Math.floor(i / cols) - (rows - 1) / 2) * STEP, (rand[i][4] - 0.5) * 0.05);
    out.rotation.set((rand[i][0] - 0.5) * 0.035, (rand[i][1] - 0.5) * 0.035, 0);
    out.scale.setScalar(1);
  };
  const forms = {
    wall: (i, out) => wallSpot(i, out),
    cloud(i, out, time) {
      const [a, b, c, d, e] = rand[i];
      const angle = a * Math.PI * 2 + time * 0.02 * (d - 0.5);
      const radius = (portrait ? 3.4 : 6.2) + b * (portrait ? 6 : 11);
      out.position.set(Math.cos(angle) * radius * (portrait ? 0.8 : 1.25), Math.sin(angle) * radius * (portrait ? 1.3 : 0.72) + Math.sin(time * 0.4 + e * 9) * 0.3, -18 + c * 26);
      out.rotation.set(d * 6 + time * 0.12 * (a - 0.5), e * 6 + time * 0.1 * (b - 0.5), c * 6);
      out.scale.setScalar(0.55 + e * 0.9);
    },
    tunnel(i, out, time, hold) {
      const per = 18, ring = Math.floor(i / per), around = i % per;
      const radius = portrait ? 3.1 : 4.6, angle = (around / per) * Math.PI * 2 + ring * 0.11 + hold * 1.6;
      out.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -ring * 2.1);
      dummy.up.set(0, 0, 1);
      out.lookAt(0, 0, -ring * 2.1);
      dummy.up.set(0, 1, 0);
      out.scale.set((Math.PI * 2 * radius) / per / 1.06, 1.85, 1);
    },
    vase(i, out, time, hold) {
      const profile = [1.5, 2.15, 1.55, 1.45, 2.3, 3.15, 3.55, 3.5, 3.05, 2.35, 1.8];
      const per = 18, ring = Math.floor(i / per), angle = ((i % per) / per) * Math.PI * 2 + hold * Math.PI * 2.2 + time * 0.05;
      const radius = profile[ring % profile.length], offset = portrait ? V(0, 1.9, 0) : V(4.6, 0, 0);
      out.position.set(offset.x + Math.sin(angle) * radius, offset.y + (5 - ring) * 0.74, offset.z + Math.cos(angle) * radius);
      const slope = (profile[Math.max(0, ring - 1)] - profile[Math.min(10, ring + 1)]) / 1.48;
      out.rotation.set(0, angle, 0);
      out.rotateX(Math.atan(slope) * -1);
      out.scale.set((Math.PI * 2 * radius) / per / 1.03, 0.76 * Math.hypot(1, slope), 1);
    },
    floor(i, out, time, hold) {
      const x = ((i % cols) - (cols - 1) / 2) * STEP * 1.02, z = (Math.floor(i / cols) - rows * 0.72) * STEP * 1.6 + hold * 4;
      out.position.set(x, -4.2 + Math.sin(x * 0.55 + time * 0.8) * 0.28 + Math.cos(z * 0.45 - time * 0.6) * 0.34, z);
      out.rotation.set(-Math.PI / 2 + Math.cos(z * 0.45 - time * 0.6) * 0.1, Math.cos(x * 0.55 + time * 0.8) * 0.1, 0);
      out.scale.set(1, 1.5, 1);
    },
    far(i, out, time) {
      wallSpot(i, out);
      out.position.z = -9 + Math.sin(time * 0.5 + (i % cols) * 0.45 + Math.floor(i / cols) * 0.3) * 0.35;
    },
  };
  const views = {
    wall: (hold) => ({ pos: V(wallDistance() * (0.1 - hold * 0.2), -wallDistance() * 0.04, wallDistance()), look: V(0, 0, 0) }),
    cloud: (hold) => ({ pos: V(0, 0, 15 - hold * 6), look: V(0, 0, 0) }),
    tunnel: (hold) => ({ pos: V(0, 0, 6 - hold * 11), look: V(0, 0, -8 - hold * 11) }),
    vase: () => ({ pos: V(0, portrait ? 1 : 1.6, portrait ? 25 : 17.5), look: V(0, portrait ? -0.5 : 0, 0) }),
    floor: (hold) => ({ pos: V(Math.sin(hold * 3) * 1.5, 2.4, 11 - hold * 3), look: V(0, -2.4, -3) }),
    far: () => ({ pos: V(0, 0, portrait ? 17 : 14), look: V(0, 0, -4) }),
  };

  /* How each cut travels: the order in which tiles leave. */
  const delays = [
    (i) => Math.hypot((i % cols) - painter.piece().col, Math.floor(i / cols) - painter.piece().row) / Math.hypot(cols, rows),
    (i) => rand[i][3],
    (i) => Math.floor(i / 18) / Math.ceil(count / 18),
    (i) => ((i % cols) + Math.floor(i / cols) * 0.6) / (cols + rows * 0.6),
  ];

  const turn = new THREE.Quaternion(), UP = V(0, 1, 0);
  const flips = new Float32Array(count);
  const pointer = new THREE.Vector2(9, 9), smoothPointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const colorA = new THREE.Color(), colorB = new THREE.Color();
  let target = { state: 0, t: 0, hold: 0 }, placed = 0, placing = false, onPlaced;
  const pieceIndex = () => painter.piece().row * cols + painter.piece().col;

  const troupe = createCast({
    mesh: tiles, flip: true, delays,
    formations: STATES.map((state) => forms[state.form]),
    each(i, out, { state, k, hold, dt, time }) {
      /* the last tile of the sentence is still on its way */
      if (state === 0 && i === pieceIndex()) {
        const gone = (1 - ease(clamp(hold * 1.6, 0, 1))) * (1 - k);
        out.position.x += gone * (portrait ? -0.5 : 1.1);
        out.position.y += gone * (-0.7 + Math.sin(time * 1.4) * 0.08);
        out.position.z += gone * 1.9;
        out.rotateZ(-0.22 * gone);
        out.rotateY(-0.3 * gone);
      }
      /* hover turns a tile over, and it turns back */
      if (flips[i] > 0) {
        flips[i] = Math.max(0, flips[i] - dt * 0.75);
        const q = Math.sin(Math.PI * ease(1 - flips[i]));
        out.quaternion.multiply(turn.setFromAxisAngle(UP, q * Math.PI));
        out.position.z += q * 0.9;
      }
    },
  });

  function frame(ms) {
    const time = ms / 1000;
    const { state: s, to: n, t, k, hold, dt } = troupe.pose(target, time);
    const from = STATES[s], to = STATES[n];

    /* faces[s % 2] shows the current painting, the other one the next */
    faces[s % 2].map = mural(from.mural);
    faces[(s + 1) % 2].map = mural(to.mural);

    const va = views[from.form](hold), vb = views[to.form](0);
    camera.position.lerpVectors(va.pos, vb.pos, k);
    const look = va.look.lerp(vb.look, k);
    smoothPointer.lerp(pointer.x > 2 ? V(0, 0, 0) : pointer, 0.05);
    camera.position.x += smoothPointer.x * 0.9;
    camera.position.y += smoothPointer.y * 0.55;
    camera.lookAt(look);
    colorA.set(from.ground).lerp(colorB.set(to.ground), k);
    scene.background.copy(colorA);
    scene.fog.color.copy(colorA);
    scene.fog.near = camera.position.length() + 6;
    scene.fog.far = scene.fog.near + 34;
    const inTunnel = (from.form === "tunnel" ? 1 - k : 0) + (to.form === "tunnel" ? k : 0);
    fill.intensity = inTunnel * 1.5;
    fill.position.set(0, 0, camera.position.z - 3);

    /* the visitor's tile rises only at the end */
    const here = from.form === "far" ? 1 : to.form === "far" ? k : 0;
    placed = clamp(placed + (placing ? dt * 0.8 : 0), 0, 1);
    const p = ease(placed), size = portrait ? 4.4 : 4.3;
    yours.visible = here > 0.01;
    yours.position.set(portrait ? 0 : -2.15 * (1 - p), (portrait ? 2.2 : 0.1) - (1 - here) * 9, (portrait ? -1 : 2.2) - p * 10.6);
    yours.scale.setScalar(size - p * (size - 1.02));
    yours.rotation.set(-0.05 * (1 - p) + smoothPointer.y * -0.08, (portrait ? 0 : 0.2 * (1 - p)) + smoothPointer.x * 0.1, (1 - p) * -0.035 + Math.sin(p * Math.PI) * 0.6);
    if (placing && placed === 1) { placing = false; onPlaced?.(); }

    stage.render();
  }

  const cast = (nx, ny) => ray.setFromCamera({ x: nx, y: ny }, camera);
  const brushAt = { x: 0, y: 0, on: false };
  return {
    portrait,
    set(where) { target = where; },
    start() { renderer.setAnimationLoop(frame); },
    stop() { renderer.setAnimationLoop(null); },
    resize() { stage.resize(); },
    renderOnce() { troupe.reset(); frame(performance.now()); },
    /** pointer in normalised device coords; flips wall tiles, or paints the visitor's tile */
    pointer(nx, ny, painting) {
      pointer.set(nx, ny);
      cast(nx, ny);
      if (yours.visible) {
        const hit = ray.intersectObject(yours)[0];
        if (hit?.uv && painting) {
          const x = hit.uv.x * 768, y = (1 - hit.uv.y) * 768;
          sg.strokeStyle = "rgba(11,30,120,.9)"; sg.lineCap = "round"; sg.lineWidth = 30;
          sg.beginPath(); sg.moveTo(brushAt.on ? brushAt.x : x - 1, brushAt.on ? brushAt.y : y); sg.lineTo(x, y); sg.stroke();
          Object.assign(brushAt, { x, y, on: true });
          redraw();
        } else brushAt.on = false;
        return Boolean(hit);
      }
      const settled = target.t < 0.05 && STATES[target.state].form === "wall";
      if (settled) {
        const hit = ray.intersectObject(tiles)[0];
        if (hit && flips[hit.instanceId] === 0 && !(target.state === 0 && hit.instanceId === pieceIndex())) flips[hit.instanceId] = 1;
      }
      return false;
    },
    name(text) { label = text.slice(0, 22); redraw(); },
    place(done) { onPlaced = done; placing = true; },
    wipe() { sg.clearRect(0, 0, 768, 768); placed = 0; redraw(); },
  };
}
