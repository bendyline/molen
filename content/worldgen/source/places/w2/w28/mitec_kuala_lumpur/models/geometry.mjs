/** MITEC: one long silver shell that curls to the ground at both ends, over two lower shells and a dark glass front. */
import {
  beam,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  shell: {
    slot: 'roof',
    localRef: 'palette:#fefefe',
    name: 'Silver shell panels',
    roughness: 0.48,
    metallic: 0.2,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark curtain glazing',
    roughness: 0.22,
    metallic: 0.15,
  },
};
const silver = [rgb('c3c8c9'), rgb('b9bfc1'), rgb('cbcfcf')],
  seam = rgb('5c6366'),
  soffit = rgb('8d9293'),
  fascia = rgb('dcdfdd'),
  band = rgb('a59c8c'),
  mullion = rgb('6f7a80'),
  concrete = rgb('a8aaa4'),
  paving = rgb('8f918c'),
  pale = rgb('c9c6bd'),
  blue = rgb('2f78b8'),
  glassTints = [rgb('3b4a57'), rgb('435463'), rgb('34424e'), rgb('4b5e6d')],
  recess = rgb('2c353c');

// ---- Plan (metres; +X toward the park in the north-east, +Z toward the courthouse in the south-east) ----
// Edges of the three roofs on the map: OSM ways 498363051, 596763541 and 596763543.
const table = (rows) => (z) => {
  if (z <= rows[0][0]) return rows[0][1];
  const k = rows.findIndex((r) => r[0] > z);
  if (k < 0) return rows.at(-1)[1];
  const [a, b] = [rows[k - 1], rows[k]];
  return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
};
const parkEdge = table([
  [-141, 49.8],
  [-123, 58.0],
  [-106, 63.55],
  [-84, 69.29],
  [-62, 73.82],
  [-40, 76.84],
  [-19, 78.66],
  [0, 79.63],
  [24, 79.68],
  [48, 78.76],
  [72, 76.29],
  [93, 72.54],
  [111, 68.56],
  [127, 63.95],
  [142, 58.18],
]);
const yardEdge = table([
  [-137, -40.5],
  [-123, -46.1],
  [-106, -48.81],
  [-84, -51.78],
  [-62, -54.42],
  [-40, -56.51],
  [-19, -57.68],
  [0, -58.73],
  [48, -59.39],
  [93, -58.74],
  [111, -58.32],
  [137, -55.9],
]);
// Each shell: stations along the length [z, y, left edge x, right edge x], from the north-west foot over the crest
// to the south-east foot. Plan from the map; heights measured in open photographs.
const main = [
  [-133, 0.6, -21, 17],
  [-139, 9, -22, 19],
  [-142.6, 20, -25, 24],
  [-141.5, 30, -29, 30],
  [-134, 40, -33.5, 34.5],
  [-118, 47.5, -38, 39.5],
  [-90, 52.6, -42.5, 47],
  [-50, 55.4, -46.5, 52.4],
  [0, 56, -47.4, 53.1],
  [50, 55.4, -46.8, 50.2],
  [90, 53.2, -44, 43.5],
  [116, 49.6, -41, 38],
  [133, 43, -36.5, 34],
  [141.2, 33.5, -31, 30.5],
  [142.8, 23, -27, 27],
  [140.5, 12.5, -23.5, 24],
  [135.5, 4.4, -21, 22],
];
const parkShell = [
  [-138, 36, 30, 50.4],
  [-122, 38.6, 34, 58.4],
  [-90, 41.4, 41, 67.9],
  [-50, 43.2, 46.4, 75.6],
  [0, 43.8, 47.1, 79.6],
  [50, 43.6, 44.2, 78.6],
  [90, 42.4, 37.5, 73.2],
  [116, 39.8, 32, 67.4],
  [133, 34, 29, 61.8],
  [143.4, 23.5, 29, 57],
  [145.8, 13, 31, 54],
  [142, 0.5, 33, 50],
];
const yardShell = [
  [-131.5, 0.5, -42, -27],
  [-136.5, 10, -43, -26],
  [-138, 20, -43.6, -26],
  [-133, 30.5, -44.8, -27],
  [-118, 37.4, -47, -32],
  [-90, 41, -51, -36.5],
  [-40, 43, -56.5, -40.5],
  [0, 43.4, -58.7, -41.4],
  [50, 43, -59.4, -40.8],
  [92, 41.4, -58.8, -38],
  [118, 38, -58, -35],
  [131, 31, -56.8, -31],
  [136.5, 20, -55.5, -29.5],
  [135, 9, -54.4, -29.5],
  [131, 0.5, -53.4, -30],
];
const FOOT = -4.6; // walls go this deep, below the street on the park side
const lerp = (a, b, f) => a + (b - a) * f;
/** A shell as a surface over (s, t): s from foot to foot, t from the left edge (-1) to the right edge (1). */
function surface(rows, bend, tilt, arch) {
  const at = [0];
  for (let i = 1; i < rows.length; i++)
    at.push(at[i - 1] + Math.hypot(rows[i][0] - rows[i - 1][0], rows[i][1] - rows[i - 1][1]));
  const total = at.at(-1);
  const read = (s) => {
    const d = Math.min(1, Math.max(0, s)) * total,
      i = Math.min(rows.length - 2, Math.max(0, at.findIndex((v) => v > d) - 1 + (d >= total ? rows.length : 0))),
      h = at[i + 1] - at[i],
      f = (d - at[i]) / h;
    return rows[i].map((_, k) => {
      const m = (j) =>
        j === 0
          ? (rows[1][k] - rows[0][k]) / (at[1] - at[0])
          : j === rows.length - 1
            ? (rows[j][k] - rows[j - 1][k]) / (at[j] - at[j - 1])
            : (rows[j + 1][k] - rows[j - 1][k]) / (at[j + 1] - at[j - 1]);
      return (
        rows[i][k] * (1 + 2 * f) * (1 - f) ** 2 +
        m(i) * h * f * (1 - f) ** 2 +
        rows[i + 1][k] * f * f * (3 - 2 * f) +
        m(i + 1) * h * f * f * (f - 1)
      );
    });
  };
  const point = (s, t, depth = 0) => {
    const [z, y, x0, x1] = read(s),
      a = read(s - 0.004),
      b = read(s + 0.004);
    const dz = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dz, dy);
    // Inward normal of the profile: down on the roof, toward the building at the ends.
    const ny = -dz / l,
      nz = dy / l,
      f = bend * t * t + tilt * ((t + 1) / 2) * Math.max(0, -ny) + depth,
      fall = arch * t * t * Math.max(0, (s - 0.94) / 0.06);
    return [lerp(x0, x1, (t + 1) / 2), Math.max(0.2, y + ny * f - fall), z + nz * f];
  };
  return { point, total };
}
const shells = {
  main: surface(main, 6.5, 0, 8.6),
  park: surface(parkShell, 0.6, 6.4, 0),
  yard: surface(yardShell, 0.8, -2.4, 0),
};

