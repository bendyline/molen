import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  earth: { slot: 'wall', graph: 'clay_fired', roughness: 0.98 },
  relief: { slot: 'trim', graph: 'plaster_tadelakt', roughness: 0.96 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.99 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  rafters: { slot: 'trim', graph: 'bamboo', roughness: 0.93 },
};
const white = [0.822, 0.793, 0.693],
  ivory = [0.748, 0.689, 0.552],
  shade = [0.356, 0.291, 0.207];
const clay = [0.554, 0.224, 0.104],
  black = [0.086, 0.072, 0.057];
const roof = [0.212, 0.158, 0.1],
  eaveColor = [0.328, 0.25, 0.156],
  wood = [0.294, 0.216, 0.124];
const damp = [0.623, 0.504, 0.33],
  dark = [0.056, 0.045, 0.032];
const rnd = (i) => ((37 * i + 71 * (i % 17) + 39) % 137) / 136;
const tint = (color, s) => color.map((x) => x * s);
const mix = (a, b, t) => a + (b - a) * t;
const { offset, across, into } = site.frame;
const { floor, width: w, length: d } = site;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const along = (a, b) => {
  const x = xz(...a),
    z = xz(...b);
  return facade(
    x,
    z.map((v, i) => v - x[i]),
  );
};
const F = facade(offset, across);
const at = (f, [u, y], n) => f.P(u, floor + y, n);
const box = (out, slot, f, a, b, c, d, e, g, t) =>
  fbox(out, slot, f, a, b, floor + c, floor + d, e, g, t);
const quad = (out, slot, pts, t) => quad4(out, slot, ...pts.map((p) => P(...p)), t);
const rect = (l, r, y, h) => [
  [l, y],
  [r, y],
  [r, h],
  [l, h],
];
const edges = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);

const wings = [
  { u0: 0.48, u1: 4.4, v0: 0.55, v1: 5.15, eave: 2.49, peak: 4.89, axis: 'v' },
  { u0: w - 3.56, u1: w - 0.48, v0: 0.52, v1: d - 3.63, eave: 2.53, peak: 5.16, axis: 'v' },
  { u0: 0.51, u1: 3.14, v0: 5.34, v1: d - 3.84, eave: 2.44, peak: 4.79, axis: 'v' },
  { u0: 0.55, u1: w - 0.57, v0: d - 3.46, v1: d - 0.53, eave: 2.5, peak: 4.66, axis: 'u' },
];

function wall(out, f, outline, holes, t = 0.24) {
  const rings = [outline, ...holes],
    pts = rings.flat(),
    starts = [];
  let j = outline.length;
  for (const hole of holes) {
    starts.push(j);
    j += hole.length;
  }
  const q = earcut(pts.flat(), starts);
  for (let i = 0; i < q.length; i += 3) {
    const [a, b, c] = q.slice(i, i + 3).map((k) => pts[k]);
    tri(out, 'lime', at(f, a, 0), at(f, b, 0), at(f, c, 0), white);
  }
  for (const [i, r] of holes.entries())
    for (const [a, b] of edges(r)) {
      quad4(
        out,
        'relief',
        at(f, a, 0),
        at(f, a, -t),
        at(f, b, -t),
        at(f, b, 0),
        tint(ivory, 0.9 + rnd(i + 4) * 0.07),
      );
    }
}

function relief(out, f, u, y, d, outline, thick, base, color) {
  for (let i = 0; i < outline.length - 1; i++) {
    const [[ax, ay], [bx, by]] = outline.slice(i, i + 2);
    const l = Math.hypot(bx - ax, by - ay),
      x = ((ay - by) * thick) / (l * 2),
      y0 = ((bx - ax) * thick) / (l * 2);
    quad4(
      out,
      'relief',
      at(f, [u + ax + x, y + ay + y0], d),
      at(f, [u + ax - x, y + ay - y0], d),
      at(f, [u + bx - x, y + by - y0], d),
      at(f, [u + bx + x, y + by + y0], d),
      color,
    );
    if (base !== d)
      quad4(
        out,
        'relief',
        at(f, [u + ax + x, y + ay + y0], base),
        at(f, [u + ax + x, y + ay + y0], d),
        at(f, [u + bx + x, y + by + y0], d),
        at(f, [u + bx + x, y + by + y0], base),
        tint(color, 0.77),
      );
  }
}

function curls(out, f, u, y, d, n, color, s = 1, base = d) {
  for (const sign of [-1, 1]) {
    const profile = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        a = t * Math.PI * 2.27,
        r = 0.152 * s * (1 - t) + 0.013;
      return [sign * (0.115 * s + Math.cos(a) * r), r * Math.sin(a)];
    });
    relief(out, f, u, y, d, profile, 0.029 * s, base, color);
  }
}

