/**
 * Lincoln Tomb, Oak Ridge Cemetery, Springfield, Illinois (Larkin Goldsmith Mead, 1868-1874; rebuilt 1899-1901 and
 * 1930-1931): a terrace of grey granite with a round vestibule to the south and the round burial chamber to the north,
 * flights of steps climbing to its roof on either side of both, and in the middle a high pedestal with
 * four round bastions of bronze soldiers, the bronze Lincoln and a tapering obelisk of 117 feet.
 *
 * Frame (footprint.json): the obelisk stands at the origin, +X runs east and +Z south to the entrance. Plan and heights
 * are read from the USGS lidar survey of 2017; Y = 0 is the lawn round the tomb. Levels: 0 skyline … 3 closeup.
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
};

const GRANITE = rgb('cbcac1'),
  PALE = rgb('d3d2c9'),
  JOINT = rgb('b3b2a9'),
  PLATE = rgb('bcbbb2'),
  SLATE = rgb('8f9190'),
  FLOOR = rgb('bfbdb3');
const BRONZE = rgb('4a443d'),
  PLAQUE = rgb('3a3733'),
  DARK = rgb('2f2b27');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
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

/** A horse standing `h` at the withers, its body tilted up by `rear` degrees. */
function horse(out, slot, [x, z], y, h, heading, rear, color, detail) {
  const at0 = stand([x, z], y, h, heading),
    t = (rear * Math.PI) / 180,
    n = [3, 4, 5, 8][detail];
  // Everything but the hind legs turns about the hocks' line.
  const at = ([a, b, c]) => { const u = c + 0.42, v = b - 0.62; return at0([a, 0.62 + v * Math.cos(t) + u * Math.sin(t), -0.42 + u * Math.cos(t) - v * Math.sin(t)]); };
  const p = (a, b, ra, rb, f = at, g = at) => limb(out, slot, f(a), g(b), ra * h, rb * h, n, color);
  p([0, 0.78, -0.5], [0, 0.76, 0.05], 0.2, 0.19);
  p([0, 0.76, 0.05], [0, 0.8, 0.4], 0.19, 0.17);
  p([0, 0.82, 0.3], [0, 1.22, 0.62], 0.16, 0.09);
  p([0, 1.27, 0.54], rear > 5 ? [0, 0.92, 0.72] : [0, 1.02, 0.86], 0.09, 0.05);
  if (detail > 2) for (const s of [-0.05, 0.05]) p([s, 1.3, 0.5], [s * 1.2, 1.4, 0.5], 0.03, 0.01);
  if (detail > 1) p([0, 1.24, 0.5], [0, 0.96, 0.26], 0.05, 0.03);
  for (const s of [-0.1, 0.1]) {
    p([s, 0, -0.42], [s, 0.36, -0.52], 0.035, 0.05, at0, at0);
    p([s, 0.36, -0.52], [s, 0.72, -0.42], 0.05, 0.11, at0, at);
    const lift = rear > 5 ? 0.3 : 0;
    p([s, 0.7, 0.34], [s, 0.4, 0.34 + lift * 0.8], 0.08, 0.045);
    p([s, 0.4, 0.34 + lift * 0.8], [s, lift ? 0.16 : 0, 0.34 + lift * 0.3], 0.045, 0.035);
  }
  p([0, 0.88, -0.66], [0, 0.4, -0.78], 0.06, 0.03);
}

const FOOT = -1.2,
  HX = 11.1, // half the terrace's width and depth
  HZ = 10.9,
  DECK = 4.5,
  RAIL = 5.3,
  R = 4.95, // the round rooms, their centres 1.6 m out from the terrace
  C = 12.45;
/** The terrace's outline with its two round ends, `e` metres outside the walls. */
function plan(e, n) {
  const p = [];
  for (const s of [1, -1]) {
    p.push([s * (HX + e), -s * (HZ + e)], [s * (HX + e), s * (HZ + e)], [s * (R + e), s * (HZ + e)]);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      p.push([s * (R + e) * Math.cos(a), s * (C + (R + e) * Math.sin(a))]);
    }
    p.push([-s * (R + e), s * (HZ + e)]);
  }
  return outwardRing(p);
}
const south = (d) => facade([0, d], [1, 0]);

/** A balustrade on a wall face from a to b. */
function rail(out, a, b, detail, y = DECK, Y = RAIL) {
  const f = wallFace(a, b);
  if (f.length > 0.3) balustrade(out, f, 0, f.length, y, Y, 0, detail, { pier: 3.6, color: PALE, thick: 0.34, step: 0.5 });
}

