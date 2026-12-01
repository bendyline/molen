/** Folded silver sails and glazed fissures at Zhengzhou Grand Theater. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.57, metallic: 0.18 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#506972',
    name: 'deep glazed fissures',
    roughness: 0.28,
    metallic: 0.16,
  },
};
const stone = [0.56, 0.54, 0.51];
const gray = [0.52, 0.54, 0.53];
const fog = [
  [0.66, 0.68, 0.66],
  [0.71, 0.72, 0.7],
  [0.69, 0.71, 0.7],
  [0.63, 0.65, 0.64],
];
const blue = [
  [0.22, 0.34, 0.4],
  [0.25, 0.38, 0.43],
  [0.29, 0.41, 0.44],
];
const rim = [
  [-1, -0.22],
  [-0.86, 0.43],
  [-0.53, 0.94],
  [-0.02, 1],
  [0.55, 0.84],
  [1, 0.29],
  [0.89, -0.34],
  [0.46, -0.92],
  [-0.19, -1],
  [-0.79, -0.65],
];
const sails = [
  { x: -51, z: 4, w: 49, d: 52, h: 50, turn: 1, drift: 8 },
  { x: 51, z: -4, w: 47, d: 55, h: 45.3, turn: -1, drift: -6.8 },
  { x: 1, z: -46, w: 50, d: 21, h: 31, turn: 1, drift: 1.5 },
];
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function profile({ x, z, w, d, h, turn, drift }, t) {
  const scale = 0.77 + 0.19 * Math.sin(Math.PI * t * 0.56);
  return rim.map(([u, v], i) => {
    const shears = (i === 2 || i === 7 ? 0.5 : 1) * t;
    const sweep = Math.max(0, 1 - u * turn) * t * 5.8;
    return [
      x + w * u * scale + drift * (t - 0.3),
      5.5 + (h - 5.5) * t - t * (4.62 * (1 - v) + sweep),
      z + d * v * scale + 6 * shears * turn,
    ];
  });
}
function hull(out, shape, detail) {
  const levels = (detail === 'skyline' ? [0, 0.53, 1] : [0, 0.21, 0.48, 0.73, 1]).map((t) =>
    profile(shape, t),
  );
  const cap = levels.at(-1);
  const peak = [shape.x + shape.turn * 8, shape.h, shape.z - 8];
  for (let i = 0; i < cap.length; i++) {
    const points = [peak, cap[i], cap[(i + 1) % cap.length]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      fog[(i + 1) % fog.length],
    );
  }
  const n = { master: 9, district: 4, skyline: 1 }[detail];
  for (let j = 1; j < levels.length; j++) {
    const [lo, hi] = [levels[j - 1], levels[j]];
    for (let i = 0; i < lo.length; i++) {
      const k = (i + 1) % lo.length;
      const inner = shape.turn === 1 ? i === 4 || i === 5 : i === 0 || i === 9;
      for (let c = 0; c < n; c++) {
        const a = c / n,
          b = (c + 1) / n;
        const q = [
          mix(lo[i], lo[k], a),
          mix(lo[i], lo[k], b),
          mix(hi[i], hi[k], b),
          mix(hi[i], hi[k], a),
        ];
        const slot = j <= 2 && inner ? 'glass' : 'roof';
        face(
          out,
          slot,
          q,
          slot === 'glass' ? blue[(i + c) % blue.length] : fog[(c + 2 * i + j) % fog.length],
        );
      }
    }
  }
}
function hall(out, detail) {
  const lower = [
    [-100, -31],
    [-98, 23],
    [-66, 49],
    [-25, 64],
    [58, 61],
    [93, 34],
    [100, -29],
    [60, -68],
    [-61, -70],
  ];
  loft(out, 'base', [lower.map(([x, z]) => [x, 0, z]), lower.map(([x, z]) => [x, 1.01, z])], stone);
  box(out, 'glass', [-35, 0.98, -38], [34, 32.8, 42.7], blue[0]);
  box(out, 'wall', [-49, 1.0, -50], [46, 8.5, 46.3], gray);
  box(out, 'glass', [-45.8, 1.12, 44.7], [44.6, 8.24, 46.8], blue[0]);
  box(out, 'trim', [-44, 8.28, 45.6], [44, 9.3, 49.1], fog[0]);
  const count = { master: 27, district: 14, skyline: 6 }[detail];
  for (let i = 0; i < count; i++) {
    const a = -29.9 + (i * 59.8) / count,
      b = a + 59.8 / count - 0.16;
    face(
      out,
      'glass',
      [
        [a, 9.28, 43.0],
        [b, 9.28, 43.0],
        [b, 28.4, 43.0],
        [a, 28.4, 43.0],
      ],
      blue[i % blue.length],
    );
    if (detail !== 'skyline') box(out, 'trim', [a, 1.21, 46.77], [a + 0.09, 8.23, 46.93], fog[2]);
  }
  for (let i = 0; i < 8; i++)
    box(out, 'base', [-48, 0, 48 + i * 1.85], [49, 5.1 - i * 0.545, 50 + i * 1.85], stone);
}
function build(out, detail) {
  hall(out, detail);
  for (const sail of sails) hull(out, sail, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
