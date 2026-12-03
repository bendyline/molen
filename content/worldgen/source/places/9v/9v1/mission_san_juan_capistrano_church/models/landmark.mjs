import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  lime: surface('wall', 'plaster_lime', 0.94),
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  block: surface('wall', 'stone_limestone_raw', 0.94),
  stone: surface('trim', 'stone_sandstone', 0.91),
  wood: surface('door', 'wood_plain', 0.91),
  metal: surface('trim', 'metal_painted', 0.66, 0.28),
};
const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const ring = outline.map(([x, z]) => [x, z]);
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapped = (o) => ({
  addTriangle: (s, r, p, n, u, c) => o.addTriangle(s, r, p.map(world), world(n), u, c),
  addQuad: (s, r, p, n, u, c) => o.addQuad(s, r, p.map(world), world(n), u, c),
  addConvexPolygon: (s, r, p, n, u, c) => o.addConvexPolygon(s, r, p.map(world), world(n), u, c),
});
const c = palette({
  lime: 'e5dfd0',
  high: 'f3ead9',
  base: 'cfc1a8',
  bleached: 'd7d2c3',
  streak: 'a9a492',
  grey: '827c6a',
  rubble: 'aa9573',
  mortar: 'b9a98c',
  floor: 'cbbc98',
  oak: '59412f',
  trim: '8b6c4c',
  iron: '464337',
  bell: '665035',
});
const tint = (a, b, f) => a.map((k, i) => mix(k, b[i], f));
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (l, n, r, s) => [
  [l, n],
  [l, s],
  [r, s],
  [r, n],
];
const quad = (l, r, a, b) => [
  [l, a],
  [r, a],
  [r, b],
  [l, b],
];
const box = (o, s, l, r, a, b, lo, hi, col) =>
  extrude(withFootprintCaps(o), s, outwardRing(rect(l, a, r, b)), lo, hi, col, { bottom: true });
function noise(i, j, s) {
  let n = Math.imul(i + 27, 7693) ^ Math.imul(j + 133, 12803) ^ Math.imul(s + 397, 40903);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const sheet = (o, s, w, l, r, lo, hi, d, col) =>
  face(o, s, [w.p(l, lo, d), w.p(r, lo, d), w.p(r, hi, d), w.p(l, hi, d)], w.normal, col);
function flat(o, s, w, outer, d, col, holes = []) {
  const all = [outer, ...holes].flat();
  let k = outer.length;
  const starts = holes.map((p) => {
    const i = k;
    k += p.length;
    return i;
  });
  const ix = earcut(all.flat(), starts);
  for (let i = 0; i < ix.length; i += 3)
    face(
      o,
      s,
      ix.slice(i, i + 3).map((m) => w.p(...all[m], d)),
      w.normal,
      col,
    );
}
function closedReveals(o, s, w, poly, d, inner, col, sign = 1) {
  const average = poly.reduce(
    ([x, y], [a, b]) => [x + a / poly.length, y + b / poly.length],
    [0, 0],
  );
  const center = w.p(...average);
  for (const [a, b] of pairs(poly)) {
    const at = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      o,
      s,
      [w.p(...a, d), w.p(...b, d), w.p(...b, inner), w.p(...a, inner)],
      center.map((v, i) => (v - at[i]) * sign),
      col,
    );
  }
}
function arc(l, r, lo, spring, height, n) {
  const x = (l + r) / 2,
    width = (r - l) / 2;
  return [
    [l, lo],
    [r, lo],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [x + width * Math.cos(a), spring + height * Math.sin(a)];
    }),
  ];
}

