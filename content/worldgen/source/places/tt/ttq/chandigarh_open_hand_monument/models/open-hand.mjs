import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.96 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};
const c = {
  shell: rgb('b6ae9b'),
  apron: rgb('bcb39c'),
  ledge: rgb('b9af9b'),
  floor: rgb('a99f90'),
  stone: rgb('b2a998'),
  metal: rgb('bbb5a6'),
  edge: rgb('807c73'),
  seam: rgb('59554e'),
  shaft: rgb('69665c'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, points, n, uv, color) {
    out.addQuad(slot, ref, points.map(W), W(n), uv, color);
  },
  addTriangle(slot, ref, points, n, uv, color) {
    out.addTriangle(slot, ref, points.map(W), W(n), uv, color);
  },
});
const G = -5.91,
  R = -2.63,
  T = 7.2;
const narrow = { w: -22.85, n: -10.65, e: 2.7, s: 23.02 };
function interpolate(a, b, t) {
  return a + (b - a) * t;
}
function stairs(out, side, hi, detail) {
  const count = 12,
    depth = 0.41,
    width = side === 'west' ? 15 : 13;
  const lo = side === 'west' ? narrow.n + 8 : narrow.w + 3.75;
  for (let i = 0; i < count; i++) {
    const y = interpolate(G, hi, (i + 1) / count),
      s = 0.33 + (count - 1 - i) * depth;
    if (side === 'west')
      abox(out, 'masonry', [narrow.w + s, G, lo], [narrow.w + s + depth, y, lo + width], c.stone);
    else
      abox(out, 'masonry', [lo, G, narrow.s - s - depth], [lo + width, y, narrow.s - s], c.stone);
  }
  if (detail < 2) return;
  for (let i = 0; i < count; i++) {
    const y = interpolate(G, hi, (i + 1) / count),
      s = 0.33 + (count - 1 - i) * depth;
    if (side === 'west')
      abox(
        out,
        'paving',
        [narrow.w + s - 0.021, y - 0.036, lo],
        [narrow.w + s + 0.055, y, lo + width],
        c.ledge,
      );
    else
      abox(
        out,
        'paving',
        [lo, y - 0.036, narrow.s - s - 0.057],
        [lo + width, y, narrow.s - s + 0.022],
        c.ledge,
      );
  }
}
function apron(out, detail) {
  const outer =
    site.apronControls ?? site.plan.map(([x, z], i) => [x, site.controls[i].grade + 0.08, z]);
  const inner = [
    [narrow.w, R, narrow.n],
    [narrow.e, R, narrow.n],
    [narrow.e, R, narrow.s],
    [narrow.w, R, narrow.s],
  ];
  const res = outer.length / 4;
  const seam = detail === 0 ? res : detail === 1 ? Math.max(1, res / 3) : 1;
  for (let edge = 0; edge < 4; edge++) {
    const a = inner[edge],
      b = inner[(edge + 1) % 4];
    for (let i = 0; i < res; i += seam) {
      const end = Math.min(i + seam, res),
        p = outer[edge * res + i],
        q = outer[(edge * res + end) % outer.length];
      const r = a.map((x, j) => interpolate(x, b[j], i / res)),
        s = a.map((x, j) => interpolate(x, b[j], end / res));
      tri(out, 'paving', p, r, s, c.apron);
      tri(out, 'paving', p, s, q, c.apron);
      const down1 = [p[0], p[1] - 0.36, p[2]],
        down2 = [q[0], q[1] - 0.36, q[2]];
      quad4(out, 'masonry', down1, p, q, down2, c.ledge);
    }
  }
  abox(
    out,
    'masonry',
    [narrow.e, R - 0.2, narrow.n],
    [narrow.e + 0.12, R + 0.16, narrow.s],
    c.ledge,
  );
  abox(
    out,
    'masonry',
    [narrow.w - 0.14, R - 0.2, narrow.n],
    [narrow.w, R + 0.16, narrow.s],
    c.ledge,
  );
  abox(
    out,
    'masonry',
    [narrow.w, R - 0.2, narrow.n - 0.14],
    [narrow.e, R + 0.16, narrow.n],
    c.ledge,
  );
  abox(
    out,
    'masonry',
    [narrow.w, R - 0.2, narrow.s],
    [narrow.e, R + 0.16, narrow.s + 0.14],
    c.ledge,
  );
  const rects = [
    [
      [narrow.w - 0.12, G - 0.16, narrow.n - 0.1],
      [narrow.w, R, narrow.s + 0.1],
    ],
    [
      [narrow.e, G - 0.16, narrow.n - 0.1],
      [narrow.e + 0.12, R, narrow.s + 0.1],
    ],
    [
      [narrow.w, G - 0.16, narrow.n - 0.1],
      [narrow.e, R, narrow.n],
    ],
    [
      [narrow.w, G - 0.16, narrow.s],
      [narrow.e, R, narrow.s + 0.1],
    ],
  ];
  for (const [lo, hi] of rects) abox(out, 'masonry', lo, hi, c.shell, { bottom: false });
  abox(out, 'paving', [narrow.w, G - 0.4, narrow.n], [narrow.e, G, narrow.s], c.floor, {
    bottom: false,
  });
  stairs(out, 'west', R, detail);
  stairs(out, 'south', R, detail);
  if (detail < 2) return;
  for (let i = 0; i < 11; i++) {
    const z = narrow.n + 2.7 * (i + 1);
    abox(
      out,
      'paving',
      [narrow.w + 0.18, G + 0.001, z],
      [narrow.e - 0.12, G + 0.012, z + 0.032],
      c.stone,
      { bottom: false },
    );
  }
  if (detail === 3)
    for (let i = 0; i < 8; i++) {
      const x = narrow.w + 2.7 * (i + 1);
      abox(
        out,
        'paving',
        [x, G + 0.002, narrow.n + 0.1],
        [x + 0.032, G + 0.013, narrow.s - 0.1],
        c.stone,
        { bottom: false },
      );
    }
}
function spindle(out, detail) {
  const n = detail === 0 ? 6 : detail === 1 ? 10 : detail === 2 ? 16 : 24;
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n,
      b = (-2 * Math.PI * (i + 1)) / n;
    const x = Math.cos(a) * 0.329,
      z = Math.sin(a) * 0.329,
      X = Math.cos(b) * 0.329,
      Z = Math.sin(b) * 0.329;
    quad4(out, 'metal', [x, G, z], [X, G, Z], [X, 12.43, Z], [x, 12.43, z], c.shaft);
  }
  // Concrete portal supports flank the rectangular opening around the slender central metal spindle.
  const left = -2.56,
    right = 2.56,
    behind = 2.62,
    front = -1.37,
    leg = 1.02;
  abox(out, 'masonry', [front, G - 0.2, left], [behind, T - 0.72, left + leg], c.shell);
  abox(out, 'masonry', [front, G - 0.2, right - leg], [behind, T - 0.72, right], c.shell);
  abox(out, 'masonry', [front, T - 0.72, left], [behind, T, right], c.shell);
  abox(out, 'masonry', [-0.82, -2.67, -0.64], [1.31, -1.34, 0.64], c.shell);
  abox(out, 'masonry', [-2.21, G, -0.62], [0.71, G + 0.57, 0.62], c.shell);
  if (detail <= 1) return;
  for (const x of [-1.33, 2.61])
    for (const z of [-2.55, 2.55])
      abox(
        out,
        'masonry',
        [x - 0.018, G + 0.07, z - 0.24],
        [x + 0.017, G + 0.5, z + 0.24],
        c.stone,
      );
}
// Normalized metres in [horizontal along the vane, elevation]. The recognizable three fingers,
// swept little-finger scoop, round palm and hooked beak preserve the observed sheet outline.
const hand = [
  [-7.04, 18.81],
  [-6.6, 19.04],
  [-5.92, 18.91],
  [-4.88, 18.03],
  [-3.97, 17.49],
  [-3.12, 17.03],
  [-2.31, 16.99],
  [-1.69, 17.22],
  [-1.52, 18.32],
  [-1.41, 19.93],
  [-1.03, 20.09],
  [-0.62, 19.98],
  [-0.52, 19.09],
  [-0.36, 18.9],
  [-0.21, 19.4],
  [-0.12, 19.99],
  [0.3, 20.07],
  [0.67, 19.92],
  [0.74, 19.06],
  [0.98, 18.84],
  [1.13, 19.27],
  [1.33, 19.91],
  [1.8, 19.91],
  [2.06, 19.61],
  [2.17, 18.75],
  [2.27, 17.56],
  [2.4, 16.07],
  [2.61, 15.43],
  [3.24, 15.36],
  [3.97, 15.54],
  [4.59, 15.77],
  [5.32, 15.54],
  [6.17, 15.19],
  [6.84, 14.65],
  [7.07, 14.27],
  [6.87, 14.01],
  [6.44, 13.95],
  [5.73, 14.05],
  [4.93, 14.15],
  [4.2, 13.99],
  [3.51, 13.64],
  [2.83, 13.22],
  [1.94, 12.82],
  [1.04, 12.46],
  [0.38, 12.26],
  [-0.4, 12.07],
  [-1.18, 11.97],
  [-2.28, 12.02],
  [-3.46, 12.1],
  [-4.51, 12.43],
  [-5.44, 12.96],
  [-5.98, 13.68],
  [-6.33, 14.5],
  [-6.68, 15.6],
  [-6.89, 17.14],
];
const crease = [
  [-6.26, 15.83],
  [-5.15, 16.05],
  [-3.92, 16.27],
  [-2.64, 16.31],
  [-1.38, 16.18],
  [-0.2, 15.93],
  [0.91, 15.58],
  [2.28, 15.19],
];
const fold = [
  [-1.32, 16.25],
  [-1.24, 15.44],
  [-0.97, 15.09],
  [-0.54, 14.97],
  [-0.15, 15.1],
  [0.11, 15.5],
  [0.48, 15.33],
  [0.59, 14.96],
  [1.04, 14.64],
  [1.61, 14.68],
  [2.33, 15.1],
];
function dish(y, z, side) {
  const zf = (z + 1.53) / 8.55;
  const yf = (y - 14.05) / 4.75;
  const pad = Math.max(0, 1 - zf * zf) * Math.max(0, 1 - yf * yf);
  return side * (0.13 + 0.68 * pad * pad);
}
const sculpturePoint = ([z, y], side, offset = 0) => [dish(y, z, side) + side * offset, y, z];
function vane(out, detail) {
  const ring = detail === 0 ? hand.filter((_, i) => i % 2 === 0 || (i > 8 && i < 26)) : hand;
  const cells = earcut(ring.flat());
  const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  function panels(a, b, c0, depth) {
    if (depth === 0) {
      tri(
        out,
        'metal',
        sculpturePoint(a, -1),
        sculpturePoint(b, -1),
        sculpturePoint(c0, -1),
        c.metal,
      );
      tri(out, 'metal', sculpturePoint(c0, 1), sculpturePoint(b, 1), sculpturePoint(a, 1), c.metal);
      return;
    }
    const ab = midpoint(a, b),
      bc = midpoint(b, c0),
      ca = midpoint(c0, a);
    panels(a, ab, ca, depth - 1);
    panels(ab, b, bc, depth - 1);
    panels(ca, bc, c0, depth - 1);
    panels(ab, bc, ca, depth - 1);
  }
  for (let i = 0; i < cells.length; i += 3) {
    const [a, b, c0] = cells.slice(i, i + 3).map((j) => ring[j]);
    panels(a, b, c0, detail <= 1 ? detail : detail - 1);
  }
  const subdivisions = Math.pow(2, detail <= 1 ? detail : detail - 1);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    for (let j = 0; j < subdivisions; j++) {
      const A = a.map((x, k) => interpolate(x, b[k], j / subdivisions));
      const B = a.map((x, k) => interpolate(x, b[k], (j + 1) / subdivisions));
      quad4(
        out,
        'metal',
        sculpturePoint(A, -1),
        sculpturePoint(B, -1),
        sculpturePoint(B, 1),
        sculpturePoint(A, 1),
        c.edge,
      );
    }
  }
  if (detail === 0) return;
  const cuts = [
    crease,
    fold,
    [
      [4.16, 15.6],
      [4.66, 15.19],
      [5.03, 14.96],
      [5.26, 14.99],
      [4.95, 15.48],
    ],
  ];
  if (detail >= 2)
    for (const [z, y] of [
      [-1.2, 18.4],
      [0.95, 18.04],
      [-0.34, 17.56],
      [-1.19, 16.84],
      [1.3, 16.58],
    ])
      cuts.push([
        [z - 0.3, y],
        [z + 0.28, y - 0.085],
      ]);
  for (const path of cuts)
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path.slice(i - 1, i + 1).sort((a, b) => a[0] - b[0]);
      const p = sculpturePoint(a, -1, 0.098),
        q = sculpturePoint(b, -1, 0.098);
      tri(out, 'metal', p, [p[0], p[1] - 0.083, p[2]], q, c.seam);
      tri(out, 'metal', [p[0], p[1] - 0.083, p[2]], [q[0], q[1] - 0.083, q[2]], q, c.seam);
    }
}
function build(out, detail) {
  const mesh = rotate(out);
  apron(mesh, detail);
  spindle(mesh, detail);
  vane(mesh, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { grade: -7 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { grade: -7 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { grade: -7 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { grade: -7 });
export const buildMaster = buildCloseup;
