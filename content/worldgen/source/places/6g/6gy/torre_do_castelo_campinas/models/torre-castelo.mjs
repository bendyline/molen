import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray observation glazing',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.1,
  },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.09 },
};
const pale = [0.76, 0.75, 0.68],
  grey = [0.59, 0.61, 0.57],
  blue = [0.35, 0.43, 0.45],
  step = [0.62, 0.58, 0.49],
  trim = [0.85, 0.83, 0.74];
const dark = [0.25, 0.29, 0.28];
function ring(r, y, n) {
  return Array.from({ length: n }, (_, i) => {
    const angle = (i * Math.PI * 2) / n;
    return [r * Math.sin(angle), y, r * Math.cos(angle)];
  });
}
function stacked(out, slot, l, n, c) {
  loft(
    out,
    slot,
    l.map(([y, r]) => ring(r, y, n)),
    c,
  );
}
function use([x, y, z], a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c + z * s, y, z * c - x * s];
}
function face(out, slot, p, a, c) {
  const points = p.map((v) => use(v, a));
  quad(out, slot, points, normalFor(...points.slice(0, 3)), c);
}
function buttress(out, a, detail) {
  const profiles = [
    [
      [-0.71, 0.37, 4.13],
      [0.71, 0.37, 4.13],
      [0.71, 0.37, 3.17],
      [-0.71, 0.37, 3.17],
    ],
    [
      [-0.49, 18.65, 4.38],
      [0.49, 18.65, 4.38],
      [0.49, 18.65, 3.18],
      [-0.49, 18.65, 3.18],
    ],
    [
      [-0.34, 21.72, 4.45],
      [0.34, 21.72, 4.45],
      [0.34, 21.72, 3.2],
      [-0.34, 21.72, 3.2],
    ],
  ];
  loft(
    out,
    'concrete',
    profiles.map((level) => level.map((v) => use(v, a))),
    pale,
  );
  if (detail) {
    face(
      out,
      'trim',
      [
        [-0.49, 18.61, 4.395],
        [0.49, 18.61, 4.395],
        [0.54, 19.08, 4.5],
        [-0.54, 19.08, 4.5],
      ],
      a,
      trim,
    );
  }
}
function tower(out, detail) {
  const n = [12, 24, 48][detail];
  stacked(
    out,
    'base',
    [
      [0, 6.02],
      [0.23, 6.02],
      [0.41, 5.44],
    ],
    n,
    step,
  );
  stacked(
    out,
    'concrete',
    [
      [0.39, 4],
      [17.9, 4.19],
      [20.9, 4.56],
      [22.1, 5.0],
    ],
    n,
    pale,
  );
  for (let i = 0; i < 6; i++) buttress(out, (i * Math.PI) / 3, detail);
  stacked(
    out,
    'trim',
    [
      [21.12, 4.84],
      [21.45, 5.56],
      [22.31, 5.58],
    ],
    n,
    trim,
  );
  stacked(
    out,
    'concrete',
    [
      [22.25, 4.9],
      [26.2, 4.86],
    ],
    n,
    pale,
  );
  stacked(
    out,
    'roof',
    [
      [26.01, 4.9],
      [26.3, 5.32],
      [26.54, 5.31],
      [27, 4.64],
    ],
    n,
    pale,
  );
  stacked(
    out,
    'trim',
    [
      [23.13, 4.89],
      [23.31, 5.014],
    ],
    n,
    trim,
  );
  face(
    out,
    'window',
    [
      [-0.71, 0.409, 4.169],
      [0.71, 0.409, 4.169],
      [0.71, 3.63, 4.191],
      [-0.71, 3.63, 4.191],
    ],
    0,
    dark,
  );
  if (detail) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const half = 1.28;
      face(
        out,
        'window',
        [
          [-half, 23.47, 4.905],
          [half, 23.47, 4.905],
          [half, 25.69, 4.907],
          [-half, 25.69, 4.907],
        ],
        a,
        blue,
      );
      face(
        out,
        'trim',
        [
          [-1.4, 23.4, 4.88],
          [1.4, 23.4, 4.88],
          [1.4, 23.51, 4.913],
          [-1.4, 23.51, 4.913],
        ],
        a,
        trim,
      );
      if (detail === 2) {
        for (const x of [-half, -0.42, 0.42, half]) {
          face(
            out,
            'metal',
            [
              [x - 0.032, 23.45, 4.928],
              [x + 0.032, 23.45, 4.928],
              [x + 0.032, 25.69, 4.928],
              [x - 0.032, 25.69, 4.928],
            ],
            a,
            grey,
          );
        }
      }
    }
    box(out, 'trim', [-0.91, 3.59, 4.07], [0.91, 3.94, 4.45], trim);
  }
}
export function buildMaster(out) {
  tower(out, 2);
}
export function buildDistrict(out) {
  tower(out, 1);
}
export function buildSkyline(out) {
  tower(out, 0);
}
