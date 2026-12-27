/**
 * Soldiers' and Sailors' Monument, Monument Circle, Indianapolis (Bruno Schmitz, 1888-1902; sculpture by Rudolf Schwarz,
 * George Brewster and Nicolaus Geiger): an obelisk of Indiana limestone on a battered base with groups of War and Peace,
 * bronze bands for the army, the navy and the dates of the war, a glazed lookout and a bronze Victory with torch and
 * sword, standing on a round terrace with curved stairs north and south, cascades and pools east and west and four bronze candelabra.
 *
 * Frame (footprint.json): the obelisk stands at the origin, +X runs east and +Z south. Plan and heights are read from the
 * USGS lidar survey of 2016; Y = 0 is the lawn round the terrace, the pools lie 2.2 m below it. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  bronze: { slot: 'roof', graph: 'metal_painted', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const STONE = rgb('d8d0bf'),
  PALE = rgb('e0d9ca'),
  WARM = rgb('cbc1ad'),
  MILD = rgb('d1c8b6'),
  JOINT = rgb('b5ab98'),
  FIELD = rgb('c9bfac'),
  FLOOR = rgb('c3bcae'),
  TREAD = rgb('cfc7b8');
const BRONZE = rgb('54463a'),
  VICTORY = rgb('5f5143'),
  IRON = rgb('33352f'),
  DARK = rgb('2b2826'),
  GOLD = rgb('b8924a');
const WATER = rgb('6fb9bd'),
  FALL = rgb('d3e4e3'),
  LOOKOUT = rgb('6f8b83');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A standing figure of stone, h high. */
function figure(out, slot, [x, z], y, h, color, detail) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, h * 0.2, h * 0.2], [y + h * 0.78, h * 0.17, h * 0.17], [y + h, h * 0.06, h * 0.06]], 4, color);
  if (detail < 3) return lathe(out, slot, [x, z], [[y, h * 0.23, h * 0.2], [y + h * 0.5, h * 0.17, h * 0.15], [y + h * 0.74, h * 0.2, h * 0.15], [y + h * 0.84, h * 0.06, h * 0.06], [y + h * 0.92, h * 0.09, h * 0.09], [y + h, h * 0.04, h * 0.04]], 6, color);
  lathe(out, slot, [x, z], [[y, h * 0.24, h * 0.2], [y + h * 0.1, h * 0.22, h * 0.18], [y + h * 0.38, h * 0.18, h * 0.16], [y + h * 0.56, h * 0.15, h * 0.13], [y + h * 0.7, h * 0.2, h * 0.14], [y + h * 0.8, h * 0.18, h * 0.12], [y + h * 0.84, h * 0.06, h * 0.06]], 10, color);
  // A fold of the cloak and the bent arm.
  lathe(out, slot, [x + h * 0.08, z + h * 0.07], [[y + h * 0.05, h * 0.1, h * 0.1], [y + h * 0.62, h * 0.08, h * 0.08], [y + h * 0.7, h * 0.02, h * 0.02]], 6, color);
  lathe(out, slot, [x, z], [[y + h * 0.83, h * 0.045, h * 0.045], [y + h * 0.89, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.08, h * 0.08], [y + h, h * 0.03, h * 0.03]], 8, color, { capBottom: true });
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0 } = {}) {
  const j = { ...POSE, ...pose },
    n = [3, 3, 4, 7][detail],
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17, 0.12);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
}

const FOOT = -3,
  TOP = 3.8; // the terrace
/** The four faces of a battered block: half width `a` at height y to `b` at Y. `P` keeps to the slope. */
const SIDES = [[[0, 1], [1, 0]], [[0, -1], [-1, 0]], [[1, 0], [0, -1]], [[-1, 0], [0, 1]]];
const slope = (y, Y, a, b) => (v) => a + ((b - a) * (v - y)) / (Y - y);
function faces(w) {
  return SIDES.map(([o, d]) => {
    const f = facade([0, 0], d);
    return { ...f, P: (u, y, e = 0) => { const q = w(y) + e; return [o[0] * q + d[0] * u, y, o[1] * q + d[1] * u]; } };
  });
}
const square = (out, slot, a, b, y, Y, color, o) => hip(out, slot, [-a, -a, a, a], y, [-b, -b, b, b], Y, color, o);
const cube = (out, slot, h, y, Y, color, o) => abox(out, slot, [-h, y, -h], [h, Y, h], color, o);

/** Points of the arc of radius r about (c, 0) between z = -Z and Z, on the side s, from north to south. */
const arc = (s, c, r, Z, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = Math.asin(Z / r) * (-1 + (2 * i) / n);
  return [s * (c + r * Math.cos(a)), r * Math.sin(a)];
});
const N = [4, 6, 10, 18];

