/**
 * Kōtoku-in, Kamakura: the seated bronze Amida of 1252 on his round stone pedestal, in the open
 * since the last hall over him was lost, within a low kerbed ring and a paved court. Round the court on three
 * sides runs the tiled cloister with its cream pillars and wooden lattices, with the temple's
 * two-storey house behind its east range. In front stand the offering box, the incense burner, a
 * bronze lotus and four lanterns; along the ranges lie the great foundation stones of the lost hall.
 *
 * Frame (footprint.json): the pedestal's middle is the origin and he looks along +Z, a little west
 * of south; +X is his left hand. The court's paving is at Y = 0.3, the pedestal's top 2.04 m over it.
 * Plan from the mapped cloister and OpenStreetMap's kerbs, steps and lamps; heights read from the
 * photographs listed in reference-observations.json. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup. The figure itself is carved in statue.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { statue } from './statue.mjs';

export const surfaces = {
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78, metallic: 0.08 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.8 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
};

const PAVE = ['c9c4b7', 'c2bdaf', 'cfcabe'].map(rgb),
  KERB = rgb('bdb8aa'),
  GRAVEL = rgb('9d9c95'),
  BLOCKS = ['8b8478', '776f66', '9a9284', '6b665f', '857a6c'].map(rgb),
  CAP = rgb('80786d');
const CREAM = rgb('ddd5c1'),
  PILLAR = rgb('d2c7ae'),
  TILE = rgb('7d8286'),
  TILE_LIGHT = rgb('a3a8ab'),
  WOOD = rgb('6b5540'),
  LATTICE = rgb('8a6f4c'),
  SHADOW = rgb('3c3a36'),
  CONCRETE = rgb('b9b7af');
const PATINA = rgb('5f7a6c'),
  PATINA_PALE = rgb('8fb0a0'),
  PATINA_DARK = rgb('46574e');

const FLOOR = 0.3,
  TOP = FLOOR + 2.04;
const turned = (n, rx, rz, off = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + off) / n) * 2 * Math.PI;
    return [rx * Math.cos(a), rz * Math.sin(a)];
  });
const mixed = (i, j, list) => list[(((i * 7 + j * 13 + ((i * j) % 5)) % list.length) + list.length) % list.length];

// ---------------------------------------------------------------------------------- the pedestal

function pedestal(out, detail) {
  const n = [8, 12, 14, 28][detail];
  if (detail < 2) {
    extrude(out, 'stone', turned(n, 4.88, 4.74, 0.5), -0.6, TOP - 0.45, BLOCKS[0], { top: false });
    lathe(out, 'stone', [0, 0], [[TOP - 0.46, 4.8, 4.66], [TOP - 0.45, 5.02, 4.88], [TOP, 5.02, 4.88]], n, CAP, { rotation: Math.PI / n });
    return;
  }
  // Three courses of rough blocks, an overhanging fourth and thin coping slabs.
  const courses = [
    [-0.6, 0.72, 4.88],
    [0.72, 1.18, 4.86],
    [1.18, 1.6, 4.84],
    [1.6, 1.98, 5.06],
  ];
  courses.forEach(([y, Y, r], j) => {
    const ring = turned(n, r, r * 0.972, 0.5);
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring[(i + 1) % n], ring[i]];
      const split = detail === 3 ? 2 : 1;
      for (let k = 0; k < split; k++) {
        const p = (t) => a.map((v, x) => v + (b[x] - v) * t);
        const cut = split === 1 ? [0, 1] : [0, 0.5 + 0.12 * (((i + j) % 3) - 1), 1];
        const [q, w] = [p(cut[k]), p(cut[k + 1])];
        quad4(out, 'stone', [q[0], y, q[1]], [w[0], y, w[1]], [w[0], Y, w[1]], [q[0], Y, q[1]], mixed(i * 2 + k, j, BLOCKS));
      }
    }
  });
  const under = turned(n, 4.84, 4.84 * 0.972, 0.5),
    over = turned(n, 5.06, 5.06 * 0.972, 0.5);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'stone', [under[i][0], 1.6, under[i][1]], [over[i][0], 1.6, over[i][1]], [over[j][0], 1.6, over[j][1]], [under[j][0], 1.6, under[j][1]], CAP);
  }
  extrude(out, 'stone', turned(n, 5.06, 5.06 * 0.972, 0.5), 1.97, 1.98, CAP);
  extrude(out, 'stone', turned(n, 4.96, 4.82, 0.5), 1.98, TOP, CAP);
}

// The low kerb round him as mapped, its notch at the way in on his left.
const KERB_RING = [
  [-3.4, 5.6],
  [-2.2, 6.6],
  [4.1, 6.7],
  [8.1, 3.3],
  [7.4, -2.2],
  [5.3, -2.1],
  [5.2, -4.6],
  [3.8, -4.7],
  [3.8, -6.9],
  [-2.4, -7.1],
  [-6.3, -3.3],
  [-6.5, 2.5],
];
function kerb(out, detail) {
  const grow = (k) => KERB_RING.map(([x, z]) => [x * k, z * k]);
  if (detail < 2) {
    extrude(out, 'stone', grow(1.02), 0, FLOOR + 0.45, BLOCKS[1]);
    return;
  }
  extrude(out, 'stone', grow(1.07), 0, FLOOR + 0.16, KERB, { holes: [grow(0.98)] });
  extrude(out, 'stone', grow(1.02), 0, FLOOR + 0.5, BLOCKS[1], { holes: [grow(0.94)] });
  extrude(out, 'stone', grow(0.95), 0, FLOOR + 0.22, GRAVEL);
}

// ---------------------------------------------------------------------------------- the court

const COURT = { x0: -14.2, x1: 16.3, z0: -13.6, z1: 19.4 };
function court(out, detail) {
  const { x0, x1, z0, z1 } = COURT;
  // The front drops to the approach at a low wall with a flight of four steps in it.
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  if (detail < 3) extrude(out, 'stone', ring, -1.6, FLOOR, PAVE[0]);
  else {
    extrude(out, 'stone', ring, -1.6, FLOOR, KERB, { top: false });
    // Paving in squares laid slantwise in tone.
    const nx = 13,
      nz = 14;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = x0 + ((x1 - x0) * i) / nx,
          b = x0 + ((x1 - x0) * (i + 1)) / nx,
          c = z0 + ((z1 - z0) * j) / nz,
          d = z0 + ((z1 - z0) * (j + 1)) / nz;
        if (a > -4.5 && b < 4.5 && c > -4.5 && d < 4.5) continue;
        quad4(out, 'stone', [a, FLOOR, d], [b, FLOOR, d], [b, FLOOR, c], [a, FLOOR, c], mixed(i, j, PAVE));
      }
  }
  if (detail === 0) return;
  for (let i = 0; i < 4; i++) abox(out, 'stone', [-1.8, -1.6, z1 - 0.2], [3.6, FLOOR - 0.17 * (i + 1), z1 + 0.5 * (i + 1)], i % 2 ? KERB : PAVE[2], { bottom: false });
  if (detail < 2) return;
  for (const [a, b] of [
    [x0, -1.8],
    [3.6, x1],
  ])
    abox(out, 'stone', [a, FLOOR - 0.1, z1 - 0.35], [b, FLOOR + 0.42, z1 + 0.02], CAP, { bottom: false });
}

/** The foundation stones of the lost hall: broad worn boulders, dished on top where a pillar stood. */
function stones(out, detail) {
  if (detail < 1) return;
  const at = [
    ...[-8.7, -4.2, 0.2, 4.4, 8.6].map((z) => [-12.2, z]),
    ...[-9.3, -4.2, 1.2, 6.5, 11.8].map((z) => [14.1, z]),
    ...[-8, -3.6, 1.3, 5.6, 10].map((x) => [x, -11.9]),
    ...[-10.6, -6.4, 7.8, 12].map((x) => [x, 16.2]),
  ];
  at.forEach(([x, z], i) => {
    const r = 0.92 + 0.1 * ((i * 5) % 3),
      n = [0, 5, 7, 11][detail];
    const rows = [
      [FLOOR - 0.15, r * 1.02, r * 0.88],
      [FLOOR + 0.26, r, r * 0.86],
      [FLOOR + 0.42, r * 0.8, r * 0.68],
    ];
    if (detail === 1) rows.splice(0, 3, [FLOOR - 0.12, r, r * 0.86], [FLOOR + 0.4, r * 0.86, r * 0.74]);
    if (detail === 3) rows.push([FLOOR + 0.43, r * 0.5, r * 0.46], [FLOOR + 0.49, r * 0.46, r * 0.42]);
    lathe(out, 'stone', [x, z], rows, n, BLOCKS[i % 3], { rotation: i });
  });
}

