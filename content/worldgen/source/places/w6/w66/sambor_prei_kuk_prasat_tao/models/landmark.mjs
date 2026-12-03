import {
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  clay: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  lion: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
};

const oldBrick = rgb('ae765b');
const repaired = rgb('bd8967');
const recess = rgb('705547');
const weatheredBrick = ['a06e57', 'a7745b', 'a4755d', 'ac7b61', 'a3715a'].map(rgb);
const crownMud = rgb('977358');
const sand = rgb('c6b394');
const stone = rgb('9b876a');
const gray = rgb('8e8875');
const low = rgb('6f6d5e');
const [halfU, halfV] = site.half;
const plan = (u, v) => [v, -u];
const p = (u, y, v) => [v, y, -u];
const rect = (u0, u1, v0, v1) =>
  outwardRing([plan(u0, v0), plan(u0, v1), plan(u1, v1), plan(u1, v0)]);
const box = (out, slot, u0, u1, y0, y1, v0, v1, color) =>
  extrude(out, slot, rect(u0, u1, v0, v1), y0, y1, color, { bottom: true });
const ring = (u, v) => rect(-u, u, -v, v);

function plinth(out, level) {
  const bands = [
    [-1.31, 0.34, 1, 1, stone],
    [0.34, 0.58, 0.97, 0.96, gray],
    [0.58, 1.05, 0.935, 0.925, oldBrick],
    [1.05, 1.26, 0.952, 0.94, stone],
    [1.26, 1.63, 0.914, 0.904, oldBrick],
    [1.63, 1.86, 0.929, 0.92, stone],
    [1.86, 2.16, 0.883, 0.878, repaired],
    [2.16, 2.31, 0.893, 0.888, stone],
  ];
  for (const [y0, y1, u, v, color] of bands) {
    if (level === 0 && y1 < 2.3 && y0 > 0.34) continue;
    const baseY = level === 0 && y1 >= 2.3 ? 0.58 : y0;
    extrude(out, 'stone', ring(halfU * u, halfV * v), baseY, y1, color, { bottom: true });
  }
}

function stair(out, u, back, width, level, direction = 0) {
  const count = level === 0 ? 3 : 9;
  const R = ([x, z]) => (direction === 0 ? [x, z] : [z * direction, -x * direction]);
  const run = 3.1 / count;
  for (let i = 0; i < count; i++) {
    const front = back + (i + 1) * run;
    const tread = [
      [u - width, back + i * run],
      [u + width, back + i * run],
      [u + width, front],
      [u - width, front],
    ];
    const world = outwardRing(tread.map(([a, b]) => R(plan(a, b))));
    const deckY = 2.26 - ((i + 1) * 2.26) / (count + 1);
    extrude(out, 'stone', world, -0.3, deckY, i % 3 === 0 ? gray : stone);
  }
}

function entryPanel(out, F, level, trueDoor) {
  const mid = F.length / 2;
  const width = trueDoor ? 1.435 : 1.23;
  const base = 2.29,
    head = trueDoor ? 6.18 : 5.98;
  const frameTone = trueDoor ? sand : stone;
  if (trueDoor) {
    // Thick side jambs remain visible as the dark chamber recedes behind the restored entry.
    fbox(out, 'brick', F, 0, mid - width, base, 6.3, -1.72, 0, repaired);
    fbox(out, 'brick', F, mid + width, F.length, base, 6.3, -1.72, 0, repaired);
    fbox(out, 'brick', F, mid - width, mid + width, head, 6.3, -1.72, 0, oldBrick, {
      bottom: true,
    });
    fbox(
      out,
      'clay',
      F,
      mid - width - 0.08,
      mid + width + 0.08,
      base - 0.04,
      head + 0.11,
      -1.78,
      -1.69,
      recess,
    );
  } else {
    fbox(out, 'stone', F, mid - width, mid + width, base + 0.04, head, 0.06, 0.13, frameTone);
    if (level > 1)
      fbox(out, 'clay', F, mid - 0.044, mid + 0.044, base + 0.18, head - 0.21, 0.14, 0.18, recess);
  }
  for (const u of [mid - width - 0.19, mid + width + 0.19]) {
    fbox(out, 'clay', F, u - 0.2, u + 0.2, base + 0.16, head + 0.24, 0.04, 0.44, frameTone);
    if (level > 1) {
      fbox(out, 'clay', F, u - 0.257, u + 0.257, base, base + 0.21, 0.06, 0.55, stone);
      fbox(out, 'clay', F, u - 0.28, u + 0.28, head - 0.11, head + 0.13, 0.06, 0.55, stone);
    }
  }
  fbox(
    out,
    'stone',
    F,
    mid - width - 0.55,
    mid + width + 0.55,
    head,
    head + 0.58,
    0.028,
    0.52,
    stone,
  );
  const courses = level === 0 ? 3 : 8;
  for (let i = 0; i < courses; i++) {
    const w = (width + 0.53) * (1 - 0.048 * i);
    const y = head + 0.57 + i * 0.233;
    fbox(
      out,
      'brick',
      F,
      mid - w,
      mid + w,
      y,
      y + 0.245,
      0,
      0.46 - 0.035 * i,
      i % 3 === 0 ? recess : oldBrick,
    );
  }
}