/** The round terrace with its parapets, and a flight of convex steps north and south between cheeks of stone. */
function terrace(out, detail) {
  const n = N[detail];
  extrude(out, 'stone', outwardRing([...arc(1, -2.9, 18.7, 12.2, n), ...arc(-1, -2.9, 18.7, 12.2, n).reverse()]), FOOT, TOP, STONE, { bottom: false, topColor: FLOOR });
  for (const s of [1, -1]) {
    const p = arc(s, -2.9, 18.7, 12.2, n);
    for (let i = 0; i < n; i++) {
      const F = s > 0 ? wallFace(p[i + 1], p[i]) : wallFace(p[i], p[i + 1]);
      if (detail) fbox(out, 'trim', F, 0, F.length, TOP - 0.1, 4.5, -0.5, 0.06, PALE);
      if (detail > 1) fbox(out, 'trim', F, 0, F.length, 3.35, 3.65, -0.2, 0.14, PALE, { bottom: true });
      if (detail > 2) for (const y of [-1.6, -0.8, 0, 0.8, 1.6, 2.4]) fbox(out, 'stone', F, 0, F.length, y + 0.08, y + 0.74, -0.1, 0.12, y % 1.6 ? STONE : MILD, { bottom: true });
    }
    stairs(out, s, detail);
    for (const k of [1, -1]) {
      // The cheeks step down beside the stairs; the candelabrum stands on the widest.
      const box = (x0, x1, z0, z1, Y, slot = 'stone', c = STONE) => abox(out, slot, [Math.min(k * x0, k * x1), FOOT, Math.min(s * z0, s * z1)], [Math.max(k * x0, k * x1), Y, Math.max(s * z0, s * z1)], c, { bottom: false });
      box(10.3, 12.3, 11.9, 16.2, 3.5);
      box(10.3, 12.1, 16, 20.6, 2.6);
      box(9.9, 13, 20.2, 23.7, 2.6);
      box(10.3, 12.1, 23.5, 26.4, 1.7);
      if (detail > 1) {
        box(9.75, 13.15, 20.05, 23.85, 0.5, 'trim', PALE);
        const cap = (x0, x1, z0, z1, Y) => abox(out, 'trim', [Math.min(k * x0, k * x1), Y - 0.02, Math.min(s * z0, s * z1)], [Math.max(k * x0, k * x1), Y + 0.24, Math.max(s * z0, s * z1)], PALE);
        cap(10.18, 12.42, 11.8, 16.3, 3.48);
        cap(10.18, 12.22, 16.3, 20.1, 2.58);
        cap(9.75, 13.15, 20.05, 23.85, 2.58);
        cap(10.18, 12.22, 23.85, 26.5, 1.68);
      }
      candelabrum(out, [k * 11.45, s * 21.95], detail);
    }
  }
}

/** Steps with treads bowed outward, in two flights with a landing between. */
function stairs(out, s, detail) {
  const n = [2, 2, 4, 8][detail],
    W = 10.35;
  const line = (z) => Array.from({ length: n + 1 }, (_, i) => { const x = -W + (2 * W * i) / n; return [s * x, s * (z + 1.7 * (1 - (x / W) ** 2))]; });
  const edges = [];
  const run = (z0, z1, y0, y1, k) => { for (let i = 0; i < k; i++) edges.push([z0 + ((z1 - z0) * i) / (k - 1), y0 + ((y1 - y0) * (i + 1)) / k]); };
  const k = [2, 3, 6, 13][detail];
  run(13.6, 19.4, TOP, 1.7, k);
  run(24.4, 28.8, 1.7, 0, Math.max(2, k - 2));
  let from = line(11.6),
    y = TOP;
  for (const [z, Y] of edges) {
    const e = line(z);
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', [from[i][0], y, from[i][1]], [e[i][0], y, e[i][1]], [e[i + 1][0], y, e[i + 1][1]], [from[i + 1][0], y, from[i + 1][1]], TREAD);
      quad4(out, 'trim', [e[i][0], y, e[i][1]], [e[i][0], Y - (Y < 0.1 ? 1.2 : 0), e[i][1]], [e[i + 1][0], Y - (Y < 0.1 ? 1.2 : 0), e[i + 1][1]], [e[i + 1][0], y, e[i + 1][1]], WARM);
    }
    from = e;
    y = Y;
  }
}

/** A bronze candelabrum: a clawed foot, a reeded shaft, arms with hanging lamps, a basket of lamps and a star. */
function candelabrum(out, at, detail) {
  const n = [3, 4, 6, 10][detail];
  const L = (rows, m = n) => lathe(out, 'bronze', at, rows.map(([y, r]) => [y, r, r]), m, IRON);
  if (detail < 2) return L(detail ? [[2.6, 1.2], [5.2, 0.5], [12.6, 0.36], [13, 1.4], [14.4, 1.4], [14.8, 0.3], [17.3, 0.12]] : [[2.6, 1], [12.4, 0.5], [13.6, 1.3], [17.3, 0.1]]);
  L([[2.8, 1.35], [3.3, 1.3], [3.7, 0.95], [4.6, 0.8], [5, 0.95], [5.3, 0.5], [6, 0.42], [10.1, 0.34], [10.3, 0.5], [10.6, 0.36], [12.7, 0.3], [12.9, 0.5], [13.4, 0.9], [13.7, 1.15], [13.9, 1.15], [13.95, 0.5], [14.4, 0.4], [14.6, 0.55], [14.9, 0.24], [16, 0.18], [16.15, 0.3], [16.35, 0.12], [17.3, 0.02]]);
  const m = detail > 2 ? 8 : 4;
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * 2 * Math.PI,
      p = (r, y) => [at[0] + r * Math.cos(a), y, at[1] + r * Math.sin(a)];
    limb(out, 'bronze', p(0.3, 10.3), p(1.45, 11.05), 0.12, 0.07, 4, IRON);
    limb(out, 'bronze', p(1.45, 10.2), p(1.45, 11.05), 0.17, 0.05, 5, IRON);
    limb(out, 'bronze', p(0.85, 13.4), p(1.5, 14.7), 0.09, 0.1, 4, IRON);
    if (detail > 2) {
      limb(out, 'bronze', p(1.5, 13.8), p(1.5, 14.7), 0.12, 0.04, 5, IRON);
      limb(out, 'bronze', p(0.1, 16.8), [at[0] + 0.55 * Math.cos(a), 16.8 + (i % 2 ? 0.35 : -0.2), at[1] + 0.55 * Math.sin(a)], 0.07, 0.01, 4, IRON);
      if (i % 2) limb(out, 'bronze', p(1.5, 2.85), p(0.55, 5.3), 0.32, 0.12, 5, IRON);
    } else if (i % 2) limb(out, 'bronze', p(1.4, 2.85), p(0.6, 5), 0.3, 0.12, 4, IRON);
  }
}

