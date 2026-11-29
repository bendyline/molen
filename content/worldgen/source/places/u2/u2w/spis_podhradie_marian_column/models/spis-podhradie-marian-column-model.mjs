import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
};
const C = {
  base: rgb('bdb4a1'),
  stone: rgb('cfc6b5'),
  trim: rgb('d7cdbb'),
  shadow: rgb('b2a999'),
  relief: rgb('c1b7a5'),
  bronze: rgb('8e7957'),
};
const A = site.axis,
  N = site.front,
  G = site.grade;
const forward = facade([0, 0], A);
const Q = (u, y, d) => forward.P(u, G + y, d);
const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

function steppedRing(radius) {
  return angles.flatMap((a) =>
    [-0.33, 0.33].map((offset) => {
      const [x, z] = site.front;
      const theta = a + offset;
      return [
        radius * (x * Math.cos(theta) - z * Math.sin(theta)),
        radius * (z * Math.cos(theta) + x * Math.sin(theta)),
      ];
    }),
  );
}

function pedestal(out, level) {
  const steps = [
    [-0.25, 0.175, 1.89, 'base'],
    [0.175, 0.34, 1.81, 'base'],
    [0.34, 0.5, 1.62, 'trim'],
    [0.5, 0.67, 1.41, 'stone'],
    [1.8, 1.91, 1.16, 'stone'],
    [1.91, 2.04, 1.26, 'trim'],
    [2.04, 2.17, 1.14, 'trim'],
  ];
  for (const [a, b, r, s] of steps)
    extrude(out, s, steppedRing(r), G + a, G + b, C[s], { bottom: a < 0 });
  const panels = [
    [0.58, 1.055],
    [0.72, 1.0],
    [0.88, 0.92],
    [1.63, 0.79],
    [1.8, 0.91],
    [1.92, 0.97],
  ];
  const outline = panels.map(([, r]) => steppedRing(r));
  for (let j = 0; j < outline.length - 1; j++) {
    const r = outline[j],
      s = outline[j + 1];
    for (let i = 0; i < r.length; i++) {
      const k = (i + 1) % r.length;
      const at = (p, y) => [p[0], G + y, p[1]];
      quad4(
        out,
        'stone',
        at(r[k], panels[j][0]),
        at(r[i], panels[j][0]),
        at(s[i], panels[j + 1][0]),
        at(s[k], panels[j + 1][0]),
        C.stone,
      );
    }
  }
  if (level === 0) return;
  for (const angle of angles) {
    const d = [
      N[0] * Math.cos(angle) - N[1] * Math.sin(angle),
      N[1] * Math.cos(angle) + N[0] * Math.sin(angle),
    ];
    const F = facade([0, 0], d);
    const P = (u, y, side) => F.P(u, G + y, side);
    const steps = [0.68, 0.88, 1.07, 1.24, 1.46, 1.63, 1.81, 1.92];
    const path = [
      [1.22, 0.65, 0.165],
      [1.34, 0.88, 0.23],
      [1.29, 1.12, 0.215],
      [1.15, 1.26, 0.175],
      [0.97, 1.48, 0.145],
      [0.87, 1.65, 0.128],
    ];
    const corners = path.map(([u, y, r]) => [
      P(u, y - r, -0.19),
      P(u, y - r, 0.19),
      P(u, y + r, 0.19),
      P(u, y + r, -0.19),
    ]);
    for (let i = 0; i < corners.length - 1; i++) {
      const r = corners[i],
        s = corners[i + 1];
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        quad4(out, 'stone', r[j], r[k], s[k], s[j], C.stone);
      }
    }
    const count = level === 1 ? 14 : 26;
    for (const side of [-0.205, 0.205]) {
      const disk = Array.from({ length: count }, (_, i) => {
        const a = (2 * Math.PI * i) / count;
        return P(1.33 + 0.26 * Math.cos(a), 1.0 + 0.26 * Math.sin(a), side);
      });
      fan(out, 'trim', side > 0 ? disk : disk.reverse(), C.trim);
      if (level < 2) continue;
      for (let i = 0; i < count; i++) {
        const p = (t) => {
          const f = t / count,
            a = f * Math.PI * 4.65,
            r = 0.225 * (1 - f) + 0.015;
          return P(1.33 + r * Math.cos(a), 1.0 + r * Math.sin(a), side * 1.059);
        };
        beam(out, 'stone', p(i), p(i + 1), 0.023, 0.023, C.shadow);
      }
    }
    if (level >= 2) {
      for (const h of steps.slice(1, -1)) {
        const y = h + 0.07;
        beam(out, 'trim', P(0.78, y, 0.22), P(0.99, y - 0.105, 0.24), 0.046, 0.04, C.relief);
        beam(out, 'trim', P(0.78, y, -0.22), P(0.99, y - 0.105, -0.24), 0.046, 0.04, C.relief);
      }
    }
  }
}

