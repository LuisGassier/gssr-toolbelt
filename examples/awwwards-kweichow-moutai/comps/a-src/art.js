// All geometry and textures for the Moutai world are authored here, in code.
// No downloaded models, no borrowed product photography.
import * as THREE from "three";

/* ------------------------------------------------------------------ utils */

export function mulberry32(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas2d(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function textureFrom(canvas, { srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/* --------------------------------------------------------------- textures */

/** Warm fibrous paper for the bottle label. */
function paintLabel(width = 2048, height = 1024) {
  const [c, g] = canvas2d(width, height);
  const rnd = mulberry32(1915);
  const bg = g.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#f6ecd7");
  bg.addColorStop(0.55, "#efe2c7");
  bg.addColorStop(1, "#e7d5b4");
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  // paper fibres
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const len = 6 + rnd() * 30;
    g.strokeStyle = rnd() > 0.5 ? "rgba(110,72,32,0.05)" : "rgba(255,252,240,0.09)";
    g.lineWidth = 0.6 + rnd() * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (rnd() - 0.5) * 5);
    g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const r = 60 + rnd() * 180;
    const stain = g.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, "rgba(150,100,45,0.035)");
    stain.addColorStop(1, "rgba(150,100,45,0)");
    g.fillStyle = stain;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // typeset frame
  g.strokeStyle = "#1a110b";
  g.lineWidth = 12;
  g.strokeRect(54, 54, width - 108, height - 108);
  g.strokeStyle = "#8f1a12";
  g.lineWidth = 4;
  g.strokeRect(86, 86, width - 172, height - 172);
  g.strokeStyle = "rgba(26,17,11,0.55)";
  g.lineWidth = 2;
  g.strokeRect(100, 100, width - 200, height - 200);

  // red diagonal band (a broad nod to the Feitian label, not a replica)
  g.save();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(620, 0);
  g.lineTo(0, 620);
  g.closePath();
  g.clip();
  const band = g.createLinearGradient(0, 0, 620, 620);
  band.addColorStop(0, "#8d130f");
  band.addColorStop(0.55, "#c42017");
  band.addColorStop(1, "#a81711");
  g.fillStyle = band;
  g.fillRect(0, 0, 620, 620);
  g.strokeStyle = "#e6b45a";
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, 520);
  g.lineTo(520, 0);
  g.stroke();
  g.strokeStyle = "#e6b45a";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, 558);
  g.lineTo(558, 0);
  g.stroke();
  g.restore();

  // gold sun / grain emblem inside the band
  g.save();
  g.translate(218, 218);
  g.strokeStyle = "#e9ba62";
  g.fillStyle = "rgba(233,186,98,0.14)";
  g.lineWidth = 7;
  g.beginPath();
  g.arc(0, 0, 112, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = 128;
    const r1 = i % 3 === 0 ? 170 : 152;
    g.lineWidth = i % 3 === 0 ? 7 : 4;
    g.beginPath();
    g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    g.stroke();
  }
  // three stylised sorghum grains
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i - 1) * 0.62;
    g.save();
    g.rotate(a);
    g.fillStyle = "#f0c36d";
    g.beginPath();
    g.ellipse(0, -36, 20, 42, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.restore();

  // top band microtext (left of the diagonal)
  g.save();
  g.translate(690, 142);
  g.fillStyle = "rgba(26,17,11,0.72)";
  g.font = '600 26px "Archivo", sans-serif';
  g.textBaseline = "middle";
  try { g.letterSpacing = "9px"; } catch {}
  g.fillText("KWEICHOW · MOUTAI · 53% VOL", 0, 0);
  g.restore();

  // center block
  const cx = 1210;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#18100b";
  g.font = '900 212px "Noto Serif SC", serif';
  try { g.letterSpacing = "10px"; } catch {}
  g.fillText("贵州茅台酒", cx + 18, 352);

  // rule + diamond
  g.strokeStyle = "#8f1a12";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(cx - 410, 508);
  g.lineTo(cx - 34, 508);
  g.moveTo(cx + 34, 508);
  g.lineTo(cx + 410, 508);
  g.stroke();
  g.save();
  g.translate(cx, 508);
  g.rotate(Math.PI / 4);
  g.fillStyle = "#a61a13";
  g.fillRect(-15, -15, 30, 30);
  g.restore();

  g.fillStyle = "#1a110b";
  g.font = '700 68px "Bodoni Moda", serif';
  try { g.letterSpacing = "16px"; } catch {}
  g.fillText("KWEICHOW MOUTAI", cx + 12, 604);

  g.fillStyle = "#7c1811";
  g.font = '700 52px "Noto Serif SC", serif';
  try { g.letterSpacing = "22px"; } catch {}
  g.fillText("酱香型白酒", cx + 22, 700);

  g.fillStyle = "#22160e";
  g.font = '500 44px "Archivo", sans-serif';
  try { g.letterSpacing = "5px"; } catch {}
  g.fillText("53% vol   ·   500 ml", cx + 4, 806);

  g.fillStyle = "rgba(34,22,14,0.8)";
  g.font = '700 34px "Noto Serif SC", serif';
  try { g.letterSpacing = "8px"; } catch {}
  g.fillText("贵州 · 仁怀 · 茅台镇", cx + 8, 872);

  // seal
  g.save();
  g.translate(342, 790);
  g.rotate(-0.07);
  g.fillStyle = "#a91b13";
  g.fillRect(-72, -72, 144, 144);
  g.strokeStyle = "rgba(246,236,215,0.85)";
  g.lineWidth = 5;
  g.strokeRect(-60, -60, 120, 120);
  g.fillStyle = "#f6ecd7";
  g.font = '900 92px "Noto Serif SC", serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("茅", 0, 4);
  g.restore();

  // right-side vertical colophon
  g.save();
  g.translate(width - 168, 280);
  g.fillStyle = "rgba(26,17,11,0.62)";
  g.font = '700 34px "Noto Serif SC", serif';
  g.textAlign = "center";
  for (let i = 0; i < 4; i++) g.fillText(["酱", "香", "型", "白"][i], 0, i * 52);
  g.restore();
  g.fillStyle = "rgba(26,17,11,0.55)";
  g.font = '700 34px "Noto Serif SC", serif';
  g.textAlign = "center";
  const tail = ["酒", "·", "空", "杯", "留", "香"];
  tail.forEach((ch, i) => g.fillText(ch, width - 168, 500 + i * 52));

  return c;
}