/** The cascade and the pool on one side: a basin that spills into two bowed tiers, then the water behind its rim. */
function cascade(out, s, detail) {
  const n = N[detail];
  const ringOf = (c, r, Z, back) => outwardRing([[s * back, -Z], ...arc(s, c, r, Z, n), [s * back, Z]]);
  const tier = (c, r, Z, Y, foot) => {
    extrude(out, 'glass', ringOf(c, r, Z, 11), foot, Y - 0.12, FALL, { bottom: false, topColor: WATER });
    if (!detail) return;
    const p = arc(s, c, r + 0.16, Z, n);
    for (let i = 0; i < n; i++) { const F = s > 0 ? wallFace(p[i + 1], p[i]) : wallFace(p[i], p[i + 1]); fbox(out, 'trim', F, 0, F.length, Y - 0.35, Y, -0.6, 0, PALE, { bottom: true }); }
  };
  tier(12.3, 15.7, 12, -0.4, FOOT);
  tier(11, 13, 11.9, 0.6, -0.7);
  // The upper basin with the water falling all round.
  const m = [6, 8, 12, 22][detail];
  lathe(out, 'glass', [s * 15.6, 0], [[0.4, 4.35, 4.5], [2.9, 4.35, 4.5]], m, FALL, { capTop: false });
  lathe(out, 'trim', [s * 15.6, 0], [[2.85, 4.3, 4.45], [2.95, 4.65, 4.8], [3.35, 4.65, 4.8], [3.4, 4.3, 4.45], [3.4, 3, 3]], m, PALE, { capTop: false });
  if (detail) lathe(out, 'glass', [s * 15.6, 0], [[3.42, 4.3, 4.45], [3.43, 0.1, 0.1]], m, WATER);
  // The pool and its rim.
  const e = Math.max(2, n >> 1),
    end = Array.from({ length: e + 1 }, (_, i) => { const z = -12.75 + (25.5 * i) / e; return [s * (41.5 + 1.7 * (1 - (z / 12.75) ** 2)), z]; });
  const rim = [[s * 12, -12.75], ...end, [s * 12, 12.75]];
  const pts = rim.map(([x, z]) => [x, -2.2, z]);
  fan(out, 'glass', s > 0 ? pts.reverse() : pts, WATER);
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = s > 0 ? [rim[i + 1], rim[i]] : [rim[i], rim[i + 1]],
      F = wallFace(a, b);
    fbox(out, 'stone', F, 0, F.length, FOOT, 0.45, -0.42, 0.42, STONE);
    if (detail > 1) fbox(out, 'trim', F, -0.05, F.length + 0.05, 0.4, 0.62, -0.52, 0.52, PALE, { bottom: true });
  }
  if (detail) for (const k of [1, -1]) abox(out, 'trim', [Math.min(s * 12, s * 18.2), FOOT, k * 12.75 - 0.55], [Math.max(s * 12, s * 18.2), 1.5, k * 12.75 + 0.55], PALE, { bottom: false });
  if (detail < 2) return lathe(out, 'trim', [s * 16.2, 0], [[3.3, 1.9, 2.3], [5, 1.3, 1.9], [6.7, 0.3, 0.4]], detail ? 6 : 4, STONE);
  // The dying soldier to the east, the return home to the west: three figures on a rock over the basin.
  lathe(out, 'trim', [s * 16, 0], [[3.3, 1.9, 2.5], [4.1, 1.6, 2.2], [4.5, 1, 1.4]], detail > 2 ? 11 : 7, WARM);
  const seat = { hip: [0, 0.28, 0], neck: [0, 0.61, 0.05], lf: [-0.09, 0, 0.26], lk: [-0.08, 0.27, 0.22], rf: [0.09, 0, 0.2], rk: [0.08, 0.27, 0.2] };
  man(out, 'trim', stand([s * 16.1, 0], 4.3, 3.1, s * 90), { ...seat, hip: [0, 0.34, 0], neck: [0, 0.68, 0.03] }, STONE, detail, { hat: 0.05 });
  man(out, 'trim', stand([s * 16.6, 1.35], 3.7, 3, s * 70), { ...seat, lh: [-0.02, 0.5, 0.24], rh: [0.05, 0.42, 0.22] }, STONE, detail, { hat: 0.05 });
  man(out, 'trim', stand([s * 16.6, -1.45], 3.7, 2.9, s * 115), { ...seat, neck: [0.06, 0.58, 0.14], rh: [0.1, 0.32, 0.26] }, STONE, detail, {});
}

