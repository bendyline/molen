import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plated: { graph: 'metal_painted', slot: 'wall', roughness: 0.89, metallic: 0.13 },
  deck: { graph: 'wood_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  trim: { graph: 'metal_standing_seam', slot: 'trim', roughness: 0.76, metallic: 0.24 },
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.94, metallic: 0 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'dark portholes and steel bridge glazing',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.13,
  },
};

const iron = [0.48, 0.31, 0.25];
const rust = [0.55, 0.33, 0.23];
const worn = [0.59, 0.43, 0.33];
const darkIron = [0.37, 0.29, 0.25];
const deck = [0.59, 0.51, 0.38];
const cream = [0.77, 0.7, 0.58];
const gray = [0.49, 0.51, 0.47];
const blue = [0.24, 0.34, 0.36];

const hull = [
  [-40, 0.19, 12.15],
  [-34, 5.06, 10.86],
  [-23, 8.31, 9.8],
  [-9, 9.42, 9.48],
  [12, 9.58, 9.7],
  [25, 8.78, 10.3],
  [34.6, 7.24, 10.88],
  [40, 3.99, 10.81],
];

function panel(out, slot, points, facing, tint) {
  const n = normalFor(...points.slice(0, 3));
  const ordered =
    n.reduce((sum, v, i) => sum + v * facing[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), tint);
}

function steelHull(out, detail) {
  const colors = [darkIron, iron, rust, worn];
  const rail = (i, side) => {
    const [x, half, y] = hull[i];
    return [x, y, side * half];
  };
  for (const side of [-1, 1]) {
    const n = [0, 0, side];
    for (let i = 0; i < hull.length - 1; i++) {
      const a = rail(i, side),
        b = rail(i + 1, side);
      const timber = (p, low) => [
        p[0] * (low ? 0.91 : 0.973),
        low ? 0 : 4.33,
        p[2] * (low ? 0.69 : 0.92),
      ];
      const bottom = [timber(a, true), timber(b, true)];
      const middle = [timber(a, false), timber(b, false)];
      panel(
        out,
        'plated',
        [bottom[0], bottom[1], middle[1], middle[0]],
        n,
        colors[i % colors.length],
      );
      panel(out, 'plated', [middle[0], middle[1], b, a], n, colors[(i + 1) % colors.length]);
      if (!detail) continue;
      const inset = ([x, y, z]) => [x * 0.994, y, z];
      tube(out, 'trim', inset(a), inset(b), 0.13, darkIron, 4);
      const count = detail > 1 ? 5 : 3;
      for (let k = 1; k < count; k++) {
        const t = k / count,
          x = a[0] + (b[0] - a[0]) * t;
        const z = a[2] + (b[2] - a[2]) * t + side * 0.026;
        const y = a[1] + (b[1] - a[1]) * t - 1.11;
        if (Math.abs(z) < 2.0) continue;
        const center = [x, y, z];
        for (let j = 0; j < 8; j++) {
          const point = (angle) => [x + 0.3 * Math.cos(angle), y + 0.31 * Math.sin(angle), z];
          const vertices = [center, point((j * Math.PI) / 4), point(((j + 1) * Math.PI) / 4)];
          const oriented = side > 0 ? vertices : vertices.toReversed();
          out.addTriangle(
            'glazing',
            'palette:#ffffff',
            oriented,
            n,
            [
              [0.5, 0.5],
              [0, 1],
              [1, 1],
            ],
            blue,
          );
        }
      }
    }
  }
  for (let i = 0; i < hull.length - 1; i++) {
    panel(out, 'deck', [rail(i, -1), rail(i, 1), rail(i + 1, 1), rail(i + 1, -1)], [0, 1, 0], deck);
  }
  for (const end of [0, hull.length - 1]) {
    const a = rail(end, -1),
      b = rail(end, 1);
    const x = hull[end][0];
    panel(
      out,
      'plated',
      [[x * 0.91, 0, a[2] * 0.69], [x * 0.91, 0, b[2] * 0.69], b, a],
      [Math.sign(x), 0, 0],
      iron,
    );
  }
  box(out, 'base', [-22.5, 0, -4.81], [25.7, 0.46, 4.81], darkIron);
}

function cabins(out, detail) {
  box(out, 'plated', [-7.33, 9.53, -6.89], [21.34, 13.31, 6.89], worn);
  box(out, 'deck', [-7.79, 13.22, -7.22], [21.67, 13.64, 7.22], deck);
  box(out, 'plated', [-5.19, 13.64, -5.75], [15.94, 16.49, 5.75], cream);
  box(out, 'trim', [-5.64, 16.35, -5.99], [16.28, 16.82, 5.99], gray);
  box(out, 'plated', [19.83, 10.12, -5.43], [32.15, 12.82, 5.48], worn);
  box(out, 'trim', [19.64, 12.66, -5.72], [32.18, 13.1, 5.75], darkIron);
  const sides = [8, 12, 20][detail];
  profile(
    out,
    [
      [16.34, 2.27, 2.21, 'plated', rust],
      [16.89, 2.27, 2.21, 'trim', darkIron],
      [23.47, 1.7, 1.65, 'plated', rust],
      [23.77, 1.79, 1.68, 'trim', darkIron],
    ],
    sides,
    [10.02, 0],
  );
  for (const sign of [-1, 1]) {
    const n = [0, 0, sign],
      z = sign * 5.786;
    const count = detail > 1 ? 9 : detail ? 6 : 3;
    for (let i = 0; i < count; i++) {
      const x = -4.4 + (19.6 * (i + 0.5)) / count;
      const w = (19.6 / count) * 0.36;
      panel(
        out,
        'glazing',
        [
          [x - w, 14.36, z],
          [x + w, 14.36, z],
          [x + w, 15.68, z],
          [x - w, 15.68, z],
        ],
        n,
        blue,
      );
    }
  }
}

function rig(out, detail) {
  for (const [x, base, height] of [
    [-25, 10.0, 26.27],
    [28.3, 12.93, 24.63],
  ]) {
    tube(out, 'trim', [x, base, 0], [x + 1.63, height, 0], 0.32, gray, detail ? 8 : 4);
    tube(
      out,
      'trim',
      [x + 0.79, (base + height) / 2, -4.3],
      [x + 0.79, (base + height) / 2, 4.3],
      0.17,
      gray,
      4,
    );
    if (detail) {
      for (const side of [-1, 1])
        tube(
          out,
          'trim',
          [x + 1.45, height - 0.9, 0],
          [x + 5.2, base, side * 7.08],
          0.055,
          darkIron,
          4,
        );
    }
  }
  if (!detail) return;
  for (const side of [-1, 1]) {
    const z = side * 5.19;
    tube(out, 'trim', [-5.1, 17.64, z], [16.24, 17.64, z], 0.075, cream, 4);
    const num = detail > 1 ? 13 : 7;
    for (let i = 0; i < num; i++) {
      const x = -5.1 + (21.34 * i) / (num - 1);
      tube(out, 'trim', [x, 16.79, z], [x, 17.64, z], 0.062, cream, 4);
    }
  }
}

function architecture(out, detail) {
  steelHull(out, detail);
  cabins(out, detail);
  rig(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
