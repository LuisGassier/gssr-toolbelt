// Cobalt-and-white porcelain world. Every mesh and texture is authored here, in code.
// No borrowed photography, models or brand artwork.
import * as THREE from "three";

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
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

function textureFrom(canvas, { srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

const COBALT = "#1b3f78";
const COBALT_DEEP = "#15305c";

/* ------------------------------------------------------------- plate art */

/** One giant charger plate, hand-painted in cobalt with exact, repeated geometry. */
export function paintPlate(size = 2048) {
  const [c, g] = canvas2d(size, size);
  const C = size / 2, R = size * 0.495;
  const rnd = mulberry32(1704);

  // glazed porcelain ground
  const bg = g.createRadialGradient(C * 0.86, C * 0.82, size * 0.02, C, C, R);
  bg.addColorStop(0, "#fffefb");
  bg.addColorStop(0.5, "#f7f3ea");
  bg.addColorStop(0.84, "#ebe5d9");
  bg.addColorStop(0.955, "#d3ccc0");
  bg.addColorStop(1, "#b7b0a4");
  g.fillStyle = bg;
  g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.fill();

  // glaze mottling + tiny kiln specks
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * R * 0.95;
    const x = C + Math.cos(a) * rad, y = C + Math.sin(a) * rad;
    const r = 40 + rnd() * 150;
    const blot = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.55;
    blot.addColorStop(0, dark ? "rgba(118,112,98,0.035)" : "rgba(255,255,255,0.08)");
    blot.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = blot; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(60,72,92,0.055)" : "rgba(255,255,255,0.12)";
    g.fillRect(C + (rnd() - 0.5) * R * 1.9, C + (rnd() - 0.5) * R * 1.9, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
  }

  // soft well (the centre is slightly recessed)
  const well = g.createRadialGradient(C - R * 0.05, C - R * 0.05, R * 0.05, C, C, R * 0.555);
  well.addColorStop(0, "rgba(255,255,255,0.55)");
  well.addColorStop(0.72, "rgba(244,240,232,0.25)");
  well.addColorStop(0.93, "rgba(121,116,104,0.16)");
  well.addColorStop(1, "rgba(121,116,104,0.02)");
  g.fillStyle = well;
  g.beginPath(); g.arc(C, C, R * 0.56, 0, Math.PI * 2); g.fill();

  const ring = (r, w, color, alpha = 1) => {
    g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w;
    g.beginPath(); g.arc(C, C, r, 0, Math.PI * 2); g.stroke(); g.restore();
  };

  // cobalt border
  ring(R * 0.978, 16, COBALT);
  ring(R * 0.952, 4, COBALT, 0.9);
  ring(R * 0.928, 7, COBALT, 0.95);

  // 18 outward petals, each drawn from the same brush path
  g.save();
  g.translate(C, C);
  const petal = (rB, rT, w, wLine, inner) => {
    g.strokeStyle = COBALT;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = wLine;
    g.beginPath();
    g.moveTo(0, -rB);
    g.bezierCurveTo(w, -(rB + (rT - rB) * 0.26), w, -(rB + (rT - rB) * 0.72), 0, -rT);
    g.bezierCurveTo(-w, -(rB + (rT - rB) * 0.72), -w, -(rB + (rT - rB) * 0.26), 0, -rB);
    g.stroke();
    if (inner) {
      g.lineWidth = wLine * 0.42;
      g.beginPath();
      g.moveTo(0, -(rB + (rT - rB) * 0.18));
      g.lineTo(0, -(rB + (rT - rB) * 0.74));
      g.stroke();
      g.fillStyle = COBALT;
      g.beginPath(); g.arc(0, -rT - R * 0.012, R * 0.0065, 0, Math.PI * 2); g.fill();
    }
  };
  for (let i = 0; i < 18; i++) {
    g.save();
    g.rotate((i / 18) * Math.PI * 2);
    petal(R * 0.772, R * 0.902, R * 0.03, 7, true);
    g.restore();
  }

  // 9 filled leaves with reserved (white) veins
  for (let i = 0; i < 9; i++) {
    g.save();
    g.rotate(((i + 0.5) / 9) * Math.PI * 2);
    const rB = R * 0.592, rT = R * 0.738, w = R * 0.047;
    g.fillStyle = COBALT;
    g.beginPath();
    g.moveTo(0, -rB);
    g.bezierCurveTo(w, -(rB + (rT - rB) * 0.3), w * 0.85, -(rB + (rT - rB) * 0.78), 0, -rT);
    g.bezierCurveTo(-w * 0.85, -(rB + (rT - rB) * 0.78), -w, -(rB + (rT - rB) * 0.3), 0, -rB);
    g.closePath(); g.fill();
    g.strokeStyle = "#f5f1e8";
    g.lineCap = "round";
    g.lineWidth = R * 0.0068;
    g.beginPath(); g.moveTo(0, -(rB + R * 0.016)); g.lineTo(0, -(rT - R * 0.024)); g.stroke();
    const veins = [0.36, 0.52, 0.68];
    for (const t of veins) {
      const y = -(rB + (rT - rB) * t);
      const spread = w * 0.62 * Math.sin(Math.PI * Math.min(1, t * 1.08));
      g.lineWidth = R * 0.0052;
      g.beginPath(); g.moveTo(0, y + R * 0.012); g.lineTo(-spread, y - R * 0.008); g.stroke();
      g.beginPath(); g.moveTo(0, y + R * 0.012); g.lineTo(spread, y - R * 0.008); g.stroke();
    }
    g.restore();
  }

  // pearl dots between the leaves
  for (let i = 0; i < 18; i++) {
    g.save();
    g.rotate(((i + 0.5) / 18) * Math.PI * 2);
    g.fillStyle = COBALT;
    g.beginPath(); g.arc(0, -R * 0.572, R * 0.0085, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  ring(R * 0.552, 4, COBALT, 0.92);
  ring(R * 0.536, 2, COBALT, 0.7);
  ring(R * 0.498, 11, COBALT, 0.95);

  // rice-grain border inside the well
  for (let i = 0; i < 44; i++) {
    g.save();
    g.translate(C, C);
    g.rotate((i / 44) * Math.PI * 2);
    g.translate(0, -R * 0.515);
    g.rotate(Math.PI / 2);
    g.fillStyle = COBALT;
    g.beginPath(); g.ellipse(0, 0, R * 0.0052, R * 0.0118, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  ring(R * 0.47, 4, COBALT, 0.82);
  ring(R * 0.455, 1.6, COBALT, 0.5);

  // maker's seal on the rim: part of the plate, so it rotates with the table
  g.save();
  g.translate(C, C);
  g.rotate((-148 * Math.PI) / 180);
  g.translate(0, -R * 0.945);
  g.rotate(0.08);
  const s = R * 0.072;
  g.fillStyle = "#b5231a";
  g.fillRect(-s / 2, -s / 2, s, s);
  g.strokeStyle = "rgba(250,238,220,0.85)";
  g.lineWidth = 4;
  g.strokeRect(-s / 2 + 7, -s / 2 + 7, s - 14, s - 14);
  g.fillStyle = "#faefdc";
  g.font = `900 ${s * 0.62}px "Noto Serif SC", serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("茅", 0, s * 0.04);
  g.restore();

  // crisp outer edge
  g.strokeStyle = "rgba(120,112,98,0.5)";
  g.lineWidth = 5;
  g.beginPath(); g.arc(C, C, R - 2, 0, Math.PI * 2); g.stroke();
  return c;
}

/** Cobalt glaze table under the plate: seamless deep cobalt with poured-glaze currents. */
export function makeTableMaterial(anisotropy = 8) {
  const [c, g] = canvas2d(1024, 1024);
  const rnd = mulberry32(53);
  g.fillStyle = "#0b2142"; g.fillRect(0, 0, 1024, 1024);
  const grad = g.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, "#0e2a50"); grad.addColorStop(0.5, "#0a1f3f"); grad.addColorStop(1, "#0c2447");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) {
    const y = rnd() * 1024, amp = 14 + rnd() * 46, phase = rnd() * 6.28;
    g.strokeStyle = rnd() > 0.5 ? "rgba(110,160,225,0.05)" : "rgba(1,6,18,0.16)";
    g.lineWidth = 1 + rnd() * 8;
    for (const off of [-1024, 0, 1024]) {
      g.beginPath();
      for (let x = -100; x <= 1124; x += 40) {
        const yy = y + off + Math.sin(x * 0.0061 + phase) * amp + Math.sin(x * 0.015 + i * 1.7) * amp * 0.32;
        if (x === -100) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(130,180,240,0.045)" : "rgba(1,6,18,0.16)";
    g.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 2.4, 1 + rnd() * 2.4);
  }
  const tex = textureFrom(c, { anisotropy });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  return new THREE.MeshStandardMaterial({ map: tex, color: "#d6deeb", roughness: 0.88, metalness: 0.0, envMapIntensity: 0.06 });
}

/** Soft radial pool of cobalt light around the plate. */
export function makePoolTexture() {
  const [c, g] = canvas2d(512, 512);
  const rg = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  rg.addColorStop(0, "rgba(36, 84, 152, 0.86)");
  rg.addColorStop(0.28, "rgba(26, 64, 124, 0.58)");
  rg.addColorStop(0.58, "rgba(13, 36, 76, 0.26)");
  rg.addColorStop(1, "rgba(5, 18, 40, 0)");
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Small radial contact shadow used under cups and the flat-lay bottle. */
export function makeShadowTexture() {
  const [c, g] = canvas2d(128, 128);
  const rg = g.createRadialGradient(64, 64, 2, 64, 64, 63);
  rg.addColorStop(0, "rgba(3, 12, 28, 0.62)");
  rg.addColorStop(0.34, "rgba(3, 12, 28, 0.42)");
  rg.addColorStop(0.7, "rgba(3, 12, 28, 0.14)");
  rg.addColorStop(1, "rgba(3, 12, 28, 0)");
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------- bottle art */

function paintLabel(width = 2048, height = 1024) {
  const [c, g] = canvas2d(width, height);
  const rnd = mulberry32(1915);
  const bg = g.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#fbf5e8");
  bg.addColorStop(0.55, "#f3ead7");
  bg.addColorStop(1, "#eadcc3");
  g.fillStyle = bg; g.fillRect(0, 0, width, height);
  for (let i = 0; i < 5000; i++) {
    const x = rnd() * width, y = rnd() * height, len = 6 + rnd() * 30;
    g.strokeStyle = rnd() > 0.5 ? "rgba(90,70,40,0.045)" : "rgba(255,255,250,0.08)";
    g.lineWidth = 0.6 + rnd() * 1.1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (rnd() - 0.5) * 5); g.stroke();
  }
  // cobalt frame
  g.strokeStyle = "#1a3a6e"; g.lineWidth = 12; g.strokeRect(54, 54, width - 108, height - 108);
  g.strokeStyle = "#b5231a"; g.lineWidth = 4; g.strokeRect(84, 84, width - 168, height - 168);
  g.strokeStyle = "rgba(26,58,110,0.5)"; g.lineWidth = 2; g.strokeRect(98, 98, width - 196, height - 196);

  // red diagonal corner + gold grain emblem
  g.save();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(610, 0); g.lineTo(0, 610); g.closePath(); g.clip();
  const band = g.createLinearGradient(0, 0, 600, 600);
  band.addColorStop(0, "#8f140f"); band.addColorStop(0.55, "#c52319"); band.addColorStop(1, "#a91a12");
  g.fillStyle = band; g.fillRect(0, 0, 620, 620);
  g.strokeStyle = "#e9bb66"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(0, 520); g.lineTo(520, 0); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(0, 558); g.lineTo(558, 0); g.stroke();
  g.restore();
  g.save();
  g.translate(212, 212);
  g.strokeStyle = "#efc676"; g.fillStyle = "rgba(239,198,118,0.12)"; g.lineWidth = 7;
  g.beginPath(); g.arc(0, 0, 108, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r0 = 124, r1 = i % 3 === 0 ? 166 : 148;
    g.lineWidth = i % 3 === 0 ? 7 : 4;
    g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
  }
  for (let i = 0; i < 3; i++) {
    g.save(); g.rotate(-Math.PI / 2 + (i - 1) * 0.62);
    g.fillStyle = "#f2c878"; g.beginPath(); g.ellipse(0, -34, 19, 40, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();

  // main block
  const cx = 1015;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#12294f";
  g.font = '900 172px "Noto Serif SC", serif';
  try { g.letterSpacing = "8px"; } catch {}
  g.fillText("贵州茅台酒", cx + 10, 352);

  g.strokeStyle = "#b5231a"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(cx - 344, 506); g.lineTo(cx - 32, 506); g.moveTo(cx + 32, 506); g.lineTo(cx + 344, 506); g.stroke();
  g.save(); g.translate(cx, 506); g.rotate(Math.PI / 4); g.fillStyle = "#b5231a"; g.fillRect(-14, -14, 28, 28); g.restore();

  g.fillStyle = "#16315e";
  g.font = '700 58px "Bodoni Moda", serif';
  try { g.letterSpacing = "10px"; } catch {}
  g.fillText("KWEICHOW MOUTAI", cx + 6, 592);

  g.fillStyle = "#a11c14";
  g.font = '700 48px "Noto Serif SC", serif';
  try { g.letterSpacing = "18px"; } catch {}
  g.fillText("酱香型白酒", cx + 14, 684);

  g.fillStyle = "#1a2c48";
  g.font = '600 44px "Archivo", sans-serif';
  try { g.letterSpacing = "4px"; } catch {}
  g.fillText("53% vol   ·   500 ml", cx + 4, 786);

  // red seal
  g.save();
  g.translate(338, 790); g.rotate(-0.07);
  g.fillStyle = "#b32219"; g.fillRect(-70, -70, 140, 140);
  g.strokeStyle = "rgba(250,240,222,0.85)"; g.lineWidth = 5; g.strokeRect(-58, -58, 116, 116);
  g.fillStyle = "#faefdc"; g.font = '900 90px "Noto Serif SC", serif';
  g.fillText("茅", 0, 4);
  g.restore();

  // right colophon in cobalt, vertical
  g.fillStyle = "rgba(22,49,94,0.7)";
  g.font = '700 32px "Noto Serif SC", serif';
  g.textAlign = "center";
  ["酒", "·", "空", "杯", "留", "香"].forEach((ch, i) => g.fillText(ch, width - 168, 502 + i * 52));
  return c;
}

export function createBottle({ anisotropy = 8 } = {}) {
  const group = new THREE.Group();
  group.name = "moutai-porcelain-bottle";

  const profile = [
    [0.0, 0.0], [0.39, 0.0], [0.438, 0.012], [0.452, 0.045], [0.455, 0.10],
    [0.455, 1.30], [0.447, 1.42], [0.415, 1.54], [0.345, 1.67], [0.255, 1.80],
    [0.185, 1.91], [0.158, 2.00], [0.152, 2.08], [0.152, 2.235],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const bodyGeo = new THREE.LatheGeometry(profile, 112);
  bodyGeo.computeVertexNormals();
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: "#f4f0e7", roughness: 0.24, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.2,
    sheen: 0.2, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.5, envMapIntensity: 0.34,
  });
  const body = new THREE.Mesh(bodyGeo, porcelain);
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  const foot = new THREE.Mesh(new THREE.TorusGeometry(0.428, 0.016, 10, 96), porcelain);
  foot.rotation.x = Math.PI / 2; foot.position.y = 0.02; group.add(foot);

  const labelTex = textureFrom(paintLabel(), { anisotropy });
  const thetaLength = Math.PI * 1.255;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.459, 0.459, 1.15, 64, 1, true, -thetaLength / 2, thetaLength),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.66, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.12 })
  );
  label.position.y = 0.80;
  group.add(label);

  const gold = new THREE.MeshStandardMaterial({ color: "#c99b4e", roughness: 0.3, metalness: 0.92, envMapIntensity: 1.05 });
  for (const y of [0.225, 1.375]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.006, 6, 96, thetaLength), gold);
    ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 2 - thetaLength / 2; ring.position.y = y; group.add(ring);
  }

  const redLacquer = new THREE.MeshPhysicalMaterial({ color: "#a91812", roughness: 0.25, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.22, envMapIntensity: 0.9 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.181, 0.183, 0.05, 72), gold);
  collar.position.y = 2.238; group.add(collar);
  const capProfile = [[0.0, 2.255], [0.174, 2.255], [0.183, 2.29], [0.186, 2.43], [0.176, 2.50], [0.135, 2.545], [0.07, 2.565], [0.0, 2.57]].map(([r, y]) => new THREE.Vector2(r, y));
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 72), redLacquer);
  cap.castShadow = true; group.add(cap);
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.1875, 0.1875, 0.018, 72), gold);
  capBand.position.y = 2.34; group.add(capBand);
  const capTop = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.008, 8, 72), gold);
  capTop.rotation.x = Math.PI / 2; capTop.position.y = 2.548; group.add(capTop);

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: "#7c0e0b", roughness: 0.56, metalness: 0.0, sheen: 0.18, sheenColor: new THREE.Color("#c23a2a"),
    sheenRoughness: 0.45, side: THREE.DoubleSide, envMapIntensity: 0.25,
  });
  const neckBand = new THREE.Mesh(new THREE.CylinderGeometry(0.159, 0.161, 0.052, 72, 1, true), ribbonMat);
  neckBand.position.y = 2.142; group.add(neckBand);
  const knot = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0125, 10, 28), ribbonMat);
  knot.position.set(0, 2.132, 0.176); knot.rotation.x = 0.35; knot.castShadow = true; group.add(knot);

  const ribbonGeo = (pts, width) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const N = 28;
    const pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curve.getPoint(t), tan = curve.getTangent(t).normalize();
      const radial = new THREE.Vector3(p.x, 0, p.z).normalize();
      const side = new THREE.Vector3().crossVectors(tan, radial);
      if (side.lengthSq() < 0.01) side.crossVectors(tan, up);
      side.normalize();
      const w = width * (0.84 + 0.16 * Math.sin(t * Math.PI)) * (t > 0.9 ? 1 - (t - 0.9) * 3.4 : 1);
      const a = p.clone().addScaledVector(side, w / 2), b = p.clone().addScaledVector(side, -w / 2);
      pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      uv.set([0, 1 - t, 1, 1 - t], i * 4);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  };
  const tailA = new THREE.Mesh(ribbonGeo([
    [-0.04, 2.125, 0.185], [-0.15, 2.095, 0.29], [-0.245, 1.955, 0.38], [-0.305, 1.75, 0.435],
    [-0.335, 1.44, 0.465], [-0.36, 1.08, 0.478], [-0.42, 0.72, 0.487], [-0.455, 0.5, 0.49],
  ], 0.078), ribbonMat);
  tailA.castShadow = true; group.add(tailA);
  const tailB = new THREE.Mesh(ribbonGeo([
    [0.04, 2.125, 0.185], [0.15, 2.095, 0.29], [0.25, 1.955, 0.38], [0.33, 1.78, 0.432],
    [0.375, 1.58, 0.46], [0.405, 1.36, 0.472], [0.445, 1.16, 0.478],
  ], 0.07), ribbonMat);
  tailB.castShadow = true; group.add(tailB);

  group.userData = { porcelain, label, ribbonMat };
  return group;
}

/* --------------------------------------------------------------- the service */

/** Open porcelain tasting cup. Origin at saucer base; top rim ~0.49. */
export function createCupParts() {
  const outer = [
    [0.0, 0.0], [0.19, 0.0], [0.215, 0.022], [0.265, 0.105], [0.335, 0.24], [0.378, 0.37], [0.39, 0.45], [0.386, 0.49],
  ];
  const inner = [
    [0.362, 0.485], [0.356, 0.40], [0.318, 0.27], [0.245, 0.145], [0.13, 0.085], [0.0, 0.075],
  ];
  const pts = [...outer, ...inner].map(([r, y]) => new THREE.Vector2(r, y + 0.03));
  const body = new THREE.LatheGeometry(pts, 48);
  body.computeVertexNormals();

  const saucer = new THREE.CylinderGeometry(0.55, 0.49, 0.03, 56);
  saucer.translate(0, 0.015, 0);

  const rim = new THREE.TorusGeometry(0.388, 0.014, 8, 56);
  rim.rotateX(Math.PI / 2);
  rim.translate(0, 0.52, 0);

  const saucerRing = new THREE.TorusGeometry(0.48, 0.011, 6, 64);
  saucerRing.rotateX(Math.PI / 2);
  saucerRing.translate(0, 0.032, 0);

  const band = new THREE.TorusGeometry(0.292, 0.0075, 6, 48);
  band.rotateX(Math.PI / 2);
  band.translate(0, 0.2, 0);

  const liquid = new THREE.CircleGeometry(0.33, 48);
  liquid.rotateX(-Math.PI / 2);
  liquid.translate(0, 0.435, 0);

  return { body, saucer, rim, saucerRing, band, liquid };
}

export function createLiquidMaterial(anisotropy = 8) {
  const [c, g] = canvas2d(256, 256);
  const rg = g.createRadialGradient(100, 92, 8, 128, 128, 128);
  rg.addColorStop(0, "#f3c169");
  rg.addColorStop(0.3, "#d69133");
  rg.addColorStop(0.72, "#b06c20");
  rg.addColorStop(0.9, "#7e4512");
  rg.addColorStop(1, "#5c300c");
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,247,224,0.82)"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.arc(128, 128, 86, Math.PI * 1.04, Math.PI * 1.42); g.stroke();
  g.strokeStyle = "rgba(255,230,180,0.35)"; g.lineWidth = 5;
  g.beginPath(); g.arc(128, 128, 72, Math.PI * 0.1, Math.PI * 0.36); g.stroke();
  const map = textureFrom(c, { anisotropy });
  return new THREE.MeshPhysicalMaterial({
    map, color: "#ffffff", roughness: 0.06, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.04,
    emissive: new THREE.Color("#3a1d04"), emissiveIntensity: 0.3, envMapIntensity: 0.65,
  });
}

export function createDropletGeometry() {
  const g = new THREE.SphereGeometry(0.08, 14, 10);
  g.scale(0.58, 1.78, 0.58);
  return g;
}

/** A ribbon of flowing water for the Chishui chapter. */
export function createRiver() {
  const N = 140, W = 2.35, L = 13.5;
  const pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    const z = -L / 2 + v * L;
    const x = 1.95 * Math.sin(z * 0.56) + 0.4 * Math.sin(z * 1.3);
    const dx = 1.95 * 0.56 * Math.cos(z * 0.56) + 0.4 * 1.3 * Math.cos(z * 1.3);
    const nx = 1 / Math.hypot(1, dx), nz = -dx / Math.hypot(1, dx);
    const half = W / 2 * (0.82 + 0.18 * Math.sin(v * 9.5));
    pos.set([x - nx * half, 0.06, z - nz * half, x + nx * half, 0.06, z + nz * half], i * 6);
    uv.set([0, v, 1, v], i * 4);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform float uOpacity; varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
        float flow = vUv.y * 36.0 - uTime * 1.55 + sin(vUv.x * 6.2831 + uTime * 0.6) * 0.9;
        float band = sin(flow) * 0.5 + 0.5;
        float fine = sin(flow * 2.7 + 1.3) * 0.5 + 0.5;
        float caustic = pow(band * fine, 3.0);
        vec3 deep = vec3(0.006, 0.055, 0.16);
        vec3 pale = vec3(0.11, 0.4, 0.72);
        vec3 glint = vec3(0.8, 0.95, 1.0);
        vec3 warm = vec3(0.86, 0.58, 0.26);
        vec3 col = mix(deep, pale, 0.2 + band * 0.55);
        col = mix(col, glint, caustic * 0.85);
        col = mix(col, warm, smoothstep(0.78, 1.0, vUv.x) * 0.28 * (0.5 + band));
        float alpha = edge * uOpacity * (0.82 + 0.18 * band);
        gl_FragColor = vec4(col, alpha);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
  mesh.visible = false;
  return mesh;
}

/** Soft steam wisp, a tall translucent ribbon facing the camera. */
export function createWispTexture() {
  const [c, g] = canvas2d(128, 512);
  const rnd = mulberry32(7);
  g.clearRect(0, 0, 128, 512);
  for (let k = 0; k < 3; k++) {
    let x = 64 + (k - 1) * 12;
    g.beginPath();
    for (let y = 500; y >= 20; y -= 12) {
      const t = 1 - y / 500;
      x = 64 + Math.sin(t * 7.5 + k * 2.1) * (10 + 22 * t) + (rnd() - 0.5) * 2;
      if (y === 500) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.strokeStyle = "rgba(255,255,255,0.16)";
    g.lineWidth = 16 - k * 3; g.lineCap = "round"; g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.12)";
    g.lineWidth = 5; g.stroke();
  }
  const cg = g.createLinearGradient(0, 0, 0, 512);
  cg.addColorStop(0, "rgba(0,0,0,0)");
  cg.addColorStop(0.38, "rgba(0,0,0,0.8)");
  cg.addColorStop(0.76, "rgba(0,0,0,0.45)");
  cg.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = cg; g.fillRect(0, 0, 128, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
