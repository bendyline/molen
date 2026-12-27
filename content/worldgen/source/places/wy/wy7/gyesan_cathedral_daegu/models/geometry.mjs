import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.92 },
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.86 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.73, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.16 },
};
const red = rgb('a66e5b'),
  darkBrick = rgb('594847'),
  stone = rgb('b4ada2'),
  base = rgb('9b9a91');
const slate = rgb('657673'),
  deepBlue = rgb('465b60'),
  glass = rgb('6a7779');
const outline = [
  [6.28716, 30.53805],
  [-8.71456, 30.53805],
  [-8.71456, 5.37387],
  [-11.37616, 5.37387],
  [-11.13419, -9.38589],
  [-8.4726, -9.14392],
  [-8.4726, -23.41975],
  [-5.08511, -29.7108],
  [2.17379, -29.7108],
  [6.52912, -24.14564],
  [6.28716, -8.17607],
  [10.40054, -8.17607],
  [10.40054, 5.13191],
  [6.52912, 5.13191],
];
const centre = -1.16;
function face(out, slot, points, target, tint) {
  const n = normalFor(...points.slice(0, 3));
  if (n.reduce((s, v, i) => s + v * target[i], 0) < 0) points.reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function naveHeight([x, z]) {
  const main = 8.2 + Math.max(0, 6.95 - Math.abs(x - centre) * 0.94);
  const wing = 8.1 + Math.max(0, 5.5 - Math.abs(z + 1.85) * 0.83);
  return Math.abs(x - centre) > 6.3 && z > -9.5 && z < 5.5 ? Math.max(main, wing) : main;
}
function half(left) {
  const result = [];
  const inside = ([x]) => (left ? x <= centre : x >= centre);
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    if (inside(a)) result.push(a);
    if (inside(a) !== inside(b))
      result.push([centre, a[1] + ((b[1] - a[1]) * (centre - a[0])) / (b[0] - a[0])]);
  }
  return result;
}
function roofSlopes(out) {
  for (const ring of [half(true), half(false)]) {
    const tris = earcut(ring.flat());
    for (let i = 0; i < tris.length; i += 3) {
      const ps = tris.slice(i, i + 3).map((index) => {
        const p = ring[index];
        return [p[0], naveHeight(p), p[1]];
      });
      if (normalFor(...ps)[1] < 0) ps.reverse();
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        ps,
        normalFor(...ps),
        ps.map(([x, , z]) => [x, z]),
        slate,
      );
    }
  }
}
function walls(out, tier) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const v = b.map((x, j) => x - a[j]);
    const l = Math.hypot(...v);
    const n = [v[1] / l, 0, -v[0] / l];
    const at = (t, y, d = 0) => [a[0] + v[0] * t + n[0] * d, y, a[1] + v[1] * t + n[2] * d];
    const band = (slot, y0, y1, tint) =>
      face(out, slot, [at(0, y0), at(1, y0), at(1, y1), at(0, y1)], n, tint);
    band('base', -4.55, 0.67, base);
    band('brick', 0.67, 7.8, red);
    face(
      out,
      'brick',
      [at(0, 7.8), at(1, 7.8), at(1, naveHeight(b)), at(0, naveHeight(a))],
      n,
      red,
    );
    // The two end walls cross under the ridge: their gables rise to it.
    if ((a[0] - centre) * (b[0] - centre) < 0) {
      const t = (centre - a[0]) / v[0];
      const apex = [centre, naveHeight([centre, a[1] + v[1] * t]), a[1] + v[1] * t];
      const gable = [at(0, naveHeight(a)), at(1, naveHeight(b)), apex];
      if (normalFor(...gable).reduce((s, x, k) => s + x * n[k], 0) < 0) gable.reverse();
      out.addTriangle(
        'brick',
        'palette:#ffffff',
        gable,
        normalFor(...gable),
        gable.map(([x, y, z]) => [x + z, y]),
        red,
      );
    }
    if (tier >= 1) {
      const count = Math.floor(l / 4.65);
      for (let j = 0; j < count; j++) {
        if (i === 0) continue;
        const t = (j + 0.5) / count;
        const d = 0.63 / l;
        face(
          out,
          'glass',
          [
            at(t - d, 2.42, 0.038),
            at(t + d, 2.42, 0.038),
            at(t + d, 6.27, 0.038),
            at(t - d, 6.27, 0.038),
          ],
          n,
          glass,
        );
        if (tier >= 2)
          beam(out, 'trim', at(t - d, 2.4, 0.055), at(t + d, 2.4, 0.055), 0.16, 0.23, stone);
      }
    }
  }
}
function octagon(x, z, y, r) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = (Math.PI * (2 * i + 1)) / 8;
    return [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
  });
}
function towers(out, tier) {
  for (const x of [-6.35, 3.93]) {
    const z = 27.64;
    box(out, 'brick', [x - 2.18, 0.25, 24.71], [x + 2.18, 18.7, 30.54], red);
    box(out, 'trim', [x - 2.25, 13.41, 24.64], [x + 2.25, 13.62, 30.57], stone);
    box(out, 'brick', [x - 2.24, 18.68, 24.63], [x + 2.24, 19.38, 30.57], darkBrick);
    loft(
      out,
      'roof',
      [octagon(x, z, 19.36, 2.36), octagon(x, z, 20.8, 1.98), octagon(x, z, 29.94, 0.21)].map(
        (ring) => ring.toReversed(),
      ),
      deepBlue,
    );
    beam(out, 'trim', [x, 29.9, z], [x, 32.1, z], 0.135, 0.135, stone);
    beam(out, 'trim', [x - 0.62, 31.19, z], [x + 0.62, 31.19, z], 0.135, 0.135, stone);
    if (tier >= 1) {
      // Dark brick bands separate the slender side lights from the bell openings.
      for (const y of [3.72, 8.48, 13.35, 18.54])
        box(out, 'brick', [x - 2.22, y, 30.52], [x + 2.22, y + 0.19, 30.67], darkBrick);
      for (const y of [4.32, 9.04]) {
        box(out, 'glass', [x - 0.51, y, 30.49], [x + 0.51, y + 2.33, 30.6], deepBlue);
        if (tier >= 2) {
          for (const sign of [-1, 1]) {
            const arch = x + sign * 0.6;
            beam(
              out,
              'brick',
              [arch, y - 0.1, 30.65],
              [arch, y + 2.38, 30.65],
              0.2,
              0.17,
              darkBrick,
            );
            beam(out, 'brick', [arch, y + 2.38, 30.65], [x, y + 3.15, 30.65], 0.2, 0.17, darkBrick);
            beam(
              out,
              'trim',
              [x + sign * 0.47, y + 2.3, 30.61],
              [x, y + 2.94, 30.61],
              0.18,
              0.16,
              stone,
            );
          }
          beam(out, 'trim', [x, y, 30.63], [x, y + 2.88, 30.63], 0.1, 0.12, stone);
        }
      }
      if (tier >= 2)
        for (const off of [-0.36, 0.36])
          for (const sign of [-1, 1])
            beam(
              out,
              'brick',
              [x + off + sign * 0.35, 17.48, 30.68],
              [x + off, 18.17, 30.68],
              0.17,
              0.18,
              darkBrick,
            );
      const front = 30.59;
      for (const off of [-1.86, 1.86]) {
        box(out, 'brick', [x + off - 0.15, 2.05, 30.5], [x + off + 0.15, 18.46, 30.62], darkBrick);
      }
      face(
        out,
        'glass',
        [
          [x - 0.67, 14.4, front],
          [x + 0.67, 14.4, front],
          [x + 0.67, 17.58, front],
          [x - 0.67, 17.58, front],
        ],
        [0, 0, 1],
        deepBlue,
      );
      beam(out, 'trim', [x, 14.39, front + 0.03], [x, 17.59, front + 0.03], 0.12, 0.13, stone);
    }
  }
}
function front(out, tier) {
  const z = 30.592;
  const rise = 5.8;
  face(
    out,
    'brick',
    [
      [centre - 3, 7.74, z],
      [centre + 3, 7.74, z],
      [centre + 0.013, 7.74 + rise, z],
      [centre - 0.013, 7.74 + rise, z],
    ],
    [0, 0, 1],
    red,
  );
  const count = tier === 0 ? 9 : 16;
  const ring = Array.from({ length: count }, (_, i) => {
    const t = (i * 2 * Math.PI) / count;
    return [centre + 1.86 * Math.cos(t), 9.19 + 1.86 * Math.sin(t), z + 0.058];
  });
  for (let i = 0; i < count; i++) {
    const p = ring[i],
      q = ring[(i + 1) % count],
      c = [centre, 9.19, z + 0.058];
    const triangle = [c, p, q];
    if (normalFor(...triangle)[2] < 0) triangle.reverse();
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      triangle,
      [0, 0, 1],
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      deepBlue,
    );
    if (tier >= 1) beam(out, 'trim', p, q, 0.12, 0.09, stone);
  }

  if (tier >= 2) {
    for (const side of [-1, 1])
      beam(
        out,
        'brick',
        [centre + side * 3, 7.73, z + 0.11],
        [centre, 13.53, z + 0.11],
        0.23,
        0.26,
        darkBrick,
      );
    const inner = ring.map(([x, y, z]) => [
      centre + (x - centre) * 0.36,
      9.19 + (y - 9.19) * 0.36,
      z + 0.04,
    ]);
    for (let i = 0; i < count; i++)
      beam(out, 'trim', inner[i], inner[(i + 1) % count], 0.09, 0.1, stone);
    for (const p of ring.filter((_, i) => i % 2 === 0))
      beam(out, 'trim', [centre, 9.19, z + 0.075], p, 0.053, 0.056, stone);
  }
}
const stepControls = [
  [-3.26, 1.252, 33.66],
  [-2.21, 1.2571, 33.66],
  [-1.16, 1.2622, 33.66],
  [-0.11, 1.2673, 33.66],
  [0.94, 1.2724, 33.66],
];
const rampControls = [
  [-10.62, 1.1885, 38.95],
  [-9.62, 1.1958, 38.95],
  [-8.74, 1.2023, 38.95],
];
function approaches(out, tier) {
  const threshold = stepControls[2][1] + 0.51;
  const doorZ = 30.605;
  face(
    out,
    'glass',
    [
      [centre - 1.3, threshold, doorZ],
      [centre + 1.3, threshold, doorZ],
      [centre + 1.3, threshold + 2.65, doorZ],
      [centre - 1.3, threshold + 2.65, doorZ],
    ],
    [0, 0, 1],
    deepBlue,
  );
  if (tier > 0) {
    const path = [
      [-1.39, 0],
      [-1.39, 2.59],
      [-1.0, 3.08],
      [0, 3.69],
      [1, 3.08],
      [1.39, 2.59],
      [1.39, 0],
    ];
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      beam(
        out,
        'trim',
        [centre + a[0], threshold + a[1], doorZ + 0.07],
        [centre + b[0], threshold + b[1], doorZ + 0.07],
        0.17,
        0.19,
        stone,
      );
    }
  }
  for (let i = 1; i < stepControls.length; i++) {
    const [x0, h0] = stepControls[i - 1],
      [x1, h1] = stepControls[i];
    for (const [z0, z1, y] of [
      [32.8, 33.66, 0],
      [32.02, 32.8, 0.17],
      [31.28, 32.02, 0.34],
      [30.541, 31.28, 0.51],
    ]) {
      face(
        out,
        'base',
        [
          [x0, h0 + y, z0],
          [x1, h1 + y, z0],
          [x1, h1 + y, z1],
          [x0, h0 + y, z1],
        ],
        [0, 1, 0],
        stone,
      );
      face(
        out,
        'base',
        [
          [x0, h0 + y - 0.17, z1],
          [x1, h1 + y - 0.17, z1],
          [x1, h1 + y, z1],
          [x0, h0 + y, z1],
        ],
        [0, 0, 1],
        base,
      );
    }
  }
  for (let i = 1; i < rampControls.length; i++) {
    const [x0, h0, z] = rampControls[i - 1],
      [x1, h1] = rampControls[i];
    face(
      out,
      'base',
      [
        [x0, threshold, 29.42],
        [x1, threshold, 29.42],
        [x1, h1, z],
        [x0, h0, z],
      ],
      [0, 1, 0],
      stone,
    );
    face(
      out,
      'base',
      [
        [x0, h0 - 0.28, z],
        [x1, h1 - 0.28, z],
        [x1, h1, z],
        [x0, h0, z],
      ],
      [0, 0, 1],
      base,
    );
  }
  const [rampX, rampHeight, rampZ] = rampControls[0];
  face(
    out,
    'base',
    [
      [rampX, threshold - 0.7, 29.42],
      [rampX, rampHeight - 0.7, rampZ],
      [rampX, rampHeight, rampZ],
      [rampX, threshold, 29.42],
    ],
    [-1, 0, 0],
    base,
  );
  face(
    out,
    'glass',
    [
      [-8.755, threshold, 28.85],
      [-8.755, threshold, 30.17],
      [-8.755, threshold + 2.25, 30.17],
      [-8.755, threshold + 2.25, 28.85],
    ],
    [-1, 0, 0],
    deepBlue,
  );
  if (tier >= 1) {
    const [x, height, z] = rampControls[0];
    for (const fraction of [0.08, 0.35, 0.65, 0.94]) {
      const y = height + (threshold - height) * fraction,
        zPost = z + (29.42 - z) * fraction;
      beam(out, 'trim', [x, y, zPost], [x, y + 0.95, zPost], 0.052, 0.052, stone);
    }
    beam(out, 'trim', [x, height + 0.95, z], [x, threshold + 0.95, 29.42], 0.048, 0.055, stone);
  }
}
function build(out, tier) {
  walls(out, tier);
  roofSlopes(out);
  towers(out, tier);
  front(out, tier);
  approaches(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
