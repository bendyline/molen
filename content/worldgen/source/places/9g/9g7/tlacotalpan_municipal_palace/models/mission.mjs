import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.87 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  door: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  floor: { slot: 'foundation', graph: 'tile_flat', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Historic window and shaded recesses',
    roughness: 0.77,
  },
};
const [limed, warm, roseLight, iron, pane] = ['e4dcc4', 'c4baa4', 'e6dfc6', '6d7774', '4c4c45'].map(
  rgb,
);
const { east, south } = site.axes;
const { frontZ, left, right } = site;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const edge = (a, b) => wallFace(Q(a), Q(b));
const poly = (o, slot, coords, y, h, c) =>
  extrude(withFootprintCaps(o), slot, outwardRing(coords.map(Q)), y, h, c, { bottom: true });
const slab = (o, slot, x0, x1, z0, z1, y, h, c) =>
  poly(
    o,
    slot,
    [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ],
    y,
    h,
    c,
  );
const strip = (o, slot, f, u, v, y, h, d, dd, c) =>
  fbox(o, slot, f, u, v, y, h, d, dd, c, { bottom: true });
const face = (o, slot, f, u, v, y, h, d, c) =>
  quad4(o, slot, f.P(u, y, d), f.P(v, y, d), f.P(v, h, d), f.P(u, h, d), c);

function arch(o, f, cx, half, base, spring, top, level, tint, depth) {
  const left = cx - half,
    right = cx + half;
  face(o, 'plaster', f, 0, left, base, top, 0, tint);
  face(o, 'plaster', f, right, f.length, base, top, 0, tint);
  const curve = roundArch(half, [2, 4, 7, 11][level]);
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'plaster',
      f.P(cx + a, spring + y),
      f.P(cx + b, spring + h),
      f.P(cx + b, top),
      f.P(cx + a, top),
      tint,
    );
    if (level >= 1)
      quad4(
        o,
        'limestone',
        f.P(cx + b, spring + h),
        f.P(cx + a, spring + y),
        f.P(cx + a, spring + y, -depth),
        f.P(cx + b, spring + h, -depth),
        warm,
      );
  }
  if (level === 0) return curve;
  for (const [u, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const j = [f.P(u, base), f.P(u, base, -depth), f.P(u, spring, -depth), f.P(u, spring)];
    quad4(o, 'limestone', ...(sign < 0 ? j : j.toReversed()), warm);
  }
  return curve;
}

function archBorder(o, f, cx, half, base, spring, curve, level, rim, material) {
  const scale = 1 + rim / half;
  const d = 0.079;
  for (const [a, b] of [
    [cx - half - rim, cx - half],
    [cx + half, cx + half + rim],
  ]) {
    strip(o, 'trim', f, a, b, base, spring, -0.026, d, material);
  }
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'trim',
      f.P(cx + a, spring + y, d),
      f.P(cx + b, spring + h, d),
      f.P(cx + b * scale, spring + h * scale, d + 0.018),
      f.P(cx + a * scale, spring + y * scale, d + 0.018),
      level >= 2 && i % 3 === 0 ? roseLight : material,
    );
  }
}

function thinWindow(o, f, u, y, w, h, level, color = limed) {
  opening(o, f, u, y, w, h, {
    head: 'round',
    frameWidth: level >= 2 ? 0.102 : 0.065,
    frameSlot: 'trim',
    glassSlot: 'glass',
    frame: color,
    glass: pane,
    d: 0.045,
  });
}

const blue = rgb('80aebc'),
  deeper = rgb('648ca0'),
  stone = rgb('c3b9a1'),
  cream = rgb('eee3cd');
const glaze = rgb('526266'),
  sienna = rgb('724332'),
  orange = rgb('a67453'),
  red = rgb('a05e44'),
  ochre = rgb('b99b61');
const slabZ = -7.264,
  porchRear = frontZ - 2.16,
  deck = 3.68,
  eaves = 7.88,
  W = right - left;
const entry = edge([left, frontZ], [right, frontZ]);
const centers = Array.from({ length: 9 }, (_, i) => (W * (i + 0.5)) / 9);
const trim = (o, slot, f, p, width, d, c) =>
  beamPath(
    o,
    slot,
    p.map(([x, y]) => f.P(x, y, d)),
    width,
    width * 0.7,
    c,
  );