// ---- Drawing helpers ----
function face(out, role, a, b, c, toward, color) {
  const n = cross(
      b.map((v, i) => v - a[i]),
      c.map((v, i) => v - a[i]),
    ),
    l = Math.hypot(...n);
  if (l < 1e-3) return;
  const flip = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0,
    p = flip ? [a, c, b] : [a, b, c];
  const steep = Math.abs(n[1]) < l * 0.65;
  out.addTriangle(
    role,
    'palette:#ffffff',
    p,
    normalFor(...p),
    p.map(([x, y, z]) =>
      steep ? [(Math.abs(n[0]) > Math.abs(n[2]) ? z : x) * 0.1, y * 0.14] : [x * 0.09, z * 0.09],
    ),
    color,
  );
}
function quad(out, role, a, b, c, d, toward, color) {
  face(out, role, a, b, c, toward, color);
  face(out, role, a, c, d, toward, color);
}
const minus = (a, b) => a.map((v, i) => v - b[i]);

/** Silver panels on a diamond lattice with dark seams, a soffit and a closed rim. */
function drawShell(out, { point, total }, across, rowLength, tier) {
  const THICK = 1.5,
    rows = 2 * Math.round(total / rowLength),
    ds = 1 / rows,
    dt = 2 / across;
  // From far away a plain grid, closer at the curling ends, keeps the outline round.
  const far = [0, 0.05, 0.1, 0.16, 0.25, 0.5, 0.75, 0.84, 0.9, 0.95, 1];
  if (tier === 0)
    for (let i = 1; i < far.length; i++)
      for (let j = 0; j < across; j++) {
        const u = -1 + j * dt,
          v = u + dt,
          up = minus(point((far[i - 1] + far[i]) / 2, (u + v) / 2), point((far[i - 1] + far[i]) / 2, (u + v) / 2, 4));
        quad(out, 'shell', point(far[i - 1], u), point(far[i], u), point(far[i], v), point(far[i - 1], v), up, silver[(i + j) % 3]);
      }
  for (let i = 0; tier > 0 && i <= rows; i++)
    for (let j = 0; j <= across; j++) {
      if ((i + j) % 2) continue;
      const s = i * ds,
        t = -1 + j * dt;
      const corner = (a, b) => point(Math.min(1, Math.max(0, a)), Math.min(1, Math.max(-1, b)));
      const lo = corner(s - ds, t),
        hi = corner(s + ds, t),
        le = corner(s, t - dt),
        ri = corner(s, t + dt);
      const mid = point(s, t),
        up = minus(mid, point(s, t, 4)),
        color = silver[(i * 3 + j * 5) % 11 % 3];
      // Fold each panel across its short diagonal, so that the shell reads as flat facets.
      if (j > 0) face(out, 'shell', lo, hi, le, up, color);
      if (j < across) face(out, 'shell', lo, ri, hi, up, color);
      if (tier < 2) continue;
      const w = tier === 2 ? 0.36 : 0.26,
        n = up.map((v) => v / Math.hypot(...up));
      for (const [a, b] of [
        [lo, ri],
        [lo, le],
      ]) {
        const d = minus(b, a),
          l = Math.hypot(...d);
        if (l < 0.5) continue;
        const q = cross(n, d).map((v) => (v / l / 2) * w),
          lift = n.map((v) => v * 0.05);
        const e = (p, f) => p.map((v, k) => v + lift[k] + f * q[k]);
        quad(out, 'metal', e(a, -1), e(b, -1), e(b, 1), e(a, 1), up, seam);
      }
    }
  // Soffit and rim, on a coarser grid that shares the outline of the panels.
  const k = tier < 2 ? 2 : 6,
    nodes = tier === 0 ? far : [0, ...Array.from({ length: rows / 2 }, (_, i) => (2 * i + 1) * ds), 1];
  for (let i = 1; i < nodes.length; i++) {
    const [a, b] = [nodes[i - 1], nodes[i]];
    for (let j = 0; j < k; j++) {
      const u = -1 + (2 * j) / k,
        v = -1 + (2 * (j + 1)) / k,
        d = minus(point(a, u, THICK + 3), point(a, u, THICK));
      quad(
        out,
        'metal',
        point(a, u, THICK),
        point(b, u, THICK),
        point(b, v, THICK),
        point(a, v, THICK),
        d,
        soffit,
      );
    }
    for (const t of [-1, 1])
      quad(
        out,
        'metal',
        point(a, t),
        point(b, t),
        point(b, t, THICK),
        point(a, t, THICK),
        [t, 0, 0],
        fascia,
      );
  }
  for (const s of [0, 1])
    for (let j = 0; j < across; j++) {
      const u = -1 + j * dt,
        v = u + dt,
        d = minus(point(s, 0), point(s === 0 ? 0.01 : 0.99, 0));
      quad(out, 'metal', point(s, u), point(s, v), point(s, v, THICK), point(s, u, THICK), d, fascia);
    }
}
/** The straight facets of the far level lie below the curve, so its walls end a little lower. */
let sag = 0;
/** Height of a shell's underside above a plan point, searched along its length. */
function under(shell, x, z) {
  let best = 0;
  for (let i = 0; i < 400; i++) {
    const s = i / 400,
      a = shell.point(s, -1),
      b = shell.point(s, 1),
      t = Math.min(1, Math.max(-1, (2 * (x - a[0])) / (b[0] - a[0]) - 1)),
      p = shell.point(s, t, 1.5),
      q = shell.point(s + 1 / 400, t, 1.5);
    if ((p[2] - z) * (q[2] - z) <= 0 && Math.abs(q[2] - p[2]) > 1e-6)
      best = Math.max(best, p[1] + ((q[1] - p[1]) * (z - p[2])) / (q[2] - p[2]));
  }
  return Math.max(0, best - sag);
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

/** Dark curtain wall toward the park: slim bands that kink upward, two pale shafts and the name. */
function parkFront(out, tier) {
  const zs = steps(-126, 126, [8, 16, 30, 44][tier]),
    x = (z) => parkEdge(z) - 5,
    top = (z) => under(shells.park, x(z), z) + 0.6;
  const tops = zs.map(top),
    levels = [1, 3, 5, 9][tier];
  for (let i = 1; i < zs.length; i++) {
    const [z0, z1] = [zs[i - 1], zs[i]];
    for (let k = 0; k < levels; k++) {
      const y = (z, h, f) => lerp(FOOT, h, f / levels);
      quad(
        out,
        'glass',
        [x(z0), y(z0, tops[i - 1], k), z0],
        [x(z1), y(z1, tops[i], k), z1],
        [x(z1), y(z1, tops[i], k + 1), z1],
        [x(z0), y(z0, tops[i - 1], k + 1), z0],
        [1, 0, 0],
        glassTints[(i * 3 + k * 5 + ((i * k) % 3)) % 4],
      );
    }
    if (tier >= 2) beam(out, 'metal', [x(z0) + 0.05, 0, z0], [x(z0) + 0.05, tops[i - 1], z0], 0.12, 0.14, mullion);
  }
  // Slim level bands, and four heavier ones that step up on their way to the pale shafts.
  const run = (height, from, to, width, deep, extra = []) => {
    const line = [...steps(from, to, [3, 8, 18, 26][tier]), ...extra].sort((a, b) => a - b);
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      if (b - a < 0.3 || height(a) > top(a) - 1.2 || height(b) > top(b) - 1.2) continue;
      beam(out, 'metal', [x(a) + deep / 2, height(a), a], [x(b) + deep / 2, height(b), b], deep, width, band);
    }
  };
  if (tier >= 2) for (let y = 3.2; y < 39; y += tier === 2 ? 8 : 3.5) run(() => y, -125, 74, 0.2, 0.3);
  for (const [y, kink] of tier === 0 ? [[18, 22]] : [
    [8, -6],
    [16.5, 16],
    [25, 28],
    [32, 48],
  ])
    run((z) => y + 3.4 * Math.min(1, Math.max(0, (z - kink) / 13)), -125, 74, tier < 2 ? 0.8 : 0.5, 0.8, [kink, kink + 13]);
  for (const [z0, z1] of [
    [77, 82],
    [94, 107],
  ]) {
    const h = top((z0 + z1) / 2) - 0.8;
    const e = Math.max(x(z0), x(z1)) + 2.2;
    box(out, 'wall', [x(z1) - 2, FOOT, z0], [e, h, z1], pale);
    if (tier >= 2)
      for (let y = 2; y < h - 1; y += 2.3)
        box(out, 'metal', [e - 0.05, y, z0 + 0.5], [e + 0.06, y + 0.9, z1 - 0.5], mullion);
  }
  if (tier >= 1 && tier < 2) box(out, 'metal', [x(2) + 0.4, 21.2, -9], [x(2) + 0.9, 24.8, 13], blue);
  if (tier >= 2) sign(out, x(2) + 0.85);
  // Pale end wall under the free north tip, and the flank of the building behind it.
  const xn = x(-126);
  box(out, 'wall', [xn - 6, FOOT, -127], [xn + 0.4, top(-126) - 0.2, -126.05], pale);
}
/** The letters MITEC with their leaf mark, 4 m high. */
function sign(out, x) {
  const H = 4,
    y0 = 21;
  const bar = (a, b, c, d) => beam(out, 'metal', [x, y0 + b * H, a], [x, y0 + d * H, c], 0.3, 0.62, blue);
  let z = 13.6; // read from the park, the word runs from +z to -z
  for (const [y, d] of [
    [0, 1.9],
    [0.42, 1.9],
  ])
    for (const s of [-1, 1]) bar(z, y, z + s * d * 0.6, y + 0.55);
  z -= 3.2;
  const letter = {
    M: [
      [0, 0, 0, 1],
      [0, 1, 1.7, 0.35],
      [1.7, 0.35, 3.4, 1],
      [3.4, 1, 3.4, 0],
    ],
    I: [[0, 0, 0, 1]],
    T: [
      [0, 1, 3, 1],
      [1.5, 1, 1.5, 0],
    ],
    E: [
      [0, 0, 0, 1],
      [0, 1, 2.3, 1],
      [0, 0.5, 2, 0.5],
      [0, 0, 2.3, 0],
    ],
    C: [
      [2.6, 1, 0.5, 1],
      [0.5, 1, 0, 0.75],
      [0, 0.75, 0, 0.25],
      [0, 0.25, 0.5, 0],
      [0.5, 0, 2.6, 0],
    ],
  };
  for (const [c, w] of [
    ['M', 3.4],
    ['I', 0],
    ['T', 3],
    ['E', 2.3],
    ['C', 2.6],
  ]) {
    for (const [a, b, d, e] of letter[c]) bar(z - a, b, z - d, e);
    z -= w + 1.35;
  }
}
/** Walls of the high hall above the lower roofs, both end walls, and the plain wall to the yard. */
function body(out, tier) {
  const zs = steps(-126, 126, [6, 10, 20, 28][tier]);
  const wall = (x, low, high, toward, role, color, at = zs) => {
    const tops = at.map(high),
      feet = at.map(low);
    for (let i = 1; i < at.length; i++) {
      const [a, b] = [at[i - 1], at[i]];
      if (tops[i] <= feet[i] + 0.1 && tops[i - 1] <= feet[i - 1] + 0.1) continue;
      quad(
        out,
        role,
        [x(a), feet[i - 1], a],
        [x(b), feet[i], b],
        [x(b), Math.max(feet[i], tops[i]), b],
        [x(a), Math.max(feet[i - 1], tops[i - 1]), a],
        [toward, 0, 0],
        color,
      );
    }
  };
  const east = (z) => lerp(shellEdge(z, 1), 0, 0) - 5,
    west = (z) => shellEdge(z, -1) + 5;
  // Short returns close the slot between the roofs at the south-east end.
  for (const way of [1, -1])
    wall(east, () => 33, (z) => under(shells.main, east(z), z) + 0.5, way, 'glass', recess, [126, 132]);
  wall(east, () => 20, (z) => under(shells.main, east(z), z) + 0.5, 1, 'glass', recess);
  wall(west, () => 20, (z) => under(shells.main, west(z), z) + 0.5, -1, 'glass', recess);
  const yard = (z) => yardEdge(z) + 3;
  wall(yard, () => FOOT, () => 21, -1, 'wall', concrete);
  wall(yard, () => 21, (z) => under(shells.yard, yard(z), z) + 0.5, -1, 'glass', recess);
  if (tier >= 2)
    for (let y = 23.4; y < 39; y += 3.2)
      for (let i = 1; i < zs.length; i++) {
        const [a, b] = [zs[i - 1], zs[i]];
        if (y < Math.min(under(shells.yard, yard(a), a), under(shells.yard, yard(b), b)) - 0.8)
          beam(out, 'metal', [yard(a) - 0.1, y, a], [yard(b) - 0.1, y, b], 0.25, 0.3, mullion);
      }
  for (const [z, d] of [
    [-126, -1],
    [126, 1],
  ]) {
    const lip = [shellEdge(z, -1) + 0.6, shellEdge(z, 1) - 0.6];
    const xs = [yard(z), ...lip, lip[0] - 0.04, lip[1] + 0.04, lip[0] + 2.2, lip[1] - 2.2, west(z), -20, 0, 20, east(z), 50, parkEdge(z) - 5].sort((a, b) => a - b);
    const h = (x) => {
      const m = x >= lip[0] && x <= lip[1] ? under(shells.main, x, z) : 0;
      return Math.max(m, x > 27 ? under(shells.park, x, z) : 0, x < -27 ? under(shells.yard, x, z) : 0) + 1.1;
    };
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [xs[i - 1], xs[i]];
      if (b - a < 0.05) continue;
      const parts = tier < 2 ? 1 : 6;
      for (let k = 0; k < parts; k++) {
        const y = (x, f) => lerp(FOOT, h(x), f / parts);
        quad(
          out,
          'glass',
          [a, y(a, k), z],
          [b, y(b, k), z],
          [b, y(b, k + 1), z],
          [a, y(a, k + 1), z],
          [0, 0, d],
          glassTints[(i + k * 2) % 4],
        );
        if (tier >= 2 && k > 0)
          beam(out, 'metal', [a, y(a, k), z + d * 0.1], [b, y(b, k), z + d * 0.1], 0.2, 0.3, mullion);
      }
      if (tier >= 2) beam(out, 'metal', [a, 0, z + d * 0.1], [a, h(a) - 0.5, z + d * 0.1], 0.2, 0.2, mullion);
    }
  }
  // Slanting white props: under the south-east arch and between the lower and the upper roof on the park side.
  if (tier >= 1) {
    for (const x of [-15, -7.5, 0, 7.5, 15]) tube(out, 'metal', [x, -0.6, 131.5], [x, 5.2, 134.4], 0.42, fascia, tier < 2 ? 4 : 8);
    for (const z of [-84, -52, -20, 12, 44, 76]) {
      const e = shellEdge(z, 1);
      for (const s of [-3.4, 3.4])
        tube(
          out,
          'metal',
          [e - 0.6, under(shells.park, e - 0.6, z) + 1.3, z],
          [e - 1.6, under(shells.main, e - 1.6, z + s) + 0.3, z + s],
          0.28,
          fascia,
          tier < 2 ? 3 : 6,
        );
    }
  }
}
const edgeCache = new Map();
/** Edge of the main shell at a station on the roof. */
function shellEdge(z, side) {
  const key = `${z}/${side}`;
  if (!edgeCache.has(key)) {
    let best = [0, Infinity];
    for (let i = 60; i <= 340; i++) {
      const p = shells.main.point(i / 400, side),
        d = Math.abs(p[2] - z);
      if (d < best[1]) best = [p[0], d];
    }
    edgeCache.set(key, best[0]);
  }
  return edgeCache.get(key);
}
/** Extruded polygon, any outline that is convex; points run counterclockwise seen from above (x right, z down). */
function slab(out, role, plan, y0, y1, color, top = color) {
  const c = [0, 1].map((k) => plan.reduce((s, p) => s + p[k], 0) / plan.length);
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length],
      n = [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]];
    quad(out, role, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n, color);
    if (i > 0 && i + 1 < plan.length) {
      face(out, role, [plan[0][0], y1, plan[0][1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [0, 1, 0], top);
      face(out, role, [plan[0][0], y0, plan[0][1]], [a[0], y0, a[1]], [b[0], y0, b[1]], [0, -1, 0], color);
    }
  }
}
/** Loading decks on the yard side with the round ramp at their north end (OSM ways 596763544 to 596763546). */
function yard(out, tier) {
  const floors = tier === 0 ? [14.6] : [7.4, 14.6];
  const decks = [
    [
      [-78.4, -49],
      [-53, -49],
      [-55.5, -27.5],
      [-78.4, -27.5],
    ],
    [
      [-75.2, -27.5],
      [-55.5, -27.5],
      [-56, 31.2],
      [-76, 31.2],
    ],
    [
      [-68.4, 31.2],
      [-56, 31.2],
      [-55.6, 92.7],
      [-69.8, 92.7],
    ],
  ];
  for (const [n, plan] of decks.entries()) {
    const top = n === 0 ? 14.6 : 21.4;
    slab(
      out,
      'wall',
      plan.map(([x, z]) => [x < -60 ? x + 1.6 : x, z === 92.7 ? 91.9 : z === 31.2 ? (n === 1 ? 30.5 : 29.9) : z]),
      FOOT, top - 0.9, n === 0 ? concrete : paving);
    for (const y of n === 0 ? floors : [...floors, top]) slab(out, 'wall', plan, y - 0.9, y + (y === top ? 0.9 : 0.35), concrete, paving);
    if (tier >= 2)
      for (let z = plan[0][1] + 3; z < plan[2][1] - 1; z += 7.5) {
        const e = plan[0][0] + 0.05;
        for (const y of [0, 7.75]) box(out, 'metal', [e + 1.35, y + 0.1, z], [e + 1.6, y + 4.6, z + 4.4], mullion);
        box(out, 'wall', [e + 0.1, FOOT, z - 1.6], [e + 0.7, top - 0.9, z - 1], pale);
      }
  }
  // Wider gate block in the middle of the row (OSM way 596763545).
  const gate = (x, y0, y1, top) => slab(out, 'wall', [[x, 32], [-68, 32], [-68, 61.8], [x, 61.8]], y0, y1, concrete, top);
  gate(-79.6, FOOT, 13.5, paving);
  for (const y of tier === 0 ? [14.4] : [7.2, 14.4]) gate(-81.2, y - 0.9, y + 0.4, paving);
  // Ramp: two straight lanes and a half ring on round columns.
  const cx = -64.6,
    cz = -97.5,
    n = [6, 8, 14, 20][tier];
  const ring = (r, i) => {
    const a = Math.PI + (Math.PI * i) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  };
  for (const y of floors) {
    const low = y - 1,
      high = y + 0.9;
    for (let i = 0; i < n; i++) {
      const p = [ring(13.4, i), ring(13.4, i + 1), ring(5, i + 1), ring(5, i)];
      slab(out, 'wall', p, low, high, concrete, paving);
    }
    for (const x of [-78, -59.6]) slab(out, 'wall', [[x, cz], [x + 8.4, cz], [x + 8.4, -49], [x, -49]], low, high, concrete, paving);
  }
  if (tier >= 1)
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (Math.PI * i) / 4;
      tube(out, 'wall', [cx + 12.4 * Math.cos(a), -3, cz + 12.4 * Math.sin(a)], [cx + 12.4 * Math.cos(a), 13.6, cz + 12.4 * Math.sin(a)], 0.7, concrete, tier < 2 ? 5 : 8);
    }
}
/** Folded silver canopy over the north drive (OSM ways 596763548 and 596763549). */
function northCanopy(out, tier) {
  const fold = [
    [-127, 12.5, 20, 41.5],
    [-139, 9.4, 18.5, 42],
    [-152.3, 6.8, 18.2, 42],
    [-166.6, 5.2, 20.8, 39.8],
  ];
  for (let i = 1; i < fold.length; i++) {
    const [z0, y0, a0, b0] = fold[i - 1],
      [z1, y1, a1, b1] = fold[i];
    const top = [
      [a0, y0, z0],
      [b0, y0, z0],
      [b1, y1, z1],
      [a1, y1, z1],
    ];
    const low = top.map(([x, y, z]) => [x, y - 0.7, z]);
    quad(out, 'shell', ...top, [0, 1, 0], silver[i % 3]);
    quad(out, 'metal', ...low, [0, -1, 0], soffit);
    for (let k = 1; k < 4; k += 2) {
      const j = (k + 1) % 4;
      quad(out, 'metal', low[k], low[j], top[j], top[k], [k === 1 ? 1 : -1, 0, 0], fascia);
    }
    if (i + 1 === fold.length) quad(out, 'metal', low[2], low[3], top[3], top[2], [0, 0, -1], fascia);
  }
  for (const x of tier === 0 ? [30] : [23, 37])
    for (const [z, h] of [
      [-162, 4.9],
      [-147, 7.1],
    ])
      tube(out, 'metal', [x, -1, z], [x, h, z], 0.35, fascia, tier < 2 ? 3 : 8);
}
function build(out, tier) {
  sag = tier === 0 ? 2.9 : 0;
  const pitch = [42, 15, 11.5, 6.8][tier],
    across = { main: [4, 10, 16, 28][tier], park: [2, 4, 6, 12][tier], yard: [2, 2, 6, 10][tier] };
  drawShell(out, shells.main, across.main, pitch, tier);
  drawShell(out, shells.park, across.park, pitch, tier);
  drawShell(out, shells.yard, across.yard, pitch, tier);
  parkFront(out, tier);
  body(out, tier);
  yard(out, tier);
  northCanopy(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