const BASE = [6.9, 20.5];
const body = slope(BASE[0], BASE[1], 7.3, 6.3);
/** The battered base: plinth, rusticated corners, the tablets north and south, the cornice with its brackets. */
function base(out, detail) {
  cube(out, 'stone', 9.2, TOP - 0.1, 5.9, STONE, { bottom: false });
  square(out, 'stone', 8.8, 8.7, 5.9, 6.9, STONE, { topColor: PALE });
  if (detail > 1) cube(out, 'trim', 9.35, TOP - 0.05, 4.5, PALE, { bottom: false });
  square(out, 'stone', 7.3, 6.3, BASE[0], BASE[1], STONE, { top: false });
  cube(out, 'trim', 6.45, 20.4, 21.4, PALE, { bottom: true });
  cube(out, 'trim', 7.05, 21.4, 22.3, PALE, { bottom: true });
  if (detail > 1) cube(out, 'trim', 7.2, 21.95, 22.3, PALE, { bottom: true });
  cube(out, 'stone', 5.65, 22.2, 23.7, STONE, { bottom: false });
  if (!detail) return;
  if (detail > 1) for (const x of [-6.6, 6.6]) for (const z of [-6.6, 6.6]) lathe(out, 'trim', [x, z], [[22.25, 0.55, 0.55], [22.7, 0.62, 0.62], [23.3, 0.4, 0.4], [23.45, 0.1, 0.1]], detail > 2 ? 8 : 5, PALE);
  const all = faces(body);
  all.forEach((F, i) => {
    const front = i < 2;
    if (detail > 2) {
      for (let k = 0; k < 14; k++) {
        const y = 7.05 + k * 0.96;
        if (y > 16.6 && y < 18.1) continue;
        for (const q of [-1, 1]) fbox(out, 'stone', F, Math.min(q * 3.5, q * (body(y + 0.8) + 0.02)), Math.max(q * 3.5, q * (body(y + 0.8) + 0.02)), y, y + 0.82, -0.1, 0.13, k % 3 ? STONE : MILD, { bottom: true });
      }
    } else if (detail > 1) for (let k = 1; k < 7; k++) for (const q of [-1, 1]) { const y = 6.9 + k * 1.92; flat(out, 'stone', F, Math.min(q * 3.5, q * body(y)), Math.max(q * 3.5, q * body(y)), y, y + 0.16, 0.12, JOINT); }
    if (detail > 1) {
      for (const q of [-1, 1]) {
        fbox(out, 'trim', F, Math.min(q * 3.6, q * 6.72), Math.max(q * 3.6, q * 6.72), 16.7, 17.95, -0.1, 0.24, PALE, { bottom: true });
        if (detail > 2) for (const u of [4.35, 5.9]) disc(out, F, q * u, 17.35, 0.5, 0.4, FIELD);
      }
      // Brackets under the cornice.
      const m = detail > 2 ? 8 : 5;
      for (let k = 0; k < m; k++) { const u = -5.7 + (11.4 * k) / (m - 1); abox2(out, F, u - 0.2, u + 0.2, 20.75, 21.45, 6.4 - 0.05, 6.95, WARM); }
    }
    if (front) tablet(out, F, detail);
    else relief(out, F, i === 2 ? 1 : -1, detail);
  });
}
/** A box against face F between distances e0 and e1 from the axis, plumb. */
function abox2(out, F, u0, u1, y0, y1, e0, e1, color, slot = 'trim', bottom = true) {
  const w = F.P(0, y0, 0),
    q = Math.hypot(w[0], w[2]);
  const f = facade([(w[0] / q) * e0, (w[2] / q) * e0], F.along);
  fbox(out, slot, f, u0, u1, y0, y1, 0, e1 - e0, color, { bottom });
}
/** A round boss on a wall. */
function disc(out, F, u, y, r, d, color, slot = 'trim', n = 9) {
  const p = Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
  fan(out, slot, p.map(([a, b]) => F.P(u + (a - u) * 0.8, y + (b - y) * 0.8, d)), color);
  p.forEach((a, i) => { const b = p[(i + 1) % n], k = (v) => F.P(u + (v[0] - u) * 0.8, y + (v[1] - y) * 0.8, d); quad4(out, slot, F.P(...a, 0), F.P(...b, 0), k(b), k(a), color); });
}