function raisedPanel(out, f, a, b, low, high, detail, type) {
  const mid = (a + b) * 0.5;
  box(out, 'relief', f, a, b, low, high, 0.02, 0.065, ivory);
  const border = rect(a + 0.055, b - 0.055, low + 0.057, high - 0.056);
  for (const [p, q] of edges(border))
    relief(out, f, 0, 0, 0.092, [p, q], 0.032, 0.065, tint(white, 0.98));
  if (detail < 2) return;
  const run = b - a;
  if (type === 'vines') {
    const base = [
      [0, -0.43],
      [-0.19, -0.16],
      [-0.1, 0.02],
      [0.11, 0.18],
      [0.16, 0.37],
      [0.002, 0.49],
    ];
    relief(out, f, mid, (low + high) * 0.5, 0.101, base, 0.043, 0.066, tint(ivory, 0.94));
    for (const [i, k] of [-0.24, 0.08, 0.31].entries()) {
      const x = mid + (i % 2 ? 0.07 : -0.07),
        y = (low + high) * 0.5 + k;
      curls(out, f, x, y, 0.103, detail >= 3 ? 11 : 7, tint(ivory, 1.07), 0.87, 0.067);
    }
  } else
    for (let j = 0; j < 3; j++) {
      const y = mix(low, high, (j + 0.54) / 3),
        shape = [
          [-0.33, 0],
          [0, 0.14],
          [0.33, 0],
          [0, -0.14],
          [-0.33, 0],
        ];
      relief(
        out,
        f,
        mid,
        y,
        0.102,
        shape.map(([x, z]) => [x * run, z]),
        0.044,
        0.064,
        tint(white, 0.89),
      );
      curls(out, f, mid, y, 0.112, detail >= 3 ? 9 : 6, ivory, 0.6, 0.068);
    }
}

function doorway(out, f, x, low, high, w, detail, fullyOpen = false) {
  const a = x - w / 2,
    b = x + w / 2;
  if (!fullyOpen) box(out, 'beam', f, a, b, low, high, -0.45, -0.29, dark);
  for (const u of [a, b]) box(out, 'beam', f, u - 0.055, u + 0.055, low, high, -0.11, 0.082, wood);
  box(out, 'beam', f, a - 0.075, b + 0.075, high - 0.05, high + 0.07, -0.13, 0.085, wood);
  if (detail >= 2 && !fullyOpen)
    for (const u of [a + 0.19, x, b - 0.19])
      box(
        out,
        'beam',
        f,
        u - 0.018,
        u + 0.018,
        low + 0.04,
        high - 0.02,
        -0.29,
        -0.25,
        tint(wood, 0.7),
      );
  box(out, 'earth', f, a - 0.26, b + 0.26, low - 0.19, low + 0.018, -0.12, 0.43, clay);
}

function wingWalls(out, s, i, detail) {
  const { u0, u1, v0, v1, eave, peak, axis } = s;
  const ring = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ];
  const inside = [2, 3, 1, 0][i];
  for (const [j, [a, b]] of edges(ring).entries()) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = along(a, b),
      court = j === inside;
    const f0 = axis === 'v' ? j % 2 === 0 : j % 2 === 1,
      y = f0 ? peak - 0.12 : eave - 0.04;
    const top = f0
      ? [
          [l, eave],
          [l / 2, y],
          [0, eave],
        ]
      : [
          [l, y],
          [0, y],
        ];
    const opening = court ? l * (i === 1 ? 0.58 : 0.49) : i === 0 && j === 0 ? l * 0.52 : -1;
    const wide = court ? Math.min(l * 0.25, 1.18) : 0.94;
    const lo = 0.24,
      hi = court ? 2.13 : 2.1;
    const entry = opening > 0 ? [rect(opening - wide / 2, opening + wide / 2, lo, hi)] : [];
    wall(out, f, [[0, -0.36], [l, -0.36], ...top], entry);
    for (const [left, right] of opening > 0
      ? [
          [0, opening - wide / 2],
          [opening + wide / 2, l],
        ]
      : [[0, l]]) {
      box(
        out,
        court ? 'earth' : 'lime',
        f,
        left,
        right,
        -0.4,
        court ? 0.72 : 0.3,
        0,
        0.084,
        court ? clay : black,
      );
    }
    if (opening > 0) doorway(out, f, opening, lo, hi, wide, detail);
    if (court && detail) {
      const spaced =
        inside % 2 === 1
          ? [Math.max(0.62, opening - 2.5), Math.min(l - 0.62, opening + 2.15)]
          : [Math.max(0.52, opening - 1.15), Math.min(l - 0.52, opening + 1.15)];
      for (const [k, x] of spaced.entries())
        raisedPanel(out, f, x - 0.42, x + 0.42, 0.84, 2.21, detail, k % 2 ? 'diamonds' : 'vines');
      for (let k = 0; k < Math.floor(l / 0.62); k++) {
        const x = (k + 0.5) * 0.62;
        if (opening > 0 && Math.abs(x - opening) < wide * 0.5 + 0.25) continue;
        curls(out, f, x, 0.49, 0.108, detail >= 3 ? 9 : 6, tint(clay, 1.17), 1, 0.085);
      }
    }
    if (detail >= 2) {
      for (let k = 0; k < Math.floor(l * 5); k++) {
        const x = 0.06 + (l - 0.17) * rnd(k * 9 + 11 + j + i * 7),
          h = 0.39 + 1.32 * rnd(k * 13 + 3 * j);
        if (opening > 0 && Math.abs(x - opening) < wide / 2 + 0.13) continue;
        const s = 0.026 + 0.08 * rnd(k * 5 + i);
        const c = court ? tint(damp, 1.0 + rnd(k) * 0.13) : tint(damp, 0.83 + rnd(k) * 0.25);
        tri(
          out,
          'earth',
          at(f, [x - s, h], 0.009),
          at(f, [x + s, h - s * 0.29], 0.009),
          at(f, [x + s * 0.18, h + s * 0.68], 0.009),
          c,
        );
      }
    }
  }
}