/** The tomb's walls with their footing and cornice, the parapet, and the flights of steps. */
function terrace(out, detail) {
  const n = [6, 8, 14, 28][detail];
  extrude(out, 'stone', plan(0, n), FOOT, DECK, GRANITE, { bottom: false, topColor: FLOOR });
  extrude(out, 'trim', plan(0.12, n), FOOT, 0.55, GRANITE, { bottom: false });
  if (detail > 1) {
    extrude(out, 'trim', plan(0.3, n), 4.12, 4.5, PALE, { bottom: true, topColor: FLOOR });
    extrude(out, 'trim', plan(0.14, n), 3.9, 4.14, PALE, { bottom: true, top: false });
  } else extrude(out, 'trim', plan(0.26, n), 4, 4.52, PALE, { bottom: true, topColor: FLOOR });
  if (detail > 2) {
    // The courses of the granite, faintly.
    const p = plan(0.05, n);
    for (let i = 0; i < p.length; i++) {
      const f = wallFace(p[i], p[(i + 1) % p.length]);
      if (f.length > 0.2) for (const y of [1.2, 1.85, 2.5, 3.15]) flat(out, 'stone', f, 0, f.length, y, y + 0.06, 0, JOINT);
    }
  }
  if (detail < 2) {
    // The parapet as a plain wall.
    const p = plan(0.05, n);
    for (let i = 0; i < p.length; i++) {
      const f = wallFace(p[i], p[(i + 1) % p.length]);
      if (f.length > 0.1) fbox(out, 'trim', f, 0, f.length, DECK - 0.05, RAIL, -0.3, 0, PALE);
    }
  } else {
    for (const s of [1, -1]) {
      const q = (x, z) => [s * x, s * z];
      rail(out, q(HX, HZ), q(HX, -HZ), detail);
      rail(out, q(R + 0.1, HZ), q(HX, HZ), detail);
      rail(out, q(-HX, HZ), q(-R - 0.1, HZ), detail);
      const m = detail > 2 ? 10 : 6;
      for (let i = 0; i < m; i++) {
        const at = (k) => { const a = Math.PI - (k / m) * Math.PI; return q(R * Math.cos(a), C + R * Math.sin(a)); };
        const f = wallFace(at(i), at(i + 1)),
          L = f.length;
        fbox(out, 'trim', f, -0.03, L + 0.03, RAIL - 0.17, RAIL, -0.36, 0.04, PALE, { bottom: true });
        fbox(out, 'trim', f, -0.02, L + 0.02, DECK - 0.05, DECK + 0.14, -0.32, 0, PALE);
        const k = detail > 2 ? 3 : 2;
        for (let j = 0; j < k; j++) { const u = (L * (j + 0.5)) / k; fbox(out, 'trim', f, u - 0.11, u + 0.11, DECK + 0.1, RAIL - 0.12, -0.28, -0.04, PALE); }
      }
    }
  }
  for (const s of [1, -1]) for (const k of [1, -1]) steps(out, s, k, detail);
  if (!detail) return;
  // The way in: a granite frame, the bronze door and the tablet over it.
  const F = south(C + R);
  fbox(out, 'trim', F, -1.05, 1.05, FOOT, 3.05, -0.6, 0.12, PALE);
  flat(out, 'bronze', F, -0.62, 0.62, 0, 2.5, 0.2, DARK);
  if (detail > 1) {
    fbox(out, 'trim', F, -1.2, 1.2, 2.72, 3.1, -0.4, 0.26, PALE, { bottom: true });
    fbox(out, 'bronze', F, -0.5, 0.5, 3.2, 3.95, -0.3, 0.16, PLAQUE, { bottom: true });
  }
  if (detail > 2) for (const u of [-0.31, 0.31]) flat(out, 'bronze', F, u - 0.22, u + 0.22, 0.25, 2.3, 0.26, BRONZE);
}

