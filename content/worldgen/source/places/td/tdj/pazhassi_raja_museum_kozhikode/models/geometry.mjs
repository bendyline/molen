import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.83 },
  inset: {
    slot: 'window',
    localRef: 'palette:#2b2724',
    name: 'Shaded bungalow openings',
    roughness: 0.79,
  },
};
const white = rgb('dcdcd6'),
  wallWhite = rgb('d2d2cf'),
  capital = rgb('d5d0c2'),
  stone = rgb('8f897d'),
  tread = rgb('a29c8f'),
  red = rgb('87392f'),
  ridgeTile = rgb('a5654d'),
  dark = rgb('2f2a26'),
  timber = rgb('4c3f36'),
  louvre = rgb('3d3530'),
  eaveBoard = rgb('4a3a32'),
  signBlue = rgb('2f3a49');

// The mapped rectangle, with x 0.44 as its middle; the pillars stand 0.9 m inside the eaves.
const MID = 0.44,
  FLOOR = 0.3,
  FOOT = -1.75,
  PILLAR = 2.81,
  HALF = 11.9,
  FRONT = 14.45,
  REAR = -5.75,
  STEP = 2.62,
  VERANDAH = 1.9,
  OVERHANG = 0.9,
  RIDGE_HALF = 2.4,
  RIDGE = FLOOR + 10.86;
const EAVE = FLOOR + PILLAR + 0.02;
const B = (out, slot, x, z, y, w, d, h, c) =>
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);

const triangle = (out, slot, points, normal, color) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normal,
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );
function faceNormal(p, up = 1) {
  const u = [0, 1, 2].map((i) => p[1][i] - p[0][i]),
    v = [0, 1, 2].map((i) => p[2][i] - p[0][i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n) * (Math.sign(n[1]) === up || n[1] === 0 ? 1 : -1);
  return n.map((x) => x / l);
}

// Weathered tiles: the photograph shows fresh red tiles near the ridge, browned ones below and
// pale lichen patches between them. Smooth waves give the same patches on every run.
const fresh = rgb('b4745a'),
  browned = rgb('8c6657'),
  lichen = rgb('b7a598'),
  roofMean = rgb('a07a69');
const speck = (i, j) => {
  const n = Math.imul((i * 73856093) ^ (j * 19349663) ^ 0x5bd1, 0x27d4eb2d);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
};
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    s = x - i,
    t = y - j;
  const row = (k) => speck(i, k) * (1 - s) + speck(i + 1, k) * s;
  return row(j) * (1 - t) + row(j + 1) * t;
}
function tileColor(u, v) {
  const broad = noise(u / 3.1 + 40, v * 6 + 9),
    fine = noise(u / 0.9 + 17, v * 19 + 3);
  const base = mix(browned, fresh, Math.min(1, Math.max(0, (v - 0.4) * 3.2 + (broad - 0.5) * 0.9)));
  const patch = Math.max(0, broad * 0.62 + fine * 0.38 - 0.53) * (v > 0.64 ? 0.5 : 4.2);
  return mix(base, lichen, Math.min(0.8, patch));
}
// One roof slope between an eave edge (a to b) and a ridge edge (d to c).
function slope(out, a, b, c, d, rows, along) {
  if (!rows) {
    const p = d[0] === c[0] && d[2] === c[2] ? [a, b, c, c] : [a, b, c, d];
    const n = faceNormal(p);
    if (p[2] === p[3]) triangle(out, 'roof', [a, b, c], n, roofMean);
    else quad(out, 'roof', p, n, roofMean);
    return;
  }
  const n = faceNormal([a, b, c]);
  const seed = a[0] * 0.7 + a[2] * 0.4;
  for (let r = 0; r < rows; r++) {
    const v0 = r / rows,
      v1 = (r + 1) / rows;
    const l0 = mix(a, d, v0),
      r0 = mix(b, c, v0),
      l1 = mix(a, d, v1),
      r1 = mix(b, c, v1);
    const width = Math.hypot(r0[0] - l0[0], r0[2] - l0[2]);
    const count = Math.max(2, Math.ceil(width / along));
    for (let i = 0; i < count; i++) {
      const s = i / count,
        t = (i + 1) / count;
      const p = [mix(l0, r0, s), mix(l0, r0, t), mix(l1, r1, t), mix(l1, r1, s)];
      const color = tileColor(seed + (s - 0.5) * width, v0 + 0.5 / rows);
      if (Math.hypot(p[2][0] - p[3][0], p[2][2] - p[3][2]) < 1e-6)
        triangle(out, 'roof', [p[0], p[1], p[2]], n, color);
      else quad(out, 'roof', p, n, color);
    }
  }
}