/** North and south: the door in its gabled porch, wreaths, two guards, and the tablet with its consoles and gable. */
function tablet(out, F, detail) {
  const s = Math.sign(F.P(0, 8, 0)[2]);
  abox2(out, F, -2, 2, TOP - 0.05, 7.3, 8.5, 10.2, STONE, 'stone', false);
  const f = facade([0, s * 10.2], [s, 0]);
  if (detail > 1) gable(out, f, 0, 2.15, 7.25, 0.75, 0.12, PALE, 'trim', -3);
  flat(out, 'glass', f, -0.95, 0.95, TOP, 6.75, 0.12, DARK);
  if (detail > 1) for (const q of [-1, 1]) fbox(out, 'trim', f, q * 1.15 - 0.2, q * 1.15 + 0.2, TOP, 6.95, -0.1, 0.24, PALE);
  if (detail > 1) fbox(out, 'trim', f, -1.35, 1.35, 6.75, 7.1, -0.1, 0.26, PALE, { bottom: true });
  for (const q of [-1, 1]) {
    abox2(out, F, q * 5.2 - 1.05, q * 5.2 + 1.05, TOP - 0.05, 7.75, 7.2, 10, STONE, 'stone', false);
    if (detail > 1) abox2(out, F, q * 5.2 - 1.2, q * 5.2 + 1.2, 7.4, 7.75, 7.2, 10.15, PALE);
    if (detail > 2) for (const u of [2.65, 3.6]) disc(out, facade([0, s * 9.2], [s, 0]), q * u, 5.3, 0.42, 0.18, PALE);
    const at = stand([s * q * 5.2, s * 8.75], 7.72, 4.25, s > 0 ? 0 : 180);
    if (detail < 2) figure(out, 'trim', [s * q * 5.2, s * 8.75], 7.72, 4.25, STONE, detail);
    else {
      man(out, 'trim', at, q > 0 ? { rh: [0.16, 0.86, 0.1], re: [0.28, 0.74, 0.04] } : { rh: [0.06, 0.62, 0.12] }, STONE, detail, { coat: 0.12, hat: 0.05 });
      limb(out, 'trim', at([-0.2, 0, 0.1]), at([-0.17, 0.95, 0.02]), 0.09, 0.05, 4, STONE);
    }
  }
  fbox(out, 'trim', F, -3.45, 3.45, 7.2, 20.45, -0.1, 0.16, PALE);
  if (detail < 2) return;
  fbox(out, 'trim', F, -2.75, 2.75, 7.9, 16.2, -0.1, 0.3, PALE);
  flat(out, 'stone', F, -2.45, 2.45, 8.2, 15.9, 0.36, FIELD);
  fbox(out, 'trim', F, -3.7, 3.7, 16.2, 16.75, -0.1, 0.75, PALE, { bottom: true });
  gable(out, F, 0, 3.2, 16.75, 0.45, 0.6, PALE, 'trim', -0.6);
  for (const q of [-1, 1]) fbox(out, 'trim', F, q * 3.12 - 0.36, q * 3.12 + 0.36, 13.9, 16.2, -0.1, 0.62, WARM, { bottom: true });
  // The dedication in gilt letters, and the head of an Indian over it.
  fbox(out, 'trim', F, -3.05, 3.05, 17.2, 18.35, -0.1, 0.42, PALE, { bottom: true });
  flat(out, 'bronze', F, -2.6, 2.6, 17.55, 17.8, 0.5, GOLD);
  disc(out, F, 0, 19.4, 0.95, 0.75, WARM, 'trim', detail > 2 ? 12 : 7);
  if (detail < 3) return;
  disc(out, F, 0, 19.55, 0.52, 1.05, PALE);
  [2, 1.5, 1.75, 2.1, 1.6, 1.9, 2.05].forEach((w, i) => flat(out, 'stone', F, -w, w, 15.1 - i * 0.98, 15.42 - i * 0.98, 0.42, JOINT));
}

/** East and west: the group of War or of Peace on its stepped pedestal, under a winged figure in relief. */
function relief(out, F, s, detail) {
  abox(out, 'stone', [Math.min(s * 6, s * 11.3), TOP - 0.1, -4.4], [Math.max(s * 6, s * 11.3), 6.6, 4.4], STONE, { bottom: false });
  abox(out, 'stone', [Math.min(s * 6, s * 10.6), 6.5, -3.4], [Math.max(s * 6, s * 10.6), 8.6, 3.4], STONE, { bottom: false });
  fbox(out, 'trim', F, -3.45, 3.45, 7.2, 20.45, -0.1, 0.16, FIELD);
  const go = (pose, d, z, y, h, turn, o) => man(out, 'trim', stand([s * d, z], y, h, s * 90 + turn), pose, STONE, detail, o);
  if (detail < 2) {
    hip(out, 'trim', [Math.min(s * 6.4, s * 10.2), -3, Math.max(s * 6.4, s * 10.2), 3], 8.5, [Math.min(s * 6.2, s * 8), -2.2, Math.max(s * 6.2, s * 8), 2.2], 13.4, STONE);
    return lathe(out, 'trim', [s * 8.6, 0], [[10.5, 1.1, 1.1], [15.4, 0.8, 0.8], [18, 0.15, 0.15]], 4, PALE);
  }
  // The rocks and drapery they stand on.
  lathe(out, 'trim', [s * 8.4, 0], [[8.55, 2, 3.1], [9.6, 1.9, 2.9], [10.8, 1.5, 2.2], [11.6, 0.9, 1.3]], detail > 2 ? 12 : 7, WARM);
  // Liberty or Peace, more than twice life size, her torch or her flag held high.
  go(s > 0 ? { lh: [-0.34, 1.12, 0.12], le: [-0.24, 0.92, 0.06], rh: [0.24, 0.52, 0.16] } : { lh: [-0.3, 1.02, 0.12], le: [-0.26, 0.82, 0.08], rh: [0.26, 0.7, 0.2] }, 8.7, 0, 11.2, 5.1, 0, { robe: 1 });
  const up = stand([s * 8.7, 0], 11.2, 5.1, s * 90);
  if (s > 0) limb(out, 'bronze', up([-0.34, 1.06, 0.12]), up([-0.36, 1.36, 0.12]), 0.12, 0.3, 6, IRON);
  else {
    limb(out, 'trim', up([-0.26, 0.4, 0.14]), up([-0.36, 1.62, 0.1]), 0.1, 0.07, 5, STONE);
    for (const k of [0, 1]) { const q = [up([-0.35, 1.5, 0.09]), up([-0.1, 1.2, 0.02]), up([-0.12, 0.55, -0.02]), up([-0.3, 0.7, 0.05])]; quad4(out, 'trim', ...(k ? q.reverse() : q), PALE); }
  }
  // Soldiers and people round her, standing, kneeling and fallen.
  const kneel = { hip: [0, 0.32, 0], neck: [0, 0.64, 0.08], lf: [-0.09, 0, 0.2], lk: [-0.09, 0.28, 0.2], rf: [0.09, 0, -0.22], rk: [0.08, 0.03, 0.04] };
  go({ rh: [0.08, 0.5, 0.24], lh: [-0.1, 0.62, 0.22] }, 8, 2.1, 10.2, 4, 25, { hat: 0.05 });
  go({ lh: [-0.04, 0.55, 0.26] }, 7.9, -2.1, 10.4, 4, -25, { hat: 0.05, coat: 0.12 });
  go(kneel, 9.4, 1.9, 8.9, 3.8, 35, { hat: 0.05 });
  go({ ...kneel, rh: [0.1, 0.4, 0.3], lh: [-0.06, 0.42, 0.32] }, 9.4, -1.9, 8.9, 3.8, -20, {});
  if (detail > 2) {
    go({ hip: [0, 0.16, 0], neck: [0.1, 0.42, 0.1], lf: [-0.12, 0, 0.4], lk: [-0.1, 0.16, 0.24], rf: [0.12, 0, 0.36], rk: [0.1, 0.12, 0.2] }, 9.5, 0.2, 9.2, 3.8, 70, {});
    go({}, 7.4, 0.9, 12.4, 3.6, 10, { hat: 0.05 });
    limb(out, 'trim', [s * 8.6, 11, 1.5], [s * 10.1, 12, 0.7], 0.42, 0.34, 9, WARM);
    limb(out, 'trim', [s * 9.3, 9.6, 2.7], [s * 9.9, 13.6, 1.8], 0.07, 0.05, 4, WARM);
  }
  // The winged figure over them.
  fbox(out, 'trim', F, -0.5, 0.5, 16.4, 19, -0.1, 0.8, STONE, { bottom: true });
  disc(out, F, 0, 19.5, 0.42, 0.95, STONE);
  for (const q of [-1, 1]) wing(out, 'trim', F, q, [[0.4, 17.4], [3.1, 18.7], [3.3, 19.9], [2, 19.7], [0.4, 18.9]], 0.2, 0.75, PALE, detail);
}
/** A spread wing or a banner: a flat plate of the outline p ([u, y], for the right side) thickened from d0 to d1. */
function wing(out, slot, F, q, p, d0, d1, color, detail) {
  const o = (q > 0 ? p : p.slice().reverse()).map(([u, y]) => [q * u, y]);
  fan(out, slot, o.map(([u, y]) => F.P(u, y, d1)), color);
  if (detail > 1) o.forEach((a, i) => { const b = o[(i + 1) % o.length]; quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color); });
}

