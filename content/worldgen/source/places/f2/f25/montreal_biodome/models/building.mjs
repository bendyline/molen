/**
 * The Biodome in Montréal, built as the velodrome of the 1976 Olympics: a low white concrete shell on four
 * feet, its three lobes parted by raised ridges and pierced by rows of lens-shaped skylights, with a glass
 * wall set back under each arched edge.
 *
 * Frame: that of the stadium beside it (+Z south-south-east, +X east-north-east), Y = 0 the plaza at 26.3 m.
 * The shell follows the surveyed heights in survey.mjs; `at(r, s)` is a point on it, r from the north-east
 * foot to the far edge, s from the north edge to the east edge. `detail`: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { HEIGHT, PLAN_X, PLAN_Z } from './survey.mjs';

export const surfaces = {
  concrete: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};
const SHELL = rgb('eceeed'),
  EDGE = rgb('e1e3e2'),
  SHADE = rgb('a6a8a8'),
  RIM = rgb('f0f0ec'),
  LENS = rgb('6f8290'),
  WALL = rgb('272d33');
const R = HEIGHT.length - 1,
  S = HEIGHT[0].length - 1,
  FLOOR = -1.2;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const node = (i, j) => [PLAN_X[i][j], HEIGHT[i][j], PLAN_Z[i][j]];
/** Point on the shell, `lift` metres above it. */
const at = (r, s, lift = 0) => {
  const u = Math.max(0, Math.min(R - 1e-6, r * R)),
    v = Math.max(0, Math.min(S - 1e-6, s * S));
  const i = Math.floor(u),
    j = Math.floor(v);
  const p = mix(mix(node(i, j), node(i, j + 1), v - j), mix(node(i + 1, j), node(i + 1, j + 1), v - j), u - i);
  return [p[0], p[1] + lift, p[2]];
};

/** The rows of skylights: [first r, last r, count, from s, to s]. */
const ROWS = [
  [0.235, 0.815, 17, 0.045, 0.185],
  [0.235, 0.815, 17, 0.815, 0.955],
  [0.3, 0.85, 17, 0.37, 0.63],
  [0.735, 0.865, 4, 0.215, 0.29],
  [0.735, 0.865, 4, 0.71, 0.785],
];

function skylights(out, detail) {
  for (const [r0, r1, many, s0, s1] of ROWS) {
    const count = detail > 0 ? many : Math.max(1, Math.round(many / 2.5));
    const pitch = (r1 - r0) / Math.max(1, count - 1);
    for (let k = 0; k < count; k++) {
      const r = r0 + pitch * k;
      // Lenses at the ends of a row are shorter.
      const f = many > 4 ? Math.sqrt(Math.sin((Math.PI * (k + 1)) / (count + 1))) : 0.9;
      const mid = (s0 + s1) / 2,
        half = ((s1 - s0) / 2) * (0.45 + 0.55 * f),
        wide = pitch * 0.44;
      const n = detail > 2 ? 8 : detail > 1 ? 6 : 2;
      // The stations bend at the axis of the shell; a lens across it runs straight.
      const [A, B] = [at(r, s0), at(r, s1)],
        want = mix(A, B, 0.5);
      let bend = 0;
      if (s0 < 0.5 && s1 > 0.5)
        for (let q = 0; q < 0.15; q += 0.002) {
          const [a, b] = [at(r - q, 0.5), at(r - bend, 0.5)];
          if (Math.hypot(a[0] - want[0], a[2] - want[2]) < Math.hypot(b[0] - want[0], b[2] - want[2])) bend = q;
        }
      const rim = (t, m, lift) => {
        const w = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.75);
        return at(r - bend * (1 - Math.abs(2 * t - 1)) + m * wide * w, mid + half * (2 * t - 1), lift);
      };
      for (let j = 0; j < n; j++) {
        const a = j / n,
          b = (j + 1) / n;
        // The glass swells up from a white kerb to a low ridge along the lens.
        const lo = 0.22,
          hi = detail > 1 ? 1.15 : 0.22;
        const top = (t) => rim(t, 0, lo + (hi - lo) * Math.sin(Math.PI * t));
        for (const m of [-1, 1]) {
          const face = [rim(a, m, lo), rim(b, m, lo), top(b), top(a)];
          const q = m > 0 ? face : face.reverse();
          if (j === 0) tri(out, 'glass', ...(m > 0 ? [top(0), rim(b, m, lo), top(b)] : [top(b), rim(b, m, lo), top(0)]), LENS);
          else if (j === n - 1) tri(out, 'glass', ...(m > 0 ? [rim(a, m, lo), top(1), top(a)] : [top(a), top(1), rim(a, m, lo)]), LENS);
          else quad4(out, 'glass', ...q, LENS);
          if (detail > 1) {
            // Kerb round the opening.
            const k0 = rim(a, m * 1.0, lo),
              k1 = rim(b, m * 1.0, lo),
              o0 = at(r - bend * (1 - Math.abs(2 * a - 1)) + m * wide * 1.2 * Math.pow(Math.sin(Math.PI * a), 0.75), mid + half * 1.04 * (2 * a - 1), 0.3),
              o1 = at(r - bend * (1 - Math.abs(2 * b - 1)) + m * wide * 1.2 * Math.pow(Math.sin(Math.PI * b), 0.75), mid + half * 1.04 * (2 * b - 1), 0.3);
            if (j > 0 && j < n - 1) quad4(out, 'concrete', ...(m > 0 ? [o0, o1, k1, k0] : [k0, k1, o1, o0]), RIM);
          }
          if (detail > 2 && j > 0) {
            // A glazing bar across the lens at each joint.
            const d = 0.006;
            const c = [rim(a - d, m, lo + 0.06), rim(a + d, m, lo + 0.06)],
              t = [rim(a + d, 0, lo + 0.06 + (hi - lo) * Math.sin(Math.PI * a)), rim(a - d, 0, lo + 0.06 + (hi - lo) * Math.sin(Math.PI * a))];
            quad4(out, 'concrete', ...(m > 0 ? [c[0], c[1], t[0], t[1]] : [t[1], t[0], c[1], c[0]]), RIM);
          }
        }
      }
    }
  }
}