/** The one great hipped roof that covers the rooms and the verandah together. */
function mainRoof(out, detail) {
  const x0 = MID - HALF - OVERHANG,
    x1 = MID + HALF + OVERHANG,
    z0 = REAR - OVERHANG,
    z1 = FRONT + OVERHANG;
  const top = EAVE + 0.24,
    zr = (z0 + z1) / 2;
  const c = [
    [x0, top, z1],
    [x1, top, z1],
    [x1, top, z0],
    [x0, top, z0],
  ];
  const west = [MID - RIDGE_HALF, RIDGE, zr],
    east = [MID + RIDGE_HALF, RIDGE, zr];
  const rows = [0, 0, 14, 28][detail],
    along = [0, 0, 1.6, 0.8][detail];
  slope(out, c[0], c[1], east, west, rows, along);
  slope(out, c[2], c[3], west, east, rows, along);
  slope(out, c[1], c[2], east, east, rows, along);
  slope(out, c[3], c[0], west, west, rows, along);
  // Dark eave board and the shaded underside of the verandah roof.
  box(out, 'wood', [x0, EAVE, z0], [x1, top, z1], eaveBoard);
  if (!detail) return;
  const cap = detail > 1 ? 0.24 : 0.3;
  const lift = ([x, y, z]) => [x, y + 0.04, z];
  beam(out, 'roof', lift(west), lift(east), cap, cap, ridgeTile);
  for (const [a, b] of [
    [c[0], west],
    [c[3], west],
    [c[1], east],
    [c[2], east],
  ])
    beam(out, 'roof', lift(a), lift(b), cap, cap * 0.8, ridgeTile);
}

/** The rear exhibition hall: lower, with a hipped end and a ridge that runs into the main roof. */
function rearHall(out, detail) {
  const x0 = -6.75,
    x1 = 4.55,
    z0 = -15.85,
    z1 = REAR + VERANDAH + 0.4,
    x = (x0 + x1) / 2;
  box(out, 'wall', [x0, FOOT, z0], [x1, EAVE, z1], wallWhite);
  const e = 0.45,
    top = EAVE + 0.2,
    ridge = top + 3.05,
    half = (x1 - x0) / 2 + e;
  const join = REAR - OVERHANG + 5.2,
    hip = z0 - e + half;
  const a = [x0 - e, top, z0 - e],
    b = [x1 + e, top, z0 - e],
    c = [x1 + e, top, join],
    d = [x0 - e, top, join];
  const back = [x, ridge, hip],
    front = [x, ridge, join];
  const rows = [0, 0, 7, 14][detail],
    along = [0, 0, 1.6, 0.8][detail];
  slope(out, b, a, back, back, rows, along);
  slope(out, a, d, front, back, rows, along);
  slope(out, c, b, back, front, rows, along);
  box(out, 'wood', [x0 - e, EAVE, z0 - e], [x1 + e, top, join - 0.9], eaveBoard);
  if (!detail) return;
  const cap = 0.24;
  beam(out, 'roof', back, [x, ridge, join - 0.5], cap, cap, ridgeTile);
  beam(out, 'roof', a, back, cap, cap * 0.8, ridgeTile);
  beam(out, 'roof', b, back, cap, cap * 0.8, ridgeTile);
  for (const px of [-4.4, x, 2.2]) opening(out, px, z0, 1.55, 1.5, 1.35, 'z', -1, detail);
  for (const pz of [-13.4, -10.2])
    for (const s of [-1, 1])
      opening(out, s < 0 ? x0 : x1, pz, 1.55, 1.5, 1.35, 'x', s, detail);
}
function opening(out, x, z, y, w, h, axis, side, detail) {
  const on = (u, v, du, dv, depth, slot, color) =>
    axis === 'z'
      ? B(out, slot, x + u, z + (side * depth) / 2, v, du, depth, dv, color)
      : B(out, slot, x + (side * depth) / 2, z + u, v, depth, du, dv, color);
  on(0, y, w, h, 0.05, 'inset', dark);
  if (detail < 2) return;
  for (const u of [-w / 2, 0, w / 2]) on(u, y, 0.08, h, 0.09, 'wood', timber);
  for (const v of [0, h - 0.08]) on(0, y + v, w, 0.08, 0.09, 'wood', timber);
}

