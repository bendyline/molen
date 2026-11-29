import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  statue: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  pedestal: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  apron: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  recess: { slot: 'door', graph: 'concrete_plain', roughness: 0.98 },
};
const C = {
  body: rgb('d3c4a9'),
  lit: rgb('d9caaf'),
  shade: rgb('b8a991'),
  stone: rgb('bcb19d'),
  apron: rgb('ad9f8b'),
  window: rgb('5f5345'),
};
const { grade, axis, cross, center } = site;
const xyz = (u, h, v) => [
  center[0] + cross[0] * u + axis[0] * v,
  grade + h,
  center[1] + cross[1] * u + axis[1] * v,
];
const plan = (u, v) => [
  center[0] + cross[0] * u + axis[0] * v,
  center[1] + cross[1] * u + axis[1] * v,
];
const profile = (out, slot, layers, n, color) =>
  lathe(
    out,
    slot,
    center,
    layers.map(([h, r]) => [grade + h, r, r]),
    n,
    color,
  );

function skin(out, rings, reverse, color) {
  const sides = rings[0].length;
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const a = rings[j - 1][i],
        b = rings[j - 1][k],
        c = rings[j][k],
        d = rings[j][i];
      const tint = color ?? (i % 4 === 1 ? C.shade : C.body);
      if (reverse) {
        tri(out, 'statue', a, d, c, tint);
        tri(out, 'statue', a, c, b, tint);
      } else {
        tri(out, 'statue', a, b, c, tint);
        tri(out, 'statue', a, c, d, tint);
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
  extrude(out, 'apron', site.landing, site.foundation, grade + 0.076, C.apron);
  const tiers = [
    [-0.28, 6.78],
    [0.83, 6.73],
    [1.82, 6.32],
    [4.89, 5.72],
    [5.17, 5.9],
    [5.75, 4.52],
    [6.24, 4.11],
  ];
  profile(out, 'pedestal', tiers, [12, 20, 33, 44][detail], C.stone);
  const segments = [9, 13, 24, 32][detail];
  const torsoLayer = ([h, u, v, w, d]) =>
    Array.from({ length: segments }, (_, i) => {
      const t = (i * 2 * Math.PI) / segments;
      const fold = detail > 1 ? 1 + 0.075 * Math.sin(t * 7 + h * 0.059) : 1;
      return xyz(u + w * fold * Math.cos(t), h, v + d * fold * Math.sin(t));
    });
  const robe = [
    [6.23, 0.13, -0.18, 3.36, 2.5],
    [8.16, 0.13, -0.17, 3.35, 2.52],
    [12.6, 0.07, -0.14, 3.14, 2.42],
    [17.1, 0.13, -0.04, 3.46, 2.5],
    [21.83, -0.2, 0.08, 3.54, 2.41],
    [26.45, -0.2, 0.11, 3.61, 2.47],
    [32.72, -0.12, -0.11, 3.5, 2.28],
    [34.22, 0.07, -0.1, 2.51, 1.9],
    [35.88, 0.03, 0.06, 1.51, 1.44],
  ];
  skin(out, (detail ? robe : robe.filter((_, i) => ![1, 4].includes(i))).map(torsoLayer), false);
  const head = [
    [35.7, 0.04, 0.07, 1.45, 1.38],
    [36.76, 0.1, 0.23, 1.4, 1.53],
    [38.55, 0.13, 0.26, 1.39, 1.32],
    [39.54, 0.08, 0.09, 0.96, 1.06],
    [40.44, 0.04, 0.03, 0.12, 0.135],
  ];
  skin(out, head.map(torsoLayer), false, C.lit);
  for (const side of [-1, 1]) {
    const rows = [
      [2.16, 31.8, -0.1, 2.28, 1.92],
      [5.86, 30.96, -0.21, 1.81, 1.56],
      [10.6, 30.43, 0.03, 1.19, 1.38],
      [13.45, 30.62, 0.09, 1.02, 1.28],
      [14.14, 30.7, 0.31, 0.54, 0.73],
      [15.62, 30.75, 0.62, 0.4, 0.67],
      [16.44, 31.37, 0.55, 0.14, 0.2],
    ];
    const n = [7, 9, 13, 17][detail];
    const rings = rows.map(([u, h, v, w, d]) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i * 2 * Math.PI) / n;
        return xyz(side * u, h + w * Math.cos(t), v + d * Math.sin(t));
      }),
    );
    skin(out, rings, side > 0, C.body);
    if (detail > 1)
      for (let i = 0; i < 4; i++) {
        const t = i * 0.28;
        tube(
          out,
          'statue',
          xyz(side * (15.21 + t), 30.94, 0.43 + t * 0.19),
          xyz(side * (15.93 + t * 0.59), 31.3, 0.47 + t * 0.24),
          0.114,
          C.lit,
          5,
        );
      }
  }
  if (detail) {
    const nose = plan(0.12, 1.5);
    lathe(
      out,
      'statue',
      nose,
      [
        [grade + 37.05, 0.15, 0.17],
        [grade + 37.55, 0.26, 0.34],
        [grade + 37.92, 0.1, 0.11],
      ],
      8,
      C.lit,
    );
    for (const h of [13.3, 15.06, 16.83, 18.59, 20.35, 22.12, 23.88, 25.65, 27.41]) {
      const a = xyz(0.13, h, -2.454),
        b = xyz(-0.1, h, -2.454),
        c = xyz(-0.1, h + 0.42, -2.454),
        d = xyz(0.13, h + 0.42, -2.454);
      tri(out, 'recess', a, b, c, C.window);
      tri(out, 'recess', a, c, d, C.window);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