function shaft(out, level) {
  const footprint = (w, y) =>
    [
      [-w * 0.74, -w],
      [w * 0.74, -w],
      [w, -w * 0.74],
      [w, w * 0.74],
      [w * 0.74, w],
      [-w * 0.74, w],
      [-w, w * 0.74],
      [-w, -w * 0.74],
    ].map(([u, d]) => Q(u, y, d));
  const tiers = [
    [2.16, 0.61],
    [2.35, 0.58],
    [2.46, 0.47],
    [2.71, 0.414],
    [7.36, 0.245],
    [7.46, 0.32],
    [7.59, 0.32],
    [7.69, 0.27],
  ];
  for (let j = 0; j < tiers.length - 1; j++) {
    const [h, w] = tiers[j],
      [y, d] = tiers[j + 1];
    const a = footprint(w, h),
      b = footprint(d, y);
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      quad4(out, j > 3 ? 'trim' : 'stone', a[k], a[i], b[i], b[k], i % 2 === 0 ? C.stone : C.trim);
    }
  }
  fan(out, 'trim', footprint(0.27, 7.69).reverse(), C.trim);
  if (level <= 1) return;
  for (const t of [-1, 1]) {
    const P = (u, y, d) => Q(u * t, y, d * t);
    const plaque = [
      P(-0.24, 3.48, 0.403),
      P(-0.21, 3.15, 0.418),
      P(-0.13, 3.04, 0.42),
      P(0.13, 3.04, 0.42),
      P(0.21, 3.15, 0.418),
      P(0.24, 3.48, 0.403),
    ];
    fan(out, 'trim', plaque, C.relief);
    for (let i = 0; i < 4; i++)
      beam(
        out,
        'stone',
        P(-0.12, 3.17 + i * 0.073, 0.438),
        P(0.13, 3.17 + i * 0.073, 0.438),
        0.011,
        0.013,
        C.shadow,
      );
    beam(out, 'trim', P(-0.24, 3.48, 0.416), P(0, 3.38, 0.43), 0.028, 0.029, C.trim);
    beam(out, 'trim', P(0, 3.38, 0.43), P(0.24, 3.48, 0.416), 0.028, 0.029, C.trim);
  }
}

function figure(out, level) {
  const profile = [
    [7.67, 0.285, 0.214, 0],
    [7.85, 0.29, 0.23, -0.02],
    [8.01, 0.235, 0.19, -0.04],
    [8.22, 0.214, 0.166, -0.05],
    [8.48, 0.195, 0.159, -0.06],
    [8.65, 0.155, 0.127, -0.027],
    [8.81, 0.192, 0.142, 0.01],
    [8.98, 0.194, 0.124, 0.026],
    [9.1, 0.105, 0.086, 0.033],
  ];
  const n = [7, 10, 15, 20][level];
  const rings = profile.map(([y, r, s, x], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      const folds = level >= 2 ? 0.024 * Math.sin(a * 5 + j * 0.68) : 0;
      return Q(x + (r + folds) * Math.cos(a), y, (s + folds) * Math.sin(a));
    }),
  );
  for (let j = 0; j < rings.length - 1; j++) {
    const a = rings[j],
      b = rings[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, 'stone', a[i], b[i], b[k], a[k], level >= 2 && i % 5 === 0 ? C.trim : C.stone);
    }
  }
  fan(out, 'trim', rings.at(-1).slice().reverse(), C.trim);
  const head = Q(0.04, 0, 0.033);
  lathe(
    out,
    'trim',
    [head[0], head[2]],
    [
      [G + 9.06, 0.067, 0.068],
      [G + 9.14, 0.093, 0.085],
      [G + 9.27, 0.104, 0.093],
      [G + 9.37, 0.078, 0.077],
      [G + 9.401, 0.024, 0.027],
    ],
    n,
    C.trim,
  );
  if (level > 0) {
    const sleeve = [
      [Q(-0.15, 8.99, 0.015), Q(-0.207, 8.76, 0.107), Q(-0.109, 8.83, 0.205)],
      [Q(0.203, 8.97, 0.01), Q(0.177, 8.77, 0.12), Q(0.013, 8.88, 0.226)],
    ];
    for (const [a, b, c] of sleeve) {
      beam(out, 'stone', a, b, 0.141, 0.133, C.stone);
      beam(out, 'trim', b, c, 0.1, 0.097, C.trim);
    }
    const halo = (a) => Q(0.038 + 0.248 * Math.cos(a), 9.402 + 0.249 * Math.sin(a), -0.048);
    const count = level === 1 ? 12 : 24;
    for (let i = 0; i < count; i++)
      beam(
        out,
        'bronze',
        halo((i * 2 * Math.PI) / count),
        halo(((i + 1) * 2 * Math.PI) / count),
        0.015,
        0.015,
        C.bronze,
      );
    if (level >= 2)
      for (let i = 0; i < 12; i++) {
        const point = halo((i * Math.PI) / 6),
          a = [point[0], point[1] - 0.024, point[2]],
          b = [point[0], point[1] + 0.024, point[2]];
        beam(out, 'bronze', a, b, 0.026, 0.026, C.bronze);
      }
  }
  if (level !== 3) return;
  const nose = [
    Q(0.027, 9.165, 0.121),
    Q(0.088, 9.165, 0.113),
    Q(0.052, 9.187, 0.151),
    Q(0.053, 9.234, 0.105),
  ];
  tri(out, 'trim', nose[0], nose[2], nose[3], C.trim);
  tri(out, 'stone', nose[2], nose[1], nose[3], C.stone);
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  pedestal(out, level);
  shaft(out, level);
  figure(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