function relief(out, F, u, lowY, size, level) {
  const base = lowY + size * 0.16;
  fbox(out, 'clay', F, u - size * 0.42, u + size * 0.42, lowY, base, 0.014, 0.27, recess);
  fbox(
    out,
    'brick',
    F,
    u - size * 0.34,
    u + size * 0.34,
    base,
    base + size * 0.53,
    0.033,
    0.25,
    oldBrick,
  );
  const finial = [
    F.P(u - size * 0.41, base + size * 0.5, 0.28),
    F.P(u + size * 0.41, base + size * 0.5, 0.28),
    F.P(u, base + size, 0.27),
  ];
  tri(out, 'clay', ...finial, stone);
  if (level < 2) return;
  for (let k = -1; k <= 1; k++) {
    const center = u + k * size * 0.185;
    fbox(
      out,
      'clay',
      F,
      center - 0.048,
      center + 0.048,
      base + 0.05,
      base + size * 0.51,
      0.21,
      0.36,
      stone,
    );
  }
  for (let k = 0; k < 4; k++) {
    const w = size * (0.34 - k * 0.067);
    const y = base + size * (0.49 + k * 0.106);
    fbox(out, 'brick', F, u - w, u + w, y, y + 0.095, 0.23, 0.39, repaired);
  }
}

const shaftU = halfU * 0.817;
const shaftV = halfV * 0.794;
const capHeights = [
  [10.9, 1],
  [11.23, 1.01],
  [11.57, 0.995],
  [12.38, 0.985],
  [12.96, 0.933],
  [13.57, 0.894],
  [14.43, 0.85],
  [15.29, 0.817],
  [16.19, 0.779],
  [17.02, 0.726],
  [17.84, 0.689],
  [18.62, 0.653],
  [19.51, 0.611],
  [20.04, 0.572],
  [20.33, 0.522],
];

function weatheredCap(out, level) {
  const corners = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ];
  const divisions = [1, 3, 6, 10][level];
  const points = corners.flatMap(([u, v], i) => {
    const [a, b] = corners[(i + 1) % 4];
    return Array.from({ length: divisions }, (_, j) => [
      u + ((a - u) * j) / divisions,
      v + ((b - v) * j) / divisions,
    ]);
  });
  const profile =
    level === 0 ? capHeights.filter((_, i) => [0, 2, 4, 7, 10, 13, 14].includes(i)) : capHeights;
  const rings = profile.map(([y, s], j) =>
    points.map(([u, v], i) => {
      const waviness = (level > 0 ? 0.068 : 0.032) * Math.sin(i * 2.31 + j * 1.97);
      const crumbled = j >= profile.length - 2 ? Math.sin(i * 2.61 + 0.31 * j) * 0.51 : 0;
      return p(u * (shaftU * s + waviness), y + crumbled, v * (shaftV * s + waviness));
    }),
  );
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < points.length; i++) {
      const k = (i + 1) % points.length;
      const A = rings[j - 1][i],
        B = rings[j - 1][k],
        C = rings[j][k],
        D = rings[j][i];
      const color = weatheredBrick[(j * 3 + i * 11 + ((j * i) % 3)) % weatheredBrick.length];
      tri(out, 'brick', A, B, C, color);
      tri(out, 'brick', A, C, D, color);
    }
  }
  const top = rings.at(-1);
  for (let i = 0; i < top.length; i++)
    tri(out, 'brick', top[i], top[(i + 1) % top.length], [0, 20.33, 0], crownMud);
}

