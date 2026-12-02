import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  lathe,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const lime = [0.799, 0.773, 0.687],
  beige = [0.731, 0.679, 0.562],
  stone = [0.543, 0.521, 0.463];
const sash = [0.22, 0.287, 0.275],
  oxide = [0.52, 0.263, 0.201],
  dirt = [0.476, 0.426, 0.337];
const timber = [0.183, 0.152, 0.108],
  dark = [0.048, 0.06, 0.06],
  iron = [0.136, 0.174, 0.169];
const rnd = (i) => ((31 * i + 91 * (i % 17) + 29) % 131) / 130;
const tint = (c, s) => c.map((v) => v * s);
const mix = (a, b, t) => a + (b - a) * t;
const {
  frame: { offset, across, into },
  floor,
  footprintUV,
  towerUV,
} = site;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const origin = xz(...towerUV),
  F = facade(offset, across);
const at = (f, [u, y], d) => f.P(u, floor + y, d);
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const box = (out, slot, f, a, b, y, h, d, k, c) =>
  fbox(out, slot, f, a, b, floor + y, floor + h, d, k, c);
const rect = (a, b, y, z) => [
  [a, y],
  [b, y],
  [b, z],
  [a, z],
];
const edges = (r) => r.map((a, i) => [a, r[(i + 1) % r.length]]);
const ring = (out, slot, profile, n, c, capTop = true) =>
  lathe(
    out,
    slot,
    origin,
    profile.map(([y, r]) => [floor + y, r, r]),
    n,
    c,
    { capTop },
  );

function wall(out, f, rim, holes, color) {
  const points = [rim, ...holes].flat(),
    starts = [];
  let i = rim.length;
  for (const h of holes) {
    starts.push(i);
    i += h.length;
  }
  const q = earcut(points.flat(), starts);
  for (let k = 0; k < q.length; k += 3)
    tri(out, 'plaster', ...q.slice(k, k + 3).map((j) => at(f, points[j], 0)), color);
  for (const h of holes)
    for (const [a, b] of edges(h))
      quad4(out, 'trim', at(f, a, 0), at(f, b, 0), at(f, b, -0.28), at(f, a, -0.28), beige);
}

function keeper(out, detail) {
  const outline = footprintUV,
    idx = earcut(outline.flat());
  for (const [i, [a, b]] of edges(outline).entries()) {
    const f = face(a, b),
      w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const court = a[1] < 0.35 && b[1] < 0.35;
    const doors = court && w > 3.3 && i !== site.porchEdge ? [w * 0.53] : [];
    const holes = doors.map((u) => rect(u - 0.57, u + 0.57, 0.044, 1.99));
    wall(out, f, rect(0, w, -0.05, 2.61), holes, tint(oxide, 0.92 + 0.13 * rnd(i + 5)));
    box(out, 'masonry', f, 0, w, -0.95, 0.07, 0, 0.034, tint(stone, 0.92 + rnd(i) * 0.07));
    box(out, 'trim', f, -0.08, w + 0.08, 2.6, 2.77, -0.022, 0.11, tint(beige, 0.9));
    for (const u of doors) {
      box(out, 'wood', f, u - 0.595, u + 0.595, 0.035, 2.01, -0.34, -0.283, timber);
      box(out, 'trim', f, u - 0.66, u + 0.66, 1.98, 2.1, 0, 0.085, beige);
      if (detail >= 2)
        for (const k of [-0.42, -0.22, 0, 0.22, 0.42])
          box(
            out,
            'wood',
            f,
            u + k - 0.018,
            u + k + 0.018,
            0.067,
            1.95,
            -0.284,
            -0.26,
            tint(timber, 1.2),
          );
    }
    if (detail >= 2)
      for (let j = 0; j < Math.floor(w * 3.2); j++) {
        const u = 0.14 + (w - 0.3) * rnd(i * 11 + j * 7 + 2),
          y = 0.08 + 0.89 * rnd(j * 9 + i + 5),
          h = 0.027 + 0.08 * rnd(i + j + 3);
        if (doors.some((x) => Math.abs(x - u) < 0.7)) continue;
        tri(
          out,
          'masonry',
          at(f, [u - h, y], 0.01),
          at(f, [u + h, y - h * 0.15], 0.01),
          at(f, [u + h * 0.37, y + h * 0.57], 0.01),
          tint(dirt, 0.84 + 0.23 * rnd(j + 11)),
        );
      }
  }
  for (let i = 0; i < idx.length; i += 3) {
    const p = idx.slice(i, i + 3).map((j) => P(outline[j][0], 2.73, outline[j][1]));
    const [a, b, c] = p;
    const sign = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    tri(out, 'masonry', ...(sign >= 0 ? p : p.toReversed()), tint(beige, 0.87 + rnd(i) * 0.09));
  }
  const [u, v] = towerUV,
    pedestal = [
      [u - 2.12, v - 2.12],
      [u + 2.12, v - 2.12],
      [u + 2.12, v + 2.12],
      [u - 2.12, v + 2.12],
    ];
  for (const [i, [a, b]] of edges(pedestal).entries()) {
    const f = face(a, b),
      w = 4.24;
    box(out, 'plaster', f, 0, w, -0.08, 4.01, -0.34, 0.015, tint(lime, 0.96 + rnd(i + 13) * 0.066));
    for (const [low, high, d] of [
      [-0.14, 0.21, 0.16],
      [0.19, 0.33, 0.083],
      [3.69, 3.81, 0.102],
      [3.81, 3.98, 0.19],
      [3.97, 4.12, 0.26],
      [4.11, 4.25, 0.21],
    ]) {
      const span = d * 0.77;
      if (detail || high > 3.75)
        box(
          out,
          'trim',
          f,
          -span,
          w + span,
          low,
          high,
          -0.035,
          d,
          tint(lime, 0.91 + rnd(i + 11) * 0.067),
        );
    }
  }
  const p = pedestal.map(([u, v]) => P(u, 4.21, v));
  quad4(out, 'trim', ...p, beige);
}