// ---------------------------------------------------------------------------------- the cloister

const EAVE = FLOOR + 2.95,
  RIDGE = FLOOR + 4.5;
// Eaves outside, ridge and eaves inside, from the west range's end round the back to the east's.
const RUNS = {
  outer: [[-21.7, 14.2], [-21.7, -21.9], [23.8, -21.9], [23.8, 15.5]],
  ridge: [[-17.8, 14.2], [-17.8, -17.7], [19.9, -17.7], [19.9, 15.5]],
  inner: [[-13.9, 14.2], [-13.9, -13.5], [16, -13.5], [16, 15.5]],
};
function cloister(out, detail) {
  const { outer, ridge, inner } = RUNS;
  const at = ([x, z], y) => [x, y, z];
  for (let i = 0; i < 3; i++) {
    const A = outer[i],
      B = outer[i + 1],
      a = ridge[i],
      b = ridge[i + 1],
      c = inner[i],
      d = inner[i + 1];
    quad4(out, 'tile', at(B, EAVE), at(A, EAVE), at(a, RIDGE), at(b, RIDGE), TILE);
    quad4(out, 'tile', at(c, EAVE), at(d, EAVE), at(b, RIDGE), at(a, RIDGE), TILE);
    if (detail > 0) {
      quad4(out, 'wood', at(A, EAVE - 0.16), at(B, EAVE - 0.16), at(d, EAVE - 0.16), at(c, EAVE - 0.16), rgb('b9ad96'));
      quad4(out, 'plaster', at(B, EAVE - 0.16), at(A, EAVE - 0.16), at(A, EAVE), at(B, EAVE), CREAM);
      quad4(out, 'plaster', at(c, EAVE - 0.16), at(d, EAVE - 0.16), at(d, EAVE), at(c, EAVE), CREAM);
    }
    // Ridge roll, and the ribs of round tiles down both slopes.
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (detail > 0) fbox(out, 'tile', F, -0.2, length + 0.2, RIDGE - 0.12, RIDGE + (detail === 1 ? 0.3 : 0.26), -0.17, 0.17, TILE_LIGHT);
    if (detail < 2) continue;
    const gap = detail === 3 ? 0.62 : 1.5,
      w = detail === 3 ? 0.11 : 0.2;
    for (const sign of [1, -1]) {
      const far = sign > 0 ? d : B,
        n = Math.floor(length / gap);
      const reach = 3.9;
      const u0 = sign > 0 ? (c[0] - a[0]) * F.along[0] + (c[1] - a[1]) * F.along[1] : (A[0] - a[0]) * F.along[0] + (A[1] - a[1]) * F.along[1],
        u1 = (far[0] - a[0]) * F.along[0] + (far[1] - a[1]) * F.along[1];
      for (let k = -8; k < n + 8; k++) {
        const u = (k + 0.5) * gap;
        if (u < Math.min(0, u0) + 0.1 || u > Math.max(length, u1) - 0.1) continue;
        // Ribs are cut off by the valley and the hip at the corners.
        let from = 0,
          to = reach;
        if (u < 0) from = Math.max(from, (-u / -u0) * reach);
        if (u > length) from = Math.max(from, ((u - length) / (u1 - length)) * reach);
        if (u0 > 0 && u < u0) to = Math.min(to, (u / u0) * reach);
        if (u1 < length && u > u1) to = Math.min(to, ((length - u) / (length - u1)) * reach);
        if (to - from < 0.5) continue;
        const y = (v) => RIDGE - ((RIDGE - EAVE) * v) / reach;
        const p = (du, v, h) => F.P(u + du, y(v) + h, sign * v);
        const strip = (l, r, hl, hr) => {
          const q = [p(l, to, hl), p(r, to, hr), p(r, from, hr), p(l, from, hl)];
          quad4(out, 'tile', ...(sign > 0 ? q : q.reverse()), TILE_LIGHT);
        };
        strip(-w, 0, 0.02, 0.12);
        strip(0, w, 0.12, 0.02);
      }
    }
  }
  // Gable ends of the two side ranges.
  for (const i of [0, 3]) {
    const [p, q, r] = [outer[i], inner[i], ridge[i]];
    tri(out, 'plaster', at(i ? q : p, EAVE - 0.16), at(i ? p : q, EAVE - 0.16), at(r, RIDGE - 0.02), CREAM);
  }
  // Back walls with lattices let into them; pillars along the court.
  const walls = [
    [[-20.6, -20.8], [-20.6, 13.4]],
    [[22.6, -20.8], [-20.6, -20.8]],
    [[22.7, 14.7], [22.7, -20.8]],
  ];
  walls.forEach(([a, b], w) => {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'plaster', F, 0, length, -1.4, EAVE - 0.1, -0.24, 0, CREAM);
    if (detail < 2) return;
    const n = Math.round(length / 3.6);
    for (let i = 0; i < n; i++) {
      if (w === 1 && (i === 9 || i === 10)) continue;
      const u = ((i + 0.5) * length) / n;
      for (const [s, D] of [[1, 0.05], [-1, -0.29]]) {
        const pane = [F.P(u - 1.2, FLOOR + 1.1, D), F.P(u + 1.2, FLOOR + 1.1, D), F.P(u + 1.2, FLOOR + 2.4, D), F.P(u - 1.2, FLOOR + 2.4, D)];
        quad4(out, 'wood', ...(s > 0 ? pane : pane.reverse()), SHADOW);
        if (detail < 3) {
          continue;
        }
        const e = D + s * 0.05;
        const [lo, hi] = [Math.min(D, e), Math.max(D, e)];
        for (let k = 0; k <= 5; k++) fbox(out, 'wood', F, u - 1.24 + 0.48 * k, u - 1.16 + 0.48 * k, FLOOR + 1.1, FLOOR + 2.4, lo, hi, LATTICE);
        for (let k = 0; k <= 3; k++) fbox(out, 'wood', F, u - 1.24, u + 1.24, FLOOR + 1.06 + 0.42 * k, FLOOR + 1.15 + 0.42 * k, lo, hi, LATTICE);
      }
    }
  });
  if (detail < 1) return;
  const line = [
    ...[-10.4, -6.6, -2.8, 1, 4.8, 8.6, 12.6].map((z) => [-14.8, z]),
    ...[-14.8, -11, -7.2, -3.4, 0.4, 4.2, 8, 11.8, 16.9].map((x) => [x, -14.4]),
    ...[-10.6, -6.8, -3, 0.8, 4.6, 8.4, 13.9].map((z) => [16.9, z]),
  ];
  // Floor of the walk, a step above the court.
  for (const [a, b, c, d] of [
    [-20.6, -20.8, -14.2, 13.4],
    [-14.2, -20.8, 16.3, -13.6],
    [16.3, -20.8, 22.7, 14.7],
  ])
    abox(out, 'stone', [a, -1.4, b], [c, FLOOR + 0.14, d], KERB, { bottom: false });
  for (const at2 of line)
    lathe(out, 'plaster', at2, [[FLOOR + 0.1, 0.27, 0.27], [EAVE - 0.14, 0.2, 0.2]], [0, 4, 6, 10][detail], PILLAR, { capTop: false });
}