function roofWing(out, s, i, detail) {
  const { u0, u1, v0, v1, eave, peak, axis } = s;
  const [a, b, c, d] = axis === 'v' ? [u0, u1, v0, v1] : [v0, v1, u0, u1];
  const mid = (a + b) * 0.5,
    length = d - c + 0.6;
  const at = (q, y, t) => (axis === 'v' ? P(q, y, t) : P(t, y, q));
  const corners = (sign, t, r) => {
    const end = sign === 1 ? b + 0.27 : a - 0.27;
    const sag = 0.09 * Math.sin(Math.PI * r) * (t + 0.1);
    const y = mix(peak + 0.035, eave - 0.12, t) - sag;
    return at(mix(mid, end, t), y, c - 0.3 + r * length);
  };
  const stitch = (sign, t, r, offset) => {
    const p = corners(sign, t, r);
    return [p[0], p[1] + offset, p[2]];
  };
  const rows = [1, 5, 9, 15][detail],
    sections = [1, 3, 7, 10][detail];
  for (const sign of [-1, 1]) {
    const reverse = axis === 'v' ? sign === 1 : sign === -1;
    const slope = (out, points, slot, color) =>
      quad4(out, slot, ...(reverse ? points.toReversed() : points), color);
    for (let j = 0; j < rows; j++)
      for (let k = 0; k < sections; k++) {
        const t = j / rows,
          u = (j + 1) / rows,
          r = k / sections,
          v = (k + 1) / sections;
        const c = tint(roof, 0.91 + 0.13 * rnd(i * 41 + j * 13 + k * 2 + sign + 17) + 0.08 * t);
        slope(
          out,
          [corners(sign, t, r), corners(sign, t, v), corners(sign, u, v), corners(sign, u, r)],
          'thatch',
          c,
        );
        if (detail >= 2 && j % 2 === 0) {
          slope(
            out,
            [
              stitch(sign, u - 0.011, r, 0.008),
              stitch(sign, u - 0.011, v, 0.008),
              stitch(sign, u, v, 0.009),
              stitch(sign, u, r, 0.009),
            ],
            'thatch',
            tint(c, 0.82 + 0.12 * rnd(k + j)),
          );
        }
      }
    if (detail >= 2) {
      const count = Math.round(length * (detail >= 3 ? 13 : 7));
      for (let j = 0; j < count; j++) {
        const u = (j + 0.25 + rnd(i + j + 16) * 0.5) / count;
        const t = 0.07 + 0.71 * rnd(j * 11 + 8 * i + 17),
          v = Math.min(0.998, t + 0.13 + 0.27 * rnd(j * 5 + 7));
        const halfWidth = (0.004 + 0.008 * rnd(j * 23)) / length;
        const c = tint(eaveColor, 0.61 + 0.32 * rnd(j + i + 2));
        slope(
          out,
          [
            stitch(sign, t, u - halfWidth, 0.013),
            stitch(sign, t, u + halfWidth, 0.013),
            stitch(sign, v, u + halfWidth * 0.85, 0.013),
            stitch(sign, v, u - halfWidth * 0.14, 0.013),
          ],
          'thatch',
          c,
        );
      }
    }
    slope(
      out,
      [
        stitch(sign, 1, 0, -0.105),
        stitch(sign, 1, 1, -0.105),
        stitch(sign, 0, 1, -0.105),
        stitch(sign, 0, 0, -0.105),
      ],
      'beam',
      tint(shade, 0.9),
    );
    quad4(
      out,
      'beam',
      corners(sign, 1, 0),
      corners(sign, 1, 1),
      stitch(sign, 1, 1, -0.102),
      stitch(sign, 1, 0, -0.102),
      shade,
    );
    if (detail) {
      const n = Math.round(length * (detail >= 3 ? 7 : detail === 2 ? 4.3 : 1.7));
      for (let j = 0; j < n; j++) {
        const t = j / n,
          s = (j + 1) / n,
          h = 0.038 + 0.06 * rnd(i * 13 + j * 3);
        const tip = stitch(sign, 1.023, (t + s) * 0.5, -h);
        const fringe = [corners(sign, 1, t), corners(sign, 1, s), tip];
        tri(
          out,
          'thatch',
          ...(reverse ? fringe.toReversed() : fringe),
          tint(eaveColor, 0.77 + 0.27 * rnd(j + i)),
        );
      }
    }
  }
  for (const end of [0, 1])
    for (const sign of [-1, 1]) {
      quad4(
        out,
        'beam',
        corners(sign, 0, end),
        corners(sign, 1, end),
        stitch(sign, 1, end, -0.105),
        stitch(sign, 0, end, -0.105),
        wood,
      );
      if (detail >= 2)
        for (let j = 1; j < 6; j++) {
          const t = j / 6,
            r = end === 0 ? 0.017 : 0.983;
          quad4(
            out,
            'rafters',
            stitch(sign, t - 0.009, end, -0.095),
            stitch(sign, t + 0.028, end, -0.095),
            stitch(sign, t + 0.028, r, -0.044),
            stitch(sign, t - 0.009, r, -0.044),
            tint(wood, 1.14),
          );
        }
    }
}

