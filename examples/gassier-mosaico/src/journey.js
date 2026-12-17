/**
 * One cast, many formations: scroll re-forms the same objects instead of moving to a new section.
 * three >= 0.180. Page: one <section data-state="n" style="--len:300"> per chapter, height
 * --len * 1svh, with a sticky 100svh child for its text.
 *
 *   const cast = createCast({ mesh: instancedMesh, formations, delays });
 *   addEventListener("scroll", () => (where = readJourney(sections)));
 *   // each frame: const { state, k } = cast.pose(where, time);  then frame the camera with k
 */
import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * state: chapter on screen. t: 0→1 cut into the next one, while it scrolls up into view.
 * hold: 0→1 through the chapter's own length, for motion inside a formation.
 */
export function readJourney(sections, y = scrollY, viewport = innerHeight) {
  let state = 0;
  sections.forEach((el, i) => { if (y >= el.offsetTop - 1) state = i; });
  const el = sections[state], next = sections[state + 1];
  return {
    state,
    t: next ? clamp(1 - (next.offsetTop - y) / viewport, 0, 1) : 0,
    hold: clamp((y - el.offsetTop) / Math.max(1, el.offsetHeight - (next ? viewport : 0)), 0, 1),
  };
}

/** Text opacity for section i: it leaves early in the cut and the next arrives late. */
export function shown(i, { state, t }) {
  if (i === state) return clamp(1 - (t - 0.05) * 2.4, 0, 1);
  return i === state + 1 ? clamp((t - 0.6) * 2.5, 0, 1) : 0;
}

/**
 * formations[n](i, object3d, time, hold): place member i for chapter n.
 * delays[n](i) -> 0..1: who leaves first in cut n (radial, random, ring by ring, sweep).
 * flip: turn members half a turn per cut, so back faces can carry the next picture.
 */
export function createCast({ mesh, formations, delays, spread = 0.45, lift = 2.5, flip = false, each }) {
  const count = mesh.count;
  const a = new THREE.Object3D(), b = new THREE.Object3D(), out = new THREE.Object3D();
  const turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const noise = Array.from({ length: count * 3 }, (_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1);
  let now = null, last = 0;

  return {
    pose(target, time) {
      const dt = clamp(time - last || 0.016, 0, 0.05);
      last = time;
      const goal = target.state + target.t;
      now = now === null || Math.abs(now - goal) > 1.6 ? goal : now + (goal - now) * Math.min(1, dt * 9);
      const state = Math.min(Math.floor(now + 1e-4), formations.length - 1);
      const t = clamp(now - state, 0, 1), to = Math.min(state + 1, formations.length - 1);
      const hold = state === target.state ? target.hold : state < target.state ? 1 : 0;
      const delay = delays[state % delays.length];
      for (let i = 0; i < count; i++) {
        formations[state](i, a, time, hold);
        if (flip) a.quaternion.multiply(turn.setFromAxisAngle(UP, (state % 2) * Math.PI));
        const k = ease(clamp((t - delay(i) * spread) / (1 - spread), 0, 1));
        out.position.copy(a.position);
        out.quaternion.copy(a.quaternion);
        out.scale.copy(a.scale);
        if (k > 0) {
          formations[to](i, b, time, 0);
          if (flip) b.quaternion.multiply(turn.setFromAxisAngle(UP, ((state + 1) % 2) * Math.PI));
          const arc = Math.sin(k * Math.PI);                 // members travel on arcs, never straight
          out.position.lerp(b.position, k);
          out.position.x += arc * noise[i * 3] * lift;
          out.position.y += arc * noise[i * 3 + 1] * lift * 0.7;
          out.position.z += arc * (0.5 + Math.abs(noise[i * 3 + 2])) * lift;
          out.quaternion.slerp(b.quaternion, k);
          out.scale.lerp(b.scale, k);
        }
        each?.(i, out, { state, t, k, hold, dt, time });     // hover, the piece in motion, etc.
        out.updateMatrix();
        mesh.setMatrixAt(i, out.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.boundingSphere = null;                             // so raycasts follow the new shape
      return { state, to, t, k: ease(t), hold, dt };
    },
    reset() { now = null; },
  };
}

/** Let one InstancedMesh show a single picture across members (and another on their backs). */
export function sliceAcross(material, geometry, cols, rows) {
  if (!geometry.getAttribute("aCell")) {
    const cells = new Float32Array(cols * rows * 2);
    for (let i = 0; i < cols * rows; i++) cells.set([(i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows], i * 2);
    geometry.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
  }
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = "attribute vec2 aCell;\n" + shader.vertexShader.replace("#include <uv_vertex>",
      `#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = vMapUv * vec2(${(1 / cols).toFixed(6)}, ${(1 / rows).toFixed(6)}) + aCell;\n#endif`);
  };
  material.customProgramCacheKey = () => `slice${cols}x${rows}`;
  return material;
}
