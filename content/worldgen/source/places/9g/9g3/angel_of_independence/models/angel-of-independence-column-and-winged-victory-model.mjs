import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.89 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.81 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.63 },
};
const C = {
  stone: rgb('b9ada0'),
  pale: rgb('d0c2ae'),
  step: rgb('ada59a'),
  bronze: rgb('535e50'),
  gold: rgb('d9ae58'),
  light: rgb('e3bf76'),
  shade: rgb('b08a49'),
};
const { center, grade, axis, cross } = site;
const p = (u, h, v) => [
  center[0] + cross[0] * u + axis[0] * v,
  grade + h,
  center[1] + cross[1] * u + axis[1] * v,
];
const plan = (u, v) => {
  const [x, , z] = p(u, 0, v);
  return [x, z];
};
const radius = Math.max(...site.shaft.map((q) => Math.hypot(q[0] - center[0], q[1] - center[1])));
const drum = (out, slot, center, layers, sides, color, capTop = true) =>
  lathe(
    out,
    slot,
    center,
    layers.map(([h, a, b = a]) => [grade + h, a, b]),
    sides,
    color,
    { capTop },
  );

function gildedFigure(out, detail) {
  const segments = detail > 1 ? 9 : detail ? 7 : 5;
  const ring = (h, u, v, w, d) =>
    Array.from({ length: segments }, (_, i) => {
      const t = (i * 2 * Math.PI) / segments;
      return p(u + w * Math.cos(t), h, v + d * Math.sin(t));
    });
  const bands = [
    ring(45.1, 0.04, 0.14, 0.32, 0.34),
    ring(46.03, -0.05, 0.09, 0.58, 0.43),
    ring(47.29, 0.09, -0.1, 0.45, 0.33),
    ring(48.41, -0.04, -0.14, 0.5, 0.34),
    ring(48.92, -0.09, -0.22, 0.25, 0.27),
    ring(49.85, -0.1, -0.36, 0.27, 0.25),
  ];
  for (let j = 1; j < bands.length; j++)
    for (let i = 0; i < segments; i++) {
      const k = (i + 1) % segments;
      const C0 = i % 3 ? C.gold : C.shade;
      tri(out, 'gold', bands[j - 1][i], bands[j][i], bands[j][k], C0);
      tri(out, 'gold', bands[j - 1][i], bands[j][k], bands[j - 1][k], C0);
    }
  const head = plan(-0.1, -0.36);
  drum(
    out,
    'gold',
    head,
    [
      [49.1, 0.23, 0.24],
      [49.66, 0.29, 0.245],
      [49.93, 0.13, 0.15],
      [50.04, 0.04],
    ],
    detail > 1 ? 10 : 6,
    C.light,
  );
  const limbs = [
    [
      [-0.46, 48.66, -0.15],
      [-1.21, 49.22, -0.78],
      [-1.86, 50.49, -1.32],
    ],
    [
      [0.42, 48.5, 0.02],
      [1.02, 47.7, 0.66],
      [1.69, 47.25, 1.26],
    ],
  ];
  for (const [arm, elbow, hand] of limbs) {
    tube(out, 'gold', p(...arm), p(...elbow), 0.14, C.gold, segments - 1);
    tube(out, 'gold', p(...elbow), p(...hand), 0.103, C.light, segments - 1);
  }
  const wreath = Array.from({ length: detail > 1 ? 18 : 8 }, (_, i, r) => {
    const a = (2 * Math.PI * i) / (detail > 1 ? 18 : 8);
    return p(-1.86 + 0.45 * Math.cos(a), 50.82 + 0.45 * Math.sin(a), -1.32);
  });
  tubePath(out, 'gold', wreath, 0.086, C.light, detail > 1 ? 5 : 4, true);

  for (const side of [-1, 1]) {
    const root = p(0.26 * side, 48.2, 0.18);
    const shoulder = p(1.26 * side, 49.54, 0.52);
    const barb = p(2.49 * side, 50.18, 0.94);
    const tail = p(0.64 * side, 47.47, 1.11);
    const tip = p(3.42 * side, side > 0 ? 52.03 : 50.77, 1.37);
    const surface = [
      [root, shoulder, tail],
      [shoulder, barb, tail],
      [shoulder, tip, barb],
    ];
    for (const [a, b, c] of surface) {
      tri(out, 'gold', a, b, c, C.gold);
      const moved = [a, b, c].map((q) =>
        q.map((x, i) => x + (i === 1 ? -0.056 : 0.074 * axis[i === 0 ? 0 : 1])),
      );
      tri(out, 'gold', moved[2], moved[1], moved[0], C.shade);
    }
    if (!detail) continue;
    const count = detail > 1 ? 9 : 6;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.2) / count;
      const start = p(side * (0.61 + 1.63 * t), 48.48 + 1.66 * t, 0.46 + 0.44 * t);
      const edge = p(side * (0.78 + 2.29 * t), 47.79 + 3.36 * t, 1.18 + 0.25 * t);
      const far = p(side * (0.99 + 2.31 * t), 48.01 + 3.45 * t, 1.17 + 0.22 * t);
      tri(out, 'gold', start, edge, far, i % 2 ? C.shade : C.light);
      tri(out, 'gold', start, far, edge, C.gold);
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  for (const [i, ring] of site.steps.entries())
    extrude(
      out,
      'plinth',
      ring,
      i ? grade + (i - 1) * 0.46 - 0.04 : site.foundation,
      grade + 0.46 * (i + 1),
      C.step,
    );
  const sides = [9, 16, 24, 36][detail];
  const profile = [
    [2.73, 5.29],
    [3.27, 5.62],
    [3.78, 4.46],
    [5.43, 4.3],
    [6.31, 3.62],
    [8.76, 3.15],
    [10.72, 2.59],
    [11.36, 2.62],
    [11.76, 1.99],
    [12.46, 1.95],
    [13.16, radius * 1.05],
    [38.72, radius * 0.87],
    [39.05, 1.62],
    [39.86, 1.65],
    [40.4, 2.04],
    [41.55, 2.51],
    [42.02, 2.48],
    [42.9, 2.16],
    [43.67, 1.49],
    [45, 1.29],
  ];
  drum(
    out,
    'masonry',
    center,
    detail ? profile : profile.filter((_, i) => ![1, 3, 5, 8, 10, 12, 13, 16, 18].includes(i)),
    sides,
    C.stone,
  );
  if (detail) {
    for (const [h, r] of [
      [12.1, 1.93],
      [17.35, radius * 1.048],
      [24.31, radius * 0.999],
      [31.25, radius * 0.94],
      [39.6, 1.69],
      [42.23, 2.46],
    ])
      drum(
        out,
        'trim',
        center,
        [
          [h - 0.15, r],
          [h, r + 0.09],
          [h + 0.12, r],
        ],
        sides,
        C.pale,
        false,
      );
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 + 0.72;
      const u = 4.18 * Math.cos(a),
        v = 4.18 * Math.sin(a),
        c = plan(u, v);
      drum(
        out,
        'trim',
        c,
        [
          [4.7, 1.1],
          [5.21, 0.99],
          [5.49, 0.81],
        ],
        8,
        C.pale,
      );
      drum(
        out,
        'bronze',
        c,
        [
          [5.47, 0.71, 0.59],
          [6.68, 0.68, 0.55],
          [7.22, 0.44, 0.37],
          [7.7, 0.26, 0.27],
          [8.08, 0.19, 0.19],
        ],
        detail > 1 ? 11 : 7,
        C.bronze,
      );
    }
  }
  gildedFigure(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
