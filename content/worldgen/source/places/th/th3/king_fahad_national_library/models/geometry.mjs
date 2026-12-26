/** King Fahad National Library: a glazed square block behind a net of four-cornered fabric sails. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  cloth: { slot: 'roof', graph: 'metal_painted', roughness: 0.92, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Grey-green glazing behind the sails',
    roughness: 0.3,
    metallic: 0.12,
  },
};
const cloth = ['efe8d8', 'e9e1cf', 'f1ebdd', 'e4dcc9'].map(rgb);
const lining = rgb('c3b69f');
const netMean = rgb('e8e0cf');
const steel = rgb('a3a5a2');
const slab = rgb('b9b6ac');
const paving = rgb('b7ada0');
const roof = rgb('cdc8ba');
const coping = rgb('ddd5c1');
const glass = rgb('4a5653');
const pane = rgb('55625f');
const shed = rgb('8fa0a8');
const domeGlass = [rgb('7f9896'), rgb('8ca4a1')];

// Mapped outline (way 53447619): 146.2 m along the avenue (x), 138.4 m towards the park (z).
const X = 73.1;
const Z = 69.2;
const DEPTH = 3; // net to glazing
const NET = 5.5; // lowest cable nodes
const HALF = 20.5 / 8; // half a sail height; the net is four sails high
const TOP = NET + 20.5;

const add = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function four(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function rod(out, slot, a, b, w, tint, cap = false) {
  const axis = b.map((v, i) => v - a[i]);
  const len = Math.hypot(...axis);
  const u = Math.abs(axis[1]) / len > 0.95 ? [1, 0, 0] : [-axis[2], 0, axis[0]];
  const n = Math.hypot(...u);
  const s = u.map((v) => (v / n) * (w / 2));
  const t = [
    axis[1] * s[2] - axis[2] * s[1],
    axis[2] * s[0] - axis[0] * s[2],
    axis[0] * s[1] - axis[1] * s[0],
  ].map((v) => v / len);
  const ring = (p) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([i, j]) => p.map((v, k) => v + s[k] * i + t[k] * j));
  const lower = ring(a);
  const upper = ring(b);
  const flip =
    normalFor(lower[0], lower[1], upper[1]).reduce(
      (sum, v, k) => sum + v * (lower[0][k] + lower[1][k] - 2 * a[k]),
      0,
    ) < 0;
  loft(out, slot, flip ? [upper, lower] : [lower, upper], tint, { cap });
}

/** The four façades. at(i, y, back) is a point on the net: i in half modules from the left corner. */
const sides = [
  { n: 30, at: (s, y, d) => [-X + s * 2 * X, y, Z - d], inset: X },
  { n: 28, at: (s, y, d) => [X - d, y, Z - s * 2 * Z], inset: Z },
  { n: 30, at: (s, y, d) => [X - s * 2 * X, y, -Z + d], inset: X },
  { n: 28, at: (s, y, d) => [-X + d, y, -Z + s * 2 * Z], inset: Z },
].map((side) => ({
  ...side,
  // Points set back at a corner stay on the corner's diagonal.
  point(i, y, d) {
    const m = d / (2 * side.inset);
    return side.at(Math.min(1 - m, Math.max(m, i / (2 * side.n))), y, d);
  },
}));

/** A sail stretched over left, bottom, right (outer nodes) and top (inner node), with sagging edges. */
function sail(out, corners, detail, tint) {
  const [l, b, r, t] = corners;
  const c = [0, 1, 2].map((k) => (l[k] + b[k] + r[k] + t[k]) / 4);
  const edge = (p, q, s, sag) => {
    const mid = add(p, q, 0.5);
    return add(p, q, s).map((v, k) => v + 4 * s * (1 - s) * sag * (c[k] - mid[k]));
  };
  if (detail === 2) {
    const m = [
      edge(l, b, 0.5, 0.36),
      edge(b, r, 0.5, 0.36),
      edge(r, t, 0.5, 0.28),
      edge(t, l, 0.5, 0.28),
    ];
    const faces = [
      [l, m[0], m[3]],
      [m[0], b, m[1]],
      [m[1], r, m[2]],
      [m[2], t, m[3]],
      [m[0], m[1], m[2]],
      [m[0], m[2], m[3]],
    ];
    for (const [p, q, s] of faces) {
      tri(out, 'cloth', p, q, s, tint);
      tri(out, 'cloth', p, s, q, lining);
    }
    return;
  }
  const N = 3;
  const grid = [];
  for (let u = 0; u <= N; u++)
    for (let v = 0; v <= N; v++) {
      const s = u / N;
      const w = v / N;
      const e0 = edge(l, b, s, 0.36);
      const e1 = edge(t, r, s, 0.28);
      const f0 = edge(l, t, w, 0.28);
      const f1 = edge(b, r, w, 0.36);
      grid.push(
        [0, 1, 2].map(
          (k) =>
            (1 - w) * e0[k] +
            w * e1[k] +
            (1 - s) * f0[k] +
            s * f1[k] -
            ((1 - s) * (1 - w) * l[k] + s * (1 - w) * b[k] + (1 - s) * w * t[k] + s * w * r[k]),
        ),
      );
    }
  const g = (u, v) => grid[u * (N + 1) + v];
  for (let u = 0; u < N; u++)
    for (let v = 0; v < N; v++) {
      four(out, 'cloth', g(u, v), g(u + 1, v), g(u + 1, v + 1), g(u, v + 1), tint);
      four(out, 'cloth', g(u, v), g(u, v + 1), g(u + 1, v + 1), g(u + 1, v), lining);
    }
}