/** The raised rooms: a white basement with a ledge, white wall, then a dark band of shutters. */
function rooms(out, detail) {
  const x0 = MID - HALF + 1.35,
    x1 = MID + HALF - 1.35,
    z0 = REAR + VERANDAH,
    z1 = FRONT - VERANDAH;
  const ledge = FLOOR + 1.17,
    sill = FLOOR + 2.08;
  box(out, 'wall', [x0, FLOOR - 0.1, z0], [x1, ledge, z1], white);
  const g = 0.16;
  box(out, 'wall', [x0 + g, ledge, z0 + g], [x1 - g, sill, z1 - g], wallWhite);
  const k = 0.3;
  box(out, 'inset', [x0 + k, sill, z0 + k], [x1 - k, EAVE, z1 - k], dark);
  if (detail < 1) return;
  // Timber posts and louvres in front of the dark band.
  const bay = detail > 1 ? 1.31 : 2.62;
  const nx = Math.round((x1 - x0 - 2 * k) / bay),
    nz = Math.round((z1 - z0 - 2 * k) / bay);
  const h = EAVE - sill;
  for (const [z, s] of [
    [z0 + k, -1],
    [z1 - k, 1],
  ]) {
    for (let i = 0; i <= nx; i++) {
      const x = x0 + k + ((x1 - x0 - 2 * k) * i) / nx;
      if (s > 0 && Math.abs(x - MID - 0.2) < 1.1) continue;
      B(out, 'wood', x, z + s * 0.03, sill, 0.11, 0.1, h, timber);
    }
    if (detail > 1)
      for (const [a, b] of s > 0
        ? [
            [x0 + k, MID - 0.98],
            [MID + 1.38, x1 - k],
          ]
        : [[x0 + k, x1 - k]])
        for (let j = 0; j < (detail > 2 ? 5 : 2); j++) {
          const n = detail > 2 ? 5 : 2;
          B(out, 'wood', (a + b) / 2, z + s * 0.02, sill + (h * j) / n, b - a, 0.05, 0.06, louvre);
        }
  }
  for (const [x, s] of [
    [x0 + k, -1],
    [x1 - k, 1],
  ]) {
    for (let i = 0; i <= nz; i++)
      B(out, 'wood', x + s * 0.03, z0 + k + ((z1 - z0 - 2 * k) * i) / nz, sill, 0.1, 0.11, h, timber);
    if (detail > 1)
      for (let j = 0; j < (detail > 2 ? 5 : 2); j++)
        B(out, 'wood', x + s * 0.02, (z0 + z1) / 2, sill + (h * j) / (detail > 2 ? 5 : 2), 0.05, z1 - z0 - 2 * k, 0.06, louvre);
  }
  // Half-round basement vents on both sides of the stair.
  const arc = [0, 4, 6, 12][detail];
  for (const x of [MID - 4.9, MID + 5.95])
    for (let i = 0; i < arc; i++) {
      const p = (j) => {
        const t = Math.PI * (1 - j / arc);
        return [x + Math.cos(t) * 0.75, FLOOR + 0.04 + Math.sin(t) * 0.75, z1 + 0.02];
      };
      const [l, r] = [p(i), p(i + 1)];
      const foot = ([px]) => [px, FLOOR + 0.02, z1 + 0.02];
      quad(out, 'inset', [foot(l), foot(r), r, l], [0, 0, 1], dark);
    }
  // The doorway at the head of the stair.
  B(out, 'inset', MID + 0.2, z1 - 0.13, FLOOR + 1.2, 2.2, 0.32, EAVE - FLOOR - 1.2, dark);
  if (detail > 1) {
    for (const s of [-1, 1])
      B(out, 'wood', MID + 0.2 + s * 1.1, z1 - 0.1, FLOOR + 1.2, 0.14, 0.42, EAVE - FLOOR - 1.2, timber);
    // Name board under the eave, right of the entrance; its lettering is left out.
    B(out, 'wood', MID + 2.75, FRONT - 0.06, FLOOR + 1.98, 1.95, 0.07, 0.8, signBlue);
  }
}