/** One flight along the terrace's wall, falling outward: solid under the treads, a raking balustrade on its outer edge. */
function steps(out, s, k, detail) {
  // Heading along the wall: u from the round room (high) to the corner (low).
  const F = facade([0, s * (HZ - 0.02)], [k, 0]);
  const out2 = Math.sign(F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]) === s ? 1 : -1;
  const box = (slot, a, b, y, Y, d0, d1, c) => { const [p, q] = [F.P(a, y, out2 * d0), F.P(b, Y, out2 * d1)]; abox(out, slot, p.map((v, i) => Math.min(v, q[i])), p.map((v, i) => Math.max(v, q[i])), c, { bottom: false }); };
  const u0 = 4.5,
    u1 = 11.6,
    n = [2, 3, 7, 14][detail];
  for (let i = 0; i < n; i++) box('stone', u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n, FOOT, DECK * (1 - (i + (detail > 1 ? 1 : 0.6)) / (n + 1)), 0, 2.2, GRANITE);
  const G = facade([0, F.P(0, 0, out2 * 2.2)[2]], [s, 0]),
    e = s * k;
  const y = (u) => DECK - ((u - u0) / (u1 - u0)) * (DECK - 0.35);
  const bar = (a, b, lo, hi, d0, d1, c) => {
    for (const [d, w] of [[d1, 1], [d0, -1]]) {
      const p = [G.P(e * a, y(a) + lo, d), G.P(e * b, y(b) + lo, d), G.P(e * b, y(b) + hi, d), G.P(e * a, y(a) + hi, d)];
      quad4(out, 'trim', ...(e * w > 0 ? p : p.reverse()), c);
    }
    for (const [h, w] of [[hi, 1], [lo, -1]]) {
      const p = [G.P(e * a, y(a) + h, d1), G.P(e * b, y(b) + h, d1), G.P(e * b, y(b) + h, d0), G.P(e * a, y(a) + h, d0)];
      quad4(out, 'trim', ...(e * w > 0 ? p : p.reverse()), c);
    }
  };
  if (detail < 2) return bar(u0, u1, -0.3, 0.75, -0.3, 0, PALE);
  bar(u0 - 0.1, u1, 0.6, 0.8, -0.32, 0.04, PALE);
  bar(u0 - 0.1, u1, -0.35, 0.14, -0.3, 0, PALE);
  const m = detail > 2 ? 13 : 5;
  for (let i = 0; i < m; i++) {
    const u = u0 + 0.3 + ((u1 - u0 - 0.6) * (i + 0.5)) / m,
      w = detail > 2 ? 0.11 : 0.2;
    const [p, q] = [G.P(e * (u - w), y(u) - 0.05, -0.27), G.P(e * (u + w), y(u) + 0.68, -0.04)];
    abox(out, 'trim', p.map((v, i2) => Math.min(v, q[i2])), p.map((v, i2) => Math.max(v, q[i2])), PALE, { bottom: false });
  }
  const [p, q] = [G.P(e * (u1 - 0.1), FOOT, -0.45), G.P(e * (u1 + 0.55), 1.2, 0.12)];
  abox(out, 'trim', p.map((v, i) => Math.min(v, q[i])), p.map((v, i) => Math.max(v, q[i])), PALE, { bottom: false });
}

/** A square with cut corners, half `h`, cut `c`. */
const cut = (h, c) => outwardRing([[h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h], [h - c, -h]]);
/** A state's shield, one of the ring that runs round the pedestal and its bastions. */
function shield(out, F, u, detail) {
  if (detail < 3) return flat(out, 'trim', F, u - 0.3, u + 0.3, 6.75, 7.55, 0.12, PALE);
  const p = [[u - 0.32, 7.55], [u - 0.32, 7.0], [u, 6.68], [u + 0.32, 7.0], [u + 0.32, 7.55]];
  pane(out, 'trim', F, p.slice().reverse(), 0.12, PALE);
  reveal(out, 'trim', F, p.slice().reverse(), p.slice().reverse(), 0.12, 0, PLATE);
}