const radii = (y) => mix(1.53, 1.248, (y - 4.22) / (13.9 - 4.22));
const point = (y, r, i, n) => {
  const t = (i * 2 * Math.PI) / n;
  return [origin[0] + r * Math.cos(t), floor + y, origin[1] + r * Math.sin(t)];
};

function shaft(out, detail) {
  const n = [12, 18, 32, 48][detail];
  const vents = [
    { lo: 4.27, hi: 5.65, i: Math.round(n * 0.254 - 0.5), span: detail >= 2 ? 3 : 1 },
    { lo: 4.28, hi: 5.52, i: Math.round(n * 0.765 - 0.5), span: detail >= 2 ? 3 : 1 },
    { lo: 9.82, hi: 10.48, i: Math.round(n * 0.25 - 0.5), span: detail >= 3 ? 2 : 1 },
  ];
  const layers = [4.21, 4.27, 4.28, 5.52, 5.65, 6.14, 8.05, 9.82, 10.48, 11.56, 13.04, 13.92];
  if (!detail)
    ring(
      out,
      'plaster',
      [
        [4.22, 1.53],
        [13.92, 1.248],
      ],
      n,
      lime,
      false,
    );
  else
    for (let j = 0; j < layers.length - 1; j++) {
      const lo = layers[j],
        hi = layers[j + 1];
      for (let i = 0; i < n; i++) {
        const hole = vents.find(
          (v) =>
            lo + 1e-7 >= v.lo &&
            hi - 1e-7 <= v.hi &&
            i >= v.i - Math.floor(v.span / 2) &&
            i < v.i - Math.floor(v.span / 2) + v.span,
        );
        if (hole) continue;
        quad4(
          out,
          'plaster',
          point(lo, radii(lo), i, n),
          point(hi, radii(hi), i, n),
          point(hi, radii(hi), i + 1, n),
          point(lo, radii(lo), i + 1, n),
          tint(lime, 0.97 + 0.058 * rnd(j * 7 + i + 6)),
        );
      }
    }
  for (const { lo, hi, i, span } of vents) {
    if (!detail && lo > 7) continue;
    const a = i - Math.floor(span / 2),
      b = a + span;
    const r = detail ? -0.235 : 0.002;
    const i0 = point(lo, radii(lo) + r, a, n),
      i1 = point(hi, radii(hi) + r, a, n),
      j0 = point(lo, radii(lo) + r, b, n),
      j1 = point(hi, radii(hi) + r, b, n);
    quad4(out, 'wood', i0, i1, j1, j0, timber);
    if (detail) {
      const a0 = point(lo, radii(lo), a, n),
        a1 = point(hi, radii(hi), a, n),
        b0 = point(lo, radii(lo), b, n),
        b1 = point(hi, radii(hi), b, n);
      quad4(out, 'masonry', a0, a1, i1, i0, dirt);
      quad4(out, 'masonry', b1, b0, j0, j1, dirt);
      quad4(out, 'trim', a1, b1, j1, i1, beige);
      quad4(out, 'trim', a0, i0, j0, b0, beige);
    }
  }
  if (detail >= 2)
    for (let j = 0; j < 57; j++) {
      const i = (j * 13 + 4) % n,
        y = 5.85 + 6.88 * rnd(j * 7 + 8),
        h = 0.014 + 0.035 * rnd(j * 13);
      const a = i + 0.17,
        b = i + 0.53 + rnd(j) * 0.29;
      quad4(
        out,
        'masonry',
        point(y, radii(y) + 0.009, a, n),
        point(y + h, radii(y + h) + 0.009, a, n),
        point(y + 0.005, radii(y + 0.005) + 0.009, b, n),
        point(y - h * 0.27, radii(y - h * 0.27) + 0.009, b, n),
        tint(beige, 0.82 + 0.14 * rnd(j)),
      );
    }
}