function shrine(out, level) {
  const walls = ring(shaftU, shaftV);
  const upperBase = 6.3;
  extrude(out, 'brick', walls, upperBase, 10.9, oldBrick);
  for (const [i, c] of walls.entries()) {
    const F = wallFace(c, walls[(i + 1) % walls.length]);
    const east = F.normal[0] > 0.8;
    if (!east) fbox(out, 'brick', F, 0, F.length, 2.28, upperBase, -0.32, 0, repaired);
    entryPanel(out, F, level, east);
    if (level === 0) continue;
    for (const f of [0.082, 0.225, 0.775, 0.918]) {
      const u = F.length * f;
      fbox(
        out,
        'brick',
        F,
        u - 0.26,
        u + 0.26,
        2.37,
        10.88,
        0.011,
        0.36,
        f < 0.2 || f > 0.8 ? repaired : oldBrick,
      );
    }
    for (const f of [0.198, 0.802]) {
      relief(out, F, F.length * f, 4.16, 2.0, level);
      if (level >= 2) relief(out, F, F.length * f, 8.48, 1.48, level);
    }
  }
  weatheredCap(out, level);
}

function guardian(out, u, v, mirror, level) {
  const shift = mirror ? 0.016 : 0.0;
  box(out, 'stone', u - 0.47, u + 0.47, -0.18, 1.8, v - 0.78, v + 0.54, gray);
  box(out, 'lion', u - 0.36, u + 0.36, 1.79, 1.97, v - 0.69, v + 0.59, gray);
  if (level === 0) return;
  const n = level === 1 ? 6 : level === 2 ? 9 : 13;
  const detail = level === 1 ? 4 : level === 2 ? 6 : 8;
  const stoneForm = (x, y, z, rx, ry, rz, color = gray) =>
    sphere(out, 'lion', p(u + x, y, v + z), [rz, ry, rx], color, n, detail);
  stoneForm(0, 2.38, -0.23, 0.29, 0.32, 0.51);
  stoneForm(0, 2.54, 0.12, 0.34, 0.5, 0.32, gray);
  stoneForm(shift, 2.92, 0.26, 0.243, 0.32, 0.28);
  stoneForm(0, 3.055, 0.375, 0.207, 0.106, 0.214, low);
  stoneForm(0, 3.128, 0.357, 0.21, 0.096, 0.238);
  stoneForm(0, 2.993, 0.423, 0.192, 0.079, 0.159, gray);
  for (const side of [-1, 1]) {
    stoneForm(side * 0.197, 2.175, 0.31, 0.099, 0.25, 0.12);
    stoneForm(side * 0.202, 2.013, 0.398, 0.112, 0.066, 0.161);
    stoneForm(side * 0.211, 2.156, -0.402, 0.12, 0.23, 0.19);
    if (level >= 2) {
      stoneForm(side * 0.145, 3.121, 0.16, 0.078, 0.077, 0.073);
      stoneForm(side * 0.137, 3.126, 0.458, 0.046, 0.027, 0.053, low);
    }
  }
  if (level < 2) return;
  for (let row = 0; row < 3; row++) {
    const r = 0.27 + row * 0.018;
    for (let k = 0; k < 7; k++) {
      const angle = (k - 3) * 0.356;
      const x = r * Math.sin(angle),
        z = 0.114 + r * Math.cos(angle);
      const y = 2.76 - row * 0.164 + (k % 2) * 0.028;
      const curl = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 5) * Math.PI * 1.68;
        const q = 0.043 * (1 - i / 7);
        return p(u + x + Math.cos(a) * q, y + Math.sin(a) * q, v + z + 0.027);
      });
      beamPath(out, 'lion', curl, 0.026, 0.029, low);
    }
  }
  beamPath(
    out,
    'lion',
    [
      [0.2, 2.22, -0.64],
      [0.16, 2.56, -0.67],
      [0.08, 2.68, -0.52],
      [0.014, 2.69, -0.39],
    ].map(([x, y, z]) => p(u + x, y, v + z)),
    0.065,
    0.069,
    gray,
  );
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  plinth(out, level);
  shrine(out, level);
  const entrance = halfV * 0.8;
  stair(out, 0, entrance, 1.48, level);
  guardian(out, -1.97, entrance + 1.04, false, level);
  guardian(out, 1.97, entrance + 1.04, true, level);
  if (level) {
    for (const side of [-1, 1]) stair(out, 0, halfU * 0.755, 1.2, level, side);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