const BASTION = 4.45;
function pedestal(out, detail) {
  extrude(out, 'stone', cut(4.3, 0.6), DECK - 0.1, 9.6, GRANITE, { bottom: false, topColor: PALE });
  extrude(out, 'trim', cut(4.5, 0.6), 9.5, 9.95, detail > 1 ? SLATE : PALE, { bottom: true, topColor: PALE });
  const n = [6, 8, 14, 24][detail];
  for (const x of [-BASTION, BASTION])
    for (const z of [-BASTION, BASTION]) {
      lathe(out, 'stone', [x, z], detail > 1 ? [[DECK - 0.1, 1.72, 1.72], [8.35, 1.66, 1.66], [8.4, 1.76, 1.76], [8.62, 1.76, 1.76], [8.68, 1.6, 1.6], [8.8, 1.6, 1.6]] : [[DECK - 0.1, 1.72, 1.72], [8.8, 1.7, 1.7]], n, GRANITE);
      if (detail > 1) lathe(out, 'bronze', [x, z], [[8.78, 1.42, 1.42], [8.98, 1.36, 1.36]], detail > 2 ? 16 : 8, BRONZE);
      if (detail < 2) continue;
      const base = Math.atan2(z, x);
      for (const a of [-0.9, -0.3, 0.3, 0.9]) {
        const q = base + a,
          p = [x + 1.69 * Math.cos(q), z + 1.69 * Math.sin(q)];
        shield(out, facade(p, [Math.sin(q), -Math.cos(q)]), 0, detail);
      }
    }
  if (detail > 1)
    for (const [o, d] of [[[0, 4.3], [1, 0]], [[0, -4.3], [-1, 0]], [[4.3, 0], [0, -1]], [[-4.3, 0], [0, 1]]]) {
      const F = facade(o, d);
      for (const u of [-1.9, -0.95, 0, 0.95, 1.9]) shield(out, F, u, detail);
      if (detail > 2) {
        flat(out, 'trim', F, -2.7, 2.7, 7.12, 7.3, 0.07, PLATE);
        fbox(out, 'trim', F, -2.7, 2.7, 7.95, 8.1, 0, 0.1, PALE, { bottom: true });
      }
    }
  // The tablet with his name, and the block he stands on with the arms of the state.
  const F = south(4.3);
  if (detail > 1) flat(out, 'trim', F, -1.35, 1.35, 8.5, 9.2, 0.1, PLATE);
  if (detail > 2) letters(out, F, 'LINCOLN', 0, 8.65, 0.42);
  abox(out, 'stone', [-1.1, 9.9, 2], [1.1, 11.75, 3.9], PALE, { bottom: false });
  if (detail) {
    abox(out, 'trim', [-1.16, 11.6, 1.95], [1.16, 11.85, 3.96], PALE, { bottom: true });
    flat(out, 'bronze', south(3.9), -0.48, 0.48, 10.35, 11.4, 0.1, PLAQUE);
  }
}

/** Raised capitals of a few strokes, enough for one name. */
const STROKES = { L: [[0, 1, 0, 0], [0, 0, 0.6, 0]], I: [[0.3, 0, 0.3, 1]], N: [[0, 0, 0, 1], [0, 1, 0.65, 0], [0.65, 0, 0.65, 1]], C: [[0.6, 0.95, 0, 0.95], [0, 1, 0, 0], [0, 0.05, 0.6, 0.05]], O: [[0, 0, 0, 1], [0, 0.95, 0.65, 0.95], [0.65, 1, 0.65, 0], [0.65, 0.05, 0, 0.05]] };
function letters(out, F, text, u, y, h) {
  const w = h * 0.92,
    a = u - (text.length * w) / 2 + w * 0.15;
  [...text].forEach((c, i) => {
    for (const [x0, y0, x1, y1] of STROKES[c]) strip(out, 'trim', F, [a + i * w + x0 * h, y + y0 * h], [a + i * w + x1 * h, y + y1 * h], 0.16, h * 0.2, PALE);
  });
}

