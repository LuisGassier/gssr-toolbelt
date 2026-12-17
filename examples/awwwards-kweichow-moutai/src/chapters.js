// The rotating service: seven stops around one table.
// Scroll turns the table; each stop is a formation of the same 53 porcelain cups + one bottle.
export const CHAPTERS = [
  {
    id: "mesa-puesta", label: "La mesa", glyph: "", cam: {
      pos: [-3.05, 17.9, 4.9], target: [-3.05, 0, 0.1], fov: 32, hold: {}, orbit: 0, parallax: 0.0,
    }, camM: {
      pos: [-0.45, 31.5, 2.6], target: [-0.45, 0, -4.8], fov: 40, hold: {}, orbit: 0, parallax: 0.0,
    },
  },
  {
    id: "botella", label: "La botella", glyph: "茅台", cam: {
      pos: [-2.75, 5.9, 13.2], target: [-2.75, 1.34, 0], fov: 34, hold: { dz: -1.0, dx: 0.22 }, orbit: 0, parallax: 0.05,
    }, camM: {
      pos: [-1.5, 9.2, 25.0], target: [-1.5, -1.25, 0], fov: 40, hold: { dz: -1.0 }, orbit: 0, parallax: 0.03,
    },
  },
  {
    id: "copas", label: "Las copas", glyph: "七杯", cam: {
      pos: [-2.5, 14.4, 9.0], target: [-2.85, 0.35, 0.62], fov: 34, hold: { orbit: 0.12, dz: -0.6 }, orbit: -0.05, parallax: 0.04,
    }, camM: {
      pos: [-0.4, 15.8, 14.6], target: [-0.5, 0.2, 0.6], fov: 42, hold: { orbit: 0.1 }, orbit: -0.04, parallax: 0.02,
    },
  },
  {
    id: "rio", label: "El agua", glyph: "赤水河", cam: {
      pos: [-2.55, 13.8, 7.9], target: [-2.95, 0.2, -0.4], fov: 36, hold: { dz: -1.0, dtz: 0.6, dx: 0.28 }, orbit: 0, parallax: 0.04,
    }, camM: {
      pos: [-0.3, 17.5, 14.8], target: [-0.5, 0.2, -0.4], fov: 42, hold: { dz: -0.8, dtz: 0.4 }, orbit: 0, parallax: 0.02,
    },
  },
  {
    id: "brindis", label: "El brindis", glyph: "干杯", cam: {
      pos: [-2.6, 7.1, 12.0], target: [-2.9, 1.55, 0], fov: 34, hold: { orbit: 0.2, dz: -0.8 }, orbit: 0.12, parallax: 0.07,
    }, camM: {
      pos: [-1.2, 10.8, 17.4], target: [-1.0, 1.35, 0], fov: 40, hold: { orbit: 0.14 }, orbit: 0.08, parallax: 0.03,
    },
  },
  {
    id: "vaso", label: "Vaso vacío", glyph: "空杯留香", cam: {
      pos: [-2.55, 13.9, 7.2], target: [-2.9, 0.25, 0], fov: 34, hold: { orbit: 0.12 }, orbit: -0.07, parallax: 0.03,
    }, camM: {
      pos: [-0.5, 19.5, 15.6], target: [-0.5, 0.2, 0], fov: 42, hold: { orbit: 0.09 }, orbit: -0.05, parallax: 0.02,
    },
  },
  {
    id: "mesa", label: "La mesa está puesta", glyph: "", cam: {
      pos: [-2.3, 5.2, 12.0], target: [-3.05, 1.25, 0], fov: 34, hold: { orbit: 0.1 }, orbit: 0.08, parallax: 0.06,
    }, camM: {
      pos: [-1.8, 8.0, 19.0], target: [-1.8, 1.55, 0], fov: 40, hold: { orbit: 0.08 }, orbit: 0.04, parallax: 0.03,
    },
  },
];

// Table revolutions: yaw0 starts each chapter, yawHold is added through its hold.
// They are monotonic so the lazy Susan only ever turns one way with scroll.
export const YAW0 = [0.0, 0.66, 6.04, 6.62, 7.62, 8.42, 9.12];
export const YAW_HOLD = [0.34, 0.42, 0.32, 0.34, 0.34, 0.3, 0.3];

// Bottle keyframes: [center x, y, z], scale, and "lay" (1 = flat-lay hero, 0 = standing).
export const BOTTLE = [
  { c: [0.0, 0.86, 0.05], s: 1.82, lay: 1, pitch: 0 },
  { c: [0.0, 2.185, 0.0], s: 1.66, lay: 0, pitch: 0 },
  { c: [0.0, 2.05, 0.0], s: 1.56, lay: 0, pitch: 0 },
  { c: [-1.28, 2.05, -0.72], s: 1.56, lay: 0, pitch: 0 },
  { c: [0.0, 2.58, 0.0], s: 1.72, lay: 0, pitch: 0 },
  { c: [0.0, 2.3, 0.0], s: 1.56, lay: 0, pitch: 0 },
  { c: [0.0, 2.185, 0.0], s: 1.66, lay: 0, pitch: 0 },
];
export const BOTTLE_M = [
  { c: [0.0, 0.9, 0.05], s: 1.85, lay: 1, pitch: 0 },
  { c: [0.15, 2.185, 0.0], s: 1.66, lay: 0, pitch: 0 },
  { c: [0.0, 2.05, 0.0], s: 1.56, lay: 0, pitch: 0 },
  { c: [-0.9, 2.05, -0.72], s: 1.56, lay: 0, pitch: 0 },
  { c: [0.0, 2.58, 0.0], s: 1.72, lay: 0, pitch: 0 },
  { c: [0.0, 2.3, 0.0], s: 1.56, lay: 0, pitch: 0 },
  { c: [0.15, 2.185, 0.0], s: 1.66, lay: 0, pitch: 0 },
];

export const AROMAS = [
  {
    id: "salsa", label: "Salsa", tilt: -0.26, yaw: -0.07,
    note: "Salsa de soja tostada, nuez y un fondo salino que abre el apetito.",
  },
  {
    id: "vainilla", label: "Vainilla", tilt: 0.0, yaw: 0.0,
    note: "Vainilla, cacao y madera dulce; el rastro que deja la crianza en barro.",
  },
  {
    id: "fruta", label: "Fruta seca", tilt: 0.26, yaw: 0.07,
    note: "Higo, ciruela y cáscara de cítrico confitado; el lado más cálido de la copa.",
  },
];