const waist = slope(23.7, 28.4, 4.45, 4.15);
/** The army's bronze band: a heap of arms on every face, cannon at the corners, a shield and an eagle in the middle. */
function army(out, detail) {
  square(out, 'stone', 4.45, 4.15, 23.6, 28.4, STONE, { top: false });
  cube(out, 'trim', 4.3, 28.35, 28.8, PALE, { bottom: true });
  square(out, 'stone', 4.05, 3.55, 28.8, 29.6, STONE, { top: false });
  square(out, 'stone', 3.55, 3.3, 29.6, 31.6, STONE, { top: false });
  if (!detail) return square(out, 'bronze', 5.5, 4.3, 23.6, 26.2, BRONZE);
  square(out, 'bronze', 5.35, 4.6, 23.65, detail > 1 ? 24.9 : 26.2, BRONZE);
  faces(waist).forEach((F) => {
    for (const q of [-1, 1]) {
      wing(out, 'bronze', F, q, [[0.25, 26.5], [1.5, 27.3], [1.6, 28.4], [0.25, 27.5]], 0.25, 0.85, BRONZE, detail);
      wing(out, 'bronze', F, q, [[1.5, 27.3], [3.1, 26.45], [2.9, 27.7], [1.6, 28.4]], 0.2, 0.75, BRONZE, detail);
    }
    if (detail < 2) return;
    // Shield, eagle's body, ox skull under them.
    fbox(out, 'bronze', F, -1.05, 1.05, 24, 26.2, 0, 1.15, BRONZE, { bottom: true });
    fan(out, 'bronze', [F.P(-1.05, 24, 1.15), F.P(0, 23.3, 1.1), F.P(1.05, 24, 1.15)], BRONZE);
    fbox(out, 'bronze', F, -0.32, 0.32, 26.1, 27.6, 0, 1.0, BRONZE, { bottom: true });
    limb(out, 'bronze', F.P(0, 27.4, 0.7), F.P(0, 28.45, 0.95), 0.3, 0.17, 5, BRONZE);
    limb(out, 'bronze', F.P(0, 28.4, 0.85), F.P(0, 28.3, 1.4), 0.17, 0.04, 4, BRONZE);
    for (const q of [-1, 1]) {
      limb(out, 'bronze', F.P(q * 2.6, 24.6, 0.7), F.P(q * 6.1, 25, 0.9), 0.26, 0.24, detail > 2 ? 9 : 5, BRONZE);
      limb(out, 'bronze', F.P(q * 1.4, 24.1, 1.1), F.P(q * 3.9, 25.6, 0.6), 0.3, 0.2, detail > 2 ? 7 : 4, BRONZE);
      if (detail < 3) continue;
      limb(out, 'bronze', F.P(q * 2.6, 25.5, 0.6), F.P(q * 5.7, 25.9, 0.5), 0.24, 0.2, 8, BRONZE);
      limb(out, 'bronze', F.P(q * 3, 24.2, 0.9), F.P(q * 3.15, 24.25, 1.25), 0.72, 0.72, 12, BRONZE);
      limb(out, 'bronze', F.P(q * 2.3, 25.2, 0.7), F.P(q * 2.7, 26.9, 0.9), 0.4, 0.22, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 2.7, 26.9, 0.8), F.P(q * 3.1, 26.45, 1.25), 0.24, 0.13, 6, BRONZE);
      limb(out, 'bronze', F.P(q * 4.3, 24.1, 1), F.P(q * 4.9, 25.4, 1.1), 0.42, 0.3, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 1.6, 23.8, 1.2), F.P(q * 4.4, 24, 1.3), 0.34, 0.3, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 1.2, 24, 1.1), F.P(q * 1.9, 27, 0.7), 0.06, 0.03, 4, BRONZE);
      limb(out, 'bronze', F.P(q * 3.4, 25.1, 0.8), F.P(q * 4.5, 25.7, 0.6), 0.5, 0.3, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 1.3, 24.9, 0.9), F.P(q * 2.4, 25.6, 0.5), 0.5, 0.35, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 5, 23.9, 1), F.P(q * 5.5, 24.6, 1), 0.4, 0.3, 7, BRONZE);
      limb(out, 'bronze', F.P(q * 3.3, 24.4, 1.1), F.P(q * 4.6, 26.7, 0.4), 0.06, 0.03, 4, BRONZE);
    }
  });
}