/** The obelisk: a plinth with cut corners, the tapering shaft with its two pairs of grooves, a frieze of portholes and the point. */
function obelisk(out, detail) {
  const w = (y) => 1.86 - ((y - 10.9) / (33.2 - 10.9)) * 0.86;
  const sq = (h, y) => [[h, y, -h], [h, y, h], [-h, y, h], [-h, y, -h]];
  const stage = (y, Y, a = w(y), b = w(Y), color = GRANITE, slot = 'stone') => {
    const p = sq(a, y),
      q = sq(b, Y);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fan(out, slot, [p[j], p[i], q[i], q[j]].slice(), color); }
  };
  extrude(out, 'trim', cut(2.15, 0.45), 9.85, 10.95, PALE, { bottom: false });
  stage(10.9, 33.3);
  stage(33.3, 34.35, 0.94, 0.92, PLATE);
  if (detail > 1) {
    for (const y of [18.7, 19.75, 33.15, 34.2]) abox(out, 'trim', [-w(Math.min(y, 33.2)) - 0.06, y, -w(Math.min(y, 33.2)) - 0.06], [w(Math.min(y, 33.2)) + 0.06, y + 0.16, w(Math.min(y, 33.2)) + 0.06], SLATE, { bottom: true });
    if (detail > 2) {
      for (let y = 12.2; y < 33; y += 1.32) if (Math.abs(y - 19.2) > 0.9) for (const [o, d] of SIDES) flat(out, 'stone', facade([o[0] * w(y), o[1] * w(y)], d), -w(y), w(y), y, y + 0.06, 0.05, JOINT);
    }
    for (const [o, d] of SIDES) for (const u of [-0.52, 0, 0.52]) {
      const F = facade([o[0] * 0.95, o[1] * 0.95], d);
      fan(out, 'bronze', Array.from({ length: detail > 2 ? 10 : 6 }, (_, i, m = detail > 2 ? 10 : 6) => F.P(u + 0.17 * Math.cos((i / m) * 6.28318), 33.75 + 0.17 * Math.sin((i / m) * 6.28318), 0.06)), DARK);
    }
  }
  const tip = [0, 35.65, 0],
    p = sq(0.98, 34.33);
  for (let i = 0; i < 4; i++) tri(out, 'stone', p[(i + 1) % 4], p[i], tip, PALE);
  if (detail > 1) lathe(out, 'bronze', [0, 0], [[35.45, 0.07, 0.07], [35.95, 0.05, 0.05], [36, 0.14, 0.14], [36.1, 0.14, 0.14]], 6, BRONZE);
}
const SIDES = [[[0, 1], [1, 0]], [[0, -1], [-1, 0]], [[1, 0], [0, -1]], [[-1, 0], [0, 1]]];

