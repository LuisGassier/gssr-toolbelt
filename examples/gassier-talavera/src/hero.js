/** The wall. One signature moment: scroll brings the last tile home and the sentence closes. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createStage, paint } from "./stage.js";
import { batch, lettering, seeded, tile } from "./tiles.js";

const STEP = 1.022;
const smooth = (t) => t * t * (3 - 2 * t);

function glazeWave() {
  const wave = paint(512, 512, (g) => {
    const rnd = seeded(42);
    g.fillStyle = "rgb(128,128,255)";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 70;
      const blob = g.createRadialGradient(x, y, 0, x, y, r);
      blob.addColorStop(0, `rgba(${108 + rnd() * 40},${108 + rnd() * 40},255,.5)`);
      blob.addColorStop(1, "rgba(128,128,255,0)");
      g.fillStyle = blob;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  wave.colorSpace = THREE.NoColorSpace;
  return wave;
}

export async function createHero(canvas, { still = false } = {}) {
  await document.fonts.load('600px "Young Serif"');
  const portrait = canvas.clientWidth / canvas.clientHeight < 0.9;
  const light = portrait || matchMedia("(pointer: coarse)").matches;
  const stage = await createStage({
    canvas, hdri: `${import.meta.env.BASE_URL}studio/studio_small_08_1k.hdr`, fov: 24, environment: 0.3, exposure: 0.95,
    background: "#b9a990", pixelRatio: Math.min(window.devicePixelRatio || 1, light ? 1.25 : 1.5),
    ao: light ? null : { radius: 0.25, intensity: 1 }, shadowSize: light ? 2048 : 4096,
  });
  const { scene, camera, renderer } = stage;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the cobalt and ochre true

  const px = light ? 256 : 384;
  const cols = portrait ? 5 : 6;
  const lines = portrait ? ["El", "software", "se adapta", "a tu", "operació"] : ["El software", "se adapta a", "tu operació"];
  const text = lettering({ lines, tail: "n.", cols, px });
  const rows = text.rows;

  /* Panel centred on the origin; (col,row) are panel-local and may run outside it. */
  const at = (col, row) => new THREE.Vector3((col - (cols - 1) / 2) * STEP, -(row - (rows - 1) / 2) * STEP, 0);
  const margin = portrait ? { w: 0.3, h: 1.0 } : { w: 3.0, h: 1.25 };
  const lens = 2 * Math.tan(THREE.MathUtils.degToRad(12));
  let distance, visible;
  const target = new THREE.Vector3();
  const frame = () => {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const height = Math.max(rows * STEP + margin.h, (cols * STEP + margin.w) / aspect);
    visible = { w: height * aspect, h: height };
    distance = height / lens;
    target.set(portrait ? 0 : 0.55, portrait ? -0.1 : -0.02, 0);
  };
  frame();

  const geometry = new RoundedBoxGeometry(1, 1, 0.14, 4, 0.028);
  const edge = new THREE.MeshPhysicalMaterial({ color: "#e3d5b8", roughness: 0.45, clearcoat: 0.6 });  // glaze wraps the edge
  const bisque = new THREE.MeshStandardMaterial({ color: "#c4906a", roughness: 0.95 });                  // the loose one shows its clay
  const wave = glazeWave();
  const borders = Array.from({ length: light ? 10 : 20 }, (_, i) => paint(px, px, (g) => g.drawImage(batch(px, 300 + i, i % 2), 0, 0)));
  const glaze = (map, rnd) => {
    const wavy = wave.clone();
    wavy.offset.set(rnd(), rnd());
    return new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.07,
      clearcoatNormalMap: wavy, clearcoatNormalScale: new THREE.Vector2(0.32, 0.32),
      normalMap: wavy, normalScale: new THREE.Vector2(0.12, 0.12) });
  };

  const extraX = Math.ceil((visible.w - cols) / 2) + 2;
  const extraY = Math.ceil((visible.h - rows) / 2) + 2;
  let moving;
  for (let row = -extraY; row < rows + extraY; row++) {
    for (let col = -extraX; col < cols + extraX; col++) {
      const rnd = seeded((col + 40) * 97 + (row + 40) * 7919);
      const inPanel = col >= 0 && col < cols && row >= 0 && row < rows;
      const map = inPanel
        ? paint(px, px, (g) => g.drawImage(tile(px, col * 13 + row * 101 + 5, (c) =>
            c.drawImage(text.canvas, col * px, row * px, px, px, 0, 0, 512, 512)), 0, 0))
        : borders[(((col + row) % 2) + 2) % 2 + 2 * Math.floor(rnd() * (borders.length / 2))];
      const loose = col === text.last.col && row === text.last.row;
      const side = loose ? bisque : edge;
      const face = glaze(map, rnd);
      face.color.setRGB(0.91 + rnd() * 0.09, 0.9 + rnd() * 0.09, 0.87 + rnd() * 0.12);  // no two firings match
      const mesh = new THREE.Mesh(geometry, [side, side, side, side, face, side]);
      mesh.position.copy(at(col, row));
      mesh.rotation.set((rnd() - 0.5) * 0.028, (rnd() - 0.5) * 0.028, (rnd() - 0.5) * 0.008);
      if (!inPanel) mesh.rotation.z += Math.floor(rnd() * 4) * (Math.PI / 2);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      if (loose) moving = mesh;
    }
  }

  const home = { position: moving.position.clone(), rotation: moving.rotation.clone() };
  const home0 = home.position;
  const lifted = {
    position: home.position.clone().add(portrait ? new THREE.Vector3(-0.45, -0.82, 0.9) : new THREE.Vector3(0.58, -0.36, 0.82)),
    rotation: new THREE.Euler(-0.14, -0.24, -0.13),
  };

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#9d8a6c", roughness: 1 }));
  wall.position.z = -0.075;
  wall.receiveShadow = true;
  scene.add(wall);

  /* The empty bed: mortar swept with a notched trowel. Arcs, never a straight grille. */
  const mortar = new THREE.MeshStandardMaterial({ color: "#a99c87", roughness: 1 });
  const bed = seeded(7);
  const jitter = (n) => (bed() - 0.5) * n;
  for (let i = 0; i < 6; i++) {
    const r = 0.24 + i * 0.17 + jitter(0.04);
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, k) => {
      const a = 0.04 + (k / 6) * (Math.PI / 2 - 0.08);
      const x = home0.x - 0.52 + Math.cos(a) * r + jitter(0.025);
      const y = home0.y - 0.52 + Math.sin(a) * r + jitter(0.025);
      return new THREE.Vector3(THREE.MathUtils.clamp(x, home0.x - 0.47, home0.x + 0.47), THREE.MathUtils.clamp(y, home0.y - 0.47, home0.y + 0.47), -0.07);
    }));
    const ridge = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.028 + bed() * 0.016, 8), mortar);
    ridge.castShadow = ridge.receiveShadow = true;
    scene.add(ridge);
  }
  const lump = new THREE.SphereGeometry(1, 14, 10);
  for (let i = 0; i < 16; i++) {
    const blob = new THREE.Mesh(lump, mortar);
    blob.position.set(home0.x + jitter(0.94), home0.y + jitter(0.94), -0.074);
    blob.scale.set(0.015 + bed() * 0.05, 0.012 + bed() * 0.035, 0.01 + bed() * 0.022);
    blob.rotation.z = bed() * Math.PI;
    blob.castShadow = blob.receiveShadow = true;
    scene.add(blob);
  }

  const area = Math.max(visible.w, visible.h) / 2 + 2.5;
  const key = stage.key({ position: [-5, 5.5, 7.5], intensity: 2.7, color: "#ffe2b8", area, softness: 6 });
  /* A soft warm pool from the upper left gives the light a source without drawing shapes. */
  const pool = new THREE.SpotLight("#ffd9a0", 0.55, 0, 0.62, 1, 0);
  pool.position.set(-5, 4.5, 8);
  pool.target.position.set(-1.2, 0.8, 0);
  scene.add(pool, pool.target);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let progress = 0, shown = -1, running = false, previous = "";
  const draw = (time) => {
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    shown = shown < 0 ? progress : shown + (progress - shown) * 0.14;
    const e = smooth(THREE.MathUtils.clamp(shown, 0, 1));
    const float = still ? 0 : (1 - e) * Math.sin(time * 0.0012);
    moving.position.lerpVectors(lifted.position, home.position, e);
    moving.position.z += float * 0.07;
    moving.rotation.set(
      THREE.MathUtils.lerp(lifted.rotation.x, home.rotation.x, e),
      THREE.MathUtils.lerp(lifted.rotation.y, home.rotation.y, e) + float * 0.03,
      THREE.MathUtils.lerp(lifted.rotation.z, home.rotation.z, e),
    );
    const state = `${moving.position.z.toFixed(3)} ${pointer.x.toFixed(3)} ${pointer.y.toFixed(3)}`;
    if (state === previous) return;
    previous = state;
    camera.position.set(target.x + distance * (portrait ? 0.05 : 0.135) + pointer.x * 0.45,
      target.y - distance * (portrait ? 0.02 : 0.05) - pointer.y * 0.3, distance);
    camera.lookAt(target);
    stage.render();
  };

  draw(0);
  return {
    portrait,
    setProgress(p) { progress = p; },
    setPointer(x, y) { pointer.tx = x; pointer.ty = y; },
    run(on) {
      if (still || on === running) return;
      running = on;
      renderer.setAnimationLoop(on ? draw : null);
    },
    resize() {
      stage.resize();
      frame();
      previous = "";
      draw(0);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); }
      });
      key.dispose();
      stage.dispose();
    },
  };
}