function rough(o, w, lo, hi, lod, seed) {
  sheet(o, 'rubble', w, 0, w.length, lo, hi, 0, lod > 1 ? c.mortar : c.rubble);
  if (lod < 2) return;
  const rows = Math.ceil((hi - lo) / (lod === 3 ? 0.29 : 0.52)),
    cols = Math.ceil(w.length / (lod === 3 ? 0.38 : 0.69));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const shift = (k) => (k === 0 || k === cols ? 0 : (noise(k, j, seed + 8) - 0.5) * 0.64);
      const l = mix(0, w.length, (i + shift(i)) / cols),
        r = mix(0, w.length, (i + 1 + shift(i + 1)) / cols);
      const a = mix(lo, hi, j / rows),
        b = mix(lo, hi, (j + 1) / rows);
      const f = noise(i, j, seed),
        d = 0.009 + 0.02 * f;
      const tip = Math.min(0.077, (r - l) * 0.23, (b - a) * 0.29);
      const poly = [
        [l + tip, a + 0.02],
        [r - 0.022, a + 0.015],
        [r - 0.02, b - tip],
        [r - tip, b - 0.02],
        [l + 0.025, b - 0.015],
        [l + 0.017, a + tip],
      ];
      face(
        o,
        'block',
        poly.map((p) => w.p(...p, d)),
        w.normal,
        tint(c.rubble, f < 0.44 ? c.grey : c.floor, 0.14 + f * 0.53),
      );
    }
}

function limeDetail(o, w, l, r, y, depth, holes, lod, seed) {
  if (lod < 2) return;
  const count = Math.floor((r - l) * 1.9);
  for (let i = 0; i < count; i++) {
    const f = noise(i, 7, seed),
      center = mix(l + 0.12, r - 0.12, (i + 0.55) / count);
    const len = 0.14 + Math.pow(f, 2) * (lod === 3 ? 1.39 : 0.66),
      wide = 0.042 + 0.1 * noise(i, 19, seed);
    const top = y - 0.031,
      bottom = y - len;
    if (
      holes.some(
        ([a, b, lo, hi]) => center + wide > a && center - wide < b && bottom < hi && top > lo,
      )
    )
      continue;
    const shape = [
      [center - wide, top],
      [center - 0.055, bottom + 0.26 * len],
      [center + 0.044, bottom],
      [center + wide * 0.91, bottom + 0.47 * len],
      [center + wide, top],
    ];
    flat(o, 'lime', w, shape, depth + 0.009 + 0.009 * f, tint(c.lime, c.streak, 0.13 + f * 0.3));
  }
}

function door(o, w, l, r, y, lod, depth) {
  const h = 2.15;
  const opening = quad(l, r, y, y + h);
  closedReveals(o, 'stone', w, opening, depth, depth - 0.18, c.base);
  const planks = lod > 1 ? 7 : 1;
  for (let i = 0; i < planks; i++)
    sheet(
      o,
      'wood',
      w,
      mix(l, r, i / planks),
      mix(l, r, (i + 0.982) / planks),
      y,
      y + h,
      depth - 0.175,
      tint(c.oak, c.trim, noise(i, 14, 35) * 0.49),
    );
  if (lod > 0) {
    for (const h of [0.31, 1.14, 1.91])
      sheet(o, 'wood', w, l + 0.06, r - 0.06, y + h, y + h + 0.06, depth - 0.15, c.trim);
    sheet(o, 'metal', w, r - 0.26, r - 0.188, y + 1.1, y + 1.23, depth - 0.13, c.iron);
  }
}

function arcadedWall(o, w, lo, top, bays, lod, seed) {
  const n = [4, 7, 12, 17][lod];
  const span = w.length / bays.length;
  const entries = bays.map(([hasDoor, y], i) => {
    const l = i * span + 0.1,
      r = (i + 1) * span - 0.1;
    const a = arc(l, r, lo, 2.64, Math.min(0.69, (r - l) * 0.15), n);
    const center = (l + r) / 2;
    const doors = hasDoor ? quad(center - 0.52, center + 0.52, y, y + 2.15) : null;
    return { a, l, r, doors, y, center };
  });
  // Use a single polygon with alternating arches along its bottom edge. Three of the blind bays contain recessed doors.
  const all = entries.flatMap(({ a, l, r }) => [[l, lo], ...a.slice(2).reverse(), [r, lo]]);
  const border = [[0, lo], ...all, [w.length, lo], [w.length, top], [0, top]];
  flat(o, 'lime', w, border, 0, c.lime);
  for (const { a, doors, center, y } of entries) {
    flat(o, 'lime', w, a, -0.155, c.bleached, doors ? [doors] : []);
    closedReveals(o, 'lime', w, a, 0, -0.16, c.base);
    if (doors) door(o, w, center - 0.52, center + 0.52, y, lod, -0.155);
  }
  sheet(o, 'lime', w, 0, w.length, 3.57, 3.72, 0.066, c.high);
  if (lod >= 1)
    for (let i = 0; i <= bays.length; i++) {
      const u = i * span;
      sheet(
        o,
        'lime',
        w,
        Math.max(0, u - 0.105),
        Math.min(w.length, u + 0.105),
        lo,
        3.56,
        0.043,
        tint(c.bleached, c.base, 0.26),
      );
    }
  limeDetail(o, w, 0, w.length, top, 0.0, [], lod, seed);
}

