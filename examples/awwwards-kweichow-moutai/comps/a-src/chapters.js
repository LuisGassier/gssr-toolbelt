// Storyboard of the descent. One cast of jars re-forms through these seven states.
export const CHAPTERS = [
  {
    id: "descenso", label: "El descenso", word: "MOUTAI", wordFont: "display",
    cam: { pos: [0.0, 2.05, 11.0], target: [-0.3, 1.7, 0], fov: 31, hold: { dz: -0.8, dx: -0.1 }, orbit: 0 },
    camM: { pos: [0.0, 2.3, 15.8], target: [-0.1, 1.65, 0], fov: 44, hold: { dz: -0.7 }, orbit: 0 },
    wp: { x: 1.55, y: 2.68, z: -4.6, w: 12.8 }, wpM: { x: 0.1, y: 2.95, z: -4.6, w: 13.0 },
    bottle: { pos: [1.5, -0.05, 0.2], scale: 1.46, rotY: -0.36 },
    bottleM: { pos: [0.42, -0.05, 0.2], scale: 1.6, rotY: -0.18 },
  },
  {
    id: "origen", label: "Origen", word: "重阳下沙", wordFont: "brush",
    cam: { pos: [0.6, 1.0, 6.9], target: [-0.2, 0.35, -2.4], fov: 35, hold: { dx: -1.5, dtx: -0.55 }, orbit: 0 },
    camM: { pos: [0.6, 1.35, 10.6], target: [-0.1, 0.2, -2.0], fov: 46, hold: { dx: -0.8, dtx: -0.25 }, orbit: 0 },
    wp: { x: 0.0, y: 2.92, z: -8.0, w: 13.4 }, wpM: { x: 0, y: 2.6, z: -8.0, w: 12.6 },
    bottle: { pos: [0, -3.2, -8.5], scale: 0.001, rotY: -0.2 },
  },
  {
    id: "fuego", label: "Fuego", word: "九蒸", wordFont: "brush",
    cam: { pos: [0, 1.8, 8.7], target: [0, 1.8, 0], fov: 36, hold: { dz: -3.3, dtz: -3.6 }, orbit: 0 },
    camM: { pos: [0, 1.8, 12.6], target: [0, 1.8, 0], fov: 46, hold: { dz: -4.0, dtz: -4.0 }, orbit: 0 },
    wp: { x: 0.0, y: 1.8, z: -12.8, w: 12.2 }, wpM: { x: 0, y: 1.8, z: -12.8, w: 12.0 },
    bottle: { pos: [0, 0.25, -10.15], scale: 1.15, rotY: 0.0 },
  },
  {
    id: "tiempo", label: "Tiempo", word: "五年", wordFont: "brush",
    cam: { pos: [0, 1.85, 9.2], target: [0, 1.65, -3], fov: 34, hold: { dz: -3.8, dtz: -3.0 }, orbit: 0 },
    camM: { pos: [0, 1.95, 14.4], target: [0, 1.65, -2.0], fov: 45, hold: { dz: -3.6, dtz: -2.0 }, orbit: 0 },
    wp: { x: 0.0, y: 3.12, z: -10.45, w: 11.8 }, wpM: { x: 0, y: 3.3, z: -10.45, w: 11.6 },
    bottle: { pos: [0, -0.05, -7.2], scale: 1.55, rotY: 0.12 },
  },
  {
    id: "cata", label: "Cata", word: "53", wordFont: "display",
    cam: { pos: [0, 7.6, 7.4], target: [0, 0.7, 0], fov: 33, hold: { orbit: 0.16 }, orbit: 0.2, parallax: 0.1 },
    camM: { pos: [0, 10.8, 10.8], target: [0, 0.35, 0.3], fov: 44, hold: { orbit: 0.12 }, orbit: 0.18, parallax: 0.06 },
    wp: { x: 0.0, y: 3.35, z: -5.2, w: 13.2 }, wpM: { x: 0, y: 3.4, z: -5.2, w: 12.4 },
    bottle: { pos: [0, 0.045, 0], scale: 1.42, rotY: 0.2 },
  },
  {
    id: "vaso", label: "Vaso vacío", word: "空杯留香", wordFont: "brush",
    cam: { pos: [0, 8.2, 9.2], target: [0, 0.6, 0], fov: 34, hold: { dz: -0.6, dy: 0.4 }, orbit: -0.04 },
    camM: { pos: [0, 12.2, 13.6], target: [0, 0.3, 0.2], fov: 44, hold: { dz: -0.5 }, orbit: -0.04 },
    wp: { x: 0.0, y: 4.3, z: -5.6, w: 13.8 }, wpM: { x: 0, y: 4.1, z: -5.6, w: 12.6 },
    bottle: { pos: [0, -3.0, 0], scale: 0.001, rotY: 0.0 },
  },
  {
    id: "mesa", label: "La mesa", word: "干杯", wordFont: "brush",
    cam: { pos: [0, 3.25, 10.9], target: [-0.95, 1.4, 0], fov: 34, hold: { orbit: 0.1 }, orbit: -0.05, parallax: 0.08 },
    camM: { pos: [0, 6.4, 17.2], target: [0, 2.25, 0], fov: 44, hold: { orbit: 0.08 }, orbit: -0.04, parallax: 0.05 },
    wp: { x: 0.65, y: 3.7, z: -5.3, w: 13.6 }, wpM: { x: 0, y: 4.3, z: -5.3, w: 12.8 },
    bottle: { pos: [0, 0.045, 0], scale: 1.56, rotY: 0.25 },
  },
];

export const AROMAS = [
  {
    id: "salsa", label: "Salsa", orbit: -0.34,
    note: "Salsa de soja tostada, nuez y un fondo salino que abre el apetito.",
  },
  {
    id: "vainilla", label: "Vainilla", orbit: 0.0,
    note: "Vainilla, cacao y madera dulce; el rastro que deja la crianza en barro.",
  },
  {
    id: "fruta", label: "Fruta seca", orbit: 0.36,
    note: "Higo, ciruela y cáscara de cítrico confitado; el lado más cálido de la copa.",
  },
];