/** The navy's band: the bows of four ships at the corners and a wreath with a medallion on every side. */
function navy(out, detail) {
  square(out, 'bronze', 3.4, 3.75, 31.6, 34, BRONZE, { topColor: BRONZE });
  cube(out, 'bronze', 3.4, 34, 34.4, BRONZE, { bottom: false });
  for (const x of [1, -1]) for (const z of [1, -1]) {
    const p = (a, y, b) => [x * a, y, z * b],
      tip = p(5, 35.3, 5),
      keel = p(3.3, 32, 3.3),
      a = p(3.5, 34.3, 1.3),
      b = p(1.3, 34.3, 3.5),
      m = p(4.25, 33.2, 4.25);
    const f = (...t) => tri(out, 'bronze', ...(x * z > 0 ? t : t.reverse()), BRONZE);
    f(a, b, tip);
    f(keel, a, m);
    f(m, a, tip);
    f(b, keel, m);
    f(b, m, tip);
    if (detail) limb(out, 'bronze', p(4.3, 34.7, 4.3), p(5.75, 35.9, 5.75), 0.2, 0.12, detail > 2 ? 7 : 4, BRONZE);
    if (detail > 2) for (const [u, v] of [[3.95, 2.4], [2.4, 3.95]]) limb(out, 'bronze', p(u - 0.3, 33.7, v - 0.3 + (u > v ? 0.3 : 0)), p(u + (u > v ? 0.65 : 0.1), 33.75, v + (u > v ? 0.1 : 0.65)), 0.13, 0.1, 6, BRONZE);
  }
  if (detail < 2) return;
  for (const F of faces(slope(31.6, 34, 3.4, 3.75))) {
    disc(out, F, 0, 33.05, 1.25, 0.35, BRONZE, 'bronze', detail > 2 ? 14 : 8);
    if (detail > 2) disc(out, F, 0, 33.05, 0.75, 0.55, VICTORY, 'bronze', 12);
    for (const q of [-1, 1]) wing(out, 'bronze', F, q, [[0, 30.9], [0.8, 31.2], [1.5, 32], [0, 32]], 0, 0.8, BRONZE, detail);
  }
}

