import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  // White-painted masonry: the long brick's own clay showed through its tint as pink.
  masonry: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  coping: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  guard: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  finial: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.54 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.41 },
};
const white = ['f1f0ec', 'f4f2ee', 'efefec', 'f5f4f0'].map(rgb);
const lime = rgb('f4f2ed'),
  trim = rgb('dcd9d2'),
  shadow = rgb('a29c8e');
const base = rgb('847c6d'),
  tile = rgb('8b5342'),
  rail = rgb('666966');
const glass = ['37474a', '435452', '4d605f', '3b4646', '314145'].map(rgb);
const gold = rgb('bd9852'),
  bright = rgb('cfad60'),
  dull = rgb('927847'),
  ink = rgb('463d2b');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const box = (a, b, c, d) => [xz(a, c), xz(a, d), xz(b, d), xz(b, c)];
const square = (x, z, w, d) => box(x - w, x + w, z - d, z + d);
const face = (ring, i) => wallFace(ring[i], ring[(i + 1) % ring.length]);
const [sw, nw, , ne, se] = site.outline;
const major = [nw, sw, se, ne];
const scaleTint = (c, v) => c.map((x) => Math.min(0.99, x * v));
const variation = (i, j) =>
  (((Math.imul(i + 134, 975823741) ^ Math.imul(j + 309, 429409841)) >>> 0) % 2311) / 2310;
const slab = (out, slot, r, lo, hi, c) =>
  extrude(withFootprintCaps(out), slot, r, lo, hi, c, { bottom: true });
const plate = (out, slot, f, u, v, y, t, depth, c) => {
  quad4(out, slot, f.P(u, y, depth), f.P(v, y, depth), f.P(v, t, depth), f.P(u, t, depth), c);
};
const wallTop = 5.66,
  wallBase = 0.24;
