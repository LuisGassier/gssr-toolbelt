/**
 * Un solo canvas. El director recibe (acto, progreso, transición) desde el scroll y todo se deriva
 * de ahí, así que la secuencia es reversible y no depende de temporizadores.
 */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { iglooBlocks, keystone, carvedBlock, snowField, volcano } from "./geometry";
import * as S from "./shaders";
import { paperStack, islands, report, plaqueTexture } from "./props";
import { projects } from "@/lib/content";

export type Frame = { act: number; p: number; t: number; keystone: number; covered: boolean };
export const ACT = { hero: 0, frozen: 1, build: 2, inside: 3, services: 4, packages: 5, dawn: 6 } as const;

const { clamp, lerp } = THREE.MathUtils;
const smooth = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const FIELD = [-22, -29.5, -37];
const PROBLEM_Z = 2;

type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; sx: number; sy: number };
const pose = (pos: [number, number, number], tgt: [number, number, number], fov: number, sx: number, sy: number): Pose =>
  ({ pos: new THREE.Vector3(...pos), tgt: new THREE.Vector3(...tgt), fov, sx, sy });

/** Encuadre de cada acto. En vertical la escena sube y el texto ocupa la parte baja. */
function poseFor(act: number, p: number, portrait: boolean): Pose {
  const far = portrait ? 1.28 : 1;
  const sy = portrait ? 0.17 : 0;
  const side = (x: number) => (portrait ? 0 : x);

  if (act === ACT.hero) return pose([6.4 * far, 2.5, 11.4 * far], [0, 1.75, 0], portrait ? 52 : 37, side(0.19), portrait ? 0.2 : -0.02);
  if (act === ACT.frozen) {
    const s = clamp(p, 0, 0.9999) * 3, k = Math.floor(s);
    const x = k < 2 ? lerp(FIELD[k], FIELD[k + 1], inOut(clamp((s - k - 0.76) / 0.24, 0, 1))) : FIELD[2];
    return pose([x + 2.1, 2.15, PROBLEM_Z + 7.6 * far], [x, 1.4, PROBLEM_Z], portrait ? 46 : 36, side(0.19), sy);
  }
  if (act === ACT.build) {
    const a = lerp(1.05, 0, smooth(p)), r = lerp(14.4, 11.2, p) * far;
    return pose([Math.sin(a) * r, lerp(6.4, 2.2, p * p), Math.cos(a) * r], [0, lerp(0.9, 1.4, p), 0], portrait ? 54 : 39, side(0.17), sy);
  }
  if (act === ACT.inside) {
    const n = projects.length;
    const s = clamp(p, 0, 1) * (n - 1), i = Math.min(Math.floor(s), n - 2);
    const f = inOut(clamp((s - i - 0.22) / 0.56, 0, 1));
    const yaw = THREE.MathUtils.degToRad(30 + (i + f) * 60) + (portrait ? 0 : 0.34);
    const eye = new THREE.Vector3(-Math.sin(yaw) * 0.35, 1.28, -Math.cos(yaw) * 0.35);
    return { pos: eye, tgt: eye.clone().add(new THREE.Vector3(Math.sin(yaw) * 3, portrait ? -0.72 : 0.02, Math.cos(yaw) * 3)), fov: portrait ? 72 : 58, sx: 0, sy: 0 };
  }
  // alba: se baja la clave
  return pose([8.2 * far, lerp(3.6, 4.8, p), 11 * far], [0, 2.5, 0], portrait ? 56 : 39, side(0.21), portrait ? 0.2 : 0);
}