/** Terracotta clay, with kiln variation and throwing rings. */
function paintClay(width = 512, height = 512) {
  const [c, g] = canvas2d(width, height);
  const rnd = mulberry32(53);
  const grad = g.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#6e3923");
  grad.addColorStop(0.22, "#97522f");
  grad.addColorStop(0.55, "#a75c35");
  grad.addColorStop(0.82, "#7d4026");
  grad.addColorStop(1, "#4f2819");
  g.fillStyle = grad;
  g.fillRect(0, 0, width, height);

  // throwing rings
  for (let y = 0; y < height; y += 5 + Math.floor(rnd() * 6)) {
    g.strokeStyle = rnd() > 0.5 ? "rgba(42,18,8,0.07)" : "rgba(246,190,130,0.035)";
    g.lineWidth = 0.7 + rnd() * 1.4;
    g.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const yy = y + Math.sin(x * 0.035 + y * 0.1) * 1.8;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  // kiln blotches
  for (let i = 0; i < 190; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const r = 4 + rnd() * 34;
    const dark = rnd() > 0.48;
    const blot = g.createRadialGradient(x, y, 0, x, y, r);
    blot.addColorStop(0, dark ? "rgba(45,20,10,0.20)" : "rgba(240,180,110,0.14)");
    blot.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = blot;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // grit
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(40,18,8,0.2)" : "rgba(255,220,175,0.12)";
    g.fillRect(rnd() * width, rnd() * height, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
  }
  // mineral bloom on the shoulder
  for (let i = 0; i < 24; i++) {
    const x = rnd() * width;
    const y = 40 + rnd() * 110;
    const r = 14 + rnd() * 38;
    const bloom = g.createRadialGradient(x, y, 0, x, y, r);
    bloom.addColorStop(0, "rgba(230,214,190,0.13)");
    bloom.addColorStop(1, "rgba(230,214,190,0)");
    g.fillStyle = bloom;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/** Dark earth for the floor of the cellars and fields. */
export function makeEarthMaterial(anisotropy = 8) {
  const [c, g] = canvas2d(512, 512);
  const rnd = mulberry32(1704);
  g.fillStyle = "#1c110b";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3800; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 1 + rnd() * 7;
    g.fillStyle = rnd() > 0.52 ? "rgba(92,56,32,0.16)" : "rgba(4,2,1,0.22)";
    g.beginPath();
    g.ellipse(x, y, r * 2.2, r, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = "rgba(120,74,40,0.10)";
    g.lineWidth = 1 + rnd() * 2;
    g.beginPath();
    const x = rnd() * 512, y = rnd() * 512;
    g.moveTo(x, y);
    g.bezierCurveTo(x + 30, y + rnd() * 20, x + 70, y - rnd() * 20, x + 120, y + rnd() * 12);
    g.stroke();
  }
  const map = textureFrom(c, { anisotropy });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(10, 10);
  return new THREE.MeshStandardMaterial({ map, color: "#9b8069", roughness: 0.97, metalness: 0 });
}

/** Dark lacquer for the round table and lazy Susan. */
export function makeLacquerMaterial({ color = "#2b0c09", edge = null } = {}) {
  const [c, g] = canvas2d(512, 512);
  const rnd = mulberry32(888);
  g.fillStyle = color;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 512;
    g.strokeStyle = rnd() > 0.5 ? "rgba(255,135,70,0.045)" : "rgba(0,0,0,0.22)";
    g.lineWidth = 0.6 + rnd() * 2.4;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 22, 170, x - 26, 330, x + 12, 512);
    g.stroke();
  }
  const map = textureFrom(c);
  return new THREE.MeshPhysicalMaterial({
    map,
    color: "#ffffff",
    roughness: 0.26,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.9,
  });
}

/* --------------------------------------------------------------- geometry */

/** Moutai-style porcelain bottle, base at y=0, about 2.58 units tall. */
export function createBottle({ anisotropy = 8 } = {}) {
  const group = new THREE.Group();
  group.name = "moutai-bottle";

  const profile = [
    [0.0, 0.0], [0.39, 0.0], [0.438, 0.012], [0.452, 0.045], [0.455, 0.10],
    [0.455, 1.30], [0.447, 1.42], [0.415, 1.54], [0.345, 1.67], [0.255, 1.80],
    [0.185, 1.91], [0.158, 2.00], [0.152, 2.08], [0.152, 2.235],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const bodyGeo = new THREE.LatheGeometry(profile, 112);
  // make sure lathe normals are clean after the sharp base corner
  bodyGeo.computeVertexNormals();
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: "#f1e7d4",
    roughness: 0.19,
    metalness: 0.0,
    clearcoat: 0.62,
    clearcoatRoughness: 0.14,
    sheen: 0.35,
    sheenColor: new THREE.Color("#fff3dc"),
    sheenRoughness: 0.5,
    envMapIntensity: 0.95,
  });
  const body = new THREE.Mesh(bodyGeo, porcelain);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // gently bevelled foot ring
  const footGeo = new THREE.TorusGeometry(0.428, 0.016, 10, 96);
  const foot = new THREE.Mesh(footGeo, porcelain);
  foot.rotation.x = Math.PI / 2;
  foot.position.y = 0.02;
  group.add(foot);

  // paper label wrapped over the front 226 degrees
  const labelCanvas = paintLabel();
  const labelTex = textureFrom(labelCanvas, { anisotropy });
  const thetaLength = Math.PI * 1.255;
  const labelGeo = new THREE.CylinderGeometry(0.459, 0.459, 1.15, 64, 1, true, -thetaLength / 2, thetaLength);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.66,
    metalness: 0.0,
    side: THREE.DoubleSide,
    envMapIntensity: 0.35,
  });
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.y = 0.80;
  label.castShadow = false;
  group.add(label);

  // fine gold hairline at the label edge (reads as gilding under the rim light)
  const labelEdgeMat = new THREE.MeshStandardMaterial({ color: "#b9863c", roughness: 0.34, metalness: 0.85 });
  for (const y of [0.225, 1.375]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4595, 0.006, 6, 96, thetaLength), labelEdgeMat);
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = Math.PI / 2 - thetaLength / 2;
    ring.position.y = y;
    group.add(ring);
  }

  // cap assembly
  const redLacquer = new THREE.MeshPhysicalMaterial({
    color: "#a91812", roughness: 0.26, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.22, envMapIntensity: 0.9,
  });
  const gold = new THREE.MeshStandardMaterial({ color: "#c89a4a", roughness: 0.3, metalness: 0.92, envMapIntensity: 1.1 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.181, 0.183, 0.05, 72), gold);
  collar.position.y = 2.238;
  group.add(collar);
  const capProfile = [
    [0.0, 2.255], [0.174, 2.255], [0.183, 2.29], [0.186, 2.43], [0.176, 2.50], [0.135, 2.545], [0.07, 2.565], [0.0, 2.57],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 72), redLacquer);
  cap.castShadow = true;
  group.add(cap);
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.1875, 0.1875, 0.018, 72), gold);
  capBand.position.y = 2.34;
  group.add(capBand);
  const capTop = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.008, 8, 72), gold);
  capTop.rotation.x = Math.PI / 2;
  capTop.position.y = 2.548;
  group.add(capTop);

  // ribbon: a band around the neck, a knot and two tails that fall over the shoulder
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: "#8c110d", roughness: 0.56, metalness: 0.0, sheen: 0.24, sheenColor: new THREE.Color("#d84230"),
    sheenRoughness: 0.45, side: THREE.DoubleSide, envMapIntensity: 0.3,
  });
  const neckBand = new THREE.Mesh(new THREE.CylinderGeometry(0.159, 0.161, 0.052, 72, 1, true), ribbonMat);
  neckBand.position.y = 2.142;
  group.add(neckBand);
  const knot = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0125, 10, 28), ribbonMat);
  knot.position.set(0, 2.132, 0.176);
  knot.rotation.x = 0.35;
  knot.castShadow = true;
  group.add(knot);

  const ribbonGeo = (pts, width) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const N = 26;
    const pos = new Float32Array((N + 1) * 2 * 3);
    const uv = new Float32Array((N + 1) * 2 * 2);
    const idx = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const radial = new THREE.Vector3(p.x, 0, p.z).normalize();
      const side = new THREE.Vector3().crossVectors(tan, radial);
      if (side.lengthSq() < 0.01) side.crossVectors(tan, up);
      side.normalize();
      const w = width * (0.82 + 0.18 * Math.sin(t * Math.PI)) * (t > 0.92 ? 1 - (t - 0.92) * 3.2 : 1);
      const a = p.clone().addScaledVector(side, w / 2);
      const b = p.clone().addScaledVector(side, -w / 2);
      pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      uv.set([0, 1 - t, 1, 1 - t], i * 4);
      if (i < N) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  const tailA = new THREE.Mesh(
    ribbonGeo(
      [
        [-0.04, 2.125, 0.185], [-0.15, 2.095, 0.29], [-0.245, 1.955, 0.38], [-0.305, 1.75, 0.435],
        [-0.335, 1.44, 0.465], [-0.36, 1.08, 0.478], [-0.42, 0.72, 0.487], [-0.455, 0.5, 0.49],
      ],
      0.078
    ),
    ribbonMat
  );
  tailA.castShadow = true;
  group.add(tailA);
  const tailB = new THREE.Mesh(
    ribbonGeo(
      [
        [0.04, 2.125, 0.185], [0.15, 2.095, 0.29], [0.25, 1.955, 0.38], [0.33, 1.78, 0.432],
        [0.375, 1.58, 0.46], [0.405, 1.36, 0.472], [0.445, 1.16, 0.478],
      ],
      0.07
    ),
    ribbonMat
  );
  tailB.castShadow = true;
  group.add(tailB);

  // soft contact shadow to seat the bottle even when real shadows are off
  const [sc, sg] = canvas2d(256, 256);
  const rg = sg.createRadialGradient(128, 128, 4, 128, 128, 124);
  rg.addColorStop(0, "rgba(0,0,0,0.72)");
  rg.addColorStop(0.42, "rgba(0,0,0,0.38)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = rg;
  sg.fillRect(0, 0, 256, 256);
  const shadowMat = new THREE.MeshBasicMaterial({ map: textureFrom(sc), transparent: true, depthWrite: false, opacity: 0.8 });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), shadowMat);
  blob.rotation.x = -Math.PI / 2;
  blob.position.set(0.1, 0.012, 0.05);
  blob.renderOrder = 1;
  group.add(blob);

  group.userData = { label, labelMat, porcelain, ribbonMat, blob };
  return group;
}