function screens(out, detail) {
  const frontGap = [4.39, w - 3.56],
    span = frontGap[1] - frontGap[0];
  const g = along([frontGap[0], 0.83], [frontGap[1], 0.83]);
  const x = span * 0.59,
    h = 2.15;
  wall(out, g, rect(0, span, -0.37, 2.48), [rect(x - 0.59, x + 0.59, 0.13, h)]);
  doorway(out, g, x, 0.13, h, 1.18, detail, true);
  box(out, 'lime', g, 0, x - 0.59, -0.41, 0.28, 0, 0.095, black);
  box(out, 'lime', g, x + 0.59, span, -0.41, 0.28, 0, 0.095, black);
  if (detail) box(out, 'earth', g, x - 0.75, x + 0.75, -0.21, -0.016, 0.02, 0.6, tint(clay, 0.91));
  const pairs = [
    [
      [3.04, 5.28],
      [4.48, 4.68],
    ],
    [
      [w - 3.67, 4.02],
      [w - 4.43, 5.12],
    ],
    [
      [3.04, d - 4.08],
      [4.04, d - 3.49],
    ],
    [
      [w - 3.5, d - 4.14],
      [w - 4.26, d - 3.49],
    ],
  ];
  for (const [i, [a, b]] of pairs.entries()) {
    const g = along(a, b),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    box(out, 'lime', g, 0, l, 0.12, 2.28, -0.15, 0.01, white);
    box(out, 'earth', g, 0, l, -0.22, 0.69, -0.15, 0.041, clay);
    if (detail) raisedPanel(out, g, 0.12, l - 0.1, 0.73, 2.2, detail, i % 2 ? 'diamonds' : 'vines');
  }
  if (detail >= 2)
    box(
      out,
      'relief',
      F,
      x + frontGap[0] - 0.31,
      x + frontGap[0] + 0.31,
      2.22,
      2.33,
      -0.833,
      -0.796,
      ivory,
    );
}

function court(out, detail) {
  const c = [
    [2.76, 0.011, 4.52],
    [w - 3.15, 0.016, 4.52],
    [w - 3.15, 0.019, d - 3.1],
    [2.77, 0.006, d - 3.1],
  ];
  quad(out, 'earth', c, tint(clay, 0.95));
  if (!detail) return;
  for (const [u, v] of [
    [3.16, 5.7],
    [3.16, 8.01],
    [3.16, 10.65],
    [w - 4.06, 8.18],
    [w - 4.06, 10.32],
    [4.32, d - 3.76],
    [6.41, d - 3.73],
  ]) {
    quad(
      out,
      'earth',
      [
        [u - 0.42, 0.032, v - 0.29],
        [u + 0.43, 0.032, v - 0.33],
        [u + 0.39, 0.032, v + 0.29],
        [u - 0.42, 0.032, v + 0.3],
      ],
      tint(clay, 0.79),
    );
  }
}

function build(out, detail) {
  court(out, detail);
  for (const [i, wing] of wings.entries()) {
    wingWalls(out, wing, i, detail);
    roofWing(out, wing, i, detail);
  }
  screens(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