const turn = (o, slot, c, profile, n, color, opts) =>
  lathe(
    o,
    slot,
    Q(c),
    profile.map(([y, r]) => [y, r, r]),
    n,
    color,
    opts,
  );

function outerShell(o, level) {
  slab(o, 'limestone', left, right, slabZ, frontZ + 0.056, -0.53, 0.18, stone);
  const open = 1.19,
    inner = porchRear - 4.41;
  const shell = [
    [left, slabZ],
    [right, slabZ],
    [right, porchRear],
    [open, porchRear],
    [open, inner],
    [-open, inner],
    [-open, porchRear],
    [left, porchRear],
  ];
  poly(o, 'plaster', shell, 0.12, deck, blue);
  slab(o, 'plaster', left, right, slabZ, frontZ - 0.129, deck - 0.11, eaves, blue);
  for (const [a, b] of [
    [
      [right, frontZ],
      [right, porchRear],
    ],
    [
      [left, porchRear],
      [left, frontZ],
    ],
  ]) {
    const f = edge(a, b);
    face(o, 'plaster', f, 0, f.length, 0.125, deck, 0, blue);
  }
  slab(o, 'floor', left, right, porchRear - 0.03, frontZ + 0.063, 0.103, 0.166, red);
  const rear = edge([right, slabZ], [left, slabZ]);
  for (const [y, h] of [
    [3.71, 0.151],
    [7.47, 0.24],
  ]) {
    strip(o, 'limestone', rear, 0, rear.length, y, y + h, -0.028, 0.141, cream);
  }
  if (level >= 1) {
    for (const [i, u] of centers.entries()) {
      if (level === 1 && i % 2 === 1) continue;
      opening(o, rear, u, 4.15, 1.22, 2.39, {
        head: 'flat',
        frameWidth: level >= 2 ? 0.092 : 0,
        frameSlot: 'trim',
        glassSlot: 'glass',
        frame: limed,
        glass: glaze,
        d: 0.041,
        mullions: level >= 2 ? 1 : 0,
      });
      if (level >= 2)
        opening(o, rear, u, 0.19, 1.22, 2.94, {
          head: 'round',
          frameWidth: 0.064,
          frameSlot: 'limestone',
          glassSlot: 'door',
          frame: stone,
          glass: sienna,
          d: 0.042,
        });
    }
  }
  const ridge = 8.99;
  const bottom = [
    [left - 0.05, slabZ - 0.07],
    [right + 0.05, slabZ - 0.07],
    [right + 0.05, frontZ + 0.12],
    [left - 0.05, frontZ + 0.12],
  ];
  const apex = [
    [-7.63, -0.1],
    [7.73, -0.1],
  ];
  const near = [
    P(bottom[3][0], eaves, bottom[3][1]),
    P(bottom[2][0], eaves, bottom[2][1]),
    P(apex[1][0], ridge, apex[1][1]),
    P(apex[0][0], ridge, apex[0][1]),
  ];
  const far = [
    P(bottom[1][0], eaves, bottom[1][1]),
    P(bottom[0][0], eaves, bottom[0][1]),
    P(apex[0][0], ridge, apex[0][1]),
    P(apex[1][0], ridge, apex[1][1]),
  ];
  quad4(o, 'roof', ...near, red);
  quad4(o, 'roof', ...far, red);
  tri(
    o,
    'roof',
    P(bottom[2][0], eaves, bottom[2][1]),
    P(bottom[1][0], eaves, bottom[1][1]),
    P(apex[1][0], ridge, apex[1][1]),
    red,
  );
  tri(
    o,
    'roof',
    P(bottom[0][0], eaves, bottom[0][1]),
    P(bottom[3][0], eaves, bottom[3][1]),
    P(apex[0][0], ridge, apex[0][1]),
    red,
  );
  if (level >= 2) {
    const n = level === 2 ? 13 : 30;
    for (const front of [true, false]) {
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1),
          x = left + (right - left) * t,
          xx = apex[0][0] + (apex[1][0] - apex[0][0]) * t;
        beam(
          o,
          'roof',
          P(x, eaves + 0.013, front ? frontZ + 0.09 : slabZ - 0.02),
          P(xx, ridge + 0.01, -0.1),
          0.042,
          0.035,
          i % 5 === 1 ? orange : red,
        );
      }
    }
  }
}

