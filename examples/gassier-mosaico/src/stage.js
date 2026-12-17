/**
 * Studio stage: the lighting/render baseline every scene starts from, so quality does not
 * depend on re-inventing it. three >= 0.180. Copy into the project and adapt.
 *
 *   const stage = await createStage({ canvas, hdri: "assets/studio/studio_1k.hdr" });
 *   const oak = await stage.pbr("assets/oak_veneer_01", { repeat: [2, 2] });
 *   stage.scene.add(new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial(oak)));
 *   stage.key({ position: [-4, 8, 3], intensity: 2.5 });
 *   stage.frame({ position: [0, 6, 6], target: [0, 0, 0] });
 *   stage.render();  // once for stills; inside setAnimationLoop for motion
 */
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export async function createStage({
  canvas, hdri, fov = 28, exposure = 1, environment = 0.9, background = "#111111",
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2), ao = { radius: 0.35, intensity: 1 }, shadowSize = 4096,
} = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.AgXToneMapping; // holds saturated colour without clipping
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  if (hdri) {
    const map = await new HDRLoader().loadAsync(hdri);
    map.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(map).texture;
    scene.environmentIntensity = environment;
    map.dispose();
    pmrem.dispose();
  }

  const camera = new THREE.PerspectiveCamera(fov, canvas.clientWidth / canvas.clientHeight, 0.1, 200);
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  composer.setSize(size.x, size.y);
  composer.addPass(new RenderPass(scene, camera));
  if (ao) {
    const gtao = new GTAOPass(scene, camera, size.x, size.y);
    gtao.updateGtaoMaterial({ radius: ao.radius, samples: 24, scale: 1 });
    gtao.blendIntensity = ao.intensity;
    composer.addPass(gtao);
  }
  composer.addPass(new OutputPass());

  const loader = new THREE.TextureLoader();
  const texture = async (url, { repeat = [1, 1], srgb = false, rotation = 0 } = {}) => {
    const map = await loader.loadAsync(url);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(...repeat);
    map.rotation = rotation;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) map.colorSpace = THREE.SRGBColorSpace;
    return map;
  };

  return {
    THREE, renderer, scene, camera, texture,
    /** Poly Haven folder written by scripts/polyhaven.py -> material parameters. */
    async pbr(folder, options = {}) {
      const [map, normalMap, arm] = await Promise.all([
        texture(`${folder}/color.jpg`, { ...options, srgb: true }),
        texture(`${folder}/normal.jpg`, options),
        texture(`${folder}/arm.jpg`, options),
      ]);
      return { map, normalMap, roughnessMap: arm, aoMap: arm, metalness: 0 };
    },
    /** One warm, low key light with a soft shadow: the shape of the image comes from this. */
    key({ position = [-5, 8, 4], intensity = 2.5, color = "#fff1de", area = 10, softness = 5 } = {}) {
      const light = new THREE.DirectionalLight(color, intensity);
      light.position.set(...position);
      light.castShadow = true;
      light.shadow.mapSize.set(shadowSize, shadowSize);
      Object.assign(light.shadow.camera, { left: -area, right: area, top: area, bottom: -area, far: 60 });
      light.shadow.radius = softness;
      light.shadow.bias = -0.0002;
      light.shadow.normalBias = 0.02;
      scene.add(light);
      return light;
    },
    frame({ position, target: look = [0, 0, 0] }) {
      camera.position.set(...position);
      camera.lookAt(...look);
    },
    render() { composer.render(); },
    /** Call when the canvas CSS box changes; the composer keeps device pixels. */
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      renderer.setSize(w, h, false);
      const s = renderer.getDrawingBufferSize(new THREE.Vector2());
      composer.setSize(s.x, s.y);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    dispose() { composer.dispose(); target.dispose(); renderer.dispose(); },
  };
}

/** Deterministic noise in [0,1) so a comp renders the same every time. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2D canvas -> colour texture (painted tiles, printed labels, measuring tape...). */
export function paint(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}
