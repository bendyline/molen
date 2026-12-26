/**
 * Baku Crystal Hall: a low arena wrapped in 36 folded diamonds of gray mesh. Every diamond stands
 * on one point and ends in a peak; its side points lean out over the plaza, and pale membranes
 * under them leave triangular openings in front of a red wall. A cream roof lies inside the crown.
 * Frame: +Z faces the city side in the north, +X runs west, y = 0 is the plaza.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  skin: { slot: 'wall', graph: 'metal_painted', roughness: 0.75 },
  edge: { slot: 'trim', localRef: 'palette:#ffffff', name: 'pale metal edges', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#3d4950', name: 'entrance glass', roughness: 0.4 },
};
const mesh = rgb('837b74'),
  meshShade = rgb('7a736e'),
  valley = rgb('918a83'),
  under = rgb('b9ac9b'),
  inside = rgb('c9c0b0'),
  cream = rgb('dccfb4'),
  rim = rgb('c4bba9'),
  vents = rgb('e4dccb'),
  frame = rgb('dcd8cf'),
  seam = rgb('bdb6ab'),
  red = rgb('8f2a26'),
  redDark = rgb('4e2222'),
  lintel = rgb('b8ad9d'),
  glass = rgb('6d7c84'),
  paving = rgb('b5a698');

const UNITS = 36;
/** Half axes and exponent of the rounded plan, from the mapped outline of the hall. */
const A = 89.5,
  B = 70,
  POWER = 3.5;
/** Heights of the peaks, side points, valley points and the arch of the openings. */
const PEAK = 25,
  SIDE = 9,
  VALLEY = 19.2,
  ARCH = 4.7;
const DEEP = -4;

/** Evenly spaced stations on the plan with outward normals; index in half units, 0 on +Z. */
const stations = (() => {
  const fine = [];
  const root = (v) => Math.sign(v) * Math.abs(v) ** (2 / POWER);
  for (let i = 0; i <= 2880; i++) {
    const t = (i / 2880) * Math.PI * 2;
    fine.push([A * root(Math.sin(t)), B * root(Math.cos(t))]);
  }
  const run = [0];
  for (let i = 1; i < fine.length; i++)
    run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = run[run.length - 1];
  let k = 0;
  return Array.from({ length: UNITS * 2 }, (_, i) => {
    const goal = (total * i) / (UNITS * 2);
    while (run[k + 1] < goal) k++;
    const f = (goal - run[k]) / (run[k + 1] - run[k]);
    const x = fine[k][0] + (fine[k + 1][0] - fine[k][0]) * f,
      z = fine[k][1] + (fine[k + 1][1] - fine[k][1]) * f;
    const nx = Math.sign(x) * Math.abs(x / A) ** (POWER - 1) / A,
      nz = Math.sign(z) * Math.abs(z / B) ** (POWER - 1) / B;
    const l = Math.hypot(nx, nz);
    return { x, z, n: [nx / l, nz / l] };
  });
})();
/** Point at a station (half units), `out` metres outside the plan line. */
const at = (half, y, off) => {
  const s = stations[((half % (UNITS * 2)) + UNITS * 2) % (UNITS * 2)];
  return [s.x + s.n[0] * off, y, s.z + s.n[1] * off];
};
const side = (i) => at(2 * i, SIDE, 13.6);
const hollow = (i) => at(2 * i, VALLEY, 0);
const arch = (i) => at(2 * i, ARCH, 5);
const peak = (i) => at(2 * i + 1, PEAK, 7.4);
const foot = (i) => at(2 * i + 1, 0, 8.6);

const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dist = (a, b) => Math.hypot(...minus(a, b));
/** Unit normal of the triangle a, b, c, counterclockwise from the side it faces. */
function normal(a, b, c) {
  const u = minus(b, a),
    v = minus(c, a);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n);
  return n.map((q) => q / l);
}
const lift = (p, n, d) => p.map((v, i) => v + n[i] * d);

/** Pale band along the side a-b of the face a, b, c. */
function band(out, a, b, c, width, color, d) {
  const n = normal(a, b, c);
  const ab = dist(a, b);
  const u = minus(b, a),
    v = minus(c, a);
  const along = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / ab;
  const tall = Math.sqrt(dist(a, c) ** 2 - along ** 2);
  const f = width / tall;
  quad4(out, 'edge', lift(a, n, d), lift(b, n, d), lift(mix(b, c, f), n, d), lift(mix(a, c, f), n, d), color);
}
/** Seam from p to q on a face with normal n. */
function line(out, p, q, n, width, color) {
  const u = minus(q, p),
    l = Math.hypot(...u);
  if (l < 0.6) return;
  const s = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]].map(
    (v) => (v / l) * (width / 2),
  );
  const a = lift(p, n, 0.05),
    b = lift(q, n, 0.05);
  quad4(out, 'edge', minus(a, s), minus(b, s), b.map((v, i) => v + s[i]), a.map((v, i) => v + s[i]), color);
}

