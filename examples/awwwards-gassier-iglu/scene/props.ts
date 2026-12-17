import * as THREE from "three";
import { carvedBlock } from "./geometry";
import type { Project } from "@/lib/content";

const ease = (t: number) => t * t * (3 - 2 * t);
export type Thawable = { group: THREE.Group; update: (thaw: number, time: number) => void };

function formTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 340;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 340);
  g.strokeStyle = "#3b5b8c"; g.lineWidth = 3;
  g.strokeRect(18, 18, 220, 304);
  g.fillStyle = "#3b5b8c"; g.fillRect(34, 36, 118, 14);
  g.globalAlpha = 0.55;
  for (let y = 82; y < 300; y += 24) g.fillRect(34, y, 188, 2);
  g.fillRect(150, 82, 2, 216);
  g.globalAlpha = 1;
  g.strokeStyle = "#b4483c"; g.lineWidth = 5;
  g.beginPath(); g.arc(184, 270, 30, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Papel revuelto que, al deshielarse, se vuelve un expediente ordenado. */
export function paperStack(): Thawable {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.82, 1.08, 6, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 0.82 + 0.5) * Math.PI) * 0.035);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: formTexture(), side: THREE.DoubleSide, roughness: 0.85 });
  const sheets = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(geo, mat);
    const r = (k: number) => Math.sin(i * k) * 0.5;
    group.add(m);
    return {
      m,
      a: new THREE.Vector3(r(12.9) * 0.9, r(78.2) * 1.4, r(37.7) * 0.7),
      ra: new THREE.Euler(r(5.1) * 1.8, r(9.3) * 2.4, r(3.7) * 1.8),
      b: new THREE.Vector3((i % 3) * 0.006, -0.02 + i * 0.008, i * 0.02 - 0.16),
    };
  });
  return {
    group,
    update(thaw, time) {
      const e = ease(thaw);
      sheets.forEach(({ m, a, ra, b }, i) => {
        m.position.lerpVectors(a, b, e);
        m.position.y += Math.sin(time * 0.7 + i) * 0.025 * (1 - e);
        m.rotation.set(ra.x * (1 - e), ra.y * (1 - e), ra.z * (1 - e) + (i - 8) * 0.004 * e);
      });
    },
  };
}

/** Tres sistemas aislados que terminan conectados. */
export function islands(): Thawable {
  const group = new THREE.Group();
  const colors = ["#31557f", "#d8e6f2", "#1c3556"];
  const nodes = colors.map((color, i) => {
    const g = carvedBlock(0.42, 0.42, 0.42, 90 + i, undefined, 0.08);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 }));
    group.add(m);
    return m;
  });
  const from = [new THREE.Vector3(-0.55, 0.65, 0.15), new THREE.Vector3(0.5, 0.05, -0.2), new THREE.Vector3(-0.3, -0.7, 0.05)];
  const to = [new THREE.Vector3(-0.66, -0.2, 0), new THREE.Vector3(0, 0.46, 0), new THREE.Vector3(0.66, -0.2, 0)];
  const wireMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb25a").multiplyScalar(2.2) });
  const wire = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  wire.translate(0, 0.5, 0);
  const links = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => {
    const m = new THREE.Mesh(wire, wireMat);
    group.add(m);
    return { m, a, b };
  });
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  return {
    group,
    update(thaw, time) {
      const e = ease(thaw);
      nodes.forEach((n, i) => {
        n.position.lerpVectors(from[i], to[i], e);
        n.position.y += Math.sin(time * 0.8 + i * 2) * 0.04;
        n.rotation.set((1 - e) * (i + 0.6), (1 - e) * (i * 1.3) + time * 0.15 * (1 - e), 0);
      });
      links.forEach(({ m, a, b }, i) => {
        d.subVectors(nodes[b].position, nodes[a].position);
        const k = THREE.MathUtils.clamp((e - 0.45 - i * 0.12) / 0.3, 0, 1);
        m.position.copy(nodes[a].position);
        m.quaternion.setFromUnitVectors(up, d.clone().normalize());
        m.scale.set(1, Math.max(d.length() * k, 0.001), 1);
        m.visible = k > 0;
      });
    },
  };
}

/** Celdas sueltas que se vuelven una gráfica: el reporte que ya no se arma a mano. */
export function report(): Thawable {
  const group = new THREE.Group();
  const geo = carvedBlock(0.26, 0.19, 0.2, 140, undefined, 0.035);
  const heights = [2, 3, 4, 6];
  const tiles: { m: THREE.Mesh; a: THREE.Vector3; b: THREE.Vector3; r: THREE.Euler }[] = [];
  let i = 0;
  heights.forEach((n, col) => {
    for (let row = 0; row < n; row++, i++) {
      const last = row === n - 1 && col === 3;
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        color: last ? "#ffb25a" : col % 2 ? "#d8e6f2" : "#31557f",
        emissive: last ? "#7a3d0c" : "#000000",
        roughness: 0.4, metalness: 0.2,
      }));
      group.add(m);
      const r = (k: number) => Math.sin((i + 1) * k) * 0.5;
      tiles.push({
        m,
        a: new THREE.Vector3(r(12.9) * 1.2, r(78.2) * 1.6, r(37.7) * 0.6),
        b: new THREE.Vector3((col - 1.5) * 0.34, -0.66 + row * 0.22, 0),
        r: new THREE.Euler(r(5.1) * 2.6, r(9.3) * 2.6, r(3.7) * 2.6),
      });
    }
  });
  return {
    group,
    update(thaw, time) {
      const e = ease(thaw);
      tiles.forEach(({ m, a, b, r }, k) => {
        m.position.lerpVectors(a, b, e);
        m.position.y += Math.sin(time * 0.9 + k) * 0.03 * (1 - e);
        m.rotation.set(r.x * (1 - e), r.y * (1 - e), r.z * (1 - e));
      });
    },
  };
}

/** Placa de proyecto: el logo (o el nombre) grabado en una laja clara. */
export function plaqueTexture(project: Project, font: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 768;
  const g = c.getContext("2d")!;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const paint = (img?: HTMLImageElement) => {
    g.clearRect(0, 0, 768, 768);
    const k = 70;
    g.beginPath();
    [[k, 0], [768 - k, 0], [768, k], [768, 768 - k], [768 - k, 768], [k, 768], [0, 768 - k], [0, k]].forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y));
    g.closePath();
    const grad = g.createLinearGradient(0, 0, 768, 768);
    grad.addColorStop(0, "#f7fbff"); grad.addColorStop(1, "#cfe2f2");
    g.fillStyle = grad; g.fill();
    g.fillStyle = project.accent; g.fillRect(284, 620, 200, 16);
    if (img && img.width) {
      const s = Math.min(560 / img.width, 330 / img.height);
      g.drawImage(img, 384 - (img.width * s) / 2, 370 - (img.height * s) / 2, img.width * s, img.height * s);
    } else {
      g.fillStyle = "#0b1a33";
      g.textAlign = "center"; g.textBaseline = "middle";
      const words = project.name.split(" ");
      const lines = words.length > 1 ? [words.slice(0, -1).join(" "), words.at(-1)!] : words;
      g.font = `700 ${lines.length > 1 ? 130 : 170}px ${font}`;
      lines.forEach((line, i) => g.fillText(line, 384, 370 + (i - (lines.length - 1) / 2) * 140, 640));
    }
    texture.needsUpdate = true;
  };

  paint();
  if (project.logo) {
    const img = new Image();
    img.onload = () => paint(img);
    img.src = project.logo;
  }
  return texture;
}
