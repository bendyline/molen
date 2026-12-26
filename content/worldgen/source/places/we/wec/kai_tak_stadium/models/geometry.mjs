/**
 * Iridescent Kai Tak bowl and an 87 by 141 meter opening between its retracted roof leaves. The widest
 * line of the shell is the outline in OpenStreetMap, way 609099609: 226 m from west to east and 282 m
 * from north to south. +Z is south.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.21 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  panels: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'lilac metal panels',
    roughness: 0.53,
    metallic: 0.17,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'window glass',
    roughness: 0.29,
    metallic: 0.14,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#526b76',
    name: 'stadium seating bands',
    roughness: 0.78,
    metallic: 0,
  },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#608350',
    name: 'field grass',
    roughness: 0.93,
    metallic: 0,
  },
};
const paving = [0.54, 0.53, 0.49];
const steel = [0.65, 0.66, 0.64];
const seatColors = [
  [0.26, 0.38, 0.42],
  [0.29, 0.42, 0.5],
  [0.31, 0.43, 0.47],
  [0.4, 0.36, 0.45],
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function triangle(out, slot, q, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    q,
    normalFor(...q),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
function sgnpow(value, p) {
  return Math.sign(value) * Math.pow(Math.abs(value), p);
}
function point(a, y, rx, rz, p = 0.77) {
  return [rx * sgnpow(Math.cos(a), p), y, rz * sgnpow(Math.sin(a), p)];
}
function plaza(out, detail) {
  const n = detail === 'skyline' ? 16 : 36;
  // The plaza follows the outline of the bowl.
  const plazaRing = (y, rx, rz) =>
    radialRing(y, rx, rz, n).map(([x, , z]) => {
      const a = Math.atan2(z / rz, x / rx);
      return point(a, y, rx, rz, 0.77);
    });
  loft(
    out,
    'foundation',
    [plazaRing(-5, 119, 148), plazaRing(1.08, 119, 148), plazaRing(4.55, 113, 141)],
    paving,
  );
  for (let i = 0; i < 7; i++)
    box(
      out,
      'foundation',
      [-37, -5, 128 + i * 3.25],
      [36.8, 4.56 - i * 0.51, 132 + i * 3.25],
      paving,
    );
}
/** Half axes of the shell by height, from its lower edge above the entrances to the roof rim. */
const SHELL = [
  [12.6, 106, 133.6],
  [18, 109.4, 137.4],
  [25, 112, 140],
  [32, 113, 141],
  [39, 112.2, 140],
  [46, 110.3, 138],
  [52, 107, 134.8],
  [58, 101, 129],
];
function shellAt(t) {
  const k = Math.min(SHELL.length - 1.000001, Math.max(0, t * (SHELL.length - 1)));
  const i = Math.floor(k);
  return SHELL[i].map((v, j) => v + (SHELL[i + 1][j] - v) * (k - i));
}
/** Angles that divide the outline into `n` equal parts, from the south point eastward. */
function evenAngles(n) {
  const m = 7200;
  const at = (i) => Math.PI / 2 - (2 * Math.PI * i) / m;
  const sum = [0];
  let last = point(at(0), 0, 113, 141);
  for (let i = 1; i <= m; i++) {
    const next = point(at(i), 0, 113, 141);
    sum.push(sum[i - 1] + Math.hypot(next[0] - last[0], next[2] - last[2]));
    last = next;
  }
  let k = 0;
  return Array.from({ length: n }, (_, i) => {
    const s = (sum[m] * i) / n;
    while (sum[k + 1] < s) k++;
    return at(k + (s - sum[k]) / (sum[k + 1] - sum[k]));
  });
}
/**
 * How far a point lies inside a window of the shell (negative outside): the great glass front of the
 * south stand and the long lens in the west. The east side repeats the lens.
 */
