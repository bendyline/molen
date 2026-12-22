import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  structure: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.97 },
  cap: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.77 },
  fenestration: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  door: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.9 },
  tile: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
};
const c = {
  creamy: rgb('ded7c5'),
  concrete: rgb('c6c0ad'),
  pale: rgb('e9e1cd'),
  shadow: rgb('a7a18f'),
  dark: rgb('6b6c61'),
  granite: rgb('a1947c'),
  grit: rgb('ad9b7e'),
  brown: rgb('998267'),
  stone: rgb('c2ae91'),
  glass: rgb('677f84'),
  paleGlass: rgb('77939b'),
  timber: rgb('997c52'),
  metal: rgb('737670'),
  teal: rgb('6b8c74'),
  ochre: rgb('cbb654'),
  white: rgb('ede8d5'),
  pink: rgb('a07966'),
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
const baseline = -1.45,
  transfer = 3.23,
  up = 14.54,
  frontZ = 14.49;
const L = -39.37,
  R = 42.74,
  backZ = 2.264;
const front = wallFace([L, frontZ], [R, frontZ]);
const back = wallFace([R, backZ], [L, backZ]);
const endR = wallFace([R, frontZ], [R, backZ]);
const endL = wallFace([L, backZ], [L, frontZ]);
const uv = [
  [0.17, 0.21],
  [0.83, 0.21],
  [0.83, 0.82],
  [0.17, 0.82],
];
function face(out, slot, F, a, b, y0, y1, d, color) {
  if (b - a < 0.005 || y1 - y0 < 0.005) return;
  const P = [F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d)];
  if (slot === 'glass') out.addQuad(slot, 'metric:uv', P, [F.normal[0], 0, F.normal[1]], uv, color);
  else quad4(out, slot, ...P, color);
}
function roof(out, ring, y, color, top = true) {
  const ids = earcut(ring.flat()),
    p = (a) => [a[0], y, a[1]];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
    const [l, r] = cross < 0 === top ? [b, d] : [d, b];
    tri(out, 'cap', p(a), p(l), p(r), color);
  }
}
function mass(out, ring, base, top, wall, upper) {
  const p = outwardRing(ring);
  for (let i = 0; i < p.length; i++) {
    const f = wallFace(p[i], p[(i + 1) % p.length]);
    face(out, 'stone', f, 0, f.length, base, top, 0, wall);
  }
  roof(out, p, top, upper);
}
function longBay(out, detail, F) {
  const begin = 1.22,
    end = F.length - 2.29,
    span = end - begin;
  const cells = detail === 0 ? 10 : detail === 1 ? 15 : 20,
    W = span / cells;
  const bands = [
    [4.3, 7.2],
    [7.7, 10.43],
    [10.94, 13.94],
  ];
  for (const [row, [lo, hi]] of bands.entries()) {
    fbox(out, 'structure', F, begin - 0.115, end + 0.095, hi, hi + 0.29, -0.92, 0.12, c.pale, {
      bottom: true,
    });
    fbox(out, 'structure', F, begin - 0.13, end + 0.13, lo - 0.21, lo, -0.94, 0.16, c.creamy, {
      bottom: true,
    });
    face(out, 'structure', F, begin, end, lo - 0.18, hi + 0.18, -1.39, c.shadow);
    for (let j = 0; j < cells; j++) {
      const a = begin + j * W,
        b = a + W,
        ylo = lo + 0.05,
        yhi = hi - 0.087;
      const revealW = detail === 0 ? 0.045 : 0.13;
      const s = a + revealW,
        t = b - revealW;
      const shade = (j + row) % 5 === 0 ? c.paleGlass : c.glass;
      face(out, 'glass', F, s, t, ylo, yhi, -1.02, shade);
      if (detail > 0) {
        const h = (lo + hi) * 0.5;
        face(out, 'structure', F, s, t, hi - 0.082, hi + 0.089, -0.989, c.shadow);
        face(out, 'structure', F, s, t, lo - 0.077, lo + 0.07, -0.989, c.shadow);
        for (const x of [s + 0.037, s + (t - s) * 0.48, t - 0.055])
          face(out, 'fenestration', F, x - 0.025, x + 0.026, ylo, yhi, -0.998, c.timber);
        face(out, 'fenestration', F, s, t, h - 0.02, h + 0.022, -0.991, c.timber);
      }
      if (detail >= 3) {
        for (const ratio of [0.24, 0.74]) {
          const x = s + (t - s) * ratio;
          face(out, 'fenestration', F, x - 0.012, x + 0.012, ylo, yhi, -0.99, c.timber);
        }
      }
      if (detail >= 2) {
        const pale = (j + row * 2) % 9 === 2 ? c.stone : c.pale;
        quad4(
          out,
          'structure',
          F.P(s, lo, 0),
          F.P(s, lo, -1.08),
          F.P(s, hi, -1.08),
          F.P(s, hi, 0),
          pale,
        );
        quad4(
          out,
          'structure',
          F.P(t, lo, 0),
          F.P(t, hi, 0),
          F.P(t, hi, -1.08),
          F.P(t, lo, -1.08),
          c.creamy,
        );
      }
      face(out, 'structure', F, a - 0.137, a + 0.117, lo - 0.058, hi + 0.18, 0.091, c.pale);
    }
    face(out, 'structure', F, end - 0.17, end + 0.17, lo - 0.068, hi + 0.18, 0.09, c.pale);
  }
  const ledge = detail === 0 ? 0.035 : 0.078;
  fbox(out, 'structure', F, 0, F.length, transfer, 4.12, -1.06, ledge, c.concrete, {
    bottom: true,
  });
  fbox(out, 'structure', F, 0, F.length, 14.13, up, -0.52, ledge, c.creamy, { bottom: true });
}
function originalFactory(out, detail) {
  const main = [
    [L, backZ],
    [R, backZ],
    [R, frontZ],
    [L, frontZ],
  ];
  roof(out, main, transfer, c.shadow, false);
  roof(out, main, up, c.concrete);
  longBay(out, detail, front);
  for (const [f, a, b] of [
    [front, 0, 1.25],
    [front, front.length - 2.31, front.length],
  ])
    fbox(out, 'stone', f, a, b, baseline, up + 1.38, -1.15, 0.081, c.granite);
  face(out, 'stone', back, 0, back.length, baseline, up, 0.035, c.granite);
  for (const [i, f] of [endL, endR].entries()) {
    face(out, 'stone', f, 0, f.length, baseline, up + 1.38, 0.07, i === 0 ? c.grit : c.granite);
    if (detail > 0)
      for (const y of [3.73, 7.0, 10.43, 13.68]) {
        face(out, 'glass', f, 5.25, 6.57, y, y + 1.51, 0.083, c.dark);
        fbox(out, 'cap', f, 5.02, 6.87, y - 0.225, y + 0.09, -0.067, 0.92, c.creamy);
        if (detail >= 2) {
          for (const x of [5.15, 5.66, 6.23, 6.76])
            fbox(out, 'fenestration', f, x, x + 0.042, y + 0.03, y + 0.83, 0.75, 0.792, c.metal);
          fbox(out, 'fenestration', f, 5.12, 6.81, y + 0.79, y + 0.835, 0.75, 0.8, c.metal);
        }
      }
  }
  const line = [-34.05, -27.98, -22.06, -16.21, -10.08, -4.15, 1.93, 7.94, 13.9, 19.71];
  for (const x of line)
    abox(
      out,
      'structure',
      [x - 0.36, baseline, frontZ - 2.03],
      [x + 0.35, transfer, frontZ - 1.17],
      c.shadow,
    );
  const hallX = 19.98;
  const entry = wallFace([hallX, frontZ - 0.72], [R - 1.05, frontZ - 0.72]);
  const pieces = [
    [0, 2.9],
    [4.91, entry.length],
  ];
  for (const [a, b] of pieces)
    fbox(out, 'stone', entry, a, b, baseline, transfer + 0.049, -3.0, 0.0, c.grit);
  fbox(out, 'door', entry, 2.91, 4.86, -0.14, 2.58, -0.34, -0.036, c.ochre);
  fbox(out, 'structure', entry, 2.86, 4.91, 2.58, transfer, -0.34, 0.017, c.shadow);
  for (const w of [6.37, 8.63, 10.89, 13.15, 15.41]) {
    face(out, 'glass', entry, w, w + 0.75, 1.53, 2.42, 0.015, c.glass);
    if (detail >= 1)
      fbox(out, 'cap', entry, w - 0.05, w + 0.8, 1.47, 1.53, -0.03, 0.085, c.concrete);
  }
}
function rear(out, detail) {
  const ring = [
    [-15.15, 2.27],
    [-15.08, -9.02],
    [-11.18, -9.03],
    [-10.71, -26.84],
    [-7.82, -26.85],
    [-7.89, -29.98],
    [10.3, -29.66],
    [10.58, -25.55],
    [11.04, -20.63],
    [6.26, -20.59],
    [5.75, 2.46],
  ];
  mass(out, ring, baseline, 8.11, c.brown, c.shadow);
  const g = wallFace([10.3, -29.66], [-7.86, -29.97]);
  for (let i = 1; i <= 6; i++) {
    const a = (g.length * i) / 8;
    face(out, 'glass', g, a, a + 0.87, 4.39, 6.22, 0.019, c.glass);
  }
  for (const z of [-14.12, -20.83]) {
    const f = wallFace([-10.74, z], [6.1, z]);
    const left = f.P(0, 8.13, 0),
      right = f.P(f.length, 8.13, 0),
      highL = f.P(0, 9.39, -2.7),
      highR = f.P(f.length, 9.39, -2.7);
    quad4(out, 'cap', left, right, highR, highL, c.shadow);
    quad4(out, 'cap', highL, highR, f.P(f.length, 8.13, -4.98), f.P(0, 8.13, -4.98), c.concrete);
  }
  if (detail > 1) {
    for (const x of [-12.04, -8.35, -4.5, 0.1]) {
      abox(out, 'cap', [x - 0.34, 8.09, -9.61], [x + 0.34, 8.32, -8.89], c.shadow);
    }
  }
}
function terrace(out, detail) {
  const y = up;
  const trim = wallFace([L + 0.9, frontZ - 0.47], [R - 1.24, frontZ - 0.47]);
  for (const f of [trim, wallFace([R - 1.36, backZ + 0.39], [L + 1.46, backZ + 0.39])]) {
    fbox(out, 'structure', f, 0, f.length, y - 0.08, y + 0.38, -0.24, 0.02, c.concrete);
    if (detail > 0) {
      for (const h of [0.61, 0.87, 1.13])
        face(out, 'fenestration', f, 0, f.length, y + h, y + h + 0.042, -0.067, c.metal);
      for (let j = 0.31; j < f.length; j += detail === 1 ? 2.7 : 1.88)
        face(out, 'fenestration', f, j, j + 0.041, y + 0.36, y + 1.17, -0.061, c.metal);
    }
  }
  const main = wallFace([-5.86, 11.8], [6.48, 11.8]);
  fbox(out, 'structure', main, 0, main.length, y, y + 3.62, -6.33, -0.097, c.concrete);
  fbox(out, 'cap', main, -0.14, main.length + 0.14, y + 3.62, y + 3.75, -6.51, 0.088, c.creamy);
  for (const [a, b] of [
    [1.51, 5.82],
    [8.42, 9.55],
  ]) {
    face(out, 'glass', main, a, b, y + 0.47, y + 3.22, 0.02, c.glass);
    for (let i = 0; i < 3; i++) {
      const p = a + ((b - a) * (i + 0.25)) / 3;
      fbox(out, 'structure', main, p, p + 0.123, y + 0.43, y + 3.28, -0.0, 0.26, c.pale);
    }
  }
  const tints = [c.white, c.teal, c.pink, c.ochre, c.pale];
  if (detail > 0) {
    const N = detail === 1 ? 5 : detail === 2 ? 7 : 9;
    for (let iy = 0; iy < N; iy++)
      for (let i = 0; i < 33; i++) {
        const a = 0.23 + i * 0.35 + (iy % 2) * 0.115,
          w = 0.09 + (i % 4) * 0.016;
        if ((a > 1.48 && a < 5.83) || (a > 8.38 && a < 9.62)) continue;
        face(
          out,
          'tile',
          main,
          a,
          a + w,
          y + 0.18 + iy * 0.342,
          y + 0.31 + iy * 0.342,
          -0.082,
          tints[(i * 3 + iy * 7) % tints.length],
        );
      }
  }
  abox(out, 'stone', [-28.97, up - 0.012, 4.25], [-22.14, up + 2.75, 9.11], c.stone);
  abox(out, 'cap', [-29.08, up + 2.75, 4.14], [-22.03, up + 2.93, 9.25], c.creamy);
  for (const [x, z] of [
    [-14.11, 7.93],
    [10.32, 11.61],
    [25.15, 11.64],
  ])
    abox(out, 'structure', [x - 1.35, y, z - 0.51], [x + 1.35, y + 0.58, z + 0.54], c.creamy);
}
function build(out, detail) {
  const o = rotated(out);
  originalFactory(o, detail);
  rear(o, detail);
  terrace(o, detail);
}
export const buildSkyline = layered(outward((out) => build(out, 0)));
export const buildDistrict = layered(outward((out) => build(out, 1)));
export const buildStreet = layered(outward((out) => build(out, 2)));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