/** The stair rises between the two middle pillars, held by white sloping parapets. */
function stair(out, detail) {
  const z1 = FRONT - VERANDAH,
    x = MID + 0.2,
    foot = FRONT + 1.55,
    n = detail > 1 ? 8 : detail ? 4 : 1,
    half = 1.12;
  const low = FLOOR - 0.22,
    high = FLOOR + 1.2,
    run = foot - z1;
  if (!detail) {
    B(out, 'base', x, (z1 + FRONT) / 2, low, 2 * half, VERANDAH, 0.9, tread);
  } else
    for (let i = 0; i < n; i++) {
      const y = low + ((high - low) * (i + 1)) / n,
        front = foot - (run * i) / n;
      box(out, 'base', [x - half, FLOOR - 0.6, z1 - 0.05], [x + half, y, front], i % 2 ? tread : stone);
    }
  // Two plain blocks take the stair down to the lower ground east and west of the path.
  if (detail)
    for (let i = 0; i < 3; i++)
      box(
        out,
        'base',
        [x - half - 0.2, FOOT, FRONT],
        [x + half + 0.2, low - 0.17 * i, foot + 0.32 * (i + 1)],
        tread,
      );
  if (!detail) return;
  for (const s of [-1, 1]) {
    const a = x + s * half,
      b = a + s * 0.22;
    const [l, r] = s < 0 ? [b, a] : [a, b];
    const y0 = low - 0.1,
      topBack = high + 0.72,
      topFront = low + 0.36,
      zf = foot + 0.05,
      zb = z1 - 0.02;
    quad(out, 'wall', [[l, y0, zb], [l, y0, zf], [l, topFront, zf], [l, topBack, zb]], [-1, 0, 0], white);
    quad(out, 'wall', [[r, y0, zf], [r, y0, zb], [r, topBack, zb], [r, topFront, zf]], [1, 0, 0], white);
    quad(out, 'wall', [[l, y0, zf], [r, y0, zf], [r, topFront, zf], [l, topFront, zf]], [0, 0, 1], white);
    const top = [[l, topFront, zf], [r, topFront, zf], [r, topBack, zb], [l, topBack, zb]];
    quad(out, 'wall', top, faceNormal(top), capital);
  }
}

function pillars(out, detail) {
  const at = [];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) at.push([s * (HALF - i * STEP), FRONT]);
  // The sides were measured from one photograph taken along them: about 1.7 m from pillar to
  // pillar. The rear takes the wider spacing of the front.
  const bays = 12;
  for (let i = 1; i <= bays; i++)
    for (const s of [-1, 1]) at.push([s * HALF, FRONT + ((REAR - FRONT) * i) / bays]);
  for (let i = 1; i < 5; i++)
    for (const s of [-1, 1]) {
      const x = s * (HALF - i * STEP);
      if (MID + x < -7.3 || MID + x > 5.1) at.push([x, REAR]);
    }
  for (const [px, z] of at) {
    const x = MID + px;
    if (!detail) {
      box(out, 'wall', [x - 0.2, FLOOR, z - 0.2], [x + 0.2, EAVE, z + 0.2], white);
      continue;
    }
    B(out, 'wall', x, z, FLOOR - 0.02, 0.39, 0.39, PILLAR, white);
    if (detail > 1) {
      B(out, 'wall', x, z, FLOOR + PILLAR - 0.17, 0.47, 0.47, 0.17, capital);
      if (detail > 2) B(out, 'wall', x, z, FLOOR + PILLAR - 0.24, 0.43, 0.43, 0.08, white);
    }
  }
}

function build(out, detail) {
  // Low verandah floor with its red edge; it reaches down past the lowest ground on the east side.
  const o = 0.42;
  const x0 = MID - HALF - o,
    x1 = MID + HALF + o,
    z0 = REAR - o,
    z1 = FRONT + o;
  box(out, 'base', [x0, FOOT, z0], [x1, FLOOR - 0.24, z1], stone);
  box(out, 'wall', [x0 - 0.05, FLOOR - 0.24, z0 - 0.05], [x1 + 0.05, FLOOR, z1 + 0.05], red);
  rooms(out, detail);
  pillars(out, detail);
  stair(out, detail);
  rearHall(out, detail);
  mainRoof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