function build(out, detail) {
  const step = [7, 4, 2, 1][detail],
    across = [6, 4, 2, 1][detail];
  const I = [],
    J = [];
  for (let i = 0; i < R; i += step) I.push(i);
  I.push(R);
  for (let j = 0; j <= S; j += across) J.push(j);
  for (let a = 0; a + 1 < I.length; a++)
    for (let b = 0; b + 1 < J.length; b++) {
      const p = [node(I[a], J[b]), node(I[a + 1], J[b]), node(I[a + 1], J[b + 1]), node(I[a], J[b + 1])];
      // The north-east foot is only 2 m wide, so its first strips are slivers: drawn as two faces each.
      if (a === 0) {
        tri(out, 'concrete', p[0], p[1], p[2], SHELL);
        if (Math.hypot(p[3][0] - p[0][0], p[3][2] - p[0][2]) > 0.01)
          tri(out, 'concrete', p[0], p[2], p[3], SHELL);
      } else quad4(out, 'concrete', ...p, SHELL);
    }
  // Edge beams, soffits and the glass set back beneath: north, far (two arches) and east edge.
  const edges = [
    I.map((i) => node(i, 0)),
    J.map((j) => node(R, j)),
    [...I].reverse().map((i) => node(i, S)),
  ];
  const c = [0, 0, 4];
  const inward = (p, m, y) => {
    const l = Math.hypot(c[0] - p[0], c[2] - p[2]);
    return [p[0] + ((c[0] - p[0]) * m) / l, y, p[2] + ((c[2] - p[2]) * m) / l];
  };
  for (const e of edges)
    for (let k = 0; k + 1 < e.length; k++) {
      const [p, q] = [e[k], e[k + 1]];
      const low = (v) => Math.max(v[1] - 1.9, -0.6);
      quad4(out, 'concrete', inward(p, -0.7, low(p)), inward(q, -0.7, low(q)), q, p, EDGE);
      if (detail > 0) quad4(out, 'concrete', inward(p, 6, low(p) + 0.3), inward(q, 6, low(q) + 0.3), inward(q, -0.7, low(q)), inward(p, -0.7, low(p)), SHADE);
      const d = detail > 0 ? 5.8 : 1;
      quad4(out, 'glass', inward(p, d, FLOOR), inward(q, d, FLOOR), inward(q, d, low(q) + 0.5), inward(p, d, low(p) + 0.5), WALL);
      if (detail > 1 && low(p) > 1.2 && low(q) > 1.2)
        for (const t of detail > 2 ? [0, 0.5] : [0]) {
          const m = mix(p, q, t);
          const g = (w, y) => {
            const v = mix(m, q, w);
            return inward(v, d - 0.1, y);
          };
          quad4(out, 'concrete', g(0, FLOOR), g(0.035, FLOOR), g(0.035, low(m) + 0.5), g(0, low(m) + 0.5), SHADE);
        }
    }
  skylights(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['concrete', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