function bell(o, w, u, y, r, lod, seed) {
  const [x, , z] = w.p(u, 0, -0.23);
  if (lod < 1) return;
  const count = lod === 3 ? 20 : lod === 2 ? 13 : 8;
  const profile = [
    [y, 0.94 * r, 0.94 * r],
    [y + 0.08, r, r],
    [y + 0.2, 0.79 * r, 0.79 * r],
    [y + 0.53, 0.64 * r, 0.64 * r],
    [y + 0.71, 0.45 * r, 0.45 * r],
    [y + 0.82, 0.39 * r, 0.39 * r],
  ];
  lathe(o, 'metal', [x, z], profile, count, tint(c.bell, c.grey, seed * 0.12), {
    bottom: true,
    top: true,
  });
  if (lod >= 2)
    lathe(
      o,
      'metal',
      [x, z],
      [
        [y - 0.14, 0.06, 0.06],
        [y - 0.06, 0.091, 0.091],
        [y + 0.073, 0.047, 0.047],
      ],
      8,
      c.iron,
      { bottom: true, top: true },
    );
  const forward = w.p(u, 0, -0.07),
    behind = w.p(u, 0, -0.41);
  face(
    o,
    'wood',
    [
      w.p(u - 0.66, y + 0.87, -0.11),
      w.p(u + 0.66, y + 0.87, -0.11),
      w.p(u + 0.66, y + 1.0, -0.11),
      w.p(u - 0.66, y + 1.0, -0.11),
    ],
    w.normal,
    c.oak,
  );
  if (lod >= 2)
    face(
      o,
      'wood',
      [
        [forward[0], y + 0.95, forward[2]],
        [behind[0], y + 0.95, behind[2]],
        [behind[0], y + 1.04, behind[2]],
        [forward[0], y + 1.04, forward[2]],
      ],
      [0, 0, 1],
      c.oak,
    );
}

function gable(o, w, lod) {
  const center = 6.02,
    y0 = 5.53;
  const shape = [
    [-3.07, y0],
    [-2.98, 6.04],
    [-2.83, 6.52],
    [-2.64, 6.52],
    [-2.56, 6.82],
    [-2.32, 6.95],
    [-2.14, 6.82],
    [-2.13, 8.88],
    [-1.21, 8.88],
    [-1.19, 10.85],
    [-0.52, 10.85],
    [-0.42, 11.43],
    [0.43, 11.43],
    [0.53, 10.85],
    [1.21, 10.85],
    [1.23, 8.88],
    [2.12, 8.88],
    [2.15, 6.82],
    [2.31, 6.88],
    [2.48, 6.77],
    [2.55, 6.51],
    [2.79, 6.51],
    [3.01, 6.08],
    [3.08, y0],
  ].map(([a, b]) => [center + a, b]);
  const n = [5, 9, 14, 19][lod];
  const lower = [-0.91, 0.91].map((z) =>
    arc(center + z - 0.42, center + z + 0.42, 6.14, 7.88, 0.42, n),
  );
  const upper = arc(center - 0.46, center + 0.46, 9.02, 10.59, 0.44, n);
  const holes = [...lower, upper];
  const thickness = 0.53;
  flat(o, 'lime', w, shape, 0, c.lime, holes);
  const inside = { ...w, normal: w.normal.map((v) => -v) };
  flat(o, 'lime', inside, shape, -thickness, c.bleached, holes);
  closedReveals(o, 'lime', w, shape, -thickness, 0, c.base, -1);
  for (const h of holes) closedReveals(o, 'lime', w, h, 0, -thickness, c.base);
  for (const [a, b, y] of [
    [-2.155, 2.155, 7.88],
    [-2.15, 2.15, 8.72],
    [-1.25, 1.25, 10.64],
  ]) {
    // Leave breaks at the arched openings in the lintel lines.
    const opens =
      y < 8.1
        ? [
            [-1.34, -0.5],
            [0.49, 1.33],
          ]
        : y > 10.5
          ? [[-0.47, 0.47]]
          : [];
    let u = a;
    for (const [l, r] of [...opens, [b, b]]) {
      sheet(o, 'lime', w, center + u, center + l, y, y + 0.14, 0.055, c.high);
      u = r;
    }
  }
  for (const [u, hi] of [
    [center - 1.82, 8.78],
    [center + 1.82, 8.78],
    [center - 1.0, 10.78],
    [center + 1.0, 10.78],
    [center, 11.4],
  ]) {
    const [x, , z] = w.p(u, 0, -0.18);
    const radius = hi > 11 ? 0.26 : 0.185;
    lathe(
      o,
      'lime',
      [x, z],
      [
        [hi, radius * 1.25, radius * 1.25],
        [hi + 0.16, radius * 1.25, radius * 1.25],
        [hi + 0.23, radius, radius],
        [hi + 0.48, radius * 0.66, radius * 0.66],
        [hi + 0.56, 0.035, 0.035],
      ],
      lod === 0 ? 6 : lod === 3 ? 12 : 8,
      c.bleached,
      { bottom: false, top: true },
    );
  }
  const [x, , z] = w.p(center, 0, -0.18);
  box(o, 'metal', x - 0.039, x + 0.039, z - 0.039, z + 0.039, 11.89, 12.62, c.iron);
  box(o, 'metal', x - 0.028, x + 0.028, z - 0.24, z + 0.24, 12.32, 12.37, c.iron);
  bell(o, w, center - 0.91, 7.12, 0.37, lod, 0.12);
  bell(o, w, center + 0.91, 7.19, 0.31, lod, 0.43);
  bell(o, w, center, 9.69, 0.4, lod, 0.22);
}