function paneSet(out, f, u, lo, w, h, level, salt, d = 0.057) {
  const grout = 0.079,
    baseDepth = d - 0.041;
  if (level === 0) {
    plate(out, 'glazing', f, u - w / 2, u + w / 2, lo, lo + h, d + 0.033, glass[salt % 5]);
    return;
  }
  fbox(
    out,
    'plaster',
    f,
    u - w / 2 - 0.077,
    u + w / 2 + 0.077,
    lo - 0.08,
    lo + h + 0.082,
    baseDepth,
    d + 0.031,
    trim,
    { bottom: true },
  );
  const rows = 2,
    cols = 3;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const left = u - w / 2 + x * (w / cols) + grout * 0.5,
        right = u - w / 2 + (x + 1) * (w / cols) - grout * 0.5;
      const bottom = lo + y * (h / rows) + grout * 0.5,
        top = lo + (y + 1) * (h / rows) - grout * 0.5;
      plate(
        out,
        'glazing',
        f,
        left,
        right,
        bottom,
        top,
        d + 0.033,
        scaleTint(glass[(x + y + salt) % 5], 0.89 + 0.18 * variation(x + y * 3, salt)),
      );
    }
  if (level < 2) return;
  fbox(
    out,
    'plaster',
    f,
    u - w / 2 - 0.11,
    u + w / 2 + 0.11,
    lo - 0.1,
    lo - 0.043,
    baseDepth,
    d + 0.105,
    white[salt % 4],
    { bottom: true },
  );
  if (level === 3) {
    for (let x = 1; x < cols; x++) {
      const v = u - w / 2 + x * (w / cols);
      fbox(out, 'plaster', f, v - 0.029, v + 0.029, lo, lo + h, d + 0.029, d + 0.061, trim);
    }
    fbox(
      out,
      'plaster',
      f,
      u - w / 2,
      u + w / 2,
      lo + h * 0.5 - 0.028,
      lo + h * 0.5 + 0.028,
      d + 0.029,
      d + 0.062,
      trim,
    );
  }
}
function gradeCrawl(out, f, level, salt) {
  if (level < 2) return;
  const n = Math.ceil(f.length / 1.5);
  for (let i = 0; i < n; i++) {
    const w = f.length / n,
      u = i * w + 0.063,
      v = (i + 1) * w - 0.092;
    const g = variation(i, salt);
    const y = wallBase + (g < 0.39 ? 0 : 0.028),
      h = 0.103 + 0.18 * g;
    if (g < 0.22) continue;
    plate(out, 'masonry', f, u, v, y, y + h, 0.012, scaleTint(white[salt % 4], 0.9 + 0.08 * g));
  }
}
function parapet(out, f, level, salt) {
  const n = level === 0 ? (salt % 2 === 1 ? 5 : 4) : salt % 2 === 1 ? 10 : 8;
  const bay = (f.length - 1.02) / n;
  const railStart = 0.51,
    railEnd = f.length - 0.51;
  fbox(
    out,
    'plaster',
    f,
    railStart,
    railEnd,
    wallTop - 0.11,
    wallTop + 0.17,
    -0.43,
    -0.008,
    white[salt % 4],
    { bottom: true },
  );
  for (let i = 0; i <= n; i++) {
    const u = railStart + bay * i;
    const prominent = i === 0 || i === n || ((salt === 1 || salt === 3) && i === 3);
    const w = prominent ? 0.45 : 0.275;
    const y = wallTop + (prominent ? 0.91 : 0.73);
    const lo = Math.max(0.037, u - w),
      hi = Math.min(f.length - 0.045, u + w);
    fbox(out, 'plaster', f, lo, hi, wallTop + 0.121, y, -0.44, -0.012, lime);
    if (level === 0) plate(out, 'coping', f, lo, hi, y - 0.071, y - 0.003, -0.008, tile);
    else
      fbox(out, 'coping', f, lo - 0.014, hi + 0.014, y - 0.007, y + 0.085, -0.48, 0.021, tile, {
        bottom: true,
      });
  }
  const rails = level === 0 ? [0.62] : [0.29, 0.486, 0.638];
  for (const h of rails)
    fbox(
      out,
      'guard',
      f,
      railStart,
      railEnd,
      wallTop + h,
      wallTop + h + 0.045,
      -0.18,
      -0.132,
      rail,
      { bottom: true },
    );
  if (level >= 2) {
    for (let i = 0; i < n; i++)
      for (const q of [0.36, 0.67]) {
        const u = railStart + bay * (i + q);
        fbox(
          out,
          'guard',
          f,
          u - 0.019,
          u + 0.019,
          wallTop + 0.155,
          wallTop + 0.663,
          -0.183,
          -0.142,
          rail,
        );
      }
  }
}
function approach(out, f, level, at) {
  const lo = 0.88,
    hi = 3.03,
    a = at - 0.68,
    b = at + 0.68;
  fbox(out, 'guard', f, a, b, lo, hi, -0.05, 0.017, glass[0], { bottom: true });
  for (const [u, v] of [
    [a - 0.112, a + 0.035],
    [b - 0.035, b + 0.113],
  ]) {
    fbox(out, 'plaster', f, u, v, lo - 0.1, hi + 0.1, -0.06, 0.121, trim, { bottom: true });
  }
  fbox(out, 'plaster', f, a - 0.13, b + 0.13, hi - 0.014, hi + 0.128, -0.06, 0.116, white[0], {
    bottom: true,
  });
  fbox(out, 'base', f, a - 0.28, b + 0.33, 0.12, lo - 0.01, -0.09, 1.44, base, { bottom: true });
  const from = b + 0.21,
    to = b + 5.85;
  const corners = [
    f.P(from, lo - 0.04, 0.055),
    f.P(to, 0.205, 0.055),
    f.P(to, 0.205, 1.43),
    f.P(from, lo - 0.04, 1.43),
  ];
  quad4(out, 'base', ...corners.toReversed(), base);
  quad4(out, 'base', f.P(from, 0.07, 1.43), f.P(to, 0.07, 1.43), corners[2], corners[3], base);
  if (level === 0) return;
  const height = (s) => lo - 0.04 - (Math.max(0, s - from) / (to - from)) * (lo - 0.245);
  const handrail = (u, y) => f.P(u, height(u) + y, 1.345);
  for (const y of [0.46, 0.92])
    beamPath(
      out,
      'guard',
      [handrail(a - 0.26, y), handrail(from, y), handrail(to, y)],
      0.05,
      0.05,
      rail,
    );
  const n = level === 1 ? 4 : 8;
  for (let i = 0; i <= n; i++) {
    const u = from + ((to - from) * i) / n;
    const y = height(u);
    fbox(out, 'guard', f, u - 0.023, u + 0.023, y, y + 0.94, 1.323, 1.371, rail);
  }
  if (level === 3) {
    fbox(out, 'guard', f, at - 0.035, at + 0.019, lo, hi, 0.014, 0.041, rail);
    fbox(out, 'finial', f, at + 0.1, at + 0.24, lo + 1.07, lo + 1.13, 0.016, 0.079, dull);
    fbox(out, 'guard', f, at - 0.12, at + 0.12, hi + 0.19, hi + 0.31, 0.084, 0.189, ink);
  }
}
function shelter(out, level) {
  slab(out, 'masonry', site.outline, -2.1, wallBase + 0.035, scaleTint(white[1], 0.92));
  slab(out, 'masonry', site.outline, wallBase, wallTop, white[1]);
  slab(
    out,
    'coping',
    square(0, 0, site.half[0] - 0.28, site.half[1] - 0.28),
    wallTop - 0.015,
    wallTop + 0.051,
    scaleTint(tile, 0.91),
  );
  for (let i = 0; i < 4; i++) {
    const f = face(major, i),
      long = i % 2 === 1,
      n = long ? 9 : 7;
    const width = long ? 2.14 : 2.09,
      period = (f.length - 2.03) / n;
    const sill = long ? 3.89 : 3.92;
    gradeCrawl(out, f, level, i);
    for (let k = 0; k < n; k++) {
      const u = 1.015 + period * (k + 0.5);
      paneSet(out, f, u, sill, width, 0.89, level, i * 17 + k);
    }
    parapet(out, f, level, i);
    if (i === 1) approach(out, f, level, f.length / 2 - 0.82);
  }
}
const lanternRings = [
  [5.69, 3.16, 2.81, 'coping', tile],
  [5.87, 3.09, 2.76, 'plaster', shadow],
  [6.06, 2.69, 2.41, 'plaster', white[1]],
  [8.1, 2.77, 2.45, 'plaster', trim],
  [8.26, 2.95, 2.65, 'plaster', lime],
  [8.41, 2.87, 2.53, 'plaster', white[3]],
];
function lantern(out, level) {
  const keep = level === 0 ? [0, 2, 5] : lanternRings.map((_, i) => i);
  for (const [j, i] of keep.entries()) {
    const [y, x, z, s, c] = lanternRings[i];
    const h = j === keep.length - 1 ? 8.53 : lanternRings[keep[j + 1]][0] + 0.022;
    slab(out, s, square(0, 0, x, z), y, h, c);
  }
  const ring = square(0, 0, 2.69, 2.41);
  for (let i = 0; i < 4; i++) {
    const f = face(ring, i);
    paneSet(out, f, f.length * 0.5, 6.26, 1.95, 0.97, level, 300 + i, 0.067);
    if (level === 0) continue;
    for (const u of [0.25, f.length * 0.3, f.length * 0.7, f.length - 0.25]) {
      fbox(out, 'plaster', f, u - 0.113, u + 0.113, 6.1, 8.13, -0.033, 0.122, lime, {
        bottom: true,
      });
      fbox(out, 'plaster', f, u - 0.177, u + 0.177, 7.93, 8.07, -0.025, 0.165, white[0], {
        bottom: true,
      });
      if (level >= 2)
        fbox(out, 'plaster', f, u - 0.197, u + 0.197, 8.065, 8.198, -0.026, 0.196, white[2]);
    }
  }
}
function wisdomEye(out, f, ctr, sign, level) {
  const at = ctr + sign * 0.14;
  const a = f.P(at - 0.105, 9.55, 0.013),
    b = f.P(at, 9.605, 0.018),
    c = f.P(at + 0.105, 9.552, 0.013),
    d = f.P(at, 9.527, 0.017);
  quad4(out, 'finial', a, d, c, b, ink);
  const q = f.P(at, 9.563, 0.026);
  tri(out, 'plaster', f.P(at - 0.069, 9.55, 0.023), f.P(at + 0.066, 9.55, 0.023), q, white[2]);
  if (level === 3)
    beamPath(
      out,
      'finial',
      [f.P(at - 0.095, 9.623, 0.02), f.P(at, 9.653, 0.028), f.P(at + 0.095, 9.627, 0.02)],
      0.021,
      0.017,
      ink,
    );
}
function stupa(out, level) {
  const n = [6, 14, 22, 32][level],
    view = level === 0 ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6];
  const dome = [
    [8.51, 2.16, 1.92],
    [8.58, 2.18, 1.95],
    [8.77, 1.93, 1.74],
    [8.97, 1.65, 1.53],
    [9.11, 1.23, 1.15],
    [9.2, 0.82, 0.75],
    [9.23, 0.43, 0.39],
  ];
  lathe(
    out,
    'plaster',
    xz(0, 0),
    view.map((i) => dome[i]),
    n,
    lime,
  );
  slab(out, 'finial', square(0, 0, 0.324, 0.329), 9.215, 9.73, gold);
  slab(out, 'finial', square(0, 0, 0.373, 0.37), 9.681, 9.778, bright);
  if (level >= 2) {
    const ring = square(0, 0, 0.324, 0.329);
    for (let i = 0; i < 4; i++) {
      const f = face(ring, i);
      for (const sign of [-1, 1]) wisdomEye(out, f, f.length * 0.5, sign, level);
    }
  }
  const foot = [
    [9.754, 0.328, 0.328],
    [9.844, 0.384, 0.384],
    [9.944, 0.31, 0.31],
    [10.032, 0.246, 0.246],
  ];
  lathe(out, 'finial', xz(0, 0), foot, n, gold);
  const nRings = [4, 8, 10, 12][level];
  for (let j = 0; j < nRings; j++) {
    const q = j / nRings,
      y = 10.026 + 1.34 * q,
      step = 1.34 / nRings;
    const r = 0.244 - 0.166 * q;
    lathe(
      out,
      'finial',
      xz(0, 0),
      [
        [y, r, r],
        [y + step * 0.36, r * 0.993, r * 0.993],
        [y + step * 0.39, r * 1.11, r * 1.11],
        [y + step * 0.65, r * 0.88, r * 0.88],
        [y + step + 0.008, r * 0.84, r * 0.84],
      ],
      n,
      j % 3 === 0 ? bright : j % 3 === 1 ? gold : dull,
      { capTop: false },
    );
  }
  lathe(
    out,
    'finial',
    xz(0, 0),
    [
      [11.351, 0.078, 0.078],
      [11.435, 0.232, 0.232],
      [11.5, 0.263, 0.263],
      [11.577, 0.219, 0.219],
      [11.68, 0.159, 0.159],
      [11.84, 0.09, 0.09],
      [11.94, 0.031, 0.031],
      [12.034, 0, 0],
    ],
    n,
    bright,
    { capBottom: true },
  );
  if (level === 3) {
    for (const [x, z] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const p = [
        [x * 0.236, 11.5, z * 0.236],
        [x * 0.159, 11.75, z * 0.159],
        [x * 0.067, 11.9, z * 0.067],
        [0, 11.993, 0],
      ];
      beamPath(out, 'finial', p.map(world), 0.025, 0.028, gold);
    }
  }
}
function build(out, level) {
  shelter(out, level);
  lantern(out, level);
  stupa(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
