/** Five musical-instrument-inspired shells in the Henan Art Centre campus. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.6, metallic: 0.19 },
  shell: {
    slot: 'roof',
    localRef: 'palette:#b19255',
    name: 'warm metal ellipsoid cladding',
    roughness: 0.57,
    metallic: 0.21,
  },
  copper: {
    slot: 'wall',
    localRef: 'palette:#71857a',
    name: 'jade patinated art wall',
    roughness: 0.64,
    metallic: 0.16,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#5a7476',
    name: 'blue-green foyer glass',
    roughness: 0.28,
    metallic: 0.16,
  },
};
const gold = [
  [0.66, 0.51, 0.28],
  [0.69, 0.55, 0.33],
  [0.72, 0.57, 0.34],
  [0.64, 0.5, 0.31],
];
const glass = [
  [0.24, 0.36, 0.37],
  [0.27, 0.41, 0.42],
  [0.31, 0.44, 0.44],
];
const jade = [
  [0.35, 0.46, 0.43],
  [0.39, 0.5, 0.47],
  [0.42, 0.52, 0.47],
];
const paving = [0.57, 0.56, 0.51];
const pods = [
  { x: -49, z: -9, w: 39, d: 35, h: 53, angle: -0.46, lean: -8 },
  { x: 40, z: -15, w: 34, d: 32, h: 44, angle: 0.53, lean: 7 },
  { x: -3, z: -64, w: 26, d: 28, h: 36, angle: -0.13, lean: -4 },
  { x: -52, z: 48, w: 20, d: 24, h: 29, angle: -0.42, lean: -4 },
  { x: 51, z: 46, w: 21, d: 26, h: 32, angle: 0.65, lean: 5 },
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function shellPoint({ x, z, w, d, h, angle, lean }, t, scale, a) {
  const u = w * scale * Math.cos(a),
    v = d * scale * Math.sin(a);
  return [
    x + Math.cos(angle) * u - Math.sin(angle) * v + lean * t,
    0.65 + h * t,
    z + Math.sin(angle) * u + Math.cos(angle) * v - 4.9 * t * t,
  ];
}
function shell(out, profile, detail) {
  const sides = { master: 54, district: 26, skyline: 12 }[detail];
  const bands =
    detail === 'skyline'
      ? [
          [0, 0.73],
          [0.36, 0.97],
          [0.74, 0.78],
          [1, 0.04],
        ]
      : [
          [0, 0.73],
          [0.12, 0.88],
          [0.3, 0.98],
          [0.48, 1],
          [0.64, 0.91],
          [0.78, 0.73],
          [0.9, 0.49],
          [0.98, 0.18],
          [1, 0.04],
        ];
  const rings = bands.map(([t, s]) =>
    Array.from({ length: sides }, (_, i) => shellPoint(profile, t, s, (-2 * Math.PI * i) / sides)),
  );
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const angle = (-2 * Math.PI * (i + 0.5)) / sides;
      const window =
        Math.sin(angle) > 0.67 &&
        ((j === 2 && detail === 'skyline') || (j >= 2 && j <= 3 && detail !== 'skyline'));
      face(
        out,
        window ? 'glass' : 'shell',
        [a[i], a[k], b[k], b[i]],
        window ? glass[i % glass.length] : gold[(i + (j % 2)) % gold.length],
      );
    }
  }
  const cap = rings.at(-1);
  out.addConvexPolygon(
    'shell',
    'palette:#ffffff',
    cap,
    normalFor(...cap.slice(0, 3)),
    (v) => [v[0], v[2]],
    gold[1],
  );
}
function atrium(out, detail) {
  const slab = [
    [-101, -70],
    [-109, 50],
    [-61, 83],
    [53, 83],
    [103, 55],
    [101, -70],
    [8, -99],
  ];
  loft(out, 'plaza', [slab.map(([x, z]) => [x, 0, z]), slab.map(([x, z]) => [x, 0.67, z])], paving);
  box(out, 'glass', [-36, 0.65, -39], [34, 13.9, 35], glass[0]);
  box(out, 'trim', [-38, 13.14, -39.4], [36, 14.65, 36.7], jade[0]);
  const sectors = detail === 'skyline' ? 6 : detail === 'district' ? 12 : 24;
  for (const sign of [-1, 1]) {
    const pos = (t, dy, offset) => [
      sign * (8 + 64 * t + offset),
      7 + 24 * Math.pow(t, 1.6) + dy,
      34 + 24 * Math.sin(t * Math.PI) - 28 * t,
    ];
    for (let i = 0; i < sectors; i++) {
      const a = i / sectors,
        b = (i + 1) / sectors;
      const span = [pos(a, -0.6, 0), pos(b, -0.6, 0), pos(b, 3.5, 1.6), pos(a, 3.5, 1.6)];
      face(out, 'copper', sign < 0 ? span.reverse() : span, jade[i % jade.length]);
      const roof = [pos(a, 3.5, 1.6), pos(b, 3.5, 1.6), pos(b, 4.36, 5), pos(a, 4.36, 5)];
      face(
        out,
        'copper',
        normalFor(...roof.slice(0, 3))[1] < 0 ? roof.reverse() : roof,
        jade[(i + 1) % jade.length],
      );
    }
  }
  for (let i = 0; i < 6; i++)
    box(out, 'plaza', [-29, 0, 64 + 2.6 * i], [28.6, 1.98 - i * 0.19, 66.7 + 2.6 * i], paving);
}
function build(out, detail) {
  atrium(out, detail);
  for (const pod of pods) shell(out, pod, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