/** The temple's house behind the east range: two storeys under broad flat eaves. */
function house(out, detail) {
  const block = (x0, z0, x1, z1, y, tilt) => {
    abox(out, 'plaster', [x0, -1.4, z0], [x1, y, z1], CREAM, { bottom: false });
    abox(out, 'stone', [x0 - 1, y, z0 - 1], [x1 + 1, y + 0.3, z1 + 1], CONCRETE);
    const m = [(x0 + x1) / 2, (z0 + z1) / 2],
      w = Math.min(x1 - x0, z1 - z0) / 2;
    // A low hipped roof on the slab.
    const [a, b, c, d] = [[x0 - 0.8, z0 - 0.8], [x1 + 0.8, z0 - 0.8], [x1 + 0.8, z1 + 0.8], [x0 - 0.8, z1 + 0.8]].map(([x, z]) => [x, y + 0.3, z]);
    const along = x1 - x0 > z1 - z0;
    const p = along ? [x0 + w, y + 0.3 + tilt, m[1]] : [m[0], y + 0.3 + tilt, z0 + w],
      q = along ? [x1 - w, y + 0.3 + tilt, m[1]] : [m[0], y + 0.3 + tilt, z1 - w];
    if (along) {
      quad4(out, 'tile', d, c, q, p, TILE);
      quad4(out, 'tile', b, a, p, q, TILE);
      tri(out, 'tile', a, d, p, TILE);
      tri(out, 'tile', c, b, q, TILE);
    } else {
      quad4(out, 'tile', a, d, q, p, TILE);
      quad4(out, 'tile', c, b, p, q, TILE);
      tri(out, 'tile', b, a, p, TILE);
      tri(out, 'tile', d, c, q, TILE);
    }
    if (detail < 1) return;
    for (const [F, length] of [
      [facade([x0, z1], [1, 0]), x1 - x0],
      [facade([x1, z0], [-1, 0]), x1 - x0],
      [facade([x0, z0], [0, 1]), z1 - z0],
      [facade([x1, z1], [0, -1]), z1 - z0],
    ]) {
      const n = detail === 1 ? 1 : Math.max(2, Math.round(length / 2.6));
      for (let i = 0; i < n; i++) {
        const [u, U] = [0.5 + ((length - 1) * i) / n + (i ? 0.12 : 0), 0.5 + ((length - 1) * (i + 1)) / n - (i < n - 1 ? 0.12 : 0)];
        for (const [low, high] of [
          [y - 1.9, y - 0.6],
          [FLOOR + 0.8, FLOOR + 2.4],
        ])
          quad4(out, 'wood', F.P(u, low, 0.08), F.P(U, low, 0.08), F.P(U, high, 0.08), F.P(u, high, 0.08), SHADOW);
      }
    }
  };
  block(24.4, -20.8, 37.8, -11, 6.6, 0.9);
  block(23.4, -11, 29.6, 1.6, 6.2, 0.7);
}

