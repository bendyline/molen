import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  painted: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  low: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  pane: { slot: 'window', graph: 'window_punched', roughness: 0.78 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const c = {
  mint: rgb('a5c8c6'),
  green: rgb('346451'),
  grey: rgb('aab1a8'),
  pale: rgb('e2e1d5'),
  roof: rgb('666f67'),
  dark: rgb('3e4945'),
  pane: rgb('52615f'),
  shade: rgb('779b94'),
  brown: rgb('46524a'),
};
const ring = site.plan.main,
  { u, v } = site.axes;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const W = (p, y) => {
  const [x, z] = P(p);
  return [x, y, z];
};
const F = ring.map((p, i) => wallFace(P(ring[(i + 1) % ring.length]), P(p)));
const uv = [
  [0.32, 0.37],
  [0.68, 0.37],
  [0.68, 0.63],
  [0.32, 0.63],
];
const rim = 4.82,
  floor = 2.02;
function face(out, f, a, b, lo, hi, d, slot, tint) {
  if (b - a < 0.002 || hi - lo < 0.002) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot === 'pane') out.addQuad(slot, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], uv, tint);
  else quad4(out, slot, ...p, tint);
}
function cover(out, ring, y, up, slot, tint) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => ring[j]),
      area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    tri(out, slot, W(a, y), W(area < 0 === up ? b : c, y), W(area < 0 === up ? c : b, y), tint);
  }
}
function window(out, f, a, b, lo, hi, n, detail, deep = 0.119) {
  face(out, f, a, b, lo, hi, -deep, 'pane', c.pane);
  if (detail === 0) return;
  const p = (x, y, d) => f.P(x, y, d);
  quad4(out, 'painted', p(a, hi, -deep), p(a, hi, 0), p(a, lo, 0), p(a, lo, -deep), c.shade);
  quad4(out, 'painted', p(b, hi, 0), p(b, hi, -deep), p(b, lo, -deep), p(b, lo, 0), c.shade);
  quad4(out, 'painted', p(a, hi, -deep), p(b, hi, -deep), p(b, hi, 0), p(a, hi, 0), c.shade);
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    fbox(out, 'trim', f, x - 0.018, x + 0.018, lo, hi, -deep, -deep + 0.047, c.dark);
  }
  for (const y of [lo, hi])
    fbox(out, 'trim', f, a, b, y - 0.019, y + 0.019, -deep, -deep + 0.042, c.dark);
  if (detail >= 2)
    fbox(out, 'roof', f, a - 0.019, b + 0.019, lo - 0.041, lo - 0.014, -deep, 0.022, c.grey);
}
function upper(out, detail) {
  cover(out, ring, floor, false, 'footing', c.pale);
  cover(out, ring, rim, true, 'roof', c.roof);
  for (let i = 0; i < F.length; i++) {
    const f = F[i],
      w = f.length;
    const groups =
      i === 0
        ? [
            [0.143, 0.68, 1],
            [0.81, w - 0.67, 4],
            [w - 0.55, w - 0.095, 1],
          ]
        : i === 2
          ? [[0.27, w - 0.3, 4]]
          : i === 1
            ? [
                [0.86, 2.11, 2],
                [3.57, 6.37, 3],
              ]
            : [
                [0.73, 2.29, 2],
                [3.01, 4.0, 1],
              ];
    const lo = 3.01,
      hi = 3.8;
    face(out, f, 0, w, floor, lo, 0, 'painted', c.mint);
    face(out, f, 0, w, hi, rim, 0, 'painted', c.mint);
    let a = 0;
    for (const [x, y, n] of groups) {
      face(out, f, a, x, lo, hi, 0, 'painted', c.mint);
      window(out, f, x, y, lo, hi, n, detail);
      a = y;
    }
    face(out, f, a, w, lo, hi, 0, 'painted', c.mint);
    if (detail > 0) fbox(out, 'roof', f, 0, w, rim - 0.035, rim + 0.015, -0.092, 0.018, c.shade);
  }
}
function lower(out, detail) {
  const q = [
    [-1.67, -1.08],
    [1.5, -1.08],
    [1.5, 2.8],
    [-1.67, 2.8],
  ];
  for (let i = 0; i < q.length; i++) {
    const f = wallFace(P(q[(i + 1) % q.length]), P(q[i]));
    face(out, f, 0, f.length, -0.23, floor, 0, 'low', c.green);
    if (i === 0) {
      face(out, f, 0.11, 0.99, 0.039, 1.8, 0.012, 'trim', c.brown);
      face(out, f, 1.25, 2.52, 0.78, 1.71, 0.018, 'pane', c.pane);
      if (detail > 0) {
        for (let y = 0.86; y < 1.7; y += 0.146)
          fbox(out, 'trim', f, 1.25, 2.52, y, y + 0.018, 0.017, 0.037, c.dark);
        fbox(out, 'trim', f, 0.165, 0.22, 0.91, 0.949, 0.018, 0.07, c.grey);
      }
    }
  }
  for (const [x, z] of [
    [-1.82, -2.96],
    [1.79, -2.96],
    [1.79, 2.88],
  ]) {
    const n = [8, 12, 16, 24][detail];
    const r = 0.115;
    const circle = Array.from({ length: n }, (_, i) => [
      x + r * Math.cos((i * 2 * Math.PI) / n),
      z + r * Math.sin((i * 2 * Math.PI) / n),
    ]);
    for (let i = 0; i < n; i++) {
      const f = wallFace(P(circle[(i + 1) % n]), P(circle[i]));
      face(out, f, 0, f.length, -0.2, floor, 0, 'footing', c.pale);
    }
  }
  const f = F[0];
  fbox(out, 'footing', f, 1.11, 3.6, -0.13, 0.057, -2.72, -1.38, c.grey);
}
function build(out, detail) {
  lower(out, detail);
  upper(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