/** The five bronzes by Larkin Mead: Lincoln, and infantry, cavalry, artillery and navy on the bastions. */
function bronzes(out, detail) {
  const lump = (x, z, y, h, r) => lathe(out, 'bronze', [x, z], [[y, r, r], [y + h * 0.6, r * 0.75, r * 0.75], [y + h, r * 0.2, r * 0.2]], detail ? 5 : 4, BRONZE);
  if (detail < 2) {
    lump(0, 3, 11.8, 3.1, 0.5);
    for (const x of [-BASTION, BASTION]) for (const z of [-BASTION, BASTION]) lump(x, z, 8.75, 2.9, 1.1);
    return;
  }
  const y = 8.95,
    go = (pose, x, z, h, heading, o) => man(out, 'bronze', stand([x, z], y, h, heading), pose, BRONZE, detail, o);
  // Lincoln, his coat open, the proclamation held out in one hand, the other on the fasces and flag beside him.
  man(out, 'bronze', stand([0, 2.95], 11.83, 3.05, 0), { rf: [0.07, 0, 0.09], re: [0.18, 0.62, 0.02], rh: [0.23, 0.5, 0.12], lh: [-0.2, 0.46, 0.08] }, BRONZE, detail, { coat: 0.2 });
  lathe(out, 'bronze', [-0.62, 2.9], [[11.83, 0.3, 0.3], [12.9, 0.22, 0.22], [13.15, 0.12, 0.12]], detail > 2 ? 8 : 5, BRONZE);
  const B = BASTION;
  // Infantry, to the south-west: the officer points ahead, the flag flies behind him, two men at his sides.
  go({ lh: [-0.42, 0.98, 0.3], le: [-0.27, 0.84, 0.16], lf: [-0.16, 0, 0.12], rk: [0.1, 0.27, -0.06], rf: [0.16, 0, -0.16] }, -B, B, 2.05, 20, { coat: 0.12, hat: 0.05 });
  go({ hip: [0, 0.4, 0], neck: [-0.02, 0.7, 0.12], lf: [-0.14, 0, 0.16], rf: [0.12, 0, -0.18], rh: [0.05, 0.42, 0.24], lh: [-0.05, 0.55, 0.3] }, -B + 0.75, B + 0.45, 1.95, 15, { coat: 0.1, hat: 0.05 });
  go({ hip: [0, 0.42, 0], neck: [0.02, 0.73, 0.08], lf: [-0.1, 0, 0.16], rf: [0.12, 0, -0.12], lh: [-0.02, 0.44, 0.2] }, -B - 0.7, B + 0.2, 1.95, 10, { coat: 0.1, hat: 0.05 });
  limb(out, 'bronze', [-B - 0.95, y + 0.5, B + 1], [-B - 0.35, y + 1.5, B - 0.1], 0.035, 0.05, 4, BRONZE);
  limb(out, 'bronze', [-B + 0.1, y + 0.3, B - 0.35], [-B + 0.55, y + 3.05, B - 0.6], 0.05, 0.04, 5, BRONZE);
  const flag = [[-B + 0.5, y + 2.75, B - 0.58], [-B + 0.3, y + 1.3, B - 0.45], [-B + 0.8, y + 1.0, B - 0.75], [-B + 1.05, y + 2.0, B - 0.8]];
  quad4(out, 'bronze', ...flag, BRONZE);
  quad4(out, 'bronze', ...flag.slice().reverse(), BRONZE);
  // Cavalry, to the south-east: a rearing horse, its rider on the ground at its head, a trumpeter fallen behind.
  horse(out, 'bronze', [B - 0.25, B], y, 1.62, -75, 34, BRONZE, detail);
  go({ lh: [-0.18, 0.9, 0.22], le: [-0.2, 0.78, 0.1], rf: [0.14, 0, -0.14], hip: [0, 0.46, 0], neck: [0, 0.77, 0.05] }, B + 0.5, B + 0.75, 1.95, -60, { coat: 0.12, hat: 0.05 });
  go({ hip: [0, 0.2, 0], neck: [0.05, 0.5, 0.12], lf: [-0.2, 0, 0.3], lk: [-0.14, 0.2, 0.18], rf: [0.2, 0, 0.26], rk: [0.14, 0.22, 0.14], rh: [0.05, 0.62, 0.3] }, B + 0.95, B - 0.35, 1.9, 60, { hat: 0.05 });
  // The navy, to the north-east: a mortar on its bed, an officer with a glass, a gunner and a boy.
  limb(out, 'bronze', [B - 0.5, y + 0.45, -B], [B + 0.35, y + 1.05, -B - 0.35], 0.42, 0.34, detail > 2 ? 10 : 6, BRONZE);
  lathe(out, 'bronze', [B, -B], [[y, 0.95, 0.95], [y + 0.35, 0.8, 0.8]], detail > 2 ? 10 : 6, BRONZE);
  go({ rh: [0.06, 0.9, 0.22], re: [0.2, 0.74, 0.12] }, B - 0.55, -B - 0.35, 2.1, 160, { coat: 0.16, hat: 0.05 });
  go({ hip: [0, 0.36, 0], neck: [0, 0.64, 0.16], lf: [-0.14, 0, 0.18], rf: [0.12, 0, -0.16], lh: [-0.1, 0.4, 0.3], rh: [0.1, 0.4, 0.3] }, B + 0.7, -B + 0.5, 1.95, 200, {});
  go({}, B - 0.4, -B + 0.85, 1.7, 150, { hat: 0.04 });
  // Artillery, to the north-west: a broken gun carriage, the officer on it, a wounded man and a private.
  limb(out, 'bronze', [-B + 0.9, y + 0.95, -B + 0.3], [-B - 1.0, y + 0.5, -B - 0.45], 0.24, 0.16, detail > 2 ? 9 : 5, BRONZE);
  for (const [dx, dz, t] of [[0.25, 0.45, 0.4], [0.3, -0.55, 0.3]]) limb(out, 'bronze', [-B + dx, y + 0.62, -B + dz], [-B + dx + 0.05, y + 0.62 + t * 0.05, -B + dz + 0.12], 0.62, 0.62, detail > 2 ? 12 : 6, BRONZE);
  man(out, 'bronze', stand([-B + 0.1, -B], y + 0.75, 1.95, 200), { lf: [-0.14, 0, 0.12], rf: [0.12, 0, -0.1], rh: [0.3, 0.86, 0.18], re: [0.24, 0.72, 0.06] }, BRONZE, detail, { coat: 0.12, hat: 0.05 });
  go({ hip: [0, 0.18, 0], neck: [0.06, 0.48, -0.06], lf: [-0.2, 0, 0.34], lk: [-0.12, 0.18, 0.2], rf: [0.16, 0, 0.36], rk: [0.12, 0.16, 0.2] }, -B - 0.8, -B + 0.7, 1.9, 230, {});
  go({ hip: [0, 0.44, 0], neck: [0, 0.74, 0.1], rh: [0.1, 0.6, 0.26], lh: [-0.1, 0.6, 0.26] }, -B + 0.95, -B - 0.55, 1.95, 190, { coat: 0.1, hat: 0.05 });
}

function build(out, detail) {
  terrace(out, detail);
  pedestal(out, detail);
  obelisk(out, detail);
  bronzes(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'trim', 'bronze'];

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