function inWindow([x, y, z], detail) {
  if (z > 90) {
    const top = 50 - Math.max(0, Math.abs(x) - 22) * 0.65;
    return Math.min(31 - Math.abs(x), top - y);
  }
  if (Math.abs(x) < 90 || detail === 'skyline') return -99;
  const half = 6.4 - Math.max(0, Math.abs(z) - 17) * 0.17;
  return Math.min(33 - Math.abs(z), half - Math.abs(y - 25));
}
const low = rgb('8c9bd2'),
  mid = rgb('aa9dd3'),
  high = rgb('c0b9d8'),
  pierced = rgb('6d6590');
/** Violet-blue near the ground, lilac in the middle, silver at the rim, a little uneven. */
function tint(p, seed, share) {
  const t = (p[1] - 12) / 46 + 0.1 * Math.sin(Math.atan2(p[2], p[0]) * 3 + 1);
  const [a, b, u] = t < 0.45 ? [low, mid, t / 0.45] : [mid, high, (t - 0.45) / 0.55];
  const k = Math.min(1, Math.max(0, u));
  const f = share * (0.95 + 0.1 * (((seed * 2654435761) % 4096) / 4096));
  return a.map((v, i) => (v + (b[i] - v) * k) * f);
}
/** The entrances under the shell: dark glass and concrete, and the violet ceiling in front of them. */
function base(out, detail) {
  const n = { master: 96, district: 48, skyline: 24 }[detail];
  const angles = evenAngles(n);
  for (let i = 0; i < n; i++) {
    const [a, b] = [angles[i], angles[(i + 1) % n]];
    const [p, q] = [a, b].map((v) => point(v, 0, 100, 127));
    const middle = [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
    const glass = Math.abs(middle[0]) < 48 || Math.abs(middle[2]) < 52;
    const wall = (slot, y0, y1, color) =>
      face(out, slot, [[p[0], y0, p[2]], [q[0], y0, q[2]], [q[0], y1, q[2]], [p[0], y1, p[2]]], color);
    wall(glass ? 'glazing' : 'wall', 4.5, 12.7, glass ? rgb('3d4a55') : rgb('85807b'));
    const [r, s] = [a, b].map((v) => point(v, 12.6, 106, 133.6));
    face(out, 'panels', [[p[0], 12.6, p[2]], [q[0], 12.6, q[2]], s, r], rgb('55446f'));
    if (detail === 'master' && glass) {
      const w = 0.09 / Math.hypot(q[0] - p[0], q[2] - p[2]);
      const on = (t, y) => [p[0] + (q[0] - p[0]) * t + middle[0] * 0.0012, y, p[2] + (q[2] - p[2]) * t + middle[2] * 0.0012];
      for (const t of [0, 1 / 3, 2 / 3]) face(out, 'trim', [on(t, 4.5), on(t + 2 * w, 4.5), on(t + 2 * w, 12.6), on(t, 12.6)], rgb('6f7378'));
      face(out, 'trim', [on(0, 8.4), on(1, 8.4), on(1, 8.6), on(0, 8.6)], rgb('6f7378'));
    }
  }
}
/** Triangular metal panels with open joints over a dark skin; the windows leave a ragged edge. */
function cladding(out, detail) {
  const [n, rows] = { master: [180, 12], district: [66, 7], skyline: [36, 4] }[detail];
  const angles = evenAngles(2 * n);
  const at = (i, j, inset = 0) => {
    const [y, rx, rz] = shellAt(j / rows);
    return point(angles[(i + 4 * n) % (2 * n)], y, rx - inset, rz - inset);
  };
  const share = detail === 'master' ? 1 : 0.92;
  const glassCells = new Set();
  for (let j = 0; j < rows; j++) {
    const shift = j % 2;
    for (let i = 0; i < n; i++) {
      const c = 2 * i + shift;
      for (const up of [true, false]) {
        const q = up
          ? [at(c, j), at(c + 2, j), at(c + 1, j + 1)]
          : [at(c + 2, j), at(c + 3, j + 1), at(c + 1, j + 1)];
        const m = [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k]) / 3);
        const seed = j * 977 + i * 2 + (up ? 0 : 1);
        const inside = inWindow(m, detail);
        if (inside > 0 && detail !== 'master') {
          triangle(out, 'glazing', q, rgb('7393a0'));
          continue;
        }
        if (inside > 0) {
          for (const k of up ? [c, c + 1] : [c + 1, c + 2]) glassCells.add(`${(k + 2 * n) % (2 * n)}/${j}`);
          continue;
        }
        const open = detail === 'master' && inside > -7 && (seed * 7919) % 100 < 34 + 5 * inside;
        const color = open ? pierced : tint(m, seed, share);
        if (detail !== 'master') {
          triangle(out, 'panels', q, color);
          continue;
        }
        triangle(out, 'panels', q.map((p) => p.map((v, k) => v + (m[k] - v) * 0.055)), color);
      }
    }
  }
  // The skin behind the joints, and the glass where panels are left out.
  if (detail !== 'master') return;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < 2 * n; i++) {
      const glass = glassCells.has(`${i}/${j}`);
      if (!glass && i % 2) continue;
      const wide = glass ? 1 : 2;
      if (!glass) {
        // Whole skin cells only where no half of them is glass.
        const other = glassCells.has(`${i + 1}/${j}`);
        const end = other ? i + 1 : i + wide;
        face(out, 'glazing', [at(i, j, 0.3), at(end, j, 0.3), at(end, j + 1, 0.3), at(i, j + 1, 0.3)], rgb('4a4660'));
        continue;
      }
      face(out, 'glazing', [at(i, j, 0.5), at(i + 1, j, 0.5), at(i + 1, j + 1, 0.5), at(i, j + 1, 0.5)], rgb(j % 2 ? '6f8f9c' : '7a99a4'));
      const mix = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t);
      const [p, q, r, s] = [at(i, j, 0.38), at(i + 1, j, 0.38), at(i + 1, j + 1, 0.38), at(i, j + 1, 0.38)];
      face(out, 'trim', [p, mix(p, q, 0.09), mix(s, r, 0.09), s], rgb('7b8790'));
      face(out, 'trim', [p, q, mix(q, r, 0.06), mix(p, s, 0.06)], rgb('7b8790'));
    }
  // A half cell left between glass and skin when the glass starts on an odd column.
  for (let j = 0; j < rows; j++)
    for (let i = 1; i < 2 * n; i += 2)
      if (!glassCells.has(`${i}/${j}`) && glassCells.has(`${i - 1}/${j}`))
        face(out, 'glazing', [at(i, j, 0.3), at(i + 1, j, 0.3), at(i + 1, j + 1, 0.3), at(i, j + 1, 0.3)], rgb('4a4660'));
}
/** The west and east windows of the skyline level, drawn on the shell. */
function lenses(out) {
  for (const s of [-1, 1]) {
    const spots = [-33, -17, 0, 17, 33].map((z) => [s * (113.4 - (z * z) / 700), z, Math.abs(z) > 20 ? 3.6 : 6.4]);
    for (let i = 1; i < spots.length; i++) {
      const q = [spots[i - 1], spots[i]].flatMap(([x, z, h], k) => {
        const pair = [
          [x, 25 - h, z],
          [x, 25 + h, z],
        ];
        return k ? pair.reverse() : pair;
      });
      face(out, 'glazing', s < 0 ? [q[0], q[3], q[2], q[1]] : q, rgb('7a99a4'));
    }
  }
}
/** The dark inside of the shell above the seats. */
function inside(out, detail) {
  const n = { master: 60, district: 36, skyline: 18 }[detail];
  const rings = [
    [34.8, 99.6, 126.2],
    [58.2, 98.5, 126],
  ].map(([y, rx, rz]) => Array.from({ length: n }, (_, i) => point((-2 * Math.PI * i) / n, y, rx, rz, 0.74)));
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    face(out, 'seats', [rings[0][k], rings[0][i], rings[1][i], rings[1][k]], rgb('5b5b66'));
  }
}
function seats(out, detail) {
  const n = detail === 'master' ? 70 : detail === 'district' ? 34 : 16;
  const rows = detail === 'master' ? 13 : detail === 'district' ? 6 : 1;
  for (let j = 0; j < rows; j++) {
    const u = j / rows,
      v = (j + 1) / rows;
    const p = (a, t) =>
      point(a, 4.72 + 30.3 * t, 38.5 + 61.2 * t, 57.5 + 68.9 * t, 0.47 + 0.25 * t);
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n,
        b = (-2 * Math.PI * (i + 1)) / n;
      face(
        out,
        'seats',
        [p(a, u), p(a, v), p(b, v), p(b, u)],
        i % 11 === 0 ? paving : seatColors[(i + 2 * j) % seatColors.length],
      );
    }
  }
  const count = detail === 'skyline' ? 5 : 11;
  for (let i = 0; i < count; i++) {
    const z = -57.8 + (115.6 * i) / count;
    box(
      out,
      'grass',
      [-39.2, 4.54, z],
      [39.2, 4.71, z + 115.6 / count],
      i % 2 ? [0.29, 0.43, 0.24] : [0.32, 0.46, 0.24],
    );
  }
  for (const x of [-34, 33.77])
    box(out, 'trim', [x, 4.69, -52.5], [x + 0.23, 4.74, 52.5], [0.7, 0.69, 0.6]);
  for (const z of [-52.5, -0.12, 52.27])
    box(out, 'trim', [-34, 4.69, z], [34, 4.74, z + 0.23], [0.7, 0.69, 0.6]);
}
function roofRing(out, detail) {
  const side = detail === 'master' ? 20 : detail === 'district' ? 14 : 9;
  const corners = [
    [-43.5, -70.5],
    [-43.5, 70.5],
    [43.5, 70.5],
    [43.5, -70.5],
  ];
  const ring = corners.flatMap(([x, z], i) => {
    const [u, v] = corners[(i + 1) % corners.length];
    return Array.from({ length: side }, (_, j) => [
      x + ((u - x) * j) / side,
      z + ((v - z) * j) / side,
    ]);
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const p = (k, t) => {
      const [x, z] = ring[k];
      const h = Math.atan2(z, x);
      const p = point(h, 57.9, 101.9, 129.9);
      return [x + (p[0] - x) * t, 61.6 - 3.7 * t, z + (p[2] - z) * t];
    };
    face(out, 'roof', [p(i, 0), p(i, 1), p(j, 1), p(j, 0)], [0.53, 0.56, 0.54]);
  }
  for (const sign of [-1, 1]) {
    const a = sign < 0 ? -91.5 : 43.8,
      b = sign < 0 ? -43.8 : 91.5;
    const cells = detail === 'master' ? 20 : detail === 'district' ? 10 : 4;
    for (let i = 0; i < cells; i++) {
      const z = -70.48 + (140.96 * i) / cells;
      const end = -70.48 + (140.96 * (i + 1)) / cells;
      box(
        out,
        'roof',
        [a, 61.6, z],
        [b, 64.8, end],
        i % 2 ? [0.63, 0.64, 0.62] : [0.59, 0.61, 0.6],
      );
      if (detail !== 'skyline') box(out, 'trim', [a, 64.77, z + 0.16], [b, 65, z + 0.26], steel);
    }
  }
  for (const z of [-71.2, 71.2])
    box(out, 'trim', [-91, 61.2, z - 0.15], [91, 64.98, z + 0.15], steel);
}
function build(out, detail) {
  plaza(out, detail);
  base(out, detail);
  cladding(out, detail);
  if (detail === 'skyline') lenses(out);
  inside(out, detail);
  seats(out, detail);
  roofRing(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