function make(out, lod) {
  const o = mapped(out),
    sign = areaSign(ring),
    crown = 5.6;
  for (const [i, [a, b]] of pairs(ring).entries()) {
    const w = edge(a, b, sign),
      base = Math.min(outline[i][2], outline[(i + 1) % outline.length][2]) - 0.23;
    if (i === 0) {
      sheet(o, 'lime', w, 0, w.length, base, 5.45, 0, c.bleached);
      limeDetail(o, w, 0, w.length, 5.45, 0, [], lod, 107);
    } else if (i === 1 || i === 6) {
      const face = i === 6 ? edge(b, a, -sign) : w;
      arcadedWall(
        o,
        face,
        base,
        i === 1 ? crown : 5.45,
        i === 1
          ? [
              [true, 0.095],
              [false, 0],
            ]
          : [
              [false, 0],
              [true, 0.145],
              [false, 0],
              [true, 0.081],
            ],
        lod,
        730 + i,
      );
      if (i === 1) gable(o, face, lod);
    } else if (i === 3) {
      rough(o, w, base, crown, lod, 370);
    } else {
      const top = i === 2 ? crown : i === 5 ? 5.45 : 5.59;
      sheet(o, 'lime', w, 0, w.length, base, top, 0, c.bleached);
      limeDetail(o, w, 0, w.length, top, 0, [], lod, 104 + i);
    }
  }
  const roofJoin = -1.154;
  cap(o, 'lime', rect(-5.974, -10.905, roofJoin, 4.687), 5.45, c.floor);
  cap(o, 'lime', rect(roofJoin, -10.902, 4.763, 14.068), 5.6, c.floor);
  const shaft = edge([roofJoin, -10.902], [roofJoin, 4.687], -1);
  sheet(o, 'lime', shaft, 0, shaft.length, 5.427, 5.601, 0, c.base);
  if (lod > 0) {
    box(o, 'lime', -1.136, -1.02, 4.685, 14.066, crown - 0.085, crown + 0.08, c.high);
    box(o, 'lime', 4.66, 4.765, -10.9, 14.066, crown - 0.079, crown + 0.073, c.bleached);
    box(o, 'lime', -5.973, -5.845, -10.9, 4.688, 5.391, 5.499, c.high);
  }
}

export const buildSkyline = (o) => make(o, 0);
export const buildDistrict = (o) => make(o, 1);
export const buildStreet = (o) => make(o, 2);
export const buildCloseup = (o) => make(o, 3);
export const buildMaster = buildCloseup;