function net(out, detail) {
  for (const { n, point } of sides) {
    const node = (i, j, d = 0) => point(i, NET + j * HALF, d);
    for (let j = 0; j <= 8; j++)
      for (let i = 0; i <= 2 * n; i++) {
        if ((i + j) % 2 === 0) {
          // A strut carries each node out from the block; the lowest ones are the stout brackets.
          if (detail === 3 || j === 0)
            rod(out, 'trim', node(i, j, DEPTH), node(i, j), j ? 0.16 : 0.3, steel, j === 0);
          continue;
        }
        const tint = cloth[(i * 3 + j * 5) % 4];
        const left = node(Math.max(0, i - 1), j);
        const right = node(Math.min(2 * n, i + 1), j);
        const bottom = j
          ? node(i, j - 1)
          : add(left, right, 0.5).map((v, k) => (k === 1 ? v + 0.35 : v));
        const top = j === 8 ? point(i, TOP + 0.1, DEPTH) : node(i, j + 1, DEPTH - 0.4);
        if (i === 0 || i === 2 * n) {
          // Half a sail meets its other half round the corner.
          const bow = node(i, j, 0.55);
          const set = i ? [left, bottom, bow] : [bow, bottom, right];
          const upper = i ? [left, bow, top] : [bow, right, top];
          for (const [p, q, s] of [set, upper]) {
            tri(out, 'cloth', p, q, s, tint);
            tri(out, 'cloth', p, s, q, lining);
          }
        } else sail(out, [left, bottom, right, top], detail, tint);
      }
  }
}

/** Far levels: the net as a pale wall whose openings are dark lozenges on the same grid. */
function flatNet(out, step) {
  box(out, 'cloth', [-X, NET - 0.2, -Z], [X, TOP, Z], netMean);
  for (const { n, point } of sides)
    for (let j = step; j <= 8; j += step)
      for (let i = 0; i <= 2 * n; i += step) {
        if ((i / step + j / step) % 2) continue;
        const y = NET + (j - 0.52 * step) * HALF;
        const a = 0.62 * step;
        const lo = Math.max(0, i - a);
        const hi = Math.min(2 * n, i + a);
        const h = 0.56 * HALF * step;
        const p = (s, v) => point(s, v, -0.06);
        if (lo < hi) four(out, 'glass', p(lo, y), p(i, y - h), p(hi, y), p(i, y + h), pane);
      }
}

