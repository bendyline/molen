import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  wood: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.89 },
};
const c = {
  white: rgb('eeeae0'),
  chalk: rgb('ddd9cd'),
  offWhite: rgb('e5e1d6'),
  mint: rgb('b2c4ae'),
  blue: rgb('5b779d'),
  darkBlue: rgb('485f80'),
  warm: rgb('aa6954'),
  steel: rgb('6d756d'),
  gray: rgb('b1b3ac'),
  pave: rgb('b9b7ac'),
  brown: rgb('7d7060'),
  glass: rgb('6c858d'),
  lightGlass: rgb('87999c'),
  darkGlass: rgb('596e73'),
  door: rgb('786753'),
  ochre: rgb('be9c59'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotated = (out) => ({
  addQuad(slot, ref, p, n, uv, color) {
    out.addQuad(slot, ref, p.map(W), W(n), uv, color);
  },
  addTriangle(slot, ref, p, n, uv, color) {
    out.addTriangle(slot, ref, p.map(W), W(n), uv, color);
  },
});
const L = -12.28,
  R = 12.69,
  E = -3.625,
  B = 1.545,
  ground = -1.42,
  upper = 2.53,
  deck = 7.44;
const bays = [-9.06, -6.1, -3.08, -0.099, 2.92, 5.91, 8.89, 11.88];
const uv = [
  [0.17, 0.21],
  [0.83, 0.21],
  [0.83, 0.82],
  [0.17, 0.82],
];
function face(out, slot, f, a, b, lo, hi, d, color) {
  const points = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot === 'glass')
    out.addQuad(slot, 'metric:uv', points, [f.normal[0], 0, f.normal[1]], uv, color);
  else quad4(out, slot, ...points, color);
}
function pane(out, f, a, b, lo, hi, detail, depth = -0.12) {
  const width = b - a,
    n =
      detail === 0
        ? Math.max(2, Math.floor(width / 2.5))
        : detail === 1
          ? Math.ceil(width / 1.45)
          : Math.ceil(width / (detail === 2 ? 0.85 : 0.69));
  const increment = width / n;
  face(out, 'wall', f, a, b, lo, hi, depth - 0.07, c.brown);
  for (let k = 0; k < n; k++) {
    const x = a + k * increment,
      X = x + increment,
      shade = k % 7 === 4 ? c.lightGlass : k % 5 === 2 ? c.darkGlass : c.glass;
    face(out, 'glass', f, x + 0.024, X - 0.022, lo + 0.031, hi - 0.031, depth, shade);
    if (detail >= 1) face(out, 'metal', f, x - 0.01, x + 0.022, lo, hi, depth + 0.016, c.brown);
    if (detail >= 2 && k % 5 === 3)
      face(
        out,
        'metal',
        f,
        x + 0.032,
        X - 0.04,
        lo + (hi - lo) * 0.43,
        lo + (hi - lo) * 0.43 + 0.02,
        depth + 0.018,
        c.steel,
      );
  }
  for (const y of [lo, hi - 0.039])
    fbox(out, 'wall', f, a, b, y, y + 0.041, depth - 0.016, 0.015, c.brown);
}
function bandWall(out, f, a, b, lo, hi, bands, detail, color) {
  let y = lo;
  for (const [l, h, from, to] of bands) {
    face(out, 'wall', f, a, b, y, l, 0, color);
    if (from - a > 0.01) face(out, 'wall', f, a, from, l, h, 0, color);
    if (b - to > 0.01) face(out, 'wall', f, to, b, l, h, 0, color);
    pane(out, f, from, to, l, h, detail);
    y = h;
  }
  if (hi - y > 0.008) face(out, 'wall', f, a, b, y, hi, 0, color);
}
function trimRail(out, f, a, b, y, detail, color = c.steel) {
  const n = detail === 0 ? 4 : detail === 1 ? 9 : Math.ceil((b - a) / 0.58);
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    face(out, 'metal', f, x - 0.014, x + 0.014, y, y + 0.91, 0.012, color);
  }
  for (const h of detail < 2 ? [0.14, 0.9] : [0.075, 0.36, 0.65, 0.9])
    face(out, 'metal', f, a, b, y + h, y + h + 0.031, 0.015, color);
}
function eastFront(out, detail) {
  const main = wallFace([R, E], [L, E]),
    len = main.length;
  bandWall(out, main, 0, len, upper, deck, [[4.91, 6.13, 1.42, len - 1.38]], detail, c.white);
  // The original shaded ground floor stands behind its independent row of narrow blue columns.
  abox(out, 'roof', [L, upper - 0.235, E], [R, upper, B], c.chalk);
  const porch = wallFace([R - 0.06, E + 2.53], [L + 0.06, E + 2.53]);
  bandWall(
    out,
    porch,
    0,
    porch.length,
    -0.58,
    upper - 0.22,
    [[0.77, 1.79, 2.25, porch.length - 2.12]],
    detail,
    c.mint,
  );
  for (const x of bays) {
    const y = 0.04 - (x / R) * 0.54;
    abox(
      out,
      'metal',
      [x - 0.087, y - 0.19, E + 0.19],
      [x + 0.09, upper - 0.22, E + 0.372],
      c.blue,
    );
  }
  for (const [lo, hi] of [
    [L, -0.02],
    [0.02, R],
  ]) {
    const y = lo < 0 ? 0.16 : -0.49;
    abox(out, 'roof', [lo, y - 0.19, E + 0.045], [hi, y, B + 0.007], c.pave);
  }
  for (const x of [-8.5, 5.71]) {
    const pf = wallFace([x + 0.4, E + 2.49], [x - 0.54, E + 2.49]);
    fbox(
      out,
      'wood',
      pf,
      0,
      pf.length,
      x < 0 ? 0.035 : -0.29,
      x < 0 ? 2.09 : 1.97,
      -0.029,
      0.084,
      x < 0 ? c.warm : c.door,
    );
    if (detail >= 2) fbox(out, 'metal', pf, 0.61, 0.738, 1.03, 1.086, 0.086, 0.104, c.steel);
  }
}
function endWalls(out, detail) {
  for (const [f, isSouth] of [
    [wallFace([R, B], [R, E]), true],
    [wallFace([L, E], [L, B]), false],
  ]) {
    if (isSouth) {
      const split = f.length * 0.49;
      face(out, 'wall', f, 0, split, ground, deck, 0, c.mint);
      bandWall(
        out,
        f,
        split,
        f.length,
        upper,
        deck,
        [[4.49, 5.62, split + 0.38, f.length - 0.61]],
        detail,
        c.white,
      );
      for (const y of [0.48, 3.66, 6.25])
        pane(out, f, 0.17, split - 0.08, y, y + 0.77, detail, 0.019);
      fbox(out, 'wall', f, split - 0.036, split + 0.055, ground, deck + 0.79, -0.1, 0.1, c.chalk);
      const low = wallFace([R - 2.4, E + 2.53], [R - 2.4, E + 0.37]);
      fbox(out, 'wall', low, 0, low.length, -0.59, upper - 0.226, -0.07, 0.05, c.warm);
      if (detail >= 1)
        trimRail(
          out,
          wallFace([R + 0.001, E + 2.43], [R + 0.001, E + 0.34]),
          0.01,
          2.06,
          -0.5,
          detail,
          c.darkBlue,
        );
    } else {
      bandWall(
        out,
        f,
        0,
        f.length,
        ground,
        deck,
        [[4.96, 5.87, 1.14, f.length - 1.55]],
        detail,
        c.white,
      );
    }
  }
}
function westWings(out, detail) {
  const full = wallFace([L, B], [R, B]);
  bandWall(
    out,
    full,
    0,
    full.length,
    ground,
    deck,
    [
      [0.74, 1.71, 0.26, full.length - 0.24],
      [3.89, 4.85, 0.29, full.length - 0.28],
      [5.87, 6.7, 0.41, full.length - 0.39],
    ],
    detail,
    c.white,
  );
  for (const [a, b, reach] of [
    [-9.51, -6.47, 6.72],
    [4.12, 7.28, 6.84],
  ]) {
    abox(out, 'roof', [a, deck - 0.11, B], [b, deck, reach], c.pave);
    for (const [f, long] of [
      [wallFace([a, B], [a, reach]), true],
      [wallFace([a, reach], [b, reach]), false],
      [wallFace([b, reach], [b, B]), true],
    ]) {
      const w = f.length;
      bandWall(
        out,
        f,
        0,
        w,
        ground,
        deck,
        [
          [0.55, 1.55, 0.13, w - 0.18],
          [3.61, 4.54, 0.21, w - 0.21],
          [6.25, 7.11, 0.22, w - 0.24],
        ],
        detail,
        c.offWhite,
      );
      if (long && detail >= 1) {
        const pos = w * 0.68;
        fbox(out, 'wood', f, pos - 0.34, pos + 0.36, -0.15, 2.12, -0.042, 0.025, c.ochre);
      }
    }
  }
}
function terrace(out, detail) {
  abox(out, 'roof', [L, deck - 0.165, E], [R, deck, B], c.pave);
  // Low open lookout edged by white parapets and the authentic blue transverse wall.
  for (const [a, b] of [
    [L, -0.11],
    [0.11, R],
  ]) {
    abox(out, 'wall', [a, deck, E], [b, deck + 0.68, E + 0.18], c.white);
    if (detail >= 1)
      trimRail(
        out,
        wallFace([b, E + 0.05], [a, E + 0.05]),
        0.11,
        b - a - 0.11,
        deck + 0.68,
        detail,
        c.gray,
      );
  }
  const start = R - 6.33;
  abox(out, 'wall', [R - 0.29, deck, E + 0.16], [R + 0.021, 10.13, B + 0.012], c.white);
  abox(out, 'wall', [L + 0.1, deck, B - 0.24], [0.36, deck + 0.81, B + 0.035], c.white);
  abox(out, 'wall', [0.52, deck, B - 0.24], [R - 0.29, deck + 0.84, B + 0.035], c.white);
  abox(out, 'wall', [start, deck, E + 1.83], [start + 0.153, 9.35, B - 0.19], c.blue);
  abox(out, 'roof', [start + 0.007, 9.19, E + 0.21], [R - 0.276, 9.37, E + 2.01], c.white);
  for (const x of [start + 0.36, R - 2.88]) {
    abox(out, 'metal', [x - 0.05, deck, E + 1.79], [x + 0.053, 9.21, E + 1.875], c.darkBlue);
  }
  for (const [a, b] of [
    [-9.51, -6.45],
    [4.12, 7.28],
  ]) {
    abox(out, 'wall', [a, deck - 0.01, B + 0.14], [b, 9.01, B + 2.18], c.white);
    abox(out, 'roof', [a - 0.026, 8.97, B + 0.097], [b + 0.023, 9.077, B + 2.22], c.chalk);
  }
  if (detail >= 2) {
    const tile = wallFace([R - 0.31, E + 0.22], [start + 0.07, E + 0.22]);
    for (let i = 0.47; i < tile.length; i += 0.53)
      fbox(out, 'roof', tile, i - 0.009, i + 0.009, deck + 0.002, deck + 0.005, -1.48, 0, c.gray);
  }
}
function build(out, detail) {
  const model = rotated(out);
  eastFront(model, detail);
  endWalls(model, detail);
  westWings(model, detail);
  terrace(model, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  const model = rotated(out);
  abox(model, 'wall', [L, upper, E], [R, deck, B], c.white);
  const front = wallFace([R, E], [L, E]);
  face(model, 'glass', front, 1.42, front.length - 1.38, 4.91, 6.13, 0.014, c.glass);
  const rear = wallFace([L, B], [R, B]);
  for (const [lo, hi] of [
    [3.89, 4.85],
    [5.87, 6.7],
  ])
    face(model, 'glass', rear, 0.29, rear.length - 0.28, lo, hi, 0.014, c.glass);
  abox(model, 'wall', [L, ground, E + 2.53], [R, upper, B], c.mint);
  for (const x of bays)
    abox(model, 'metal', [x - 0.087, -0.62, E + 0.19], [x + 0.09, upper, E + 0.372], c.blue);
  for (const [a, b, z] of [
    [-9.51, -6.47, 6.72],
    [4.12, 7.28, 6.84],
  ]) {
    abox(model, 'wall', [a, ground, B], [b, deck, z], c.offWhite);
    const wing = wallFace([a, z], [b, z]);
    for (const [lo, hi] of [
      [3.61, 4.54],
      [6.25, 7.11],
    ])
      face(model, 'glass', wing, 0.19, wing.length - 0.21, lo, hi, 0.013, c.glass);
  }
  terrace(model, 0);
}, { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