// ---------------------------------------------------------------------------------- bronzes in front

function furniture(out, detail) {
  if (detail < 1) return;
  const y = FLOOR;
  const turn = (at, rows, n, color) => lathe(out, 'bronze', at, rows.map(([r, h]) => [y + h, r, r]), n, color);
  const n = [0, 5, 8, 14][detail];
  // Altar table and offering box before the kerb.
  abox(out, 'stone', [0, y - 0.1, 7.2], [2.4, y + 0.34, 8.5], BLOCKS[3], { bottom: false });
  abox(out, 'bronze', [0.1, y + 0.34, 7.35], [2.3, y + 1.35, 8.35], PATINA_DARK, { bottom: false });
  abox(out, 'bronze', [0, y + 1.35, 7.25], [2.4, y + 1.47, 8.45], PATINA);
  abox(out, 'bronze', [0.4, y + 0.2, 9], [2.2, y + 1.12, 9.9], PATINA_DARK, { bottom: false });
  abox(out, 'bronze', [0.3, y + 1.12, 8.9], [2.3, y + 1.22, 10], PATINA);
  // Incense burner.
  turn([1.2, 12], [[0.75, -0.05], [0.6, 0.3], [0.35, 0.45], [0.72, 0.75], [0.95, 1.15], [0.85, 1.5], [0.62, 1.62], [0.78, 1.72], [0.78, 1.8]], n, rgb('5b544a'));
  // The bronze lotus: a stem out of its base, an open leaf high on it, buds and a flower.
  const L = [-5.4, 12.4];
  turn(L, [[0.75, -0.05], [0.7, 0.35], [0.42, 0.5], [0.5, 1], [0.7, 1.2]], n, PATINA_DARK);
  const stem = (points, r) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]];
      for (let k = 0; k < 4; k++) {
        const c = [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)],
          d = [Math.cos(((k + 1) * Math.PI) / 2), Math.sin(((k + 1) * Math.PI) / 2)];
        const at = (p, e) => [L[0] + p[0] + e[0] * r, y + p[1], L[1] + p[2] + e[1] * r];
        quad4(out, 'bronze', at(a, d), at(a, c), at(b, c), at(b, d), PATINA);
      }
    }
  };
  stem([[0, 1.1, 0], [-0.3, 2, 0.05], [0.05, 3.1, 0]], 0.09);
  stem([[0.05, 1.1, 0], [0.5, 1.9, 0.1], [0.75, 2.6, 0.1]], 0.07);
  lathe(out, 'bronze', [L[0] + 0.05, L[1]], [[y + 3, 0.1, 0.1], [y + 3.12, 0.6, 0.6], [y + 3.26, 0.98, 0.98], [y + 3.3, 0.9, 0.9]], n, PATINA_PALE);
  lathe(out, 'bronze', [L[0] + 0.75, L[1] + 0.1], [[y + 2.5, 0.06, 0.06], [y + 2.7, 0.22, 0.22], [y + 3.05, 0.02, 0.02]], detail === 3 ? 8 : 5, PATINA_PALE);
  // Four bronze lanterns beside the approach; the nearer pair stand in the court.
  for (const at of [[-3.1, 17.9], [4.9, 17.8]])
    turn(
      at,
      detail === 1 ? [[0.45, -0.05], [0.3, 1.35], [0.45, 1.6], [0.42, 2.2], [0.78, 2.26], [0.05, 2.9]] : [[0.62, -0.05], [0.58, 0.3], [0.3, 0.42], [0.26, 1.35], [0.5, 1.5], [0.5, 1.62], [0.4, 1.66], [0.44, 2.15], [0.4, 2.2], [0.78, 2.26], [0.7, 2.4], [0.34, 2.72], [0.1, 2.8], [0.16, 2.95], [0.02, 3.2]],
      detail === 3 ? 12 : detail === 2 ? 6 : 4,
      PATINA,
    );
  // The ticket kiosk by the door into the figure.
  const x0 = 5.7,
    x1 = 7.9,
    z0 = -6.1,
    z1 = -2.8,
    m = (x0 + x1) / 2;
  abox(out, 'wood', [x0, y - 0.1, z0], [x1, y + 2.1, z1], WOOD, { bottom: false });
  const e = y + 2.05,
    h = y + 2.85;
  quad4(out, 'bronze', [x0 - 0.4, e, z0 - 0.4], [x0 - 0.4, e, z1 + 0.4], [m, h, z1 + 0.4], [m, h, z0 - 0.4], PATINA_PALE);
  quad4(out, 'bronze', [x1 + 0.4, e, z1 + 0.4], [x1 + 0.4, e, z0 - 0.4], [m, h, z0 - 0.4], [m, h, z1 + 0.4], PATINA_PALE);
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    const p = [[x0, y + 2, z], [x1, y + 2, z], [m, h - 0.1, z]];
    tri(out, 'wood', ...(s > 0 ? p : [p[1], p[0], p[2]]), CREAM);
  }
}

function setting(out, detail) {
  court(out, detail);
  kerb(out, detail);
  pedestal(out, detail);
  stones(out, detail);
  cloister(out, detail);
  house(out, detail);
  furniture(out, detail);
}

const figure = (out, detail) => statue(out, 'bronze', [0, TOP, 0], detail);
/** Backs and lifts are worked out for the setting; the carved figure is drawn as it is. */
const wrap = (detail, cap) => {
  const rest = layered(outward((out) => setting(out, detail), { maxTriangles: cap }), {
    over: ['stone', 'plaster', 'wood', 'tile', 'bronze'],
  });
  return (out) => {
    rest(out);
    figure(out, detail);
  };
};
const all = (detail) => (out) => {
  setting(out, detail);
  figure(out, detail);
};
export const raw = { skyline: all(0), district: all(1), street: all(2), closeup: all(3) };
export const buildSkyline = wrap(0, 420);
export const buildDistrict = wrap(1, 1300);
export const buildStreet = wrap(2, 4300);
export const buildCloseup = wrap(3, 14700);