/** A squat, big-bellied terracotta storage jar. Base at y=0, ~1.66 units tall. */
export function createJarGeometry() {
  const pts = [
    [0.0, 0.0], [0.45, 0.0], [0.53, 0.02], [0.64, 0.085], [0.80, 0.28], [0.89, 0.56],
    [0.92, 0.8], [0.88, 1.02], [0.76, 1.22], [0.58, 1.36], [0.475, 1.43], [0.445, 1.48],
    [0.47, 1.535], [0.515, 1.58], [0.5, 1.625], [0.37, 1.655], [0.0, 1.63],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 42);
  geo.computeVertexNormals();
  return geo;
}

export function makeJarMaterial(anisotropy = 8) {
  const map = textureFrom(paintClay(), { anisotropy });
  map.wrapS = THREE.RepeatWrapping;
  const bump = textureFrom(paintClay(), { srgb: false, anisotropy: 4 });
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.014,
    roughness: 0.82,
    metalness: 0.0,
    envMapIntensity: 0.35,
  });
}

/* ------------------------------------------------------------ backdrop type */

/** One canvas that is repainted per chapter; the giant word lives inside the 3D scene. */
export function createBackword() {
  const [c, g] = canvas2d(2048, 1024);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: 0.9,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 0;

  function paint({ word, font = "display", color = "#f3e3c6", size = null, spacing = 0 }) {
    g.clearRect(0, 0, 2048, 1024);
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = size;
    if (!px) {
      if (font === "brush") px = word.length >= 4 ? 500 : 760;
      else px = word.length >= 6 ? 465 : word.length >= 4 ? 540 : word.length >= 2 ? 800 : 900;
    }
    const face = font === "brush" ? '"Ma Shan Zheng", "Noto Serif SC", serif' : '"Bodoni Moda", Georgia, serif';
    g.font = `${font === "brush" ? 400 : 700} ${px}px ${face}`;
    try { g.letterSpacing = `${spacing}px`; } catch {}
    // ink bleed: a few soft offset passes, then the clean letterform
    g.fillStyle = "rgba(0,0,0,0.16)";
    for (const [dx, dy] of [[7, 8], [-6, 5], [4, -6]]) g.fillText(word, 1024 + dx, 512 + dy);
    g.fillStyle = color;
    g.fillText(word, 1024, 512);
    // grain erosion so the letters feel printed on the air
    const rnd = mulberry32(word.length * 977 + word.charCodeAt(0));
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 420; i++) {
      const a = rnd() * Math.PI * 2;
      const rad = 240 + rnd() * 660;
      const x = 1024 + Math.cos(a) * rad * 0.95;
      const y = 512 + Math.sin(a) * rad * 0.5;
      g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.18})`;
      g.beginPath();
      g.arc(x, y, 0.6 + rnd() * 3.2, 0, Math.PI * 2);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    tex.needsUpdate = true;
  }
  return { mesh, mat, paint };
}