function gallery(o, level) {
  const L = W / 9;
  for (const [i, u] of centers.entries()) {
    const F = { length: L, P: (x, y, d) => entry.P(i * L + x, y, d) };
    const half = i === 4 ? 1.03 : 1.008,
      spring = 2.34,
      iTop = deck + 0.017;
    const curve = arch(o, F, L * 0.5, half, 0.15, spring, iTop, level, blue, 0.39);
    if (level >= 2 && i === 4)
      archBorder(o, F, L * 0.5, half, 0.21, spring, curve, level, 0.09, cream);
    const rear = edge([left, porchRear], [right, porchRear]);
    if (i === 4 || level === 0) continue;
    opening(o, rear, u, 0.21, 1.69, 2.31, {
      head: 'flat',
      frameWidth: level >= 2 ? 0.096 : 0.029,
      frameSlot: 'trim',
      glassSlot: 'door',
      frame: stone,
      glass: sienna,
      d: 0.081,
    });
    if (level >= 2) {
      for (const x of [u - 0.42, u, u + 0.42])
        face(o, 'door', rear, x - 0.026, x + 0.023, 0.28, 2.42, 0.092, sienna);
      for (const y of [0.91, 1.59, 2.24])
        face(o, 'door', rear, u - 0.685, u + 0.688, y - 0.035, y + 0.035, 0.092, sienna);
    }
  }
  for (let i = 0; i <= 9; i++) {
    const x = i * L,
      a = Math.max(0.003, x - 0.278),
      b = Math.min(entry.length - 0.002, x + 0.276);
    strip(o, 'limestone', entry, a, b, 0.157, 2.38, -0.348, 0.068, cream);
    if (level >= 1) {
      for (const [y, h, p] of [
        [0.154, 0.17, 0.092],
        [2.16, 0.066, 0.106],
        [2.38, 0.081, 0.107],
        [3.61, 0.12, 0.086],
      ]) {
        strip(o, 'limestone', entry, a, b, y, y + h, -0.217, p, limed);
      }
    }
    if (level >= 2) {
      for (const y of [0.5, 0.83, 1.16, 1.49, 1.83, 2.08])
        face(o, 'trim', entry, a + 0.015, b - 0.014, y, y + 0.014, 0.071, stone);
    }
  }
  for (const [y, h, d] of [
    [3.68, 0.213, 0.19],
    [3.89, 0.11, 0.26],
    [4.0, 0.11, 0.16],
  ]) {
    if (level === 0 && y === 4.0) continue;
    strip(o, 'limestone', entry, 0, entry.length, y, y + h, -0.23, d, limed);
  }
}