function lantern(out, detail) {
  const n = [12, 18, 32, 48][detail];
  const deck =
    detail === 0
      ? [
          [13.89, 1.26],
          [14.47, 1.66],
          [14.78, 1.77],
        ]
      : [
          [13.86, 1.25],
          [14.04, 1.32],
          [14.14, 1.37],
          [14.26, 1.5],
          [14.4, 1.66],
          [14.48, 1.66],
          [14.54, 1.79],
          [14.68, 1.81],
          [14.79, 1.7],
        ];
  ring(out, 'trim', deck, n, tint(lime, 0.91));
  if (detail >= 2) {
    const count = detail >= 3 ? 36 : 25;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 0.47) / count;
      const bevel = (y, r, f) => point(y, r, f, 1);
      quad4(
        out,
        'trim',
        bevel(14.04, 1.311, a),
        bevel(14.35, 1.596, a),
        bevel(14.35, 1.596, b),
        bevel(14.04, 1.311, b),
        lime,
      );
    }
  }
  ring(
    out,
    'plaster',
    detail
      ? [
          [14.79, 0.88],
          [14.9, 0.93],
          [15.06, 0.83],
          [16.1, 0.8],
          [16.19, 0.88],
        ]
      : [
          [14.78, 0.88],
          [16.18, 0.81],
        ],
    n,
    tint(lime, 0.99),
  );
  ring(
    out,
    'iron',
    [
      [16.18, 0.84],
      [16.21, 0.84],
      [16.27, 0.76],
    ],
    n,
    iron,
  );
  const posts = detail >= 2 ? 12 : 8;
  for (let i = 0; i < posts; i++) {
    const a = i + 0.047,
      b = i + 0.94;
    quad4(
      out,
      'iron',
      point(16.23, 0.722, a, posts),
      point(16.92, 0.745, a, posts),
      point(16.92, 0.745, b, posts),
      point(16.23, 0.722, b, posts),
      tint(dark, 0.82 + 0.22 * rnd(i)),
    );
    if (detail)
      quad4(
        out,
        'iron',
        point(16.23, 0.755, i - 0.02, posts),
        point(16.93, 0.777, i - 0.02, posts),
        point(16.93, 0.777, i + 0.064, posts),
        point(16.23, 0.755, i + 0.064, posts),
        sash,
      );
  }
  ring(
    out,
    'iron',
    detail
      ? [
          [16.88, 0.83],
          [16.97, 0.84],
          [17.04, 0.79],
          [17.13, 0.62],
          [17.24, 0.24],
          [17.28, 0.079],
        ]
      : [
          [16.89, 0.84],
          [16.99, 0.84],
          [17.29, 0.079],
        ],
    n,
    iron,
  );
  if (detail) {
    const [u, v] = towerUV;
    box(out, 'iron', F, u - 0.023, u + 0.023, 17.24, 17.76, -v - 0.023, -v + 0.023, iron);
    box(out, 'iron', F, u - 0.37, u + 0.43, 17.56, 17.61, -v - 0.017, -v + 0.017, iron);
    tri(out, 'iron', P(u + 0.47, 17.58, v), P(u + 0.27, 17.46, v), P(u + 0.31, 17.69, v), sash);
    if (detail >= 2) {
      const profile = [
        [14.79, 1.45],
        [14.94, 1.45],
      ];
      ring(out, 'iron', profile, n, tint(iron, 0.85), false);
    }
  }
}

function build(out, detail) {
  keeper(out, detail);
  shaft(out, detail);
  lantern(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