/** Half a diamond: side point, foot and peak, with seams that fall from the fold to the side. */
function half(out, a, b, c, s, p, f, color, tier) {
  tri(out, 'skin', a, b, c, color);
  const n = normal(a, b, c);
  if (tier) {
    const count = tier > 1 ? 9 : 3;
    const q = (SIDE + 2.6) / PEAK; // where the seam through the side point starts on the fold
    for (let k = 1; k < count + 1; k++) {
      const g = k / (count + 1);
      const from = mix(f, p, g);
      const to = g > q ? mix(p, s, (1 - g) / (1 - q)) : mix(f, s, g / q);
      line(out, from, to, n, tier > 1 ? 0.2 : 0.34, seam);
    }
  }
}
function facade(out, tier) {
  const w = tier > 1 ? 0.42 : 0.6;
  for (let i = 0; i < UNITS; i++) {
    const s0 = side(i),
      s1 = side(i + 1),
      p = peak(i),
      f = foot(i),
      v0 = hollow(i),
      v1 = hollow(i + 1);
    half(out, s0, f, p, s0, p, f, mesh, tier);
    half(out, f, s1, p, s1, p, f, meshShade, tier);
    band(out, p, s0, f, w, frame, 0.09);
    band(out, s1, p, f, w, frame, 0.09);
    band(out, s0, f, p, w, frame, 0.09);
    band(out, f, s1, p, w, frame, 0.09);
    // Facets between two peaks, folded back to the edge of the roof.
    tri(out, 'skin', s0, p, v0, valley);
    tri(out, 'skin', s1, v1, p, valley);
    // Back of the peak, over the roof.
    tri(out, 'roof', v1, v0, p, inside);
    // Pale membranes beside the openings.
    const m0 = arch(i),
      m1 = arch(i + 1);
    tri(out, 'skin', s0, m0, f, under);
    tri(out, 'skin', s1, f, m1, under);
    if (!tier) continue;
    if (tier > 1) {
      const n = normal(s0, f, p);
      line(out, f, p, n, 0.24, frame);
      band(out, s0, p, v0, 0.3, frame, 0.09);
      band(out, p, s1, v1, 0.3, frame, 0.09);
      band(out, m0, f, s0, 0.3, frame, 0.09);
      band(out, f, m1, s1, 0.3, frame, 0.09);
    }
    const count = tier > 1 ? 6 : 3;
    for (let k = 1; k <= count; k++) {
      const g = k / (count + 1);
      line(out, mix(p, s0, g), mix(p, v0, g), normal(s0, p, v0), tier > 1 ? 0.18 : 0.32, seam);
      line(out, mix(p, s1, g), mix(p, v1, g), normal(s1, v1, p), tier > 1 ? 0.18 : 0.32, seam);
    }
  }
}
const pane = (out, slot, F, u0, u1, y0, y1, color, d) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Red wall behind the openings, with an entrance in two of three. */
function hall(out, tier) {
  for (let i = 0; i < UNITS; i++) {
    const a = at(2 * i - 1, 0, -2.5),
      b = at(2 * i + 1, 0, -2.5);
    const F = wallFace([a[0], a[2]], [b[0], b[2]]);
    pane(out, 'skin', F, 0, F.length, -0.5, 13, red, 0);
    if (!tier) continue;
    const mid = F.length / 2;
    if (i % 3 === 1) {
      pane(out, 'skin', F, mid - 2.4, mid + 2.4, 0.1, 3.4, redDark, 0.08);
      continue;
    }
    pane(out, 'glass', F, mid - 5, mid + 5, 0.1, 3.3, glass, 0.08);
    pane(out, 'base', F, mid - 5.6, mid + 5.6, 3.3, 4.2, lintel, 0.14);
    if (tier > 1)
      for (let k = 0; k <= 5; k++)
        pane(out, 'edge', F, mid - 5 + k * 2 - 0.09, mid - 5 + k * 2 + 0.09, 0.1, 3.3, frame, 0.14);
  }
}
function roofs(out, tier) {
  const ring = (y, off, scale = 1) =>
    Array.from({ length: UNITS }, (_, i) => {
      const [x, , z] = at(2 * i, y, off);
      return [x * scale, y, z * scale];
    });
  const rings = [ring(VALLEY, 0), ring(VALLEY + 0.1, -5), ring(20.9, -5)];
  if (tier) rings.push(ring(23.2, -5, 0.6));
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < UNITS; i++) {
      const j = (i + 1) % UNITS;
      const color = r === 1 ? rim : r === 0 ? inside : cream;
      quad4(out, 'roof', rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i], color);
    }
  const top = rings[rings.length - 1];
  for (let i = 0; i < UNITS; i++) tri(out, 'roof', top[i], top[(i + 1) % UNITS], [0, 24, 0], cream);
  if (!tier) return;
  // Rows of small skylights and a few larger vents.
  const height = (x, z) => {
    const e = Math.max(Math.abs(x) / 50.7, Math.abs(z) / 39);
    return e < 1 ? 24 - 0.8 * e : 23.2 - (2.3 * (e - 1)) / 0.67;
  };
  const step = tier > 1 ? 8 : 16;
  for (let x = -56; x <= 56; x += step)
    for (let z = -40; z <= 40; z += step) {
      const y = height(x, z);
      const r = tier > 1 ? 0.95 : 1.3;
      abox(out, 'roof', [x - r, y - 0.8, z - r], [x + r, y + 0.7, z + r], vents, { bottom: false });
    }
  for (const x of [-60, -20, 20, 60])
    for (const z of [-46, 46])
      abox(out, 'roof', [x - 1.8, 20, z - 1.8], [x + 1.8, 24.4, z + 1.8], vents, { bottom: false });
}
/** Paved ground under the overhang, with sides that go down into uneven terrain. */
function plaza(out) {
  for (let i = 0; i < UNITS; i++) {
    const a = at(2 * i, 0, 15),
      b = at(2 * i + 2, 0, 15),
      c = at(2 * i + 2, 0, -3),
      d = at(2 * i, 0, -3);
    quad4(out, 'base', a, b, c, d, paving);
    quad4(out, 'base', [a[0], DEEP, a[2]], [b[0], DEEP, b[2]], b, a, paving);
  }
}
function build(out, tier) {
  plaza(out);
  hall(out, tier);
  facade(out, tier);
  roofs(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 2), { maxTriangles: 16000 });