function balcony(o, f, u, y, level) {
  const a = u - 0.94,
    b = u + 0.94;
  strip(o, 'limestone', f, a - 0.084, b + 0.083, y - 0.091, y, -0.04, 0.484, cream);
  if (level === 0) return;
  const z = 0.412,
    h = 0.69;
  for (const k of [y + 0.087, y + 0.622]) {
    beam(o, 'metal', f.P(a, k, z), f.P(b, k, z), 0.041, 0.043, cream);
  }
  const n = level === 1 ? 4 : 9;
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    beam(o, 'metal', f.P(x, y + 0.093, z), f.P(x, y + h, z), 0.023, 0.028, cream);
    if (level >= 2 && i < n) {
      const w = (b - a) / n,
        u = x + 0.5 * w;
      trim(
        o,
        'metal',
        f,
        [
          [u - w * 0.27, y + 0.24],
          [u - 0.013, y + 0.17],
          [u + w * 0.27, y + 0.24],
          [u, y + 0.31],
          [u - w * 0.27, y + 0.24],
        ],
        0.022,
        z + 0.006,
        cream,
      );
    }
  }
}
function topWindow(o, f, u, main, level) {
  const half = main ? 1.001 : 0.842,
    y = 4.17,
    h = main ? 2.77 : 2.52,
    d = 0.048;
  opening(o, f, u, y, half * 2, h, {
    head: main ? 'round' : 'flat',
    frameWidth: level >= 2 ? 0.103 : level === 1 ? 0.067 : 0,
    frameSlot: 'door',
    glassSlot: 'glass',
    frame: sienna,
    glass: glaze,
    d,
    mullions: level >= 1 ? 2 : 0,
    transoms: level >= 2 ? 3 : level === 1 ? 1 : 0,
  });
  balcony(o, f, u, 4.051, level);
  if (level < 1) return;
  if (!main) {
    const z = 7.03;
    strip(
      o,
      'limestone',
      f,
      u - half - 0.124,
      u + half + 0.126,
      z - 0.12,
      z - 0.038,
      0.012,
      0.19,
      cream,
    );
    const n = level === 1 ? 4 : 8;
    const shape = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [u + (2 * t - 1) * (half + 0.121), z + 0.2 * Math.sin(Math.PI * t)];
    });
    for (let i = 1; i < shape.length; i++) {
      const [a, y] = shape[i - 1],
        [b, h] = shape[i];
      quad4(
        o,
        'limestone',
        f.P(a, z - 0.05, 0.083),
        f.P(b, z - 0.05, 0.083),
        f.P(b, h, 0.115),
        f.P(a, y, 0.115),
        cream,
      );
    }
  }
  if (level >= 2) {
    for (const sign of [-1, 1]) {
      const c = u + sign * 0.22;
      face(o, 'glass', f, c - 0.147, c + 0.096, y + 0.18, y + h - 0.2, d + 0.015, rgb('b7b8a6'));
    }
  }
}
function upper(o, level) {
  const f = entry,
    c = W * 0.5,
    L = W / 9;
  face(o, 'plaster', f, 0, W, deck, eaves, 0, blue);
  if (level > 0) {
    for (let i = 0; i <= 9; i++) {
      const x = i * L,
        a = Math.max(0.015, x - 0.162),
        b = Math.min(W - 0.016, x + 0.162);
      strip(o, 'limestone', f, a, b, 4.1, 7.46, 0.012, 0.139, cream);
      strip(o, 'limestone', f, a, b, 7.37, 7.59, 0.016, 0.199, limed);
      if (level >= 2) {
        const u = (a + b) / 2,
          w = (b - a) * 0.32;
        trim(
          o,
          'trim',
          f,
          [
            [u, 4.62],
            [u + w, 4.75],
            [u + w, 6.63],
            [u, 6.83],
            [u - w, 6.64],
            [u - w, 4.77],
            [u, 4.62],
          ],
          0.038,
          0.148,
          ochre,
        );
      }
    }
  }
  for (const [i, u] of centers.entries()) {
    if (level === 0 && i % 2 === 1) continue;
    topWindow(o, f, u, i === 4, level);
  }
  for (const [y, h, d] of [
    [7.54, 0.134, 0.229],
    [7.67, 0.17, 0.183],
    [7.84, 0.12, 0.205],
  ]) {
    if (level === 0 && y === 7.67) continue;
    strip(o, 'limestone', f, 0, W, y, y + h, -0.114, d, cream);
  }
  const span = 2.77,
    n = [4, 6, 12, 17][level];
  const profile = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [c + (2 * t - 1) * span, 7.93 + 1.07 * Math.sin(Math.PI * t)];
  });
  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, h] = profile[i];
    quad4(o, 'plaster', f.P(a, 7.847), f.P(b, 7.847), f.P(b, h), f.P(a, y), blue);
    quad4(
      o,
      'plaster',
      f.P(b, 7.847, -0.37),
      f.P(a, 7.847, -0.37),
      f.P(a, y, -0.37),
      f.P(b, h, -0.37),
      deeper,
    );
    quad4(o, 'limestone', f.P(a, y), f.P(b, h), f.P(b, h, -0.37), f.P(a, y, -0.37), cream);
  }
  if (level >= 1) trim(o, 'limestone', f, profile, 0.123, 0.161, cream);
  const [x, z] = [0, frontZ + 0.053],
    h = 8.93;
  turn(
    o,
    'limestone',
    [x, z],
    [
      [h, 0.25],
      [h + 0.12, 0.252],
      [h + 0.34, 0.183],
      [h + 0.48, 0.055],
    ],
    level === 0 ? 5 : 9,
    limed,
    {},
  );
  if (level >= 2) {
    const steps = 18;
    const emblem = Array.from({ length: steps }, (_, i) => {
      const a = (2 * Math.PI * i) / steps;
      return f.P(c + Math.cos(a) * 0.211, h + 0.224 + Math.sin(a) * 0.205, 0.339);
    });
    fan(o, 'trim', emblem, ochre);
    face(o, 'trim', f, c - 0.092, c + 0.092, h + 0.19, h + 0.262, 0.349, red);
  }
}

export function buildLevel(out, level) {
  outerShell(out, level);
  gallery(out, level);
  upper(out, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