function block(out, detail) {
  const near = detail >= 2;
  box(out, 'wall', [-X, -4.6, -Z], [X, 0.12, Z], paving);
  // Recessed ground floor, columns under the edge, and the block above.
  box(out, 'glass', [-X + 6.6, 0.1, -Z + 6.6], [X - 6.6, 4.5, Z - 6.6], glass);
  box(
    out,
    'trim',
    [-X + DEPTH - 0.1, 4.3, -Z + DEPTH - 0.1],
    [X - DEPTH + 0.1, 5.35, Z - DEPTH + 0.1],
    steel,
  );
  if (near) {
    box(out, 'glass', [-X + DEPTH, 5.3, -Z + DEPTH], [X - DEPTH, TOP - 0.3, Z - DEPTH], pane);
    for (const y of [9.6, 14.7, 19.8])
      box(
        out,
        'trim',
        [-X + DEPTH - 0.08, y, -Z + DEPTH - 0.08],
        [X - DEPTH + 0.08, y + 0.55, Z - DEPTH + 0.08],
        slab,
      );
  }
  // The skyline level keeps only the dark recess under the net.
  for (const { n, point } of detail ? sides : []) {
    const bays = Math.round((n * 4.9) / (near ? 7.7 : 15.4));
    for (let k = 0; k <= bays; k++) {
      const s = 2 * n * (0.026 + (0.948 * k) / bays);
      const foot = point(s, 0.1, DEPTH + 0.55);
      if (k < bays) rod(out, 'trim', foot, [foot[0], 4.4, foot[2]], near ? 0.72 : 1.1, steel);
    }
    if (detail === 3)
      for (let k = 1; k < n * 2; k++) {
        const foot = point(k, 5.3, DEPTH - 0.06);
        rod(out, 'trim', foot, [foot[0], TOP - 0.4, foot[2]], 0.09, steel);
      }
  }
}

function roofscape(out, detail) {
  const near = detail >= 2;
  const e = near ? DEPTH - 0.12 : 0.08;
  box(out, 'wall', [-X + e, TOP - 0.35, -Z + e], [X - e, TOP + (near ? 0.1 : 0.05), Z - e], roof);
  for (const { n, point } of sides) {
    const p = (s, y, d) => point(s * 2 * n, y, d);
    const y0 = TOP + 0.08;
    const y1 = TOP + 0.75;
    four(out, 'cloth', p(0, y0, DEPTH), p(1, y0, DEPTH), p(1, y1, DEPTH), p(0, y1, DEPTH), coping);
    four(
      out,
      'cloth',
      p(0, y1, DEPTH),
      p(1, y1, DEPTH),
      p(1, y1, DEPTH + 0.6),
      p(0, y1, DEPTH + 0.6),
      coping,
    );
    four(
      out,
      'cloth',
      p(1, y0, DEPTH + 0.6),
      p(0, y0, DEPTH + 0.6),
      p(0, y1, DEPTH + 0.6),
      p(1, y1, DEPTH + 0.6),
      coping,
    );
    // Trestles tie the net back every second module.
    if (near)
      for (let k = 2; k < 2 * n; k += 4) {
        const head = point(k, TOP + 2.6, DEPTH + 1);
        rod(out, 'trim', point(k, TOP, DEPTH + 1), head, 0.2, steel);
        if (detail === 3)
          for (const i of [k - 2, k + 2]) rod(out, 'trim', head, point(i, TOP, 0.1), 0.08, steel);
      }
    // Roof lights stand in a row 18 m inside each edge.
    const count = Math.floor((n - 8) / 2) - 1;
    for (let k = 0; k <= count; k++) {
      if (!near && k % 2) continue;
      const mid = n + (k - count / 2) * 4;
      const w = near ? 1.5 : 3;
      const [a, b] = [point(mid - w, TOP, 17.8), point(mid + w, TOP, 20.2)];
      box(
        out,
        'glass',
        [Math.min(a[0], b[0]), TOP, Math.min(a[2], b[2])],
        [Math.max(a[0], b[0]), TOP + 3.1, Math.max(a[2], b[2])],
        shed,
      );
    }
  }
  // The dome of the first library, seen over the roof edge.
  const seg = [12, 16, 24, 32][detail];
  const rings = [1, 2, 3, 4][detail];
  const R = 24.3;
  const base = 9.2;
  const ring = (k) => {
    const h = base * Math.sin(((k / (rings + 1)) * Math.PI) / 2);
    const r = Math.sqrt(R * R - (R - base + h) ** 2);
    return Array.from({ length: seg }, (_, i) => {
      const a = (-i / seg) * Math.PI * 2;
      return [r * Math.cos(a), TOP + h, r * Math.sin(a)];
    });
  };
  for (let k = 0; k < rings; k++) {
    const [p, q] = [ring(k), ring(k + 1)];
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      four(out, 'glass', p[i], p[j], q[j], q[i], domeGlass[(i + k) % 2]);
    }
  }
  const last = ring(rings);
  for (let i = 0; i < seg; i++)
    tri(out, 'glass', last[i], last[(i + 1) % seg], [0, TOP + base, 0], domeGlass[i % 2]);
}

function library(out, detail) {
  block(out, detail);
  if (detail >= 2) net(out, detail);
  else flatNet(out, detail ? 1 : 2);
  roofscape(out, detail);
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