const shaft = slope(34.4, 64.8, 3.1, 2.4);
/** The shaft with its slits, the band of dates, the capital of eagles, the lookout and Victory. */
function obelisk(out, detail) {
  square(out, 'stone', 3.1, 2.4, 34.4, 64.8, STONE, { top: false });
  if (detail) cube(out, 'bronze', shaft(61.2) + 0.2, 60.3, 62.1, BRONZE);
  square(out, 'trim', 2.42, 3.1, 64.6, 67.6, WARM, { top: false });
  cube(out, 'trim', 3.22, 67.5, 68.4, PALE, { bottom: true });
  cube(out, 'stone', 2.95, 68.3, 69.5, STONE, { bottom: false, });
  if (detail > 1) cube(out, 'trim', 3.05, 69.3, 69.6, PALE, { bottom: true });
  square(out, 'glass', 2.75, 1.95, 69.5, 71.5, LOOKOUT, { top: false });
  cube(out, 'trim', 2.05, 71.4, 72.2, PALE, { bottom: true });
  if (detail > 1) {
    faces(shaft).forEach((F, i) => {
      for (const y of [36.2, 43.2, 50.1, 56.6]) flat(out, 'glass', F, -0.27, 0.27, y, y + 1.35, 0.06, DARK);
      fbox(out, 'trim', F, -0.75, 0.75, 58.1, 58.35, -0.1, 0.4, PALE, { bottom: true });
      flat(out, 'trim', F, -1.25, 1.25, 60.75, 61.7, 0.28, PALE);
      if (detail < 3) return;
      digits(out, F, i < 2 ? '1861' : '1865', 60.86, 0.72);
      for (let y = 36; y < 60; y += 1.95) flat(out, 'stone', F, -shaft(y), shaft(y), y, y + 0.07, 0.05, JOINT);
    });
    // Eagles at the corners and the middles of the capital.
    for (const [o, d] of SIDES) {
      const n = [o[0], o[1]];
      for (const u of detail > 2 ? [-1, 0, 1] : [-1]) {
        const at = u ? [n[0] * 2.95 + d[0] * u * 2.95, n[1] * 2.95 + d[1] * u * 2.95] : [n[0] * 3, n[1] * 3];
        if (u > 0) continue;
        lathe(out, 'trim', at, [[64.6, 0.16, 0.16], [65.4, 0.42, 0.42], [66.7, 0.4, 0.4], [67.2, 0.22, 0.22], [67.6, 0.26, 0.26]], detail > 2 ? 7 : 5, PALE);
      }
      const F = facade([n[0] * 2.95, n[1] * 2.95], d);
      if (detail > 2) {
        for (const q of [-1, 1]) for (const c of [0, 2.95]) { const k = c ? -1 : 1; const w = [[c + k * 0.2, 65.4], [c + k * 1.25, 66.3], [c + k * 1.3, 67.3], [c + k * 0.2, 66.9]]; wing(out, 'trim', F, q, k > 0 ? w : w.slice().reverse(), -0.3, 0.2, PALE, detail); }
        for (const u of [-2, -1, 0, 1, 2]) flat(out, 'glass', F, u - 0.2, u + 0.2, 68.65, 69.1, 0.05, DARK);
      }
    }
    for (const F of faces(slope(69.5, 71.5, 2.75, 1.95))) for (const u of detail > 2 ? [-1, -0.34, 0.34, 1] : [-1, 1]) {
      const v = (y) => u * (y > 70 ? 1.95 : 2.75);
      quad4(out, 'trim', F.P(v(69.5) - 0.06, 69.5, 0.06), F.P(v(69.5) + 0.06, 69.5, 0.06), F.P(v(71.5) + 0.06, 71.5, 0.06), F.P(v(71.5) - 0.06, 71.5, 0.06), PALE);
    }
  }
  victory(out, detail);
}
const DIGIT = { 1: [[0.3, 0, 0.3, 1]], 8: [[0, 0, 0, 1], [0.55, 0, 0.55, 1], [0, 0.05, 0.55, 0.05], [0, 0.5, 0.55, 0.5], [0, 0.95, 0.55, 0.95]], 6: [[0, 0, 0, 1], [0.55, 0, 0.55, 0.5], [0, 0.05, 0.55, 0.05], [0, 0.5, 0.55, 0.5], [0, 0.95, 0.55, 0.95]], 5: [[0, 0.5, 0, 1], [0.55, 0, 0.55, 0.5], [0, 0.05, 0.55, 0.05], [0, 0.5, 0.55, 0.5], [0, 0.95, 0.55, 0.95]] };
function digits(out, F, text, y, h) {
  [...text].forEach((c, i) => { for (const [a, b, p, q] of DIGIT[c]) strip(out, 'bronze', F, [(i - 1.95) * h * 0.78 + a * h, y + b * h], [(i - 1.95) * h * 0.78 + p * h, y + q * h], 0.34, h * 0.17, DARK); });
}

/** Victory on her globe: helmet, a torch in the raised left hand, a sword held point down in the right. */
function victory(out, detail) {
  if (!detail) return lathe(out, 'bronze', [0, 0], [[72.1, 1, 1], [77.5, 0.75, 0.75], [82.2, 0.3, 0.3]], 4, VICTORY);
  ball(out, 'bronze', [0, 72.95, 0], [1.05, 0.9, 1.05], detail > 2 ? 12 : 6, detail > 2 ? 7 : 4, VICTORY);
  const at = stand([0, 0], 73.5, 8.2, 0);
  man(out, 'bronze', at, { lh: [-0.25, 1.12, 0.06], le: [-0.21, 0.92, 0.03], re: [0.2, 0.74, 0.08], rh: [0.33, 0.72, 0.16] }, VICTORY, Math.max(detail, 2), { robe: 1 });
  limb(out, 'bronze', at([-0.25, 1.1, 0.06]), at([-0.26, 1.24, 0.06]), 0.16, 0.36, detail > 2 ? 8 : 5, VICTORY);
  limb(out, 'bronze', at([-0.26, 1.24, 0.06]), at([-0.26, 1.31, 0.06]), 0.3, 0.05, detail > 2 ? 7 : 4, GOLD);
  limb(out, 'bronze', at([0.4, 0.86, 0.2]), at([0.08, 0.1, 0.13]), 0.2, 0.08, 4, VICTORY);
  if (detail > 1) limb(out, 'bronze', at([0.29, 0.79, 0.18]), at([0.39, 0.71, 0.18]), 0.12, 0.12, 4, VICTORY);
  if (detail > 2) {
    // The crest of her helmet and the folds of the robe.
    limb(out, 'bronze', at([0, 0.99, -0.07]), at([0, 1.05, 0.06]), 0.4, 0.26, 6, VICTORY);
    for (const [u, w] of [[-0.09, 0.09], [0.02, 0.13], [0.11, 0.07]]) limb(out, 'bronze', at([u, 0.01, w]), at([u * 0.5, 0.5, 0.07]), 0.42, 0.24, 6, VICTORY);
  }
}

function build(out, detail) {
  terrace(out, detail);
  for (const s of [1, -1]) cascade(out, s, detail);
  base(out, detail);
  army(out, detail);
  navy(out, detail);
  obelisk(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'trim', 'bronze', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