export function createWorld(canvas: HTMLCanvasElement, opts: { low: boolean; font: string }) {
  const { low } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const dpr = () => Math.min(window.devicePixelRatio, low ? 1.25 : 1.6);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.05, 900);

  const shared = {
    uTime: { value: 0 },
    uDawn: { value: 0 },
    uSunDir: { value: new THREE.Vector3() },
    uLampPos: { value: new THREE.Vector3(0, 0.75, 0) },
    uLamp: { value: 1 },
  };

  // cielo
  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24),
    new THREE.ShaderMaterial({ uniforms: shared, vertexShader: S.skyVert, fragmentShader: S.skyFrag, side: THREE.BackSide, depthWrite: false }),
  );
  skyMesh.scale.setScalar(500);
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  // nieve
  const shadows = [new THREE.Vector4(0, 0, 3.1, 0.5), ...FIELD.map((x) => new THREE.Vector4(x, PROBLEM_Z, 1.25, 0.45))];
  scene.add(new THREE.Mesh(snowField(), new THREE.ShaderMaterial({ uniforms: { ...shared, uShadow: { value: shadows } }, vertexShader: S.groundVert, fragmentShader: S.snowFrag })));

  // Popocatépetl e Iztaccíhuatl
  const mountain = (radius: number, height: number, stretch: number, crater: number, seed: number, x: number, z: number) => {
    const m = new THREE.Mesh(
      volcano(radius, height, stretch, crater, seed),
      new THREE.ShaderMaterial({ uniforms: { ...shared, uBase: { value: 0 }, uPeak: { value: height * 0.95 } }, vertexShader: S.groundVert, fragmentShader: S.rockFrag }),
    );
    m.position.set(x, 0, z);
    scene.add(m);
    return m;
  };
  mountain(72, 34, 1, 0.075, 3, -112, -134);
  mountain(52, 20, 1.9, 0, 11, 36, -205);

  const plume = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.ShaderMaterial({ uniforms: shared, vertexShader: S.uvVert, fragmentShader: S.plumeFrag, transparent: true, depthWrite: false }));
  plume.position.set(-112 + 12, 41, -134);
  plume.lookAt(0, 41, 0);
  scene.add(plume);

  // iglú
  const iceMaterial = (seed: number, extra: Partial<Record<"uClear" | "uGlow" | "uThaw", number>> = {}) =>
    new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uSeed: { value: (seed * 0.618) % 1 },
        uFlash: { value: 0 },
        uThaw: { value: extra.uThaw ?? 0 },
        uClear: { value: extra.uClear ?? 0 },
        uGlow: { value: extra.uGlow ?? 1 },
        uAmber: { value: 0 },
      },
      vertexShader: S.iceVert,
      fragmentShader: S.iceFrag,
    });

  const specs = iglooBlocks();
  const rnd = (i: number, k: number) => { const s = Math.sin((i + 1) * k) * 43758.5453; return s - Math.floor(s); };
  const blocks = specs.map((spec, i) => {
    const material = iceMaterial(i);
    const mesh = new THREE.Mesh(spec.geometry, material);
    mesh.position.copy(spec.position);
    scene.add(mesh);
    // bloques cortados que esperan en el patio, fuera del frente
    const a = 1.05 + rnd(i, 12.9898) * (Math.PI * 2 - 2.1), r = 4.6 + rnd(i, 78.233) * 3.4;
    const yard = new THREE.Vector3(Math.sin(a) * r, 0.2, Math.cos(a) * r);
    const outward = spec.position.clone().setY(spec.position.y * 0.6).normalize();
    const flat = new THREE.Quaternion().setFromUnitVectors(outward, new THREE.Vector3(0, 1, 0));
    const yardQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i, 39.425) * 6.28).multiply(flat);
    const mid = spec.position.clone().multiply(new THREE.Vector3(1.5, 1, 1.5)).add(new THREE.Vector3(0, 2.1, 0));
    return { mesh, material, target: spec.position, yard, yardQ, mid };
  });
  const N = blocks.length;
  const HERO_BUILD = 0.72;
  const identity = new THREE.Quaternion(), yaw = new THREE.Quaternion();

  const key = keystone();
  const keyMat = iceMaterial(501, { uGlow: 1.6 });
  const keyMesh = new THREE.Mesh(key.geometry, keyMat);
  scene.add(keyMesh);

  // lámpara de piedra y llama
  const lampStone = new THREE.Mesh(
    new THREE.LatheGeometry([[0, 0], [0.2, 0.01], [0.34, 0.09], [0.38, 0.19], [0.33, 0.2], [0.27, 0.13], [0, 0.11]].map(([x, y]) => new THREE.Vector2(x, y)), 40),
    new THREE.MeshStandardMaterial({ color: "#8a6a4c", emissive: "#4a2408", roughness: 0.9 }),
  );
  lampStone.scale.set(1.25, 1.2, 0.75);
  const plinth = new THREE.Mesh(carvedBlock(1.1, 0.4, 0.8, 300), iceMaterial(300, { uGlow: 0.4 }));
  plinth.position.y = 0.2;
  lampStone.position.y = 0.4;
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.ShaderMaterial({ uniforms: shared, vertexShader: S.uvVert, fragmentShader: S.flameFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flame.position.y = 0.83;
  scene.add(plinth, lampStone, flame);

  const lampLight = new THREE.PointLight("#ff9a45", 6, 9, 1.6);
  lampLight.position.set(0, 0.95, 0);
  const sun = new THREE.DirectionalLight("#9dbcf0", 1.5);
  sun.position.set(-2, 4, 5);
  const hemi = new THREE.HemisphereLight("#b7d4ff", "#26405f", 1.4);
  scene.add(lampLight, sun, hemi);

  // dolores congelados
  const problems = [paperStack(), islands(), report()].map((thing, k) => {
    const x = FIELD[k];
    thing.group.position.set(x, 1.4, PROBLEM_Z);
    thing.group.rotation.y = 0.22;
    const material = iceMaterial(200 + k, { uClear: 1, uGlow: 0.2 });
    material.transparent = true;
    material.depthWrite = false;
    const shell = new THREE.Mesh(carvedBlock(2.15, 2.6, 1.55, 200 + k, undefined, 0.17), material);
    shell.position.set(x, 1.32, PROBLEM_Z);
    shell.rotation.y = 0.22;
    shell.renderOrder = 2;
    scene.add(thing.group, shell);
    return { thing, material, shell };
  });

  // proyectos grabados en la pared interior
  const plaques = projects.map((project, i) => {
    const a = THREE.MathUtils.degToRad(30 + i * 60);
    const g = new THREE.Group();
    const slab = new THREE.Mesh(carvedBlock(1.26, 1.26, 0.16, 400 + i, undefined, 0.09), iceMaterial(400 + i, { uGlow: 0 }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), new THREE.MeshBasicMaterial({ map: plaqueTexture(project, opts.font), transparent: true, color: "#d6d6d6" }));
    face.position.z = 0.15;
    g.add(slab, face);
    g.position.set(Math.sin(a) * 2.22, 1.32, Math.cos(a) * 2.22);
    g.lookAt(0, 1.32, 0);
    scene.add(g);
    return { g, face: face.material };
  });

  // nevada
  const flakes = low ? 600 : 1700;
  const fp = new Float32Array(flakes * 3), fs = new Float32Array(flakes);
  for (let i = 0; i < flakes; i++) {
    fp.set([rnd(i, 3.11) * 30, rnd(i, 7.37) * 14, rnd(i, 11.93) * 30], i * 3);
    fs[i] = 0.25 + Math.pow(rnd(i, 17.17), 3) * 0.9;
  }
  const flakeGeo = new THREE.BufferGeometry();
  flakeGeo.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  flakeGeo.setAttribute("aSize", new THREE.BufferAttribute(fs, 1));
  const flakeMat = new THREE.ShaderMaterial({ uniforms: { ...shared, uScale: { value: 60 } }, vertexShader: S.snowfallVert, fragmentShader: S.snowfallFrag, transparent: true, depthWrite: false });
  const snowfall = new THREE.Points(flakeGeo, flakeMat);
  snowfall.frustumCulled = false;
  snowfall.renderOrder = 3;
  scene.add(snowfall);

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: low ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = low ? null : new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.55, 0.86);
  if (bloom) composer.addPass(bloom);
  const frost = new ShaderPass(S.frostShader);
  composer.addPass(frost);
  composer.addPass(new OutputPass());

  let width = 1, height = 1;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(dpr());
    renderer.setSize(width, height, false);
    composer.setPixelRatio(dpr());
    composer.setSize(width, height);
    camera.aspect = width / height;
    frost.uniforms.uAspect.value = width / height;
    flakeMat.uniforms.uScale.value = height * dpr() * 0.055;
  };
  resize();

  const cam: Pose = poseFor(0, 0, camera.aspect < 0.9);
  const pointer = new THREE.Vector2(), aim = new THREE.Vector2();
  const look = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  let keyShown = 0, born = -1, first = true;

  function render(frame: Frame, time: number, dt: number) {
    if (born < 0) born = time;
    const { act, p, t } = frame;
    const portrait = camera.aspect < 0.9;
    const k = first ? 1 : 1 - Math.exp(-dt * 9);

    // pose: la del acto, mezclada con la entrada del siguiente
    const from = poseFor(act, p, portrait);
    const next = act === ACT.services || act === ACT.packages ? ACT.dawn : Math.min(act + 1, ACT.dawn);
    const to = t > 0 ? poseFor(next, 0, portrait) : from;
    const m = smooth(t);
    const want: Pose = {
      pos: from.pos.clone().lerp(to.pos, act === ACT.build ? inOut(t) : m),
      tgt: from.tgt.clone().lerp(to.tgt, m),
      fov: lerp(from.fov, to.fov, m), sx: lerp(from.sx, to.sx, m), sy: lerp(from.sy, to.sy, m),
    };
    if (act === ACT.build && t > 0) {
      // entrar por la puerta: se alinea con el túnel y avanza a ras
      const door = new THREE.Vector3(0, 0.95, 4.6);
      const u = inOut(t);
      want.pos.copy(u < 0.5 ? from.pos.clone().lerp(door, smooth(u * 2)) : door.clone().lerp(to.pos, smooth(u * 2 - 1)));
      want.tgt.copy(from.tgt.clone().lerp(new THREE.Vector3(0, 0.9, 0), smooth(u * 2)).lerp(to.tgt, smooth(u * 2 - 1)));
    }
    const jumped = cam.pos.distanceTo(want.pos) > 14;
    const kk = jumped || frame.covered ? 1 : k;
    cam.pos.lerp(want.pos, kk);
    cam.tgt.lerp(want.tgt, kk);
    cam.fov = lerp(cam.fov, want.fov, kk);
    cam.sx = lerp(cam.sx, want.sx, kk);
    cam.sy = lerp(cam.sy, want.sy, kk);

    // estado derivado del scroll
    const inside = (act === ACT.inside) || (act === ACT.build && t > 0.55);
    const dawn = act === ACT.dawn ? smooth(0.55 + p * 0.45) : act >= ACT.services ? 0.55 : act === ACT.hero ? 0.16 * (1 - t) + 0.05 : 0.08;
    shared.uDawn.value = dawn;
    shared.uSunDir.value.set(-0.86, lerp(0.02, 0.085, dawn), -0.5).normalize();
    shared.uTime.value = time;
    shared.uLamp.value = lerp(1.65, 0.8, dawn) * (1 + Math.sin(time * 9.1) * 0.035 + Math.sin(time * 23.7) * 0.025);
    renderer.toneMappingExposure = lerp(1.05, 0.72, smooth((dawn - 0.15) / 0.5));
    if (bloom) bloom.strength = lerp(0.5, 0.16, dawn);
    lampLight.intensity = 6 * shared.uLamp.value;
    sun.color.setRGB(lerp(0.35, 1, dawn), lerp(0.5, 0.62, dawn), lerp(0.9, 0.45, dawn));
    hemi.intensity = lerp(1.3, 2.1, dawn);

    const build = act === ACT.hero ? HERO_BUILD
      : act === ACT.frozen ? (p < 0.5 ? HERO_BUILD : 0)
      : act === ACT.build ? clamp((p - 0.03) / 0.9, 0, 1) + smooth(t * 2) * (1 - clamp((p - 0.03) / 0.9, 0, 1))
      : 1;
    const hover = act === ACT.hero ? 1 - smooth(t) : 0;
    const DUR = 0.075;
    const placed = build * N;
    blocks.forEach((b, i) => {
      const u = clamp((build - (i / N) * (1 - DUR)) / DUR, 0, 1);
      const waiting = i - placed;
      if (u <= 0 && hover > 0 && waiting >= -1 && waiting < 11) {
        // en la portada, las siguientes piezas flotan sobre su sitio
        const lift = 0.55 + waiting * 0.075;
        b.mesh.position.copy(b.target).multiplyScalar(1 + lift * 0.3).lerp(b.yard, 1 - hover);
        b.mesh.position.y += lift * 0.5 * hover + Math.sin(time * 0.8 + i * 1.7) * 0.09 * hover;
        b.mesh.quaternion.setFromAxisAngle(right.set(Math.sin(i), Math.cos(i * 2), Math.sin(i * 3)).normalize(), (0.18 + Math.sin(time * 0.5 + i) * 0.08) * hover);
        b.material.uniforms.uFlash.value = 0;
        return;
      }
      if (u >= 1) {
        b.mesh.position.copy(b.target);
        b.mesh.quaternion.copy(identity);
      } else {
        const e = inOut(u), q = 1 - e;
        b.mesh.position.set(0, 0, 0)
          .addScaledVector(b.yard, q * q)
          .addScaledVector(b.mid, 2 * q * e)
          .addScaledVector(b.target, e * e);
        b.mesh.quaternion.slerpQuaternions(b.yardQ, identity, e);
      }
      b.material.uniforms.uFlash.value = u < 1 ? Math.max(0, 1 - Math.abs(u - 0.9) / 0.1) : 0;
    });
    shadows[0].w = 0.5 * clamp(build * 2, 0, 1);

    keyShown = lerp(keyShown, frame.keystone, 1 - Math.exp(-dt * 4));
    const keyOn = act === ACT.dawn || (act === ACT.packages && t > 0);
    keyMesh.visible = keyOn;
    if (keyOn) {
      const gap = 1 - keyShown;
      keyMesh.position.set(0, key.y + gap * 1.15 + Math.sin(time * 1.1) * 0.08 * gap, 0);
      keyMesh.quaternion.setFromAxisAngle(right.set(0.8, 0, -0.6), 0.8 * gap);
      keyMesh.quaternion.multiply(yaw.setFromAxisAngle(up.set(0, 1, 0), gap * (0.5 + Math.sin(time * 0.4) * 0.35)));
      keyMat.uniforms.uAmber.value = 0.1 + gap * 0.08;
      keyMat.uniforms.uFlash.value = Math.max(0, 1 - Math.abs(keyShown - 0.95) / 0.05) * 0.8;
    }

    const s = act === ACT.frozen ? p * 3 : act > ACT.frozen ? 3 : 0;
    const near = act <= ACT.frozen || (act === ACT.build && p < 0.1);
    problems.forEach(({ thing, material, shell }, i) => {
      const thaw = smooth((s - i - 0.16) / 0.48);
      material.uniforms.uThaw.value = thaw;
      shell.visible = near && thaw < 0.995;
      thing.group.visible = near;
      if (near) thing.update(thaw, time);
    });
    plaques.forEach(({ g }) => (g.visible = inside));

    // escarcha: se derrite al cargar y crece al cruzar la puerta
    const intro = 1 - smooth((time - born) / 1.6);
    let ice = intro * 0.75;
    if (act === ACT.build && t > 0) ice = Math.max(ice, Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 1.6) * 0.82);
    if (act === ACT.inside && t > 0) ice = Math.max(ice, smooth(t * 1.4) * 0.8);
    frost.uniforms.uFrost.value = ice;

    pointer.lerp(aim, 1 - Math.exp(-dt * 4));
    camera.position.copy(cam.pos);
    look.copy(cam.tgt).sub(cam.pos).normalize();
    right.crossVectors(look, camera.up).normalize();
    up.crossVectors(right, look);
    const reach = inside ? 0.09 : 0.42;
    camera.position.addScaledVector(right, pointer.x * reach + Math.sin(time * 0.21) * reach * 0.18);
    camera.position.addScaledVector(up, -pointer.y * reach * 0.6 + Math.sin(time * 0.33) * reach * 0.12);
    if (camera.position.y < 0.3) camera.position.y = 0.3;
    camera.lookAt(cam.tgt);
    camera.fov = cam.fov;
    camera.setViewOffset(width, height, -cam.sx * width, cam.sy * height, width, height);
    skyMesh.position.copy(camera.position);

    // solo la placa que se está mirando va encendida
    if (inside) plaques.forEach(({ g, face }) => {
      const facing = right.copy(g.position).sub(camera.position).setY(0).normalize().dot(up.copy(cam.tgt).sub(cam.pos).setY(0).normalize());
      face.opacity = 0.08 + 0.92 * THREE.MathUtils.smoothstep(facing, 0.78, 0.96);
    });
    composer.render();
    first = false;
  }

  return {
    render,
    resize,
    pointer(x: number, y: number) { aim.set(x, y); },
    dispose() {
      composer.dispose();
      target.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((mat) => { (mat as THREE.MeshBasicMaterial).map?.dispose(); mat.dispose(); });
      });
      renderer.dispose();
    },
  };
}
export type World = ReturnType<typeof createWorld>;
